// ---------------------------------------------------------------------------
// view-tutorial.js
// The tutorial card: a small panel pinned to the bottom of the screen that
// walks a new player through the basics one step at a time. What each step
// says, and where the player is, live in js/game/tutorial.js.
//
// It sits on top of the game rather than blocking it, so the player can
// look at (and poke) the tab being described while the card is up. A cast
// or a catch pop-up still covers it, since those sit higher up.
// ---------------------------------------------------------------------------

const TUTORIAL_CARD_ID = "tutorial-card";

// Which step the card showed last time it was drawn, so only a change of
// step plays the drop-in animation - the screen redraws after every cast.
let lastDrawnTutorialStep = null;

/**
 * Goes to a step's tab (if the player is not already on it) and redraws.
 */
function showTutorialStep(app, step) {
    app.save();
    if (step && step.screen && step.screen !== app.currentScreen) {
        app.showScreen(step.screen);
    } else {
        app.refresh();
    }
}

/**
 * Closes the tutorial, with a short note on how to get it back.
 */
function dismissTutorial(app) {
    closeTutorial(app.gameState);
    app.save();
    showTimeBandBanner(app, app.gameState.world.time,
        "Tutorial closed. You can turn it back on from the More tab.");
    app.refresh();
}

/**
 * Draws the card for the current step, or removes it when the tutorial is
 * off. Called on every redraw from drawEverything in app.js.
 */
function drawTutorialCard(app) {
    const oldCard = byId(TUTORIAL_CARD_ID);
    if (oldCard && oldCard.parentNode) {
        oldCard.parentNode.removeChild(oldCard);
    }

    const step = currentTutorialStep(app.gameState);
    document.body.classList.toggle("tutorial-showing", step !== null);
    if (!step) {
        lastDrawnTutorialStep = null;
        return;
    }

    const stepIndex = getTutorialState(app.gameState).step;
    const isWelcome = stepIndex === 0;
    const isLast = stepIndex === TUTORIAL_STEPS.length - 1;

    const card = makeElement("aside",
        step.id === lastDrawnTutorialStep ? "tutorial-card" : "tutorial-card tutorial-card-new");
    lastDrawnTutorialStep = step.id;
    card.id = TUTORIAL_CARD_ID;
    card.setAttribute("aria-label", "Tutorial");

    const topRow = makeElement("div", "tutorial-top-row");
    // The welcome is not really a step of the tour, so it is not counted.
    topRow.appendChild(makeElement("span", "tutorial-count",
        isWelcome ? "Tutorial" : "Tutorial · " + stepIndex + " of " + (TUTORIAL_STEPS.length - 1)));

    const closeButton = makeButton("×", "tutorial-close", function () {
        dismissTutorial(app);
    });
    closeButton.setAttribute("aria-label", "Close the tutorial");
    closeButton.title = "Close the tutorial";
    topRow.appendChild(closeButton);
    card.appendChild(topRow);

    card.appendChild(makeElement("h2", "tutorial-title", step.title));
    for (const paragraph of step.text) {
        card.appendChild(makeElement("p", "tutorial-text", paragraph));
    }

    const buttons = makeElement("div", "tutorial-buttons");

    if (isWelcome) {
        buttons.appendChild(makeButton("No thanks", "secondary-button", function () {
            dismissTutorial(app);
        }));
        buttons.appendChild(makeButton("Show me", "primary-button", function () {
            showTutorialStep(app, moveTutorialStep(app.gameState, 1));
        }));
    } else {
        // No Back on the first real step - back from there is the "want a
        // tour?" question, which has already been answered.
        if (stepIndex > 1) {
            buttons.appendChild(makeButton("Back", "secondary-button", function () {
                showTutorialStep(app, moveTutorialStep(app.gameState, -1));
            }));
        }
        buttons.appendChild(makeButton(isLast ? "Start fishing" : "Next", "primary-button", function () {
            const nextStep = moveTutorialStep(app.gameState, 1);
            if (nextStep === null) {
                app.save();
                app.showScreen("fish");
                return;
            }
            showTutorialStep(app, nextStep);
        }));
    }

    card.appendChild(buttons);
    document.body.appendChild(card);
}

/**
 * The Tutorial panel on the More tab: take the tour again, or switch it off.
 */
function makeTutorialPanel(app) {
    const panel = makeElement("section", "panel");
    panel.appendChild(makeElement("h2", "panel-title", "Tutorial"));

    const row = makeElement("div", "setting-row");
    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", "Show the tutorial"));
    textBlock.appendChild(makeElement("span", "setting-explanation",
        "A short tour of casting, selling, the journal and moving to new water."
        + " Turning it on starts it from the beginning."));
    row.appendChild(textBlock);

    const isOn = getTutorialState(app.gameState).on;
    row.appendChild(makeButton(isOn ? "ON" : "OFF",
        isOn ? "setting-toggle setting-on" : "setting-toggle",
        function () {
            if (isOn) {
                closeTutorial(app.gameState);
                app.save();
                app.refresh();
                return;
            }
            showTutorialStep(app, restartTutorial(app.gameState));
        }));

    panel.appendChild(row);
    return panel;
}
