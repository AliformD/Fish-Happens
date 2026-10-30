// ---------------------------------------------------------------------------
// editor-sim.js
// The cast simulator and the box opener.
//
// Both run the GAME'S OWN code - performCast (js/game/cast.js), the sell
// price maths in economy.js, the box rolls in crates.js - on your edited
// content. Nothing is copied or guessed, so when a game rule changes, these
// change with it.
//
// "Before" runs the same casts on the files as they are on disk, with the
// same luck, so the difference you see comes from your changes and not from
// a lucky run.
// ---------------------------------------------------------------------------

const EDSIM = {
    location: "",
    kit: "typical",
    custom: {},
    boat: false,
    time: "",
    weather: "",
    depth: "",
    casts: 2000,
    landRate: 80,
    running: false,
    results: null
};

/** A small repeatable random number maker, so Before and After get the same luck. */
function edsimSeededRandom(seed) {
    let value = seed >>> 0;
    return function () {
        value = (value + 0x6D2B79F5) >>> 0;
        let t = value;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const EDSIM_TIER_ORDER_FALLBACK = ["creek", "river", "lake", "ocean"];

function edsimTierOrder(store) {
    return (store.vocabulary && store.vocabulary.location_tiers) || EDSIM_TIER_ORDER_FALLBACK;
}

/** Rods, reels or lines a player at this water would really have from boxes. */
function edsimGearOfTier(store, storeName, tier) {
    return (store.lists[storeName] || []).filter(entry => entry.tier === tier
        && !entry.excluded_from_boxes && ["common", "uncommon", undefined].includes(entry.rarity));
}

function edsimHooksOfTier(store, tier) {
    const order = edsimTierOrder(store);
    const reachable = entry => order.indexOf(entry.tier) <= order.indexOf(tier);
    return (store.lists.baits || []).filter(reachable).map(entry => ({ kind: "bait", entry: entry }))
        .concat((store.lists.lures || []).filter(entry => reachable(entry) && !entry.excluded_from_boxes)
            .map(entry => ({ kind: "lure", entry: entry })));
}

function edsimTackleBox(store, tier) {
    return (store.lists.tackleboxes || []).find(box => box.tier === tier && /tackle/.test(box.id)) || null;
}

/** The kits to try: [{ rod, reel, line, bait, lure, rig }] by id, or "starter". */
function edsimPickKits(store, location, random) {
    if (EDSIM.kit === "starter") {
        return ["starter"];
    }
    if (EDSIM.kit === "custom") {
        return [Object.assign({}, EDSIM.custom)];
    }
    const rods = edsimGearOfTier(store, "rods", location.tier);
    const reels = edsimGearOfTier(store, "reels", location.tier);
    const lines = edsimGearOfTier(store, "lines", location.tier);
    const hooks = edsimHooksOfTier(store, location.tier);
    if (!rods.length || !reels.length || !lines.length || !hooks.length) {
        return ["starter"];
    }
    const pick = list => list[Math.floor(random() * list.length)];
    const kits = [];
    for (let i = 0; i < 10; i++) {
        const hook = pick(hooks);
        kits.push({ rod: pick(rods).id, reel: pick(reels).id, line: pick(lines).id,
            bait: hook.kind === "bait" ? hook.entry.id : null, lure: hook.kind === "lure" ? hook.entry.id : null, rig: null });
    }
    return kits;
}

/** Puts a kit in the player's hands, the way simulate-tiers.mjs does. */
function edsimEquip(store, state, kit) {
    if (kit === "starter") {
        return;
    }
    state.inventory.gear = [];
    let counter = 0;
    for (const slotName of ["rod", "reel", "line", "lure", "rig"]) {
        if (kit[slotName] && store.byId[kit[slotName]]) {
            counter += 1;
            const instance = { instanceId: "sim_" + slotName + counter, contentId: kit[slotName] };
            state.inventory.gear.push(instance);
            state.equippedSetup[slotName] = instance.instanceId;
        } else {
            state.equippedSetup[slotName] = null;
        }
    }
    if (kit.bait && store.byId[kit.bait]) {
        state.inventory.bait = [{ contentId: kit.bait, usesRemaining: Infinity }];
        state.equippedSetup.bait = kit.bait;
    } else {
        state.equippedSetup.bait = null;
    }
}

/**
 * A cast strength that lands the bait at this depth with the gear in hand,
 * the way a player aims on the cast bar - or undefined (a random cast, the
 * way the simulator always cast before) when no depth is picked or the
 * gear can't reach it.
 */
function edsimCastPowerFor(store, state, depth) {
    if (!depth) {
        return undefined;
    }
    const gear = resolveSetupGear(store, state);
    const location = store.byId[state.world.location];
    const fishable = listFishableDepths(state.world, location);
    const boatDepths = listBoatDepths(state.world, location);
    for (let power = 0.01; power < 1; power += 0.02) {
        if (depthFromCastPower(store, gear, fishable, power, boatDepths) === depth) {
            return power;
        }
    }
    return undefined;
}

function edsimClockOf(state) {
    return (state.world.day - 1) * 1440 + (state.world.clockMinutes || 0);
}

/**
 * Runs the casts on one set of content and adds up what happened.
 * Runs in chunks so the page stays responsive; onProgress(0..1) as it goes.
 */
async function edsimRunOne(store, seed, onProgress) {
    const location = store.byId[EDSIM.location];
    const random = edsimSeededRandom(seed);
    const realRandom = Math.random;
    const totals = { casts: 0, minutes: 0, sold: 0, baitCost: 0, gearCost: 0, boatCost: 0,
        byFish: {}, noBite: 0, lost: 0, escaped: 0, broken: 0, invalid: null, kitsRun: 0 };

    let kits;
    Math.random = random;
    try {
        kits = edsimPickKits(store, location, random);
    } finally {
        Math.random = realRandom;
    }
    const perKit = Math.ceil(EDSIM.casts / kits.length);
    const box = edsimTackleBox(store, location.tier);
    const landChance = EDSIM.landRate / 100;

    for (const kit of kits) {
        Math.random = random;
        let state;
        let startClock;
        let previousBags;
        try {
            state = createNewGameState(store);
            previousBags = useMarbleBags(state.marbleBags, store.gameConfig.marble_bags);
            state.unlockedLocations = store.lists.locations.map(place => place.id);
            state.world.location = location.id;
            if (EDSIM.boat && location.boat_rental_cost) {
                state.boats = store.lists.boats.map(boat => boat.id);
            }
            // Holding the time or weather (the same hold Developer mode
            // uses) tests a fish in the conditions it wants: the clock
            // still runs, so the money per day stays honest.
            state.frozenTime = EDSIM.time || null;
            state.frozenWeather = EDSIM.weather || null;
            refreshWorld(store, state);
            edsimEquip(store, state, kit);
            startClock = edsimClockOf(state);
        } finally {
            Math.random = realRandom;
        }

        let castsThisKit = 0;
        let spare = 0;
        while (castsThisKit < perKit && totals.casts < EDSIM.casts) {
            Math.random = random;
            useMarbleBags(state.marbleBags, store.gameConfig.marble_bags);
            try {
                const chunkEnd = Math.min(perKit, castsThisKit + 100);
                for (; castsThisKit < chunkEnd && totals.casts < EDSIM.casts; castsThisKit++) {
                    const outcome = performCast(store, state, edsimCastPowerFor(store, state, EDSIM.depth));
                    if (outcome.kind === "invalid_setup") {
                        totals.invalid = (outcome.setupProblems || []).join(" ") || "This setup can't cast here.";
                        castsThisKit = perKit;
                        break;
                    }
                    totals.casts += 1;
                    if (outcome.kind === "no_bite") { totals.noBite += 1; }
                    if (outcome.kind === "lost") { totals.lost += 1; }

                    // Worn-out gear is replaced with a fresh copy, paid for as a box.
                    for (const slotName of ["rod", "reel", "line"]) {
                        if (state.equippedSetup[slotName] === null && kit !== "starter" && kit[slotName]) {
                            totals.broken += 1;
                            totals.gearCost += box ? box.cost : 0;
                            spare += 1;
                            const fresh = { instanceId: "spare_" + spare, contentId: kit[slotName] };
                            state.inventory.gear.push(fresh);
                            state.equippedSetup[slotName] = fresh.instanceId;
                        }
                    }
                    if (kit !== "starter" && kit.lure && state.equippedSetup.lure === null) {
                        spare += 1;
                        const fresh = { instanceId: "spare_" + spare, contentId: kit.lure };
                        state.inventory.gear.push(fresh);
                        state.equippedSetup.lure = fresh.instanceId;
                    }
                    if (kit !== "starter" && kit.bait && kit.bait !== store.gameConfig.free_bait) {
                        const bait = store.byId[kit.bait];
                        totals.baitCost += baitShelfPrice(store, bait) / (bait.uses || 1);
                    }

                    const caught = outcome.catchResult ? outcome.catchResult.catchable : null;
                    const landed = outcome.kind === "landed" || outcome.kind === "released";
                    const keep = landed && random() < landChance;
                    if (landed && !keep) {
                        totals.escaped += 1;
                    }
                    for (const storedItem of state.inventory.livewell.slice()) {
                        if (keep) {
                            const price = Math.round(computeSellPrice(store, state, storedItem).finalPrice);
                            totals.sold += price;
                            const row = edsimRow(totals, store.byId[storedItem.contentId]);
                            row.count += 1;
                            row.money += price;
                            recordSale(store, state, storedItem.contentId);
                        }
                        removeFromLivewell(state, storedItem.instanceId);
                    }
                    if (keep && caught && outcome.kind === "released") {
                        edsimRow(totals, caught).count += 1;
                    }
                }
            } finally {
                Math.random = realRandom;
                useMarbleBags(previousBags ? previousBags.bags : null, previousBags ? previousBags.config : null);
            }
            onProgress(totals.casts / EDSIM.casts);
            await new Promise(resolve => setTimeout(resolve, 0));
        }
        totals.minutes += edsimClockOf(state) - startClock;
        totals.kitsRun += 1;
    }
    const days = Math.max(totals.minutes / 1440, 1 / 1440);
    if (EDSIM.boat && location.boat_rental_cost) {
        totals.boatCost = location.boat_rental_cost * Math.ceil(days);
    }
    totals.days = days;
    totals.kept = totals.sold - totals.baitCost - totals.gearCost - totals.boatCost;
    totals.perDay = totals.kept / days;
    totals.soldPerDay = totals.sold / days;
    totals.castsPerDay = totals.casts / days;
    return totals;
}

function edsimRow(totals, catchable) {
    const id = catchable ? catchable.id : "?";
    if (!totals.byFish[id]) {
        totals.byFish[id] = { id: id, name: catchable ? catchable.name : id, rarity: catchable ? catchable.rarity : "",
            type: catchable ? catchable.type : "", count: 0, money: 0 };
    }
    return totals.byFish[id];
}

async function edsimRunBoth(onProgress) {
    const seed = Math.floor(Math.random() * 1e9);
    const working = edBuildStore("working");
    if (!working.store) {
        throw new Error("The content has a problem the game can't load past. Open Check and export to see it.");
    }
    const hasChanges = edChangedFiles().length > 0;
    const after = await edsimRunOne(working.store, seed, fraction => onProgress(hasChanges ? fraction / 2 : fraction));
    let before = null;
    if (hasChanges) {
        const base = edBuildStore("base");
        if (base.store && base.store.byId[EDSIM.location]) {
            before = await edsimRunOne(base.store, seed, fraction => onProgress(0.5 + fraction / 2));
        }
    }
    return { after: after, before: before };
}

// ---------------------------------------------------------------------------
// The screen
// ---------------------------------------------------------------------------

function edsimRender(main) {
    const places = edRecordOptions("locations");
    if (!EDSIM.location && places.length) {
        EDSIM.location = places[0].value;
    }
    const location = (ED.files["locations.json"] || []).find(place => place.id === EDSIM.location);

    main.appendChild(h("div", { class: "section-head" }, h("h1", {}, "Cast simulator")));
    main.appendChild(h("p", { class: "hint" }, "Runs the game's own catch and price code on your changes. "
        + "\"Before\" is the same casts on the files as they are now, with the same luck."));

    const form = h("div", { class: "sim-form" });
    form.appendChild(h("label", {}, "Place", edSelect(places, EDSIM.location, value => { EDSIM.location = value; edAppRender(); })));
    form.appendChild(h("label", {}, "Gear", edSelect([
        { value: "typical", label: "Typical kits for this water (10 random)" },
        { value: "starter", label: "A new player's starter kit" },
        { value: "custom", label: "Pick my own" }
    ], EDSIM.kit, value => { EDSIM.kit = value; edAppRender(); })));

    if (EDSIM.kit === "custom") {
        const slots = h("div", { class: "sim-slots" });
        for (const slot of SETUP_SLOTS) {
            const options = (slot.required ? [] : [{ value: "", label: "(none)" }]).concat(edRecordOptions(slot.storeName));
            if (slot.required && !EDSIM.custom[slot.slotName] && options.length) {
                EDSIM.custom[slot.slotName] = options[0].value;
            }
            slots.appendChild(h("label", {}, slot.label, edSelect(options, EDSIM.custom[slot.slotName] || "",
                value => { EDSIM.custom[slot.slotName] = value || null; })));
        }
        form.appendChild(slots);
    }
    if (location && location.boat_rental_cost) {
        form.appendChild(edplotCheckbox("Rent a boat every day (" + location.boat_rental_cost + " a day)", EDSIM.boat,
            on => { EDSIM.boat = on; }));
    }
    const vocabulary = edVocabulary();
    form.appendChild(h("label", { title: "Every cast happens at this time of day. Use it to test a fish in the hours it feeds." },
        "Time of day", edSelect([{ value: "", label: "Any (the clock runs)" }].concat(vocabulary.time_bands || []),
            EDSIM.time, value => { EDSIM.time = value; })));
    form.appendChild(h("label", { title: "Every cast happens in this weather." },
        "Weather", edSelect([{ value: "", label: "Any (the sky changes)" }].concat(vocabulary.weather_states || []),
            EDSIM.weather, value => { EDSIM.weather = value; })));
    form.appendChild(h("label", { title: "Every cast is aimed at this depth, the way a player aims on the cast bar. If the gear can't reach it, the cast lands anywhere." },
        "Cast to", edSelect([{ value: "", label: "Anywhere (random strength)" }].concat(vocabulary.depths || []),
            EDSIM.depth, value => { EDSIM.depth = value; })));
    form.appendChild(h("label", {}, "How many casts", edSelect(["500", "2000", "5000", "10000"], String(EDSIM.casts),
        value => { EDSIM.casts = Number(value); })));

    const rateLabel = h("span", {}, EDSIM.landRate + "%");
    const rate = h("input", { type: "range", min: "30", max: "100", step: "5", value: String(EDSIM.landRate) });
    rate.addEventListener("input", () => { EDSIM.landRate = Number(rate.value); rateLabel.textContent = rate.value + "%"; });
    form.appendChild(h("label", { title: "The simulator skips the mini-games. This is how many hooked fish you bring in." },
        "Fish you land after hooking ", rate, rateLabel));

    const progress = h("progress", { max: "1", value: "0", hidden: true });
    const runButton = h("button", { class: "primary", disabled: EDSIM.running, onclick: async () => {
        EDSIM.running = true;
        runButton.disabled = true;
        progress.hidden = false;
        try {
            EDSIM.results = await edsimRunBoth(fraction => { progress.value = fraction; });
            EDSIM.results.settings = { location: EDSIM.location, kit: EDSIM.kit, casts: EDSIM.casts, landRate: EDSIM.landRate,
                time: EDSIM.time, weather: EDSIM.weather, depth: EDSIM.depth };
        } catch (error) {
            EDSIM.results = { error: error.message };
        }
        EDSIM.running = false;
        edAppRender();
    } }, EDSIM.running ? "Running…" : "Run casts");
    form.appendChild(h("div", { class: "row" }, runButton, progress));
    main.appendChild(form);

    if (EDSIM.results) {
        main.appendChild(edsimResults(EDSIM.results));
    }
}

function edsimMoney(value) {
    return Math.round(value).toLocaleString();
}

function edsimResults(results) {
    const box = h("div", { class: "sim-results" });
    if (results.error) {
        box.appendChild(h("p", { class: "problem error" }, results.error));
        return box;
    }
    const after = results.after;
    const before = results.before;
    if (after.invalid) {
        box.appendChild(h("p", { class: "problem error" }, "That gear can't fish here: " + after.invalid));
        return box;
    }
    const change = before && before.perDay !== 0 ? (after.perDay - before.perDay) / Math.abs(before.perDay) : null;
    const place = edNameOf(results.settings.location);
    const held = [results.settings.time, results.settings.weather, results.settings.depth].filter(Boolean).join(", ");
    box.appendChild(h("h2", {}, place + ", " + results.settings.casts.toLocaleString() + " casts"
        + (held ? " (always " + held + ")" : "")));
    box.appendChild(h("div", { class: "big-numbers" },
        before ? h("div", { class: "big" }, h("span", { class: "big-label" }, "Before your changes"),
            h("span", { class: "big-value" }, edsimMoney(before.perDay)), h("span", { class: "big-label" }, "money kept per game day")) : null,
        h("div", { class: "big after" }, h("span", { class: "big-label" }, before ? "After your changes" : "Your content"),
            h("span", { class: "big-value" }, edsimMoney(after.perDay)),
            h("span", { class: "big-label" }, change === null ? "money kept per game day"
                : (change >= 0 ? "up " : "down ") + Math.abs(Math.round(change * 100)) + "% from before"))));

    const facts = [
        ["Casts per game day", Math.round(after.castsPerDay)],
        ["Fish sold for (per day)", edsimMoney(after.soldPerDay)],
        ["Bait used (per day)", edsimMoney(after.baitCost / after.days)],
        ["Worn-out gear replaced (per day)", edsimMoney(after.gearCost / after.days) + " (" + after.broken + " pieces)"],
        ["Boat rental (per day)", edsimMoney(after.boatCost / after.days)],
        ["Nothing bit", Math.round(100 * after.noBite / Math.max(1, after.casts)) + "% of casts"],
        ["Hooked but got away", Math.round(100 * (after.lost + after.escaped) / Math.max(1, after.casts)) + "% of casts"]
    ];
    box.appendChild(h("table", { class: "facts" }, facts.map(([label, value]) =>
        h("tr", {}, h("th", {}, label), h("td", { class: "num" }, String(value))))));

    const rows = Object.values(after.byFish).sort((a, b) => b.money - a.money || b.count - a.count);
    const beforeRows = before ? before.byFish : {};
    box.appendChild(h("h3", {}, "What was caught"));
    box.appendChild(h("div", { class: "table-wrap" }, h("table", { class: "grid" },
        h("thead", {}, h("tr", {}, h("th", {}, "Catch"), h("th", {}, "Rarity"), h("th", { class: "num" }, "Caught"),
            h("th", { class: "num" }, "Share of casts"), h("th", { class: "num" }, "Average price"),
            h("th", { class: "num" }, "Share of money"), before ? h("th", { class: "num" }, "Caught before") : null)),
        h("tbody", {}, rows.map(row => h("tr", { onclick: () => { const found = edFindEntry(row.id); if (found) { edvOpenRecord(found.fileName, row.id); } } },
            h("td", {}, row.name + (row.type && row.type !== "fish" ? " (" + row.type + ")" : "")),
            h("td", {}, row.rarity ? h("span", { class: "rarity r-" + row.rarity }, row.rarity) : ""),
            h("td", { class: "num" }, String(row.count)),
            h("td", { class: "num" }, (100 * row.count / Math.max(1, after.casts)).toFixed(1) + "%"
                + (row.count ? " (1 in " + Math.round(after.casts / row.count) + ")" : "")),
            h("td", { class: "num" }, row.count ? edsimMoney(row.money / row.count) : "-"),
            h("td", { class: "num" }, after.sold ? (100 * row.money / after.sold).toFixed(1) + "%" : "-"),
            before ? h("td", { class: "num" }, String((beforeRows[row.id] || { count: 0 }).count)) : null))))));
    box.appendChild(h("p", { class: "hint" }, "Treasure that hands out gear is counted as caught but not as money. "
        + "Costs use shop and box prices: bait per cast, a tackle box for each worn-out rod, reel or line, and the boat."));
    return box;
}

// ---------------------------------------------------------------------------
// Opening 100 boxes
// ---------------------------------------------------------------------------

function edsimBoxTryOut(record) {
    const box = h("div", { class: "tryout" }, h("h3", {}, "Try it"));
    const output = h("div", {});
    box.appendChild(h("button", { onclick: () => {
        const working = edBuildStore("working");
        if (!working.store || !working.store.byId[record.id]) {
            output.replaceChildren(h("p", { class: "problem error" }, "Fix the problems in Check and export first."));
            return;
        }
        const store = working.store;
        const tackleBox = store.byId[record.id];
        const state = createNewGameState(store);
        const rarityCounts = {};
        const itemCounts = {};
        let items = 0;
        for (let i = 0; i < 100; i++) {
            const results = rollTackleBoxContents(store, state, tackleBox);
            updatePityCounter(store, state, tackleBox, results);
            for (const result of results) {
                items += 1;
                const rarity = result.rarityGiven || result.gear.rarity || "?";
                rarityCounts[rarity] = (rarityCounts[rarity] || 0) + 1;
                itemCounts[result.gear.name] = (itemCounts[result.gear.name] || 0) + 1;
            }
        }
        const rarities = (edVocabulary().rarities || []).filter(r => rarityCounts[r]);
        const top = Object.keys(itemCounts).sort((a, b) => itemCounts[b] - itemCounts[a]).slice(0, 8);
        output.replaceChildren(
            h("p", {}, "100 boxes gave " + items + " items (bonus items included):"),
            h("div", { class: "chips" }, rarities.map(r => h("span", { class: "rarity r-" + r }, r + " " + rarityCounts[r]))),
            h("p", { class: "hint" }, "Most common: " + top.map(name => name + " ×" + itemCounts[name]).join(", ")));
    } }, "Open 100 of these"));
    box.appendChild(output);
    return box;
}
