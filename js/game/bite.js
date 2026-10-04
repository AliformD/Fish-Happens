// ---------------------------------------------------------------------------
// bite.js
// Stages 2 and 3 of the encounter: Waiting, and Will it bite?
// (Roadmap 4, phase 55.)
//
// Before this, one roll decided what was hooked, and a fish only ever made it
// into that roll if the bait, the time of day and the weather already suited
// it. Now the water fills up first and the fish decide for themselves:
//
//   1. SPAWN. Which fish could be here at all: the venue, the depth the cast
//      reached, and the season. Weighted exactly the way the catch pool
//      always was (rarity weight, bait/lure/rig attraction, perfect-setup
//      matches), plus a little extra for a species the player has mounted or
//      knows well.
//
//   2. PASS BY. Up to bite.fish_per_cast of them swim past the bait, one at a
//      time. Each is given its size and its aggression the moment it appears.
//
//   3. BITE? Each fish checks the time of day, the weather, what is on the
//      hook, how visible the line is, whether the bait is a sensible size for
//      it, and whether the rod is even sensitive enough to feel it. The first
//      one that is happy bites. One that is not swims off and leaves a hint -
//      never its name.
//
// Because every fish is drawn the same way and only the ones that are happy
// bite, what ends up hooked comes out in the same proportions the old single
// roll produced. What is new is the empty cast: when the setup is wrong for
// most of what lives here, sometimes nothing bites at all - and the hints say
// why.
//
// Junk and special items have no opinions. They keep ALL of their conditions
// at the spawn step, exactly as before, and are simply snagged if they come by.
// ---------------------------------------------------------------------------

/**
 * The requirements that decide whether a fish is here at all. Everything
 * else a fish asks for is a matter of whether it bites.
 */
const SPAWN_REQUIREMENTS = ["locations", "depth", "seasons"];

/**
 * The requirements a fish checks before it bites, in the order it checks
 * them. The first one that fails is the one its hint talks about.
 */
const BITE_REQUIREMENTS = ["time", "weather", "bait_tags", "rig_tags", "max_line_visibility"];

/**
 * Reads the bite tuning block out of game_config, with sane fallbacks so a
 * half-written config never stops a cast.
 */
function getBiteConfig(store) {
    const config = store.gameConfig.bite || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    return {
        fishPerCast: Math.max(1, Math.round(numberOr("fish_per_cast", 3))),
        leaveAfterMs: numberOr("leave_after_ms", 1200),
        sizeFalloffPower: numberOr("size_falloff_power", 2),
        aggressionSizeBonus: numberOr("aggression_size_bonus", 0.2),
        aggressionLuck: numberOr("aggression_luck", 0.1)
    };
}

// ---------------------------------------------------------------------------
// 1. Spawn
// ---------------------------------------------------------------------------

/**
 * Checks a list of requirement names against the conditions, in order.
 * Returns the name of the first one that fails, or null when all pass. A
 * requirement a catchable does not name is not a restriction; one the game
 * has no check for is ignored, the same as filterCatchables does.
 */
function findFailedRequirement(catchable, conditions, requirementNames) {
    // A fish fished differently at this location answers with that
    // location's requirements - see requirementsAt in js/engine/filter.js.
    const requires = requirementsAt(catchable, conditions.location);
    if (!requires || typeof requires !== "object") {
        return null;
    }

    for (const requirementName of requirementNames) {
        const checkFunction = REQUIREMENT_CHECKS[requirementName];
        if (requires[requirementName] === undefined || !checkFunction) {
            continue;
        }
        if (!checkFunction(requires[requirementName], conditions)) {
            return requirementName;
        }
    }
    return null;
}

/**
 * Could this catchable be in the water right now? A fish only needs the
 * right venue, depth and season - whether it BITES is decided later. Junk
 * and special items keep every condition they name here, as they always
 * have.
 *
 * One more rule carries over from the old catch pool unchanged: a species
 * that never grows big enough to register on this rod at all (its size_lb.max
 * below the rod's min_fish_lb) is not in the running for this setup. Letting
 * it swim up only to be "too small to feel" every single time would just
 * spend the cast's few chances on nothing. A species that CAN get big enough
 * still comes by, and its smaller fish are the ones the rod cannot feel.
 */
