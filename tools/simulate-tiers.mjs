// ---------------------------------------------------------------------------
// simulate-tiers.mjs
// "What does a player who just arrived at each place actually earn?"
//
// tools/simulate.mjs measures one hand-picked setup. A real player arriving
// somewhere new has whatever the boxes gave them, so this tries many RANDOM
// setups made of that place's own tier of gear (common and uncommon rods,
// reels and lines, plus any bait or lure from that tier or below) and reports the
// spread: a typical kit (the median) and a good one (the best quarter).
//
// Money is shown NET: what the fish sold for, minus the tackle boxes needed
// to replace gear that wore out, minus the bait used up (at shop prices).
// Bait/lure boxes are not counted. With --boat the player rents a boat every
// day at places that have one (reaching the deep water), and the rental is
// taken off too.
//
//   node tools/simulate-tiers.mjs
//   node tools/simulate-tiers.mjs --kits=60 --days=3
//   node tools/simulate-tiers.mjs --locations=river_bend,lake_erie
//   node tools/simulate-tiers.mjs --tier_river=1.2 --tier_lake=2.5
//   node tools/simulate-tiers.mjs --bags=off   (plain luck, no marble bags)
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore,
    createNewGameState, refreshWorld, performCast, computeSellPrice, recordSale,
    removeFromLivewell, baitShelfPrice, useMarbleBags
} = api;

const options = {};
for (const argument of process.argv.slice(2)) {
    const match = argument.match(/^--([a-z_0-9]+)=(.+)$/);
    if (match) { options[match[1]] = match[2]; }
}

const kitCount = Number(options.kits || 40);
const dayCount = Number(options.days || 3);

const loadResult = loadAllContentFiles();
const validation = validateAllContent(loadResult.rawFiles, dataFileProblems.concat(loadResult.loadProblems));
const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);
for (const key of Object.keys(options)) {
    const tierMatch = key.match(/^tier_(creek|river|lake|ocean)$/);
    if (tierMatch) { store.gameConfig.economy.tier_price_multipliers[tierMatch[1]] = Number(options[key]); }
}
store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps, { livewell: 100000 });

const locationIds = options.locations
    ? options.locations.split(",")
    : store.lists.locations.map(place => place.id);

// A small seeded random, so two runs with the same settings pick the same kits.
let seed = 12345;
function nextRandom() {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
}
function pickOne(list) { return list[Math.floor(nextRandom() * list.length)]; }

function gearOfTier(storeName, tier) {
    return (store.lists[storeName] || []).filter(entry => entry.tier === tier
        && !entry.excluded_from_boxes && ["common", "uncommon", undefined].includes(entry.rarity));
}

// Bait and lures carry over - a player at a lake still owns their river
// minnows - so any hook from this tier or below is fair game.
const TIER_ORDER = ["creek", "river", "lake", "ocean"];
function hookOptionsOfTier(tier) {
    const reachable = entry => TIER_ORDER.indexOf(entry.tier) <= TIER_ORDER.indexOf(tier);
    const baits = (store.lists.baits || []).filter(reachable);
    const lures = (store.lists.lures || []).filter(entry => reachable(entry) && !entry.excluded_from_boxes);
    return baits.map(entry => ({ kind: "bait", entry }))
        .concat(lures.map(entry => ({ kind: "lure", entry })));
}

// Gear from a box carries a rolled rarity, and rarer copies last longer - so
// every copy here gets a rarity rolled from that tier's tackle box odds.
function rollBoxRarity(tier) {
    const box = store.lists.tackleboxes.find(b => b.tier === tier && b.id.includes("tackle"));
    const odds = box ? box.rarity_odds : { common: 1 };
    const total = Object.values(odds).reduce((a, b) => a + b, 0);
    let roll = nextRandom() * total;
    for (const rarity of Object.keys(odds)) {
        roll -= odds[rarity];
        if (roll < 0) { return rarity; }
    }
    return "common";
}

function tackleBoxCost(tier) {
    const box = store.lists.tackleboxes.find(b => b.tier === tier && b.id.includes("tackle"));
    return box ? box.cost : 0;
}

