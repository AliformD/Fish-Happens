// ---------------------------------------------------------------------------
// simulate.mjs
// Casts a few thousand times and prints what came up.
//
// HOW TO RUN IT:
//   node tools/simulate.mjs
//   node tools/simulate.mjs --casts=20000
//   node tools/simulate.mjs --time=night --weather=fog --depth=deep
//   node tools/simulate.mjs --bait=minnow_bucket --line=braid_20 --rod=heavy_surf_rod
//
// This is how you answer questions like "is the legendary too rare?" or
// "does anything actually bite at night?" in a few seconds instead of an hour
// of tapping CAST. It runs the real engine, so what it prints is what the game
// will do.
// ---------------------------------------------------------------------------

import "./node-environment.mjs";

const { loadAllContentFiles } = await import("../js/data/loader.js");
const { validateAllContent } = await import("../js/data/validator.js");
const { buildContentStore } = await import("../js/data/content.js");
const { createNewGameState } = await import("../js/game/state.js");
const { ensureFreeBaitAvailable } = await import("../js/game/inventory.js");
const { performCast } = await import("../js/game/cast.js");
const { previewPool } = await import("../js/engine/catch-engine.js");
const { resolveSetupGear } = await import("../js/engine/conditions.js");

const ESCAPE = String.fromCharCode(27);
const useColour = process.stdout.isTTY;
function colour(code, text) {
    return useColour ? ESCAPE + "[" + code + "m" + text + ESCAPE + "[0m" : text;
}
const bold = (text) => colour("1", text);
const grey = (text) => colour("90", text);
const cyan = (text) => colour("36", text);

const RARITY_COLOURS = {
    common: "90", uncommon: "32", rare: "36", epic: "35", legendary: "33", mythic: "31"
};

/**
 * Reads the --name=value arguments off the command line.
 */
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

const options = readArguments();
const castCount = Number(options.casts || 5000);

// ---- Set the game up ------------------------------------------------------

const loadResult = await loadAllContentFiles();
const validationResult = validateAllContent(loadResult.rawFiles, loadResult.loadProblems);
const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);

const errorCount = validationResult.problems.filter(p => p.severity === "error").length;
if (errorCount > 0) {
    console.log("There are " + errorCount + " content errors. Run: node tools/check-content.mjs");
    process.exit(1);
}

const gameState = createNewGameState(store);
ensureFreeBaitAvailable(store, gameState);

// The livewell would fill up in ten casts and everything after that would be
// released, so for a simulation we give it effectively no limit.
store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps, {
    livewell: castCount + 10
});

// Apply any overrides from the command line.
for (const worldField of ["location", "depth", "time", "weather", "season"]) {
    if (options[worldField]) {
        gameState.world[worldField] = options[worldField];
    }
}
for (const slotName of ["rod", "reel", "line", "bait", "lure", "tackle"]) {
    if (options[slotName]) {
        gameState.equippedSetup[slotName] = options[slotName] === "none" ? null : options[slotName];
    }
}

// Make sure the simulated player owns whatever gear was asked for.
for (const slotName of ["rod", "reel", "line", "lure", "tackle"]) {
    const contentId = gameState.equippedSetup[slotName];
    if (contentId && !gameState.inventory.gear.some(item => item.contentId === contentId)) {
        gameState.inventory.gear.push({ instanceId: "sim_" + slotName, contentId: contentId });
    }
}
if (gameState.equippedSetup.bait) {
    const baitId = gameState.equippedSetup.bait;
    if (!gameState.inventory.bait.some(stack => stack.contentId === baitId)) {
        gameState.inventory.bait.push({ contentId: baitId, usesRemaining: Infinity, isFreeBait: true });
    } else {
        for (const stack of gameState.inventory.bait) {
            if (stack.contentId === baitId) { stack.usesRemaining = Infinity; }
        }
    }
}

// ---- Show what is being simulated ----------------------------------------

const gear = resolveSetupGear(store, gameState.equippedSetup);

console.log("");
console.log(bold("Fish Happens - cast simulation"));
console.log("");
console.log(bold("Setup"));
for (const slotName of ["rod", "reel", "line", "bait", "lure", "tackle"]) {
    console.log("  " + slotName.padEnd(8) + (gear[slotName] ? gear[slotName].name : grey("- none -")));
}
console.log("");
console.log(bold("Conditions"));
console.log("  " + [gameState.world.location, gameState.world.depth, gameState.world.time,
    gameState.world.weather, gameState.world.season].join(", "));
