// ---------------------------------------------------------------------------
// boot.js
// The very first file the page loads.
//
// It creates the one place every content file pours itself into. Each file in
// the data folder calls defineContent() with its own name and its list, and
// the loader picks them all up from here afterwards.
//
// WHY IT WORKS THIS WAY: the game used to read the data folder with fetch(),
// which browsers block when a page is opened straight off your hard drive.
// Plain script tags are not blocked, so loading the content this way is what
// lets you double-click index.html and just play. No server, no port, nothing
// listening on your network.
// ---------------------------------------------------------------------------

var GameContent = {
    files: {}
};

/**
 * Called once by every file in the data folder.
 *
 * fileName is the file's own name, e.g. "fish.js".
 * data is the list or block underneath it.
 */
function defineContent(fileName, data) {
    GameContent.files[fileName] = data;
}
