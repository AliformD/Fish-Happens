// ---------------------------------------------------------------------------
// simulate.mjs
// Casts a few thousand times and prints what came up.
//
// HOW TO RUN IT:
//   node tools/simulate.mjs
//   node tools/simulate.mjs --casts=20000
//   node tools/simulate.mjs --time=night --weather=fog --depth=deep
//   node tools/simulate.mjs --bait=minnow_bucket --line=braid_20 --rod=heavy_surf_rod
//   node tools/simulate.mjs --days=60
//   node tools/simulate.mjs --location=lake_erie --boat --depth=deep
//
// --boat pretends you own a boat, so the boat-only depths at a location are
// open without paying a rental.
//
// WITHOUT --days the conditions are held still, which answers "what does THIS
// setup catch in THESE conditions". WITH --days the clock and the sky run as
// they do in the real game, which answers the harder question: "if somebody
// just fished for two months, what would they actually see?" That is the one
// to use when checking whether a rare fish is findable at all.
//
// This is how you answer questions like "is the legendary too rare?" or
// "does anything actually bite at night?" in a few seconds instead of an hour
// of tapping CAST. It runs the real engine, so what it prints is what the game
// will do.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore,
    createNewGameState, ensureFreeBaitAvailable, performCast,
    previewPool, resolveSetupGear, refreshWorld, advanceTimeAfterCast,
    findById, findReachableDepths, listFishableDepths, listBoatDepths, GEAR_STORE_FOR_SLOT,
    computeSellPrice, recordSale, removeFromLivewell
} = api;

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
        // A bare --flag, like --boat, just switches something on.
        const flag = argument.match(/^--([a-z_]+)$/);
        if (flag) {
            values[flag[1]] = true;
        }
    }
    return values;
}

const options = readArguments();

// --days runs the world; without it the conditions are held still.
const simulatedDays = options.days ? Number(options.days) : null;
const castCount = simulatedDays !== null ? Infinity : Number(options.casts || 5000);

// ---- Set the game up ------------------------------------------------------

const loadResult = loadAllContentFiles();
const validationResult = validateAllContent(
    loadResult.rawFiles, dataFileProblems.concat(loadResult.loadProblems));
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
    livewell: 100000
});

// In --days mode every location is open, because the question being asked is
// what the world produces, not what the player has managed to afford yet.
if (simulatedDays !== null) {
    gameState.unlockedLocations = store.lists.locations.map(place => place.id);
    refreshWorld(store, gameState);
}

// Apply any overrides from the command line.
//
// time, weather and season go through the same "content testing hold" the game
// itself uses. Setting gameState.world.time directly would not survive, because
// every cast calls refreshWorld() and recomputes it from the clock.
if (options.location) {
    gameState.world.location = options.location;
}
if (options.time)    { gameState.frozenTime = options.time; }
if (options.weather) { gameState.frozenWeather = options.weather; }
if (options.season)  { gameState.frozenSeason = options.season; }
if (options.boat)    { gameState.boats = store.lists.boats.map(boat => boat.id); } // in the biggest that fits

refreshWorld(store, gameState);

