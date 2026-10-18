// ---------------------------------------------------------------------------
// json-format.js
// Writes a content file back out looking the way it was written by hand.
//
// JSON.stringify can only write one style: every list and block spread over
// many lines. The data files mix styles - game_config.json writes short lists
// on one line, locations.json writes scene colours as one-line blocks - so
// saving them with JSON.stringify would rewrite hundreds of lines nobody
// touched, and GitHub would show a huge change for a one-number edit.
//
// So the editor remembers how the original file was laid out (which lists and
// blocks sat on one line, and exactly how each number was typed, like 3.0)
// and writes the edited content back the same way. Anything new copies the
// style of its neighbours. The self-test checks that every data file comes
// back out letter for letter when nothing was changed.
// ---------------------------------------------------------------------------

/**
 * Builds the key a value is remembered under. Inside a list, an entry with an
 * "id" is remembered by that id rather than its position, so adding or
 * removing a fish does not shift the layout of every fish after it.
 */
function layoutKeyFor(pathParts) {
    return pathParts.join("\u0001");
}

/**
 * The same path with every list position and id blurred out, so a new entry
 * can borrow the style its neighbours use for the same field.
 */
function layoutPatternFor(pathParts) {
    return pathParts.map(part => (part.startsWith("#") || part.startsWith("@")) ? "*" : part).join("\u0001");
}

function pathPartForListItem(item, index) {
    if (item !== null && typeof item === "object" && !Array.isArray(item) && typeof item.id === "string") {
        return "@" + item.id;
    }
    return "#" + index;
}

/**
 * Reads JSON text and notes down its layout as it goes.
 *
 * Returns { value, layout } where layout holds:
 *   inline   - Map of path -> true/false: was this list or block on one line?
 *   padded   - Map of path -> true/false: did a one-line one have spaces
 *              inside its brackets?
 *   votes    - Map of blurred path -> { inline, spread } counts
 *   colonGap - Map of path -> the spaces after a key's colon, when not one
 *   commaGap - Map of path -> the spaces after the comma that follows it on
 *              a one-line block, when not one
 *   wrapped  - Map of path -> { perLine, width } for a spread-out list that
 *              still put several items on some lines
 *   raw      - Map of path -> the exact text of a number or piece of text
 *   indent   - how many spaces one level of nesting used
 *   endsWithNewline
 *   lineEnding - "\r\n" for a file saved with Windows line endings, else "\n"
 * Throws a normal SyntaxError (from JSON.parse) if the text is not JSON.
 */
