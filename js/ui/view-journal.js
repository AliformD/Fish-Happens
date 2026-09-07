// ---------------------------------------------------------------------------
// view-journal.js
// The Journal: what has been found, and what is still out there.
//
// The spec is blunt about this screen: without it, the random rolls read as
// noise and the loop collapses into a slot machine. It is what turns "I caught
// a thing" into "I worked out how to catch that thing".
//
// The important part is the condition history on a caught entry. It records
// where, when and on what every single catch happened, and shows it back
// plainly. After three catches of the same fish the player can see the pattern
// themselves - the game never explains it to them. (Design spec 10.)
// ---------------------------------------------------------------------------

// Screen state. None of this belongs in the save file.
let journalFilter = "all";
let expandedEntryId = null;

/**
 * Turns one recorded set of conditions into a readable sentence.
 */
function describeConditionRow(conditionRow) {
    const parts = [];

    if (conditionRow.location) { parts.push(readableId(conditionRow.location)); }
    if (conditionRow.depth)    { parts.push(conditionRow.depth + " water"); }
    if (conditionRow.time)     { parts.push("at " + conditionRow.time); }
    if (conditionRow.weather)  { parts.push("in " + conditionRow.weather); }
    if (conditionRow.season)   { parts.push("during " + conditionRow.season); }

    let sentence = parts.join(", ");

    if (Array.isArray(conditionRow.tags) && conditionRow.tags.length > 0) {
        sentence += " - on " + conditionRow.tags.join(", ");
    }
    if (conditionRow.timesSeen > 1) {
        sentence += " (x" + conditionRow.timesSeen + ")";
    }

    return sentence;
}

/**
 * Everything the player can currently reach, across every depth their rod can
 * manage. Used by the "catchable now" filter, which is what closes the loop
 * between this screen and the Gear screen. (Design spec 10.)
 */
function findCatchableRightNow(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState.equippedSetup);

    if (findSetupProblems(gear).length > 0) {
        return null;
    }

    const location = findById(store, app.gameState.world.location);
    const reachableDepths = findReachableDepths(store, gear, location);

    const reachableIds = [];

    for (const depthName of reachableDepths) {
        const previewWorld = Object.assign({}, app.gameState.world, { depth: depthName });
        for (const item of previewPool(store, gear, previewWorld, false).weighted) {
            if (!reachableIds.includes(item.catchable.id)) {
                reachableIds.push(item.catchable.id);
            }
        }
    }

    return reachableIds;
}

/**
 * The headline block: the biggest one you have ever landed, with the date
 * and place, a size bar against what the species can grow to, and a flag
 * when the record was set on today's date. Only fish art gets this - junk
 * and special items have no "biggest" worth making a fuss over the same
 * way. Returns null when there is nothing recorded yet to show.
 */
function makeBiggestCatchBlock(app, catchable, journalEntry) {
    if (journalEntry.biggestLb === null) {
        return null;
    }

    const children = [];

    const headline = makeElement("div", "journal-biggest");
    headline.appendChild(makeElement("span", "journal-biggest-label", "Biggest"));
    headline.appendChild(makeElement("span", "big-number journal-biggest-value",
        formatWeightInPounds(journalEntry.biggestLb)));

    // A repeat catch that just beat the old number, the same day it happened -
    // a first-ever catch is not "beating" anything, so it does not qualify.
    const isRecentRecord = journalEntry.count > 1
        && journalEntry.biggestCaughtDay === app.gameState.world.day;
    if (isRecentRecord) {
        headline.appendChild(makeElement("span", "journal-record-flag", "New record today"));
    }
    children.push(headline);

    // The date and place, when known. An entry from before this was tracked
    // has biggestCaughtDay as undefined rather than null - fillInMissingFields
    // only backfills top-level and one-level-deep fields, not into a journal
    // entry that already existed - so this checks the type rather than
    // comparing against null, and simply omits the line either way rather
    // than showing a made-up answer.
    if (typeof journalEntry.biggestCaughtDay === "number") {
        const location = journalEntry.biggestCaughtLocation
            ? findById(app.store, journalEntry.biggestCaughtLocation)
            : null;
        children.push(makeElement("p", "journal-biggest-when",
            "Day " + journalEntry.biggestCaughtDay + (location ? " at " + location.name : "")));
    }

    // "6.2 lb, and they get to 8" - the size bar is what turns a number into
    // a reason to go back out. Only drawn when the species actually has a
    // known maximum to compare against.
    if (catchable.size_lb && typeof catchable.size_lb.max === "number" && catchable.size_lb.max > 0) {
        const fraction = Math.max(0, Math.min(1, journalEntry.biggestLb / catchable.size_lb.max));

        const track = makeElement("div", "pool-bar-track journal-size-bar-track");
        const fill = makeElement("div", "pool-bar-fill journal-size-bar-fill");
        fill.style.width = (fraction * 100) + "%";
        track.appendChild(fill);
        children.push(track);

        children.push(makeElement("p", "journal-size-context",
            "They get up to " + formatWeightInPounds(catchable.size_lb.max) + "."));
    }

    return makeBox("div", "journal-biggest-block", children);
}

