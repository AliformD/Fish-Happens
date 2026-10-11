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

    // The note lengths a rhythm is built from - see _comment_rhythm in
    // game_config.json. A broken list falls back to plain eighths and
    // quarters.
    const noteValues = Array.isArray(config.note_values)
        ? config.note_values.filter(note => note && typeof note.beats === "number" && note.beats > 0)
        : [];

    return {
        quarterNoteMsEasiest: numberOr("quarter_note_ms_easiest", 1200),
        quarterNoteMsHardest: numberOr("quarter_note_ms_hardest", 600),
        gapMsMin: numberOr("gap_ms_min", 300),
        gapMsMax: numberOr("gap_ms_max", 1200),
        noteValues: noteValues.length > 0 ? noteValues : [
            { name: "eighth", beats: 0.5, weight_easiest: 1, weight_hardest: 1 },
            { name: "quarter", beats: 1, weight_easiest: 1, weight_hardest: 1 }
        ],
        defaultBeats: numberOr("default_beats", 3),
        graceMs: numberOr("grace_ms", 120),
        perfectMs: numberOr("perfect_ms", 0),
        offBeatMs: numberOr("off_beat_ms", 250),
        approachMs: numberOr("approach_ms", 700),
        breathMs: numberOr("breath_ms", 800),
        firstMissEscape: numberOr("first_miss_escape", 0.25),
        escapePerExtraMiss: numberOr("escape_per_extra_miss", 0.28),
        nonFishCatchAfter: numberOr("non_fish_catch_after", 0.95),
        hitPitchSteps: Array.isArray(config.hit_pitch_steps)
            ? config.hit_pitch_steps.filter(step => typeof step === "number" && isFinite(step))
            : []
    };
}

/**
 * How many semitones to raise the hit sound for one good press, so a run
 * of good presses climbs a scale (Angel, 2026-10-04). hitsInARow counts this
 * press: 1 is the first good press, 2 the next... A miss starts the count
 * over. Past the end of rod_pull.hit_pitch_steps the pitch stays on the top
 * note rather than climbing forever. No list (or an empty one) means 0 -
 * every hit at its normal pitch, as before.
 */
function computeRodPullHitPitchStep(store, hitsInARow) {
    const steps = getRodPullConfig(store).hitPitchSteps;
    if (steps.length === 0 || !(hitsInARow >= 1)) {
        return 0;
    }
    return steps[Math.min(Math.floor(hitsInARow), steps.length) - 1];
}

/**
 * The rhythm a fish plays its Rod pull in: its tempo, and the note lengths
 * its gaps can be, each with the weight it is picked by. A fish at fight
 * difficulty 0 plays at rod_pull.quarter_note_ms_easiest and one at 1 at
 * quarter_note_ms_hardest, sliding evenly in between (computeFightDifficulty,
 * js/game/fight.js - mostly how big it is for its kind, then its rarity;
 * Angel, 2026-10-11); each note's weight slides the same way. Notes that come
 * out shorter than gap_ms_min or longer than gap_ms_max at this tempo, or
 * that have no weight for this fish, are left out. Junk and special items
 * count as difficulty 0. (Angel, 2026-10-01.)
 *
 * Returns { quarterNoteMs, choices: [{ name, ms, weight }] }.
 */
function computeRodPullRhythm(store, catchResult) {
    const config = getRodPullConfig(store);
    const share = computeFightDifficulty(store, catchResult);
    const slide = (from, to) => from + (to - from) * share;
    const quarterNoteMs = slide(config.quarterNoteMsEasiest, config.quarterNoteMsHardest);

    const choices = [];
    for (const note of config.noteValues) {
        const ms = Math.round(note.beats * quarterNoteMs);
        const weight = slide(
            typeof note.weight_easiest === "number" ? note.weight_easiest : 1,
            typeof note.weight_hardest === "number" ? note.weight_hardest : 1);
        if (ms >= config.gapMsMin && ms <= config.gapMsMax && weight > 0) {
            choices.push({ name: note.name || String(note.beats), ms: ms, weight: weight });
        }
    }

    // Nothing fits at all (a badly edited config): one plain gap at the tempo,
    // kept inside the limits.
    if (choices.length === 0) {
        choices.push({ name: "quarter", weight: 1,
            ms: Math.round(Math.max(config.gapMsMin, Math.min(config.gapMsMax, quarterNoteMs))) });
    }
    return { quarterNoteMs: quarterNoteMs, choices: choices };
}

