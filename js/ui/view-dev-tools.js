// ---------------------------------------------------------------------------
// view-dev-tools.js
// Developer mode's testing panels on the More screen (Angel, 2026-10-08):
// where you are, the clock and the sky, the market board, money, gear and
// bait, and the Journal. The rules live in js/game/dev-tools.js; this file
// only draws the controls.
//
// Only drawn in Developer mode - see drawDeveloperTools in app.js. The
// Journal's own step buttons are in makeDevJournalSteps below, which
// view-journal.js only calls in Developer mode too.
// ---------------------------------------------------------------------------

// What the panels have picked so far, remembered while the page is open so
// a redraw does not reset them. Deliberately not in the save.
const devPicks = {
    location: null,
    weather: null,
    wantKind: null,
    wantTarget: null,
    wantMultiplier: null,
    gearStore: "rods",
    gearId: null,
    gearRarity: null,
    gearCount: 1,
    journalPlace: "all",
    journalPhase: 4
};

// The last thing each panel did, shown at the top of that panel.
const devMessages = {};

/**
 * Runs one tool, remembers what it said for its panel, saves and redraws.
 */
function runDevTool(app, panelName, result) {
    devMessages[panelName] = result;
    app.save();
    app.refresh();
}

/**
 * The last message a panel's tool gave, or nothing.
 */
function makeDevMessage(panelName) {
    const result = devMessages[panelName];
    if (!result) {
        return null;
    }
    return makeElement("p", result.ok ? "hint dev-message" : "warn-line", result.message);
}

/**
 * A labelled number box, styled like the dropdowns.
 */
function makeDevNumberField(labelText, value, whenChanged) {
    const wrapper = makeElement("label", "field");
    wrapper.appendChild(makeElement("span", "field-label", labelText));
    const input = makeElement("input", "field-input");
    input.type = "number";
    input.value = String(value);
    input.addEventListener("change", function () {
        whenChanged(input.value);
    });
    wrapper.appendChild(input);
    return { wrapper: wrapper, input: input };
}

/**
 * A panel with a title, a one-line hint and its last message.
 */
function makeDevPanel(panelName, titleText, hintText) {
    const panel = makeElement("section", "panel dev-panel");
    panel.appendChild(makeElement("h2", "panel-title", titleText));
    if (hintText) {
        panel.appendChild(makeElement("p", "hint", hintText));
    }
    const message = makeDevMessage(panelName);
    if (message) {
        panel.appendChild(message);
    }
    return panel;
}

/**
 * One row in a dev list: some text on the left and a button on the right.
 */
function makeDevRow(text, buttonLabel, whenPressed) {
    const row = makeElement("div", "dev-row");
    row.appendChild(makeElement("span", "dev-row-text", text));
    row.appendChild(makeButton(buttonLabel, "link-button", whenPressed));
    return row;
}

// ---------------------------------------------------------------------------
// Place, time and weather
// ---------------------------------------------------------------------------

function makeDevWorldPanel(app) {
    const store = app.store;
    const gameState = app.gameState;
    const world = gameState.world;
    const vocabulary = store.vocabulary;

    const panel = makeDevPanel("world", "Place, time and weather",
        "Changes things right now. The Hold settings keep one where it is until"
        + " you set it back to Let it run.");

    // Where you are - every place, unlocked or not. Picking one goes there.
    const placeOptions = store.lists.locations.map(function (place) {
        const locked = isLocationUnlocked(store, gameState, place.id) ? "" : " (locked)";
        return { value: place.id, label: place.name + locked };
    });
    const timeOptions = getWorldConfig(store).timeBands.map(function (band) {
        return { value: band.name, label: capitaliseFirstLetter(band.name) + " (" + formatClock(band.from_hour * 60) + ")" };
    });
    const weatherOptions = (vocabulary.weather_states || []).map(function (state) {
        return { value: state, label: capitaliseFirstLetter(readableId(state)) };
    });

    panel.appendChild(makeBox("div", "field-grid", [
        makeDropdown("Go to", placeOptions, world.location, function (locationId) {
            runDevTool(app, "world", devMoveToLocation(store, gameState, locationId));
        }),
        makeDropdown("Time of day", timeOptions, world.time, function (bandName) {
            runDevTool(app, "world", devSetTimeOfDay(store, gameState, bandName));
        }),
        makeDropdown("Weather now", weatherOptions, world.weather, function (state) {
            runDevTool(app, "world", devSetWeatherNow(store, gameState, state));
        })
    ]));

    // The holds - these were the old Content testing panel.
    function makeHoldDropdown(labelText, worldField, allowedWords) {
        const options = [{ value: null, label: "Let it run" }];
        for (const word of allowedWords) {
            options.push({ value: word, label: capitaliseFirstLetter(readableId(word)) });
        }
        const frozenField = "frozen" + worldField.charAt(0).toUpperCase() + worldField.slice(1);

        return makeDropdown(labelText, options, gameState[frozenField] || null, function (newValue) {
            gameState[frozenField] = newValue;
            if (newValue !== null) {
                world[worldField] = newValue;
            }
            app.save();
            app.refresh();
        });
    }

    panel.appendChild(makeBox("div", "field-grid", [
        makeHoldDropdown("Hold time",    "time",    vocabulary.time_bands || []),
        makeHoldDropdown("Hold weather", "weather", vocabulary.weather_states || []),
        makeHoldDropdown("Hold season",  "season",  vocabulary.seasons || [])
    ]));

    return panel;
}

