// ---------------------------------------------------------------------------
// fight.js
// The rules of the fishing minigame. No screen code lives here.
//
// This file knows nothing about buttons or drawing. It holds the numbers and
// works out what they should be a moment later. The screen (view-minigame.js)
// reads those numbers and draws them, and hands back what the player is doing.
//
// Keeping them apart means the whole minigame can be tested without a browser -
// see tools/self-test.mjs, which plays a fight perfectly and then badly and
// checks that the right thing happens each time.
//
// TWO INDEPENDENT AXES (design spec 6.5). Keep these apart in your head:
//   Skill  - rarity decides the difficulty tier: stamina, band width, aggression
//   Gear   - size decides whether the rod or the line simply fails
// A small legendary is brutal on good tackle. A fat common just needs a
// stronger rod. Merging them would throw away half the design.
// ---------------------------------------------------------------------------

/**
 * Reads the fight tuning block out of game_config, with sane fallbacks so a
 * half-written config never crashes a cast.
 */
function getFightConfig(store) {
    const config = store.gameConfig.fight || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    return {
        castBarSweepMs: numberOr("cast_bar_sweep_ms", 1400),

        // The settling beat before each stage goes live, rolled fresh for
        // every stage somewhere in this range. (Roadmap 4, phase 54.)
        stagePauseMinimumMs: numberOr("stage_pause_min_ms", 350),
        stagePauseMaximumMs: numberOr("stage_pause_max_ms", 550),

        // How much a line costs a cast for being heavy. See
        // computeCastReachBonus below. (Roadmap 4, phase 54.)
        lineCastFreeUpToLb: numberOr("line_cast_free_up_to_lb", 20),
        lineCastPenaltyPer10Lb: numberOr("line_cast_penalty_per_10_lb", 0.01),
        lineCastPenaltyMax: numberOr("line_cast_penalty_max", 0.1),

        waitMinimumMs: numberOr("wait_minimum_ms", 2000),
        waitMaximumMs: numberOr("wait_maximum_ms", 15000),

        perfectHooksetStaminaMultiplier: numberOr("perfect_hookset_stamina_multiplier", 0.85),
        perfectHooksetValueBonus: numberOr("perfect_hookset_value_bonus", 1.15),

        tensionRisePerSecond: numberOr("tension_rise_per_second", 0.9),
        tensionFallPerSecond: numberOr("tension_fall_per_second", 0.7),

        staminaDrainPerSecond: numberOr("stamina_drain_per_second", 3.8),
        wearOutLengthMultiplier: Math.max(0.1, numberOr("wear_out_length_multiplier", 1.25)),

        tensionSpeedReferenceBand: numberOr("tension_speed_reference_band", 0.5),
        tensionSpeedBandExponent: numberOr("tension_speed_band_exponent", 0.6),

        dangerFillPerSecond: numberOr("danger_fill_per_second", 1.0),
        dangerDrainPerSecond: numberOr("danger_drain_per_second", 1.5),

        // The drag the player sets, and what it does to a fight - see
        // computeDragEffects and the fight block's own comment in
        // game_config.json. (Roadmap 4, phase 58.)
        defaultDragFraction: numberOr("default_drag_fraction", 0.5),
        minDragFraction: numberOr("min_drag_fraction", 0.1),
        fallbackMaxDragLb: numberOr("fallback_max_drag_lb", 15),
        dragDrainPower: numberOr("drag_drain_power", 0.5),
        dragDrainMin: numberOr("drag_drain_min", 0.6),
        dragDrainMax: numberOr("drag_drain_max", 1.6),
        dragBandPower: numberOr("drag_band_power", 0.35),
        dragBandMin: numberOr("drag_band_min", 0.7),
        dragBandMax: numberOr("drag_band_max", 1.4),

        // How much of the gear's effect on the Wear it out band counts:
        // narrowing (gear_band_penalty_share) and widening
        // (gear_band_bonus_share). 1 is the full effect. (Angel, 2026-10-11.)
        gearBandPenaltyShare: numberOr("gear_band_penalty_share", 1),
        gearBandBonusShare: numberOr("gear_band_bonus_share", 1),
        runBasePerSecond: numberOr("run_base_per_second", 0.12),
        runRatioPower: numberOr("run_ratio_power", 0.6),
        runRatioMin: numberOr("run_ratio_min", 0.5),
        runRatioMax: numberOr("run_ratio_max", 2.5),
        runSecondsMin: numberOr("run_seconds_min", 0.8),
        runSecondsMax: numberOr("run_seconds_max", 1.6),
        runStaminaRecovery: numberOr("run_stamina_recovery", 0.12),
        runTensionPushPerSecond: numberOr("run_tension_push_per_second", 0.6),
        heavyFishLineMultiple: numberOr("heavy_fish_line_multiple", 2),
        perfectHooksetBandBonus: numberOr("perfect_hookset_band_bonus", 0.1),

        // How much a mismatched reel family (computeSetupFitness,
        // js/engine/conditions.js) scales down the reel's own retrieve_speed
        // and drag_lb - a fitting pair is completely unaffected.
        // (Roadmap 3, phase 42.)
        mismatchedReelPenalty: numberOr("mismatched_reel_penalty", 0.85)
    };
}

/**
 * How long the settling beat before one stage lasts: a fresh roll every
 * time, somewhere between stage_pause_min_ms and stage_pause_max_ms. Long
 * enough to see what the next stage is asking for before it starts timing
 * you. (Roadmap 4, phase 54.)
 */
function rollStagePauseMs(store, encounterPause) {
    // Once something has bitten, the cast carries its own range, worked out
    // from how hard the fish is - see computeEncounterPause below.
    if (encounterPause && typeof encounterPause.minMs === "number" && typeof encounterPause.maxMs === "number") {
        return randomBetween(encounterPause.minMs, encounterPause.maxMs);
    }
    const fightConfig = getFightConfig(store);
    const low = Math.min(fightConfig.stagePauseMinimumMs, fightConfig.stagePauseMaximumMs);
    const high = Math.max(fightConfig.stagePauseMinimumMs, fightConfig.stagePauseMaximumMs);
    return randomBetween(low, high);
}

/**
 * How rare a catch is, as a number from 0 (common) to 1 (mythic), evenly
 * spaced along the rarity ladder - common 0, uncommon 0.2, rare 0.4, epic
 * 0.6, legendary 0.8, mythic 1. Junk and special items count as 0. Used to
 * scale how hard a fight's steps are (Angel, 2026-10-01).
 */
function computeRarityScore(store, catchable) {
    if (!catchable || catchable.type !== "fish") {
        return 0;
    }
    const rarities = store.vocabulary.rarities || [];
    const rarityIndex = Math.max(0, rarities.indexOf(catchable.rarity));
    return rarities.length > 1 ? rarityIndex / (rarities.length - 1) : 0;
}

/**
 * How big a catch is for its own species, 0 (the smallest it gets) to 1 (its
 * known maximum - a world record still counts as 1). Junk and special items
 * count as 0.
 */