/**
 * Picks one gap from the rhythm's choices by weight, leaving out any length
 * in notAllowed.
 */
function pickRodPullGap(choices, notAllowed) {
    const allowed = choices.filter(choice => notAllowed.indexOf(choice.ms) === -1);
    const pool = allowed.length > 0 ? allowed : choices;
    let total = 0;
    for (const choice of pool) {
        total += choice.weight;
    }
    let roll = randomBetween(0, total);
    for (const choice of pool) {
        roll -= choice.weight;
        if (roll <= 0) {
            return choice.ms;
        }
    }
    return pool[pool.length - 1].ms;
}

/**
 * The rhythm for one fish: when each beat falls, in milliseconds after the
 * first one (which is always at 0). How many beats is rod_pull_beats, blended
 * by the fish's fight difficulty (getCatchFightSettings, js/game/fight.js -
 * 3 at the easiest up to 7 for the hardest). The
 * gaps are note lengths from computeRodPullRhythm - eighth, eighth, quarter
 * and so on - so the player has to read each pattern rather than tap along
 * to a steady beat. The same gap never comes three times running, and every
 * pattern has at least two different gaps in it. (Angel, 2026-10-01.)
 *
 * Returns { offsets } - one number per beat, in order.
 */
function buildRodPullPattern(store, catchResult) {
    const config = getRodPullConfig(store);
    const tier = getCatchFightSettings(store, catchResult);
    const beatCount = Math.max(1, Math.round(typeof tier.rod_pull_beats === "number"
        ? tier.rod_pull_beats : config.defaultBeats));
    const choices = computeRodPullRhythm(store, catchResult).choices;

    const gaps = [];
    for (let index = 1; index < beatCount; index++) {
        const notAllowed = [];
        const count = gaps.length;

        // Not three of the same gap in a row...
        if (count >= 2 && gaps[count - 1] === gaps[count - 2]) {
            notAllowed.push(gaps[count - 1]);
        }
        // ...and the last gap makes sure the pattern is never all one length.
        if (index === beatCount - 1 && count >= 1 && gaps.every(gap => gap === gaps[0])) {
            notAllowed.push(gaps[0]);
        }
        gaps.push(pickRodPullGap(choices, notAllowed));
    }

    const offsets = [0];
    for (const gap of gaps) {
        offsets.push(offsets[offsets.length - 1] + gap);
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
 * A hit within perfect_ms of the beat is also marked perfect (Angel,
 * 2026-10-11). Perfect is only how it looks and sounds - it counts exactly
 * like any other hit.
 *
 * Returns { beatIndex, result, perfect } - result "hit" or "miss" - or null
 * when the press is ignored.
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
    const hit = nearestDistance <= config.graceMs;
    return {
        beatIndex: nearestIndex,
        result: hit ? "hit" : "miss",
        perfect: hit && nearestDistance <= config.perfectMs
    };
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
 * junk and special items use rod_pull.non_fish_catch_after. A fish is caught
 * here only when it plays a single minigame (computeFightSteps,
 * js/game/fight.js - Angel, 2026-10-11), so for a fish this is 1 or 0. Like
 * the hook set, never when the gear is about to fail or the fish outweighs
 * the line.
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
    return computeFightSteps(store, castSession) <= 1 ? 1 : 0;
}

/**
 * Decides whether the fish is caught once the whole rhythm is played. Junk
 * and special items roll their chance from a marble bag; a fish's answer is
 * already settled by its size and rarity.
 */
function decideCatchAfterRodPull(store, castSession) {
    if (castSession.catchResult.catchable.type === "fish") {
        return computeCatchAfterRodPullChance(store, castSession) >= 1;
    }
    return chanceSucceedsFromBag("catch_after_rod_pull", computeCatchAfterRodPullChance(store, castSession));
}
