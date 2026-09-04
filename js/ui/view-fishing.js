// ---------------------------------------------------------------------------
// view-fishing.js
// The Fish screen: where you cast, and where the result is shown.
//
// It also carries two things that exist mainly for you rather than the player:
//   - the Conditions panel, which stands in for the time and weather systems
//     until Phase 3 builds them
//   - the Pool panel, which shows exactly what the current setup can catch and
//     what it cannot, which is how you test whether a setup change is doing
//     what you intended
// ---------------------------------------------------------------------------

// Screen state that does not belong in the save file.
let lastOutcome = null;
let poolIsExpanded = false;
let showUnreachable = false;

// Which depth the "what's out there" panel is previewing. Depth is chosen by
// how hard you cast now, so the panel has to be told which one to show.
let previewDepth = null;

/**
 * The card that shows what just happened on the last cast.
 */
function makeOutcomeCard(app, outcome) {
    if (!outcome) {
        return makeElement("div", "outcome outcome-idle",
            "Tap CAST to put a line in the water.");
    }

    if (outcome.kind === "invalid_setup") {
        const card = makeElement("div", "outcome outcome-bad");
        card.appendChild(makeElement("h3", "outcome-headline", "You can't cast yet."));
        for (const problem of outcome.setupProblems) {
            card.appendChild(makeElement("p", "outcome-line", problem));
        }
        card.appendChild(makeElement("p", "outcome-hint",
            "Head to the Gear screen to finish the setup."));
        return card;
    }

    if (outcome.kind === "missed") {
        const card = makeElement("div", "outcome outcome-bad");
        card.appendChild(makeElement("h3", "outcome-headline", "You missed it."));
        card.appendChild(makeElement("p", "outcome-line",
            "Something took the bait and spat it out before you set the hook."));
        card.appendChild(makeElement("p", "outcome-hint",
            "You never saw what it was, so it does not go in the journal."
            + " The bait is gone either way."));
        return card;
    }

    if (outcome.kind === "lost") {
        const card = makeElement("div", "outcome outcome-bad");
        card.appendChild(makeElement("h3", "outcome-headline", outcome.failure.headline));
        card.appendChild(makeElement("p", "outcome-line", outcome.failure.explanation));
        card.appendChild(makeElement("p", "outcome-hint",
            "You never got a look at it, so it does not go in the journal."));

        // Losing a fight is a different thing from the gear giving way, and
        // there is a setting for people who would rather not play that part.
        const wasGearFailure = outcome.failure.componentThatFailed !== undefined;
        if (!wasGearFailure && !app.gameState.settings.simplifiedFights) {
            const link = makeButton("Fights feel too twitchy? Turn on Simplified Fights",
                "link-button", function () {
                    app.showScreen("more");
                });
            card.appendChild(link);
        }

        return card;
    }

    // Landed or released - both mean the catch was identified.
    const catchResult = outcome.catchResult;
    const catchable = catchResult.catchable;

    const toneClass = outcome.isFirstEver ? "outcome outcome-new" : "outcome outcome-good";
    const card = makeElement("div", toneClass);

    if (catchResult.wasFallback) {
        card.appendChild(makeElement("h3", "outcome-headline", "Nothing's biting here."));
        card.appendChild(makeElement("p", "outcome-line",
            "You dragged up a " + catchable.name.toLowerCase() + " instead."));
        card.appendChild(makeElement("p", "outcome-hint",
            "Nothing in the water matches this setup right now. Change the depth, the bait,"
            + " or the time of day and try again."));
        return card;
    }

    if (outcome.isFirstEver) {
        card.appendChild(makeElement("div", "outcome-flag", "New discovery"));
    }

    const heading = makeElement("h3", "outcome-headline", catchable.name);
    card.appendChild(heading);

    const tagRow = makeElement("div", "tag-row");
    tagRow.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    tagRow.appendChild(makeTag(capitaliseFirstLetter(catchable.type), "type"));
    if (catchable.family) {
        tagRow.appendChild(makeTag(capitaliseFirstLetter(readableId(catchable.family)), "family"));
    }
    if (catchResult.isTrophy) {
        tagRow.appendChild(makeTag("Trophy", "trophy"));
    }
    card.appendChild(tagRow);

    if (typeof catchResult.sizeInPounds === "number") {
        card.appendChild(makeElement("p", "outcome-size", formatWeightInPounds(catchResult.sizeInPounds)));
    }

    if (catchable.description) {
        card.appendChild(makeElement("p", "outcome-flavour", catchable.description));
    }

    // How unlikely was that? A rare catch lands much harder when the game says so.
    // The cut-off is deliberately low - saying "1 cast in 12" about a bluegill
    // makes the line meaningless by the time something genuinely rare turns up.
    const rareEnoughToMention = 0.02;
    if (catchResult.chanceOfThisCatch > 0 && catchResult.chanceOfThisCatch < rareEnoughToMention) {
        const oneIn = Math.round(1 / catchResult.chanceOfThisCatch);
        card.appendChild(makeElement("p", "outcome-odds",
            "About 1 cast in " + oneIn + " with this setup."));
    }

    if (outcome.kind === "released") {
        card.appendChild(makeElement("p", "outcome-hint",
            "Your livewell is full, so it went back in the water. It is recorded in your journal."
            + " Sell something to make room."));
    }

    if (outcome.baitMessage) {
        card.appendChild(makeElement("p", "outcome-hint", outcome.baitMessage));
    }

    return card;
}

