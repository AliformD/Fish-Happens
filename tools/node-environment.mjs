// ---------------------------------------------------------------------------
// node-environment.mjs
// Lets the game's own loader and validator run outside a browser.
//
// The game code expects a browser: it calls fetch() to read the data folder and
// looks at window.location. This file provides just enough of both so that the
// command line tools in this folder can reuse the EXACT SAME loader and
// validator the game uses. That matters - if the tools had their own copy, the
// two could disagree, and then the terminal would tell you your content is fine
// while the game says otherwise.
// ---------------------------------------------------------------------------

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolsFolder = path.dirname(fileURLToPath(import.meta.url));
export const projectFolder = path.resolve(toolsFolder, "..");

/**
 * Stands in for the browser's fetch(), reading straight off the disk instead.
 */
async function fetchFromDisk(requestedPath) {
    const fullPath = path.join(projectFolder, String(requestedPath));

    try {
        const fileText = await readFile(fullPath, "utf8");
        return {
            ok: true,
            status: 200,
            statusText: "OK",
            text: async () => fileText
        };
    } catch (readError) {
        return {
            ok: false,
            status: readError.code === "ENOENT" ? 404 : 500,
            statusText: readError.code === "ENOENT" ? "Not Found" : String(readError.code),
            text: async () => ""
        };
    }
}

globalThis.fetch = fetchFromDisk;

globalThis.window = {
    location: { protocol: "http:" },
    localStorage: {
        _contents: {},
        getItem(key) { return this._contents[key] === undefined ? null : this._contents[key]; },
        setItem(key, value) { this._contents[key] = String(value); },
        removeItem(key) { delete this._contents[key]; }
    }
};

// Note: Node 22 defines navigator as read-only, and the tools never touch it,
// so there is nothing to stub here.
