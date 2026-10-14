// ---------------------------------------------------------------------------
// view-shop.js
// Where the money goes. (Design spec 8.3 - the money sinks.)
//
// Three sections: tackle boxes, bait, and permanent upgrades. Location unlocks
// live on the Fish screen instead, because those are about where you fish
// rather than what you carry.
// ---------------------------------------------------------------------------

let shopSection = "boxes";

/**
 * The odds table on a box card.
 *
 * Showing the real numbers is deliberate. A crate that hides its odds asks the
 * player to trust it; one that prints them lets the player make a decision.
 */
/**
 * A pool name as a player would say it - "rods_reels_lines" reads as
 * "rods, reels or lines".
 */
function describePoolName(poolName) {
    if (GEAR_POOL_GROUPS[poolName]) {
        return joinWithOr(GEAR_POOL_GROUPS[poolName]);
    }
    return poolName;
}

function makeOddsRow(store, tackleBox) {
    const odds = tackleBox.rarity_odds || {};
    const ladder = store.vocabulary.rarities || [];

    const bar = makeElement("div", "odds-bar");
    const labels = makeElement("div", "odds-labels");

    let total = 0;
    for (const rarityName of Object.keys(odds)) {
        total += typeof odds[rarityName] === "number" ? odds[rarityName] : 0;
    }
    if (total <= 0) {
        return null;
    }

    for (const rarityName of ladder) {
        const share = typeof odds[rarityName] === "number" ? odds[rarityName] : 0;
        if (share <= 0) {
            continue;
        }

        const segment = makeElement("div", "odds-segment odds-" + rarityName);
        segment.style.width = ((share / total) * 100) + "%";
        segment.title = capitaliseFirstLetter(rarityName) + " " + share + "%";
        bar.appendChild(segment);

        labels.appendChild(makeElement("span", "odds-label odds-text-" + rarityName,
            capitaliseFirstLetter(rarityName) + " " + share + "%"));
    }

    return makeBox("div", "odds-block", [bar, labels]);
}

function makeTackleBoxCard(app, tackleBox) {
    const store = app.store;
    const gameState = app.gameState;

    const card = makeElement("div", "shop-card");

    // The box itself, drawn beside its name - the same chest that shakes
    // open when you buy one (facelift, concept A).
    const heading = makeElement("div", "gear-heading shop-box-heading");
    const chest = makeElement("span", "shop-box-chest");
    chest.appendChild(makeCrateIcon(52).svg);
    heading.appendChild(chest);
    heading.appendChild(makeElement("span", "gear-name", tackleBox.name));
    card.appendChild(heading);

    if (tackleBox.description) {
        card.appendChild(makeElement("p", "gear-flavour", tackleBox.description));
    }

    if (tackleBox.slots !== 1) {
        card.appendChild(makeStatRow("Slots", String(tackleBox.slots)));
    }
    if (tackleBox.tier) {
        card.appendChild(makeStatRow("Gear for", capitaliseFirstLetter(tackleBox.tier) + " fishing"));
    }

    // What the box promises, spelled out - a rarity floor, a pool
    // restriction ("lines only", for a box that solves one specific
    // problem), or both together.
    const guaranteed = Array.isArray(tackleBox.guaranteed) ? tackleBox.guaranteed : [];
    for (const promise of guaranteed) {
        if (!promise) {
            continue;
        }
        const bits = [];
        if (promise.min_rarity) {
            bits.push("at least " + capitaliseFirstLetter(promise.min_rarity));
        }
        if (promise.pool && promise.pool !== "any_gear") {
            bits.push(capitaliseFirstLetter(describePoolName(promise.pool)) + " only");
        }
        if (bits.length > 0) {
            const rowLabel = tackleBox.slots === 1 ? "Holds" : "Slot " + promise.slot;
            card.appendChild(makeStatRow(rowLabel, bits.join(", ")));
        }
    }

    const oddsRow = makeOddsRow(store, tackleBox);
    if (oddsRow) {
        card.appendChild(oddsRow);
    }

    // The pity counter, shown openly. A counter you can see is fair; a counter
    // you cannot see is just a rumour about the game being nice to you.
    const remaining = boxesUntilPity(store, gameState, tackleBox);
    if (remaining !== null && tackleBox.pity) {
        card.appendChild(makeElement("p", "pity-line",
            remaining === 0
                ? "Your next one is guaranteed to hold at least "
                    + addArticle(capitaliseFirstLetter(tackleBox.pity.rarity)) + "."
                : remaining + (remaining === 1 ? " more box" : " more boxes")
                    + " without " + addArticle(capitaliseFirstLetter(tackleBox.pity.rarity))
                    + " and the next one is guaranteed."));
    }

    const cost = typeof tackleBox.cost === "number" ? tackleBox.cost : 0;
    const canAfford = gameState.money >= cost;

    const buyButton = makeButton(
        "Open for " + formatMoney(cost),
        canAfford ? "primary-button money-button" : "secondary-button",
        function () {
            const result = openTackleBox(store, gameState, tackleBox.id);

            if (!result.ok) {
                window.alert(result.message);
                return;
            }

            app.save();
            showRevealOverlay(app, tackleBox.name, result.results, result.overflow, function () {
                app.save();
                app.refresh();
            });
        });

    card.appendChild(buyButton);

    if (!canAfford) {
        card.appendChild(makeElement("p", "hint",
            "You need " + formatMoney(cost - gameState.money) + " more."));
    }

    return card;
}

