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
 * The fixed order a fish's favourite setup (perfect_setup) pieces get
 * revealed in: what goes on the hook, the rig, the lure, then where and
 * when (Angel, 2026-10-30). A fish only ever gives away pieces it actually
 * has - a field it does not name is simply skipped.
 */
const PERFECT_SETUP_REVEAL_ORDER = ["hook", "bait", "rig", "lure", "depth", "time", "weather", "line", "rod"];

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
 * A perfect catch - landing one with its whole favourite setup, by luck or
 * on purpose - reveals every piece outright, whatever the catch count.
 * Everything else is revealed by catch count; see listFavouriteSetupPieces.
 * Does nothing for a catchable with no perfect_setup at all.
 */
function revealPerfectSetupProgress(store, catchResult, entry) {
    const perfectSetup = catchResult.catchable.perfect_setup;
    if (!perfectSetup) {
        return;
    }

    // Self-heals a journal entry written before this existed, rather than
    // requiring a save migration.
    if (!Array.isArray(entry.revealedFields)) {
        entry.revealedFields = [];
    }

    if (catchResult.isPerfectSetupMatch) {
        entry.revealedFields = listPerfectSetupFields(perfectSetup);
    }
}

/**
 * The catch counts that each reveal more of a fish's favourite setup
 * (game_config journal_cards.favourite_setup_catches), lowest first.
 */
function getFavouriteSetupSteps(store) {
    const steps = ((store.gameConfig || {}).journal_cards || {}).favourite_setup_catches;
    const clean = Array.isArray(steps)
        ? steps.filter(step => typeof step === "number" && step > 0).sort((a, b) => a - b)
        : [];
    return clean.length > 0 ? clean : [5, 20, 50];
}

/**
 * True when the player paid to learn this fish's whole favourite setup:
 * bought the full Journal info before catching it 5 times, or bought the
 * favourite setup on its own afterwards.
 */
function hasBoughtFavouriteSetup(gameState, contentId) {
    return ((gameState.journalInfoBought || {})[contentId] || 0) >= 4
        || !!(gameState.favouriteSetupBought || {})[contentId];
}

/**
 * A fish's favourite setup, piece by piece, in PERFECT_SETUP_REVEAL_ORDER,
 * and whether the player knows each one yet. The pieces are shared out
 * over the catch steps (5, 20, 50 by default): a fish with three pieces
 * shows one per step, one with six shows two per step, so every fish is
 * fully known at the last step (Angel, 2026-10-30). A piece is also known
 * once a perfect catch or an old save revealed it, or once it was bought.
 *
 * Returns [{ fieldName, value, isKnown, unlockAt }] - empty for a fish with
 * no favourite setup. unlockAt is the catch count that reveals it.
 */
function listFavouriteSetupPieces(store, gameState, catchable) {
    const perfectSetup = catchable ? catchable.perfect_setup : null;
    if (!perfectSetup) {
        return [];
    }

    const fieldNames = PERFECT_SETUP_REVEAL_ORDER.filter(fieldName => perfectSetup[fieldName] !== undefined);
    const steps = getFavouriteSetupSteps(store);
    const entry = getJournalEntry(gameState, catchable.id);
    const count = entry ? entry.count : 0;
    const revealed = entry && Array.isArray(entry.revealedFields) ? entry.revealedFields : [];
    const bought = hasBoughtFavouriteSetup(gameState, catchable.id);

    return fieldNames.map(function (fieldName, index) {
        // The first step whose share of the pieces reaches this one.
        let stepIndex = 0;
        while (stepIndex < steps.length - 1
            && Math.ceil(fieldNames.length * (stepIndex + 1) / steps.length) <= index) {
            stepIndex += 1;
        }
        const unlockAt = steps[stepIndex];
        // Saves from before 2026-10-17 learned a single "hook" (bait or
        // lure); it still counts for both.
        const revealedBefore = revealed.includes(fieldName)
            || (revealed.includes("hook") && (fieldName === "bait" || fieldName === "lure"));
        return {
            fieldName: fieldName,
            value: perfectSetup[fieldName],
            isKnown: bought || revealedBefore || count >= unlockAt,
            unlockAt: unlockAt
        };
    });
}

/**
 * Can the player pay to learn the rest of this fish's favourite setup on
 * its own? Only once the card is fully known by catching it - before that,
 * "Learn everything about it" already includes the favourite setup.
 */
function canBuyFavouriteSetup(store, gameState, catchable) {
    const pieces = listFavouriteSetupPieces(store, gameState, catchable);
    return pieces.some(piece => !piece.isKnown)
        && computeJournalPhase(store, gameState, catchable.id) >= 4;
}