// ---------------------------------------------------------------------------
// Market wants
// ---------------------------------------------------------------------------

function makeDevMarketPanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const panel = makeDevPanel("market", "Market wants",
        "Take wants off the board, add any want you like, or roll a new board."
        + " The board is never left empty.");

    const list = makeElement("div", "dev-list");
    (gameState.activeBonuses || []).forEach(function (bonus, index) {
        list.appendChild(makeDevRow(bonus.label + " - x" + bonus.multiplier + " (" + describeTimeLeft(gameState, bonus) + ")",
            "Remove", function () {
                runDevTool(app, "market", devRemoveWant(store, gameState, index));
            }));
    });
    panel.appendChild(list);

    panel.appendChild(makeButton("Roll a new board", "secondary-button", function () {
        runDevTool(app, "market", devRollNewMarketBoard(store, gameState));
    }));

    // Adding a want: what kind, what about, and how much it pays.
    const kinds = devListWantKinds(store);
    if (!kinds.includes(devPicks.wantKind)) {
        devPicks.wantKind = kinds[0];
    }
    const targets = devListWantTargets(store, devPicks.wantKind);
    if (!targets.some(choice => String(choice.value) === String(devPicks.wantTarget))) {
        devPicks.wantTarget = targets.length > 0 ? targets[0].value : null;
    }
    if (typeof devPicks.wantMultiplier !== "number") {
        devPicks.wantMultiplier = devTypicalWantMultiplier(store, devPicks.wantKind);
    }

    const kindOptions = kinds.map(kind => ({ value: kind, label: capitaliseFirstLetter(readableId(kind)) }));
    const targetOptions = targets.map(choice => ({ value: String(choice.value), label: choice.label }));

    const multiplierField = makeDevNumberField("Pays x", devPicks.wantMultiplier, function (text) {
        devPicks.wantMultiplier = Number(text);
    });
    multiplierField.input.step = "0.1";
    multiplierField.input.min = "0.1";

    panel.appendChild(makeBox("div", "field-grid", [
        makeDropdown("Want kind", kindOptions, devPicks.wantKind, function (kind) {
            devPicks.wantKind = kind;
            devPicks.wantTarget = null;
            devPicks.wantMultiplier = devTypicalWantMultiplier(store, kind);
            app.refresh();
        }),
        makeDropdown("About", targetOptions, String(devPicks.wantTarget), function (value) {
            devPicks.wantTarget = value;
        }),
        multiplierField.wrapper
    ]));

    panel.appendChild(makeButton("Add this want", "secondary-button", function () {
        devPicks.wantMultiplier = Number(multiplierField.input.value);
        runDevTool(app, "market", devAddWant(store, gameState, devPicks.wantKind,
            devPicks.wantTarget, devPicks.wantMultiplier));
    }));

    return panel;
}

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