function makeBaitCard(app, baitEntry) {
    const store = app.store;
    const gameState = app.gameState;

    const card = makeElement("div", "shop-card");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", baitEntry.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(baitEntry.rarity), baitEntry.rarity));
    card.appendChild(heading);

    if (baitEntry.description) {
        card.appendChild(makeElement("p", "gear-flavour", baitEntry.description));
    }

    const rows = [];
    if (Array.isArray(baitEntry.tags) && baitEntry.tags.length > 0) {
        rows.push(makeStatRow("Tags", baitEntry.tags.join(", ")));
    }
    if (typeof baitEntry.uses === "number") {
        rows.push(makeStatRow("Casts per stack", String(baitEntry.uses)));
    }
    if (typeof baitEntry.bite_speed_mod === "number") {
        rows.push(makeStatRow("Bite speed", baitEntry.bite_speed_mod + "x"));
    }
    card.appendChild(makeBox("div", "stat-list", rows));

    const existingStack = findBaitStack(gameState, baitEntry.id);
    if (existingStack) {
        card.appendChild(makeElement("p", "hint",
            existingStack.usesRemaining === Infinity
                ? "You always have this one."
                : "You have " + existingStack.usesRemaining + " casts of this left."));
    }

    if (store.gameConfig.free_bait === baitEntry.id) {
        card.appendChild(makeElement("p", "hint", "Free. It is always in your box."));
        return card;
    }

    const price = baitShelfPrice(store, baitEntry);
    const canAfford = gameState.money >= price;

    card.appendChild(makeButton(
        (existingStack ? "Restock for " : "Buy for ") + formatMoney(price),
        canAfford ? "primary-button money-button" : "secondary-button",
        function () {
            const result = buyBait(store, gameState, baitEntry.id);
            if (!result.ok) {
                window.alert(result.message);
            }
            app.save();
            app.refresh();
        }));

    return card;
}

/**
 * The name each upgrade family goes by in the shop, matching the wording
 * already used on the screens that spend these slots: the Gear screen's
 * "Backpack" panel, and the Livewell screen's four tiered walls.
 * (Roadmap 2, phase 31.)
 */
const UPGRADE_FAMILY_LABELS = {
    gear: "Gear space",
    bait: "Bait stacks",
    livewell: "Livewell",
    display_creek: "Creek wall",
    display_river: "River wall",
    display_lake: "Lake wall",
    display_ocean: "Ocean wall"
};

function describeUpgradeFamily(storeName) {
    return UPGRADE_FAMILY_LABELS[storeName] || capitaliseFirstLetter(storeName);
}