function isSpawnable(catchable, conditions) {
    const sizeCeiling = catchable.size_lb ? catchable.size_lb.max : null;
    if (typeof sizeCeiling === "number" && typeof conditions.min_fish_lb === "number"
        && sizeCeiling < conditions.min_fish_lb) {
        return false;
    }

    if (catchable.type === "fish") {
        return findFailedRequirement(catchable, conditions, SPAWN_REQUIREMENTS) === null;
    }
    const requires = requirementsAt(catchable, conditions.location);
    if (!requires || typeof requires !== "object") {
        return true;
    }
    return findFailedRequirement(catchable, conditions,
        Object.keys(requires).filter(name => !name.startsWith("_"))) === null;
}

/**
 * How much more often a species shows up because the player has it mounted
 * on a trophy wall or knows it well - the higher of the two, never both.
 * Familiarity scales smoothly up to familiarity.spawn_boost_at_max_rank; a
 * mount pays mounted_trophy.spawn_boost_by_band for its size band (see
 * computeMountedTrophyBonus in inventory.js). Returns a fraction: 0.15 means
 * 15% more often. No gameState, no boost.
 */
function computeSpawnBoost(store, gameState, catchable) {
    if (!gameState || !catchable || catchable.type !== "fish") {
        return 0;
    }

    const entry = getJournalEntry(gameState, catchable.id);
    const rank = computeFamiliarityRank(store, entry ? entry.count : 0);
    const familiarityBoost = computeFamiliarityBonusFraction(rank,
        ((store.gameConfig || {}).familiarity || {}).spawn_boost_at_max_rank);

    const trophyBoost = computeMountedTrophyBonus(store, gameState, catchable).spawnBonusFraction || 0;

    return Math.max(0, familiarityBoost, trophyBoost);
}

/**
 * Everything that could be in the water for this cast, and how likely each
 * one is to be the next to come by.
 *
 * Returns { conditions, weighted, totalWeight, perfectSetupContext }, the
 * same shape previewPool returns, so the rest of the engine reads it the
 * same way.
 */
function buildSpawnPool(store, gear, worldState, gameState) {
    const conditions = buildConditionSet(store, gear, worldState);
    const perfectSetupContext = buildPerfectSetupContext(store, gear, conditions);

    const spawnable = store.lists.catchables.filter(catchable =>
        !rollsOnItsOwn(store, catchable) && isSpawnable(catchable, conditions));
    const weighted = applyWeightModifiers(spawnable, listModifierSources(gear), perfectSetupContext);

    for (const item of weighted) {
        item.finalWeight = item.finalWeight * (1 + computeSpawnBoost(store, gameState, item.catchable));
    }

    return {
        conditions: conditions,
        weighted: weighted,
        totalWeight: sumWeights(weighted),
        perfectSetupContext: perfectSetupContext
    };
}

// ---------------------------------------------------------------------------
// 2. The fish itself
// ---------------------------------------------------------------------------

/**
 * How aggressive this one fish is, 0 to 1 - rolled once, the moment it
 * appears. Rarer species start higher (each difficulty tier's own
 * `aggression`), a fish near the top of its size range is fiercer still, and
 * a little luck either way means no two are quite the same. Junk and special
 * items have none at all. It decides how often a hooked fish runs, jumps and
 * dives later in the fight.
 */
function rollAggression(store, catchable, fractionOfRange) {
    if (catchable.type !== "fish") {
        return 0;
    }

    const biteConfig = getBiteConfig(store);
    const tier = getFightSettings(store, catchable);
    const base = typeof tier.aggression === "number" ? tier.aggression : 0.3;
    const sizePart = Math.max(0, Math.min(1, fractionOfRange || 0)) * biteConfig.aggressionSizeBonus;
    const luck = randomBetween(-biteConfig.aggressionLuck, biteConfig.aggressionLuck);

    return Math.max(0, Math.min(1, base + sizePart + luck));
}

// ---------------------------------------------------------------------------
// 3. Will it bite?
// ---------------------------------------------------------------------------