function makeDevMoneyPanel(app) {
    const gameState = app.gameState;

    const panel = makeDevPanel("money", "Money",
        "Not written in the money book, so the day's totals stay true to play.");

    const amountField = makeDevNumberField("Money", Math.round(gameState.money), function () {});
    amountField.input.min = "0";
    amountField.input.step = "1";
    panel.appendChild(amountField.wrapper);

    panel.appendChild(makeButton("Set money", "secondary-button", function () {
        runDevTool(app, "money", devSetMoney(gameState, amountField.input.value));
    }));

    const quickButtons = makeElement("div", "button-row");
    for (const amount of [-1000, -100, 100, 1000, 10000]) {
        const label = (amount > 0 ? "+" : "-") + formatMoney(Math.abs(amount));
        quickButtons.appendChild(makeButton(label, "secondary-button", function () {
            runDevTool(app, "money", devChangeMoney(gameState, amount));
        }));
    }
    panel.appendChild(quickButtons);

    return panel;
}

// ---------------------------------------------------------------------------
// Gear and bait
// ---------------------------------------------------------------------------

const DEV_GEAR_STORES = [
    { value: "rods",  label: "Rods" },
    { value: "reels", label: "Reels" },
    { value: "lines", label: "Lines" },
    { value: "lures", label: "Lures" },
    { value: "rigs",  label: "Rigs" },
    { value: "baits", label: "Bait" }
];

/**
 * A short name for one item, with its tier, for the dev dropdowns.
 */
function describeDevGearChoice(entry) {
    return entry.name + (entry.tier ? " (" + entry.tier + ")" : "");
}

function makeDevGearPanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const panel = makeDevPanel("gear", "Gear and bait",
        "Add any item, or take things out of your bags. Bags still have their"
        + " size limits.");

    // --- Adding -----------------------------------------------------------
    const tierOrder = store.vocabulary.location_tiers || [];
    const choices = (store.lists[devPicks.gearStore] || []).slice().sort(function (a, b) {
        const tierDifference = tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier);
        return tierDifference !== 0 ? tierDifference : String(a.name).localeCompare(String(b.name));
    });
    if (!choices.some(entry => entry.id === devPicks.gearId)) {
        devPicks.gearId = choices.length > 0 ? choices[0].id : null;
    }

    const rarityOptions = [{ value: null, label: "As written" }].concat(
        (store.vocabulary.rarities || []).map(rarity => ({ value: rarity, label: capitaliseFirstLetter(rarity) })));

    const isBait = devPicks.gearStore === "baits";
    const countField = makeDevNumberField(isBait ? "Stacks" : "How many", devPicks.gearCount, function (text) {
        devPicks.gearCount = Number(text);
    });
    countField.input.min = "1";
    countField.input.max = "50";

    const fields = [
        makeDropdown("Kind", DEV_GEAR_STORES, devPicks.gearStore, function (storeName) {
            devPicks.gearStore = storeName;
            devPicks.gearId = null;
            app.refresh();
        }),
        makeDropdown("Item", choices.map(entry => ({ value: entry.id, label: describeDevGearChoice(entry) })),
            devPicks.gearId, function (contentId) {
                devPicks.gearId = contentId;
            })
    ];
    if (!isBait) {
        fields.push(makeDropdown("Rarity", rarityOptions, devPicks.gearRarity, function (rarity) {
            devPicks.gearRarity = rarity;
        }));
    }
    fields.push(countField.wrapper);
    panel.appendChild(makeBox("div", "field-grid", fields));

    panel.appendChild(makeButton("Add to bags", "secondary-button", function () {
        devPicks.gearCount = Number(countField.input.value);
        runDevTool(app, "gear", devAddGear(store, gameState, devPicks.gearId, devPicks.gearCount,
            isBait ? null : devPicks.gearRarity));
    }));

    // --- Removing ---------------------------------------------------------
    const equippedIds = Object.values(gameState.equippedSetup || {});

    panel.appendChild(makeElement("h3", "dev-subhead",
        "Backpack (" + getUsedSlots(gameState, "gear", store) + " of " + getCapacity(store, gameState, "gear") + ")"));
    const gearList = makeElement("div", "dev-list");
    for (const instance of gameState.inventory.gear) {
        const entry = findById(store, instance.contentId);
        const rarity = effectiveGearRarity(entry, instance);
        const text = (entry ? entry.name : instance.contentId)
            + (rarity ? " - " + rarity : "")
            + (equippedIds.includes(instance.instanceId) ? " (in use)" : "");
        gearList.appendChild(makeDevRow(text, "Remove", function () {
            runDevTool(app, "gear", devRemoveGear(store, gameState, instance.instanceId));
        }));
    }
    panel.appendChild(gearList);

    panel.appendChild(makeElement("h3", "dev-subhead",
        "Bait (" + getUsedSlots(gameState, "bait", store) + " of " + getCapacity(store, gameState, "bait") + ")"));
    const baitList = makeElement("div", "dev-list");
    for (const stack of gameState.inventory.bait) {
        const entry = findById(store, stack.contentId);
        const uses = stack.usesRemaining === Infinity ? "never runs out" : stack.usesRemaining + " casts";
        const text = (entry ? entry.name : stack.contentId) + " - " + uses;
        if (stack.isFreeBait) {
            const row = makeElement("div", "dev-row");
            row.appendChild(makeElement("span", "dev-row-text", text + " (always stays)"));
            baitList.appendChild(row);
            continue;
        }
        baitList.appendChild(makeDevRow(text, "Remove", function () {
            runDevTool(app, "gear", devRemoveBait(store, gameState, stack.contentId));
        }));
    }
    panel.appendChild(baitList);

    return panel;
}

