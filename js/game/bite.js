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
//      knows well. Then the setup and the weather decide who bothers to come
//      over (section 1b below): a fish that dislikes the hook rarely does,
//      storms hide small fish and bring out predators, and a rare fish fished
//      its perfect way takes a set share of the water. (Angel, 2026-10-04.)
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
// When the setup is wrong for most of what lives here, sometimes nothing
// bites at all - and the hints say why.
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
        item.spawnBoost = computeSpawnBoost(store, gameState, item.catchable);
        item.finalWeight = item.finalWeight * (1 + item.spawnBoost)
            * computeInterestMultiplier(store, item.catchable, conditions)
            * computeWeatherMoodMultiplier(store, item.catchable, conditions.weather);
    }
    applyTargeting(store, weighted, conditions, perfectSetupContext);

    return {
        conditions: conditions,
        weighted: weighted,
        totalWeight: sumWeights(weighted),
        perfectSetupContext: perfectSetupContext
    };
}

// ---------------------------------------------------------------------------
// 1b. Who bothers to come over (Angel, 2026-10-04)
//
// The right setup should let a player TARGET a fish: rare fish stay rare,
// but much less so for someone fishing exactly the way that fish likes.
// Three things decide who swims over, on top of the weights above:
//
//   - Interest. A fish that wants something else on the hook, or is not
//     feeding at this hour or in this weather, rarely comes over at all, so
//     it doesn't spend one of the cast's few chances on a refusal.
//   - The weather's mood. Storms send small fish into hiding and bring the
//     big predators out.
//   - Targeting. A rare fish whose perfect_setup is matched takes a set share
//     of everything that comes by - about 1 cast in targeting.one_in_by_rarity.
// ---------------------------------------------------------------------------

/**
 * Reads the targeting block out of game_config, with sane fallbacks. A
 * missing block switches targeting off: every multiplier is 1.
 */
function getTargetingConfig(store) {
    const config = (store.gameConfig || {}).targeting || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    return {
        dislikeHook: Math.max(0, numberOr("dislike_hook", 1)),
        wrongTime: Math.max(0, numberOr("wrong_time", 1)),
        oneInByRarity: config.one_in_by_rarity || {},
        partialPower: Math.max(0, numberOr("partial_power", 2)),
        maxTotalShare: Math.max(0, Math.min(0.95, numberOr("max_total_share", 0.8)))
    };
}

/**
 * How likely a fish is to bother coming over, given what it thinks of this
 * setup: targeting.dislike_hook when it wants something else on the hook or
 * a different rig, targeting.wrong_time when it isn't feeding at this hour
 * or in this weather, 1 otherwise. A fish that would spook at the line still
 * comes over - seeing it swirl and turn away is how the player learns.
 * Junk and special items are always 1.
 */
function computeInterestMultiplier(store, catchable, conditions) {
    if (!catchable || catchable.type !== "fish") {
        return 1;
    }
    const config = getTargetingConfig(store);
    const failed = findFailedRequirement(catchable, conditions, BITE_REQUIREMENTS);

    if (failed === "bait_tags" || failed === "rig_tags") {
        return config.dislikeHook;
    }
    if (failed === "time" || failed === "weather") {
        return config.wrongTime;
    }
    return 1;
}

/**
 * The mood a weather state puts the water in - weather_moods.by_weather in
 * game_config - or null when it has none (clear, cloudy, fog).
 */
function getWeatherMood(store, weather) {
    const config = (store.gameConfig || {}).weather_moods || {};
    const mood = (config.by_weather || {})[weather];
    if (!mood || typeof mood !== "object") {
        return null;
    }

    function numberOr(value, fallback) {
        return typeof value === "number" && value >= 0 ? value : fallback;
    }

    return {
        smallFish: numberOr(mood.small_fish, 1),
        predators: numberOr(mood.predators, 1),
        predatorAggressionBonus: numberOr(mood.predator_aggression_bonus, 0),
        note: typeof mood.note === "string" ? mood.note : null
    };
}

/**
 * True for a fish that never gets big - the biggest of its kind is
 * weather_moods.small_fish_max_lb or less.
 */
function isSmallFish(store, catchable) {
    const config = (store.gameConfig || {}).weather_moods || {};
    const limit = typeof config.small_fish_max_lb === "number" ? config.small_fish_max_lb : 0;
    return Boolean(catchable && catchable.type === "fish" && catchable.size_lb
        && typeof catchable.size_lb.max === "number" && catchable.size_lb.max <= limit);
}

/**
 * True for a fish that hunts: its own "predator" field when it has one,
 * otherwise whether its family is in weather_moods.predator_families.
 */
function isPredatorFish(store, catchable) {
    if (!catchable || catchable.type !== "fish") {
        return false;
    }
    if (typeof catchable.predator === "boolean") {
        return catchable.predator;
    }
    const families = ((store.gameConfig || {}).weather_moods || {}).predator_families;
    return Array.isArray(families) && families.includes(catchable.family);
}

/**
 * How much more (or less) often this fish comes by in this weather. A small
 * fish hides even if it is a predator; a bigger predator comes out hunting.
 */
