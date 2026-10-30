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
const SPAWN_REQUIREMENTS = ["locations", "depth"];

/**
 * Never zero (Angel, 2026-10-17). These requirements describe when and how
 * a fish likes to feed, not whether it exists. Outside them it is much
 * rarer, but it can still turn up and bite: wrong food on the hook, the
 * wrong rig, the wrong hour, weather or season. See getNeverZeroConfig.
 */
const FOOD_REQUIREMENTS = ["bait_tags", "rig_tags"];

/**
 * The line a lucky catch gets - a fish caught outside its usual time,
 * weather or season. It never says what is usual.
 */
const LUCKY_CATCH_TEXT = "Lucky! This one isn't usually out right now.";
const CONDITION_REQUIREMENTS = ["time", "weather", "seasons"];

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

/**
 * A little extra time before the bite, now and then (Angel, 2026-10-11:
 * bites were coming too steadily, which made the wait feel formulaic). With
 * bite.linger.chance a fish that is going to bite lingers by the bait for
 * a random extra_min_ms to extra_max_ms first, so some bites come quick and
 * some keep you waiting a while longer. Pure luck on purpose, not a marble
 * bag - timings are never bagged. 0 when switched off or not set.
 */
function rollBiteLingerMs(store) {
    const linger = (store.gameConfig.bite || {}).linger || {};
    const chance = typeof linger.chance === "number" ? linger.chance : 0;
    if (chance <= 0 || randomFraction() >= chance) {
        return 0;
    }
    const minimum = typeof linger.extra_min_ms === "number" ? linger.extra_min_ms : 0;
    const maximum = typeof linger.extra_max_ms === "number" ? linger.extra_max_ms : minimum;
    return Math.max(0, randomBetween(minimum, Math.max(minimum, maximum)));
}

/**
 * The chance a cast at this place is simply quiet - nothing comes by at all
 * (bite.quiet_cast_chance_by_tier, by the place's tier). Keeps a day's
 * takings near what they were before setups could target fish, without
 * touching prices (Angel, 2026-10-04). 0 when not set.
 */
