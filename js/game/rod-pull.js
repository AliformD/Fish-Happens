// ---------------------------------------------------------------------------
// rod-pull.js
// Stage 5 of the encounter: Rod pull. (Roadmap 4, phase 57.)
//
// A row of circles, left to right - three for a common fish, up to seven for
// the rarest. First they flash once in a rhythm. Then a ring closes in on
// each circle in the same rhythm, and the player presses the action button
// the moment each ring lands - pulling on the rod, feeling the fish's power.
//
// This file holds the rules only: the rhythm itself, judging a press, and
// what a miss costs. js/ui/minigame-rod-pull.js draws it.
// ---------------------------------------------------------------------------

/**
 * Reads the rod pull tuning block out of game_config, with sane fallbacks so
 * a half-written config never stops a cast.
 */
function getRodPullConfig(store) {
    const config = store.gameConfig.rod_pull || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    // A [shortest, longest] pair, or the fallback when it is missing or bad.
    function rangeOr(fieldName, fallback) {
        const range = config[fieldName];
        return Array.isArray(range) && range.length === 2
            && typeof range[0] === "number" && typeof range[1] === "number" && range[0] > 0
            ? [Math.min(range[0], range[1]), Math.max(range[0], range[1])]
            : fallback;
    }

    return {
        beatGapEasiestMs: rangeOr("beat_gap_ms_easiest", [1400, 2500]),
        beatGapHardestMs: rangeOr("beat_gap_ms_hardest", [800, 1200]),
        defaultBeats: numberOr("default_beats", 3),
        graceMs: numberOr("grace_ms", 120),
        offBeatMs: numberOr("off_beat_ms", 250),
        approachMs: numberOr("approach_ms", 700),
        breathMs: numberOr("breath_ms", 800),
        firstMissEscape: numberOr("first_miss_escape", 0.25),
        escapePerExtraMiss: numberOr("escape_per_extra_miss", 0.28),
        nonFishCatchAfter: numberOr("non_fish_catch_after", 0.95)
    };
}

/**
 * The range the gaps between this fish's beats are rolled from, in
 * milliseconds: rod_pull.beat_gap_ms_easiest for a common fish, sliding
 * evenly to beat_gap_ms_hardest for a mythic one (computeRarityScore,
 * js/game/fight.js). Junk and special items count as common.
 *
 * Returns [shortest, longest].
 */
function computeRodPullGapRange(store, catchable) {
    const config = getRodPullConfig(store);
    const share = computeRarityScore(store, catchable);
    const easiest = config.beatGapEasiestMs;
    const hardest = config.beatGapHardestMs;
    return [
        easiest[0] + (hardest[0] - easiest[0]) * share,
        easiest[1] + (hardest[1] - easiest[1]) * share
    ];
}

/**
 * The rhythm for one fish: when each beat falls, in milliseconds after the
 * first one (which is always at 0). How many beats comes from the fish's own
 * tier (rod_pull_beats - 3 for common up to 7 for legendary and mythic); the
 * gap before each beat is rolled fresh from computeRodPullGapRange, so the
 * pattern has a real rhythm rather than a metronome, and rarer fish play it
 * faster. (Angel, 2026-10-01.)
 *
 * Returns { offsets } - one number per beat, in order.
 */
function buildRodPullPattern(store, catchable) {
    const config = getRodPullConfig(store);
    const tier = getFightSettings(store, catchable);
    const beatCount = Math.max(1, Math.round(typeof tier.rod_pull_beats === "number"
        ? tier.rod_pull_beats : config.defaultBeats));
    const gapRange = computeRodPullGapRange(store, catchable);

    const offsets = [0];
    for (let index = 1; index < beatCount; index++) {
        offsets.push(offsets[index - 1] + Math.round(randomBetween(gapRange[0], gapRange[1])));
    }
    return { offsets: offsets };
}

/**
 * Judges one press against the beats not yet judged.
 *
 * beatTimes is when each beat falls, on the same clock as pressedAt, and
 * judged says which beats are already done. The press counts against the
 * NEAREST beat still open: within grace_ms either side it is a hit; a little
 * further out (up to off_beat_ms) it is a mistimed press and counts as a
 * miss on that beat; further out than that it is ignored altogether, so a
 * stray tap between beats never costs anything.
 *
 * Returns { beatIndex, result } - result "hit" or "miss" - or null when the
 * press is ignored.
 */
function judgeRodPullPress(store, beatTimes, judged, pressedAt) {
    const config = getRodPullConfig(store);

    let nearestIndex = -1;
    let nearestDistance = Infinity;
    for (let index = 0; index < beatTimes.length; index++) {
        if (judged[index]) {
            continue;
        }
        const distance = Math.abs(pressedAt - beatTimes[index]);
        if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestIndex = index;
        }
    }

    if (nearestIndex === -1 || nearestDistance > config.offBeatMs) {
        return null;
    }
    return { beatIndex: nearestIndex, result: nearestDistance <= config.graceMs ? "hit" : "miss" };
}

/**
 * The beats that have gone by without a press - more than grace_ms past
 * their moment and still not judged. Each one is a miss. Returns their
 * indexes.
 */
function findMissedRodPullBeats(store, beatTimes, judged, now) {
    const config = getRodPullConfig(store);
    const missed = [];
    for (let index = 0; index < beatTimes.length; index++) {
        if (!judged[index] && now > beatTimes[index] + config.graceMs) {
            missed.push(index);
        }
    }
    return missed;
}

/**
 * The chance the fish gets away on a miss. missNumber counts every Rod pull
 * miss in this encounter so far, this one included: the first costs
 * rod_pull.first_miss_escape (25%), and every one after adds
 * escape_per_extra_miss (28%) - 25%, 53%, 81%, then certain.
 */
function computeRodPullMissEscapeChance(store, missNumber) {
    const config = getRodPullConfig(store);
    const count = Math.max(1, missNumber);
    return Math.max(0, Math.min(1, config.firstMissEscape + (count - 1) * config.escapePerExtraMiss));
}

/**
 * The chance the fish is simply caught once the whole rhythm is played:
 * junk and special items use rod_pull.non_fish_catch_after, a fish its own
 * tier's catch_after_rod_pull (95% common and uncommon, 14% rare, 7% epic,
 * never legendary or mythic). Like the hook set, never when the gear is about
 * to fail or the fish outweighs the line.
 */
function computeCatchAfterRodPullChance(store, castSession) {
    const catchResult = castSession.catchResult;
    if (castSession.gearFailure) {
        return 0;
    }
    if (typeof catchResult.sizeInPounds === "number"
        && catchResult.sizeInPounds > computeEffectiveLineStrength(castSession.gear)) {
        return 0;
    }
    if (catchResult.catchable.type !== "fish") {
        return getRodPullConfig(store).nonFishCatchAfter;
    }
    const tier = getFightSettings(store, catchResult.catchable);
    return typeof tier.catch_after_rod_pull === "number" ? tier.catch_after_rod_pull : 0;
}