// equippedSetup stores an INSTANCE id for everything except bait (see
// js/engine/conditions.js's contentIdForEquippedSlot) - so a --rod=x override
// has to find or create an owned instance of x and equip THAT, not write the
// content id straight into the slot.
if (options.bait) {
    gameState.equippedSetup.bait = options.bait === "none" ? null : options.bait;
}
for (const slotName of ["rod", "reel", "line", "lure", "rig"]) {
    if (!options[slotName]) {
        continue;
    }
    if (options[slotName] === "none") {
        gameState.equippedSetup[slotName] = null;
        continue;
    }
    const contentId = options[slotName];
    let instance = gameState.inventory.gear.find(item => item.contentId === contentId);
    if (!instance) {
        instance = { instanceId: "sim_" + slotName, contentId: contentId };
        gameState.inventory.gear.push(instance);
    }
    gameState.equippedSetup[slotName] = instance.instanceId;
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

const gear = resolveSetupGear(store, gameState);

// ---- Gear wear tracking (roadmap 2, phase 25) ------------------------------
//
// Once gear can break or get lost mid-run, a long --days=N simulation has to
// survive it the same way a real player would - by putting on another one of
// the same kind - or every run past a couple hundred casts would just stop
// dead the first time a common line wore through, and a lure or rig could
// only ever be observed lost once per run (not enough samples to say whether
// the configured chance is actually behaving). Replenishing lets the report
// below measure a real rate against a real sample size.
const startingContentIdBySlot = {
    rod: gear.rod ? gear.rod.id : null,
    reel: gear.reel ? gear.reel.id : null,
    line: gear.line ? gear.line.id : null,
    lure: gear.lure ? gear.lure.id : null,
    rig: gear.rig ? gear.rig.id : null
};
const wearBreakCounts = { rod: 0, reel: 0, line: 0 };
const wearCastsAtLastSupply = { rod: 0, reel: 0, line: 0 };
const wearCastSamples = { rod: [], reel: [], line: [] };
const lossOpportunities = { lure: 0, rig: 0 };
const lossEvents = { lure: 0, rig: 0 };

// Puts a fresh copy of whatever this slot started with back on, the same
// "buy another one" move a real player makes - used below both for a
// wearable slot that just broke and for a lure/rig that just got lost.
function replenish(slotName, uniqueSuffix) {
    const contentId = startingContentIdBySlot[slotName];
    let freshInstance = gameState.inventory.gear.find(item => item.contentId === contentId);
    if (!freshInstance) {
        freshInstance = { instanceId: "sim_replacement_" + slotName + "_" + uniqueSuffix, contentId: contentId };
        gameState.inventory.gear.push(freshInstance);
    }
    gameState.equippedSetup[slotName] = freshInstance.instanceId;
}

// Depth is chosen by how hard you cast now, so --depth becomes a fixed cast
// power rather than a world setting.
let fixedCastPower = null;
if (options.depth) {
    const location = findById(store, gameState.world.location);
    const fishableDepths = listFishableDepths(gameState.world, location);
    const reachable = findReachableDepths(store, gear, fishableDepths, listBoatDepths(gameState.world, location));
    const wantedIndex = reachable.indexOf(options.depth);

    if (wantedIndex < 0) {
        console.log("");
        console.log("This setup cannot reach " + options.depth + " water at "
            + gameState.world.location + ". It can reach: " + reachable.join(", ") + ".");
        process.exit(1);
    }
    fixedCastPower = (wantedIndex + 0.5) / reachable.length;
}

console.log("");
console.log(bold("Fish Happens - cast simulation"));
console.log("");
console.log(bold("Setup"));
for (const slotName of ["rod", "reel", "line", "bait", "lure", "rig"]) {
    console.log("  " + slotName.padEnd(8) + (gear[slotName] ? gear[slotName].name : grey("- none -")));
}
console.log("");
console.log(bold("Conditions"));
console.log("  " + [gameState.world.location,
    options.depth || (simulatedDays !== null ? "depth varies with each cast" : "any depth"),
    gameState.world.time, gameState.world.weather, gameState.world.season].join(", "));

const heldFields = ["time", "weather", "season"].filter(field => options[field]);
if (heldFields.length > 0) {
    console.log("  holding " + heldFields.join(", ") + " still");
}
console.log("");

const previewWorld = Object.assign({}, gameState.world);
if (options.depth) {
    previewWorld.depth = options.depth;
}
const pool = previewPool(store, gear, previewWorld, false);
console.log("  " + pool.weighted.length + " things can bite here.");
console.log("");

// ---- Run the casts --------------------------------------------------------

const countsById = {};
const outcomeCounts = { landed: 0, released: 0, lost: 0, no_bite: 0, invalid_setup: 0 };
const failureCounts = {};

// Why fish that swam by did not bite - see findBiteRefusal, js/game/bite.js.
const refusalCounts = {};
const REFUSAL_LABELS = {
    time: "wrong time", weather: "wrong weather", bait_tags: "wrong bait", rig_tags: "wrong rig",
    max_line_visibility: "saw the line", unfelt: "too small to feel",
    too_big: "bait too small", too_small: "bait too big"
};
let trophyCount = 0;
let worldRecordCount = 0;
let fallbackCount = 0;
let biggestCatch = null;
let biggestWorldRecord = null;

// Which size band each sized catch landed in, in config order - the ground
// truth for whether the roadmap 2 phase 22 tuning actually behaves the way
// the numbers in game_config.json's catch.size_bands suggest it should. Read
// this after any change to size_bands or size_escalation_chance.
const sizeBandCounts = {};
let sizedCatchCount = 0;

// What a player who sells every landed catch immediately would actually
// earn - the "measure it, don't guess" answer to the roadmap's own worry
// about how far the familiarity/mounted-trophy/rotating-bonus/size stack
// compounds in practice. Only tracked in --days mode: a fixed-condition run
// is testing one setup's catch pool, not economy pacing.
// (Roadmap 2, phase 33.)
let totalEarned = 0;
let soldCount = 0;

const startedAt = Date.now();

// What the sky and the clock actually did, so the report can say how much of
// the time a rare condition was even available.
const skyCounts = {};
const bandCounts = {};
const seasonCounts = {};
let actualCasts = 0;

for (let castNumber = 0; castNumber < castCount; castNumber++) {

    if (simulatedDays !== null && gameState.world.day > simulatedDays) {
        break;
    }

    if (simulatedDays !== null) {
        skyCounts[gameState.world.weather] = (skyCounts[gameState.world.weather] || 0) + 1;
        bandCounts[gameState.world.time] = (bandCounts[gameState.world.time] || 0) + 1;
        seasonCounts[gameState.world.season] = (seasonCounts[gameState.world.season] || 0) + 1;
    }

    actualCasts += 1;

    const lureWasEquipped = gameState.equippedSetup.lure !== null;
    const rigWasEquipped = gameState.equippedSetup.rig !== null;

    const outcome = performCast(store, gameState, fixedCastPower === null ? undefined : fixedCastPower);

    outcomeCounts[outcome.kind] = (outcomeCounts[outcome.kind] || 0) + 1;

    if (outcome.kind === "invalid_setup") {
        console.log("The setup is not valid: " + outcome.setupProblems.join(" "));
        process.exit(1);
    }

    // Gear wear bookkeeping: a wearable slot that just went empty broke this
    // cast.
    for (const slotName of ["rod", "reel", "line"]) {
        if (gameState.equippedSetup[slotName] !== null || !startingContentIdBySlot[slotName]) {
            continue;
        }
        wearBreakCounts[slotName] += 1;
        wearCastSamples[slotName].push(actualCasts - wearCastsAtLastSupply[slotName]);
        replenish(slotName, wearBreakCounts[slotName]);
        wearCastsAtLastSupply[slotName] = actualCasts;
    }

    // Lure/rig loss bookkeeping: only a "lost" outcome ever rolls this, so
    // only a "lost" outcome counts as a real opportunity - a landed catch was
    // never at risk, and should not water down the measured rate.
    if (outcome.kind === "lost") {
        if (lureWasEquipped) {
            lossOpportunities.lure += 1;
            if (gameState.equippedSetup.lure === null) {
                lossEvents.lure += 1;
                if (startingContentIdBySlot.lure) { replenish("lure", lossEvents.lure); }
            }
        }
        if (rigWasEquipped) {
            lossOpportunities.rig += 1;
            if (gameState.equippedSetup.rig === null) {
                lossEvents.rig += 1;
                if (startingContentIdBySlot.rig) { replenish("rig", lossEvents.rig); }
            }
        }
    }

    // Every fish that swam by and refused, whatever the cast ended as.
    for (const passer of (outcome.passers || [])) {
        if (passer.refusal) {
            refusalCounts[passer.refusal] = (refusalCounts[passer.refusal] || 0) + 1;
        }
    }

    // Nothing bit - nothing to count, but worth knowing how often.
    if (outcome.kind === "no_bite") {
        continue;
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
    if (catchResult.isWorldRecord) { worldRecordCount += 1; }
    if (catchResult.wasFallback) { fallbackCount += 1; }

    if (typeof catchResult.sizeInPounds === "number") {
        sizedCatchCount += 1;

        if (catchResult.sizeBandId) {
            sizeBandCounts[catchResult.sizeBandId] = (sizeBandCounts[catchResult.sizeBandId] || 0) + 1;
        }

        if (biggestCatch === null || catchResult.sizeInPounds > biggestCatch.sizeInPounds) {
            biggestCatch = {
                name: catchResult.catchable.name,
                sizeInPounds: catchResult.sizeInPounds
            };
        }
        if (catchResult.isWorldRecord) {
            const overBy = catchResult.catchable.size_lb
                ? catchResult.sizeInPounds - catchResult.catchable.size_lb.max
                : 0;
            if (biggestWorldRecord === null || overBy > biggestWorldRecord.overBy) {
                biggestWorldRecord = {
                    name: catchResult.catchable.name,
                    sizeInPounds: catchResult.sizeInPounds,
                    maxKnown: catchResult.catchable.size_lb ? catchResult.catchable.size_lb.max : null,
                    overBy: overBy
                };
            }
        }
    }

    // Sell every landed catch immediately - the same assumption a player who
    // cashes in as they go makes, and the only way to measure a real,
    // organic money figure rather than a hand-computed one. (Roadmap 2,
    // phase 33.)
    if (simulatedDays !== null && outcome.kind === "landed" && outcome.storedItem) {
        const price = computeSellPrice(store, gameState, outcome.storedItem);
        totalEarned += price.finalPrice;
        soldCount += 1;
        recordSale(store, gameState, outcome.storedItem.contentId);
        removeFromLivewell(gameState, outcome.storedItem.instanceId);
    }

    // Keep the livewell from growing to a million entries in a long run.
    if (gameState.inventory.livewell.length > 200) {
        gameState.inventory.livewell.length = 0;
    }
}

const elapsedMs = Date.now() - startedAt;
const totalCasts = actualCasts;

// ---- Report ---------------------------------------------------------------

console.log(bold("What came up in " + totalCasts.toLocaleString("en-US") + " casts"));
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
    const percent = (row.count / totalCasts) * 100;
    const percentText = percent >= 0.1 ? percent.toFixed(2) + "%" : "1 in " + Math.round(totalCasts / row.count);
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
        + grey("  (" + ((failureCounts[failureKind] / totalCasts) * 100).toFixed(1) + "% of casts)"));
}
console.log("  nothing bit     " + String(outcomeCounts.no_bite || 0).padStart(6)
    + grey("  (" + (((outcomeCounts.no_bite || 0) / totalCasts) * 100).toFixed(1) + "% of casts)"));