function computeSizeScore(catchResult) {
    if (!catchResult || !catchResult.catchable || catchResult.catchable.type !== "fish"
        || typeof catchResult.fractionOfRange !== "number") {
        return 0;
    }
    return Math.max(0, Math.min(1, catchResult.fractionOfRange));
}

/**
 * How hard this one catch fights, 0 (easiest) to 1 (hardest) - mostly how
 * big it is for its own species, with its rarity setting where that starts
 * and ends (Angel, 2026-10-11). Read from game_config.json fight_difficulty:
 * the rarity picks a [from, to] range from range_by_rarity, and the size
 * (computeSizeScore, bent by size_curve) picks where in it the fish lands.
 * Junk and special items count as 0.
 */
function computeFightDifficulty(store, catchResult) {
    const catchable = catchResult ? catchResult.catchable : null;
    if (!catchable || catchable.type !== "fish") {
        return 0;
    }
    const config = store.gameConfig.fight_difficulty || {};
    const range = (config.range_by_rarity || {})[catchable.rarity];

    // No range for this rarity (a badly edited config): fall back to where
    // the rarity sits on the ladder, as before.
    if (!Array.isArray(range) || range.length !== 2) {
        return computeRarityScore(store, catchable);
    }

    const curve = typeof config.size_curve === "number" && config.size_curve > 0 ? config.size_curve : 1;
    const share = Math.pow(computeSizeScore(catchResult), curve);
    return Math.max(0, Math.min(1, range[0] + (range[1] - range[0]) * share));
}

/**
 * Reads a by-rarity table at a fight difficulty, blending the two rarity rows
 * either side. The rarities sit evenly along 0 to 1 (common 0, uncommon 0.2
 * ... mythic 1), so a difficulty of 0.3 is half uncommon, half rare. A row can
 * be a number, a list of numbers, or a block of numbers; a missing row counts
 * as missingRow (leave it out to fall back to the nearest row that is there).
 */
function readAlongRarityLadder(store, table, difficulty, missingRow) {
    const rarities = store.vocabulary.rarities || [];
    if (!table || rarities.length === 0) {
        return missingRow;
    }
    const position = Math.max(0, Math.min(1, difficulty)) * Math.max(0, rarities.length - 1);
    const lowerIndex = Math.floor(position);
    const upperIndex = Math.min(rarities.length - 1, lowerIndex + 1);
    const share = position - lowerIndex;

    let lower = table[rarities[lowerIndex]];
    let upper = table[rarities[upperIndex]];
    if (lower === undefined) { lower = missingRow !== undefined ? missingRow : upper; }
    if (upper === undefined) { upper = missingRow !== undefined ? missingRow : lower; }
    return blendRows(lower, upper, share);
}

function blendRows(lower, upper, share) {
    if (typeof lower === "number" && typeof upper === "number") {
        return lower + (upper - lower) * share;
    }
    if (Array.isArray(lower) && Array.isArray(upper) && lower.length === upper.length) {
        return lower.map((value, index) => blendRows(value, upper[index], share));
    }
    if (lower && upper && typeof lower === "object" && typeof upper === "object") {
        const blended = Object.assign({}, share < 0.5 ? lower : upper);
        for (const key of Object.keys(blended)) {
            if (typeof lower[key] === "number" && typeof upper[key] === "number") {
                blended[key] = blendRows(lower[key], upper[key], share);
            }
        }
        return blended;
    }
    // Rows that cannot be mixed: whichever is nearer.
    return share < 0.5 ? lower : upper;
}

/**
 * The fight settings one catch actually plays with. Starts from its rarity's
 * own row (getFightSettings, js/data/content.js); the fields listed in
 * fight_difficulty.blended_fields are then blended between the
 * difficulty_tiers.json rows by the catch's fight difficulty
 * (computeFightDifficulty), with rod_pull_beats rounded to a whole beat. A
 * fish's own fight_override still wins over all of it. (Angel, 2026-10-11.)
 */
function getCatchFightSettings(store, catchResult) {
    const catchable = catchResult.catchable;
    const settings = getFightSettings(store, catchable);
    if (!catchable || catchable.type !== "fish") {
        return settings;
    }

    const config = store.gameConfig.fight_difficulty || {};
    const fields = Array.isArray(config.blended_fields) ? config.blended_fields : [];
    const difficulty = computeFightDifficulty(store, catchResult);
    const override = catchable.fight_override || {};

    for (const fieldName of fields) {
        if (override[fieldName] !== undefined) {
            continue;
        }
        const column = {};
        for (const rarity of Object.keys(store.difficultyTiers)) {
            if (typeof store.difficultyTiers[rarity][fieldName] === "number") {
                column[rarity] = store.difficultyTiers[rarity][fieldName];
            }
        }
        const value = readAlongRarityLadder(store, column, difficulty);
        if (typeof value === "number") {
            settings[fieldName] = fieldName === "rod_pull_beats" ? Math.round(value) : value;
        }
    }
    return settings;
}

/**
 * How many minigames this catch plays after a clean hook set: 0 (caught
 * right there), 1 (Rod pull), 2 (Rod pull, then Reel it in) or 3 (Rod pull,
 * Wear it out, Reel it in). Every number in fight_difficulty.
 * steps_at_difficulty that the fish's fight difficulty reaches adds one, and
 * its rarity's min_fight_steps is the fewest it ever plays (Angel,
 * 2026-10-11: rarity sets the minimum, size makes the fight). Always the
 * whole fight when the gear is about to fail - that has to happen in front
 * of the player - or the fish outweighs the line.
 *
 * Only for fish. Junk and special items keep their own catch chances
 * (decideCatchAfterHookset, js/game/encounter.js).
 */
function computeFightSteps(store, castSession) {
    const catchResult = castSession.catchResult;
    if (castSession.gearFailure) {
        return 3;
    }
    if (typeof catchResult.sizeInPounds === "number"
        && catchResult.sizeInPounds > computeEffectiveLineStrength(castSession.gear)) {
        return 3;
    }

    const config = store.gameConfig.fight_difficulty || {};
    const thresholds = Array.isArray(config.steps_at_difficulty) ? config.steps_at_difficulty : [];
    const difficulty = computeFightDifficulty(store, catchResult);
    const bySize = thresholds.filter(threshold => typeof threshold === "number" && difficulty >= threshold).length;

    const minimum = getFightSettings(store, catchResult.catchable).min_fight_steps;
    const steps = Math.max(bySize, typeof minimum === "number" ? minimum : 0);
    return Math.max(0, Math.min(3, Math.round(steps)));
}

/**
 * The range the pause before each step of a fight is rolled from, once a fish
 * has bitten (Angel, 2026-10-01). The harder the fish, the shorter and
 * tighter the range. Read from fight.encounter_pause in game_config.json,
 * which explains every number.
 *
 *   difficulty  - 0 to 1, from the venue's tier and the fish's own fight
 *                 difficulty (computeFightDifficulty - mostly how big it is
 *                 for its species, then its rarity)
 *   gearDifficulty - how much a poor setup adds on top (0 for a good one)
 *
 * Returns { minMs, maxMs, difficulty, gearDifficulty }.
 */
