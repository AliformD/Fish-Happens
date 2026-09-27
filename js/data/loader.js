// ---------------------------------------------------------------------------
// loader.js
// Collects the content that the data files have already handed over.
//
// The content is authored as plain .json files in the data folder, and
// data/content-bundle.js is those files packed into one script. By the time
// this runs the bundle has already called defineContent() once per file and
// dropped each one into GameContent.files. So there is nothing to download
// here - this just checks that everything expected actually turned up.
//
// WHY A BUNDLE? Because browsers block a page from reading files - .json very
// much included - when it is opened straight off your hard drive. Script tags
// are not blocked. Building the JSON into one script is what lets you
// double-click index.html and play, with no server and nothing listening on
// your network. See tools/build-content.mjs.
// ---------------------------------------------------------------------------

/**
 * Explains what it means when a data file never arrived.
 *
 * There are only two real causes, and the message covers both, because from
 * here they look identical - the script tag ran and produced nothing.
 */
function describeMissingFile(fileName) {
    return "This file did not load."
        + "\n  The most likely reason by far is that data/content-bundle.js is out of"
        + " date - the game only ever reads the bundle, not the .json files directly."
        + "\n  Run:  node tools/build-content.mjs"
        + "\n  If that does not fix it, the file is either missing from the data folder"
        + " or not listed in js/data/manifest.js."
        + "\n  Running \"node tools/check-content.mjs\" will say which.";
}

/**
 * Checks that a data file handed over the shape the manifest expects, so a
 * list written as a block (or the other way round) is caught here rather than
 * confusing every check that comes after it.
 */
function shapeIsWrong(fileEntry, data) {
    if (fileEntry.shape === "list") {
        return !Array.isArray(data);
    }
    return Array.isArray(data) || data === null || typeof data !== "object";
}

function describeWrongShape(fileEntry) {
    if (fileEntry.shape === "list") {
        return "This file should hold a list, so the .json file needs to start with ["
            + " and end with ].";
    }
    return "This file should hold a single block, so the .json file needs to start"
        + " with { and end with }.";
}

/**
 * Gathers every content file the manifest asks for.
 *
 * Returns:
 *   {
 *     rawFiles: { "fish_cypress_creek_texas.json": [ ...entries... ], ... },
 *     loadProblems: [ { fileName, problem }, ... ]
 *   }
 */
function loadAllContentFiles() {
    const rawFiles = {};
    const loadProblems = [];

    // GameContent is created by boot.js, which loads before everything else.
    // If it is missing, the script tags in index.html are in the wrong order.
    if (typeof GameContent === "undefined" || !GameContent.files) {
        return {
            rawFiles: rawFiles,
            loadProblems: [{
                fileName: "index.html",
                problem: "js/boot.js did not load, so no content could be collected."
                    + " In index.html, boot.js must come before every other script tag."
            }]
        };
    }

    for (const fileEntry of CONTENT_FILES) {
        const data = GameContent.files[fileEntry.fileName];

        if (data === undefined) {
            loadProblems.push({
                fileName: fileEntry.fileName,
                problem: describeMissingFile(fileEntry.fileName)
            });
            continue;
        }

        if (shapeIsWrong(fileEntry, data)) {
            loadProblems.push({
                fileName: fileEntry.fileName,
                problem: describeWrongShape(fileEntry)
            });
            continue;
        }

        rawFiles[fileEntry.fileName] = data;
    }

    // A data file that names itself wrongly would sit in GameContent forever
    // without ever being used. Worth saying so.
    for (const providedName of Object.keys(GameContent.files)) {
        const isExpected = CONTENT_FILES.some(entry => entry.fileName === providedName);
        if (!isExpected) {
            loadProblems.push({
                fileName: providedName,
                problem: "This content was loaded but nothing asked for it, so it is being"
                    + " ignored."
                    + "\n  Add it to CONTENT_FILES in js/data/manifest.js, or delete the file"
                    + " from the data folder and rebuild with"
                    + " \"node tools/build-content.mjs\"."
            });
        }
    }

    return { rawFiles: rawFiles, loadProblems: loadProblems };
}
