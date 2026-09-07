// ---------------------------------------------------------------------------
// journal.js
// What the player has discovered.
//
// Phase 1 only needs "caught or not caught", but this file already records the
// CONDITIONS of every successful catch. That costs nothing now and it is the
// whole point of the journal in Phase 6 - after three catches of the same fish
// the player can see the pattern themselves. If we did not record it from the
// start, Phase 6 would open with an empty history for every existing save.
// (Design spec section 10.)
// ---------------------------------------------------------------------------

/**
 * Returns the journal record for one catchable, or null if never caught.
 */
function getJournalEntry(gameState, contentId) {
    const entry = gameState.journal[contentId];
    return entry === undefined ? null : entry;
}

function hasBeenCaught(gameState, contentId) {
    return gameState.journal[contentId] !== undefined;
}

/**
 * Turns a condition set into a short comparable key, so that fishing the same
 * spot forty times does not store forty identical rows.
 */
function makeConditionKey(conditions) {
    const tagList = Array.isArray(conditions.tags) ? conditions.tags.slice().sort() : [];
    return [
        conditions.location,
        conditions.depth,
        conditions.time,
        conditions.weather,
        conditions.season,
        tagList.join("+")
    ].join("|");
}

/**
 * Records a successful catch.
 *
 * Returns { isFirstEver, isPersonalBest }. isFirstEver is true for the very
 * first one of its kind - the caller uses that to make a fuss about a new
 * discovery. isPersonalBest is true only when a species already had a
 * recorded size and this catch beat it - a first-ever catch does not count,
 * since there was no record yet to beat, and that moment already gets its
 * own "new discovery" fuss. (Design spec section 14, item 3 - "beat your own
 * record" is what a personal-best sound is layered onto.)
 */
function recordCatch(gameState, catchResult) {
    const contentId = catchResult.catchable.id;
    const isFirstEver = gameState.journal[contentId] === undefined;

    if (isFirstEver) {
        gameState.journal[contentId] = {
            count: 0,
            biggestLb: null,

            // Where and when the biggest one happened, for the Journal's
            // headline stat - not just the number, but the story behind it.
            // Both stay null until a size is actually recorded, same as
            // biggestLb itself, so an old save never shows a made-up date.
            biggestCaughtDay: null,
            biggestCaughtLocation: null,

            firstCaughtDay: gameState.world.day,
            conditionsSeen: []
        };
    }

    const entry = gameState.journal[contentId];
    entry.count += 1;

    let isPersonalBest = false;
    if (typeof catchResult.sizeInPounds === "number") {
        if (entry.biggestLb === null) {
            entry.biggestLb = catchResult.sizeInPounds;
            entry.biggestCaughtDay = gameState.world.day;
            entry.biggestCaughtLocation = catchResult.conditions.location;
        } else if (catchResult.sizeInPounds > entry.biggestLb) {
            entry.biggestLb = catchResult.sizeInPounds;
            entry.biggestCaughtDay = gameState.world.day;
            entry.biggestCaughtLocation = catchResult.conditions.location;
            isPersonalBest = true;
        }
    }

    // Record the conditions, merging with an identical set we have seen before.
    const conditions = catchResult.conditions;
    const key = makeConditionKey(conditions);

    let existingRow = null;
    for (const row of entry.conditionsSeen) {
        if (row.key === key) {
            existingRow = row;
        }
    }

    if (existingRow) {
        existingRow.timesSeen += 1;
    } else {
        entry.conditionsSeen.push({
            key: key,
            timesSeen: 1,
            location: conditions.location,
            depth: conditions.depth,
            time: conditions.time,
            weather: conditions.weather,
            season: conditions.season,
            tags: Array.isArray(conditions.tags) ? conditions.tags.slice() : []
        });
    }

    return { isFirstEver: isFirstEver, isPersonalBest: isPersonalBest };
}

/**
 * Overall and per-family completion.
 *
 * Note there is no hardcoded list of families anywhere - the families are
 * discovered by reading the content, so adding a new family to fish.js makes
 * a new row appear here with no code change.
 */
