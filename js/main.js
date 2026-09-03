// ---------------------------------------------------------------------------
// main.js
// The starting point. This runs once when the page opens.
//
// The order matters:
//   1. Load every JSON file in the data folder
//   2. Check all of it and collect a list of problems
//   3. Build the content store out of whatever passed
//   4. Load the saved game, or start a new one
//   5. Draw the screen
//
// If step 1 or 2 goes badly wrong, the game shows the problem report instead
// of a blank page. A blank page tells you nothing; the report tells you which
// file and which line to fix.
// ---------------------------------------------------------------------------

import { loadAllContentFiles } from "./data/loader.js";
import { validateAllContent } from "./data/validator.js";
import { buildContentStore } from "./data/content.js";
import { loadGameOrStartNew } from "./game/save.js";
import { createApp, startApp } from "./ui/app.js";
import { renderProblemReport } from "./ui/view-errors.js";
import { makeElement, byId, clearChildren } from "./ui/dom.js";

/**
 * Shows the problem report on its own, for when the game cannot start at all.
 */
function showStartupFailure(problems, headlineText, explanationText) {
    const container = byId("app-screen");
    clearChildren(container);

    const body = makeElement("div", "screen-body");

    const banner = makeElement("div", "banner banner-bad");
    banner.appendChild(makeElement("span", "banner-text", headlineText));
    body.appendChild(banner);

    body.appendChild(makeElement("p", "hint", explanationText));

    const reportArea = makeElement("div", null);
    body.appendChild(reportArea);
    container.appendChild(body);

    renderProblemReport(reportArea, problems);

    // Hide the tab bar - there is nothing to tab to.
    const tabBar = byId("app-tabs");
    if (tabBar) {
        clearChildren(tabBar);
    }
}

/**
 * Everything, in order.
 */
async function start() {

    // ---- 1. Load ---------------------------------------------------------
    const loadResult = await loadAllContentFiles();

    // ---- 2. Validate -----------------------------------------------------
    const validationResult = validateAllContent(loadResult.rawFiles, loadResult.loadProblems);

    // ---- 3. Build the content store --------------------------------------
    const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);

    // Two things make the game genuinely unplayable rather than just broken.
    if (Object.keys(store.gameConfig).length === 0) {
        showStartupFailure(
            validationResult.problems,
            "The game could not start.",
            "game_config.json did not load, and everything else depends on it."
            + " Fix the problem listed below and refresh the page."
        );
        return;
    }

    if (store.lists.catchables.length === 0) {
        showStartupFailure(
            validationResult.problems,
            "The game could not start.",
            "There is nothing in the water. fish.json, junk.json and special.json between them"
            + " produced no usable entries. Fix the problems listed below and refresh the page."
        );
        return;
    }

    // ---- 4. Load the save ------------------------------------------------
    const saveResult = loadGameOrStartNew(store);

    // ---- 5. Draw ---------------------------------------------------------
    const app = createApp(store, saveResult.gameState, validationResult.problems, saveResult.warnings);

    // Handy while building content: type "game" in the browser console to poke
    // at the live game state and the loaded content.
    window.game = app;

    startApp(app);

    // Save once on startup so a brand new game exists in storage right away.
    app.save();

    console.log("Fish Happens loaded:",
        store.lists.catchables.length, "catchables,",
        store.lists.allGear.length, "pieces of gear,",
        store.lists.locations.length, "locations.");
}

start();
