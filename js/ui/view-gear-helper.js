// ---------------------------------------------------------------------------
// view-gear-helper.js
// The Gear Helper panel on the Gear screen (plan step 3, Angel 2026-10-09).
//
// The venue's dock character (locations.json "helper") looks through the
// player's tackle and Journal, offers two goals, and once one is picked says
// what to put on and why. It never equips anything: it can only light up the
// gear in the bag and offer to save the suggestion as a setup.
//
// The thinking is js/game/gear-helper.js. This file only draws it and walks
// through the steps:
//   idle      - the "Ask ..." button and the fee, plus "See my last tip"
//               once they have one
//   thinking  - "looking through your tackle", done a little at a time so
//               the screen keeps moving with a big bag
//   choosing  - the two goal cards they paid for; picking one locks it in
//   advice    - the last tip opened up: what to put on, what the Journal
//               says, tips, Save as setup
//   nothing   - nothing here bites on anything they own; no charge
//
// One payment gets one tip (Angel, 2026-10-11). The goals on offer and the
// picked tip live in the save (gameState.gearHelperOffer and
// gearHelperLastTip), so the tip can be read again any time until they pay
// for new advice. Leaving the Gear tab folds the panel back up.
// ---------------------------------------------------------------------------

let gearHelperView = { stage: "idle" };

// The shortest time "looking through your tackle" stays up, so the moment
// reads as the character thinking rather than a flicker.
const GEAR_HELPER_MIN_THINKING_MS = 700;

/**
 * Folds the panel back up, the way it looks when you first open the Gear
 * tab. Called when the player moves to another tab.
 */
function collapseGearHelper() {
    gearHelperView = { stage: "idle" };
}

/**
 * Should this gear card light up as part of the helper's suggestion?
 * Only while the last tip is open. Rods, reels and lines match the exact
 * copy it picked (each copy wears differently); lures, rigs and bait match
 * by kind.
 */
function isGearHelperPick(entry, instanceId, gameState) {
    const tip = gameState && gameState.gearHelperLastTip;
    if (gearHelperView.stage !== "advice" || !tip || !tip.highlight) {
        return false;
    }
    const highlight = tip.highlight;
    // Rods, reels and lines get a card per copy; lures, rigs and bait get
    // one card per kind.
    if (instanceId && WEARABLE_STORES.includes(entry._storeName)) {
        return highlight.instanceIds.includes(instanceId);
    }
    return highlight.contentIds.includes(entry.id);
}

function makeGearHelperPanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const helper = findVenueHelper(store, gameState.world.location);
    const children = [];

    if (helper.role) {
        children.push(makeElement("p", "hint", helper.name + " - " + helper.role + "."));
    }

    // Paid for but not picked yet (they left the tab or closed the game):
    // the two goals are still waiting for them.
    let stage = gearHelperView.stage;
    if (gameState.gearHelperOffer && stage !== "thinking") {
        stage = "choosing";
    }
    if (stage === "advice" && !gameState.gearHelperLastTip) {
        stage = "idle";
    }

    if (stage === "thinking") {
        children.push(makeHelperSpeech(helper, [helper.greeting]));
        children.push(makeElement("p", "gear-helper-thinking", "Looking through your tackle..."));
        const track = makeElement("div", "gear-helper-progress");
        const fill = makeElement("div", "gear-helper-progress-fill");
        fill.style.width = Math.round((gearHelperView.progress || 0) * 100) + "%";
        track.appendChild(fill);
        children.push(track);
    } else if (stage === "nothing") {
        children.push(makeHelperSpeech(helper, writeHelperNothingWorks(store, gameState)));
        children.push(makeButton("Thanks", "secondary-button", function () {
            gearHelperView = { stage: "idle" };
            app.refresh();
        }));
    } else if (stage === "choosing") {
        children.push(...makeGearHelperChoices(app, helper));
    } else if (stage === "advice") {
        children.push(...makeGearHelperAdvice(app, gameState.gearHelperLastTip));
    } else {
        children.push(...makeGearHelperAskButton(app, helper));
    }

    return makePanel("Ask " + helper.name, children);
}

/**
 * The two goals they paid for. Picking one is final: the other goes away.
 */
function makeGearHelperChoices(app, helper) {
    const gameState = app.gameState;
    const goals = gameState.gearHelperOffer.goals;
    const parts = [];
    parts.push(makeHelperSpeech(helper, [helper.greeting, goals.length > 1
        ? "What would you like help with? Pick one." : "Here's where I'd start."]));
    goals.forEach(function (goal, index) {
        const button = makeElement("button", "gear-helper-goal");
        button.type = "button";
        button.appendChild(makeElement("span", "gear-helper-goal-title", goal.title));
        button.appendChild(makeElement("span", "gear-helper-goal-line", goal.line));
        button.addEventListener("click", function () {
            if (!pickGearHelperGoal(gameState, index)) {
                return;
            }
            app.save();
            gearHelperView = { stage: "advice" };
            app.refresh();
        });
        parts.push(button);
    });
    if (goals.length > 1) {
        parts.push(makeElement("p", "hint", "You've paid for one tip, so choose the one you want."));
    }
    return parts;
}
/**
 * The character's words, as a speech bubble.
 */
function makeHelperSpeech(helper, sentences) {
    const bubble = makeElement("div", "gear-helper-speech");
    bubble.appendChild(makeElement("span", "gear-helper-speaker", helper.name));
    for (const sentence of sentences) {
        bubble.appendChild(makeElement("p", "", sentence));
    }
    return bubble;
}