function computeEncounterPause(store, gear, catchResult, locationId) {
    const config = (store.gameConfig.fight && store.gameConfig.fight.encounter_pause) || {};
    const clamp01 = value => Math.max(0, Math.min(1, value));
    const numberOr = (value, fallback) => (typeof value === "number" ? value : fallback);
    const lerp = (from, to, share) => from + (to - from) * share;

    const location = locationId ? findById(store, locationId) : null;
    const venueTier = location ? location.tier : null;

    // --- How hard the fish itself is -----------------------------------
    const isFish = Boolean(catchResult.catchable) && catchResult.catchable.type === "fish";
    const tierDifficulty = numberOr((config.tier_difficulty || {})[venueTier], 0);

    const difficulty = clamp01(tierDifficulty
        + numberOr(config.fish_weight, 0.7) * computeFightDifficulty(store, catchResult));

    // --- How much a poor setup adds ------------------------------------
    const gearConfig = config.gear || {};
    let gearDifficulty = 0;
    if (!computeSetupFitness(store, gear).fits) {
        gearDifficulty += numberOr(gearConfig.mismatched_reel, 0.15);
    }
    if (location) {
        const ladder = store.vocabulary.location_tiers || [];
        const venueRank = ladder.indexOf(venueTier);
        for (const slotName of ["rod", "reel", "line"]) {
            const item = gear[slotName];
            const itemRank = item && typeof item.tier === "string" ? ladder.indexOf(item.tier) : -1;
            if (itemRank >= 0 && venueRank > itemRank) {
                gearDifficulty += numberOr(gearConfig.per_outclassed_tier, 0.1) * (venueRank - itemRank);
            }
        }
    }
    if (isFish && typeof catchResult.sizeInPounds === "number"
        && catchResult.sizeInPounds > computeEffectiveLineStrength(gear)) {
        gearDifficulty += numberOr(gearConfig.fish_outweighs_line, 0.15);
    }
    gearDifficulty = Math.min(numberOr(gearConfig.max, 0.4), gearDifficulty);

    // --- From difficulty to a range ------------------------------------
    const calm = Array.isArray(config.calm_ms) && config.calm_ms.length === 2 ? config.calm_ms : [900, 1500];
    const fastest = numberOr((config.fastest_ms_by_tier || {})[venueTier], 270);
    const spread = numberOr(config.hardest_spread_ms, 180);

    function rangeAt(level) {
        return {
            minMs: lerp(calm[0], fastest, level),
            maxMs: lerp(calm[1], fastest + spread, level)
        };
    }

    const fishOnly = rangeAt(difficulty);
    const withGear = rangeAt(clamp01(difficulty + gearDifficulty));

    // Gear alone never pushes a pause below gear_fastest_ms - only the fish
    // can go faster than that.
    const gearFloor = numberOr(config.gear_fastest_ms, 480);
    return {
        minMs: Math.max(withGear.minMs, Math.min(fishOnly.minMs, gearFloor)),
        maxMs: Math.max(withGear.maxMs, Math.min(fishOnly.maxMs, gearFloor)),
        difficulty: difficulty,
        gearDifficulty: gearDifficulty
    };
}

// ---------------------------------------------------------------------------
// Stage 1 - the cast
// ---------------------------------------------------------------------------

/**
 * How the cast bar moves for a rod of this rarity: how long one sweep takes,
 * and how much it wobbles. A common rod is quick and unsteady, which makes
 * it hard to stop exactly where you meant to; a rare one moves at a steady,
 * controlled pace. Read from fight.cast_bar_by_rod_rarity in
 * game_config.json. A rod with no rarity at all falls back to the plain
 * cast_bar_sweep_ms with no wobble. (Roadmap 4, phase 54.)
 *
 * Returns { sweepMs, wobble }. wobble is 0 to 1: how far the bar's speed
 * swings either side of its average (0.3 means anywhere from 70% to 130%).
 */
function getCastBarSettings(store, rodRarity) {
    const fightConfig = getFightConfig(store);
    const byRarity = (store.gameConfig.fight || {}).cast_bar_by_rod_rarity || {};
    const row = rodRarity ? byRarity[rodRarity] : undefined;

    const sweepMs = (row && typeof row.sweep_ms === "number" && row.sweep_ms > 0)
        ? row.sweep_ms : fightConfig.castBarSweepMs;
    const rawWobble = (row && typeof row.wobble === "number") ? row.wobble : 0;

    // Above 0.9 the bar could all but stop, or run backwards - never useful.
    return { sweepMs: sweepMs, wobble: Math.max(0, Math.min(0.9, rawWobble)) };
}

/**
 * Where the cast bar is, 0 to 1, a given time into the stage.
 *
 * It fills and empties like a bouncing ball. A wobbly bar does not move at
 * a constant speed: its clock is bent by two slow waves that never line up
 * with the sweep, so it speeds up and slows down at slightly different
 * points every time. The bending never runs time backwards, so the bar
 * always keeps moving the same way until it turns round at an end.
 *
 * wobblePhase is any number (roll one per cast with randomFraction) - it
 * shifts where the waves sit, so no two casts wobble the same way.
 */
function computeCastBarPosition(settings, elapsedMs, wobblePhase) {
    const sweepMs = settings.sweepMs;
    let bentMs = Math.max(0, elapsedMs);

    if (settings.wobble > 0) {
        // Two waves, one faster than a sweep and one slower. Their speeds
        // add up to exactly `wobble`, so the bar's speed stays within
        // 1 - wobble and 1 + wobble of its average.
        const phase = (typeof wobblePhase === "number" ? wobblePhase : 0) * Math.PI * 2;
        const fastWave = (Math.PI * 2) / (sweepMs * 0.73);
        const slowWave = (Math.PI * 2) / (sweepMs * 1.91);
        const fastShare = 0.6 * settings.wobble;
        const slowShare = 0.4 * settings.wobble;

        bentMs += (fastShare / fastWave) * (Math.sin(fastWave * bentMs + phase) - Math.sin(phase))
            + (slowShare / slowWave) * (Math.sin(slowWave * bentMs + phase * 1.7) - Math.sin(phase * 1.7));
    }

    const position = (bentMs % (sweepMs * 2)) / sweepMs;
    return position <= 1 ? position : (2 - position);
}

/**
 * How much further (or shorter) this setup casts than the bar alone says -
 * added to the bar's result before it picks a depth band.
 *
 * Two things add up: the rod's length (cast_reach_bonus, filled in from
 * rod_length_table - roadmap 3 phase 37) and the line. A line's own
 * cast_reach_bonus comes from its material (line_material_table: thin braid
 * flies, stiff wire drags), and anything heavier than line_cast_free_up_to_lb
 * loses a little more on top, up to line_cast_penalty_max. (Roadmap 4,
 * phase 54.)
 */
