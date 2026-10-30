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
//   node tools/check-targeting.mjs --why        also name what else bit instead
//
// For every rare, epic, legendary and mythic fish, at every place it lives,
// this builds its perfect_setup (the first choice in each field) and casts
// with it many times through the real bite code - rollEncounterSpawn in
// js/game/bite.js - at a time, weather and season the fish is happy with,
// with a rod that reaches its depth and can feel and hold it, a line strong
// and quiet enough, and a boat if the depth needs one.
//
// It compares how often the fish bit with game_config targeting.
// full_match_one_in_by_rarity (or one_in_by_rarity for a rarity it leaves
// out) - the odds for a player who fishes exactly a fish's way in its
// conditions - and flags:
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
const fullMatchOneInByRarity = (store.gameConfig.targeting || {}).full_match_one_in_by_rarity || {};
const noCeilingRarities = (store.gameConfig.targeting || {}).no_ceiling_rarities || [];

function listOf(value) {
    return value === undefined ? [] : (Array.isArray(value) ? value : [value]);
}

/**
 * The fish's perfect_setup turned into bait, lure, rig and depth at one
 * place: for each field, the first choice the fish actually takes there.
 */
function hookAndRig(fish, requires, depthIndex) {
    const setup = fish.perfect_setup;
    const takes = item => item && (!requires.bait_tags
        || (item.tags || []).some(tag => requires.bait_tags.includes(tag)));
    // A fish can favour a bait, a lure, or both (Angel, 2026-10-17); an old
    // "hook" field names either.
    const hookItems = listOf(setup.hook).concat(listOf(setup.bait), listOf(setup.lure))
        .map(id => findById(store, id)).filter(Boolean);
    const baitItems = hookItems.filter(item => store.lists.baits.includes(item));
    const lureItems = hookItems.filter(item => store.lists.lures.includes(item));
    const favouriteBait = baitItems.find(takes) || baitItems[0] || null;
    const favouriteLure = lureItems.find(takes) || lureItems[0] || null;
    const rigs = listOf(setup.rig).map(id => findById(store, id)).filter(Boolean);
    const rig = rigs.find(entry => !requires.rig_tags
        || (entry.tags || []).some(tag => requires.rig_tags.includes(tag))) || rigs[0] || null;
    const depths = listOf(setup.depth).filter(depth => !requires.depth || requires.depth.includes(depth));
    return {
        bait: setup.bait !== undefined || !favouriteLure ? favouriteBait : null,
        lure: setup.lure !== undefined || !favouriteBait ? favouriteLure : null,
        rig: rig,
        rod: setup.rod ? findById(store, listOf(setup.rod)[0]) : null,
        line: setup.line ? findById(store, listOf(setup.line)[0]) : null,
        depth: depths[depthIndex || 0] || null,
        depthChoices: depths.length
    };
}

/** A rod, reel and line that can land a typical one of this fish. */
function pickRodReelLine(fish, requires, wanted) {
    const typicalLb = fish.size_lb ? fish.size_lb.min + (fish.size_lb.max - fish.size_lb.min) * 0.45 : 1;
    const holds = entry => (entry.min_fish_lb || 0) <= (fish.size_lb ? fish.size_lb.min : 0)
        && (entry.max_fish_lb || 0) >= typicalLb;
    const reaches = entry => !wanted.depth || (entry.depth_reach || []).includes(wanted.depth);
    const lightestFirst = (a, b) => a.max_fish_lb - b.max_fish_lb;
    const rod = wanted.rod || store.lists.rods.filter(entry => holds(entry) && reaches(entry)).sort(lightestFirst)[0]
        || store.lists.rods.filter(holds).sort(lightestFirst)[0] || store.lists.rods[0];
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
function measure(fish, locationId, depthIndex) {
    const requires = requirementsAt(fish, locationId) || {};
    const wanted = hookAndRig(fish, requires, depthIndex);
    const gear = Object.assign({ bait: wanted.bait, lure: wanted.lure, rig: wanted.rig },
        pickRodReelLine(fish, requires, wanted));

    const gameState = createNewGameState(store);
    const world = Object.assign({}, gameState.world, {
        location: locationId,
        depth: wanted.depth || (requires.depth || ["mid"])[0],
        time: listOf(fish.perfect_setup.time)[0] || (requires.time || ["day"])[0],
        weather: listOf(fish.perfect_setup.weather)[0] || (requires.weather || ["clear"])[0],
        season: (requires.seasons || ["summer"])[0],
        ownsBoat: true,
        boatSize: Infinity
    });

    const conditions = buildConditionSet(store, gear, world);
    if (wanted.depth && conditions.depth !== wanted.depth) {
        // A list of depths only needs one that works here.
        if ((depthIndex || 0) + 1 < wanted.depthChoices) {
            return measure(fish, locationId, (depthIndex || 0) + 1);
        }
        return { problem: "CAN'T BUILD", why: "the setup reaches " + conditions.depth + ", not " + wanted.depth };
    }
    const refusal = findBiteRefusal(store, gear, conditions, fish, null);
    if (refusal !== null) {
        return { problem: "CAN'T BUILD", why: "it refuses its own perfect setup (" + refusal + ")" };
    }

    let bites = 0;
    const otherBites = {};
    const ownRefusals = {};
    for (let index = 0; index < castCount; index++) {
        const spawn = rollEncounterSpawn(store, gear, world, gameState);
        for (const passer of spawn.passers || []) {
            if (passer.catchable.id === fish.id && passer.refusal) {
                ownRefusals[passer.refusal] = (ownRefusals[passer.refusal] || 0) + 1;
            }
        }
        if (spawn.hooked && spawn.hooked.catchable.id === fish.id) {
            bites += 1;
        } else {
            const otherId = spawn.hooked ? spawn.hooked.catchable.id : "(nothing)";
            otherBites[otherId] = (otherBites[otherId] || 0) + 1;
        }
    }
    const instead = Object.entries(otherBites).sort((a, b) => b[1] - a[1]).slice(0, 4)
        .map(([otherId, count]) => otherId + " " + Math.round(count / castCount * 100) + "%").join(", ")
        + (Object.keys(ownRefusals).length ? "; it refused: " + JSON.stringify(ownRefusals) : "");
    const oneIn = fullMatchOneInByRarity[fish.rarity] || oneInByRarity[fish.rarity];
    const rate = bites / castCount;
    const ratio = rate * oneIn;
    const setupWords = [wanted.bait || wanted.lure, wanted.rig].filter(Boolean).map(item => item.name)
        .concat(wanted.depth ? [wanted.depth] : []).join(" + ");
    return {
        // A rarity with no ceiling (targeting.no_ceiling_rarities) is only
        // lifted to its target, so biting more often than that is fine.
        problem: Math.abs(ratio - 1) > tolerance
            && !(ratio > 1 && noCeilingRarities.includes(fish.rarity)) ? "OFF TARGET" : null,
        why: "1 in " + (bites > 0 ? Math.round(1 / rate) : "never") + " (target 1 in " + oneIn + ")",
        setup: setupWords + ", " + world.time + ", " + world.weather + ", " + world.season
            + ", " + gear.rod.id + (options.why ? "; instead: " + instead : "")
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