/**
 * How big the presentation on the hook is - a word from
 * vocabulary.presentation_sizes. With both a bait and a lure on, the bigger
 * of the two is what the fish sees. Null when neither carries a size, which
 * means size is simply never a reason to refuse.
 */
function getPresentationSize(store, gear) {
    const sizeOrder = store.vocabulary.presentation_sizes || [];
    let biggest = null;

    for (const item of [gear.bait, gear.lure]) {
        if (item && typeof item.size === "string" && sizeOrder.includes(item.size)) {
            if (biggest === null || sizeOrder.indexOf(item.size) > sizeOrder.indexOf(biggest)) {
                biggest = item.size;
            }
        }
    }
    return biggest;
}

/**
 * The chance a fish of this weight takes a presentation of this size, and
 * which way it is wrong when it is not a sure thing.
 *
 * Inside the size's own range (presentation_size_table) it always takes it.
 * Outside, the chance falls away with how far outside it is: at twice the
 * top of the range it is (1/2)^power - one in four at the usual power of 2 -
 * and a fish half the size of the bottom of the range gets the same odds.
 *
 * Returns { chance, direction } - direction is "too_big", "too_small" or
 * null.
 */
function computePresentationBiteChance(store, gear, sizeInPounds) {
    const presentationSize = getPresentationSize(store, gear);
    const row = presentationSize ? (store.gameConfig.presentation_size_table || {})[presentationSize] : null;

    if (!row || typeof sizeInPounds !== "number" || sizeInPounds <= 0) {
        return { chance: 1, direction: null };
    }

    const power = getBiteConfig(store).sizeFalloffPower;

    if (typeof row.max_fish_lb === "number" && sizeInPounds > row.max_fish_lb) {
        return { chance: Math.pow(row.max_fish_lb / sizeInPounds, power), direction: "too_big" };
    }
    if (typeof row.min_fish_lb === "number" && row.min_fish_lb > 0 && sizeInPounds < row.min_fish_lb) {
        return { chance: Math.pow(sizeInPounds / row.min_fish_lb, power), direction: "too_small" };
    }
    return { chance: 1, direction: null };
}

/**
 * Does this one fish bite? Returns null when it does, or the reason it did
 * not: one of BITE_REQUIREMENTS, "unfelt" (too light for this rod to feel -
 * a rod's min_fish_lb, checked against this fish's own weight), or
 * "too_big"/"too_small" (the bait is the wrong size for it).
 *
 * Junk and special items never refuse - they are snagged.
 */
function findBiteRefusal(store, gear, conditions, catchable, sizeInPounds) {
    if (catchable.type !== "fish") {
        return null;
    }

    const failed = findFailedRequirement(catchable, conditions, BITE_REQUIREMENTS);
    if (failed !== null) {
        return failed;
    }

    if (typeof sizeInPounds === "number" && typeof conditions.min_fish_lb === "number"
        && sizeInPounds < conditions.min_fish_lb) {
        return "unfelt";
    }

    const presentation = computePresentationBiteChance(store, gear, sizeInPounds);
    if (presentation.direction !== null && !chanceSucceeds(presentation.chance)) {
        return presentation.direction;
    }

    return null;
}

/**
 * A few words for how big something looked, for a hint. Deliberately vague
 * - "something big" - so the hint teaches without naming the fish.
 */
function describeGlimpse(sizeInPounds) {
    if (typeof sizeInPounds !== "number") { return "Something"; }
    if (sizeInPounds < 1)   { return "Something tiny"; }
    if (sizeInPounds < 5)   { return "Something small"; }
    if (sizeInPounds < 25)  { return "A good-sized fish"; }
    if (sizeInPounds < 100) { return "Something big"; }
    return "Something huge";
}

/**
 * The one line a refusing fish leaves behind. It says what went wrong and
 * roughly how big the fish was - never which fish it was.
 */