function computeCastReachBonus(store, gear) {
    const fightConfig = getFightConfig(store);

    let bonus = (gear.rod && typeof gear.rod.cast_reach_bonus === "number")
        ? gear.rod.cast_reach_bonus : 0;

    if (gear.line) {
        if (typeof gear.line.cast_reach_bonus === "number") {
            bonus += gear.line.cast_reach_bonus;
        }
        if (typeof gear.line.strength_lb === "number" && gear.line.strength_lb > fightConfig.lineCastFreeUpToLb) {
            const extraTens = (gear.line.strength_lb - fightConfig.lineCastFreeUpToLb) / 10;
            bonus -= Math.min(fightConfig.lineCastPenaltyMax, extraTens * fightConfig.lineCastPenaltyPer10Lb);
        }
    }

    return bonus;
}

/**
 * Turns how hard you cast into how deep the bait ends up.
 *
 * A weak cast lands in the nearest band this setup can reach, a full-power cast
 * in the furthest. (Design spec 6.1.)
 *
 * castPowerFraction is 0 to 1. computeCastReachBonus above - rod length and
 * line - is added on top before that fraction picks a band: a long rod on
 * thin line turns a mediocre cast into one that still reaches deep water, a
 * short rod on heavy line makes even a good cast fall short. This never needs
 * its own clamp - the same overflow/underflow guards below that already exist
 * for a cast_power_fraction of 0 or 1 catch it just as well.
 */
function depthFromCastPower(store, gear, fishableDepths, castPowerFraction, boatDepths) {
    const reachableDepths = findReachableDepths(store, gear, fishableDepths, boatDepths);

    if (reachableDepths.length === 0) {
        return null;
    }

    const reachBonus = computeCastReachBonus(store, gear);

    let index = Math.floor((castPowerFraction + reachBonus) * reachableDepths.length);

    if (index >= reachableDepths.length) {
        index = reachableDepths.length - 1;
    }
    if (index < 0) {
        index = 0;
    }

    return reachableDepths[index];
}

/**
 * The depth zones to draw along the cast bar: which stretch of the bar lands
 * in which depth, for this exact setup. Worked out from the same rule
 * depthFromCastPower uses, so where a zone is drawn is exactly where a cast
 * lands - reach bonus included, which is why a long rod's zones sit further
 * left than a short rod's.
 *
 * Returns a list of { depth, from, to } with from and to as 0-1 bar
 * positions, in order along the bar. A depth the reach bonus pushes
 * entirely off the bar is left out. An empty list means nowhere to cast.
 * (Roadmap 4, phase 54.)
 */
function listCastDepthZones(store, gear, fishableDepths, boatDepths) {
    const reachableDepths = findReachableDepths(store, gear, fishableDepths, boatDepths);
    const count = reachableDepths.length;
    if (count === 0) {
        return [];
    }

    const reachBonus = computeCastReachBonus(store, gear);
    const zones = [];

    for (let index = 0; index < count; index++) {
        // Band `index` is where floor((power + bonus) * count) === index.
        // The nearest band also catches everything below it, the furthest
        // everything above - the same clamps depthFromCastPower applies.
        const from = index === 0 ? 0 : Math.max(0, (index / count) - reachBonus);
        const to = index === count - 1 ? 1 : Math.min(1, ((index + 1) / count) - reachBonus);

        if (to > from) {
            zones.push({ depth: reachableDepths[index], from: from, to: to });
        }
    }

    return zones;
}

// ---------------------------------------------------------------------------
// Stage 2 - the wait
// ---------------------------------------------------------------------------

/**
 * How long before something bites.
 *
 * Faster bait means a shorter wait. (Design spec 6.2.)
 */
function rollWaitMilliseconds(store, gear) {
    const fightConfig = getFightConfig(store);

    let biteSpeed = 1;
    if (gear.bait && typeof gear.bait.bite_speed_mod === "number") {
        biteSpeed = gear.bait.bite_speed_mod;
    } else if (gear.lure && typeof gear.lure.bite_speed_mod === "number") {
        biteSpeed = gear.lure.bite_speed_mod;
    }

    if (biteSpeed <= 0) {
        biteSpeed = 1;
    }

    const rawWait = randomBetween(fightConfig.waitMinimumMs, fightConfig.waitMaximumMs);
    return rawWait / biteSpeed;
}

// ---------------------------------------------------------------------------
// Stage 4 of the encounter - Fish Happens: setting the hook
// ---------------------------------------------------------------------------

/**
 * Reads the hookset tuning block out of game_config, with sane fallbacks so
 * a half-written config never stops a cast. (Roadmap 4, phase 56.)
 */
function getHooksetConfig(store) {
    const config = store.gameConfig.hookset || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    return {
        widthByRarity: config.width_by_rarity || {},
        graceByRarity: config.grace_by_rarity || {},
        rigGraceByRarity: config.rig_grace_by_rarity || {},
        defaultGrace: numberOr("default_grace", 0.1),
        perfectShareByRarity: config.perfect_share_by_rarity || null,
        targetMinPosition: numberOr("target_min_position", 0.4),
        targetMaxPosition: numberOr("target_max_position", 1),
        perfectShare: numberOr("perfect_share", 1 / 3),
        defaultFillMs: numberOr("default_fill_ms", 1200),
        minimumFillMs: numberOr("minimum_fill_ms", 400),
        missSizeEscapeBonus: numberOr("miss_size_escape_bonus", 0.2),
        escapeChanceCap: numberOr("escape_chance_cap", 0.95),
        nonFishCatchAfterHookset: numberOr("non_fish_catch_after_hookset", 0.85),

        // The bite itself, just before the bar: how long the "!" gives you
        // to strike, what a quick strike is worth, and how much of a missed
        // set's escape chance a slow one risks. See judgeBiteReaction,
        // js/game/encounter.js.
        reactionWindowMs: numberOr("reaction_window_ms", 600),
        quickHookValueBonus: numberOr("quick_hook_value_bonus", 1.05),
        slowReactionEscapeShare: numberOr("slow_reaction_escape_share", 0.5)
    };
}

/**
 * How wide the hook-set target is, as a share of the bar - its "grace".
 *
 * Mostly it comes from the fish (Angel, 2026-10-11: the bar was too narrow
 * for everyone, and starter tackle made it worst of all): the fish's fight
 * difficulty (computeFightDifficulty - how big it is for its kind, with its
 * rarity setting the range) reads hookset.width_by_rarity along the rarity
 * ladder, so a small common fish gets a wide target and a heavy rare one a
 * narrow one. The tackle then adds a little on top: the rarer of the bait and
 * the lure adds hookset.grace_by_rarity, and a rig adds rig_grace_by_rarity.
 * Rarity is the rolled rarity of the exact copies equipped, the same way the
 * cast bar reads the rod's (equippedGearRarity, js/game/durability.js).
 *
 * catchResult is the bite this bar is for; left out, the target is the one
 * for the easiest fish. A config with no width_by_rarity falls back to the
 * old tackle-only width: hookset.default_grace plus the same tackle bonuses.
 */
