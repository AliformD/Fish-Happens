// ---------------------------------------------------------------------------
// check-targeting.mjs
// "If I fish exactly the way this fish likes, how often does it bite?"
// (Angel, 2026-10-04.)
//
// HOW TO RUN IT:
//   node tools/check-targeting.mjs               the problems only
//   node tools/check-targeting.mjs --all         every fish, one line each
//   node tools/check-targeting.mjs --casts=4000  more casts per fish (slower, steadier)
//   node tools/check-targeting.mjs --fish=walleye,moonlit_gar
//
// For every rare, epic, legendary and mythic fish, at every place it lives,
// this builds its perfect_setup (the first choice in each field) and casts
// with it many times through the real bite code - rollEncounterSpawn in
// js/game/bite.js - at a time, weather and season the fish is happy with,
// with a rod that reaches its depth and can feel and hold it, a line strong
// and quiet enough, and a boat if the depth needs one.
//
// It compares how often the fish bit with game_config targeting.
// one_in_by_rarity (rare 1 in 3, epic 1 in 20...) and flags:
//   OFF TARGET  - more than 40% away from the target either way.
//   NO SETUP    - the fish has no perfect_setup, so it can't be targeted.
//   CAN'T BUILD - its perfect_setup can't be fished there at all (wrong
//                 tags, a depth the rig can't reach, and so on).
//
// The numbers are bites per cast, before the fight - some still get away.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore, createNewGameState,
    rollEncounterSpawn, buildConditionSet, findBiteRefusal, requirementsAt, findById
} = api;

const options = {};
for (const argument of process.argv.slice(2)) {
    const match = argument.match(/^--([a-z_]+)(?:=(.+))?$/);
    if (match) { options[match[1]] = match[2] === undefined ? true : match[2]; }
}
const castCount = Number(options.casts || 1500);
const onlyFish = typeof options.fish === "string" ? options.fish.split(",") : null;
const tolerance = 0.4;

const loadResult = loadAllContentFiles();
const validation = validateAllContent(loadResult.rawFiles, dataFileProblems.concat(loadResult.loadProblems));
const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);
const oneInByRarity = (store.gameConfig.targeting || {}).one_in_by_rarity || {};

function firstOf(value) {
    return Array.isArray(value) ? value[0] : value;
}

/** The fish's perfect_setup turned into bait, lure, rig and depth. */
function hookAndRig(fish) {
    const setup = fish.perfect_setup;
    const hookId = firstOf(setup.hook) || firstOf(setup.bait) || firstOf(setup.lure);
    const hookItem = hookId ? findById(store, hookId) : null;
    return {
        bait: hookItem && store.lists.baits.includes(hookItem) ? hookItem : (setup.bait ? findById(store, firstOf(setup.bait)) : null),
        lure: hookItem && store.lists.lures.includes(hookItem) ? hookItem : (setup.lure ? findById(store, firstOf(setup.lure)) : null),
        rig: setup.rig ? findById(store, firstOf(setup.rig)) : null,
        rod: setup.rod ? findById(store, firstOf(setup.rod)) : null,
        line: setup.line ? findById(store, firstOf(setup.line)) : null,
        depth: firstOf(setup.depth) || null
    };
}

/** A rod, reel and line that can land a typical one of this fish. */
function pickRodReelLine(fish, requires, wanted) {
    const typicalLb = fish.size_lb ? fish.size_lb.min + (fish.size_lb.max - fish.size_lb.min) * 0.45 : 1;
    const rod = wanted.rod || store.lists.rods
        .filter(entry => (entry.min_fish_lb || 0) <= (fish.size_lb ? fish.size_lb.min : 0)
            && (entry.max_fish_lb || 0) >= typicalLb)
        .sort((a, b) => a.max_fish_lb - b.max_fish_lb)[0] || store.lists.rods[0];
    const visibilityLimit = typeof requires.max_line_visibility === "number" ? requires.max_line_visibility : 5;
    const line = wanted.line || store.lists.lines
        .filter(entry => (entry.visibility || 5) <= visibilityLimit
            && entry.strength_lb >= Math.max(requires.min_line_lb || 0, typicalLb))
        .sort((a, b) => a.strength_lb - b.strength_lb)[0]
        || store.lists.lines.slice().sort((a, b) => (a.visibility || 5) - (b.visibility || 5))[0];
    const reel = store.lists.reels.slice().sort((a, b) => (b.drag_lb || 0) - (a.drag_lb || 0))[0];
    return { rod, reel, line };
}