function runKit(location, kit) {
    const state = createNewGameState(store);
    // Luck evens out through the save's marble bags, as in the game
    // (js/util/random.js). --bags=off rolls on plain luck to compare.
    useMarbleBags(options.bags === "off" ? null : state.marbleBags, store.gameConfig.marble_bags);
    state.unlockedLocations = store.lists.locations.map(place => place.id);
    state.world.location = location.id;
    if (options.boat && location.boat_rental_cost) {
        state.boats = store.lists.boats.map(boat => boat.id); // in the biggest that fits
    }
    refreshWorld(store, state);

    state.inventory.gear = [];
    for (const slotName of ["rod", "reel", "line"]) {
        const instance = { instanceId: "kit_" + slotName, contentId: kit[slotName].id,
            rarity: rollBoxRarity(location.tier) };
        state.inventory.gear.push(instance);
        state.equippedSetup[slotName] = instance.instanceId;
    }
    state.equippedSetup.lure = null;
    state.equippedSetup.rig = null;
    if (kit.hook.kind === "bait") {
        state.inventory.bait = [{ contentId: kit.hook.entry.id, usesRemaining: Infinity }];
        state.equippedSetup.bait = kit.hook.entry.id;
    } else {
        state.equippedSetup.bait = null;
        const lure = { instanceId: "kit_lure", contentId: kit.hook.entry.id };
        state.inventory.gear.push(lure);
        state.equippedSetup.lure = lure.instanceId;
    }

    let earned = 0;
    let breaks = 0;
    let casts = 0;
    let lureLosses = 0;
    let spare = 0;
    while (state.world.day <= dayCount) {
        const outcome = performCast(store, state);
        if (outcome.kind === "invalid_setup") { return null; }
        casts += 1;
        for (const slotName of ["rod", "reel", "line"]) {
            if (state.equippedSetup[slotName] === null) {
                breaks += 1;
                spare += 1;
                const fresh = { instanceId: "spare_" + spare, contentId: kit[slotName].id,
                    rarity: rollBoxRarity(location.tier) };
                state.inventory.gear.push(fresh);
                state.equippedSetup[slotName] = fresh.instanceId;
            }
        }
        if (kit.hook.kind === "lure" && state.equippedSetup.lure === null) {
            lureLosses += 1;
            spare += 1;
            const fresh = { instanceId: "spare_" + spare, contentId: kit.hook.entry.id };
            state.inventory.gear.push(fresh);
            state.equippedSetup.lure = fresh.instanceId;
        }
        for (const storedItem of state.inventory.livewell.slice()) {
            earned += Math.round(computeSellPrice(store, state, storedItem).finalPrice);
            removeFromLivewell(state, storedItem.instanceId);
            recordSale(store, state, storedItem.contentId);
        }
    }

    const gearCost = breaks * tackleBoxCost(location.tier);
    let hookCost = 0;
    if (kit.hook.kind === "bait" && kit.hook.entry.id !== store.gameConfig.free_bait) {
        const perUse = baitShelfPrice(store, kit.hook.entry) / (kit.hook.entry.uses || 1);
        hookCost = perUse * casts;
    }
    const days = dayCount;
    const boatCost = options.boat && location.boat_rental_cost ? location.boat_rental_cost * days : 0;
    earned -= boatCost;
    return { gross: (earned + boatCost) / days, net: (earned - gearCost - hookCost) / days,
        gearCost: gearCost / days };
}

function percentile(sorted, fraction) {
    if (sorted.length === 0) { return 0; }
    return sorted[Math.min(sorted.length - 1, Math.floor(fraction * sorted.length))];
}

console.log("");
console.log("Random own-tier kits, " + kitCount + " per place, " + dayCount + " days each"
    + (options.boat ? ", renting a boat where there is one" : ", fishing from shore")
    + ". Money per day, NET of gear boxes, bait" + (options.boat ? " and boat rental." : "."));
console.log("");
console.log("place".padEnd(26) + "tier".padEnd(7) + "typical".padStart(9) + "good".padStart(9) + "best".padStart(9) + "   unlock");

const byTier = {};
for (const locationId of locationIds) {
    const location = store.byId[locationId];
    if (!location) { continue; }
    const rods = gearOfTier("rods", location.tier);
    const reels = gearOfTier("reels", location.tier);
    const lines = gearOfTier("lines", location.tier);
    const hooks = hookOptionsOfTier(location.tier);
    if (!rods.length || !reels.length || !lines.length || !hooks.length) { continue; }

    const results = [];
    const grossList = [];
    const gearList = [];
    for (let k = 0; k < kitCount; k++) {
        const kit = { rod: pickOne(rods), reel: pickOne(reels), line: pickOne(lines), hook: pickOne(hooks) };
        const result = runKit(location, kit);
        if (result) { results.push(result.net); grossList.push(result.gross); gearList.push(result.gearCost); }
    }
    results.sort((a, b) => a - b);
    const typical = percentile(results, 0.5);
    const good = percentile(results, 0.75);
    const best = percentile(results, 0.95);
    (byTier[location.tier] = byTier[location.tier] || []).push(typical);
    console.log(location.name.slice(0, 25).padEnd(26) + location.tier.padEnd(7)
        + typical.toFixed(0).padStart(9) + good.toFixed(0).padStart(9) + best.toFixed(0).padStart(9)
        + "   " + String(location.unlock_cost || 0).padEnd(7)
        + "  gear cost/day " + (gearList.reduce((a, b) => a + b, 0) / Math.max(1, gearList.length)).toFixed(0));
}
console.log("");
for (const tier of Object.keys(byTier)) {
    const list = byTier[tier].slice().sort((a, b) => a - b);
    console.log("  " + tier.padEnd(6) + " typical kit, middle place: " + percentile(list, 0.5).toFixed(0) + " a day");
}
console.log("");