console.log("");

const pool = previewPool(store, gear, gameState.world, false);
console.log("  " + pool.weighted.length + " things can bite here.");
console.log("");

// ---- Run the casts --------------------------------------------------------

const countsById = {};
const outcomeCounts = { landed: 0, released: 0, lost: 0, invalid_setup: 0 };
const failureCounts = {};
let trophyCount = 0;
let fallbackCount = 0;
let biggestCatch = null;

const startedAt = Date.now();

for (let castNumber = 0; castNumber < castCount; castNumber++) {
    const outcome = performCast(store, gameState);

    outcomeCounts[outcome.kind] = (outcomeCounts[outcome.kind] || 0) + 1;

    if (outcome.kind === "invalid_setup") {
        console.log("The setup is not valid: " + outcome.setupProblems.join(" "));
        process.exit(1);
    }

    const catchResult = outcome.catchResult;

    if (outcome.kind === "lost") {
        const kind = outcome.failure.failureKind;
        failureCounts[kind] = (failureCounts[kind] || 0) + 1;
        continue;
    }

    const contentId = catchResult.catchable.id;
    countsById[contentId] = (countsById[contentId] || 0) + 1;

    if (catchResult.isTrophy)  { trophyCount += 1; }
    if (catchResult.wasFallback) { fallbackCount += 1; }

    if (typeof catchResult.sizeInPounds === "number") {
        if (biggestCatch === null || catchResult.sizeInPounds > biggestCatch.sizeInPounds) {
            biggestCatch = {
                name: catchResult.catchable.name,
                sizeInPounds: catchResult.sizeInPounds
            };
        }
    }

    // Keep the livewell from growing to a million entries in a long run.
    if (gameState.inventory.livewell.length > 200) {
        gameState.inventory.livewell.length = 0;
    }
}

const elapsedMs = Date.now() - startedAt;

// ---- Report ---------------------------------------------------------------

console.log(bold("What came up in " + castCount.toLocaleString("en-US") + " casts"));
console.log("");

const rows = Object.keys(countsById).map(function (contentId) {
    const entry = store.byId[contentId];
    return {
        name: entry ? entry.name : contentId,
        type: entry ? entry.type : "?",
        rarity: entry ? entry.rarity : "?",
        count: countsById[contentId]
    };
});

rows.sort((first, second) => second.count - first.count);

const widestName = rows.reduce((widest, row) => Math.max(widest, row.name.length), 0);

for (const row of rows) {
    const percent = (row.count / castCount) * 100;
    const percentText = percent >= 0.1 ? percent.toFixed(2) + "%" : "1 in " + Math.round(castCount / row.count);
    const rarityText = colour(RARITY_COLOURS[row.rarity] || "0", row.rarity.padEnd(10));

    console.log("  " + row.name.padEnd(widestName + 2)
        + rarityText
        + String(row.count).padStart(6) + "  "
        + grey(percentText));
}

console.log("");
console.log(bold("Outcomes"));
console.log("  landed          " + String(outcomeCounts.landed || 0).padStart(6));
console.log("  released (full) " + String(outcomeCounts.released || 0).padStart(6));
console.log("  lost to gear    " + String(outcomeCounts.lost || 0).padStart(6));
for (const failureKind of Object.keys(failureCounts)) {
    console.log("      " + failureKind.padEnd(14) + String(failureCounts[failureKind]).padStart(6)
        + grey("  (" + ((failureCounts[failureKind] / castCount) * 100).toFixed(1) + "% of casts)"));
}
console.log("");
console.log("  trophies        " + String(trophyCount).padStart(6)
    + grey("  (" + ((trophyCount / castCount) * 100).toFixed(2) + "%)"));
console.log("  empty-pool junk " + String(fallbackCount).padStart(6));

if (biggestCatch) {
    console.log("  biggest         " + cyan(biggestCatch.name + " at " + biggestCatch.sizeInPounds.toFixed(2) + " lb"));
}

console.log("");
console.log(grey("  " + castCount.toLocaleString("en-US") + " casts in " + elapsedMs + "ms"));
console.log("");