const refusalTotal = Object.keys(refusalCounts).reduce((sum, reason) => sum + refusalCounts[reason], 0);
if (refusalTotal > 0) {
    console.log("  fish that swam off without biting, and why:");
    for (const reason of Object.keys(refusalCounts).sort((a, b) => refusalCounts[b] - refusalCounts[a])) {
        console.log("      " + (REFUSAL_LABELS[reason] || reason).padEnd(18) + String(refusalCounts[reason]).padStart(6)
            + grey("  (" + ((refusalCounts[reason] / refusalTotal) * 100).toFixed(1) + "%)"));
    }
}
console.log("");
console.log("  trophies        " + String(trophyCount).padStart(6)
    + grey("  (" + ((trophyCount / totalCasts) * 100).toFixed(2) + "%)"));
console.log("  world records   " + String(worldRecordCount).padStart(6)
    + grey("  (" + ((worldRecordCount / totalCasts) * 100).toFixed(4) + "%)"));
console.log("  empty-pool junk " + String(fallbackCount).padStart(6));

if (biggestCatch) {
    console.log("  biggest         " + cyan(biggestCatch.name + " at " + biggestCatch.sizeInPounds.toFixed(2) + " lb"));
}
if (biggestWorldRecord) {
    console.log("  best record     " + cyan(biggestWorldRecord.name + " at "
        + biggestWorldRecord.sizeInPounds.toFixed(2) + " lb, known max was "
        + biggestWorldRecord.maxKnown.toFixed(2) + " lb"));
}