/**
 * What learning a fish's whole favourite setup costs, as a share of the
 * fish's value (journal_cards.buy_favourite_setup_multiplier).
 */
function computeFavouriteSetupPrice(store, catchable) {
    const config = getJournalCardConfig(store);
    return Math.max(config.minPrice, Math.round(estimateFishValue(store, catchable) * config.favouriteSetupMultiplier));
}

/**
 * Pays to learn the rest of a fish's favourite setup. Returns
 * { ok, message }.
 */
function buyFavouriteSetup(store, gameState, contentId) {
    const catchable = store.byId[contentId];
    if (!catchable || !canBuyFavouriteSetup(store, gameState, catchable)) {
        return { ok: false, message: "There is nothing more to learn about what it likes." };
    }

    const price = computeFavouriteSetupPrice(store, catchable);
    if (gameState.money < price) {
        return { ok: false, message: "You need " + formatMoney(price - gameState.money) + " more." };
    }

    gameState.money -= price;
    recordMoney(gameState, "spent", "journal", price);
    if (!gameState.favouriteSetupBought) {
        gameState.favouriteSetupBought = {};
    }
    gameState.favouriteSetupBought[contentId] = true;

    return { ok: true, message: "Paid " + formatMoney(price) + " to learn its favourite setup.", price: price };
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

    revealPerfectSetupProgress(store, catchResult, entry);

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
        const caught = hasBeenCaught(gameState, fish.id);

        for (const row of rows) {
            if (canTurnUpAtLocation(store, fish, row.locationId)) {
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
            if (canTurnUpAtLocation(store, catchable, section.locationId)) {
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
    return store.lists.catchables.filter(catchable => canTurnUpAtLocation(store, catchable, locationId));
}

/**
 * True when this catchable can really turn up at this venue: the venue is
 * one it asks for (or it asks for none), AND the water it needs is there.
 * A message in a bottle "found anywhere" in the shallows can't be found at
 * a place with no shallow water (Salt Jetty, Offshore Wreck), so it is not
 * listed there, counted there, or shown as a "?????" card there (Angel,
 * 2026-10-15). Worked out from the content, so new fish follow the same
 * rule with nothing to update here.
 */
function canTurnUpAtLocation(store, catchable, locationId) {
    const wanted = listWantedLocations(catchable);
    if (wanted.length > 0 && !wanted.includes(locationId)) {
        return false;
    }

    const location = store.byId ? store.byId[locationId] : null;
    const requires = requirementsAt(catchable, locationId) || {};
    if (location && Array.isArray(location.available_depths)
        && Array.isArray(requires.depth) && requires.depth.length > 0) {
        return requires.depth.some(depth => location.available_depths.includes(depth));
    }
    return true;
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

// ---------------------------------------------------------------------------
// The four card phases (Angel, 2026-09-27)
//
//   1. Unknown     - "?????". Nothing seen yet.
//   2. Glimpsed    - it swam off from your bait, or got away on the line. The
//                    card shows its name with the letters jumbled, and the
//                    hints it left behind.
//   3. Caught      - the first catch. Real name, first-found details, and
//                    the first of what it needs.
//   4. Known       - caught journal_cards.full_info_catches times (5). Every
//                    requirement the fish has is shown.
//
// From phase 2 on, money can buy phase 3 or 4 early. That only buys the
// information - the catch count, the livewell and the collection stay
// exactly as they were.
// ---------------------------------------------------------------------------

/**
 * The journal_cards block from game_config.json, with fallbacks.
 */
function getJournalCardConfig(store) {
    const config = (store.gameConfig || {}).journal_cards || {};
    function numberOr(value, fallback) {
        return typeof value === "number" ? value : fallback;
    }
    return {
        fullInfoCatches: numberOr(config.full_info_catches, 5),
        spottedInfoMultiplier: numberOr(config.buy_spotted_info_multiplier, 0.5),
        basicInfoMultiplier: numberOr(config.buy_basic_info_multiplier, 1.25),
        fullInfoMultiplier: numberOr(config.buy_full_info_multiplier, 3),
        minPrice: numberOr(config.min_price, 6),
        hintsKept: numberOr(config.hints_kept, 3),
        favouriteSetupMultiplier: numberOr(config.buy_favourite_setup_multiplier, 2)
    };
}

/**
 * Remembers that the player got a look at something without landing it.
 * hint is the line the game showed them at the time ("Something small nosed
 * your worm and turned away..."); the last few different ones are kept for
 * the card. Only fish count - junk has nothing worth a second phase.
 */
function recordGlimpse(store, gameState, catchable, hint, locationId) {
    if (!catchable || catchable.type !== "fish") {
        return;
    }
    if (!gameState.glimpsed) {
        gameState.glimpsed = {};
    }

    let record = gameState.glimpsed[catchable.id];
    if (!record) {
        record = { count: 0, firstDay: gameState.world.day, hints: [] };
        gameState.glimpsed[catchable.id] = record;
    }

    record.count += 1;
    record.lastDay = gameState.world.day;
    record.lastLocation = locationId || gameState.world.location;
    record.lastTime = gameState.world.time;

    if (typeof hint === "string" && hint.length > 0) {
        record.hints = (record.hints || []).filter(existing => existing !== hint);
        record.hints.push(hint);
        const keep = getJournalCardConfig(store).hintsKept;
        if (record.hints.length > keep) {
            record.hints = record.hints.slice(record.hints.length - keep);
        }
    }
}

function hasBeenGlimpsed(gameState, contentId) {
    return !!(gameState.glimpsed && gameState.glimpsed[contentId]);
}

/**
 * Which of the four phases a Journal card is at. A card never goes
 * backwards: buying info early only ever moves it forward.
 */
function computeJournalPhase(store, gameState, contentId) {
    const config = getJournalCardConfig(store);
    const entry = getJournalEntry(gameState, contentId);
    const bought = (gameState.journalInfoBought || {})[contentId] || 0;

    let phase = 1;
    if (hasBeenGlimpsed(gameState, contentId)) {
        phase = 2;
    }
    if (entry) {
        phase = entry.count >= config.fullInfoCatches ? 4 : 3;
    }
    return Math.max(phase, bought);
}

/**
 * The fish's name with the letters of each word shuffled - "Bluegill" might
 * come out as "Guilbell". The same fish always gets the same jumble (it is
 * worked out from the fish's id), and a jumble is never left spelling the
 * real word by accident when the word has two different letters to swap.
 */
function makeNameAnagram(catchable) {
    const words = String(catchable.name).split(" ");
    let seed = (numberFromIdText(String(catchable.id)) % 2147483646) + 1;

    function nextNumber() {
        // A tiny repeatable number sequence, so the jumble never changes
        // from one screen redraw to the next.
        seed = (seed * 16807) % 2147483647;
        return seed;
    }

    const jumbled = words.map(function (word) {
        const letters = word.toLowerCase().split("");
        for (let index = letters.length - 1; index > 0; index--) {
            const swapWith = nextNumber() % (index + 1);
            const held = letters[index];
            letters[index] = letters[swapWith];
            letters[swapWith] = held;
        }

        let result = letters.join("");
        if (result === word.toLowerCase() && new Set(letters).size > 1) {
            result = letters.slice(1).join("") + letters[0];
        }
        return result.charAt(0).toUpperCase() + result.slice(1);
    });

    return jumbled.join(" ");
}

/**
 * Same idea as numberFromText in silhouette.js, kept here so the game files
 * never depend on a screen file.
 */
function numberFromIdText(text) {
    let total = 7;
    for (let index = 0; index < text.length; index++) {
        total = ((total * 31) + text.charCodeAt(index)) % 1000000007;
    }
    return total;
}

/**
 * What one of this fish is worth, roughly - its base price times the tier
 * price of the first place it lives. The paid Journal info is priced off
 * this, so a lake fish costs lake money to look up.
 */
function estimateFishValue(store, catchable) {
    const locations = listWantedLocations(catchable);
    const where = locations.length > 0 ? locations[0] : null;
    const venue = where ? computeVenueMultiplier(store, catchable, { caughtAtLocation: where }) : { multiplier: 1 };
    const base = typeof catchable.base_value === "number" ? catchable.base_value : 0;
    return base * venue.multiplier;
}

/**
 * What it costs to move a card up to targetPhase (2, 3 or 4) with money.
 */
function computeJournalInfoPrice(store, catchable, targetPhase) {
    const config = getJournalCardConfig(store);
    const multiplier = targetPhase >= 4 ? config.fullInfoMultiplier
        : targetPhase === 3 ? config.basicInfoMultiplier
        : config.spottedInfoMultiplier;
    return Math.max(config.minPrice, Math.round(estimateFishValue(store, catchable) * multiplier));
}

/**
 * True when the fish lives at the venue the player is fishing right now. A
 * fish nobody has ever seen can only be asked about here, so a creek angler
 * can't buy their way through the ocean's fish (Angel, 2026-10-01).
 */
function livesAtCurrentLocation(gameState, catchable) {
    const wanted = listWantedLocations(catchable);
    const here = gameState.world ? gameState.world.location : null;
    return wanted.length === 0 || wanted.includes(here);
}

/**
 * Can this card be bought up from where the player is standing? A fish card
 * at phase 2 or 3 can be bought up anywhere, as before. A fish never seen at
 * all (phase 1) only at a venue it lives in. Returns { ok, message }.
 */
function canBuyJournalInfo(store, gameState, catchable) {
    if (!catchable || catchable.type !== "fish") {
        return { ok: false, message: "Only fish have anything to learn about." };
    }
    const phase = computeJournalPhase(store, gameState, catchable.id);
    if (phase >= 4) {
        return { ok: false, message: "You already know everything about this fish." };
    }
    if (phase < 2 && !livesAtCurrentLocation(gameState, catchable)) {
        return { ok: false, message: "Ask about this fish where it lives - go fishing there first." };
    }
    return { ok: true, message: "" };
}

/**
 * A rumour or two about a fish bought up from phase 1 - where it keeps and
 * when it feeds, but never what it bites on (that is what catching it, or
 * the dearer info, is for). Worked out from the fish's own requirements so
 * every fish has something, and the same fish always says the same thing.
 * locationId, when given, is the venue being asked about - a fish fished
 * differently there (requires_at) is talked about the way it is there.
 */
function listJournalRumours(catchable, locationId) {
    const requires = requirementsAt(catchable, locationId) || {};
    const rumours = [];

    if (Array.isArray(requires.depth) && requires.depth.length > 0) {
        rumours.push("Locals say it keeps to " + joinWithOr(requires.depth) + " water.");
    }
    if (Array.isArray(requires.time) && requires.time.length > 0) {
        rumours.push("It's only ever been seen at " + joinWithOr(requires.time) + ".");
    }
    if (typeof requires.min_line_lb === "number" && requires.min_line_lb >= 20) {
        rumours.push("Whatever it is, it has snapped plenty of light line.");
    }
    if (rumours.length === 0) {
        rumours.push("Nobody at the dock can agree on what it is.");
    }
    return rumours.slice(0, 2);
}

/**
 * Buys a Journal card's next phase of info. A fish never seen at all can be
 * bought up to phase 2 only at a venue it lives in; after that it can be
 * bought up anywhere. Returns { ok, message }.
 */
function buyJournalInfo(store, gameState, contentId) {
    const catchable = store.byId[contentId];
    if (!catchable) {
        return { ok: false, message: "That fish is not in the game any more." };
    }

    const allowed = canBuyJournalInfo(store, gameState, catchable);
    if (!allowed.ok) {
        return allowed;
    }

    const phase = computeJournalPhase(store, gameState, contentId);
    if (phase >= 4) {
        return { ok: false, message: "You already know everything about this fish." };
    }

    const targetPhase = phase + 1;
    const price = computeJournalInfoPrice(store, catchable, targetPhase);
    if (gameState.money < price) {
        return { ok: false, message: "You need " + formatMoney(price - gameState.money) + " more." };
    }

    gameState.money -= price;
    recordMoney(gameState, "spent", "journal", price);
    if (!gameState.journalInfoBought) {
        gameState.journalInfoBought = {};
    }
    gameState.journalInfoBought[contentId] = targetPhase;

    return { ok: true, message: "Paid " + formatMoney(price) + " to learn more about it.", price: price };
}

/**
 * The names of every bait on the Shop's Bait tab carrying at least one of
 * these tags, A to Z.
 */
function listBaitsWithAnyTag(store, tags) {
    return (store.lists.baits || [])
        .filter(bait => (bait.tags || []).some(tag => tags.includes(tag)))
        .map(bait => bait.name)
        .sort();
}

/**
 * Everything a fish needs, in the order a card reveals it - where it lives,
 * then how deep, what it bites on, how it's fished (the rig), when, and what
 * line it takes. Only the requirements this fish actually has are listed;
 * one that would just say "any" is left out, except where it lives, which
 * every card shows.
 *
 * locationId is the venue the card is being read at. A fish that is fished
 * differently there (its requires_at block) shows that venue's version.
 *
 * Returns [{ key, label, value }] with readable values.
 */
function listFishRequirements(store, catchable, locationId) {
    const requires = requirementsAt(catchable, locationId) || {};
    const rows = [];

    function joinWords(list) {
        return list.map(word => capitaliseFirstLetter(readableId(word))).join(", ");
    }

    const locations = listWantedLocations(catchable);
    rows.push({
        key: "locations",
        label: "Where",
        value: locations.length > 0
            ? locations.map(function (id) {
                const place = store.byId[id];
                return place ? place.name : readableId(id);
            }).join(", ")
            : "Anywhere"
    });

    if (Array.isArray(requires.depth) && requires.depth.length > 0) {
        rows.push({ key: "depth", label: "Depth", value: joinWords(requires.depth) + " water" });
    }
    if (Array.isArray(requires.bait_tags) && requires.bait_tags.length > 0) {
        // Just the baits that fit, by name - every one is on the Shop's Bait
        // tab at every venue (Angel, 2026-10-30: say the bait, not where it
        // is sold). A tag no bait carries is a kind of lure.
        const baitNames = listBaitsWithAnyTag(store, requires.bait_tags);
        const lureOnlyTags = requires.bait_tags.filter(tag => listBaitsWithAnyTag(store, [tag]).length === 0);
        const lureWords = lureOnlyTags.length > 0
            ? "any " + joinWithOr(lureOnlyTags.map(tag => readableId(tag))) + " lure"
            : "";
        const value = baitNames.length > 0
            ? baitNames.join(", ") + (lureWords ? ", or " + lureWords : "")
            : capitaliseFirstLetter(lureWords);
        rows.push({ key: "bait_tags", label: "Bites on", value: value });
    }
    if (Array.isArray(requires.rig_tags) && requires.rig_tags.length > 0) {
        rows.push({ key: "rig_tags", label: "Rig", value: requires.rig_tags
            .map(tag => capitaliseFirstLetter(readableId(tag)))
            .join(" or ") + " rig" });
    }
    if (Array.isArray(requires.time) && requires.time.length > 0) {
        rows.push({ key: "time", label: "Best time of day", value: joinWords(requires.time) });
    }
    if (typeof requires.min_line_lb === "number") {
        rows.push({ key: "min_line_lb", label: "Line", value: "At least " + requires.min_line_lb + " lb" });
    }
    if (typeof requires.max_line_visibility === "number") {
        rows.push({ key: "max_line_visibility", label: "Line visibility",
            value: requires.max_line_visibility + " or lower" });
    }
    if (Array.isArray(requires.weather) && requires.weather.length > 0) {
        rows.push({ key: "weather", label: "Best weather", value: joinWords(requires.weather) });
    }
    if (Array.isArray(requires.seasons) && requires.seasons.length > 0) {
        rows.push({ key: "seasons", label: "Best seasons", value: joinWords(requires.seasons) });
    }

    return rows;
}

/**
 * How many of listFishRequirements' rows the player has earned the right to
 * see. None at phase 3 on the first catch, a few more with every catch after
 * that, all of them at phase 4.
 */
function countRevealedRequirements(store, gameState, catchable, totalRows) {
    const phase = computeJournalPhase(store, gameState, catchable.id);
    if (phase >= 4) {
        return totalRows;
    }
    if (phase < 3) {
        return 0;
    }

    const config = getJournalCardConfig(store);
    const entry = getJournalEntry(gameState, catchable.id);
    const count = entry ? entry.count : 0;
    const stepsBetween = Math.max(1, config.fullInfoCatches - 1);
    const fraction = Math.max(0, count - 1) / stepsBetween;
    return Math.min(totalRows, Math.ceil(fraction * totalRows));
}

/**
 * Where the first one of a species was caught - the oldest condition row
 * the journal kept. Null for a card whose info was bought, not caught.
 */
function findFirstCaughtLocation(gameState, contentId) {
    const entry = getJournalEntry(gameState, contentId);
    if (!entry || !Array.isArray(entry.conditionsSeen) || entry.conditionsSeen.length === 0) {
        return null;
    }
    return entry.conditionsSeen[0].location || null;
}

/**
 * Every place the player has caught this, in the order they first did, each
 * once. The Journal's junk and treasure cards list these instead of sitting
 * in every venue's folder (Angel, 2026-10-18).
 */
function listPlacesCaughtAt(gameState, contentId) {
    const entry = getJournalEntry(gameState, contentId);
    if (!entry || !Array.isArray(entry.conditionsSeen)) {
        return [];
    }
    const places = [];
    for (const row of entry.conditionsSeen) {
        if (row.location && !places.includes(row.location)) {
            places.push(row.location);
        }
    }
    return places;
}