/**
 * A card for something already caught.
 */
function makeCaughtCard(app, catchable) {
    const journalEntry = getJournalEntry(app.gameState, catchable.id);
    const isExpanded = expandedEntryId === catchable.id;

    const card = makeElement("div", "journal-card journal-caught");

    // The fish is the hero here - real art and real room for it, not a
    // thumbnail squeezed beside the title. Family-specific anatomy is only
    // for actual fish; junk and special items keep the plain silhouette,
    // since "a boot" has no anatomy to draw. (Design spec 14, item 6b.)
    const hero = makeElement("div", "journal-hero");
    hero.appendChild(catchable.type === "fish"
        ? makeFishArt(catchable, 160)
        : makeSilhouette(catchable, true, 96));
    card.appendChild(hero);

    const heading = makeElement("div", "gear-heading journal-heading-centred");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    card.appendChild(heading);

    if (catchable.family) {
        card.appendChild(makeElement("div", "journal-family journal-family-centred",
            capitaliseFirstLetter(readableId(catchable.family))));
    }

    const biggestBlock = makeBiggestCatchBlock(app, catchable, journalEntry);
    if (biggestBlock) {
        card.appendChild(biggestBlock);
    }

    card.appendChild(makeElement("div", "journal-quickstats",
        journalEntry.count + (journalEntry.count === 1 ? " catch" : " catches")));

    card.appendChild(makeButton(
        isExpanded ? "Hide where you found it" : "Where you found it (" + journalEntry.conditionsSeen.length + ")",
        "link-button",
        function () {
            expandedEntryId = isExpanded ? null : catchable.id;
            app.refresh();
        }
    ));

    if (isExpanded) {
        if (catchable.description) {
            card.appendChild(makeElement("p", "gear-flavour", catchable.description));
        }

        card.appendChild(makeBox("div", "stat-list", [
            makeStatRow("Caught", journalEntry.count + (journalEntry.count === 1 ? " time" : " times")),
            makeStatRow("First found", "day " + journalEntry.firstCaughtDay)
        ]));

        card.appendChild(makeElement("p", "hint",
            "Every catch, exactly as it happened. The pattern is yours to spot."));

        const conditionRows = journalEntry.conditionsSeen.map(function (conditionRow) {
            return makeElement("div", "condition-row", describeConditionRow(conditionRow));
        });
        card.appendChild(makeBox("div", "condition-list", conditionRows));
    }

    return card;
}

/**
 * A card for something still unknown: a silhouette, a locked name, and
 * whatever hints have been uncovered.
 */
function makeUnknownCard(app, catchable) {
    const store = app.store;
    const gameState = app.gameState;
    const isExpanded = expandedEntryId === catchable.id;

    const card = makeElement("div", "journal-card journal-unknown");

    const top = makeElement("div", "journal-top");
    top.appendChild(makeSilhouette(catchable, false, 76));

    const titleBlock = makeElement("div", "journal-title");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name gear-name-unknown", "?????"));
    titleBlock.appendChild(heading);

    const revealed = revealedHintsFor(store, gameState, catchable);
    const totalHints = listHintsFor(store, catchable).length;

    titleBlock.appendChild(makeElement("div", "journal-quickstats",
        revealed.length === 0
            ? "Nothing known"
            : revealed.length + " of " + totalHints + " known"));

    top.appendChild(titleBlock);
    card.appendChild(top);

    // Whatever has been worked out so far.
    for (const hintText of revealed) {
        card.appendChild(makeElement("div", "hint-row", hintText));
    }

    const cost = nextHintCost(store, gameState, catchable);

    if (cost === null) {
        card.appendChild(makeElement("p", "hint",
            revealed.length >= totalHints && totalHints > 0
                ? "That is everything the rumours have. The rest is up to you."
                : "Fish where this one lives for a while and somebody might mention it."));
        return card;
    }

    const canAfford = gameState.money >= cost;

    card.appendChild(makeButton(
        cost === 0 ? "Ask around (free)" : "Ask around (" + formatMoney(cost) + ")",
        canAfford ? "secondary-button" : "secondary-button",
        function () {
            const result = revealNextHint(store, gameState, catchable.id);
            if (!result.ok) {
                window.alert(result.message);
            }
            app.save();
            app.refresh();
        }));

    if (!canAfford) {
        card.appendChild(makeElement("p", "hint",
            "You need " + formatMoney(cost - gameState.money) + " more."));
    }

    return card;
}