function computeWeatherMoodMultiplier(store, catchable, weather) {
    const mood = getWeatherMood(store, weather);
    if (!mood || !catchable || catchable.type !== "fish") {
        return 1;
    }
    if (isSmallFish(store, catchable)) {
        return mood.smallFish;
    }
    if (isPredatorFish(store, catchable)) {
        return mood.predators;
    }
    return 1;
}

/**
 * How much fiercer this fish is in this weather - a predator out hunting in
 * a storm fights harder. Zero for anything else.
 */
function computeWeatherAggressionBonus(store, catchable, weather) {
    const mood = getWeatherMood(store, weather);
    if (!mood || isSmallFish(store, catchable) || !isPredatorFish(store, catchable)) {
        return 0;
    }
    return mood.predatorAggressionBonus;
}

/**
 * The share of the water a fish aims for with this setup, 0 to 1, before
 * the weather and the cap: 1 / targeting.one_in_by_rarity for its rarity,
 * scaled down by (fields matched / fields named) ^ partial_power for a setup
 * that only partly matches its perfect_setup. Zero when its rarity is not
 * targetable, it has no perfect_setup, nothing matches, or it would refuse
 * this setup anyway (wrong hook, rig, hour or weather) - targeting a fish
 * means fishing the way it bites.
 */
function computeTargetShare(store, catchable, conditions, perfectSetupContext) {
    if (!catchable || catchable.type !== "fish" || !catchable.perfect_setup) {
        return 0;
    }
    const config = getTargetingConfig(store);
    const oneIn = config.oneInByRarity[catchable.rarity];
    if (typeof oneIn !== "number" || oneIn < 1) {
        return 0;
    }
    const matched = perfectSetupMatchFraction(catchable, perfectSetupContext);
    if (matched <= 0) {
        return 0;
    }
    const failed = findFailedRequirement(catchable, conditions, BITE_REQUIREMENTS);
    if (failed !== null && failed !== "max_line_visibility") {
        return 0;
    }
    return Math.pow(matched, config.partialPower) / oneIn;
}

/**
 * Raises every targeted fish in the pool to its share of the water (see
 * computeTargetShare), working the shares out against everything else that
 * could come by. A fish already more likely than that keeps its own weight -
 * targeting only ever helps. When several targeted fish together would take
 * more than targeting.max_total_share, they are scaled back evenly.
 *
 * Changes the pool's finalWeight values in place. Each item can carry
 * spawnBoost (familiarity or a mounted trophy), which lifts its share the
 * same way it lifts its weight.
 */
function applyTargeting(store, weighted, conditions, perfectSetupContext) {
    const config = getTargetingConfig(store);
    const targets = [];
    let otherWeight = 0;

    for (const item of weighted) {
        if (item.catchable.type !== "fish") {
            continue;
        }
        const share = computeTargetShare(store, item.catchable, conditions, perfectSetupContext)
            * (1 + (item.spawnBoost || 0))
            * computeWeatherMoodMultiplier(store, item.catchable, conditions.weather);
        if (share > 0) {
            targets.push({ item: item, share: share });
        } else {
            otherWeight += item.finalWeight;
        }
    }

    if (targets.length === 0 || otherWeight <= 0) {
        return;
    }

    let totalShare = 0;
    for (const target of targets) {
        totalShare += target.share;
    }
    const scale = totalShare > config.maxTotalShare ? config.maxTotalShare / totalShare : 1;
    totalShare = totalShare * scale;

    // Solving share = weight / (weight + everything else) for each one, with
    // all the targeted fish together taking totalShare of the water.
    const weightPerShare = otherWeight / (1 - totalShare);
    for (const target of targets) {
        target.item.finalWeight = Math.max(target.item.finalWeight, target.share * scale * weightPerShare);
    }
}

// ---------------------------------------------------------------------------
// 2. The fish itself
// ---------------------------------------------------------------------------

/**
 * How aggressive this one fish is, 0 to 1 - rolled once, the moment it
 * appears. Rarer species start higher (each difficulty tier's own
 * `aggression`), a fish near the top of its size range is fiercer still, and
 * a little luck either way means no two are quite the same, and a predator
 * hunting in a storm (weather, optional) is fiercer again. Junk and special
 * items have none at all. It decides how often a hooked fish runs, jumps and
 * dives later in the fight.
 */
function rollAggression(store, catchable, fractionOfRange, weather) {
    if (catchable.type !== "fish") {
        return 0;
    }

    const biteConfig = getBiteConfig(store);
    const tier = getFightSettings(store, catchable);
    const base = typeof tier.aggression === "number" ? tier.aggression : 0.3;
    const sizePart = Math.max(0, Math.min(1, fractionOfRange || 0)) * biteConfig.aggressionSizeBonus;
    const luck = randomBetween(-biteConfig.aggressionLuck, biteConfig.aggressionLuck);
    // A predator out hunting in a storm is fiercer (weather_moods).
    const weatherPart = computeWeatherAggressionBonus(store, catchable, weather);

    return Math.max(0, Math.min(1, base + sizePart + luck + weatherPart));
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
                aggression: rollAggression(store, catchable, sizeResult.fractionOfRange, pool.conditions.weather),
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