// ---------------------------------------------------------------------------
// Journal
// ---------------------------------------------------------------------------

function makeDevJournalPanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const panel = makeDevPanel("journal", "Journal",
        "Phases: 1 unknown, 2 glimpsed, 3 caught once, 4 full info. Each fish card"
        + " in the Journal also has its own step back and step forward buttons.");

    const placeOptions = [{ value: "all", label: "Every place" }].concat(
        store.lists.locations.map(place => ({ value: place.id, label: place.name })));
    const phaseOptions = [
        { value: "1", label: "1 - Unknown" },
        { value: "2", label: "2 - Glimpsed" },
        { value: "3", label: "3 - Caught once" },
        { value: "4", label: "4 - Full info" }
    ];

    panel.appendChild(makeBox("div", "field-grid", [
        makeDropdown("Fish at", placeOptions, devPicks.journalPlace, function (placeId) {
            devPicks.journalPlace = placeId;
        }),
        makeDropdown("Set to phase", phaseOptions, String(devPicks.journalPhase), function (phase) {
            devPicks.journalPhase = Number(phase);
        })
    ]));

    panel.appendChild(makeButton("Set every fish there", "secondary-button", function () {
        runDevTool(app, "journal", devSetJournalPhaseForPlace(store, gameState,
            devPicks.journalPlace, devPicks.journalPhase));
    }));

    return panel;
}

/**
 * The little "step back / step forward" strip under a fish's Journal card,
 * in Developer mode only.
 */
function makeDevJournalSteps(app, catchable) {
    const phase = computeJournalPhase(app.store, app.gameState, catchable.id);
    const strip = makeElement("div", "dev-journal-steps");

    const back = makeButton("< Step back", "link-button", function () {
        devStepJournalPhase(app.store, app.gameState, catchable.id, -1);
        app.save();
        app.refresh();
    });
    back.disabled = phase <= 1;

    const forward = makeButton("Step forward >", "link-button", function () {
        devStepJournalPhase(app.store, app.gameState, catchable.id, 1);
        app.save();
        app.refresh();
    });
    forward.disabled = phase >= 4;

    strip.appendChild(back);
    strip.appendChild(makeElement("span", "dev-journal-phase", "Dev: phase " + phase));
    strip.appendChild(forward);
    return strip;
}

// ---------------------------------------------------------------------------
// Gear Helper brain (Angel, 2026-10-08 - plan step 1)
// ---------------------------------------------------------------------------

// The last answer the brain gave, and where and when it was asked. It is
// only worked out when the button is pressed - trying every setup the
// player owns takes a moment, so it never runs on every redraw.
let devHelperAnswer = null;

function makeDevHelperPanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const panel = makeDevPanel("helper", "Gear Helper brain",
        "Tries every setup you could build from the gear you own, here and now, and shows"
        + " the best one for each fish. It only looks: nothing is equipped, no money is"
        + " taken and no luck is used up. Players never see these numbers.");

    panel.appendChild(makeButton("Work it out", "secondary-button", function () {
        const startedAt = Date.now();
        const analysis = analyseVenueForHelper(store, gameState);
        devHelperAnswer = {
            analysis: analysis,
            goals: chooseHelperGoals(store, gameState, analysis),
            milliseconds: Date.now() - startedAt
        };
        app.refresh();
    }));

    if (!devHelperAnswer) {
        return panel;
    }

    const analysis = devHelperAnswer.analysis;
    const reachable = analysis.fish.filter(row => row.best !== null);
    panel.appendChild(makeElement("p", "hint",
        (analysis.location ? analysis.location.name : "?") + ", " + analysis.time + ", "
        + analysis.weather + ", " + analysis.season + ". Tried " + analysis.setupCount
        + " setups in " + devHelperAnswer.milliseconds + " ms. " + reachable.length + " of "
        + analysis.fish.length + " fish here can bite on something you own."));

    panel.appendChild(makeElement("h3", "dev-subhead", "Goals it would offer"));
    const goals = devHelperAnswer.goals;
    if (goals.nothingWorks) {
        panel.appendChild(makeElement("p", "warn-line",
            "Nothing here bites on anything you own: no charge, and it suggests opening boxes."));
    } else if (goals.littleGear) {
        panel.appendChild(makeElement("p", "hint", "Little gear: money comes first, and it suggests opening boxes."));
    }
    for (const goal of goals.available) {
        const isOffered = goals.offered.includes(goal);
        const lines = [makeElement("div", "dev-row-text", (isOffered ? "OFFERED: " : "also: ") + goal.id
            + (goal.catchable ? " - " + goal.catchable.name : "")
            + " (priority " + goal.priority + ")")];
        lines.push(makeElement("div", "hint", describeHelperSetup(goal.setup).map(part => part.name).join(" / ")
            + (goal.setup.isCurrent ? " (what you have on now)" : "")));
        lines.push(makeElement("div", "hint", (goal.chance !== null
            ? describeHelperChance(store, goal.chance) + ", " : "")
            + "about " + goal.valuePerCast.toFixed(2) + " a cast"));
        if (goal.facts) {
            const known = goal.facts.requirements.map(row => row.label + ": " + row.value)
                .concat(goal.facts.hints);
            lines.push(makeElement("div", "hint", "Journal shows: " + (known.length > 0 ? known.join("; ") : "nothing yet")));
        }
        if (goal.likely) {
            lines.push(makeElement("div", "hint", "Likely catches: " + goal.likely.slice(0, 4)
                .map(item => item.isNamed ? item.catchable.name : "something new").join(", ")));
        }
        panel.appendChild(makeBox("div", "dev-helper-row", lines));
    }

    panel.appendChild(makeElement("h3", "dev-subhead", "Best setup for each fish"));
    for (const row of reachable) {
        const best = row.best;
        const oneIn = best.chance > 0 ? Math.max(1, Math.round(1 / best.chance)) : 0;
        const setupText = describeHelperSetup(best.setup).map(part => part.name).join(" / ");
        const lines = [
            makeElement("div", "dev-row-text", row.catchable.name + " (" + row.catchable.rarity
                + ", phase " + row.phase + ", caught " + row.caughtCount + ")"),
            makeElement("div", "hint", setupText),
            makeElement("div", "hint", "About 1 cast in " + oneIn + " (" + describeHelperChance(store, best.chance)
                + "), worth about " + best.valuePerCast.toFixed(2) + " a cast"
                + (best.escapeChance > 0
                    ? ", " + Math.round(best.escapeChance * 100) + "% get away on outclassed gear" : ""))
        ];
        panel.appendChild(makeBox("div", "dev-helper-row", lines));
    }

    const unreachable = analysis.fish.filter(row => row.best === null);
    if (unreachable.length > 0) {
        panel.appendChild(makeElement("p", "hint", "Nothing you own works for: "
            + unreachable.map(row => row.catchable.name).join(", ") + "."));
    }
    return panel;
}

/**
 * Every testing panel, in the order they show on the More screen.
 */
function drawDevTestingTools(app, container) {
    container.appendChild(makeDevWorldPanel(app));
    container.appendChild(makeDevMarketPanel(app));
    container.appendChild(makeDevMoneyPanel(app));
    container.appendChild(makeDevGearPanel(app));
    container.appendChild(makeDevJournalPanel(app));
    container.appendChild(makeDevHelperPanel(app));
}
