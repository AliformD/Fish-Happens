// ---------------------------------------------------------------------------
// loader.js
// Collects the content that the data files have already handed over.
//
// Every file in the data folder is a plain script tag in index.html. By the
// time this runs, each one has already called defineContent() and dropped its
// list into GameContent.files. So there is nothing to download here - this
// just checks that everything expected actually turned up.
//
// WHY NOT fetch()? Because browsers block a page from reading files when it is
// opened straight off your hard drive. Script tags are not blocked. Doing it
// this way is what lets you double-click index.html and play, with no server
// and nothing listening on your network.
// ---------------------------------------------------------------------------

/**
 * Explains what it means when a data file never arrived.
 *
 * There are only two real causes, and the message covers both, because from
 * here they look identical - the script tag ran and produced nothing.
 */
function describeMissingFile(fileName) {
    return "This file did not load."
        + "\n  Either it is missing from the data folder, or there is a typo in it that"
        + " stops the browser reading it."
        + "\n  The usual culprits are a missing comma between two entries, one comma too"
        + " many before the closing bracket, or a curly quote pasted in from a word"
        + " processor instead of a straight one."
        + "\n  Press F12 and look at the Console tab - the browser prints the exact line"
        + " number of the mistake there.";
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
        return "This file should hold a list, so the content needs to start with [ and"
            + " end with ] - just inside the defineContent( ... ) wrapper.";
    }
    return "This file should hold a single block, so the content needs to start with {"
        + " and end with } - just inside the defineContent( ... ) wrapper.";
}

/**
 * Gathers every content file the manifest asks for.
 *
 * Returns:
 *   {
 *     rawFiles: { "fish.js": [ ...entries... ], ... },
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
                    + "\n  Check that the name inside defineContent(\"...\") matches the file's"
                    + " real name, and that the file is listed in js/data/manifest.js."
            });
        }
    }

    return { rawFiles: rawFiles, loadProblems: loadProblems };
}
