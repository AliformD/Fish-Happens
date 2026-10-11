// ---------------------------------------------------------------------------
// dev-practice.js
// Developer mode's "Practice a catch": plays the real catching minigame
// against a fish you pick, at a difficulty you dial in, for no reward at all.
//
// It exists to check the minigame stages still work - the cast bar, the hook
// set, Rod pull, Wear it out, Reel it in and Heads up! - without having to
// wait for the right fish to bite.
//
// HOW "NO REWARD" IS KEPT: the practice runs on a throwaway copy of the save
// (structuredClone below). Every stage still calls the same finish functions
// it always does, so nothing about the minigame is faked - but whatever they
// record (money, the livewell, the journal, bait, gear wear) lands on the
// copy, which is thrown away the moment the practice ends. The real save is
// never touched and never saved.
//
// Only shown when Developer mode is on (More screen). See drawMoreScreen in
// app.js.
// ---------------------------------------------------------------------------

// The dials, remembered while the page is open. Deliberately not part of the
// save: they are a testing tool, not progress.
let practiceDials = null;

// What happened on the last practice, shown under the Practice button.
let lastPracticeResult = null;

/**
 * The dials, filled in from a rarity's own difficulty tier so they start at
 * exactly what a real fish of that rarity would play like.
 */
function makePracticeDialsForRarity(store, gameState, rarity) {
    const tier = store.difficultyTiers[rarity] || {};

    function tierNumber(fieldName, fallback) {
        return typeof tier[fieldName] === "number" ? tier[fieldName] : fallback;
    }

    return {
        rarity: rarity,
        fishId: null,
        sizePercent: 50,
        aggression: tierNumber("aggression", 0.3),
        hooksetBarMs: tierNumber("hookset_bar_ms", 1200),
        // The target a real fish of this rarity would get at half its size.
        hooksetTargetPercent: Math.round(computeHooksetGrace(store, gameState,
            { catchable: { type: "fish", rarity: rarity }, fractionOfRange: 0.5 }) * 100),
        rodPullBeats: tierNumber("rod_pull_beats", 4),
        stamina: tierNumber("stamina", 5),
        tensionBandWidth: tierNumber("tension_band_width", 0.3),
        headsUpPercent: 15,
        alwaysFight: true,
        ignoreGearLimits: true
    };
}

function getPracticeDials(store, gameState) {
    if (practiceDials === null) {
        practiceDials = makePracticeDialsForRarity(store, gameState, "common");
    }
    return practiceDials;
}

/**
 * Every fish of one rarity, by name.
 */
function listPracticeFish(store, rarity) {
    return store.lists.fish
        .filter(function (fish) { return fish.rarity === rarity; })
        .sort(function (first, second) { return first.name.localeCompare(second.name); });
}

/**
 * The fish this practice uses: the one picked, or a random one of the chosen
 * rarity. The dials go on as a fight_override, which is the same way a real
 * fish's own data can override its tier (getFightSettings, js/data/content.js),
 * so every stage reads them without knowing it is a practice.
 */
function buildPracticeCatchable(store, dials) {
    let fish = dials.fishId ? findById(store, dials.fishId) : null;
    if (!fish) {
        const choices = listPracticeFish(store, dials.rarity);
        if (choices.length === 0) {
            return null;
        }
        fish = choices[Math.floor(randomFraction() * choices.length)];
    }

    // Only the dials moved away from the rarity's own numbers go on as an
    // override - the rest are left to the size dial, which blends them the
    // way a real fish of that size would fight (getCatchFightSettings,
    // js/game/fight.js).
    const tier = store.difficultyTiers[dials.rarity] || {};
    const override = Object.assign({}, fish.fight_override || {});
    const dialFields = {
        aggression: "aggression",
        hookset_bar_ms: "hooksetBarMs",
        rod_pull_beats: "rodPullBeats",
        stamina: "stamina",
        tension_band_width: "tensionBandWidth"
    };
    for (const fieldName of Object.keys(dialFields)) {
        const dialValue = dials[dialFields[fieldName]];
        if (dialValue !== tier[fieldName]) {
            override[fieldName] = dialValue;
        }
    }

    // "Always fight" plays every minigame, whatever the fish's size.
    if (dials.alwaysFight) {
        override.min_fight_steps = 3;
    }

    return Object.assign({}, fish, { fight_override: override });
}

