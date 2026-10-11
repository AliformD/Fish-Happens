// ---------------------------------------------------------------------------
// simulate-encounter.mjs
// Plays thousands of fishing encounters with computer "players" and prints a
// catch-rate table by rarity. (Roadmap 4, phase 61.)
//
// HOW TO RUN IT:
//   node tools/simulate-encounter.mjs
//   node tools/simulate-encounter.mjs --encounters=4000
//   node tools/simulate-encounter.mjs --lb=12
//   node tools/simulate-encounter.mjs --drag=0.9   (drag set to 90% of the reel)
//   node tools/simulate-encounter.mjs --size=0.9   (every fish 90% of the way up
//                                                   its species' size range)
//
// Each encounter starts at the bite and runs the REAL rules of every stage
// after it: Fish Happens (the hook set), Rod pull, Wear it out, Reel it in,
// and any Heads up! that interrupts them. Only the player is pretend. Three
// kinds of player take part:
//
//   skilled - quick, accurate, eases off when the fish runs, and stops
//             tapping the moment a jump or dive is announced
//   average - a little slower and less precise at everything
//   sloppy  - late and wobbly, never eases off for a run, and keeps tapping
//             for a moment after a jump or dive starts
//
// Every catch is a fish of --lb pounds (5 by default), on a sound setup for it
// (a 50lb rod, 30lb line, a 20lb-drag reel set to 60% of the fish's weight,
// or to --drag of the reel's 20lb if given - the same drag runs Wear it out
// and Reel it in),
// so gear failure never decides anything here - that has its own lessons.
// How big it is FOR ITS KIND is rolled the game's own way (catch.size_bands),
// unless --size fixes it - that, with its rarity, sets its fight difficulty
// and how many minigames it plays (fight_difficulty in game_config.json).
// Its aggression is its tier's own, plus what size and luck add in the game.
//
// What comes out is what the numbers in data/difficulty_tiers.json and
// data/game_config.json actually produce - the way to check a tuning change.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore, createNewGameState,
    getFightSettings, buildHooksetBar, judgeHooksetBar, rollHooksetMissEscape, decideCatchAfterHookset,
    buildRodPullPattern, computeRodPullMissEscapeChance, decideCatchAfterRodPull, getRodPullConfig,
    rollSize, computeFightSteps,
    createFightSession, advanceFight,
    createReelInSession, advanceReelIn, reelInTap,
    shouldTriggerHeadsUp, createHeadsUpSession, headsUpTap, advanceHeadsUp, rollHeadsUpLoseEscape
} = api;

function readArguments() {
    const values = {};
    for (const argument of process.argv.slice(2)) {
        const match = argument.match(/^--([a-z_]+)=(.+)$/);
        if (match) {
            values[match[1]] = match[2];
        }
    }
    return values;
}

const settings = readArguments();
const ENCOUNTERS = Number(settings.encounters) || 2000;
const FISH_LB = Number(settings.lb) || 5;
const FRAME = 1 / 60;
const FIXED_SIZE = settings.size !== undefined ? Math.max(0, Math.min(1, Number(settings.size))) : null;
const DRAG_LB = settings.drag ? Math.max(0.1, Math.min(1, Number(settings.drag))) * 20 : Math.min(20, FISH_LB * 0.6);

const loadResult = loadAllContentFiles();
const validationResult = validateAllContent(loadResult.rawFiles, loadResult.loadProblems);
const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);
const gameState = createNewGameState(store);

const gear = {
    rod:  { id: "sim_rod", name: "Sim Rod", max_fish_lb: 50, hookset_window_mod: 0 },
    reel: { id: "sim_reel", name: "Sim Reel", drag_lb: 20, retrieve_speed: 1 },
    line: { id: "sim_line", name: "Sim Line", strength_lb: 30, visibility: 3, tension_forgiveness: 1 },
    bait: null, lure: null, rig: null
};

// How each kind of player plays, stage by stage.
const PLAYERS = {
    skilled: { hooksetErrorMs: 45, beatErrorMs: 40, fightLagFrames: 3, easesOffRuns: true,
               tapsPerSecond: 7, eventReactionSeconds: 0.2, headsUpRateError: 0.05 },
    average: { hooksetErrorMs: 90, beatErrorMs: 75, fightLagFrames: 8, easesOffRuns: true,
               tapsPerSecond: 6, eventReactionSeconds: 0.45, headsUpRateError: 0.12 },
    sloppy:  { hooksetErrorMs: 170, beatErrorMs: 120, fightLagFrames: 15, easesOffRuns: false,
               tapsPerSecond: 5, eventReactionSeconds: 0.7, headsUpRateError: 0.25 }
};