function buildRefusalHint(reason, sizeInPounds, gear) {
    // Name everything on the hook. A fish weighs the bait and the lure
    // together, so naming only the bait made it look as if the lure was
    // being ignored (Angel, 2026-10-04).
    const hookNames = [gear.bait, gear.lure].filter(Boolean).map(item => item.name.toLowerCase());
    const onTheHook = hookNames.length > 0 ? "your " + hookNames.join(" and ") : "your hook";
    const glimpse = describeGlimpse(sizeInPounds);

    switch (reason) {
        case "time":
            return glimpse + " circled " + onTheHook + ", but it isn't feeding at this hour.";
        case "weather":
            return glimpse + " moved below, but it didn't like this weather.";
        case "bait_tags":
            return glimpse + " nosed " + onTheHook + " and turned away. It wants something else on the hook.";
        case "rig_tags":
            return glimpse + " nosed " + onTheHook + " but didn't like how it was fished. Try a different rig.";
        case "max_line_visibility":
            return glimpse + " swirled at " + onTheHook + ", then spooked at your line.";
        case "unfelt":
            return "Something picked at " + onTheHook + ". Too small for this rod to feel.";
        case "too_big":
            return glimpse + " looked at " + onTheHook + " and ignored it. Too small to bother with.";
        case "too_small":
            return glimpse + " pecked at " + onTheHook + " but couldn't get it in its mouth.";
        default:
            return glimpse + " came by and swam off.";
    }
}

// ---------------------------------------------------------------------------
// The whole wait, rolled at the moment of the cast
// ---------------------------------------------------------------------------

/**
 * Rolls everything that happens while the bait sits in the water.
 *
 * Returns:
 *   {
 *     conditions   - the flat condition set this cast used
 *     passers      - [{ catchable, sizeInPounds, refusal, hint, arriveAtMs }]
 *                    in the order they came by. The last one is the biter,
 *                    when something bit - its refusal and hint are null.
 *     hooked       - the catchResult for whatever bit (the same shape
 *                    resolveCatch returns, plus fractionOfRange and
 *                    aggression), or null when nothing did
 *     biteAtMs     - when it bit, or null
 *     endsAtMs     - when the wait is over either way: the bite, or the
 *                    last fish swimming off
 *   }
 */
