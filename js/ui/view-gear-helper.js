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
//   idle      - the "Ask ..." button and the fee
//   thinking  - "looking through your tackle", done a little at a time so
//               the screen keeps moving with a big bag
//   choosing  - the two goal cards
//   advice    - what to put on, what the Journal says, tips, Save as setup
//   nothing   - nothing here bites on anything they own; no charge
// None of this is saved except the fee and gameState.gearHelperUses /
// gearHelperPaidFor, so reloading just shows the button again (asking again
// is free until the time, weather or place changes).
// ---------------------------------------------------------------------------

let gearHelperView = { stage: "idle" };

// The shortest time "looking through your tackle" stays up, so the moment
// reads as the character thinking rather than a flicker.
const GEAR_HELPER_MIN_THINKING_MS = 700;

/**
 * Starts over when the place, day, time or weather has moved on since the
 * advice was given - it was only ever for that moment.
 */
function keepGearHelperViewCurrent(gameState) {
    if (gearHelperView.stage !== "idle" && gearHelperView.stage !== "thinking"
        && gearHelperView.moment !== describeGearHelperMoment(gameState)) {
        gearHelperView = { stage: "idle" };
    }
}

/**
 * Should this gear card light up as part of the helper's suggestion?
 * Rods, reels and lines match the exact copy it picked (each copy wears
 * differently); lures, rigs and bait match by kind.
 */
function isGearHelperPick(entry, instanceId) {
    if (gearHelperView.stage !== "advice" || !gearHelperView.highlight) {
        return false;
    }
    const highlight = gearHelperView.highlight;
    // Rods, reels and lines get a card per copy; lures, rigs and bait get
    // one card per kind.
    if (instanceId && WEARABLE_STORES.includes(entry._storeName)) {
        return highlight.instanceIds.includes(instanceId);
    }
    return highlight.contentIds.includes(entry.id);
}

/**
 * What to light up for a suggested setup.
 */
function listGearHelperHighlight(setup) {
    const highlight = { instanceIds: [], contentIds: [] };
    if (!setup.choices) {
        return highlight;
    }
    for (const slotName of Object.keys(setup.choices)) {
        const choice = setup.choices[slotName];
        if (!choice) {
            continue;
        }
        if (choice.instance) {
            highlight.instanceIds.push(choice.instance.instanceId);
        }
        highlight.contentIds.push(choice.entry.id);
    }
    return highlight;
}

function makeGearHelperPanel(app) {
    const store = app.store;
    const gameState = app.gameState;
    keepGearHelperViewCurrent(gameState);

    const helper = findVenueHelper(store, gameState.world.location);
    const children = [];

    if (helper.role) {
        children.push(makeElement("p", "hint", helper.name + " - " + helper.role + "."));
    }

    const stage = gearHelperView.stage;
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
        children.push(makeHelperSpeech(helper, [helper.greeting, gearHelperView.choice.offered.length > 1
            ? "What would you like help with?" : "Here's where I'd start."]));
        for (const goal of gearHelperView.choice.offered) {
            const card = writeHelperGoalCard(store, gameState, goal);
            const button = makeElement("button", "gear-helper-goal");
            button.type = "button";
            button.appendChild(makeElement("span", "gear-helper-goal-title", card.title));
            button.appendChild(makeElement("span", "gear-helper-goal-line", card.line));
            button.addEventListener("click", function () {
                gearHelperView.stage = "advice";
                gearHelperView.goal = goal;
                gearHelperView.highlight = listGearHelperHighlight(goal.setup);
                app.refresh();
            });
            children.push(button);
        }
        children.push(makeButton("Not now", "secondary-button", function () {
            gearHelperView = { stage: "idle" };
            app.refresh();
        }));
    } else if (stage === "advice") {
        children.push(...makeGearHelperAdvice(app, helper));
    } else {
        children.push(...makeGearHelperAskButton(app, helper));
    }

    return makePanel("Ask " + helper.name, children);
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
    const paidAlready = hasPaidForGearHelperNow(gameState);
    const parts = [];

    let label = "Ask " + helper.name + " for " + formatMoney(price);
    if (paidAlready) {
        label = "Ask " + helper.name + " again (already paid)";
    } else if (price === 0) {
        label = "Ask " + helper.name + " (free the first time)";
    }

    const button = makeButton(label, price > 0 ? "primary-button money-button" : "primary-button", function () {
        startGearHelperThinking(app);
    });
    if (gameState.money < price) {
        button.disabled = true;
    }
    parts.push(button);

    parts.push(makeElement("p", "hint", gameState.money < price
        ? "You need " + formatMoney(price) + " to ask here."
        : helper.name + " looks at your gear and your Journal and suggests something to try."
            + " You only pay if there's something worth saying, and asking again is free until the time,"
            + " the weather or the place changes."));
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
    const moment = describeGearHelperMoment(gameState);

    if (choice.nothingWorks || choice.offered.length === 0) {
        gearHelperView = { stage: "nothing", moment: moment };
        app.refresh();
        return;
    }

    const payment = payForGearHelper(store, gameState);
    if (!payment.ok) {
        gearHelperView = { stage: "idle" };
        window.alert(payment.message);
        app.refresh();
        return;
    }
    app.save();

    gearHelperView = { stage: "choosing", moment: moment, choice: choice };
    app.refresh();
}

