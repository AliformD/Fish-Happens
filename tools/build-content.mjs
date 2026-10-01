// ---------------------------------------------------------------------------
// build-content.mjs
// Packs every data/*.json file into the one script the browser reads.
//
// HOW TO RUN IT:
//   node tools/build-content.mjs           build once
//   node tools/build-content.mjs --watch   rebuild every time you save a file
//
// WHY THIS EXISTS: the content is authored as plain .json, which is the nicest
// thing to hand-edit and the easiest thing to diff. But a browser will not
// read a .json file off your hard drive - it blocks that the same way it
// blocks modules - so double-clicking index.html could never load them.
// A script tag is not blocked. So this writes every JSON file into one
// generated script, and that is what index.html actually loads.
//
// YOU EDIT THE .json FILES. This regenerates the bundle from them.
// Run "node tools/check-content.mjs" and it will tell you if you forgot.
// ---------------------------------------------------------------------------

import { readdir, readFile, writeFile, watch } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolsFolder = path.dirname(fileURLToPath(import.meta.url));
export const projectFolder = path.resolve(toolsFolder, "..");
export const dataFolder = path.join(projectFolder, "data");
export const bundlePath = path.join(dataFolder, "content-bundle.js");

const BUNDLE_HEADER = [
    "// -------------------------------------------------------------------------",
    "// content-bundle.js",
    "// GENERATED FILE - DO NOT EDIT. Your changes here would be overwritten.",
    "//",
    "// Every file in the data folder, packed into one script so that the browser",
    "// can read it straight off your hard drive. Edit the .json files instead,",
    "// then run:",
    "//",
    "//     node tools/build-content.mjs",
    "//",
    "// See docs/adding-content.md.",
    "// -------------------------------------------------------------------------",
    ""
].join("\n");

/**
 * Every content file, in a fixed order so the bundle only changes when the
 * content actually changes - a build that reordered itself would show up as a
 * huge diff every time.
 */
export async function listContentFiles() {
    const names = await readdir(dataFolder);
    return names.filter(name => name.endsWith(".json")).sort();
}

/**
 * Builds the bundle text in memory.
 *
 * Returns { text, problems }. A file that is not valid JSON is reported
 * rather than thrown, so one bad comma names itself instead of stopping the
 * whole build with a stack trace.
 */
export async function buildBundleText() {
    const problems = [];
    const parts = [BUNDLE_HEADER];

    for (const fileName of await listContentFiles()) {
        const raw = await readFile(path.join(dataFolder, fileName), "utf8");

        let parsed;
        try {
            parsed = JSON.parse(raw);
        } catch (error) {
            problems.push({ fileName: fileName, problem: describeJsonError(error, raw) });
            continue;
        }

        parts.push("defineContent(" + JSON.stringify(fileName) + ", "
            + JSON.stringify(parsed, null, 2) + ");\n");
    }

    return { text: parts.join("\n"), problems: problems };
}

/**
 * Turns a JSON.parse error into something worth reading, with the line number
 * and the offending line printed out - the same treatment the game's own
 * content checker gives a broken file.
 */
export function describeJsonError(error, fileText) {
    const positionMatch = String(error.message).match(/position (\d+)/);

    if (!positionMatch) {
        return "This file is not valid JSON.\n  " + error.message;
    }

    const position = Number(positionMatch[1]);
    const upToHere = fileText.slice(0, position);
    const lineNumber = upToHere.split("\n").length;
    const offendingLine = (fileText.split("\n")[lineNumber - 1] || "").trim();

    return "This file is not valid JSON."
        + "\n  The problem is on or just before LINE " + lineNumber + ":"
        + "\n      " + offendingLine
        + "\n  The usual causes are a missing comma between two entries, one comma too"
        + " many before a closing bracket, a curly quote pasted in from a word"
        + " processor instead of a straight one, or a comment - JSON has no comments.";
}

/**
 * True when the bundle on disk already matches what the JSON would produce.
 * A missing bundle counts as out of date rather than as an error.
 */
export async function bundleIsUpToDate(expectedText) {
    try {
        const onDisk = await readFile(bundlePath, "utf8");
        return onDisk === expectedText;
    } catch (error) {
        return false;
    }
}

async function buildOnce(beQuiet) {
    const result = await buildBundleText();

    if (result.problems.length > 0) {
        console.log("");
        for (const problem of result.problems) {
            console.log("  " + problem.fileName + ": " + problem.problem);
        }
        console.log("");
        console.log("  Nothing was written. Fix the file above and run this again.");
        console.log("");
        return false;
    }

    await writeFile(bundlePath, result.text, "utf8");

    if (!beQuiet) {
        const fileCount = (await listContentFiles()).length;
        console.log("  wrote " + fileCount + " files -> data/content-bundle.js");
    }
    return true;
}

// Only run when this file is the thing being executed, so check-content.mjs
// can import the functions above without triggering a build.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const wantsWatch = process.argv.includes("--watch");

    console.log("");
    console.log("Fish Happens - content build");
    console.log("");
    const built = await buildOnce(false);

    // A failed one-off build must exit with an error so play.bat and
    // play.command stop and show the message instead of launching the game
    // with the old bundle. Watch mode keeps running so the file can be fixed.
    if (!built && !wantsWatch) {
        process.exit(1);
    }

    if (wantsWatch) {
        console.log("  watching data/ - press Ctrl+C to stop");
        console.log("");
        for await (const event of watch(dataFolder)) {
            if (!event.filename || !event.filename.endsWith(".json")) {
                continue;
            }
            const stamp = new Date().toLocaleTimeString("en-US");
            process.stdout.write("  " + stamp + "  " + event.filename + " -> ");
            const ok = await buildOnce(true);
            if (ok) {
                console.log("rebuilt");
            }
        }
    }
    console.log("");
}
