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
 * The fixed order perfect_setup fields get revealed in, one per rank-up. A
 * fish only ever gives away facts it actually has - a field it does not
 * name is simply skipped, never revealed as a placeholder. (Roadmap 2,
 * phase 30.)
 */
const PERFECT_SETUP_REVEAL_ORDER = ["rod", "line", "bait", "lure", "rig", "depth"];

/**
 * Which familiarity rank a catch count has reached - the highest rank in
 * the ladder (game_config.json's familiarity.ranks) whose own count threshold
 * has been met or passed. Degrades to one flat "no rank" reading when the
 * ladder is missing or empty, rather than crashing. (Roadmap 2, phase 30.)
 */
function computeFamiliarityRank(store, count) {
    const ranks = ((store.gameConfig || {}).familiarity || {}).ranks;
    if (!Array.isArray(ranks) || ranks.length === 0) {
        return { name: null, rankIndex: 0, maxRankIndex: 0, isMaxRank: true };
    }

    let rankIndex = 0;
    for (let index = 0; index < ranks.length; index++) {
        if (count >= ranks[index].count) {
            rankIndex = index;
        }
    }

    return {
        name: ranks[rankIndex].name,
        rankIndex: rankIndex,
        maxRankIndex: ranks.length - 1,
        isMaxRank: rankIndex === ranks.length - 1
    };
}

/**
 * How much of a maximum bonus fraction the current rank has earned so far -
 * a straight line from 0 at the first rank to the full amount at the last
 * one, not a single cliff-edge unlock. (Roadmap 2, phase 30.)
 */
function computeFamiliarityBonusFraction(rank, maxBonusFraction) {
    if (typeof maxBonusFraction !== "number" || rank.maxRankIndex <= 0) {
        return 0;
    }
    return (rank.rankIndex / rank.maxRankIndex) * maxBonusFraction;
}

/**
 * The rollModifiers resolveCatch hands to rollSize for one specific catch
 * (js/engine/catch-engine.js), built from how familiar the player already
 * is with this species BEFORE this catch - recordCatch has not run yet at
 * this point, so a catch's own size is earned by every catch before it, not
 * by itself. A missing gameState (a tool resolving a catch with no player
 * state at all) degrades to no boost. (Roadmap 2, phase 30.)
 *
 * Also folds in a mounted trophy's own size-roll term (Roadmap 2, phase 31)
 * - a second, independent contributor to the SAME sizeBandBoost number,
 * computed by js/game/inventory.js's computeMountedTrophyBonus (the display
 * stores it reads are owned by that file, not this one) - and a third,
 * venue-mastery term (Roadmap 2, phase 32): a single flat fraction, applied
 * whenever the CURRENT location (read straight off gameState.world, the same
 * "no worldState needed" pattern moveToDisplayCase already uses) is
 * mastered. This is the "add a term, not a rewrite" the rollModifiers
 * channel was built for in phase 22: resolveCatch, rollSize and this
 * function's own signature are all untouched by adding it, for a third
 * phase running.
 */
function computeSizeRollModifiers(store, gameState, catchable) {
    if (!gameState || !catchable) {
        return {};
    }

    const entry = getJournalEntry(gameState, catchable.id);
    const count = entry ? entry.count : 0;
    const rank = computeFamiliarityRank(store, count);
    const maxBoost = ((store.gameConfig || {}).familiarity || {}).size_boost_at_max_rank;
    const familiarityFraction = computeFamiliarityBonusFraction(rank, maxBoost);

    const mountedBonus = computeMountedTrophyBonus(store, gameState, catchable);

    const currentLocationId = gameState.world ? gameState.world.location : null;
    const venueBoost = isVenueMastered(store, gameState, currentLocationId)
        ? (typeof ((store.gameConfig || {}).venue_mastery || {}).size_boost === "number"
            ? store.gameConfig.venue_mastery.size_boost : 0)
        : 0;

    return { sizeBandBoost: 1 + familiarityFraction + mountedBonus.sizeBonusFraction + venueBoost };
}

/**
 * A venue is mastered once every fish species it offers has been caught at
 * least once - reusing computeCompletionByLocation exactly as it already
 * counts for the Journal's "By venue" panel and per-venue section headers,
 * so "mastered" means the same thing everywhere it is shown. A location
 * with no fish of its own at all (should not happen in real content) is
 * never mastered - there is nothing to prove there yet. (Roadmap 2, phase 32.)
 */
function isVenueMastered(store, gameState, locationId) {
    const rows = computeCompletionByLocation(store, gameState);
    const row = rows.find(function (r) { return r.locationId === locationId; });
    return row !== undefined && row.total > 0 && row.caught >= row.total;
}

/**
 * Reveals perfect_setup facts as familiarity grows. A perfect catch reveals
 * every field the species names outright, regardless of rank - "landing one
 * with the full perfect setup by luck." Otherwise, one rank-up reveals
 * exactly one not-yet-revealed field, in PERFECT_SETUP_REVEAL_ORDER; a
 * species with fewer facts than ranks simply runs out early while still
 * climbing the ladder. Does nothing for a catchable with no perfect_setup
 * at all. (Roadmap 2, phase 30.)
 */
