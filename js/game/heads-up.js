// ---------------------------------------------------------------------------
// heads-up.js
// Stage 8 of the encounter: Heads up! (Roadmap 4, phase 60.)
//
// A surprise. At the very start of Rod pull, Wear it out or Reel it in there
// is a small chance the fish does something unexpected and the player has to
// tap at just the right speed for a few seconds. A dial shows how fast they
// are tapping, with the hidden target marked in green but no numbers. While
// the needle sits in the green, a bar fills; fill it before time runs out.
//
// Win: the fish sells for a little more. Lose: a small chance it gets away.
// It is only ever rolled as a stage STARTS, so it never pops up once the fish
// is already caught, and never with Simplified Fights on.
//
// This file holds the rules only. js/ui/minigame-heads-up.js draws it.
// ---------------------------------------------------------------------------

/**
 * Reads the heads_up tuning block out of game_config, with sane fallbacks so
 * a half-written config never stops a cast.
 */
function getHeadsUpConfig(store) {
    const config = store.gameConfig.heads_up || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    const durations = Array.isArray(config.durations_seconds)
        ? config.durations_seconds.filter(seconds => typeof seconds === "number" && seconds > 0)
        : [];

    return {
        triggerChance: numberOr("trigger_chance", 0.15),
        durationsSeconds: durations.length > 0 ? durations : [5, 10, 15],
        targetByRarity: config.target_apm_by_rarity || {},
        defaultTarget: Array.isArray(config.default_target_apm) ? config.default_target_apm : [80, 120],
        repeatStepApm: numberOr("repeat_step_apm", 55),
        requiredShare: numberOr("required_share", 0.45),
        rateWindowSeconds: numberOr("rate_window_seconds", 2),
        rateMinimumWindowSeconds: numberOr("rate_minimum_window_seconds", 1),
        winBonusMin: numberOr("win_bonus_min", 0.02),
        winBonusMax: numberOr("win_bonus_max", 0.06),
        loseEscapeMin: numberOr("lose_escape_min", 0.03),
        loseEscapeMax: numberOr("lose_escape_max", 0.15)
    };
}

/**
 * Does a Heads up! interrupt the stage that is about to start? Never with
 * Simplified Fights on; otherwise heads_up.trigger_chance (15%).
 */
function shouldTriggerHeadsUp(store, gameState) {
    if (gameState.settings && gameState.settings.simplifiedFights) {
        return false;
    }
    return chanceSucceedsFromBag("heads_up_trigger", getHeadsUpConfig(store).triggerChance);
}

/**
 * The hidden target, in taps per minute, as [from, to]: the fish's fight
 * difficulty sets it, reading heads_up.target_apm_by_rarity between the two
 * rarity rows either side (computeFightDifficulty, js/game/fight.js - Angel,
 * 2026-10-11; junk and special items count as 0), and every earlier Heads up! in
 * the same encounter pushes both ends up by repeat_step_apm (55).
 */
function computeHeadsUpTarget(store, catchResult, timesSoFar) {
    const config = getHeadsUpConfig(store);
    const blended = readAlongRarityLadder(store, config.targetByRarity,
        computeFightDifficulty(store, catchResult));
    const base = Array.isArray(blended) && blended.length === 2 ? blended : config.defaultTarget;
    const step = Math.max(0, timesSoFar || 0) * config.repeatStepApm;
    return [base[0] + step, base[1] + step];
}

/**
 * Starts one Heads up! for this encounter. Counts it on the cast session, so
 * the next one in the same encounter aims higher.
 */
function createHeadsUpSession(store, castSession) {
    const config = getHeadsUpConfig(store);
    const timesSoFar = castSession.headsUpCount || 0;
    castSession.headsUpCount = timesSoFar + 1;

    const target = computeHeadsUpTarget(store, castSession.catchResult, timesSoFar);
    const durationSeconds = pickOneFrom(config.durationsSeconds);

    return {
        stage: "tapping",
        targetFrom: target[0],
        targetTo: target[1],
        durationSeconds: durationSeconds,

        // How long the needle has to spend in the green, in seconds.
        fillNeededSeconds: durationSeconds * config.requiredShare,
        filledSeconds: 0,

        elapsedSeconds: 0,
        tapTimes: [],
        config: config
    };
}

/**
 * How fast the player is tapping right now, in taps per minute: the taps in
 * the last rate_window_seconds. Until that much time has gone by, the window
 * is however long it has been - but never shorter than
 * rate_minimum_window_seconds, so two quick first taps cannot spike it.
 */
function computeHeadsUpRate(session) {
    const config = session.config;
    const window = Math.max(config.rateMinimumWindowSeconds,
        Math.min(config.rateWindowSeconds, session.elapsedSeconds));
    const since = session.elapsedSeconds - window;
    let taps = 0;
    for (const tappedAt of session.tapTimes) {
        if (tappedAt > since) {
            taps += 1;
        }
    }
    return taps * 60 / window;
}

function isHeadsUpRateInTarget(session, rate) {
    return rate >= session.targetFrom && rate <= session.targetTo;
}

/**
 * One tap of the action button.
 */
function headsUpTap(session) {
    if (session.stage !== "tapping") {
        return;
    }
    session.tapTimes.push(session.elapsedSeconds);

    // Only the recent taps are ever read; old ones can go.
    const keepAfter = session.elapsedSeconds - session.config.rateWindowSeconds - 1;
    while (session.tapTimes.length > 0 && session.tapTimes[0] < keepAfter) {
        session.tapTimes.shift();
    }
}

/**
 * Moves Heads up! forward by one slice of time. The bar fills while the rate
 * is inside the target. Returns "tapping", "won" or "lost".
 */
function advanceHeadsUp(session, deltaSeconds) {
    if (session.stage !== "tapping") {
        return session.stage;
    }
    session.elapsedSeconds += deltaSeconds;

    if (isHeadsUpRateInTarget(session, computeHeadsUpRate(session))) {
        session.filledSeconds += deltaSeconds;
        if (session.filledSeconds >= session.fillNeededSeconds) {
            session.filledSeconds = session.fillNeededSeconds;
            session.stage = "won";
            return session.stage;
        }
    }

    if (session.elapsedSeconds >= session.durationSeconds) {
        session.stage = "lost";
    }
    return session.stage;
}

/**
 * A won Heads up!: the fish will sell for a random win_bonus_min..max more
 * (2-6%), on top of anything else. Kept on the cast session and applied when
 * the fish is landed (finishCastLanded, js/game/cast.js). Returns the
 * multiplier just won.
 */
function awardHeadsUpWin(store, castSession) {
    const config = getHeadsUpConfig(store);
    const bonus = 1 + randomBetween(config.winBonusMin, config.winBonusMax);
    castSession.headsUpValueBonus = (castSession.headsUpValueBonus || 1) * bonus;
    return bonus;
}

/**
 * A lost Heads up!: a fresh random chance, lose_escape_min..max (3-15%),
 * that the fish gets away. Returns { chance, escaped }.
 */
function rollHeadsUpLoseEscape(store) {
    const config = getHeadsUpConfig(store);
    const chance = randomBetween(config.loseEscapeMin, config.loseEscapeMax);
    return { chance: chance, escaped: chanceSucceedsFromBag("heads_up_escape", chance) };
}