function computeHooksetGrace(store, gameState, catchResult) {
    const hooksetConfig = getHooksetConfig(store);
    const rarityOrder = store.vocabulary.rarities || [];

    let grace = hooksetConfig.defaultGrace;
    if (Object.keys(hooksetConfig.widthByRarity).length > 0) {
        const fromFish = readAlongRarityLadder(store, hooksetConfig.widthByRarity,
            computeFightDifficulty(store, catchResult || null), undefined);
        if (typeof fromFish === "number") {
            grace = fromFish;
        }
    }

    let bestRarity = null;
    for (const slotName of ["bait", "lure"]) {
        const rarity = equippedGearRarity(store, gameState, slotName);
        if (rarity && (bestRarity === null || rarityOrder.indexOf(rarity) > rarityOrder.indexOf(bestRarity))) {
            bestRarity = rarity;
        }
    }
    if (bestRarity && typeof hooksetConfig.graceByRarity[bestRarity] === "number") {
        grace += hooksetConfig.graceByRarity[bestRarity];
    }

    const rigRarity = equippedGearRarity(store, gameState, "rig");
    if (rigRarity && typeof hooksetConfig.rigGraceByRarity[rigRarity] === "number") {
        grace += hooksetConfig.rigGraceByRarity[rigRarity];
    }

    return Math.max(0.02, Math.min(grace, hooksetConfig.targetMaxPosition - hooksetConfig.targetMinPosition));
}

/**
 * How much of the hook-set target is the gold perfect strip: read along the
 * rarity ladder at the fish's fight difficulty from
 * hookset.perfect_share_by_rarity, so it closes in a little on harder fish
 * too, or hookset.perfect_share for every fish when that table is missing.
 */
function computeHooksetPerfectShare(store, catchResult) {
    const hooksetConfig = getHooksetConfig(store);
    if (hooksetConfig.perfectShareByRarity) {
        const share = readAlongRarityLadder(store, hooksetConfig.perfectShareByRarity,
            computeFightDifficulty(store, catchResult || null), undefined);
        if (typeof share === "number" && share > 0) {
            return Math.min(1, share);
        }
    }
    return hooksetConfig.perfectShare;
}

/**
 * The hook-set bar for one bite: how long it takes to fill, and where its
 * target zone and perfect strip sit.
 *
 * The bar fills once, 0 to 1, over fillMs - the fish's own tier's
 * hookset_bar_ms, slowed down by a sensitive rod (its action's
 * hookset_window_mod, in milliseconds - a fast tip telegraphs the bite and
 * gives you longer) or sped up by a slow one. The target is a zone of the
 * grace's width (computeHooksetGrace), dropped at a random spot between
 * hookset.target_min_position and target_max_position (40% to 100% of the
 * bar), with the perfect strip as its middle share
 * (computeHooksetPerfectShare). Rolled once per bite, in beginCast, from the
 * bite's catchResult when given (its size counts), otherwise from catchable
 * alone at the smallest size. (Roadmap 4, phase 56.)
 *
 * Returns { fillMs, targetFrom, targetTo, perfectFrom, perfectTo } with
 * positions as 0-1 fractions of the bar.
 */
function buildHooksetBar(store, gameState, gear, catchable, catchResult) {
    const hooksetConfig = getHooksetConfig(store);
    const bite = catchResult || (catchable ? { catchable: catchable } : null);
    const tier = getFightSettings(store, catchable);

    const rodModifier = (gear.rod && typeof gear.rod.hookset_window_mod === "number")
        ? gear.rod.hookset_window_mod : 0;
    const baseFillMs = typeof tier.hookset_bar_ms === "number" ? tier.hookset_bar_ms : hooksetConfig.defaultFillMs;
    const fillMs = Math.max(hooksetConfig.minimumFillMs, baseFillMs + rodModifier);

    const width = computeHooksetGrace(store, gameState, bite);
    const targetFrom = randomBetween(hooksetConfig.targetMinPosition, hooksetConfig.targetMaxPosition - width);
    const perfectWidth = width * computeHooksetPerfectShare(store, bite);
    const perfectFrom = targetFrom + (width - perfectWidth) / 2;

    return {
        fillMs: fillMs,
        targetFrom: targetFrom,
        targetTo: targetFrom + width,
        perfectFrom: perfectFrom,
        perfectTo: perfectFrom + perfectWidth
    };
}

/**
 * Judges where the player stopped the hook-set bar, 0 to 1. Returns
 * "perfect", "hit" or "missed". Anything past the end of the bar - it ran
 * out without a press - is a miss.
 */
function judgeHooksetBar(bar, position) {
    if (position > 1 || position < bar.targetFrom || position > bar.targetTo) {
        return "missed";
    }
    if (position >= bar.perfectFrom && position <= bar.perfectTo) {
        return "perfect";
    }
    return "hit";
}

// ---------------------------------------------------------------------------
// Deciding whether there is a fight at all
// ---------------------------------------------------------------------------

/**
 * Works out whether this catch is worn out at all once the hook set and the
 * Rod pull are behind it.
 *
 * Which fish get this far is decided before here - the hook set and the Rod
 * pull each land most common fish on the spot (js/game/encounter.js,
 * js/game/rod-pull.js). Whatever is left is a fish that has to be worn out,
 * unless it is not a fish at all, or the player has Simplified Fights on.
 * (Roadmap 4, phase 58 - this replaced the old per-tier fight_style and the
 * "small for the rod" skip, which those two stages now do the job of.)
 *
 * Returns { style, wearOut, reasonSkipped }. style is "none" (the hook set
 * was the last step), "reel" (straight to Reel it in) or "tension" (Wear it
 * out, then Reel it in).
 */
function planFightStages(store, gameState, catchResult, gear) {
    // The accessibility setting. Some players want the collection, not the
    // reflex test, and this also protects the "no learning curve" pillar.
    // (Design spec 6.9.)
    if (gameState.settings && gameState.settings.simplifiedFights) {
        return { style: "none", wearOut: false, reasonSkipped: "simplified" };
    }

    // Junk and oddities do not fight back, so there is nothing to tire out -
    // they skip Wear it out and are simply reeled in, with no jumps or dives.
    // (Roadmap 4, phase 59.)
    if (catchResult.catchable.type !== "fish") {
        return { style: "reel", wearOut: false, reasonSkipped: "not_a_fish" };
    }

    return { style: "tension", wearOut: true, reasonSkipped: null };
}

// ---------------------------------------------------------------------------
// The drag setting (roadmap 4, phase 58)
// ---------------------------------------------------------------------------

/**
 * How fast this reel brings a spent fish in, as a multiple of normal: the
 * reel's own retrieve_speed (1 when it has none), times the mismatch penalty
 * when its family does not suit the rod - a mismatched reel works less
 * efficiently, not less at all. Used by Reel it in (js/game/reel-in.js).
 * (Roadmap 3, phases 38 and 42; roadmap 4, phase 59.)
 */
function computeRetrieveSpeed(store, gear) {
    const fightConfig = getFightConfig(store);
    const fitness = computeSetupFitness(store, gear);
    const penalty = fitness.fits ? 1 : fightConfig.mismatchedReelPenalty;
    const retrieveSpeed = (gear.reel && typeof gear.reel.retrieve_speed === "number")
        ? gear.reel.retrieve_speed * penalty
        : 1;
    return retrieveSpeed > 0 ? retrieveSpeed : 1;
}