function revealPerfectSetupProgress(store, catchResult, entry, countBefore) {
    const perfectSetup = catchResult.catchable.perfect_setup;
    if (!perfectSetup) {
        return;
    }

    // Self-heals a journal entry written before this phase existed, rather
    // than requiring a save migration - this whole roadmap's standing rule.
    if (!Array.isArray(entry.revealedFields)) {
        entry.revealedFields = [];
    }

    if (catchResult.isPerfectSetupMatch) {
        entry.revealedFields = Object.keys(perfectSetup);
        return;
    }

    const rankBefore = computeFamiliarityRank(store, countBefore);
    const rankAfter = computeFamiliarityRank(store, entry.count);
    if (rankAfter.rankIndex <= rankBefore.rankIndex) {
        return;
    }

    for (const fieldName of PERFECT_SETUP_REVEAL_ORDER) {
        if (perfectSetup[fieldName] !== undefined && !entry.revealedFields.includes(fieldName)) {
            entry.revealedFields.push(fieldName);
            return;
        }
    }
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
function recordCatch(store, gameState, catchResult) {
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
            conditionsSeen: [],

            // Which of this species' own perfect_setup fields the player
            // has learned. See revealPerfectSetupProgress above. (Roadmap 2,
            // phase 30.)
            revealedFields: []
        };
    }

    const entry = gameState.journal[contentId];
    const countBefore = entry.count;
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

    revealPerfectSetupProgress(store, catchResult, entry, countBefore);

    return { isFirstEver: isFirstEver, isPersonalBest: isPersonalBest };
}

/**
 * Overall and per-family completion.
 *
 * Note there is no hardcoded list of families anywhere - the families are
 * discovered by reading the content, so adding a new family to a fish file makes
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
// By venue (roadmap 2, phase 21)
// ---------------------------------------------------------------------------

/**
 * Fish completion at each venue - not junk, not special items, just the
 * species the place is actually known for. Junk and special items already
 * scatter everywhere by design; counting them here would make "have you
 * cleared this venue" meaningless, and that number is what a later phase's
 * venue-mastery bonus will read.
 *
 * A fish with no requires.locations lives everywhere, so it counts toward
 * every venue's total - the same rule the old free-hint gate used to decide
 * a fish "lived" somewhere.
 *
 * Returns one row per store.lists.locations, in that same order (already an
 * ascending-cost ladder, so this reads as a progression rather than an
 * alphabetised list): { locationId, locationName, total, caught }.
 */
function computeCompletionByLocation(store, gameState) {
    const rows = store.lists.locations.map(function (location) {
        return { locationId: location.id, locationName: location.name, total: 0, caught: 0 };
    });

    for (const fish of store.lists.fish) {
        const wantedLocations = (fish.requires && Array.isArray(fish.requires.locations))
            ? fish.requires.locations
            : [];
        const livesEverywhere = wantedLocations.length === 0;
        const caught = hasBeenCaught(gameState, fish.id);

        for (const row of rows) {
            if (livesEverywhere || wantedLocations.includes(row.locationId)) {
                row.total += 1;
                if (caught) {
                    row.caught += 1;
                }
            }
        }
    }

    return rows;
}

/**
 * Sorts a list of catchables into which venue each can be found at, for the
 * Journal's per-venue sections. Unlike computeCompletionByLocation this keeps
 * every type - the point here is "what is in this list", not "how much of
 * this venue's fish have I found".
 *
 * A catchable good for more than one venue appears in each of those sections -
 * the same fish really can turn up in both places, so leaving it out of one
 * would just be wrong. A catchable with no location requirement at all goes
 * into one trailing "Anywhere" group instead of being repeated into every
 * single venue, which would only be clutter. Sections nothing matched are
 * left out entirely.
 *
 * Pass everywhereInEachVenue as true to put those no-location catchables
 * into every venue's section instead, with no "Anywhere" group. The
 * Journal's venue folders do this: each folder is closed until opened, so
 * repeating them is no longer clutter, and a venue with nothing of its own
 * (a starter creek whose whole list is the everywhere items) still gets a
 * folder of its own. (Phase 53.)
 */
function groupCatchablesByLocation(store, catchables, everywhereInEachVenue) {
    const sections = store.lists.locations.map(function (location) {
        return { locationId: location.id, locationName: location.name, catchables: [] };
    });
    const everywhere = [];

    for (const catchable of catchables) {
        const wantedLocations = (catchable.requires && Array.isArray(catchable.requires.locations))
            ? catchable.requires.locations
            : [];

        if (wantedLocations.length === 0 && !everywhereInEachVenue) {
            everywhere.push(catchable);
            continue;
        }

        for (const section of sections) {
            if (wantedLocations.length === 0 || wantedLocations.includes(section.locationId)) {
                section.catchables.push(catchable);
            }
        }
    }

    if (everywhere.length > 0) {
        sections.push({ locationId: null, locationName: "Anywhere", catchables: everywhere });
    }

    return sections.filter(function (section) { return section.catchables.length > 0; });
}

