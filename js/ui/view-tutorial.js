// ---------------------------------------------------------------------------
// view-tutorial.js
// The new-player tutorial: a practice catch that stops to explain each part
// before it happens, then a few cards on the rest of the game. What it says
// lives in js/game/tutorial.js; the pauses inside the catch are drawn by the
// minigame shell (pauseForTip in js/ui/view-minigame.js).
//
// The tutorial is not the real game. The practice catch runs on a throwaway
// copy of a brand new save - a new player's rod and a worm at the starting
// creek - so it is the same for everyone, every time, and nothing in it is
// kept. The cards after it show the real tabs behind them, but only to point
// at things; they change nothing.
//
// Every card has a way out, and so does the catch itself, so nobody can get
// stuck in here.
// ---------------------------------------------------------------------------

// True while the tutorial is on screen, so it can never be started twice.
let tutorialRunning = false;

/**
 * A card in the middle of the screen with the game dimmed behind it.
 *
 * buttons is a list of { label, style, onPress }. The last one is the main
 * one: Enter or the main action key presses it, after a short wait so a
 * press meant for whatever came before cannot skip the card unread.
 */
function showTutorialModal(countText, card, buttons) {
    const overlay = makeElement("div", "tutorial-modal");
    const panel = makeElement("div", "tutorial-card");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Tutorial");

    panel.appendChild(makeElement("div", "tutorial-count", countText));
    panel.appendChild(makeElement("h2", "tutorial-title", card.title));
    for (const paragraph of card.text) {
        panel.appendChild(makeElement("p", "tutorial-text", paragraph));
    }

    const buttonRow = makeElement("div", "tutorial-buttons");
    let mainButton = null;
    for (const buttonSpec of buttons) {
        const button = makeButton(buttonSpec.label, buttonSpec.style || "secondary-button", function () {
            closeIt();
            buttonSpec.onPress();
        });
        buttonRow.appendChild(button);
        mainButton = button;
    }
    panel.appendChild(buttonRow);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    const openedAt = Date.now();

    function onKeyDown(event) {
        if (event.code !== "Enter" && event.code !== "Space") {
            return;
        }
        event.preventDefault();
        event.stopPropagation();
        if (event.repeat || Date.now() - openedAt < 450 || !mainButton) {
            return;
        }
        mainButton.click();
    }
    window.addEventListener("keydown", onKeyDown, true);

    let closed = false;
    function closeIt() {
        if (closed) {
            return;
        }
        closed = true;
        window.removeEventListener("keydown", onKeyDown, true);
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
    }
}

/**
 * Starts the tutorial from the top: the welcome card first.
 */
function startTutorial(app) {
    if (tutorialRunning) {
        return;
    }
    tutorialRunning = true;
    app.showScreen("fish");

    showTutorialModal("Tutorial", TUTORIAL_INTRO, [
        { label: "No thanks", onPress: function () { endTutorial(app, false); } },
        { label: "Start", style: "primary-button", onPress: function () {
            runTutorialCatch(app, {});
        } }
    ]);
}

/**
 * Closes the tutorial and drops the player back into their own game.
 * finished is false when they skipped or left it, which earns a short
 * reminder of where to find it again (the last card already says so when
 * they see it through).
 */
function endTutorial(app, finished) {
    tutorialRunning = false;
    closeTutorial(app.gameState);
    app.save();
    app.showScreen("fish");
    if (!finished) {
        showTimeBandBanner(app, app.gameState.world.time,
            "Tutorial closed. You can play it again from the More tab.");
    }
}

/**
 * The practice catch. tipsShown remembers which tips have been read, so
 * trying again after the fish gets away does not explain everything twice.
 */