/**
 * The most drag this reel can put on a fish, in pounds: its own drag_lb, cut
 * down by the mismatch penalty when its family does not suit the rod
 * (computeSetupFitness, js/engine/conditions.js). A setup with no reel drag
 * at all reads as fight.fallback_max_drag_lb.
 */
function computeMaxDragLb(store, gear) {
    const fightConfig = getFightConfig(store);
    const fitness = computeSetupFitness(store, gear);
    const penalty = fitness.fits ? 1 : fightConfig.mismatchedReelPenalty;
    const reelDrag = (gear.reel && typeof gear.reel.drag_lb === "number" && gear.reel.drag_lb > 0)
        ? gear.reel.drag_lb : fightConfig.fallbackMaxDragLb;
    return reelDrag * penalty;
}

/**
 * How far the player has turned the drag up on the equipped reel, 0 to 1 of
 * its maximum. Kept on the reel copy itself (instance.dragFraction), so every
 * reel remembers its own setting; a reel never set sits at
 * fight.default_drag_fraction. Never below fight.min_drag_fraction - a drag
 * at zero would just let the fish swim off with the whole spool.
 */
function getDragFraction(store, gameState) {
    const fightConfig = getFightConfig(store);
    const reelInstanceId = gameState && gameState.equippedSetup ? gameState.equippedSetup.reel : null;
    const instance = reelInstanceId
        ? gameState.inventory.gear.find(item => item.instanceId === reelInstanceId)
        : null;
    const saved = instance && typeof instance.dragFraction === "number"
        ? instance.dragFraction : fightConfig.defaultDragFraction;
    return Math.max(fightConfig.minDragFraction, Math.min(1, saved));
}

/**
 * Turns the equipped reel's drag up or down, 0 to 1 of its maximum. Returns
 * the fraction actually kept (clamped), or null with no reel equipped.
 */
function setDragFraction(store, gameState, fraction) {
    const fightConfig = getFightConfig(store);
    const reelInstanceId = gameState.equippedSetup ? gameState.equippedSetup.reel : null;
    const instance = reelInstanceId
        ? gameState.inventory.gear.find(item => item.instanceId === reelInstanceId)
        : null;
    if (!instance) {
        return null;
    }
    instance.dragFraction = Math.max(fightConfig.minDragFraction, Math.min(1, fraction));
    return instance.dragFraction;
}

/**
 * The drag the player has set, in pounds - what the fight actually uses.
 */
function computeDragSettingLb(store, gameState, gear) {
    return getDragFraction(store, gameState) * computeMaxDragLb(store, gear);
}

/**
 * What the drag does to one fight, from how heavy it is set compared with
 * this fish, and with the line.
 *
 * The drag-to-fish ratio drives three things (all tuned in the fight block):
 *   - how fast the fish tires - heavier drag, faster (drainMultiplier)
 *   - how wide the green band is - heavier drag, NARROWER (bandMultiplier)
 *   - how often it runs - lighter drag, more often (runChancePerSecond),
 *     scaled up again by the fish's own aggression
 * and a run's pull on the tension grows with the drag too - a light drag
 * gives line, a heavy one fights back.
 *
 * lineStress is how hard pulling too tight punishes the line: 1 normally,
 * more when the drag is heavier than the line can hold, and more again when
 * the fish itself outweighs the line - which is what makes a fish up to twice
 * the line's strength landable, but only with a light drag and a careful hand.
 */
function computeDragEffects(store, dragLb, fishLb, lineLb, aggression) {
    const fightConfig = getFightConfig(store);

    const ratio = (typeof fishLb === "number" && fishLb > 0) ? dragLb / fishLb : 1;
    const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

    const fierceness = 0.5 + (typeof aggression === "number" ? aggression : 0.3);
    const lineStrength = lineLb > 0 ? lineLb : Infinity;

    return {
        ratio: ratio,
        drainMultiplier: clamp(Math.pow(ratio, fightConfig.dragDrainPower),
            fightConfig.dragDrainMin, fightConfig.dragDrainMax),
        bandMultiplier: clamp(Math.pow(ratio, -fightConfig.dragBandPower),
            fightConfig.dragBandMin, fightConfig.dragBandMax),
        runChancePerSecond: fightConfig.runBasePerSecond * fierceness
            * clamp(Math.pow(ratio, -fightConfig.runRatioPower), fightConfig.runRatioMin, fightConfig.runRatioMax),
        runPushPerSecond: fightConfig.runTensionPushPerSecond * clamp(ratio, 0.3, 2),
        lineStress: Math.max(1, dragLb / lineStrength) * Math.max(1, (fishLb || 0) / lineStrength)
    };
}

// ---------------------------------------------------------------------------
// A green band that moves (Angel, 2026-10-02) - shared by Wear it out and
// Reel it in
// ---------------------------------------------------------------------------

/**
 * Rolls how one fight's green band will move, from a block of game_config
 * (fight or reel_in) that holds band_drift_by_rarity,
 * band_drift_periods_seconds, band_drift_ramp_seconds and
 * band_narrowing_by_rarity - see fight._comment_band_motion. Both tables are
 * read at the catch's fight difficulty (computeFightDifficulty), blending the
 * rarity rows either side; a missing row counts as no drift and no narrowing.
 *
 * Returns { driftAmplitude, periods, phases, rampSeconds, narrowing }:
 * driftAmplitude is the furthest the band's centre can wander (a share of
 * the bar), and narrowing is how much narrower it is by the end (0 when this
 * fight does not narrow at all). Junk and special items never move.
 */
function computeBandMotion(store, configBlock, catchResult) {
    const config = configBlock || {};
    const catchable = catchResult ? catchResult.catchable : null;
    const isFish = Boolean(catchable) && catchable.type === "fish";
    const difficulty = isFish ? computeFightDifficulty(store, catchResult) : 0;

    const drift = isFish ? readAlongRarityLadder(store, config.band_drift_by_rarity || {}, difficulty, 0) : 0;
    const driftAmplitude = typeof drift === "number" ? Math.max(0, drift) : 0;

    const periods = Array.isArray(config.band_drift_periods_seconds)
        && config.band_drift_periods_seconds.length === 2
        && config.band_drift_periods_seconds.every(period => typeof period === "number" && period > 0)
        ? config.band_drift_periods_seconds : [4.5, 2.7];

    const narrowRow = isFish
        ? readAlongRarityLadder(store, config.band_narrowing_by_rarity || {}, difficulty,
            { chance: 0, narrowing_at_end: 0 })
        : null;
    let narrowing = 0;
    if (narrowRow && typeof narrowRow.narrowing_at_end === "number"
        && narrowRow.narrowing_at_end > 0
        && chanceSucceeds(typeof narrowRow.chance === "number" ? narrowRow.chance : 1)) {
        narrowing = Math.max(0, Math.min(0.9, narrowRow.narrowing_at_end));
    }

    return {
        driftAmplitude: driftAmplitude,
        periods: periods,
        phases: [randomBetween(0, Math.PI * 2), randomBetween(0, Math.PI * 2)],
        rampSeconds: typeof config.band_drift_ramp_seconds === "number" ? config.band_drift_ramp_seconds : 1.5,
        narrowing: narrowing
    };
}