/**
 * The temporary Conditions panel.
 * Phase 3 replaces this with time passing and weather rolling on its own.
 */
function makeConditionsPanel(app) {
    const gameState = app.gameState;
    const store = app.store;
    const vocabulary = store.vocabulary;

    function makeWorldDropdown(labelText, worldField, allowedWords) {
        const options = allowedWords.map(word => ({
            value: word,
            label: capitaliseFirstLetter(readableId(word))
        }));
        return makeDropdown(labelText, options, gameState.world[worldField], function (newValue) {
            gameState.world[worldField] = newValue;
            app.save();
            app.refresh();
        });
    }

    const locationOptions = store.lists.locations.map(location => ({
        value: location.id,
        label: location.name
    }));

    const grid = makeBox("div", "field-grid", [
        makeDropdown("Location", locationOptions, gameState.world.location, function (newValue) {
            gameState.world.location = newValue;
            app.save();
            app.refresh();
        }),
        makeWorldDropdown("Time",    "time",    vocabulary.time_bands || []),
        makeWorldDropdown("Weather", "weather", vocabulary.weather_states || []),
        makeWorldDropdown("Season",  "season",  vocabulary.seasons || [])
    ]);

    const note = makeElement("p", "hint",
        "Phase 2 placeholder. Time, weather and seasons are not simulated yet - set them by hand"
        + " here to test what different conditions can reach. Phase 3 replaces this panel."
        + " Depth is no longer set here: how hard you cast decides it.");

    return makePanel("Conditions", [grid, note]);
}

/**
 * A short summary of what the player is currently fishing with.
 */
function makeSetupSummary(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState.equippedSetup);
    const problems = findSetupProblems(gear);

    const rows = [];

    const slotLabels = [
        ["rod", "Rod"], ["reel", "Reel"], ["line", "Line"],
        ["bait", "Bait"], ["lure", "Lure"], ["tackle", "Tackle"]
    ];

    for (const pair of slotLabels) {
        const slotName = pair[0];
        const label = pair[1];
        const item = gear[slotName];
        rows.push(makeStatRow(label, item ? item.name : "- empty -",
            item ? null : "stat-empty"));
    }

    const children = [makeBox("div", "stat-list", rows)];

    if (problems.length > 0) {
        for (const problem of problems) {
            children.push(makeElement("p", "warn-line", problem));
        }
    } else {
        const location = findById(store, app.gameState.world.location);
        const reachableDepths = findReachableDepths(store, gear, location);
        const lineStrength = computeEffectiveLineStrength(gear);

        const derived = makeBox("div", "stat-list", [
            makeStatRow("Line strength", lineStrength + " lb"),
            makeStatRow("Line visibility", (gear.line ? gear.line.visibility : "?") + " of 5"),
            makeStatRow("Can reach", reachableDepths.length > 0
                ? reachableDepths.map(d => capitaliseFirstLetter(d)).join(", ")
                : "nowhere at this location")
        ]);
        children.push(derived);
    }

    children.push(makeButton("Change gear", "secondary-button", function () {
        app.showScreen("gear");
    }));

    return makePanel("Your setup", children);
}

/**
 * The pool panel: everything this setup could catch right now, and why the
 * rest is out of reach. This is the panel that makes the design legible.
 */