/**
 * Stands in for beginCast (js/game/cast.js) during a practice. Builds the
 * same kind of cast session, but with the chosen fish always biting after a
 * short wait, at the chosen size - instead of rolling what swims by.
 */
function beginPracticeCast(store, gameState, castPowerFraction, dials) {
    const gear = resolveSetupGear(store, gameState);
    const setupProblems = findSetupProblems(gear);
    if (setupProblems.length > 0) {
        return { ok: false, setupProblems: setupProblems };
    }

    const catchable = buildPracticeCatchable(store, dials);
    if (!catchable) {
        return { ok: false, setupProblems: ["There are no " + dials.rarity + " fish to practice on."] };
    }

    const location = findById(store, gameState.world.location);
    const fishableDepths = listFishableDepths(gameState.world, location);
    const castDepth = depthFromCastPower(store, gear, fishableDepths, castPowerFraction,
        listBoatDepths(gameState.world, location));
    const castWorld = Object.assign({}, gameState.world, { depth: castDepth });
    const conditions = buildConditionSet(store, gear, castWorld);

    const fractionOfRange = Math.max(0, Math.min(1, dials.sizePercent / 100));
    const sizeRange = catchable.size_lb;
    const sizeInPounds = (sizeRange && typeof sizeRange.min === "number" && typeof sizeRange.max === "number")
        ? sizeRange.min + fractionOfRange * (sizeRange.max - sizeRange.min)
        : null;

    const catchResult = {
        catchable: catchable,
        sizeInPounds: sizeInPounds,
        isTrophy: false,
        isWorldRecord: false,
        sizeBandId: null,
        fractionOfRange: fractionOfRange,
        aggression: dials.aggression,
        conditions: conditions,
        wasFallback: false,
        poolSize: 1,
        chanceOfThisCatch: 0,
        isPerfectSetupMatch: false
    };

    // The hook-set bar is rolled the normal way, then its target is widened
    // or narrowed to the dial, keeping the perfect strip in its middle.
    const hooksetConfig = getHooksetConfig(store);
    const hooksetBar = buildHooksetBar(store, gameState, gear, catchable, catchResult);
    const width = Math.max(0.02, Math.min(dials.hooksetTargetPercent / 100,
        hooksetConfig.targetMaxPosition - hooksetConfig.targetMinPosition));
    const targetFrom = randomBetween(hooksetConfig.targetMinPosition, hooksetConfig.targetMaxPosition - width);
    const perfectWidth = width * computeHooksetPerfectShare(store, catchResult);
    hooksetBar.targetFrom = targetFrom;
    hooksetBar.targetTo = targetFrom + width;
    hooksetBar.perfectFrom = targetFrom + (width - perfectWidth) / 2;
    hooksetBar.perfectTo = hooksetBar.perfectFrom + perfectWidth;

    return {
        ok: true,
        gear: gear,
        castDepth: castDepth,
        catchResult: catchResult,
        worldChanges: [],
        conditions: conditions,
        passers: [],
        noBite: false,
        waitMs: randomBetween(1500, 3000),
        baitMessage: null,
        gearMessages: [],
        hooksetBar: hooksetBar,
        plan: planFightStages(store, gameState, catchResult, gear),
        gearFailure: dials.ignoreGearLimits ? null : findGearFailure(store, gear, catchResult, false),
        dragLb: computeDragSettingLb(store, gameState, gear),
        encounterPause: computeEncounterPause(store, gear, catchResult, gameState.world.location)
    };
}

/**
 * Runs one practice catch in the real minigame overlay.
 */