// How the durability.js wear/loss tuning in game_config.json actually plays out
// over real casts, next to what the config alone predicts (max_by_rarity /
// wear_per_cast) - the same "measure it, don't guess" treatment phase 22 gave
// the size bands. Only prints a slot that actually broke or lost something
// during this run. (Roadmap 2, phase 25.)
const durabilityConfig = store.gameConfig.durability || {};
const anyWear = ["rod", "reel", "line"].some(slot => wearBreakCounts[slot] > 0);
const anyLoss = lossOpportunities.lure > 0 || lossOpportunities.rig > 0;

if (anyWear || anyLoss) {
    console.log("");
    console.log(bold("Gear wear"));

    for (const slotName of ["rod", "reel", "line"]) {
        if (wearBreakCounts[slotName] === 0) {
            continue;
        }
        const contentEntry = findById(store, startingContentIdBySlot[slotName]);
        const storeName = GEAR_STORE_FOR_SLOT[slotName];
        const samples = wearCastSamples[slotName];
        const averageCasts = samples.reduce((total, n) => total + n, 0) / samples.length;

        const configuredMax = contentEntry ? durabilityConfig.max_by_rarity[contentEntry.rarity] : undefined;
        const configuredWear = durabilityConfig.wear_per_cast ? durabilityConfig.wear_per_cast[storeName] : undefined;
        const configuredCasts = (typeof configuredMax === "number" && configuredWear > 0)
            ? (configuredMax / configuredWear).toFixed(1)
            : "?";

        console.log("  " + slotName.padEnd(6) + String(wearBreakCounts[slotName]).padStart(4) + " broke"
            + grey("  avg " + averageCasts.toFixed(1) + " casts/break (config predicts " + configuredCasts + ")"));
    }
    for (const slotName of ["lure", "rig"]) {
        if (lossOpportunities[slotName] === 0) {
            continue;
        }
        const contentEntry = findById(store, startingContentIdBySlot[slotName]);
        const measuredRate = (lossEvents[slotName] / lossOpportunities[slotName]) * 100;
        const configuredChance = contentEntry && durabilityConfig.lure_rig_loss_chance_by_rarity
            ? durabilityConfig.lure_rig_loss_chance_by_rarity[contentEntry.rarity]
            : undefined;
        const configuredText = typeof configuredChance === "number"
            ? (configuredChance * 100).toFixed(0) + "%"
            : "?";

        console.log("  " + slotName.padEnd(6) + String(lossEvents[slotName]).padStart(4) + " lost of "
            + lossOpportunities[slotName] + " failed casts"
            + grey("  " + measuredRate.toFixed(1) + "% (config predicts " + configuredText + ")"));
    }
}