function makeUpgradeCard(app, upgrade) {
    const store = app.store;
    const gameState = app.gameState;

    const owned = playerOwnsUpgrade(gameState, upgrade.id);
    const available = upgradeIsAvailable(store, gameState, upgrade);

    const card = makeElement("div", "shop-card" + (owned ? " shop-owned" : ""));

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", upgrade.name));
    if (owned) {
        heading.appendChild(makeTag("Owned", "here"));
    }
    card.appendChild(heading);

    if (upgrade.description) {
        card.appendChild(makeElement("p", "gear-flavour", upgrade.description));
    }

    card.appendChild(makeStatRow(
        describeUpgradeFamily(upgrade.grows_store),
        "+" + upgrade.extra_slots + " slots"));

    if (owned) {
        return card;
    }

    if (!available && upgrade.requires_upgrade) {
        const needed = findById(store, upgrade.requires_upgrade);
        card.appendChild(makeElement("p", "hint",
            "Needs the " + (needed ? needed.name : upgrade.requires_upgrade) + " first."));
        return card;
    }

    const canAfford = gameState.money >= upgrade.cost;

    card.appendChild(makeButton(
        "Buy for " + formatMoney(upgrade.cost),
        canAfford ? "primary-button money-button" : "secondary-button",
        function () {
            const result = buyUpgrade(store, gameState, upgrade.id);
            if (!result.ok) {
                window.alert(result.message);
            }
            app.save();
            app.refresh();
        }));

    if (!canAfford) {
        card.appendChild(makeElement("p", "hint",
            "You need " + formatMoney(upgrade.cost - gameState.money) + " more."));
    }

    return card;
}

/**
 * "creeks, rivers, lakes and the ocean"
 */
function describeLaunchTiers(boat) {
    const words = { creek: "creeks", river: "rivers", lake: "lakes", ocean: "the ocean" };
    const tiers = Array.isArray(boat.launch_tiers) ? boat.launch_tiers : Object.keys(words);
    return capitaliseFirstLetter(joinWithAnd(tiers.map(tier => words[tier] || tier)));
}

/**
 * The far-out water this boat reaches, place by place, read from
 * locations.json: "Lake Erie, Caspian Sea, Osaka Bay (mid)". A place where it
 * reaches only some of the far-out water names which.
 */
function describeBoatReach(store, boat) {
    const size = boat.size || 1;
    const parts = [];
    for (const location of store.lists.locations) {
        const farOut = Array.isArray(location.boat_only_depths) ? location.boat_only_depths : [];
        if (farOut.length === 0 || !boatCanLaunchAt(boat, location)) {
            continue;
        }
        const reached = farOut.filter(depth => size >= findBoatSizeNeeded(location, depth));
        if (reached.length === farOut.length) {
            parts.push(location.name);
        } else if (reached.length > 0) {
            parts.push(location.name + " (" + reached.join(", ") + ")");
        }
    }
    return parts.length > 0 ? parts.join(", ") : "No far-out water, just extra room";
}

/**
 * A boat card. Unlike an upgrade, a boat can grow more than one inventory at
 * once (see boats.json's "grows" map), so it prints one stat row per store it
 * touches instead of one fixed row - everything else mirrors makeUpgradeCard.
 * (Roadmap 2, phase 28.)
 */
function makeBoatCard(app, boat) {
    const store = app.store;
    const gameState = app.gameState;

    const owned = playerOwnsBoat(gameState, boat.id);
    const available = boatIsAvailable(store, gameState, boat);

    const card = makeElement("div", "shop-card" + (owned ? " shop-owned" : ""));

    // Its picture, bobbing on the water (js/ui/boat-art.js).
    const picture = makeBoatPicture(app, boat, { animate: true });
    if (picture) {
        card.appendChild(picture);
    }

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", boat.name));
    if (owned) {
        heading.appendChild(makeTag("Owned", "here"));
    }
    card.appendChild(heading);

    if (boat.description) {
        card.appendChild(makeElement("p", "gear-flavour", boat.description));
    }

    card.appendChild(makeStatRow("Size", String(boat.size || 1)));
    card.appendChild(makeStatRow("Launches at", describeLaunchTiers(boat)));
    card.appendChild(makeStatRow("Gets you out to", describeBoatReach(store, boat)));
    for (const storeName of Object.keys(boat.grows || {})) {
        card.appendChild(makeStatRow(describeUpgradeFamily(storeName), "+" + boat.grows[storeName] + " slots"));
    }

    if (owned) {
        return card;
    }

    if (!available && boat.requires_boat) {
        const needed = findById(store, boat.requires_boat);
        card.appendChild(makeElement("p", "hint",
            "Needs the " + (needed ? needed.name : boat.requires_boat) + " first."));
        return card;
    }

    const price = computeBoatPurchaseCost(store, gameState, boat);
    const canAfford = gameState.money >= price.cost;

    if (price.discounted) {
        card.appendChild(makeElement("p", "hint title-discount-note",
            "Your title takes " + formatMoney(price.fullCost - price.cost) + " off here."));
    }

    card.appendChild(makeButton(
        "Buy for " + formatMoney(price.cost),
        canAfford ? "primary-button money-button" : "secondary-button",
        function () {
            const result = buyBoat(store, gameState, boat.id);
            if (!result.ok) {
                window.alert(result.message);
            }
            app.save();
            app.refresh();
        }));

    if (!canAfford) {
        card.appendChild(makeElement("p", "hint",
            "You need " + formatMoney(price.cost - gameState.money) + " more."));
    }

    return card;
}