function parseJsonWithLayout(originalText) {
    // Let the real parser find any syntax error first, with its usual message.
    const value = JSON.parse(originalText);

    // A file saved on Windows ends its lines with \r\n. Read it as plain \n
    // and put the \r back when it is written out again.
    const lineEnding = originalText.includes("\r\n") ? "\r\n" : "\n";
    const text = originalText.replace(/\r\n/g, "\n");

    const layout = {
        inline: new Map(),
        padded: new Map(),
        colonGap: new Map(),
        commaGap: new Map(),
        wrapped: new Map(),
        votes: new Map(),
        raw: new Map(),
        indent: 2,
        endsWithNewline: /\n$/.test(text),
        lineEnding: lineEnding
    };
    const indentMatch = text.match(/\n( +)\S/);
    if (indentMatch) {
        layout.indent = indentMatch[1].length;
    }

    let position = 0;

    function skipSpace() {
        while (position < text.length && /\s/.test(text[position])) {
            position += 1;
        }
    }

    function vote(pathParts, isInline) {
        const pattern = layoutPatternFor(pathParts);
        const counts = layout.votes.get(pattern) || { inline: 0, spread: 0 };
        if (isInline) { counts.inline += 1; } else { counts.spread += 1; }
        layout.votes.set(pattern, counts);
    }

    function readString() {
        const start = position;
        position += 1;
        while (text[position] !== "\"") {
            position += text[position] === "\\" ? 2 : 1;
        }
        position += 1;
        return text.slice(start, position);
    }

    // Walks the text in step with the already-parsed value, so it never has
    // to rebuild anything - it only records where things sat.
    function walk(parsed, pathParts) {
        skipSpace();
        const key = layoutKeyFor(pathParts);
        const opener = text[position];

        if (opener === "{" || opener === "[") {
            const start = position;
            position += 1;
            const isList = opener === "[";
            let childIndex = 0;
            let lastKey = null;
            skipSpace();
            const childStarts = [];
            while (text[position] !== (isList ? "]" : "}")) {
                childStarts.push(position);
                if (isList) {
                    const item = parsed[childIndex];
                    walk(item, pathParts.concat(pathPartForListItem(item, childIndex)));
                } else {
                    skipSpace();
                    const rawKey = readString();
                    const childKey = JSON.parse(rawKey);
                    lastKey = childKey;
                    skipSpace();
                    position += 1; // the colon
                    // Usually one space after the colon, but a few blocks
                    // line their values up in a column with extra spaces.
                    const gapStart = position;
                    skipSpace();
                    const gap = text.slice(gapStart, position);
                    if (gap !== " ") {
                        layout.colonGap.set(layoutKeyFor(pathParts.concat(childKey)), gap);
                    }
                    walk(parsed[childKey], pathParts.concat(childKey));
                }
                const childPath = isList
                    ? pathParts.concat(pathPartForListItem(parsed[childIndex], childIndex))
                    : pathParts.concat(lastKey);
                childIndex += 1;
                skipSpace();
                if (text[position] === ",") {
                    position += 1;
                    // On a one-line block the space after a comma is
                    // sometimes widened to line values up. Remember it,
                    // filed under the item before the comma.
                    const gapStart = position;
                    skipSpace();
                    const gap = text.slice(gapStart, position);
                    if (gap !== " " && !gap.includes("\n")) {
                        layout.commaGap.set(layoutKeyFor(childPath), gap);
                    }
                }
                skipSpace();
            }
            position += 1;
            const isInline = !text.slice(start, position).includes("\n");
            if (childIndex > 0) {
                layout.inline.set(key, isInline);
                vote(pathParts, isInline);
                // Some one-line blocks are written { "like": "this" }, with a
                // space inside the brackets. Remember which.
                if (isInline) {
                    layout.padded.set(key, text[start + 1] === " ");
                }
                // A long list of short words is sometimes spread over a few
                // lines with several words on each. Remember how many sat on
                // each line, and how wide the widest line was.
                if (!isInline) {
                    const perLine = [1];
                    for (let i = 1; i < childStarts.length; i++) {
                        if (text.slice(childStarts[i - 1], childStarts[i]).includes("\n")) {
                            perLine.push(1);
                        } else {
                            perLine[perLine.length - 1] += 1;
                        }
                    }
                    if (perLine.some(n => n > 1)) {
                        const lineWidths = text.slice(start, position).split("\n").map(line => line.length);
                        layout.wrapped.set(key, { perLine: perLine, width: Math.max.apply(null, lineWidths) });
                    }
                }
            }
            return;
        }

        if (opener === "\"") {
            layout.raw.set(key, readString());
            return;
        }

        const start = position;
        while (position < text.length && /[-+0-9.eEtruefalsn]/.test(text[position])) {
            position += 1;
        }
        layout.raw.set(key, text.slice(start, position));
    }

    walk(value, []);
    return { value: value, layout: layout };
}

/**
 * Writes a value as JSON text in the layout remembered from the original
 * file. With no layout it writes exactly what JSON.stringify(value, null, 2)
 * would, plus a closing newline.
 */