function getQuietCastChance(store, locationId) {
    const byTier = (store.gameConfig.bite || {}).quiet_cast_chance_by_tier || {};
    const location = store.byId ? store.byId[locationId] : null;
    const chance = location ? byTier[location.tier] : undefined;
    return typeof chance === "number" ? Math.max(0, Math.min(0.9, chance)) : 0;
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
 * Every requirement in the list that this catchable does not meet, in the
 * list's order. Like findFailedRequirement, a requirement it does not name,
 * or one the game has no check for, never fails.
 */
function findAllFailedRequirements(catchable, conditions, requirementNames) {
    const requires = requirementsAt(catchable, conditions.location);
    if (!requires || typeof requires !== "object") {
        return [];
    }
    return requirementNames.filter(requirementName => {
        const checkFunction = REQUIREMENT_CHECKS[requirementName];
        return requires[requirementName] !== undefined && checkFunction
            && !checkFunction(requires[requirementName], conditions);
    });
}

/**
 * Reads targeting.never_zero out of game_config. wrong_food is how often a
 * fish takes food it does not want (or bait on a rig it does not like),
 * compared to food it does; off_condition is the same for each wrong time,
 * weather or season. Each is the whole effect: part of it is the fish
 * coming by less often (targeting.dislike_hook, targeting.wrong_time), the
 * rest is it biting less often once it is there. A missing block keeps the
 * old hard rules (0: never).
 */
function getNeverZeroConfig(store) {
    const config = ((store.gameConfig || {}).targeting || {}).never_zero || {};
    function fraction(value) {
        return typeof value === "number" ? Math.max(0, Math.min(1, value)) : 0;
    }
    return {
        wrongFood: fraction(config.wrong_food),
        offCondition: fraction(config.off_condition)
    };
}

/**
 * The chance a fish that has come over still bites, going by its
 * requirements alone: 1 when everything suits it, smaller for each food or
 * condition that is wrong (never zero while targeting.never_zero is set).
 * The fish coming by less often already took care of part of the effect
 * (computeInterestMultiplier), so this is only the rest of it. A wrong
 * season has no bite part: it only makes the fish scarcer. Line visibility
 * is not counted here - a fish that can see the line is handled as before.
 */
function computeBiteLeniency(store, catchable, conditions) {
    if (!catchable || catchable.type !== "fish") {
        return 1;
    }
    const neverZero = getNeverZeroConfig(store);
    const targeting = getTargetingConfig(store);
    let chance = 1;
    if (findAllFailedRequirements(catchable, conditions, FOOD_REQUIREMENTS).length > 0) {
        chance *= targeting.dislikeHook > 0 ? Math.min(1, neverZero.wrongFood / targeting.dislikeHook) : 0;
    }
    for (const failed of findAllFailedRequirements(catchable, conditions, ["time", "weather"])) {
        chance *= targeting.wrongTime > 0 ? Math.min(1, neverZero.offCondition / targeting.wrongTime) : 0;
    }
    return chance;
}

/**
 * How many of a fish's time, weather and season it is outside right now,
 * and so how much rarer it is (targeting.never_zero.off_condition for each).
 */
function computeOffConditionFactor(store, catchable, conditions) {
    const wrong = findAllFailedRequirements(catchable, conditions, CONDITION_REQUIREMENTS).length;
    return wrong === 0 ? 1 : Math.pow(getNeverZeroConfig(store).offCondition, wrong);
}

/**
 * True when a fish was caught outside its usual time, weather or season -
 * a lucky catch the catch card calls out (without saying what is usual).
 */
function isOffConditionCatch(catchable, conditions) {
    return Boolean(catchable && catchable.type === "fish"
        && findAllFailedRequirements(catchable, conditions, CONDITION_REQUIREMENTS).length > 0);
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
            * computeWeatherMoodMultiplier(store, item.catchable, conditions.weather)
            * computeMatchingSlotsMultiplier(store, item.catchable, gear, conditions.location);
    }
    applyTargeting(store, weighted, conditions, perfectSetupContext, gear);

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
 * Matching slots stack (Angel, 2026-10-09). Counts how many of the bait,
 * lure and rig carry something this fish wants - a tag from its bait_tags,
 * or for the rig a tag from its rig_tags too - and gives it
 * matching_slots.bonus_per_extra_slot for every match after the first. Bait
 * alone works; the right bait on the right rig, or with a lure that suits
 * the fish too, pulls it in harder. A fish that wants nothing in particular,
 * and anything that isn't a fish, gets 1.
 */
function computeMatchingSlotsMultiplier(store, catchable, gear, locationId) {
    const config = (store.gameConfig || {}).matching_slots || {};
    const bonus = typeof config.bonus_per_extra_slot === "number" ? config.bonus_per_extra_slot : 1;
    if (bonus === 1 || !catchable || catchable.type !== "fish" || !gear) {
        return 1;
    }

    const requires = requirementsAt(catchable, locationId) || {};
    const baitTags = Array.isArray(requires.bait_tags) ? requires.bait_tags : [];
    const rigTags = Array.isArray(requires.rig_tags) ? requires.rig_tags : [];
    if (baitTags.length === 0 && rigTags.length === 0) {
        return 1;
    }

    function carriesAny(item, wanted) {
        return !!item && Array.isArray(item.tags) && item.tags.some(tag => wanted.includes(tag));
    }

    let matches = 0;
    if (carriesAny(gear.bait, baitTags)) { matches += 1; }
    if (carriesAny(gear.lure, baitTags)) { matches += 1; }
    if (carriesAny(gear.rig, baitTags) || carriesAny(gear.rig, rigTags)) { matches += 1; }

    return Math.pow(bonus, Math.max(0, matches - 1));
}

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
        fullMatchOneInByRarity: config.full_match_one_in_by_rarity || {},
        noCeilingRarities: Array.isArray(config.no_ceiling_rarities) ? config.no_ceiling_rarities : [],
        ladderPower: Math.max(0, numberOr("ladder_power", 1.5)),
        pieceWeights: config.piece_weights || {},
        maxTotalShare: Math.max(0, Math.min(0.95, numberOr("max_total_share", 0.8))),
        minTakeChance: Math.max(0, Math.min(1, numberOr("min_take_chance", 0.25)))
    };
}

/**
 * How likely a fish is to bother coming over, given what it thinks of this
 * setup: targeting.dislike_hook when it wants something else on the hook or
 * a different rig, targeting.wrong_time for each of the hour and the weather
 * it isn't feeding in, targeting.never_zero.off_condition out of season,
 * all multiplied together, 1 when everything suits it. A fish that would spook at the line still
 * comes over - seeing it swirl and turn away is how the player learns.
 * Junk and special items are always 1.
 */