/**
 * The location ids a catchable asks for, or an empty list when it turns up
 * anywhere. One place for the "no requires.locations means everywhere" rule
 * the functions below all share.
 */
function listWantedLocations(catchable) {
    return (catchable.requires && Array.isArray(catchable.requires.locations))
        ? catchable.requires.locations
        : [];
}

/**
 * Everything that can turn up at one venue - fish, junk and special items
 * alike - counting the ones with no location requirement at all, since those
 * turn up everywhere. This is the "of 16" in the Fish screen's "Unique
 * catches: 1 of 16". Unlike computeCompletionByLocation it is not fish-only:
 * the question here is "how much of this water have I seen", not "have I
 * mastered it".
 */
function listCatchablesAtLocation(store, locationId) {
    return store.lists.catchables.filter(function (catchable) {
        const wanted = listWantedLocations(catchable);
        return wanted.length === 0 || wanted.includes(locationId);
    });
}

/**
 * What the player has actually landed at one venue, and how often - built
 * from the conditions every catch already records (recordCatch above), so
 * an existing save shows its whole history with no migration.
 *
 * share is this catchable's slice of every catch made here, so the rows
 * always add up to 1. Misses and lost fish never reach the journal, so they
 * do not count - this is "what you have pulled out of this water", not a
 * per-cast rate.
 *
 * Returns { rows: [{ catchable, count, share }], totalCatches }, most-caught
 * first, ties alphabetical. A journal entry for content that no longer
 * exists is skipped rather than crashing.
 */
function computeCatchHistoryAtLocation(store, gameState, locationId) {
    const rows = [];
    let totalCatches = 0;

    for (const contentId of Object.keys(gameState.journal || {})) {
        const catchable = store.byId[contentId];
        const entry = gameState.journal[contentId];
        if (!catchable || !entry || !Array.isArray(entry.conditionsSeen)) {
            continue;
        }

        let count = 0;
        for (const conditionRow of entry.conditionsSeen) {
            if (conditionRow.location === locationId) {
                count += typeof conditionRow.timesSeen === "number" ? conditionRow.timesSeen : 1;
            }
        }

        if (count > 0) {
            rows.push({ catchable: catchable, count: count, share: 0 });
            totalCatches += count;
        }
    }

    for (const row of rows) {
        row.share = row.count / totalCatches;
    }

    rows.sort(function (first, second) {
        if (first.count !== second.count) {
            return second.count - first.count;
        }
        return first.catchable.name.localeCompare(second.catchable.name);
    });

    return { rows: rows, totalCatches: totalCatches };
}

/**
 * Has the player actually been to this venue? True when they are standing
 * there now, have cast there, or - for a save older than the cast history -
 * have a catch recorded there.
 *
 * Deliberately NOT "has caught a fish that also lives there": a bass landed
 * at one creek says nothing about a river you have never visited.
 */
function hasVisitedLocation(gameState, locationId) {
    if (!locationId) {
        return false;
    }
    if (gameState.world && gameState.world.location === locationId) {
        return true;
    }
    if (((gameState.castsAtLocation || {})[locationId] || 0) > 0) {
        return true;
    }

    for (const contentId of Object.keys(gameState.journal || {})) {
        const entry = gameState.journal[contentId];
        if (entry && Array.isArray(entry.conditionsSeen)
            && entry.conditionsSeen.some(row => row.location === locationId)) {
            return true;
        }
    }
    return false;
}

/**
 * Puts the Journal's venue sections (from groupCatchablesByLocation) in the
 * order the player wants to read them: every venue they have been to first,
 * A to Z, then every venue they have not, A to Z, then an "Anywhere" group
 * (if the sections were grouped with one) last. Each section comes back with isVisited set, so the screen knows
 * where to draw the "not fished yet" divider. Returns a new list.
 */
function orderVenueSectionsForJournal(store, gameState, sections) {
    const visited = [];
    const unvisited = [];
    const anywhere = [];

    for (const section of sections) {
        if (section.locationId === null) {
            anywhere.push(Object.assign({}, section, { isVisited: true }));
        } else if (hasVisitedLocation(gameState, section.locationId)) {
            visited.push(Object.assign({}, section, { isVisited: true }));
        } else {
            unvisited.push(Object.assign({}, section, { isVisited: false }));
        }
    }

    const byName = (first, second) => first.locationName.localeCompare(second.locationName);
    visited.sort(byName);
    unvisited.sort(byName);

    return visited.concat(unvisited, anywhere);
}

/**
 * Records that a cast happened somewhere. Not read by anything yet - a later
 * phase's familiarity and venue-mastery systems will draw on this history.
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