/**
 * How far the band's centre has wandered from home after this many seconds:
 * two slow waves added together, so it never repeats exactly, eased in from
 * zero so every fight starts centred. Never further than driftAmplitude.
 */
function computeBandDriftOffset(motion, seconds) {
    if (!motion || motion.driftAmplitude <= 0) {
        return 0;
    }
    const ramp = motion.rampSeconds > 0 ? Math.min(1, Math.max(0, seconds) / motion.rampSeconds) : 1;
    const wave = 0.6 * Math.sin((Math.PI * 2 * seconds) / motion.periods[0] + motion.phases[0])
        + 0.4 * Math.sin((Math.PI * 2 * seconds) / motion.periods[1] + motion.phases[1]);
    return motion.driftAmplitude * ramp * wave;
}

/**
 * Where a moving band sits right now, as { from, to }: centred on home plus
 * the drift, and narrowed by motion.narrowing times progress (0 at the
 * start, 1 at the end). Never narrower than minimumWidth, and shifted back
 * inside the bar (keeping a margin) rather than running off either end.
 */
function placeMovingBand(motion, homeCentre, homeWidth, progress, seconds, minimumWidth) {
    const narrowBy = motion ? motion.narrowing * Math.max(0, Math.min(1, progress)) : 0;
    const width = Math.max(Math.min(minimumWidth, homeWidth), homeWidth * (1 - narrowBy));
    let centre = homeCentre + computeBandDriftOffset(motion, seconds);

    const margin = 0.01;
    if (centre - width / 2 < margin) {
        centre = margin + width / 2;
    }
    if (centre + width / 2 > 1 - margin) {
        centre = 1 - margin - width / 2;
    }
    return { from: centre - width / 2, to: centre + width / 2 };
}

// ---------------------------------------------------------------------------
// Stage 6 of the encounter - Wear it out
// ---------------------------------------------------------------------------

/**
 * Sets up a fight, ready to be advanced frame by frame.
 *
 * hooksetQuality is "perfect" or "normal". A perfect hook set starts the fish
 * with a little less stamina and a slightly wider band.
 *
 * gearFailure, when given, means the rod or line is going to give way. Rather
 * than refusing the fight, the fight runs and then breaks a second or two in,
 * because feeling the fish before losing it is the entire lesson.
 * (Design spec 4.1 and 6.5.)
 *
 * dragLb is the drag the player set (computeDragSettingLb); left out, the
 * reel sits at its default setting.
 */
function createFightSession(store, catchResult, gear, plan, hooksetQuality, extraStaminaRelief, gearFailure, dragLb) {
    const fightConfig = getFightConfig(store);
    const tier = getCatchFightSettings(store, catchResult);

    const settingLb = typeof dragLb === "number" && dragLb > 0
        ? dragLb
        : fightConfig.defaultDragFraction * computeMaxDragLb(store, gear);
    const lineLb = computeEffectiveLineStrength(gear);
    const drag = computeDragEffects(store, settingLb, catchResult.sizeInPounds, lineLb,
        catchResult.aggression);

    // The safe band. The fish decides how narrow it is; better line and reel
    // widen it back out (design spec 6.5); the drag widens or narrows it from
    // there, all softened below; a perfect hook set gives a little back.
    const forgiveness = (gear.line && typeof gear.line.tension_forgiveness === "number")
        ? gear.line.tension_forgiveness
        : 1;
    const reelBonus = (gear.reel && typeof gear.reel.tension_forgiveness_mod === "number")
        ? gear.reel.tension_forgiveness_mod
        : 0;

    const tierBandWidth = typeof tier.tension_band_width === "number" ? tier.tension_band_width : 0.3;
    const bandFloor = typeof tier.min_tension_floor === "number" ? tier.min_tension_floor : 0.15;

    // Gear only nudges the band (Angel, 2026-10-11: starter gear made it
    // far too narrow): the line, reel and drag together give a gear factor,
    // and only gear_band_penalty_share of a narrowing, or
    // gear_band_bonus_share of a widening, is kept. The fish's own band
    // (from its fight difficulty) does the rest.
    const gearFactor = tierBandWidth > 0
        ? (((tierBandWidth * forgiveness) + reelBonus) * drag.bandMultiplier) / tierBandWidth
        : 1;
    const gearShare = gearFactor < 1 ? fightConfig.gearBandPenaltyShare : fightConfig.gearBandBonusShare;
    let bandWidth = tierBandWidth * (1 + (gearFactor - 1) * gearShare);
    if (hooksetQuality === "perfect") {
        bandWidth = bandWidth * (1 + fightConfig.perfectHooksetBandBonus);
    }

    // A band with no width at all would be unwinnable, so keep a sliver.
    if (bandWidth < 0.04) {
        bandWidth = 0.04;
    }

    let bandTop = bandFloor + bandWidth;
    if (bandTop > 1) {
        bandTop = 1;
    }

    // How fast the tension marker moves.
    //
    // A narrow band with a fast marker is not hard, it is impossible - a
    // legendary band at full speed takes about five frames to cross. So the
    // marker slows down as the band narrows, but by less than the band shrank.
    // The result is that a rare fish still demands real precision (about a
    // quarter of a second of reaction instead of half a second) without asking
    // for something no hand can do.
    const bandRatio = bandWidth / fightConfig.tensionSpeedReferenceBand;
    const tensionSpeedFactor = Math.pow(bandRatio, fightConfig.tensionSpeedBandExponent);

    let stamina = typeof tier.stamina === "number" ? tier.stamina : 4;
    if (hooksetQuality === "perfect") {
        stamina = stamina * fightConfig.perfectHooksetStaminaMultiplier;
    }
    if (typeof extraStaminaRelief === "number" && extraStaminaRelief > 0) {
        stamina = stamina * (1 - (0.15 * extraStaminaRelief));
    }

    return {
        // Junk and special items have nothing to tire out - they start spent.
        stage: plan.wearOut === false ? "spent" : "fight",
        style: plan.style,

        // Tension runs 0 (slack line) to 1 (about to snap).
        tension: bandFloor + (bandWidth / 2),
        bandFloor: bandFloor,
        bandTop: bandTop,

        // Where the band started, and how it moves from there - it drifts,
        // and on rare fish and up it may close in as the fish tires
        // (computeBandMotion). bandFloor and bandTop above are where it is
        // right now. (Angel, 2026-10-02.)
        homeBandFloor: bandFloor,
        homeBandWidth: bandTop - bandFloor,
        bandMotion: computeBandMotion(store, store.gameConfig.fight, catchResult),
        narrowProgress: 0,
        tensionSpeedFactor: tensionSpeedFactor,

        // The drag the player set, and everything it does to this fight.
        dragLb: settingLb,
        drag: drag,

        stamina: stamina,
        maximumStamina: stamina,
        staminaRecoveryPerSecond: (typeof tier.stamina_recovery_rate === "number"
            ? tier.stamina_recovery_rate : 0.5) / fightConfig.wearOutLengthMultiplier,

        // Danger fills while the line is outside the safe band, and drains
        // while it is inside. When it fills up, the fish is gone.
        danger: 0,

        // A run: the fish surges, taking line and getting some of its
        // strength back. running counts down the seconds left of one.
        running: 0,
        runsSoFar: 0,

        hooksetQuality: hooksetQuality,
        valueBonus: hooksetQuality === "perfect" ? fightConfig.perfectHooksetValueBonus : 1,

        failureReason: null,

        // The fight is doomed from the start, but the player does not know it
        // yet. Somewhere in the first couple of seconds, the gear lets go.
        elapsedSeconds: 0,
        doomedFailure: gearFailure ? gearFailure : null,
        doomAtSeconds: gearFailure ? randomBetween(0.6, 2.2) : null,

        config: fightConfig
    };
}

