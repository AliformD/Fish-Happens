// ---------------------------------------------------------------------------
// catch-engine.js
// The whole catch engine in one place, running the five steps in order.
//
// This file is deliberately short. Everything else in the game is
// presentation, economy or content. (Design spec section 5.)
//
// Note what is NOT here: no fish names, no gear ids, no counts. It works the
// same with twelve catchables or five thousand.
// ---------------------------------------------------------------------------

/**
 * The safety net used when a location has no junk at all to fall back on.
 * This is not game content - it exists purely so that a cast can never return
 * nothing and crash the game. (Design spec section 5.2: never crash, never
 * return null.)
 */
const EMPTY_WATER_PLACEHOLDER = {
    id: "_empty_water",
    name: "Nothing",
    type: "junk",
    family: "nothing",
    rarity: "common",
    weight: 1,
    base_value: 0,
    description: "You reel in slack line and a little disappointment.",
    _isPlaceholder: true
};

/**
 * Picks something from the junk pool without applying any requirements.
 * Used for the empty-pool fallback.
 */
function pickFallbackJunk(store) {
    const junkPool = store.lists.junk;

    if (!junkPool || junkPool.length === 0) {
        return EMPTY_WATER_PLACEHOLDER;
    }

    const chosen = pickOneFrom(junkPool);
    return chosen ? chosen : EMPTY_WATER_PLACEHOLDER;
}

/**
 * Runs the filter and the weighting without rolling anything.
 *
 * The setup preview screen and the journal's "catchable now" filter both use
 * this, which is how the player gets to see what a setup can reach before
 * committing to it.
 */
/**
 * What each fish's own perfect_setup preferences get compared against: the
 * ids of everything in the setup, plus the depth the cast reached. A
 * defensive default of 1 for bonusPerField means a half-written config never
 * silently boosts anything. (Roadmap 2, phase 29 - pulled out on its own in
 * roadmap 4, phase 55, so the bite stage's spawn roll weighs fish exactly
 * the way this pool does.)
 */
function buildPerfectSetupContext(store, gear, conditions) {
    const catchConfig = store.gameConfig.catch || {};
    return {
        rod:    gear.rod    ? gear.rod.id    : null,
        line:   gear.line   ? gear.line.id   : null,
        bait:   gear.bait   ? gear.bait.id   : null,
        lure:   gear.lure   ? gear.lure.id   : null,
        rig:    gear.rig    ? gear.rig.id    : null,
        depth:  conditions.depth,
        // A fish no lure suits can favour a time or weather instead (Angel,
        // 2026-10-17), matched against right now.
        time:    conditions.time,
        weather: conditions.weather,
        bonusPerField: typeof catchConfig.perfect_setup_bonus_per_field === "number"
            ? catchConfig.perfect_setup_bonus_per_field : 1
    };
}

/**
 * The chance that one cast brings up junk at this location, 0 to 1.
 *
 * Junk is meant to be a rare, silly surprise, never the thing a bad setup
 * turns every cast into (Angel, 2026-09-27). So it is not weighed against the
 * fish at all: every cast rolls it on its own, at junk.one_in_casts_by_tier
 * in game_config.json - 1 cast in 40 at a creek, rising to 1 in 80 at sea.
 * A location with no tier (or a config with no junk block) uses
 * junk.default_one_in_casts.
 */
function getJunkChance(store, worldState) {
    const junkConfig = (store.gameConfig || {}).junk || {};
    const location = worldState && store.byId ? store.byId[worldState.location] : null;
    const byTier = junkConfig.one_in_casts_by_tier || {};

    let oneIn = location && typeof byTier[location.tier] === "number"
        ? byTier[location.tier] : junkConfig.default_one_in_casts;
    if (typeof oneIn !== "number" || oneIn < 1) {
        oneIn = 40;
    }
    return 1 / oneIn;
}

/**
 * The chance that one cast brings up treasure, 0 to 1 - the items in
 * special.json, like a waterlogged wallet or a lost tackle box (Angel,
 * 2026-10-14). Like junk, treasure is never weighed against the fish: every
 * cast rolls for it on its own at 1 in treasure.one_in_casts, whatever the
 * setup, and only treasure that could be down there with this setup (its
 * depth and line) can come up. 0 when the block is missing or switched off.
 */
function getTreasureChance(store) {
    const treasureConfig = (store.gameConfig || {}).treasure || {};
    const oneIn = treasureConfig.one_in_casts;
    return typeof oneIn === "number" && oneIn >= 1 ? 1 / oneIn : 0;
}

/**
 * The Sunken Chest (Angel, 2026-10-04): the one catch that turns up at the
 * same steady chance everywhere, whatever the setup. Returns
 * { catchable, chance } with chance 0 to 1, or null when there is no chest
 * in the content (or game_config.sunken_chest is missing or switched off).
 */
function getSunkenChest(store) {
    const chestConfig = (store.gameConfig || {}).sunken_chest || {};
    const catchable = chestConfig.catchable_id && store.byId ? store.byId[chestConfig.catchable_id] : null;
    if (!catchable || typeof chestConfig.one_in_casts !== "number" || chestConfig.one_in_casts < 1) {
        return null;
    }
    return { catchable: catchable, chance: 1 / chestConfig.one_in_casts };
}

/**
 * True for a catchable that is never weighed against the fish at all, because
 * it rolls on its own every cast (the Sunken Chest, above). The normal pools
 * leave it out, so a setup can never make it more or less likely.
 */
function rollsOnItsOwn(store, catchable) {
    const chestConfig = (store.gameConfig || {}).sunken_chest || {};
    return Boolean(chestConfig.catchable_id) && catchable.id === chestConfig.catchable_id;
}

