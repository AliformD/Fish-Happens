// ---------------------------------------------------------------------------
// main.js
// The starting point. This runs once when the page opens.
//
// The order matters:
//   1. Load every JSON file in the data folder
//   2. Check all of it and collect a list of problems
//   3. Build the content store out of whatever passed
//   4. Work out which save to play - straight in, or a picker menu first
//      when there is an actual choice of save (see decideStartupSlot() in
//      js/game/save-slots.js)
//   5. Load that save, or start a new one
//   6. Draw the screen
//
// If step 1 or 2 goes badly wrong, the game shows the problem report instead
// of a blank page. A blank page tells you nothing; the report tells you which
// file and which line to fix.
// ---------------------------------------------------------------------------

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
function start() {

    // ---- 1. Load ---------------------------------------------------------
    const loadResult = loadAllContentFiles();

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
            "There is nothing in the water. The fish files, junk.json and special.json between them"
            + " produced no usable entries. Fix the problems listed below and refresh the page."
        );
        return;
    }

    // ---- 4. Which save? ----------------------------------------------------
    const startupDecision = decideStartupSlot(store);

    if (startupDecision.mode === "picker") {
        renderSlotPickerScreen(store, function (chosenSlotId) {
            bootIntoSlot(store, validationResult.problems, chosenSlotId);
        });
        return;
    }

    bootIntoSlot(store, validationResult.problems, startupDecision.slotId);
}

/**
 * Steps 5 and 6: loads one specific save slot and draws the game around it.
 * Split out of start() so the picker screen (step 4, when it shows at all)
 * can call back into this once the player has actually chosen a save.
 */
function bootIntoSlot(store, problems, slotId) {
    const saveResult = loadSlot(store, slotId);

    // The market only turned over after a cast, so a new game or a save whose
    // want had run out opened with an empty board. Fill it in straight away.
    refreshBonuses(store, saveResult.gameState);

    const app = createApp(store, saveResult.gameState, problems, saveResult.warnings, slotId);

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
