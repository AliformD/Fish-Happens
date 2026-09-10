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
// TWO INDEPENDENT AXES (design spec 6.4). Keep these apart in your head:
//   Skill  - rarity decides the difficulty tier: stamina, band width, erratic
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

        waitMinimumMs: numberOr("wait_minimum_ms", 2000),
        waitMaximumMs: numberOr("wait_maximum_ms", 15000),

        hooksetMinimumWindowMs: numberOr("hookset_minimum_window_ms", 150),
        setTheHookTaps: numberOr("set_the_hook_taps", 3),
        setTheHookWindowMs: numberOr("set_the_hook_window_ms", 2500),
        perfectHooksetStaminaMultiplier: numberOr("perfect_hookset_stamina_multiplier", 0.7),
        perfectHooksetValueBonus: numberOr("perfect_hookset_value_bonus", 1.15),

        tensionRisePerSecond: numberOr("tension_rise_per_second", 0.9),
        tensionFallPerSecond: numberOr("tension_fall_per_second", 0.7),
        wrongDirectionTensionMultiplier: numberOr("wrong_direction_tension_multiplier", 1.8),

        staminaDrainPerSecond: numberOr("stamina_drain_per_second", 3.8),

        tensionSpeedReferenceBand: numberOr("tension_speed_reference_band", 0.5),
        tensionSpeedBandExponent: numberOr("tension_speed_band_exponent", 0.6),

        dangerFillPerSecond: numberOr("danger_fill_per_second", 1.0),
        dangerDrainPerSecond: numberOr("danger_drain_per_second", 1.5),

        landSeconds: numberOr("land_seconds", 3.0),

        // A reel's drag_lb sets the fight's pace - see createFightSession's
        // dragMultiplier and the fight block's own comment in game_config.json.
        // (Roadmap 3, phase 38.)
        dragReferenceLb: numberOr("drag_reference_lb", 15),
        dragMultiplierMin: numberOr("drag_multiplier_min", 0.85),
        dragMultiplierMax: numberOr("drag_multiplier_max", 1.4),

        // How much a mismatched reel family (computeSetupFitness,
        // js/engine/conditions.js) scales down the reel's own retrieve_speed
        // and drag_lb - a fitting pair is completely unaffected.
        // (Roadmap 3, phase 42.)
        mismatchedReelPenalty: numberOr("mismatched_reel_penalty", 0.85)
    };
}

// ---------------------------------------------------------------------------
// Stage 1 - the cast
// ---------------------------------------------------------------------------

/**
 * Turns how hard you cast into how deep the bait ends up.
 *
 * A weak cast lands in the nearest band this setup can reach, a full-power cast
 * in the furthest. Accuracy is never tested - this is a choice, not a skill
 * check. (Design spec 6.1.)
 *
 * castPowerFraction is 0 to 1. The rod's own cast_reach_bonus - filled in
 * from rod_length_table by its length word, roadmap 3 phase 37 - is added on
 * top before that fraction picks a band: a long rod turns a mediocre cast
 * into one that still reaches deep water, a short rod makes even a good cast
 * fall short. This never needs its own clamp - the same overflow/underflow
 * guards below that already exist for a cast_power_fraction of 0 or 1 catch
 * it just as well.
 */