function startPracticeCatch(app) {
    const dials = getPracticeDials(app.store, app.gameState);

    // The throwaway copy of the save. Simplified Fights is switched off on
    // it, since skipping the fight would defeat the point of practising.
    const practiceState = structuredClone(app.gameState);
    practiceState.settings.simplifiedFights = false;

    // A copy of the store that differs only in how often Heads up! appears.
    const headsUp = Object.assign({}, app.store.gameConfig.heads_up || {}, {
        trigger_chance: dials.headsUpPercent / 100
    });
    const practiceStore = Object.assign({}, app.store, {
        gameConfig: Object.assign({}, app.store.gameConfig, { heads_up: headsUp })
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

        // The cast stage (minigame-cast.js) calls this instead of beginCast.
        practiceCast: function (store, gameState, castPowerFraction) {
            return beginPracticeCast(store, gameState, castPowerFraction, dials);
        }
    };

    startMinigame(practiceApp, function (outcome) {
        playCatchSounds(practiceApp, outcome);
        lastPracticeResult = describePracticeOutcome(outcome);
        app.refresh();
    });
}

/**
 * One line saying how the practice went.
 */
function describePracticeOutcome(outcome) {
    const name = outcome.catchResult ? outcome.catchResult.catchable.name : "the fish";
    const size = outcome.catchResult && typeof outcome.catchResult.sizeInPounds === "number"
        ? " (" + formatWeightInPounds(outcome.catchResult.sizeInPounds) + ")"
        : "";

    if (outcome.kind === "landed" || outcome.kind === "released") {
        return { good: true, text: "Caught the " + name + size + "! (Practice - nothing was kept.)" };
    }
    if (outcome.kind === "escaped" || outcome.kind === "lost") {
        return { good: false, text: "Lost the " + name + size + ": " + outcome.failure.headline
            + " " + outcome.failure.explanation };
    }
    if (outcome.kind === "invalid_setup") {
        return { good: false, text: "Can't practice yet: " + outcome.setupProblems.join(" ") };
    }
    return { good: false, text: "Nothing bit." };
}

/**
 * One slider dial: a label, a short explanation, and the value shown next to
 * it. format turns the stored number into the text shown.
 */
function makePracticeSliderRow(title, explanation, min, max, step, value, format, whenChanged) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    const slider = makeElement("input", "volume-slider");
    slider.type = "range";
    slider.min = String(min);
    slider.max = String(max);
    slider.step = String(step);
    slider.value = String(value);

    const readout = makeElement("span", "volume-readout", format(value));

    slider.addEventListener("input", function () {
        const newValue = Number(slider.value);
        readout.textContent = format(newValue);
        whenChanged(newValue);
    });

    row.appendChild(makeBox("div", "volume-slider-wrap", [slider, readout]));
    return row;
}

/**
 * One on/off dial.
 */
function makePracticeToggleRow(title, explanation, isOn, whenChanged) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    row.appendChild(makeButton(isOn ? "ON" : "OFF",
        isOn ? "setting-toggle setting-on" : "setting-toggle",
        function () { whenChanged(!isOn); }));
    return row;
}

/**
 * The Practice a catch panel, with its button and every dial.
 */