function computeInterestMultiplier(store, catchable, conditions) {
    if (!catchable || catchable.type !== "fish") {
        return 1;
    }
    const config = getTargetingConfig(store);
    let multiplier = 1;
    if (findAllFailedRequirements(catchable, conditions, FOOD_REQUIREMENTS).length > 0) {
        multiplier *= config.dislikeHook;
    }
    for (const failed of findAllFailedRequirements(catchable, conditions, ["time", "weather"])) {
        multiplier *= config.wrongTime;
    }
    // Out of season it is simply scarce: the whole never_zero effect is
    // fewer of them about, there is no bite part (Angel, 2026-10-17).
    if (findAllFailedRequirements(catchable, conditions, ["seasons"]).length > 0) {
        multiplier *= getNeverZeroConfig(store).offCondition;
    }
    return multiplier;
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
 * The favourite pieces a perfect_setup can name that count towards the
 * chance ladder, and how much each one is worth (targeting.piece_weights).
 * Depth is not a piece: it is a gate - away from its favourite depth a fish
 * gets no lift at all. Rod and line never count.
 */
function listLadderPieces(store, perfectSetup) {
    const weights = getTargetingConfig(store).pieceWeights;
    return listPerfectSetupFields(perfectSetup)
        .filter(fieldName => typeof weights[fieldName] === "number" && weights[fieldName] > 0)
        .map(fieldName => ({ fieldName: fieldName, weight: weights[fieldName] }));
}

/**
 * How much of a fish's chance ladder this setup has climbed, 0 to 1: the
 * weight of its favourite pieces that match over the weight of all it
 * names (Angel, 2026-10-17: every right choice adds to the chance, and a
 * fish can favour any mix of bait, lure, rig, time or weather). 0 away from
 * its favourite depth; 1 for a fish whose only favourite is its depth, when
 * that matches.
 */
function computeLadderFraction(store, catchable, perfectSetupContext) {
    const perfectSetup = catchable ? catchable.perfect_setup : null;
    if (!perfectSetup || !perfectSetupContext) {
        return 0;
    }
    if (perfectSetup.depth !== undefined
        && !perfectSetupFieldMatches("depth", perfectSetup.depth, perfectSetupContext)) {
        return 0;
    }
    const pieces = listLadderPieces(store, perfectSetup);
    if (pieces.length === 0) {
        return perfectSetup.depth !== undefined ? 1 : 0;
    }
    let matched = 0;
    let total = 0;
    for (const piece of pieces) {
        total += piece.weight;
        if (perfectSetupFieldMatches(piece.fieldName, perfectSetup[piece.fieldName], perfectSetupContext)) {
            matched += piece.weight;
        }
    }
    return total > 0 ? matched / total : 0;
}

/**
 * The share of the casts a fish aims for with this setup, 0 to 1, before
 * the weather and the cap: 1 / targeting.one_in_by_rarity with every
 * favourite matched (full_match_one_in_by_rarity when its conditions are
 * right too - see findTargetOneIn), scaled by (ladder fraction) ^ targeting.ladder_power
 * for a setup that climbs only part of the way, and by
 * targeting.never_zero.off_condition for each of its time, weather and
 * season that is wrong. Zero when its rarity is not targetable, it has no
 * perfect_setup, nothing on its ladder matches, or it wants other food or
 * another rig - a lift is for fishing the way it bites.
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
    if (findAllFailedRequirements(catchable, conditions, FOOD_REQUIREMENTS).length > 0) {
        return 0;
    }
    const climbed = computeLadderFraction(store, catchable, perfectSetupContext);
    if (climbed <= 0) {
        return 0;
    }
    return Math.pow(climbed, config.ladderPower)
        / findTargetOneIn(store, catchable, conditions, perfectSetupContext)
        * computeOffConditionFactor(store, catchable, conditions);
}

/**
 * The "1 in N" a fish is aimed at with this setup right now: its rarity's
 * targeting.full_match_one_in_by_rarity when every favourite on its ladder
 * matches and its time, weather and season are all right - the player who
 * has worked out exactly how it bites and gone after it (Angel,
 * 2026-10-30) - and targeting.one_in_by_rarity the rest of the time, so
 * fishing that isn't aimed at it keeps the odds it always had. A rarity
 * missing from full_match_one_in_by_rarity uses one_in_by_rarity for both.
 */
function findTargetOneIn(store, catchable, conditions, perfectSetupContext) {
    const config = getTargetingConfig(store);
    const oneIn = config.oneInByRarity[catchable.rarity];
    const fullMatchOneIn = config.fullMatchOneInByRarity[catchable.rarity];
    if (typeof fullMatchOneIn !== "number" || fullMatchOneIn < 1) {
        return oneIn;
    }
    const lockedIn = computeLadderFraction(store, catchable, perfectSetupContext) >= 1
        && computeOffConditionFactor(store, catchable, conditions) === 1;
    return lockedIn ? fullMatchOneIn : oneIn;
}

/**
 * The chance a cast at this place gets as far as the fish, 0 to 1: the
 * Sunken Chest, treasure and junk are each rolled first, one after another,
 * and then the water may be quiet. Treasure and junk only count when some
 * could be down there with this setup (weighted is the spawn pool). Each roll
 * only happens when every one before it missed, so they multiply.
 */
function chanceOfReachingTheFish(store, weighted, locationId) {
    const sunkenChest = getSunkenChest(store);
    const hasTreasure = weighted.some(item => item.catchable.type === "special");
    const hasJunk = weighted.some(item => item.catchable.type === "junk");
    return (1 - (sunkenChest ? sunkenChest.chance : 0))
        * (1 - (hasTreasure ? getTreasureChance(store) : 0))
        * (1 - (hasJunk ? getJunkChance(store, { location: locationId }) : 0))
        * (1 - getQuietCastChance(store, locationId));
}

/**
 * Sets how often each rare-or-better fish is the one that bites, as a
 * share of casts, worked out against everything else that could come by:
 *
 *   - a floor: a fish fished its perfect way (or partly) rises to its share
 *     from computeTargetShare;
 *   - a ceiling: no fish of a targetable rarity ever takes more than
 *     1 / targeting.one_in_by_rarity of the water (full_match_one_in_by_rarity
 *     when it is fished exactly its way, see findTargetOneIn), however few
 *     other fish like this setup. Rarity still means rare, even in a narrow pool.
 *
 * A fish already between the two keeps its own weight. When the fish set
 * this way would together take more than targeting.max_total_share, the
 * ones only partly matched are scaled back first.
 *
 * Changes the pool's finalWeight values in place. Each item can carry
 * spawnBoost (familiarity or a mounted trophy), which lifts its floor and
 * its ceiling the same way it lifts its weight, and the weather's mood
 * does the same.
 */
function applyTargeting(store, weighted, conditions, perfectSetupContext, gear) {
    const config = getTargetingConfig(store);
    const fishPerCast = getBiteConfig(store).fishPerCast;

    // Who would actually take this setup, and who only comes over to turn
    // its nose up. Shares are of the CASTS, so both matter: refusers waste
    // passes, and a rare fish that is the only taker here still has to be
    // the one that swims by. A fish that takes it only some of the time -
    // too small for the rod to feel, or the bait the wrong size for it -
    // counts as that much of a taker.
    // Junk and treasure are each rolled on their own, before any fish comes
    // by, so they are never weighed against the fish here.
    let takerWeight = 0;
    let refuserWeight = 0;
    const takers = [];
    for (const item of weighted) {
        if (item.catchable.type !== "fish") {
            continue;
        }
        // A fish that would rather have something else still takes it now
        // and then (never zero, Angel 2026-10-17), so it counts as that much
        // of a taker.
        const takeChance = estimateTakeChance(store, gear, conditions, item.catchable)
            * computeBiteLeniency(store, item.catchable, conditions);
        if (takeChance > 0) {
            takers.push({ item: item, takeChance: takeChance });
        }
        takerWeight += item.finalWeight * takeChance;
        refuserWeight += item.finalWeight * (1 - takeChance);
    }
    if (takerWeight <= 0) {
        return;
    }

    // The Sunken Chest, treasure and junk each take a few casts before any
    // fish comes by, and a quiet cast brings nothing at all, so the fish's own
    // share of the rest is lifted to make up for them: each one only happens
    // when every roll before it missed (see rollEncounterSpawn below).
    const castsLeftForFish = Math.max(0.05, chanceOfReachingTheFish(store, weighted, conditions.location));

    // The chance a cast ends with something biting, and so how often one
    // taker of a given weight is the fish that bites.
    function castRate(weight, takersTotal, refusers) {
        const refusing = refusers === undefined ? refuserWeight : refusers;
        const takingTotal = takersTotal;
        const allTotal = takingTotal + refusing;
        return allTotal > 0 && takingTotal > 0
            ? (weight / takingTotal) * (1 - Math.pow(refusing / allTotal, fishPerCast)) : 0;
    }

    const fixed = [];
    let otherWeight = 0;
    let fixedRefuserWeight = 0;
    for (const { item, takeChance } of takers) {
        const takingWeight = item.finalWeight * takeChance;
        if (typeof config.oneInByRarity[item.catchable.rarity] !== "number"
            || config.oneInByRarity[item.catchable.rarity] < 1) {
            otherWeight += takingWeight;
            continue;
        }
        const oneIn = findTargetOneIn(store, item.catchable, conditions, perfectSetupContext);
        const lift = (1 + (item.spawnBoost || 0))
            * computeWeatherMoodMultiplier(store, item.catchable, conditions.weather);
        // A rarity in no_ceiling_rarities is only ever lifted to its target,
        // never held down to it (uncommon fish, Angel 2026-10-09).
        const ceiling = config.noCeilingRarities.includes(item.catchable.rarity)
            ? 1 : Math.min(1, lift / oneIn / castsLeftForFish
                * computeOffConditionFactor(store, item.catchable, conditions));
        const natural = castRate(takingWeight, takerWeight);
        // A fish this setup mostly can't hook (the bait far too small for
        // it, say) isn't brought over to only turn it down: no lift for it.
        const floor = takeChance < config.minTakeChance ? Math.min(natural, ceiling) : Math.min(ceiling,
            computeTargetShare(store, item.catchable, conditions, perfectSetupContext) * lift / castsLeftForFish);

        if (natural < floor || natural > ceiling) {
            fixed.push({ item: item, takeChance: takeChance, rate: natural < floor ? floor : ceiling,
                isFullMatch: perfectSetupFullyMatches(item.catchable, perfectSetupContext) });
            fixedRefuserWeight += item.finalWeight * (1 - takeChance);
        } else {
            otherWeight += takingWeight;
        }
    }

    if (fixed.length === 0) {
        return;
    }

    // Over the cap, the fish this setup only partly suits give way first:
    // the one it is perfect for keeps its share whenever it can.
    let fullRate = 0;
    let partRate = 0;
    for (const entry of fixed) {
        if (entry.isFullMatch) {
            fullRate += entry.rate;
        } else {
            partRate += entry.rate;
        }
    }
    // The cap is a share of the casts, like the targets themselves.
    const cap = Math.min(0.95, config.maxTotalShare / castsLeftForFish);
    const fullScale = fullRate > cap ? cap / fullRate : 1;
    const roomForParts = Math.max(0, cap - fullRate * fullScale);
    const partScale = partRate > roomForParts ? (partRate > 0 ? roomForParts / partRate : 0) : 1;
    let totalRate = 0;
    for (const entry of fixed) {
        entry.rate = entry.rate * (entry.isFullMatch ? fullScale : partScale);
        totalRate += entry.rate;
    }
    if (totalRate <= 0) {
        return;
    }

    // Find the combined taking weight of the fixed fish that makes them,
    // together, bite on totalRate of casts - more weight always means more
    // of the bites, so halving the gap homes in on it - then share it out.
    // The fish as a whole keep the weight they had: whatever the fixed fish
    // gain, the rest give up in proportion. A fixed fish that only sometimes takes it brings its
    // refusing part along with it, so that grows with its weight too.
    const fishWeightBefore = takerWeight + refuserWeight;
    const otherRefusers = refuserWeight - fixedRefuserWeight;
    const restWeight = otherWeight + otherRefusers;
    let refusingPerTaking = 0;
    for (const entry of fixed) {
        refusingPerTaking += entry.rate / totalRate * (1 - entry.takeChance) / entry.takeChance;
    }
    const mostFixedWeight = fishWeightBefore / (1 + refusingPerTaking);
    function restScale(fixedWeight) {
        return restWeight > 0 ? Math.max(0, fishWeightBefore - fixedWeight * (1 + refusingPerTaking)) / restWeight : 0;
    }
    function rateOfFixed(fixedWeight) {
        const scale = restScale(fixedWeight);
        return castRate(fixedWeight, fixedWeight + otherWeight * scale,
            otherRefusers * scale + fixedWeight * refusingPerTaking);
    }
    let low = 0;
    let high = mostFixedWeight;
    for (let step = 0; step < 60; step++) {
        const middle = (low + high) / 2;
        if (rateOfFixed(middle) < totalRate) {
            low = middle;
        } else {
            high = middle;
        }
    }
    const fixedWeight = (low + high) / 2;
    const scale = restScale(fixedWeight);
    for (const item of weighted) {
        if (item.catchable.type === "fish") {
            item.finalWeight = item.finalWeight * scale;
        }
    }
    for (const entry of fixed) {
        entry.item.finalWeight = fixedWeight * entry.rate / totalRate / entry.takeChance;
    }
}

/**
 * Roughly how often a fish of this species that takes this setup actually
 * bites, 0 to 1: a typical one of its kind has to be big enough for the rod
 * to feel, and the bait or lure a sensible size for it
 * (computePresentationBiteChance). Without gear, always 1.
 */
function estimateTakeChance(store, gear, conditions, catchable) {
    if (!gear || !catchable.size_lb || typeof catchable.size_lb.min !== "number") {
        return 1;
    }
    // A few sizes across its range, each as likely as its size band
    // (catch.size_bands), since a bigger one may be felt or suit the bait.
    const range = catchable.size_lb.max - catchable.size_lb.min;
    const sizeBands = (store.gameConfig.catch || {}).size_bands;
    const pointsPerBand = 5;
    const samples = [];
    (Array.isArray(sizeBands) && sizeBands.length > 0 ? sizeBands : [{ max_fraction: 1, odds_weight: 1 }])
        .forEach((band, index, bands) => {
            const bandFloor = index === 0 ? 0 : bands[index - 1].max_fraction;
            const bandWeight = typeof band.odds_weight === "number" ? band.odds_weight : 0;
            for (let point = 0; point < pointsPerBand; point++) {
                samples.push({
                    fraction: bandFloor + (band.max_fraction - bandFloor) * (point + 0.5) / pointsPerBand,
                    weight: bandWeight / pointsPerBand
                });
            }
        });
    let chance = 0;
    let totalWeight = 0;
    for (const sample of samples) {
        const sizeInPounds = catchable.size_lb.min + range * sample.fraction;
        const felt = typeof conditions.min_fish_lb !== "number" || sizeInPounds >= conditions.min_fish_lb;
        chance += sample.weight * (felt ? computePresentationBiteChance(store, gear, sizeInPounds).chance : 0);
        totalWeight += sample.weight;
    }
    return totalWeight > 0 ? chance / totalWeight : 1;
}

/**
 * Would this fish take this setup, going by its requirements alone? Size
 * and feel are per fish, so they are left out; a line it can see still
 * counts, since that fish swirls at the bait before it spooks.
 */
function wouldTakeThisSetup(catchable, conditions) {
    const failed = findFailedRequirement(catchable, conditions, BITE_REQUIREMENTS);
    return failed === null || failed === "max_line_visibility";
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

    // Wrong food, wrong rig, wrong hour or weather: it usually turns away,
    // but never always (targeting.never_zero, Angel 2026-10-17). The first
    // thing it didn't like is what its hint talks about.
    const failed = findAllFailedRequirements(catchable, conditions, BITE_REQUIREMENTS)
        .filter(name => name !== "max_line_visibility");
    if (failed.length > 0
        && !chanceSucceedsFromBag("off_condition_bite", computeBiteLeniency(store, catchable, conditions))) {
        return failed[0];
    }
    if (findFailedRequirement(catchable, conditions, ["max_line_visibility"]) !== null) {
        return "max_line_visibility";
    }

    if (typeof sizeInPounds === "number" && typeof conditions.min_fish_lb === "number"
        && sizeInPounds < conditions.min_fish_lb) {
        return "unfelt";
    }

    const presentation = computePresentationBiteChance(store, gear, sizeInPounds);
    if (presentation.direction !== null && !chanceSucceedsFromBag("bait_size_refusal", presentation.chance)) {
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
 *     biteAtMs     - when it bit, or null. The biter arrives at its
 *                    arriveAtMs and may linger a while before it bites
 *                    (bite.linger, see rollBiteLingerMs)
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

    // Whatever bites may hang about a little first (bite.linger). The fish
    // still arrives on time - it just takes longer to make up its mind.
    const lingerMs = rollBiteLingerMs(store);

    // The Sunken Chest comes first: its own steady chance, every cast, at
    // every venue, whatever the setup (Angel, 2026-10-04; see getSunkenChest
    // in catch-engine.js). It bites at the first arrival, like junk does.
    const sunkenChest = getSunkenChest(store);
    if (sunkenChest && chanceSucceedsFromBag("sunken_chest", sunkenChest.chance)) {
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
            biteAtMs: arrivals[0] + lingerMs,
            endsAtMs: arrivals[0] + lingerMs
        };
    }

    // Treasure (special.json: a wallet, a lost tackle box, a strongbox...) is
    // rolled on its own too, once per cast, at the same steady chance
    // whatever the setup (Angel, 2026-10-14). It used to share the fish's
    // ruler and never turn a setup down, so a big-game setup most fish
    // refused pulled up treasure as often as 1 cast in 3.
    const treasurePool = pool.weighted.filter(item => item.catchable.type === "special");
    const treasureChance = treasurePool.length > 0 ? getTreasureChance(store) : 0;
    if (treasureChance > 0 && chanceSucceedsFromBag("treasure", treasureChance)) {
        const treasureTotal = sumWeights(treasurePool);
        const treasure = pickWeightedEntry(treasurePool, treasureTotal);
        let treasureWeight = 0;
        for (const item of treasurePool) {
            if (item.catchable === treasure) {
                treasureWeight = item.finalWeight;
            }
        }
        return {
            conditions: pool.conditions,
            passers: [{ catchable: treasure, sizeInPounds: null, refusal: null, hint: null, arriveAtMs: arrivals[0] }],
            hooked: {
                catchable: treasure,
                sizeInPounds: null,
                isTrophy: false,
                isWorldRecord: false,
                sizeBandId: null,
                fractionOfRange: 0,
                aggression: 0,
                conditions: pool.conditions,
                wasFallback: false,
                poolSize: pool.weighted.length,
                chanceOfThisCatch: treasureTotal > 0 ? treasureChance * treasureWeight / treasureTotal : 0,
                isPerfectSetupMatch: false
            },
            biteAtMs: arrivals[0] + lingerMs,
            endsAtMs: arrivals[0] + lingerMs
        };
    }

    // Junk is rolled on its own, once per cast, before any fish comes by -
    // so it turns up at the same rare rate whether the setup is perfect for
    // this water or useless for it (Angel, 2026-09-27; see getJunkChance in
    // catch-engine.js). It is never weighed against the fish, so a setup the
    // fish all refuse brings up nothing, not a string of boots.
    const junkChance = getJunkChance(store, worldState);
    const junkPool = pool.weighted.filter(item => item.catchable.type === "junk");
    const fishPool = pool.weighted.filter(item => item.catchable.type === "fish");

    if (junkPool.length > 0 && chanceSucceedsFromBag("junk", junkChance)) {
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
            biteAtMs: arrivals[0] + lingerMs,
            endsAtMs: arrivals[0] + lingerMs
        };
    }

    pool.weighted = fishPool;
    pool.totalWeight = sumWeights(fishPool);

    // Nothing but junk or treasure could be here, and those rolls missed - or the
    // water is simply quiet this cast (bite.quiet_cast_chance): nothing
    // comes by at all.
    if (fishPool.length === 0
        || chanceSucceedsFromBag("quiet_cast", getQuietCastChance(store, pool.conditions.location))) {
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
        const catchable = pickWeightedEntry(pool.weighted, pool.totalWeight, "fish_pick");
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
                chanceOfThisCatch: hookableWeight > 0 ? (1 - treasureChance) * (1 - (junkPool.length > 0 ? junkChance : 0)) * weightOfThis / hookableWeight : 0,
                isPerfectSetupMatch: perfectSetupFullyMatches(catchable, pool.perfectSetupContext),
                isOffConditionCatch: isOffConditionCatch(catchable, pool.conditions)
            },
            biteAtMs: arriveAtMs + lingerMs,
            endsAtMs: arriveAtMs + lingerMs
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
