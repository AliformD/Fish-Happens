// ---------------------------------------------------------------------------
// simulate-career.mjs
// Plays the game the way a real player does, in short sittings, paying for
// everything - and reports how it FEELS: what a fish sells for, how often a
// box gets opened, and how many sittings it takes to afford the next place.
//
// tools/simulate.mjs answers "what does this spot pay per day?", but it hands
// out free replacement gear and never buys anything. This one starts a brand
// new game (starting money, starter gear) and:
//   - fishes one location in sittings of --session casts (25 by default),
//   - sells everything at the end of each sitting (repeat-sale bonus included),
//   - when a rod, reel or line breaks, puts on the best spare it owns, else
//     buys that location's tackle box until one turns up, else takes a loaner,
//   - with --policy=spender, also buys a box whenever it has the money
//     (the "I want new stuff" player); --policy=saver only buys to replace.
//
//   node tools/simulate-career.mjs
//   node tools/simulate-career.mjs --policy=spender --sessions=40
//   node tools/simulate-career.mjs --location=river_bend --runs=20
//   node tools/simulate-career.mjs --bags=off   (plain luck, no marble bags)
//
// Try a change without editing any file (these only affect this run):
//   --tier_creek=0.7          creek tier price multiplier
//   --durability=2.5          multiply every rarity's max condition
//   --box_creek_tackle_box=30 set one tackle box's price
//   --bait=minnow_bait        fish with this bait instead of the free worm,
//                             buying a new pack whenever it runs out (falls
//                             back to the worm when it can't afford one)
//
// Note: every fish that bites and does not break the gear is landed, so this
// is a perfect player. A real one loses some fights, and earns a bit less.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore,
    createNewGameState, ensureFreeBaitAvailable, refreshWorld, performCast,
    computeSellPrice, recordSale, removeFromLivewell, openTackleBox,
    claimEmergencyGear, effectiveGearRarity, buyBait, useMarbleBags
} = api;

const options = {};
for (const argument of process.argv.slice(2)) {
    const match = argument.match(/^--([a-z_0-9]+)=(.+)$/);
    if (match) { options[match[1]] = match[2]; }
}

const locationId = options.location || "cypress_creek_texas";
const castsPerSession = Number(options.session || 25);
const sessionCount = Number(options.sessions || 30);
const runCount = Number(options.runs || 30);
const policy = options.policy || "saver";

function buildStore() {
    const loadResult = loadAllContentFiles();
    const validation = validateAllContent(loadResult.rawFiles, dataFileProblems.concat(loadResult.loadProblems));
    const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);
    const economy = store.gameConfig.economy;

    for (const key of Object.keys(options)) {
        const tierMatch = key.match(/^tier_(creek|river|lake|ocean)$/);
        if (tierMatch) { economy.tier_price_multipliers[tierMatch[1]] = Number(options[key]); }
        const boxMatch = key.match(/^box_(.+)$/);
        if (boxMatch && store.byId[boxMatch[1]]) { store.byId[boxMatch[1]].cost = Number(options[key]); }
    }
    if (options.durability) {
        const table = store.gameConfig.durability.max_by_rarity;
        for (const rarity of Object.keys(table)) { table[rarity] = Math.round(table[rarity] * Number(options.durability)); }
    }
    store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps, { livewell: 100000 });
    return store;
}

const store = buildStore();
const location = store.byId[locationId];
const tackleBox = store.lists.tackleboxes.find(box => box.tier === location.tier && box.id.includes("tackle"));
const rarityOrder = store.gameConfig.vocabulary
    ? store.gameConfig.vocabulary.rarities : ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
const storeForSlot = { rod: "rods", reel: "reels", line: "lines" };
const slotOfContent = {};
for (const slotName of Object.keys(storeForSlot)) {
    for (const entry of store.lists[storeForSlot[slotName]] || []) { slotOfContent[entry.id] = slotName; }
}

function rarityRankOf(instance) {
    return rarityOrder.indexOf(effectiveGearRarity(store.byId[instance.contentId], instance));
}

function equippedInstance(state, slotName) {
    return state.inventory.gear.find(item => item.instanceId === state.equippedSetup[slotName]);
}

// Would the setup still cast with this piece on? Tried for real, then undone.
function setupWorksWith(state, slotName, instance) {
    const before = state.equippedSetup[slotName];
    state.equippedSetup[slotName] = instance.instanceId;
    const problems = api.validateSetup ? api.validateSetup(store, state) : null;
    state.equippedSetup[slotName] = before;
    return problems === null || problems.length === 0;
}

function bestSpare(state, slotName) {
    const spares = state.inventory.gear.filter(item => slotOfContent[item.contentId] === slotName
        && item.instanceId !== state.equippedSetup[slotName]
        && store.byId[item.contentId].tier === location.tier);
    spares.sort((a, b) => rarityRankOf(b) - rarityRankOf(a));
    return spares[0] || null;
}

