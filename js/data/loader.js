// ---------------------------------------------------------------------------
// loader.js
// Reads every JSON file listed in the manifest and hands back the raw data.
//
// This file does NOT check whether the contents make sense - that is the
// validator's job. All this does is fetch the text and turn it into objects,
// while producing a genuinely helpful message when that fails.
// ---------------------------------------------------------------------------

import { CONTENT_FILES, DATA_FOLDER } from "./manifest.js";

/**
 * Reads one JSON file and returns a result object.
 *
 * We never let a bad file throw an exception out of here, because one broken
 * file should not stop the other eleven from loading. Instead we return a
 * result that says what went wrong, and the startup screen lists them all
 * together so you can fix them in one pass.
 */
async function loadOneFile(fileEntry) {
    const fullPath = DATA_FOLDER + fileEntry.fileName;
    let responseText = "";

    try {
        const response = await fetch(fullPath);

        if (!response.ok) {
            return {
                fileEntry: fileEntry,
                data: null,
                problem: "The file could not be found (the browser said: "
                    + response.status + " " + response.statusText + ")."
                    + " Check that " + fullPath + " exists and that the name is spelled exactly right,"
                    + " including lower case letters."
            };
        }

        responseText = await response.text();

    } catch (networkError) {
        return {
            fileEntry: fileEntry,
            data: null,
            problem: "The file could not be read at all. " + describeFetchFailure()
        };
    }

    // Turn the text into real objects. This is where typos in the JSON itself
    // are caught: a missing comma, a stray bracket, a smart quote.
    try {
        const parsedData = JSON.parse(responseText);
        return { fileEntry: fileEntry, data: parsedData, problem: null };

    } catch (parseError) {
        return {
            fileEntry: fileEntry,
            data: null,
            problem: describeJsonSyntaxError(parseError, responseText)
        };
    }
}

/**
 * Browsers refuse to read local files when a page is opened straight off the
 * hard drive (an address starting with "file://"). This is the single most
 * common reason the game shows a blank screen, so we say so in plain words.
 */
function describeFetchFailure() {
    if (window.location.protocol === "file:") {
        return "You opened index.html directly from your hard drive. Browsers are not"
            + " allowed to read data files that way. Start the little local server"
            + " instead - see START-HERE.md in the project folder for the one command"
            + " you need.";
    }
    return "The web server did not respond. If you are running the local server,"
        + " check that it is still going in your terminal window.";
}

/**
 * JSON syntax errors from the browser are short and unfriendly, for example
 * "Unexpected token } in JSON at position 412". Position 412 means nothing to
 * a person. This function converts that position into a line and column number
 * and prints the offending line, which is what you actually need.
 */
function describeJsonSyntaxError(parseError, fileText) {
    const message = String(parseError.message);
    const positionMatch = message.match(/position\s+(\d+)/i);

    let explanation = "This file is not valid JSON, so the game could not read it. "
        + "The browser reported: " + message;

    if (positionMatch) {
        const characterPosition = Number(positionMatch[1]);
        const textUpToError = fileText.slice(0, characterPosition);
        const lineNumber = textUpToError.split("\n").length;
        const allLines = fileText.split("\n");
        const offendingLine = allLines[lineNumber - 1] || "";

        explanation = "This file is not valid JSON, so the game could not read it."
            + " The problem is on or just before LINE " + lineNumber + ":"
            + "\n    " + offendingLine.trim()
            + "\n  The usual causes are a missing comma between two entries, one comma"
            + " too many before a closing bracket, or a curly quote pasted in from a"
            + " word processor instead of a straight one.";
    }

    return explanation;
}

/**
 * Loads every file in the manifest at the same time rather than one after
 * another, which makes startup noticeably faster.
 *
 * Returns:
 *   {
 *     rawFiles: { "fish.json": [ ...entries... ], ... },
 *     loadProblems: [ { fileName, problem }, ... ]
 *   }
 */
export async function loadAllContentFiles() {
    const loadPromises = CONTENT_FILES.map(loadOneFile);
    const results = await Promise.all(loadPromises);

    const rawFiles = {};
    const loadProblems = [];

    for (const result of results) {
        if (result.problem !== null) {
            loadProblems.push({
                fileName: result.fileEntry.fileName,
                problem: result.problem
            });
        } else {
            rawFiles[result.fileEntry.fileName] = result.data;
        }
    }

    return { rawFiles: rawFiles, loadProblems: loadProblems };
}
