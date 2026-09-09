// ---------------------------------------------------------------------------
// check-content.mjs
// Checks every JSON file in the data folder and prints what is wrong.
//
// HOW TO RUN IT:  node tools/check-content.mjs
//
// This is the same check the game runs when it starts, printed to the terminal
// instead of the screen. Use it after adding content when you do not feel like
// opening a browser.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";
import { buildBundleText, bundleIsUpToDate } from "./build-content.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const { loadAllContentFiles, validateAllContent, buildContentStore } = api;

// Colours make a long report readable. They are switched off when the output
// is being piped somewhere that would not understand them.
const ESCAPE = String.fromCharCode(27);
const useColour = process.stdout.isTTY;

function colour(code, text) {
    return useColour ? ESCAPE + "[" + code + "m" + text + ESCAPE + "[0m" : text;
}

const red    = (text) => colour("31", text);
const yellow = (text) => colour("33", text);
const grey   = (text) => colour("90", text);
const green  = (text) => colour("32", text);
const cyan   = (text) => colour("36", text);
const bold   = (text) => colour("1",  text);

const SEVERITY_STYLES = {
    error:   { title: "ERRORS",   paint: red,    mark: "x" },
    warning: { title: "WARNINGS", paint: yellow, mark: "!" },
    note:    { title: "NOTES",    paint: grey,   mark: "-" }
};

const loadResult = loadAllContentFiles();

// A content file that could not be read at all is reported first, because
// nothing else about it will make sense until that is fixed.
const allLoadProblems = dataFileProblems.concat(
    loadResult.loadProblems.filter(function (problem) {
        return !dataFileProblems.some(earlier => earlier.fileName === problem.fileName);
    })
);

const validationResult = validateAllContent(loadResult.rawFiles, allLoadProblems);
const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);

console.log("");
console.log(bold("Fish Happens - content check"));
console.log("");

for (const severityName of ["error", "warning", "note"]) {
    const matching = validationResult.problems.filter(problem => problem.severity === severityName);
    if (matching.length === 0) {
        continue;
    }

    const style = SEVERITY_STYLES[severityName];
    console.log(style.paint(bold(style.title + " (" + matching.length + ")")));
    console.log("");

    for (const problem of matching) {
        const place = [problem.fileName, problem.entryLabel, problem.fieldPath]
            .filter(part => part && part.length > 0)
            .join(" > ");

        console.log("  " + style.paint(style.mark) + " " + cyan(place));
        console.log("      " + problem.message.split("\n").join("\n      "));
        if (problem.suggestion) {
            console.log("      " + green(problem.suggestion));
        }
        console.log("");
    }
}

let errorCount = validationResult.problems.filter(p => p.severity === "error").length;

if (validationResult.problems.length === 0) {
    console.log(green("No problems found. Everything loaded cleanly."));
    console.log("");
}

// THE STALE BUNDLE CHECK.
//
// The game only ever reads data/content-bundle.js, never the .json files, so
// content edited without rebuilding would look correct in every check above
// and still not be what you actually play. That is the one silent failure
// this whole arrangement can produce, so it is checked out loud and it counts
// as an error.
const expectedBundle = await buildBundleText();
const bundleIsCurrent = expectedBundle.problems.length > 0
    ? true
    : await bundleIsUpToDate(expectedBundle.text);

if (!bundleIsCurrent) {
    console.log(red(bold("THE GAME IS NOT PLAYING THIS CONTENT")));
    console.log("");
    console.log("  data/content-bundle.js is out of date, and that bundle is the only");
    console.log("  thing the browser reads. Everything checked above came from the");
    console.log("  .json files, so the game is still playing the older content.");
    console.log("");
    console.log("  Fix it with:  " + cyan("node tools/build-content.mjs"));
    console.log("");
}

console.log(bold("Loaded:"));
console.log("  " + store.lists.fish.length + " fish, "
    + store.lists.junk.length + " junk, "
    + store.lists.special.length + " special  ("
    + store.lists.catchables.length + " catchable in total)");
console.log("  " + store.lists.allGear.length + " pieces of gear across "
    + store.lists.rods.length + " rods, "
    + store.lists.reels.length + " reels, "
    + store.lists.lines.length + " lines, "
    + store.lists.baits.length + " baits, "
    + store.lists.lures.length + " lures, "
    + store.lists.tackle.length + " tackle");
console.log("  " + store.lists.locations.length + " locations, "
    + store.lists.tackleboxes.length + " tackle boxes");
console.log("");

// A non-zero exit code lets this be used in an automated check later. A stale
// bundle counts, because the game really is not playing what the files say.
process.exit((errorCount > 0 || !bundleIsCurrent) ? 1 : 0);