function rollEncounterSpawn(store, gear, worldState, gameState) {
    const biteConfig = getBiteConfig(store);
    const catchConfig = store.gameConfig.catch || {};
    const pool = buildSpawnPool(store, gear, worldState, gameState);

    // Each fish arrives at its own random moment. Sorted, so they come by in
    // order; better bait brings every one of them sooner (see
    // rollWaitMilliseconds in fight.js).
    const arrivals = [];
    for (let index = 0; index < biteConfig.fishPerCast; index++) {
        arrivals.push(rollWaitMilliseconds(store, gear));
    }
    arrivals.sort((first, second) => first - second);

    // The Sunken Chest comes first: its own steady chance, every cast, at
    // every venue, whatever the setup (Angel, 2026-10-04; see getSunkenChest
    // in catch-engine.js). It bites at the first arrival, like junk does.
    const sunkenChest = getSunkenChest(store);
    if (sunkenChest && chanceSucceeds(sunkenChest.chance)) {
        return {
            conditions: pool.conditions,
            passers: [{ catchable: sunkenChest.catchable, sizeInPounds: null, refusal: null, hint: null, arriveAtMs: arrivals[0] }],
            hooked: {
                catchable: sunkenChest.catchable,
                sizeInPounds: null,
                isTrophy: false,
                isWorldRecord: false,
                sizeBandId: null,
                fractionOfRange: 0,
                aggression: 0,
                conditions: pool.conditions,
                wasFallback: false,
                poolSize: pool.weighted.length,
                chanceOfThisCatch: sunkenChest.chance,
                isPerfectSetupMatch: false
            },
            biteAtMs: arrivals[0],
            endsAtMs: arrivals[0]
        };
    }

    // Junk is rolled on its own, once per cast, before any fish comes by -
    // so it turns up at the same rare rate whether the setup is perfect for
    // this water or useless for it (Angel, 2026-09-27; see getJunkChance in
    // catch-engine.js). It is never weighed against the fish, so a setup the
    // fish all refuse brings up nothing, not a string of boots.
    const junkChance = getJunkChance(store, worldState);
    const junkPool = pool.weighted.filter(item => item.catchable.type === "junk");
    const fishPool = pool.weighted.filter(item => item.catchable.type !== "junk");

    if (junkPool.length > 0 && chanceSucceeds(junkChance)) {
        const junkTotal = sumWeights(junkPool);
        const junk = pickWeightedEntry(junkPool, junkTotal);
        let junkWeight = 0;
        for (const item of junkPool) {
            if (item.catchable === junk) {
                junkWeight = item.finalWeight;
            }
        }
        return {
            conditions: pool.conditions,
            passers: [{ catchable: junk, sizeInPounds: null, refusal: null, hint: null, arriveAtMs: arrivals[0] }],
            hooked: {
                catchable: junk,
                sizeInPounds: null,
                isTrophy: false,
                isWorldRecord: false,
                sizeBandId: null,
                fractionOfRange: 0,
                aggression: 0,
                conditions: pool.conditions,
                wasFallback: false,
                poolSize: pool.weighted.length,
                chanceOfThisCatch: junkTotal > 0 ? junkChance * junkWeight / junkTotal : 0,
                isPerfectSetupMatch: false
            },
            biteAtMs: arrivals[0],
            endsAtMs: arrivals[0]
        };
    }

    pool.weighted = fishPool;
    pool.totalWeight = sumWeights(fishPool);

    // Nothing but junk could be here, and the junk roll missed: nothing
    // comes by at all this cast.
    if (fishPool.length === 0) {
        return {
            conditions: pool.conditions,
            passers: [],
            hooked: null,
            biteAtMs: null,
            endsAtMs: arrivals[arrivals.length - 1] + biteConfig.leaveAfterMs
        };
    }

    // How likely this exact catch was, for the "about 1 cast in N" line: its
    // share of everything that would have taken this setup. Worked out from
    // the requirements alone - size and feel are per-fish, not per-species.
    let hookableWeight = 0;
    for (const item of pool.weighted) {
        if (item.catchable.type !== "fish"
            || findFailedRequirement(item.catchable, pool.conditions, BITE_REQUIREMENTS) === null) {
            hookableWeight += item.finalWeight;
        }
    }

    const passers = [];

    for (const arriveAtMs of arrivals) {
        const catchable = pickWeightedEntry(pool.weighted, pool.totalWeight);
        const rollModifiers = computeSizeRollModifiers(store, gameState, catchable);
        const sizeResult = rollSize(catchable, catchConfig, rollModifiers);
        const refusal = findBiteRefusal(store, gear, pool.conditions, catchable, sizeResult.sizeInPounds);

        passers.push({
            catchable: catchable,
            sizeInPounds: sizeResult.sizeInPounds,
            refusal: refusal,
            hint: refusal === null ? null : buildRefusalHint(refusal, sizeResult.sizeInPounds, gear),
            arriveAtMs: arriveAtMs
        });

        if (refusal !== null) {
            continue;
        }

        let weightOfThis = 0;
        for (const item of pool.weighted) {
            if (item.catchable === catchable) {
                weightOfThis = item.finalWeight;
            }
        }

        return {
            conditions: pool.conditions,
            passers: passers,
            hooked: {
                catchable: catchable,
                sizeInPounds: sizeResult.sizeInPounds,
                isTrophy: sizeResult.isTrophy,
                isWorldRecord: sizeResult.isWorldRecord,
                sizeBandId: sizeResult.bandId,
                fractionOfRange: sizeResult.fractionOfRange,
                aggression: rollAggression(store, catchable, sizeResult.fractionOfRange),
                conditions: pool.conditions,
                wasFallback: false,
                poolSize: pool.weighted.length,
                chanceOfThisCatch: hookableWeight > 0 ? (1 - (junkPool.length > 0 ? junkChance : 0)) * weightOfThis / hookableWeight : 0,
                isPerfectSetupMatch: perfectSetupFullyMatches(catchable, pool.perfectSetupContext)
            },
            biteAtMs: arriveAtMs,
            endsAtMs: arriveAtMs
        };
    }

    // Every one of them swam off.
    return {
        conditions: pool.conditions,
        passers: passers,
        hooked: null,
        biteAtMs: null,
        endsAtMs: arrivals[arrivals.length - 1] + biteConfig.leaveAfterMs
    };
}