/**
 * Rescales the junk in a weighted pool so that, together, it is exactly
 * junkChance of the whole pool - however good or bad the setup is for the
 * fish. Everything else keeps its weight. A pool with no fish (or no junk)
 * is handed back unchanged.
 */
function applyJunkShare(weighted, junkChance) {
    let junkWeight = 0;
    let otherWeight = 0;
    for (const item of weighted) {
        if (item.catchable.type === "junk") {
            junkWeight += item.finalWeight;
        } else {
            otherWeight += item.finalWeight;
        }
    }

    if (junkWeight <= 0 || otherWeight <= 0 || junkChance <= 0 || junkChance >= 1) {
        return weighted;
    }

    const wantedJunkWeight = otherWeight * junkChance / (1 - junkChance);
    const scale = wantedJunkWeight / junkWeight;

    return weighted.map(function (item) {
        return item.catchable.type === "junk"
            ? { catchable: item.catchable, finalWeight: item.finalWeight * scale }
            : item;
    });
}

function previewPool(store, gear, worldState, collectReasons) {
    const conditions = buildConditionSet(store, gear, worldState);
    const modifierSources = listModifierSources(gear);
    const perfectSetupContext = buildPerfectSetupContext(store, gear, conditions);

    const filterResult = filterCatchables(
        store.lists.catchables.filter(catchable => !rollsOnItsOwn(store, catchable)),
        conditions, collectReasons === true);
    const modified = applyWeightModifiers(filterResult.possible, modifierSources, perfectSetupContext);
    for (const item of modified) {
        item.finalWeight = item.finalWeight
            * computeMatchingSlotsMultiplier(store, item.catchable, gear, conditions.location);
    }
    const weighted = applyJunkShare(modified, getJunkChance(store, worldState));
    const totalWeight = sumWeights(weighted);

    // Sort the pool from most to least likely so the preview reads well.
    const sortedByLikelihood = weighted.slice().sort(function (first, second) {
        return second.finalWeight - first.finalWeight;
    });

    return {
        conditions: conditions,
        weighted: sortedByLikelihood,
        totalWeight: totalWeight,
        rejected: filterResult.rejected,

        // Handed back so resolveCatch can tell whether the hooked catchable
        // was a full perfect-setup match, without rebuilding gear ids
        // itself. (Roadmap 2, phase 30.)
        perfectSetupContext: perfectSetupContext
    };
}

/**
 * Runs all five steps and returns what is on the end of the line.
 *
 * gameState is optional (see computeSizeRollModifiers in journal.js - a
 * missing gameState just means no familiarity bonus applies) and is what
 * lets this function work out the roll modifiers and the perfect-catch flag
 * itself, AFTER the hooked catchable is known - both are per-species facts
 * that no caller of resolveCatch could compute correctly beforehand.
 * (Roadmap 2, phase 30 - rollModifiers itself, added in Phase 22, is
 * unchanged: a plain {sizeBandBoost} object handed straight to rollSize.
 * Only where it gets built moved, not its shape.)
 *
 * Returns:
 *   {
 *     catchable          - the entry that was hooked
 *     sizeInPounds       - a number, or null for things with no size range
 *     isTrophy           - true when the size roll hit the top band or better
 *     isWorldRecord      - true when it beat the species' own known maximum
 *     sizeBandId         - which band the roll landed in, or null with no size
 *     conditions         - the flat condition set this cast used
 *     wasFallback        - true when nothing matched and junk was substituted
 *     poolSize           - how many different things could have been caught
 *     chanceOfThisCatch  - the odds of getting exactly this, as a fraction
 *     isPerfectSetupMatch- true when every field the catchable's own
 *                          perfect_setup names matched the setup used
 *   }
 */
function resolveCatch(store, gear, worldState, gameState) {

    const pool = previewPool(store, gear, worldState, false);
    const catchConfig = store.gameConfig.catch || {};

    // Design spec section 5.2 - the fallback rule.
    if (pool.weighted.length === 0) {
        const fallbackJunk = pickFallbackJunk(store);
        return {
            catchable: fallbackJunk,
            sizeInPounds: null,
            isTrophy: false,
            isWorldRecord: false,
            sizeBandId: null,
            conditions: pool.conditions,
            wasFallback: true,
            poolSize: 0,
            chanceOfThisCatch: 1,
            isPerfectSetupMatch: false
        };
    }

    const hookedCatchable = pickWeightedEntry(pool.weighted, pool.totalWeight);
    const rollModifiers = computeSizeRollModifiers(store, gameState, hookedCatchable);
    const sizeResult = rollSize(hookedCatchable, catchConfig, rollModifiers);
    const isPerfectSetupMatch = perfectSetupFullyMatches(hookedCatchable, pool.perfectSetupContext);

    // Work out how likely this particular result was, purely so the UI can
    // say "1 in 340" on something rare. It costs one lookup and it is a large
    // part of what makes a rare catch land emotionally.
    let chanceOfThisCatch = 0;
    for (const item of pool.weighted) {
        if (item.catchable === hookedCatchable) {
            chanceOfThisCatch = item.finalWeight / pool.totalWeight;
        }
    }

    return {
        catchable: hookedCatchable,
        sizeInPounds: sizeResult.sizeInPounds,
        isTrophy: sizeResult.isTrophy,
        isWorldRecord: sizeResult.isWorldRecord,
        sizeBandId: sizeResult.bandId,
        conditions: pool.conditions,
        wasFallback: false,
        poolSize: pool.weighted.length,
        chanceOfThisCatch: chanceOfThisCatch,
        isPerfectSetupMatch: isPerfectSetupMatch
    };
}