function computeCompletion(store, gameState) {
    const allCatchables = store.lists.catchables;

    let caughtCount = 0;
    const byFamily = {};

    for (const catchable of allCatchables) {
        const familyName = catchable.family || "unsorted";

        if (!byFamily[familyName]) {
            byFamily[familyName] = { familyName: familyName, total: 0, caught: 0 };
        }
        byFamily[familyName].total += 1;

        if (hasBeenCaught(gameState, catchable.id)) {
            caughtCount += 1;
            byFamily[familyName].caught += 1;
        }
    }

    const familyRows = Object.keys(byFamily).map(name => byFamily[name]);
    familyRows.sort((first, second) => first.familyName.localeCompare(second.familyName));

    const exactPercent = allCatchables.length === 0
        ? 0
        : (caughtCount / allCatchables.length) * 100;

    return {
        totalCatchables: allCatchables.length,
        caughtCount: caughtCount,

        // The exact figure, unrounded. Rounding here was fine at 37 catchables
        // and quietly wrong at 500: one catch out of 512 rounds to zero, so a
        // new player's first few fish would show 0% and read as broken.
        percentComplete: exactPercent,
        percentLabel: describePercent(caughtCount, exactPercent),

        byFamily: familyRows
    };
}

/**
 * The completion figure as the player should read it.
 *
 * Never says 0% when something HAS been caught - at a few hundred entries the
 * honest number is below half a percent for a while, and "under 1%" tells the
 * truth without looking like nothing happened.
 */
function describePercent(caughtCount, exactPercent) {
    if (caughtCount === 0) {
        return "0%";
    }
    if (exactPercent < 1) {
        return "under 1%";
    }
    return Math.round(exactPercent) + "%";
}

// ---------------------------------------------------------------------------
// Hints (design spec 10)
// ---------------------------------------------------------------------------

/**
 * The order facts are given away in.
 *
 * Location first, because knowing WHERE narrows everything else down. Bait
 * next, because that is the thing a player is most likely to have got wrong.
 * The awkward gear requirements come last - by then they have earned it.
 *
 * A fish only ever gives away facts it actually has, so a species with two
 * requirements only has three hints in it (its family, plus those two).
 */
const HINT_ORDER = [
    "family",
    "locations",
    "bait_tags",
    "time",
    "depth",
    "weather",
    "seasons",
    "min_line_lb",
    "max_line_visibility"
];

/**
 * Turns one fact about a fish into a sentence, without naming the fish.
 */
function describeHint(store, catchable, factName) {
    const requires = catchable.requires || {};

    if (factName === "family") {
        if (!catchable.family) {
            return null;
        }

        // Some species ARE their family - a walleye's family is "walleye". In
        // that case the family hint would simply print the name, which is the
        // one thing a hint must never do. The name is what catching it buys.
        const familyWords = readableId(catchable.family).toLowerCase();
        if (familyWords === catchable.name.toLowerCase()) {
            return null;
        }

        return "Some kind of " + readableId(catchable.family) + ".";
    }

    const value = requires[factName];
    if (value === undefined || value === null) {
        return null;
    }

    if (factName === "locations") {
        const names = value.map(function (locationId) {
            const location = findById(store, locationId);
            return location ? location.name : readableId(locationId);
        });
        return "Lives at " + joinWithOr(names) + ".";
    }
    if (factName === "bait_tags") {
        return "Wants " + joinWithOr(value) + " on the hook.";
    }
    if (factName === "time") {
        return "Bites at " + joinWithOr(value) + ".";
    }
    if (factName === "depth") {
        return "Holds in " + joinWithOr(value) + " water.";
    }
    if (factName === "weather") {
        return "Comes up in " + joinWithOr(value) + " weather.";
    }
    if (factName === "seasons") {
        return "Only around in " + joinWithOr(value) + ".";
    }
    if (factName === "min_line_lb") {
        return "Will break anything under " + value + "lb line.";
    }
    if (factName === "max_line_visibility") {
        return "Spooks off visible line - needs " + value + " or lower.";
    }

    return null;
}