function playOneCareer() {
    const state = createNewGameState(store);
    // Luck evens out through the save's marble bags, as in the game
    // (js/util/random.js). --bags=off rolls on plain luck to compare.
    useMarbleBags(options.bags === "off" ? null : state.marbleBags, store.gameConfig.marble_bags);
    ensureFreeBaitAvailable(store, state);
    state.unlockedLocations = store.lists.locations.map(place => place.id);
    state.world.location = locationId;
    refreshWorld(store, state);

    const sessions = [];
    let boxesTotal = 0;

    function openOneBox(session) {
        const opened = openTackleBox(store, state, tackleBox.id);
        if (!opened.ok) { return false; }
        session.boxes += 1;
        boxesTotal += 1;
        session.spent += tackleBox.cost;
        // Put it on straight away if it beats what is equipped in its slot.
        for (const result of opened.results) {
            const slotName = slotOfContent[result.gear.id];
            if (!slotName) { continue; }
            const owned = state.inventory.gear.filter(item => item.contentId === result.gear.id);
            const fresh = owned[owned.length - 1];
            const current = equippedInstance(state, slotName);
            if (fresh && (!current || rarityRankOf(fresh) > rarityRankOf(current))
                    && result.gear.tier === location.tier) {
                session.upgrades += 1;
                state.equippedSetup[slotName] = fresh.instanceId;
            }
        }
        return true;
    }

    function fillEmptySlots(session) {
        for (const slotName of Object.keys(storeForSlot)) {
            let guard = 0;
            while (state.equippedSetup[slotName] === null && guard < 30) {
                guard += 1;
                const spare = bestSpare(state, slotName);
                if (spare) { state.equippedSetup[slotName] = spare.instanceId; break; }
                if (!openOneBox(session)) {
                    const loaner = claimEmergencyGear(store, state, slotName);
                    if (loaner.ok) { session.loaners += 1; } else { session.stuck = true; }
                    break;
                }
            }
        }
    }

    // --bait: keep the chosen bait on the hook, buying more when it runs out.
    function equipChosenBait(session) {
        const hasStack = state.inventory.bait.some(stack => stack.contentId === options.bait && stack.usesRemaining > 0);
        if (!hasStack) {
            const moneyBefore = state.money;
            if (!buyBait(store, state, options.bait).ok) {
                state.equippedSetup.bait = store.gameConfig.free_bait;
                return;
            }
            session.spent += moneyBefore - state.money;
        }
        state.equippedSetup.bait = options.bait;
    }

    for (let sessionNumber = 1; sessionNumber <= sessionCount; sessionNumber++) {
        const session = { earned: 0, fishSold: 0, soldForOne: 0, boxes: 0, spent: 0,
            upgrades: 0, loaners: 0, breaks: 0, stuck: false };

        for (let cast = 0; cast < castsPerSession; cast++) {
            if (options.bait) { equipChosenBait(session); }
            const before = Object.keys(storeForSlot).filter(slot => state.equippedSetup[slot] !== null).length;
            const outcome = performCast(store, state);
            if (outcome.kind === "invalid_setup") { session.stuck = true; break; }
            const after = Object.keys(storeForSlot).filter(slot => state.equippedSetup[slot] !== null).length;
            session.breaks += before - after;
            fillEmptySlots(session);
        }

        for (const storedItem of state.inventory.livewell.slice()) {
            const price = Math.round(computeSellPrice(store, state, storedItem).finalPrice);
            const catchable = store.byId[storedItem.contentId];
            removeFromLivewell(state, storedItem.instanceId);
            state.money += price;
            recordSale(store, state, storedItem.contentId);
            session.earned += price;
            if (catchable && catchable.type === "fish") {
                session.fishSold += 1;
                if (price <= 1) { session.soldForOne += 1; }
            }
        }

        if (policy === "spender") {
            while (state.money >= tackleBox.cost) { openOneBox(session); }
        }

        session.moneyAfter = state.money;
        sessions.push(session);
    }
    return sessions;
}

const allRuns = [];
for (let run = 0; run < runCount; run++) { allRuns.push(playOneCareer()); }

function average(values) { return values.reduce((a, b) => a + b, 0) / values.length; }

console.log("");
console.log("Career sim: " + location.name + ", " + castsPerSession + " casts a sitting, "
    + sessionCount + " sittings, " + runCount + " runs, policy " + policy
    + ", box " + tackleBox.name + " at " + tackleBox.cost);
console.log("");
console.log("sitting  earned  per-fish  sold-for-1  boxes  upgrades  breaks  loaners  money-after");

const marks = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 25, 30, 40, 50, 60].filter(n => n <= sessionCount);
for (const mark of marks) {
    const rows = allRuns.map(run => run[mark - 1]);
    const fish = average(rows.map(r => r.fishSold));
    console.log(String(mark).padStart(7)
        + average(rows.map(r => r.earned)).toFixed(0).padStart(8)
        + (average(rows.map(r => r.earned)) / Math.max(1, fish)).toFixed(2).padStart(10)
        + ((average(rows.map(r => r.soldForOne)) / Math.max(1, fish)) * 100).toFixed(0).padStart(11) + "%"
        + average(rows.map(r => r.boxes)).toFixed(2).padStart(7)
        + average(rows.map(r => r.upgrades)).toFixed(2).padStart(10)
        + average(rows.map(r => r.breaks)).toFixed(2).padStart(8)
        + average(rows.map(r => r.loaners)).toFixed(2).padStart(9)
        + average(rows.map(r => r.moneyAfter)).toFixed(0).padStart(13));
}

// How long until the player can afford the next step up.
const nextGateway = store.lists.locations.find(place => place.gateway === true
    && rarityOrder && place.tier !== location.tier
    && ["creek", "river", "lake", "ocean"].indexOf(place.tier) === ["creek", "river", "lake", "ocean"].indexOf(location.tier) + 1);
if (nextGateway && policy === "saver") {
    const cost = nextGateway.unlock_cost;
    const reached = allRuns.map(run => {
        const index = run.findIndex(s => s.moneyAfter >= cost);
        return index < 0 ? null : index + 1;
    });
    const made = reached.filter(n => n !== null);
    console.log("");
    console.log("Sittings to afford " + nextGateway.name + " (" + cost + "): "
        + (made.length ? "median " + made.sort((a, b) => a - b)[Math.floor(made.length / 2)] : "never")
        + " (" + made.length + " of " + runCount + " runs made it)");
}
console.log("");