function gaussian() {
    let u = 0, v = 0;
    while (u === 0) { u = Math.random(); }
    while (v === 0) { v = Math.random(); }
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// --- One stage at a time ---------------------------------------------------

/** Plays a Heads up!; returns { stage: "won"/"lost", seconds }. */
function playHeadsUp(castSession, player) {
    const session = createHeadsUpSession(store, castSession);
    const aim = (session.targetFrom + session.targetTo) / 2 * (1 + gaussian() * player.headsUpRateError);
    const gap = 60 / Math.max(10, aim);
    let nextTapAt = 0;
    while (session.stage === "tapping") {
        if (session.elapsedSeconds >= nextTapAt) {
            headsUpTap(session);
            nextTapAt += gap * (1 + gaussian() * 0.05);
        }
        advanceHeadsUp(session, FRAME);
    }
    return { stage: session.stage, seconds: session.elapsedSeconds };
}

/**
 * Gives a Heads up! its chance before a stage. Returns "escaped" if the fish
 * got away during it, otherwise null.
 */
function maybeHeadsUp(castSession, player, tally) {
    if (!shouldTriggerHeadsUp(store, gameState)) {
        return null;
    }
    const result = playHeadsUp(castSession, player);
    tally.seconds += result.seconds;
    tally.headsUps += 1;
    if (result.stage === "won") {
        tally.headsUpWins += 1;
        return null;
    }
    if (rollHeadsUpLoseEscape(store).escaped) {
        tally.escapedAt.headsUp += 1;
        return "escaped";
    }
    return null;
}

function playRodPull(castSession, player, tally) {
    const pattern = buildRodPullPattern(store, castSession.catchResult);
    const graceMs = getRodPullConfig(store).graceMs;
    tally.seconds += (pattern.offsets[pattern.offsets.length - 1] * 2 + 1500) / 1000;
    let misses = 0;
    for (let beat = 0; beat < pattern.offsets.length; beat++) {
        if (Math.abs(gaussian() * player.beatErrorMs) > graceMs) {
            misses += 1;
            if (Math.random() < computeRodPullMissEscapeChance(store, misses)) {
                tally.escapedAt.rodPull += 1;
                return "escaped";
            }
        }
    }
    return decideCatchAfterRodPull(store, castSession) ? "caught" : "on";
}

function playWearItOut(castSession, quality, player, tally) {
    const session = createFightSession(store, castSession.catchResult, gear, castSession.plan,
        quality, 0, null, DRAG_LB);
    const seen = [];
    let elapsed = 0;
    while (session.stage === "fight" && elapsed < 180) {
        seen.push({ tension: session.tension, running: session.running > 0 });
        const view = seen[Math.max(0, seen.length - 1 - player.fightLagFrames)];
        const easing = view.running && player.easesOffRuns;
        const aim = session.bandFloor + (session.bandTop - session.bandFloor) * (easing ? 0.25 : 0.5);
        advanceFight(session, FRAME, { pulling: view.tension < aim });
        elapsed += FRAME;
    }
    tally.seconds += elapsed;
    return session.stage === "spent" ? "spent" : "lost";
}

function playReelIn(castSession, quality, player, tally) {
    const session = createReelInSession(store, castSession.catchResult, gear, quality, DRAG_LB);
    const gap = 1 / player.tapsPerSecond;
    let elapsed = 0, sinceTap = gap, eventAge = 0;
    while (session.stage === "reeling" && elapsed < 180) {
        advanceReelIn(session, FRAME);
        elapsed += FRAME;
        sinceTap += FRAME;
        eventAge = session.event ? eventAge + FRAME : 0;
        const handsOff = session.event !== null && eventAge >= player.eventReactionSeconds;
        if (session.stage === "reeling" && !handsOff && sinceTap >= gap
            && session.marker < session.bandCenter + 0.03) {
            reelInTap(session);
            sinceTap = gap * gaussian() * 0.1;
        }
    }
    tally.seconds += elapsed;
    return session.stage;
}

/**
 * One whole encounter, from the bite. Returns "caught", "escaped" (off the
 * hook) or "lost" (the fight went wrong - snapped or slack line).
 */
function playEncounter(rarity, player, tally) {
    const catchable = { id: "sim_" + rarity, name: "Sim " + rarity, type: "fish", rarity: rarity, family: "sim" };
    const tier = getFightSettings(store, catchable);
    const aggression = Math.max(0, Math.min(1, (tier.aggression || 0.3) + Math.random() * 0.2
        + (Math.random() - 0.5) * 0.2));
    const fractionOfRange = FIXED_SIZE !== null ? FIXED_SIZE
        : rollSize({ size_lb: { min: 0, max: 1 } }, store.gameConfig.catch).fractionOfRange;
    const castSession = {
        catchResult: { catchable: catchable, sizeInPounds: FISH_LB, aggression: aggression,
            fractionOfRange: Math.min(1, fractionOfRange) },
        gear: gear,
        gearFailure: null,
        plan: { style: "tension", wearOut: true }
    };
    tally.steps[computeFightSteps(store, castSession)] += 1;

    // Fish Happens: stop the bar on the perfect strip, give or take.
    const bar = buildHooksetBar(store, gameState, gear, catchable, castSession.catchResult);
    const aimAt = (bar.perfectFrom + bar.perfectTo) / 2;
    const quality = judgeHooksetBar(bar, aimAt + gaussian() * player.hooksetErrorMs / bar.fillMs);
    tally.seconds += 1.5;
    let hookQuality = quality === "perfect" ? "perfect" : "normal";
    if (quality === "missed") {
        tally.hooksetMisses += 1;
        if (rollHooksetMissEscape(store, castSession.catchResult)) {
            tally.escapedAt.hook += 1;
            return "escaped";
        }
    } else {
        if (quality === "perfect") { tally.perfects += 1; }
        if (decideCatchAfterHookset(store, castSession)) {
            return "caught";
        }
    }

    if (maybeHeadsUp(castSession, player, tally)) { return "escaped"; }
    const rodPull = playRodPull(castSession, player, tally);
    if (rodPull !== "on") { return rodPull; }

    if (computeFightSteps(store, castSession) >= 3) {
        if (maybeHeadsUp(castSession, player, tally)) { return "escaped"; }
        if (playWearItOut(castSession, hookQuality, player, tally) === "lost") { return "lost"; }
    }

    if (maybeHeadsUp(castSession, player, tally)) { return "escaped"; }
    if (playReelIn(castSession, hookQuality, player, tally) === "won") {
        return "caught";
    }
    tally.escapedAt.reelIn += 1;
    return "escaped";
}

// --- The table -------------------------------------------------------------

const percent = (part, whole) => (whole > 0 ? (100 * part / whole).toFixed(0) + "%" : "-");
const pad = (text, width) => String(text).padEnd(width);
const padLeft = (text, width) => String(text).padStart(width);

console.log("");
console.log("Fish Happens - encounter simulator");
console.log(ENCOUNTERS + " encounters per rarity per player, a " + FISH_LB + "lb fish on a sound setup, "
    + (FIXED_SIZE !== null ? Math.round(FIXED_SIZE * 100) + "% of the way up its size range." : "its size for its kind rolled as in the game."));
console.log("Caught / escaped (off the hook) / lost (the fight went wrong); how often the hook set was");
console.log("perfect; Heads up! wins out of those that came up; average seconds of play per encounter.");
console.log("minigames: how many fish were set to play 0 / 1 / 2 / 3 minigames after the hook set.");

for (const playerName of Object.keys(PLAYERS)) {
    const player = PLAYERS[playerName];
    console.log("");
    console.log(playerName.toUpperCase() + " player");
    console.log(pad("rarity", 11) + padLeft("caught", 8) + padLeft("escaped", 9) + padLeft("lost", 7)
        + padLeft("perfect", 9) + padLeft("heads up", 12) + padLeft("seconds", 9) + padLeft("minigames 0/1/2/3", 18));
    for (const rarity of store.vocabulary.rarities) {
        const outcomes = { caught: 0, escaped: 0, lost: 0 };
        const tally = { seconds: 0, perfects: 0, hooksetMisses: 0, headsUps: 0, headsUpWins: 0,
            escapedAt: { hook: 0, rodPull: 0, headsUp: 0, reelIn: 0 }, steps: [0, 0, 0, 0] };
        for (let index = 0; index < ENCOUNTERS; index++) {
            outcomes[playEncounter(rarity, player, tally)] += 1;
        }
        console.log(pad(rarity, 11)
            + padLeft(percent(outcomes.caught, ENCOUNTERS), 8)
            + padLeft(percent(outcomes.escaped, ENCOUNTERS), 9)
            + padLeft(percent(outcomes.lost, ENCOUNTERS), 7)
            + padLeft(percent(tally.perfects, ENCOUNTERS), 9)
            + padLeft(tally.headsUpWins + "/" + tally.headsUps, 12)
            + padLeft((tally.seconds / ENCOUNTERS).toFixed(1), 9)
            + padLeft(tally.steps.map(count => percent(count, ENCOUNTERS)).join("/"), 18)
            + "   escaped at: hook set " + percent(tally.escapedAt.hook, ENCOUNTERS)
            + ", rod pull " + percent(tally.escapedAt.rodPull, ENCOUNTERS)
            + ", heads up " + percent(tally.escapedAt.headsUp, ENCOUNTERS)
            + ", reel in " + percent(tally.escapedAt.reelIn, ENCOUNTERS));
    }
}
console.log("");