function makePracticePanel(app) {
    const store = app.store;
    const dials = getPracticeDials(store, app.gameState);

    const panel = makeElement("section", "panel");
    panel.appendChild(makeElement("h2", "panel-title", "Practice a catch"));
    panel.appendChild(makeElement("p", "hint",
        "Plays the real catching minigame with the fish and difficulty set below,"
        + " using the gear you have equipped. Nothing you catch is kept: no money,"
        + " no livewell, no journal, no bait used, no gear worn."));

    panel.appendChild(makeButton("Practice a catch", "primary-button", function () {
        startPracticeCatch(app);
    }));

    if (lastPracticeResult) {
        panel.appendChild(makeElement("p",
            lastPracticeResult.good ? "hint" : "warn-line",
            lastPracticeResult.text));
    }

    // --- Which fish ---------------------------------------------------------
    const rarityOptions = (store.vocabulary.rarities || Object.keys(store.difficultyTiers))
        .filter(function (rarity) { return store.difficultyTiers[rarity]; })
        .map(function (rarity) { return { value: rarity, label: capitaliseFirstLetter(rarity) }; });

    const fishOptions = [{ value: null, label: "Any " + dials.rarity + " fish" }];
    for (const fish of listPracticeFish(store, dials.rarity)) {
        fishOptions.push({ value: fish.id, label: fish.name });
    }

    panel.appendChild(makeBox("div", "field-grid", [
        makeDropdown("Difficulty tier", rarityOptions, dials.rarity, function (newRarity) {
            // A new tier resets every dial to that tier's real numbers.
            const keep = { headsUpPercent: dials.headsUpPercent, alwaysFight: dials.alwaysFight,
                ignoreGearLimits: dials.ignoreGearLimits };
            practiceDials = Object.assign(makePracticeDialsForRarity(store, app.gameState, newRarity), keep);
            app.refresh();
        }),
        makeDropdown("Fish", fishOptions, dials.fishId, function (newFishId) {
            dials.fishId = newFishId;
            app.refresh();
        })
    ]));

    panel.appendChild(makeButton("Reset dials to this tier", "link-button", function () {
        practiceDials = makePracticeDialsForRarity(store, app.gameState, dials.rarity);
        app.refresh();
    }));

    // --- The dials ----------------------------------------------------------
    function percent(value) { return Math.round(value * 100) + "%"; }

    panel.appendChild(makePracticeSliderRow("Fish size",
        "Where in its species' size range the fish is. Bigger fish fight harder.",
        0, 100, 5, dials.sizePercent, function (value) { return value + "%"; },
        function (value) { dials.sizePercent = value; }));

    panel.appendChild(makePracticeSliderRow("Hook-set speed",
        "How long the hook-set bar takes to fill. Lower is faster and harder.",
        300, 2500, 50, dials.hooksetBarMs, function (value) { return (value / 1000).toFixed(2) + "s"; },
        function (value) { dials.hooksetBarMs = value; }));

    panel.appendChild(makePracticeSliderRow("Hook-set target",
        "How wide the target on the hook-set bar is. Smaller is harder.",
        2, 60, 1, dials.hooksetTargetPercent, function (value) { return value + "%"; },
        function (value) { dials.hooksetTargetPercent = value; }));

    panel.appendChild(makePracticeSliderRow("Rod pull beats",
        "How many beats you have to hit in the Rod pull.",
        1, 12, 1, dials.rodPullBeats, String,
        function (value) { dials.rodPullBeats = value; }));

    panel.appendChild(makePracticeSliderRow("Fish stamina",
        "How long it takes to wear the fish out.",
        1, 30, 1, dials.stamina, String,
        function (value) { dials.stamina = value; }));

    panel.appendChild(makePracticeSliderRow("Tension band",
        "How wide the green safe band is in Wear it out. Smaller is harder.",
        0.05, 0.6, 0.01, dials.tensionBandWidth, percent,
        function (value) { dials.tensionBandWidth = value; }));

    panel.appendChild(makePracticeSliderRow("Aggression",
        "How often the fish runs, jumps and dives.",
        0, 1, 0.05, dials.aggression, percent,
        function (value) { dials.aggression = value; }));

    panel.appendChild(makePracticeSliderRow("Heads up! chance",
        "The chance of a Heads up! as each fight stage starts. 100% to practice it every time.",
        0, 100, 5, dials.headsUpPercent, function (value) { return value + "%"; },
        function (value) { dials.headsUpPercent = value; }));

    panel.appendChild(makePracticeToggleRow("Always fight",
        "Stops the fish being caught early, so you get to play every stage.",
        dials.alwaysFight, function (isOn) { dials.alwaysFight = isOn; app.refresh(); }));

    panel.appendChild(makePracticeToggleRow("Ignore gear limits",
        "Your line and rod never break just because the fish is too big for them.",
        dials.ignoreGearLimits, function (isOn) { dials.ignoreGearLimits = isOn; app.refresh(); }));

    return panel;
}