/**
 * Every hint this species has to give, in order.
 */
function listHintsFor(store, catchable) {
    const hints = [];

    for (const factName of HINT_ORDER) {
        const sentence = describeHint(store, catchable, factName);
        if (sentence !== null) {
            hints.push(sentence);
        }
    }

    return hints;
}

/**
 * How many hints the player has already uncovered for this species.
 */
function hintsRevealedFor(gameState, contentId) {
    return (gameState.journalHints || {})[contentId] || 0;
}

/**
 * Has the free first hint been earned?
 *
 * The spec asks for one hint "after the player has fished that location a few
 * times" - so it is a reward for persistence somewhere the fish actually
 * lives, not a menu option available on day one.
 */
function freeHintIsEarned(store, gameState, catchable) {
    const config = store.gameConfig.journal || {};
    const castsNeeded = typeof config.casts_at_location_for_free_hint === "number"
        ? config.casts_at_location_for_free_hint : 15;

    const castsPerLocation = gameState.castsAtLocation || {};
    const requires = catchable.requires || {};

    // A fish with no location requirement lives everywhere, so any fishing
    // counts toward it.
    const placesItLives = Array.isArray(requires.locations) && requires.locations.length > 0
        ? requires.locations
        : store.lists.locations.map(location => location.id);

    for (const locationId of placesItLives) {
        if ((castsPerLocation[locationId] || 0) >= castsNeeded) {
            return true;
        }
    }

    return false;
}

/**
 * What the next hint on this species would cost.
 * The free one costs nothing; each one after that costs more than the last.
 * Returns null when there is nothing left to reveal.
 */
function nextHintCost(store, gameState, catchable) {
    const totalHints = listHintsFor(store, catchable).length;
    const alreadyRevealed = hintsRevealedFor(gameState, catchable.id);

    if (alreadyRevealed >= totalHints) {
        return null;
    }

    // The first one is the free one, once it has been earned.
    if (alreadyRevealed === 0) {
        return freeHintIsEarned(store, gameState, catchable) ? 0 : null;
    }

    const config = store.gameConfig.journal || {};
    const baseCost = typeof config.hint_base_cost === "number" ? config.hint_base_cost : 60;
    const growth = typeof config.hint_cost_growth === "number" ? config.hint_cost_growth : 1.8;

    return Math.round(baseCost * Math.pow(growth, alreadyRevealed - 1));
}

/**
 * Buys the next hint on a species.
 */
function revealNextHint(store, gameState, contentId) {
    const catchable = findById(store, contentId);

    if (!catchable) {
        return { ok: false, message: "There is nothing to know about that." };
    }

    const cost = nextHintCost(store, gameState, catchable);

    if (cost === null) {
        return { ok: false, message: "There is nothing more to learn about this one." };
    }
    if (gameState.money < cost) {
        return { ok: false, message: "You need " + formatMoney(cost - gameState.money) + " more." };
    }

    gameState.money -= cost;

    if (!gameState.journalHints) {
        gameState.journalHints = {};
    }
    gameState.journalHints[contentId] = hintsRevealedFor(gameState, contentId) + 1;

    return { ok: true, message: "Learned something." };
}

/**
 * The hints this player has actually uncovered for a species.
 */
function revealedHintsFor(store, gameState, catchable) {
    return listHintsFor(store, catchable).slice(0, hintsRevealedFor(gameState, catchable.id));
}

/**
 * Records that a cast happened somewhere, which is what earns free hints.
 */
function recordCastAtLocation(gameState, locationId) {
    if (!locationId) {
        return;
    }
    if (!gameState.castsAtLocation) {
        gameState.castsAtLocation = {};
    }
    gameState.castsAtLocation[locationId] = (gameState.castsAtLocation[locationId] || 0) + 1;
}
