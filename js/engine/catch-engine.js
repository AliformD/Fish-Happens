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
        bonusPerField: typeof catchConfig.perfect_setup_bonus_per_field === "number"
            ? catchConfig.perfect_setup_bonus_per_field : 1
    };
}

function previewPool(store, gear, worldState, collectReasons) {
    const conditions = buildConditionSet(store, gear, worldState);
    const modifierSources = listModifierSources(gear);
    const perfectSetupContext = buildPerfectSetupContext(store, gear, conditions);

    const filterResult = filterCatchables(store.lists.catchables, conditions, collectReasons === true);
    const weighted = applyWeightModifiers(filterResult.possible, modifierSources, perfectSetupContext);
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
