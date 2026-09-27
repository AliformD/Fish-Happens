// ---------------------------------------------------------------------------
// boot.js
// The very first file the page loads.
//
// It creates the one place every content file pours itself into.
// data/content-bundle.js - the generated pack of every data/*.json file -
// calls defineContent() once per file, and the loader picks them all up from
// here afterwards.
//
// WHY IT WORKS THIS WAY: the game used to read the data folder with fetch(),
// which browsers block when a page is opened straight off your hard drive.
// That block covers .json files too, which is why the content is bundled into
// a script instead. Plain script tags are not blocked, so loading the content
// this way is what lets you double-click index.html and just play. No server,
// no port, nothing listening on your network. See tools/build-content.mjs.
// ---------------------------------------------------------------------------

var GameContent = {
    files: {}
};

/**
 * Called once per content file by data/content-bundle.js.
 *
 * fileName is the .json file's own name, e.g. "fish_cypress_creek_texas.json".
 * data is the list or block that file holds.
 */
function defineContent(fileName, data) {
    GameContent.files[fileName] = data;
}