function formatJsonWithLayout(value, layout) {
    const indentUnit = " ".repeat(layout ? layout.indent : 2);

    function shouldBeInline(pathParts, parentInline) {
        if (parentInline) {
            return true;
        }
        if (!layout) {
            return false;
        }
        const key = layoutKeyFor(pathParts);
        if (layout.inline.has(key)) {
            return layout.inline.get(key);
        }
        const counts = layout.votes.get(layoutPatternFor(pathParts));
        return counts ? counts.inline > counts.spread : false;
    }

    function writePrimitive(item, pathParts) {
        if (layout) {
            const raw = layout.raw.get(layoutKeyFor(pathParts));
            if (raw !== undefined) {
                try {
                    if (JSON.parse(raw) === item) {
                        return raw;
                    }
                } catch (error) {
                    // Not a value on its own - fall through to the plain form.
                }
            }
        }
        return JSON.stringify(item);
    }

    function write(item, pathParts, depth, parentInline) {
        if (item === null || typeof item !== "object") {
            return item === undefined ? "null" : writePrimitive(item, pathParts);
        }

        const isList = Array.isArray(item);
        const keys = isList ? null : Object.keys(item).filter(k => item[k] !== undefined);
        const count = isList ? item.length : keys.length;
        if (count === 0) {
            return isList ? "[]" : "{}";
        }

        const inline = shouldBeInline(pathParts, parentInline);
        const parts = [];
        const gapsAfter = [];
        for (let i = 0; i < count; i++) {
            const childPath = isList ? pathParts.concat(pathPartForListItem(item[i], i)) : pathParts.concat(keys[i]);
            gapsAfter.push((layout && layout.commaGap.get(layoutKeyFor(childPath))) || " ");
            if (isList) {
                parts.push(write(item[i], childPath, depth + 1, inline));
            } else {
                const childKey = keys[i];
                const childPath = pathParts.concat(childKey);
                const gap = (layout && layout.colonGap.get(layoutKeyFor(childPath))) || " ";
                parts.push(JSON.stringify(childKey) + ":" + gap
                    + write(item[childKey], pathParts.concat(childKey), depth + 1, inline));
            }
        }

        const open = isList ? "[" : "{";
        const close = isList ? "]" : "}";
        if (inline) {
            const pad = layout && layout.padded.get(layoutKeyFor(pathParts)) ? " " : "";
            let joined = parts[0];
            for (let i = 1; i < parts.length; i++) {
                joined += "," + gapsAfter[i - 1] + parts[i];
            }
            return open + pad + joined + pad + close;
        }
        const inner = indentUnit.repeat(depth + 1);
        const wrapped = layout ? layout.wrapped.get(layoutKeyFor(pathParts)) : null;
        if (wrapped) {
            const lines = groupIntoLines(parts, wrapped, inner.length);
            return open + "\n" + inner + lines.join(",\n" + inner) + "\n" + indentUnit.repeat(depth) + close;
        }
        return open + "\n" + inner + parts.join(",\n" + inner) + "\n" + indentUnit.repeat(depth) + close;
    }

    // Same number of items as before: same lines as before. Otherwise fill
    // each line up to the old widest line, the way a person would.
    function groupIntoLines(parts, wrapped, indentWidth) {
        const total = wrapped.perLine.reduce((a, b) => a + b, 0);
        const lines = [];
        if (total === parts.length) {
            let next = 0;
            for (const count of wrapped.perLine) {
                lines.push(parts.slice(next, next + count).join(", "));
                next += count;
            }
            return lines;
        }
        let current = "";
        for (const part of parts) {
            const candidate = current === "" ? part : current + ", " + part;
            if (current !== "" && indentWidth + candidate.length + 1 > wrapped.width) {
                lines.push(current);
                current = part;
            } else {
                current = candidate;
            }
        }
        lines.push(current);
        return lines;
    }

    const text = write(value, [], 0, false);
    const endsWithNewline = layout ? layout.endsWithNewline : true;
    const fullText = text + (endsWithNewline ? "\n" : "");
    return (layout && layout.lineEnding === "\r\n") ? fullText.replace(/\n/g, "\r\n") : fullText;
}