function makePoolPanel(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState.equippedSetup);

    if (findSetupProblems(gear).length > 0) {
        return makePanel("What's out there", [
            makeElement("p", "hint", "Finish your setup to see what it can reach.")
        ]);
    }

    // Work out which depths this setup can actually reach, and which one to
    // preview. A cast that lands shallow sees a completely different pool from
    // one that reaches the channel, so showing only one at a time is honest.
    const location = findById(store, app.gameState.world.location);
    const reachableDepths = findReachableDepths(store, gear, location);

    if (reachableDepths.length === 0) {
        return makePanel("What's out there", [
            makeElement("p", "warn-line",
                "This rod cannot reach any of the water here. Try another location or another rod.")
        ]);
    }

    if (previewDepth === null || !reachableDepths.includes(previewDepth)) {
        previewDepth = reachableDepths[reachableDepths.length - 1];
    }

    const previewWorld = {
        location: app.gameState.world.location,
        depth: previewDepth,
        time: app.gameState.world.time,
        weather: app.gameState.world.weather,
        season: app.gameState.world.season
    };

    const pool = previewPool(store, gear, previewWorld, true);
    const children = [];

    // One chip per depth this setup can reach.
    if (reachableDepths.length > 1) {
        const depthChips = reachableDepths.map(function (depthName) {
            return makeButton(
                capitaliseFirstLetter(depthName),
                depthName === previewDepth ? "chip chip-on" : "chip",
                function () {
                    previewDepth = depthName;
                    app.refresh();
                }
            );
        });
        children.push(makeBox("div", "chip-row", depthChips));
        children.push(makeElement("p", "hint",
            "How hard you cast decides which of these you land in."));
    }

    if (pool.weighted.length === 0) {
        children.push(makeElement("p", "warn-line",
            "Nothing in the water matches this setup. Every cast will bring up junk."));
    } else {
        children.push(makeElement("p", "hint",
            pool.weighted.length + " different things can bite right now."
            + " The percentage is the chance per cast."));

        const visibleCount = poolIsExpanded ? pool.weighted.length : Math.min(8, pool.weighted.length);
        const rows = [];

        for (let index = 0; index < visibleCount; index++) {
            const item = pool.weighted[index];
            const percent = (item.finalWeight / pool.totalWeight) * 100;

            const row = makeElement("div", "pool-row");

            const nameCell = makeElement("span", "pool-name", item.catchable.name);
            const rarityTag = makeTag(capitaliseFirstLetter(item.catchable.rarity), item.catchable.rarity);

            const percentText = percent >= 1
                ? percent.toFixed(1) + "%"
                : percent < 0.01 ? "under 0.01%" : percent.toFixed(2) + "%";

            row.appendChild(nameCell);
            row.appendChild(rarityTag);
            row.appendChild(makeElement("span", "pool-percent", percentText));

            // A bar makes the long tail of rare things visible at a glance.
            const barTrack = makeElement("div", "pool-bar-track");
            const barFill = makeElement("div", "pool-bar-fill");
            const widestPercent = (pool.weighted[0].finalWeight / pool.totalWeight) * 100;
            barFill.style.width = Math.max(1, (percent / widestPercent) * 100) + "%";
            barTrack.appendChild(barFill);
            row.appendChild(barTrack);

            rows.push(row);
        }

        children.push(makeBox("div", "pool-list", rows));

        if (pool.weighted.length > 8) {
            children.push(makeButton(
                poolIsExpanded ? "Show fewer" : "Show all " + pool.weighted.length,
                "link-button",
                function () {
                    poolIsExpanded = !poolIsExpanded;
                    app.refresh();
                }
            ));
        }
    }

    // The out-of-reach list, which is where the design becomes teachable.
    children.push(makeButton(
        showUnreachable ? "Hide what you're missing" : "Show what you're missing (" + pool.rejected.length + ")",
        "link-button",
        function () {
            showUnreachable = !showUnreachable;
            app.refresh();
        }
    ));

    if (showUnreachable) {
        const missingRows = pool.rejected.map(function (rejection) {
            const row = makeElement("div", "missing-row");
            row.appendChild(makeElement("span", "missing-name", rejection.catchable.name));
            row.appendChild(makeElement("span", "missing-reason", rejection.reason));
            return row;
        });
        children.push(makeBox("div", "missing-list", missingRows));
        children.push(makeElement("p", "hint",
            "This list is a development aid. Phase 6 replaces it with the journal's hint system,"
            + " where the player has to work these out rather than being told."));
    }

    return makePanel("What's out there", children);
}

function makeActivityPanel(app) {
    const events = app.gameState.recentEvents || [];

    if (events.length === 0) {
        return null;
    }

    const rows = events.slice(0, 8).map(function (event) {
        return makeElement("div", "log-row log-" + event.tone, event.text);
    });

    return makePanel("Recent", [makeBox("div", "log-list", rows)]);
}

/**
 * Draws the whole Fish screen.
 */
function renderFishingScreen(app, container) {
    clearChildren(container);

    const castButton = makeButton("CAST", "cast-button", function () {
        // The minigame takes over the screen and hands the outcome back when
        // the cast is finished, one way or another. (Design spec section 6.)
        startMinigame(app, function (outcome) {
            lastOutcome = outcome;
            app.save();
            app.refresh();
        });
    });

    container.appendChild(makeBox("div", "cast-area", [
        castButton,
        makeOutcomeCard(app, lastOutcome)
    ]));

    container.appendChild(makeSetupSummary(app));
    container.appendChild(makeConditionsPanel(app));
    container.appendChild(makePoolPanel(app));

    const activityPanel = makeActivityPanel(app);
    if (activityPanel) {
        container.appendChild(activityPanel);
    }
}