/**
 * The rescue offer: a free rod, reel or line the moment the player owns none
 * of one at all. Returns null the rest of the time, which is most of the
 * time - this is meant to be rare and a little embarrassing to see twice.
 * (Design spec section 14, question 8.)
 */
function makeRescuePanel(app) {
    const store = app.store;
    const gameState = app.gameState;

    const missing = listMissingEssentialGear(store, gameState);
    if (missing.length === 0) {
        return null;
    }

    const banner = makeElement("div", "banner banner-warn");
    banner.appendChild(makeElement("span", "banner-text",
        "You don't own a " + joinWithOr(missing) + " at all, so you cannot fish."));

    const children = [banner, makeElement("p", "hint",
        "This is a rescue, not gear worth keeping - deliberately worse than what you"
        + " started with. Once you can afford better, replace it.")];

    for (const slotName of missing) {
        const gearId = (store.gameConfig.emergency_gear || {})[slotName];
        const gearEntry = gearId ? store.byId[gearId] : null;

        children.push(makeButton(
            "Claim a free " + slotName + (gearEntry ? " (" + gearEntry.name + ")" : ""),
            "primary-button",
            function () {
                const result = claimEmergencyGear(store, gameState, slotName);
                if (!result.ok) {
                    window.alert(result.message);
                }
                app.save();
                app.refresh();
            }));
    }

    return makePanel("Out of gear?", children);
}

/**
 * Tackle boxes: every box, cheapest first, so the spread from impulse buy to
 * serious purchase reads as a ladder rather than however the boxes happen to
 * be ordered in tackleboxes.json.
 */
function renderTackleBoxesSection(app, container) {
    const store = app.store;

    // Grouped by tier first - creek, river, lake, ocean - then cheapest first
    // inside each tier. Sorting by price alone mixed the tiers up: the ocean
    // bait box is cheaper than the lake tackle box, so it landed in the middle
    // of the lake boxes.
    const tierLadder = store.vocabulary.location_tiers || [];
    function tierPlace(box) {
        const place = tierLadder.indexOf(box.tier);
        return place >= 0 ? place : tierLadder.length;
    }
    const sortedBoxes = store.lists.tackleboxes.slice().sort(function (a, b) {
        if (tierPlace(a) !== tierPlace(b)) {
            return tierPlace(a) - tierPlace(b);
        }
        return (a.cost || 0) - (b.cost || 0);
    });

    container.appendChild(makeSectionHeader("Tackle boxes", String(sortedBoxes.length)));
    container.appendChild(makeElement("p", "hint",
        "Gear is not a power number - it is a key. A different rod or a different"
        + " bait does not make you better at fishing, it puts different fish on the"
        + " table. The odds below are the real ones."));

    if (sortedBoxes.length === 0) {
        container.appendChild(makeElement("p", "hint", "No tackle boxes are defined."));
        return;
    }

    // One small heading per tier, so the creek boxes, lake boxes and ocean
    // boxes each sit together under their own name.
    let currentTier;
    let currentList = null;
    for (const box of sortedBoxes) {
        if (currentList === null || box.tier !== currentTier) {
            currentTier = box.tier;
            container.appendChild(makeElement("h3", "shop-tier-heading",
                box.tier ? capitaliseFirstLetter(box.tier) + " boxes" : "Other boxes"));
            currentList = makeElement("div", "shop-list");
            container.appendChild(currentList);
        }
        currentList.appendChild(makeTackleBoxCard(app, box));
    }
}

