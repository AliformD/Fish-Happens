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
export function getJournalEntry(gameState, contentId) {
    const entry = gameState.journal[contentId];
    return entry === undefined ? null : entry;
}

export function hasBeenCaught(gameState, contentId) {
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
 * Returns true when this was the very first one of its kind - the caller uses
 * that to make a fuss about a new discovery.
 */
export function recordCatch(gameState, catchResult) {
    const contentId = catchResult.catchable.id;
    const isFirstEver = gameState.journal[contentId] === undefined;

    if (isFirstEver) {
        gameState.journal[contentId] = {
            count: 0,
            biggestLb: null,
            firstCaughtDay: gameState.world.day,
            conditionsSeen: []
        };
    }

    const entry = gameState.journal[contentId];
    entry.count += 1;

    if (typeof catchResult.sizeInPounds === "number") {
        if (entry.biggestLb === null || catchResult.sizeInPounds > entry.biggestLb) {
            entry.biggestLb = catchResult.sizeInPounds;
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

    return isFirstEver;
}

/**
 * Overall and per-family completion.
 *
 * Note there is no hardcoded list of families anywhere - the families are
 * discovered by reading the content, so adding a new family to fish.json makes
 * a new row appear here with no code change.
 */
export function computeCompletion(store, gameState) {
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

    return {
        totalCatchables: allCatchables.length,
        caughtCount: caughtCount,
        percentComplete: allCatchables.length === 0
            ? 0
            : Math.round((caughtCount / allCatchables.length) * 100),
        byFamily: familyRows
    };
}