/** Measures one fish at one place. Returns a row for the report. */
function measure(fish, locationId) {
    const requires = requirementsAt(fish, locationId) || {};
    const wanted = hookAndRig(fish);
    const gear = Object.assign({ bait: wanted.bait, lure: wanted.lure, rig: wanted.rig },
        pickRodReelLine(fish, requires, wanted));

    const gameState = createNewGameState(store);
    const world = Object.assign({}, gameState.world, {
        location: locationId,
        depth: wanted.depth || (requires.depth || ["mid"])[0],
        time: (requires.time || ["day"])[0],
        weather: (requires.weather || ["clear"])[0],
        season: (requires.seasons || ["summer"])[0],
        ownsBoat: true
    });

    const conditions = buildConditionSet(store, gear, world);
    if (wanted.depth && conditions.depth !== wanted.depth) {
        return { problem: "CAN'T BUILD", why: "the setup reaches " + conditions.depth + ", not " + wanted.depth };
    }
    const refusal = findBiteRefusal(store, gear, conditions, fish, null);
    if (refusal !== null) {
        return { problem: "CAN'T BUILD", why: "it refuses its own perfect setup (" + refusal + ")" };
    }

    let bites = 0;
    for (let index = 0; index < castCount; index++) {
        const spawn = rollEncounterSpawn(store, gear, world, gameState);
        if (spawn.hooked && spawn.hooked.catchable.id === fish.id) {
            bites += 1;
        }
    }
    const oneIn = oneInByRarity[fish.rarity];
    const rate = bites / castCount;
    const ratio = rate * oneIn;
    const setupWords = [wanted.bait || wanted.lure, wanted.rig].filter(Boolean).map(item => item.name)
        .concat(wanted.depth ? [wanted.depth] : []).join(" + ");
    return {
        problem: Math.abs(ratio - 1) > tolerance ? "OFF TARGET" : null,
        why: "1 in " + (bites > 0 ? Math.round(1 / rate) : "never") + " (target 1 in " + oneIn + ")",
        setup: setupWords + ", " + world.time + ", " + world.weather + ", " + world.season
    };
}

const fishToCheck = store.lists.fish.filter(fish => typeof oneInByRarity[fish.rarity] === "number"
    && (!onlyFish || onlyFish.includes(fish.id)));

const rows = [];
for (const fish of fishToCheck) {
    if (!fish.perfect_setup) {
        rows.push({ fish, locationId: "-", problem: "NO SETUP", why: "no perfect_setup" });
        continue;
    }
    for (const locationId of (fish.requires && fish.requires.locations) || []) {
        rows.push(Object.assign({ fish, locationId }, measure(fish, locationId)));
    }
}

const shown = options.all ? rows : rows.filter(row => row.problem);
for (const row of shown) {
    console.log((row.problem || "ok").padEnd(12) + (row.fish.rarity).padEnd(10)
        + (row.fish.id).padEnd(28) + (row.locationId).padEnd(22) + row.why
        + (row.setup ? "   [" + row.setup + "]" : ""));
}

const counts = {};
for (const row of rows) {
    counts[row.problem || "ok"] = (counts[row.problem || "ok"] || 0) + 1;
}
console.log("\n" + fishToCheck.length + " fish, " + rows.length + " fish-and-place checks, "
    + castCount + " casts each: " + Object.entries(counts).map(([key, count]) => count + " " + key).join(", "));