function runTutorialCatch(app, tipsShown) {
    const store = app.store;

    // The throwaway save: a brand new game, so the setup is the same for
    // every player. Only the player's own key and sound settings come
    // across, so the practice sounds and plays like their game.
    const practiceState = createNewGameState(store);
    ensureFreeBaitAvailable(store, practiceState);
    practiceState.settings.simplifiedFights = false;
    practiceState.settings.keyBindings = Object.assign({}, app.gameState.settings.keyBindings);
    practiceState.settings.sound = Object.assign({}, app.gameState.settings.sound);

    // No Heads up! surprises in the practice - one less thing at once.
    const headsUp = Object.assign({}, store.gameConfig.heads_up || {}, {
        trigger_chance: TUTORIAL_PRACTICE.headsUpPercent / 100
    });
    const practiceStore = Object.assign({}, store, {
        gameConfig: Object.assign({}, store.gameConfig, { heads_up: headsUp })
    });

    const practiceApp = {
        store: practiceStore,
        gameState: practiceState,
        problems: app.problems,
        loadWarnings: [],
        activeSlotId: null,
        save: function () {},
        refresh: function () {},
        showScreen: function () {},

        // The cast stage calls this instead of beginCast: the same easy
        // fish bites every time. (beginPracticeCast, js/ui/dev-practice.js.)
        practiceCast: function (castStore, castState, castPowerFraction) {
            return beginPracticeCast(castStore, castState, castPowerFraction, TUTORIAL_PRACTICE);
        },

        // Read by the minigame shell, which pauses on each tip.
        tutorial: {
            tipForStage: function (stageName) {
                return takeTutorialStageTip(stageName, tipsShown);
            }
        }
    };

    startMinigame(practiceApp, function (outcome) {
        if (outcome.kind === "tutorial_exit") {
            endTutorial(app, false);
            return;
        }

        playCatchSounds(practiceApp, outcome);

        if (outcome.kind === "landed" || outcome.kind === "released") {
            showCatchPopup(practiceApp, outcome, function () {
                showAfterCatchCard(app, 0);
            });
            return;
        }

        // It got away (or the player gave up on it). Fine - try again, or
        // move on.
        showTutorialModal("Tutorial", TUTORIAL_GOT_AWAY, [
            { label: "Exit tutorial", onPress: function () { endTutorial(app, false); } },
            { label: "Carry on", onPress: function () { showAfterCatchCard(app, 0); } },
            { label: "Try again", style: "primary-button", onPress: function () {
                runTutorialCatch(app, tipsShown);
            } }
        ]);
    });
}

/**
 * One of the cards after the catch, with its tab showing behind it.
 */
function showAfterCatchCard(app, index) {
    const card = TUTORIAL_AFTER_CATCH[index];
    const isLast = index === TUTORIAL_AFTER_CATCH.length - 1;
    app.showScreen(card.screen);

    const buttons = [];
    if (!isLast) {
        buttons.push({ label: "Exit tutorial", onPress: function () { endTutorial(app, false); } });
    }
    if (index > 0) {
        buttons.push({ label: "Back", onPress: function () { showAfterCatchCard(app, index - 1); } });
    }
    buttons.push(isLast
        ? { label: "Close tutorial", style: "primary-button", onPress: function () { endTutorial(app, true); } }
        : { label: "Next", style: "primary-button", onPress: function () { showAfterCatchCard(app, index + 1); } });

    showTutorialModal("Tutorial · " + (index + 1) + " of " + TUTORIAL_AFTER_CATCH.length, card, buttons);
}

/**
 * The Tutorial panel on the More tab: play it again.
 */
function makeTutorialPanel(app) {
    const panel = makeElement("section", "panel");
    panel.appendChild(makeElement("h2", "panel-title", "Tutorial"));
    panel.appendChild(makeElement("p", "hint",
        "A practice catch that pauses to explain each step, then a quick look at"
        + " selling, the journal and moving to new water. Nothing in it counts."));
    panel.appendChild(makeButton("Play the tutorial", "secondary-button", function () {
        restartTutorial(app.gameState);
        app.save();
        startTutorial(app);
    }));
    return panel;
}