function makeGearHelperAskButton(app, helper) {
    const store = app.store;
    const gameState = app.gameState;
    const price = computeGearHelperPriceNow(store, gameState);
    const lastTip = gameState.gearHelperLastTip;
    const parts = [];

    if (lastTip) {
        parts.push(makeButton("See my last tip", "primary-button", function () {
            gearHelperView = { stage: "advice" };
            app.refresh();
        }));
    }

    let label = (lastTip ? "Pay for more advice" : "Ask " + helper.name) + " (" + formatMoney(price) + ")";
    if (price === 0) {
        label = "Ask " + helper.name + " (free the first time)";
    }

    const button = makeButton(label, lastTip ? "secondary-button" : (price > 0 ? "primary-button money-button" : "primary-button"),
        function () {
            startGearHelperThinking(app);
        });
    if (gameState.money < price) {
        button.disabled = true;
    }
    parts.push(button);

    let hint = helper.name + " looks at your gear and your Journal and offers two things to try."
        + " One payment gets you one tip, and you only pay if there's something worth saying.";
    if (gameState.money < price) {
        hint = "You need " + formatMoney(price) + " to ask here.";
    } else if (lastTip) {
        hint = "New advice replaces your last tip.";
    }
    parts.push(makeElement("p", "hint", hint));
    return parts;
}

/**
 * Works through every setup a little at a time, keeping each slice short so
 * the page never freezes, then takes the fee (only if there is advice to
 * give) and shows the two goals.
 */
function startGearHelperThinking(app) {
    const store = app.store;
    const gameState = app.gameState;
    const analysis = beginVenueAnalysis(store, gameState);
    const startedAt = Date.now();
    const token = {};
    gearHelperView = { stage: "thinking", progress: 0, token: token };
    app.refresh();

    function workOnIt() {
        // Moved to another tab (or started over): stop, nothing was paid.
        if (gearHelperView.token !== token) {
            return;
        }
        const sliceStart = Date.now();
        let done = false;
        while (!done && Date.now() - sliceStart < 12) {
            done = analysis.step(8);
        }
        gearHelperView.progress = analysis.total > 0 ? analysis.done / analysis.total : 1;
        const fill = document.querySelector(".gear-helper-progress-fill");
        if (fill) {
            fill.style.width = Math.round(gearHelperView.progress * 100) + "%";
        }
        if (!done || Date.now() - startedAt < GEAR_HELPER_MIN_THINKING_MS) {
            window.setTimeout(workOnIt, done ? 60 : 0);
            return;
        }
        finishGearHelperThinking(app, analysis.finish());
    }
    window.setTimeout(workOnIt, 0);
}

function finishGearHelperThinking(app, analysis) {
    const store = app.store;
    const gameState = app.gameState;
    const choice = chooseHelperGoals(store, gameState, analysis);

    if (choice.nothingWorks || choice.offered.length === 0) {
        gearHelperView = { stage: "nothing" };
        app.refresh();
        return;
    }

    const payment = buyGearHelperOffer(store, gameState, choice);
    if (!payment.ok) {
        gearHelperView = { stage: "idle" };
        window.alert(payment.message);
        app.refresh();
        return;
    }
    app.save();

    gearHelperView = { stage: "choosing" };
    app.refresh();
}

/**
 * The last tip, opened up, just as it looked right after picking it.
 */
function makeGearHelperAdvice(app, tip) {
    const gameState = app.gameState;
    const parts = [];

    parts.push(makeHelperSpeech({ name: tip.helperName }, tip.says));

    parts.push(makeElement("h3", "gear-helper-heading", tip.isCurrent ? "Keep this on" : "Put this on"));
    parts.push(makeBox("div", "stat-list", tip.setup.map(part =>
        makeStatRow(capitaliseFirstLetter(part.slot), part.name))));
    if (!tip.isCurrent) {
        parts.push(makeElement("p", "hint", "It's lit up in your bag below. Nothing has been changed on your rod."));
    }

    if (tip.facts.length > 0) {
        parts.push(makeElement("h3", "gear-helper-heading", "Your Journal says"));
        for (const fact of tip.facts) {
            parts.push(makeElement("p", "gear-helper-fact", fact));
        }
    }

    for (const line of tip.tips) {
        parts.push(makeElement("p", "warn-line", line));
    }

    parts.push(makeElement("p", "hint", tip.helperName + " said this at " + tip.place + " on " + tip.when + "."));

    // Save as setup, so putting it on is one tap on Load - the helper still
    // never equips it.
    if (!tip.isCurrent) {
        const nameField = makeElement("input", "field-input");
        nameField.type = "text";
        nameField.maxLength = 40;
        nameField.value = tip.setupName;
        const nameWrapper = makeElement("label", "field");
        nameWrapper.appendChild(makeElement("span", "field-label", "Save as a setup"));
        nameWrapper.appendChild(nameField);
        parts.push(nameWrapper);
        parts.push(makeButton("Save as setup", "secondary-button", function () {
            const result = saveSetupSlots(gameState, nameField.value, Object.assign({}, tip.slots));
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            app.save();
            app.refresh();
        }));
    }

    parts.push(makeButton("Close", "secondary-button", function () {
        gearHelperView = { stage: "idle" };
        app.refresh();
    }));
    return parts;
}