// The realised size-band distribution - the actual ground truth for how the
// catch.size_bands and size_escalation_chance tuning in game_config.json
// behaves, since the odds_weight numbers alone do not say how a legendary
// hookset frequency or a full day of fishing actually feels. (Roadmap 2,
// phase 22.)
if (sizedCatchCount > 0) {
    console.log("");
    console.log(bold("Size bands (" + sizedCatchCount.toLocaleString("en-US") + " sized catches)"));

    const configuredBands = store.gameConfig.catch && Array.isArray(store.gameConfig.catch.size_bands)
        ? store.gameConfig.catch.size_bands
        : [];
    const bandOrder = configuredBands.length > 0
        ? configuredBands.map(band => band.id)
        : Object.keys(sizeBandCounts);

    for (const bandId of bandOrder) {
        const count = sizeBandCounts[bandId] || 0;
        const percent = (count / sizedCatchCount) * 100;
        const percentText = percent >= 0.1 ? percent.toFixed(2) + "%" : "1 in " + Math.round(sizedCatchCount / Math.max(1, count));
        console.log("  " + bandId.padEnd(10) + String(count).padStart(7) + "  " + grey(percentText));
    }
}

// What selling everything as it comes in actually earns, plus the
// theoretical ceiling every one of Group D's mastery bonuses can stack up
// to at once - computed live from whatever game_config.json currently says,
// not hand arithmetic, so a later change to any of these four numbers gets
// an immediate, accurate answer here. This is the roadmap's own "simulate
// the full multiplier stack... before content authoring locks base values
// in." (Roadmap 2, phase 33.)
if (simulatedDays !== null && soldCount > 0) {
    console.log("");
    console.log(bold("Money (sold every landed catch immediately)"));
    console.log("  total earned    " + Math.round(totalEarned).toLocaleString("en-US"));
    console.log("  per day         " + Math.round(totalEarned / simulatedDays).toLocaleString("en-US"));
    console.log("  per catch       " + (totalEarned / soldCount).toFixed(2));

    const economyConfig = store.gameConfig.economy || {};
    const bonusesConfig = store.gameConfig.bonuses || {};
    const familiarityConfig = store.gameConfig.familiarity || {};
    const mountedTrophyConfig = store.gameConfig.mounted_trophy || {};

    const sizeMax = typeof economyConfig.size_multiplier_at_max_size === "number"
        ? economyConfig.size_multiplier_at_max_size : 1;
    const rotatingMax = typeof (bonusesConfig.multiplier || {}).max === "number"
        ? bonusesConfig.multiplier.max : 1;
    const familiarityMax = 1 + (typeof familiarityConfig.sell_bonus_at_max_rank === "number"
        ? familiarityConfig.sell_bonus_at_max_rank : 0);
    const mountedRecordMax = 1 + (typeof mountedTrophyConfig.world_record_sell_bonus === "number"
        ? mountedTrophyConfig.world_record_sell_bonus : 0);
    const worstCaseMultiplier = sizeMax * rotatingMax * familiarityMax * mountedRecordMax;

    console.log("");
    console.log("  worst-case stacked multiplier" + grey(" (size x rotating bonus x familiarity x mounted record)")
        + "  x" + worstCaseMultiplier.toFixed(2));
}

if (simulatedDays !== null) {
    console.log("");
    console.log(bold("What the world did over " + simulatedDays + " days"));

    function printShare(title, counts) {
        const names = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
        const parts = names.map(name =>
            name + " " + ((counts[name] / totalCasts) * 100).toFixed(1) + "%");
        console.log("  " + title.padEnd(9) + parts.join(",  "));
    }

    printShare("sky", skyCounts);
    printShare("time", bandCounts);
    printShare("season", seasonCounts);
    console.log("  " + "days".padEnd(9) + (gameState.world.day - 1) + " fished, "
        + (totalCasts / Math.max(1, gameState.world.day - 1)).toFixed(0) + " casts per day");
}

console.log("");
console.log(grey("  " + totalCasts.toLocaleString("en-US") + " casts in " + elapsedMs + "ms"));
console.log("");