function makeGearHelperAdvice(app, helper) {
    const store = app.store;
    const gameState = app.gameState;
    const goal = gearHelperView.goal;
    const advice = writeHelperAdvice(store, gameState, goal, gearHelperView.choice);
    const parts = [];

    parts.push(makeHelperSpeech(helper, advice.says));

    parts.push(makeElement("h3", "gear-helper-heading",
        goal.setup.isCurrent ? "Keep this on" : "Put this on"));
    parts.push(makeBox("div", "stat-list", advice.setup.map(part =>
        makeStatRow(capitaliseFirstLetter(part.slot), part.name))));
    if (!goal.setup.isCurrent) {
        parts.push(makeElement("p", "hint", "It's lit up in your bag below. Nothing has been changed on your rod."));
    }

    if (advice.facts.length > 0) {
        parts.push(makeElement("h3", "gear-helper-heading", "Your Journal says"));
        for (const fact of advice.facts) {
            parts.push(makeElement("p", "gear-helper-fact", fact));
        }
    }

    for (const tip of advice.tips) {
        parts.push(makeElement("p", "warn-line", tip));
    }

    parts.push(makeElement("p", "hint",
        "This is for right now. Asking again is free until the time, the weather or the place changes."));

    // Save as setup, so putting it on is one tap on Load - the helper still
    // never equips it.
    if (!goal.setup.isCurrent) {
        const nameField = makeElement("input", "field-input");
        nameField.type = "text";
        nameField.maxLength = 40;
        nameField.value = (helper.name + "'s pick: " + (goal.catchable
            ? nameFishForHelper(store, gameState, goal.catchable)
            : writeHelperGoalCard(store, gameState, goal).title)).slice(0, 40);
        const nameWrapper = makeElement("label", "field");
        nameWrapper.appendChild(makeElement("span", "field-label", "Save as a setup"));
        nameWrapper.appendChild(nameField);
        parts.push(nameWrapper);
        parts.push(makeButton("Save as setup", "secondary-button", function () {
            const result = saveSetupSlots(gameState, nameField.value, listHelperSetupSlots(goal.setup));
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            app.save();
            app.refresh();
        }));
    }

    if (gearHelperView.choice.offered.length > 1) {
        parts.push(makeButton("Back to the two choices", "secondary-button", function () {
            gearHelperView.stage = "choosing";
            gearHelperView.goal = null;
            gearHelperView.highlight = null;
            app.refresh();
        }));
    }
    parts.push(makeButton("Done", "secondary-button", function () {
        gearHelperView = { stage: "idle" };
        app.refresh();
    }));
    return parts;
}