/**
 * Bait: every bait on the shelf.
 */
function renderBaitSection(app, container) {
    const store = app.store;
    const gameState = app.gameState;
    const used = getUsedSlots(gameState, "bait");
    const capacity = getCapacity(store, gameState, "bait");

    container.appendChild(makeSectionHeader("Bait", used + " of " + capacity + " stacks"));
    container.appendChild(makeElement("p", "hint",
        "Buying a bait you already carry tops that stack up instead of taking"
        + " another slot."));

    const cards = store.lists.baits.map(bait => makeBaitCard(app, bait));
    container.appendChild(makeBox("div", "shop-list", cards));
}

/**
 * Storage: what you can currently carry, then one section per upgrade
 * family, each showing only the next tier worth buying. A family with
 * nothing left to buy reads as a finished checklist item rather than a wall
 * of dimmed cards, which is the whole point of this screen - at a glance you
 * can tell "I upgraded my bag, I have not upgraded my livewell" instead of
 * scrolling past both.
 */
function renderStorageSection(app, container) {
    const store = app.store;
    const gameState = app.gameState;

    const rows = [];
    for (const storeName of (store.vocabulary.inventory_stores || [])) {
        rows.push(makeStatRow(describeUpgradeFamily(storeName),
            getUsedSlots(gameState, storeName) + " of " + getCapacity(store, gameState, storeName)));
    }

    container.appendChild(makePanel("What you can carry", [
        makeBox("div", "stat-list", rows),
        makeElement("p", "hint",
            "Scarcity is the point. A full gear inventory forces you to decide what a"
            + " setup is actually for, which is the real decision in this game.")
    ]));

    for (const storeName of (store.vocabulary.inventory_stores || [])) {
        const chain = describeUpgradeChain(store, gameState, storeName);
        if (chain.tiers.length === 0) {
            continue;
        }

        const familyLabel = describeUpgradeFamily(storeName);

        container.appendChild(makeSectionHeader(familyLabel,
            chain.ownedCount + " of " + chain.tiers.length + " bought"));

        if (chain.nextUpgrade) {
            container.appendChild(makeBox("div", "shop-list", [makeUpgradeCard(app, chain.nextUpgrade)]));
        } else {
            container.appendChild(makeElement("p", "display-empty",
                "Fully upgraded. Nothing left to buy here."));
        }
    }
}

/**
 * Boats: every boat, smallest first, in any order you like (Angel,
 * 2026-10-14). Each one's room counts once it's yours; the one you're in,
 * picked at the Dock on the Fish tab, decides which far-out water you reach.
 */
function renderBoatsSection(app, container) {
    const store = app.store;
    const gameState = app.gameState;

    const boats = store.lists.boats.slice().sort((first, second) => (first.size || 0) - (second.size || 0));
    const ownedCount = boats.filter(boat => playerOwnsBoat(gameState, boat.id)).length;

    container.appendChild(makeElement("p", "hint",
        "A bigger boat gets you further out, where the far-out fish live. Every boat you own"
        + " adds room for gear and fish. Pick which one you're in at the Dock on the Fish tab."));

    container.appendChild(makeSectionHeader("Boats", ownedCount + " of " + boats.length + " bought"));
    container.appendChild(makeBox("div", "shop-list", boats.map(boat => makeBoatCard(app, boat))));
}

/**
 * Draws the whole Shop screen.
 */
function renderShopScreen(app, container) {
    clearChildren(container);

    const rescuePanel = makeRescuePanel(app);
    if (rescuePanel) {
        container.appendChild(rescuePanel);
    }

    const sections = [
        { name: "boxes",    label: "Tackle boxes", render: renderTackleBoxesSection },
        { name: "bait",     label: "Bait",         render: renderBaitSection },
        { name: "upgrades", label: "Storage",      render: renderStorageSection }
    ];

    // Every boat is for sale from the start - even the raft's extra room
    // helps at the creek (Angel, 2026-10-14).
    sections.push({ name: "boats", label: "Boats", render: renderBoatsSection });

    container.appendChild(makeChipRow(sections, shopSection, function (chosenName) {
        shopSection = chosenName;
        app.refresh();
    }));

    const activeSection = sections.find(section => section.name === shopSection) || sections[0];
    activeSection.render(app, container);
}