function depthFromCastPower(store, gear, fishableDepths, castPowerFraction) {
    const reachableDepths = findReachableDepths(store, gear, fishableDepths);

    if (reachableDepths.length === 0) {
        return null;
    }

    const reachBonus = (gear.rod && typeof gear.rod.cast_reach_bonus === "number")
        ? gear.rod.cast_reach_bonus : 0;

    let index = Math.floor((castPowerFraction + reachBonus) * reachableDepths.length);

    if (index >= reachableDepths.length) {
        index = reachableDepths.length - 1;
    }
    if (index < 0) {
        index = 0;
    }

    return reachableDepths[index];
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
// Stage 3 - the hookset
// ---------------------------------------------------------------------------

/**
 * How long you get to react, and where the perfect moment sits inside it.
 *
 * Both come from the fish's difficulty tier, then the rod adjusts the outer
 * window. A rare fish gives you less time AND a much smaller perfect zone
 * inside that time. (Design spec 6.3.)
 */
function computeHooksetWindows(store, catchable, gear) {
    const tier = getFightSettings(store, catchable);
    const fightConfig = getFightConfig(store);

    const rodModifier = (gear.rod && typeof gear.rod.hookset_window_mod === "number")
        ? gear.rod.hookset_window_mod
        : 0;

    let windowMs = (typeof tier.hookset_window_ms === "number" ? tier.hookset_window_ms : 800)
        + rodModifier;

    if (windowMs < fightConfig.hooksetMinimumWindowMs) {
        windowMs = fightConfig.hooksetMinimumWindowMs;
    }

    let perfectMs = typeof tier.perfect_window_ms === "number" ? tier.perfect_window_ms : 200;
    if (perfectMs > windowMs) {
        perfectMs = windowMs;
    }

    // The perfect moment sits in the middle of the window.
    const perfectStartMs = (windowMs - perfectMs) / 2;

    return {
        windowMs: windowMs,
        perfectMs: perfectMs,
        perfectStartMs: perfectStartMs,
        perfectEndMs: perfectStartMs + perfectMs
    };
}

/**
 * Judges a tap. Returns "perfect", "normal", or "missed".
 */
function judgeHookset(windows, tapAtMs) {
    if (tapAtMs > windows.windowMs) {
        return "missed";
    }
    if (tapAtMs >= windows.perfectStartMs && tapAtMs <= windows.perfectEndMs) {
        return "perfect";
    }
    return "normal";
}

// ---------------------------------------------------------------------------
// Stage 4 - deciding whether there is a fight at all
// ---------------------------------------------------------------------------

/**
 * Works out which stages this particular catch runs.
 *
 * This is what keeps the game from having a learning curve while still
 * offering depth on the big catches - most of what you pull up just comes in,
 * and the rare things make you work. (Design spec 6.4.)
 *
 * Returns { style, runLand, reasonSkipped }.
 *   style "none"    - it just comes in
 *   style "tension" - short fight, tension meter only
 *   style "full"    - tension meter plus the directional pull
 */
function planFightStages(store, gameState, catchResult, gear) {
    const catchable = catchResult.catchable;

    // The accessibility setting. Some players want the collection, not the
    // reflex test, and this also protects the "no learning curve" pillar.
    // (Design spec 6.6.)
    if (gameState.settings && gameState.settings.simplifiedFights) {
        return { style: "none", runLand: false, reasonSkipped: "simplified" };
    }

    // Junk and oddities do not fight back. They just come up.
    if (catchable.type !== "fish") {
        return { style: "none", runLand: false, reasonSkipped: "not_a_fish" };
    }

    const tier = getFightSettings(store, catchable);
    const style = typeof tier.fight_style === "string" ? tier.fight_style : "tension";

    if (style === "none") {
        return { style: "none", runLand: false, reasonSkipped: "tier_says_none" };
    }

    // A fish well inside what the rod can handle is not a contest.
    const skipFraction = tier.skip_fight_under_rod_fraction;
    const rodLimit = (gear.rod && typeof gear.rod.max_fish_lb === "number") ? gear.rod.max_fish_lb : null;

    const canCheckSize = typeof skipFraction === "number"
        && skipFraction > 0
        && rodLimit !== null
        && typeof catchResult.sizeInPounds === "number";

    if (canCheckSize && catchResult.sizeInPounds < (rodLimit * skipFraction)) {
        return { style: "none", runLand: false, reasonSkipped: "small_for_rod" };
    }

    return { style: style, runLand: true, reasonSkipped: null };
}

// ---------------------------------------------------------------------------
// The fight itself
// ---------------------------------------------------------------------------

/**
 * Sets up a fight, ready to be advanced frame by frame.
 *
 * hooksetQuality is "perfect" or "normal". A perfect hookset starts the fish
 * with less stamina. extraStaminaRelief is the small bonus earned by finishing
 * the tap-to-set sequence, from 0 to 1.
 *
 * gearFailure, when given, means the rod or line is going to give way. Rather
 * than refusing the fight, the fight runs and then breaks a second or two in,
 * because feeling the fish before losing it is the entire lesson.
 * (Design spec 4.1 and 6.4.)
 */
function createFightSession(store, catchResult, gear, plan, hooksetQuality, extraStaminaRelief, gearFailure) {
    const fightConfig = getFightConfig(store);
    const tier = getFightSettings(store, catchResult.catchable);

    // Whether the equipped reel actually suits the equipped rod - a fitting
    // pair leaves this whole session identical to before roadmap 3 phase 42.
    // See computeSetupFitness (js/engine/conditions.js).
    const fitness = computeSetupFitness(store, gear);
    const reelPenalty = fitness.fits ? 1 : fightConfig.mismatchedReelPenalty;

    // The safe band. The tier decides how narrow it is; better line widens it
    // back out again. This is how the player earns back the margin that rarity
    // took away. (Design spec 6.4.)
    const forgiveness = (gear.line && typeof gear.line.tension_forgiveness === "number")
        ? gear.line.tension_forgiveness
        : 1;

    const reelBonus = (gear.reel && typeof gear.reel.tension_forgiveness_mod === "number")
        ? gear.reel.tension_forgiveness_mod
        : 0;

    const tierBandWidth = typeof tier.tension_band_width === "number" ? tier.tension_band_width : 0.3;
    const bandFloor = typeof tier.min_tension_floor === "number" ? tier.min_tension_floor : 0.15;

    let bandWidth = (tierBandWidth * forgiveness) + reelBonus;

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
        // Setting the hook well takes a little of the fight out of it.
        stamina = stamina * (1 - (0.15 * extraStaminaRelief));
    }

    // A reel's own drag_lb sets the pace of the fight - not whether it is
    // winnable, that is still only ever the rod/line size check in
    // findGearFailure. Compared against a reference drag and clamped down
    // to a modest range - see the fight block's own comment in
    // game_config.json for what this multiplier goes on to do. A reel whose
    // family does not suit this rod pulls its own drag down first - a soft,
    // inefficient pairing rather than a wall. (Roadmap 3, phase 42.)
    const dragLb = (gear.reel && typeof gear.reel.drag_lb === "number")
        ? gear.reel.drag_lb * reelPenalty
        : fightConfig.dragReferenceLb;
    let dragMultiplier = dragLb / fightConfig.dragReferenceLb;
    if (dragMultiplier < fightConfig.dragMultiplierMin) {
        dragMultiplier = fightConfig.dragMultiplierMin;
    }
    if (dragMultiplier > fightConfig.dragMultiplierMax) {
        dragMultiplier = fightConfig.dragMultiplierMax;
    }

    // How much faster (or slower) the reel brings in a beaten fish, once
    // stamina has run out and the "land" stage begins. Same mismatch
    // penalty as drag_lb above - the wrong reel family works less
    // efficiently, not less at all. (Roadmap 3, phase 42.)
    const retrieveSpeed = (gear.reel && typeof gear.reel.retrieve_speed === "number")
        ? gear.reel.retrieve_speed * reelPenalty
        : 1;
    const safeRetrieveSpeed = retrieveSpeed > 0 ? retrieveSpeed : 1;

    return {
        stage: plan.runLand ? "fight" : "won",
        style: plan.style,

        // Tension runs 0 (slack line) to 1 (about to snap).
        tension: bandFloor + (bandWidth / 2),
        bandFloor: bandFloor,
        bandTop: bandTop,
        tensionSpeedFactor: tensionSpeedFactor,
        dragMultiplier: dragMultiplier,

        stamina: stamina,
        maximumStamina: stamina,
        staminaRecoveryPerSecond: typeof tier.stamina_recovery_rate === "number"
            ? tier.stamina_recovery_rate : 0.5,

        // Danger fills while the line is outside the safe band, and drains
        // while it is inside. When it fills up, the fish is gone.
        danger: 0,

        fishDirection: chanceSucceeds(0.5) ? -1 : 1,
        millisecondsUntilDirectionChange: typeof tier.direction_change_ms === "number"
            ? tier.direction_change_ms : 1500,
        baseDirectionChangeMs: typeof tier.direction_change_ms === "number"
            ? tier.direction_change_ms : 1500,
        erratic: typeof tier.erratic === "number" ? tier.erratic : 1,

        landProgress: 0,
        landSeconds: fightConfig.landSeconds / safeRetrieveSpeed,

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
 * Picks how long until the fish changes direction next.
 * A high erratic value makes the timing less predictable, not just faster.
 */
function rollNextDirectionChange(session) {
    const jitterFraction = Math.min(0.8, session.erratic * 0.08);
    const jitter = session.baseDirectionChangeMs * jitterFraction;
    return randomBetween(
        session.baseDirectionChangeMs - jitter,
        session.baseDirectionChangeMs + jitter
    );
}

/**
 * Moves the fight forward by one slice of time.
 *
 * deltaSeconds is how long since the last call.
 * playerInput is { pulling: true/false, direction: -1, 0 or 1 }.
 *
 * Returns the session's stage after the update: "fight", "land", "won" or "lost".
 */
function advanceFight(session, deltaSeconds, playerInput) {

    if (session.stage === "won" || session.stage === "lost") {
        return session.stage;
    }

    const config = session.config;
    const isPulling = playerInput && playerInput.pulling === true;

    session.elapsedSeconds += deltaSeconds;

    // The rod or the line was never going to survive this one.
    if (session.doomedFailure !== null && session.elapsedSeconds >= session.doomAtSeconds) {
        session.stage = "lost";
        session.failureReason = "gear";
        return session.stage;
    }

    // --- Which way is the fish going? -------------------------------------
    let pullingTheRightWay = true;

    if (session.style === "full") {
        session.millisecondsUntilDirectionChange -= deltaSeconds * 1000;

        if (session.millisecondsUntilDirectionChange <= 0) {
            session.fishDirection = -session.fishDirection;
            session.millisecondsUntilDirectionChange = rollNextDirectionChange(session);
        }

        // The player has to pull AGAINST the fish.
        const wantedDirection = -session.fishDirection;
        pullingTheRightWay = playerInput && playerInput.direction === wantedDirection;
    }

    // --- Tension ----------------------------------------------------------
    if (isPulling) {
        // A higher-drag reel puts more pressure on with every pull - tension
        // climbs faster, which is exactly what makes it easier to overshoot
        // into a snap on a reel built to hit hard. (Roadmap 3, phase 38.)
        let risePerSecond = config.tensionRisePerSecond * session.tensionSpeedFactor * session.dragMultiplier;

        // Hauling the wrong way loads the line without tiring the fish.
        if (!pullingTheRightWay) {
            risePerSecond = risePerSecond * config.wrongDirectionTensionMultiplier;
        }

        session.tension += risePerSecond * deltaSeconds;
    } else {
        session.tension -= config.tensionFallPerSecond * session.tensionSpeedFactor * deltaSeconds;
    }

    if (session.tension > 1) { session.tension = 1; }
    if (session.tension < 0) { session.tension = 0; }

    // --- Stamina ----------------------------------------------------------
    // The fish only tires while you are actually leaning on it, which is what
    // makes min_tension_floor mean something.
    const keepingPressureOn = session.tension >= session.bandFloor;

    if (isPulling && pullingTheRightWay && keepingPressureOn) {
        // Same reel drag, the other side of it - more pressure tires the
        // fish out faster too. (Roadmap 3, phase 38.)
        session.stamina -= config.staminaDrainPerSecond * session.dragMultiplier * deltaSeconds;
        if (session.stamina < 0) {
            session.stamina = 0;
        }
    } else if (!keepingPressureOn) {
        // The line has gone slack, so the fish gets a breather.
        //
        // Note this is tied to the line actually being slack, NOT simply to
        // letting go of the button. Holding a steady pressure means constantly
        // easing on and off, and if every one of those tiny releases handed
        // stamina back, the high tiers would recover faster than anyone could
        // ever drain them and could not be landed at all.
        session.stamina += session.staminaRecoveryPerSecond * deltaSeconds;
        if (session.stamina > session.maximumStamina) {
            session.stamina = session.maximumStamina;
        }
    }

    // --- Danger -----------------------------------------------------------
    const tooSlack = session.tension < session.bandFloor;
    const tooTight = session.tension > session.bandTop;

    if (tooSlack || tooTight) {
        session.danger += config.dangerFillPerSecond * deltaSeconds;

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
    if (session.stage === "fight" && session.stamina <= 0) {
        session.stage = "land";
        session.landProgress = 0;
    }

    // --- Bringing it in ---------------------------------------------------
    if (session.stage === "land") {
        const tensionIsGood = !tooSlack && !tooTight;

        if (tensionIsGood) {
            session.landProgress += deltaSeconds / session.landSeconds;

            if (session.landProgress >= 1) {
                session.landProgress = 1;
                session.stage = "won";
            }
        }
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

    if (session.failureReason === "snapped") {
        return {
            headline: "You pulled too hard.",
            explanation: "The line went tight and stayed tight, and it parted."
                + " Ease off when the meter climbs past the safe band."
        };
    }

    return {
        headline: "It shook the hook.",
        explanation: "The line went slack long enough for the hook to work loose."
            + " Keep some pressure on, even when the fish is running."
    };
}