/**
 * Moves the fight forward by one slice of time.
 *
 * deltaSeconds is how long since the last call.
 * playerInput is { pulling: true/false } - the one action button, held.
 *
 * Returns the session's stage after the update: "fight", "spent" or "lost".
 * "spent" means the fish has nothing left - Reel it in takes over from there
 * (js/game/reel-in.js).
 */
function advanceFight(session, deltaSeconds, playerInput) {

    if (session.stage === "spent" || session.stage === "lost") {
        return session.stage;
    }

    const config = session.config;
    const drag = session.drag;
    const isPulling = playerInput && playerInput.pulling === true;

    session.elapsedSeconds += deltaSeconds;

    // The rod or the line was never going to survive this one.
    if (session.doomedFailure !== null && session.elapsedSeconds >= session.doomAtSeconds) {
        session.stage = "lost";
        session.failureReason = "gear";
        return session.stage;
    }

    // --- The band moves ----------------------------------------------------
    // It drifts, and may close in as the fish tires - never opening back up
    // when it gets some strength back on a run. (Angel, 2026-10-02.)
    if (session.bandMotion && typeof session.homeBandFloor === "number") {
        const tired = session.maximumStamina > 0 ? 1 - session.stamina / session.maximumStamina : 0;
        session.narrowProgress = Math.max(session.narrowProgress || 0, tired);
        const band = placeMovingBand(session.bandMotion,
            session.homeBandFloor + session.homeBandWidth / 2, session.homeBandWidth,
            session.narrowProgress, session.elapsedSeconds, 0.04);
        session.bandFloor = band.from;
        session.bandTop = band.to;
    }

    // --- Runs ---------------------------------------------------------------
    if (session.running > 0) {
        session.running = Math.max(0, session.running - deltaSeconds);
    } else if (chanceSucceeds(drag.runChancePerSecond * deltaSeconds)) {
        session.running = randomBetween(config.runSecondsMin, config.runSecondsMax);
        session.runsSoFar += 1;
    }
    const isRunning = session.running > 0;

    // --- Tension ----------------------------------------------------------
    if (isPulling) {
        // Heavier drag loads the line faster with every pull - the same
        // setting that tires the fish faster, and the reason it is easier to
        // overshoot into a snap.
        session.tension += config.tensionRisePerSecond * session.tensionSpeedFactor
            * drag.drainMultiplier * deltaSeconds;
    } else {
        session.tension -= config.tensionFallPerSecond * session.tensionSpeedFactor * deltaSeconds;
    }

    // A running fish hauls on the line - hard against a heavy drag, gently
    // against a light one that lets the line go.
    if (isRunning) {
        session.tension += drag.runPushPerSecond * session.tensionSpeedFactor * deltaSeconds;
    }

    if (session.tension > 1) { session.tension = 1; }
    if (session.tension < 0) { session.tension = 0; }

    // --- Stamina ----------------------------------------------------------
    // The fish only tires while you are actually leaning on it, which is what
    // makes min_tension_floor mean something.
    const keepingPressureOn = session.tension >= session.bandFloor;

    if (isRunning) {
        // Taking line, and getting some of its strength back doing it.
        // (Every stamina rate is slowed by wear_out_length_multiplier, which
        // stretches the whole fight - see createFightSession.)
        session.stamina += config.runStaminaRecovery * session.maximumStamina * deltaSeconds
            / config.wearOutLengthMultiplier;
    } else if (isPulling && keepingPressureOn) {
        session.stamina -= config.staminaDrainPerSecond * drag.drainMultiplier * deltaSeconds
            / config.wearOutLengthMultiplier;
    } else if (!keepingPressureOn) {
        // The line has gone slack, so the fish gets a breather.
        //
        // Note this is tied to the line actually being slack, NOT simply to
        // letting go of the button. Holding a steady pressure means constantly
        // easing on and off, and if every one of those tiny releases handed
        // stamina back, the high tiers would recover faster than anyone could
        // ever drain them and could not be landed at all.
        session.stamina += session.staminaRecoveryPerSecond * deltaSeconds;
    }
    session.stamina = Math.max(0, Math.min(session.maximumStamina, session.stamina));

    // --- Danger -----------------------------------------------------------
    const tooSlack = session.tension < session.bandFloor;
    const tooTight = session.tension > session.bandTop;

    if (tooSlack || tooTight) {
        // Pulling too tight stresses the line - more so when the drag is
        // heavy for it, and more again when the fish outweighs it.
        const stress = tooTight ? drag.lineStress : 1;
        session.danger += config.dangerFillPerSecond * stress * deltaSeconds;

        if (session.danger >= 1) {
            session.stage = "lost";
            session.failureReason = tooTight ? "snapped" : "slack";
            return session.stage;
        }
    } else {
        session.danger -= config.dangerDrainPerSecond * deltaSeconds;
        if (session.danger < 0) {
            session.danger = 0;
        }
    }

    // --- Have we beaten it? -----------------------------------------------
    if (session.stamina <= 0) {
        session.stage = "spent";
    }

    return session.stage;
}

/**
 * Turns a lost fight into the message the player reads.
 * These are deliberately different from the gear failures in cast.js - losing
 * a fish because you fumbled it should not read like your rod breaking.
 */
function describeFightLoss(session, catchable) {
    // The gear gave way. That message is written by cast.js and names the
    // component, because it is a different lesson from fumbling the fight.
    if (session.failureReason === "gear" && session.doomedFailure) {
        return session.doomedFailure;
    }

    // The line parted, so whatever was tied on the end went with it - the
    // same guaranteed lure/rig loss as a line that snapped outright
    // (finishCastLost, js/game/cast.js). No componentThatFailed: the line
    // was not too weak, the player pulled too hard.
    if (session.failureReason === "snapped") {
        return {
            failureKind: "line_snapped",
            headline: "You pulled too hard.",
            explanation: "The line went tight and stayed tight, and it parted."
                + " Ease off when the meter climbs past the safe band - and a lighter"
                + " drag gives a running fish line instead of fighting it."
        };
    }

    return {
        headline: "It shook the hook.",
        explanation: "The line went slack long enough for the hook to work loose."
            + " Keep some pressure on, even when the fish is running."
    };
}