/**
 * Draws the whole Journal screen.
 */
function renderJournalScreen(app, container) {
    clearChildren(container);

    const store = app.store;
    const completion = computeCompletion(store, app.gameState);

    // --- Completion -------------------------------------------------------
    const progressTrack = makeElement("div", "progress-track");
    const progressFill = makeElement("div", "progress-fill");
    // The bar can show a sliver for a single catch out of hundreds; the number
    // beside it carries the precise truth.
    progressFill.style.width = Math.min(100, completion.percentComplete) + "%";
    progressTrack.appendChild(progressFill);

    const familyRows = completion.byFamily.map(function (familyRow) {
        return makeStatRow(
            capitaliseFirstLetter(readableId(familyRow.familyName)),
            familyRow.caught + " of " + familyRow.total
        );
    });

    container.appendChild(makePanel("Collection", [
        makeElement("p", "big-number",
            completion.caughtCount + " of " + completion.totalCatchables
            + "  (" + completion.percentLabel + ")"),
        progressTrack,
        makeBox("div", "stat-list", familyRows)
    ]));

    // --- Filters ----------------------------------------------------------
    // The type names come from the vocabulary rather than a list written here,
    // so a new type added to game_config gets a button on its own.
    const filters = [{ name: "all", label: "All" }];

    for (const typeName of (store.vocabulary.types || [])) {
        filters.push({ name: typeName, label: capitaliseFirstLetter(typeName) });
    }
    filters.push({ name: "missing", label: "Still missing" });
    filters.push({ name: "reachable", label: "Catchable now" });

    const filterButtons = filters.map(function (filter) {
        return makeButton(filter.label,
            journalFilter === filter.name ? "chip chip-on" : "chip",
            function () {
                journalFilter = filter.name;
                app.refresh();
            });
    });

    container.appendChild(makeBox("div", "chip-row", filterButtons));

    // --- Which entries to show -------------------------------------------
    let reachableIds = null;

    if (journalFilter === "reachable") {
        reachableIds = findCatchableRightNow(app);

        if (reachableIds === null) {
            container.appendChild(makePanel("Catchable now", [
                makeElement("p", "warn-line",
                    "Your setup is not finished, so nothing can be caught at all."),
                makeButton("Go and fix it", "secondary-button", function () {
                    app.showScreen("gear");
                })
            ]));
            return;
        }

        container.appendChild(makePanel("Catchable now", [
            makeElement("p", "hint",
                "Everything the rod in your hands can reach at " 
                + (findById(store, app.gameState.world.location) || { name: "here" }).name
                + ", right now, at this time of day and in this weather."
                + " Change any of those and this list changes with it.")
        ]));
    }

    const entriesToShow = store.lists.catchables.filter(function (catchable) {
        if (journalFilter === "all") {
            return true;
        }
        if (journalFilter === "missing") {
            return !hasBeenCaught(app.gameState, catchable.id);
        }
        if (journalFilter === "reachable") {
            return reachableIds.includes(catchable.id);
        }
        return catchable.type === journalFilter;
    });

    // Caught entries first, then unknowns, each group alphabetical.
    entriesToShow.sort(function (first, second) {
        const firstCaught = hasBeenCaught(app.gameState, first.id);
        const secondCaught = hasBeenCaught(app.gameState, second.id);

        if (firstCaught !== secondCaught) {
            return firstCaught ? -1 : 1;
        }
        return first.name.localeCompare(second.name);
    });

    if (entriesToShow.length === 0) {
        container.appendChild(makeElement("p", "display-empty",
            journalFilter === "reachable"
                ? "Nothing at all can bite on this setup right now."
                : "Nothing to show under this filter."));
        return;
    }

    const cards = entriesToShow.map(function (catchable) {
        return hasBeenCaught(app.gameState, catchable.id)
            ? makeCaughtCard(app, catchable)
            : makeUnknownCard(app, catchable);
    });

    container.appendChild(makeBox("div", "journal-list", cards));
}
