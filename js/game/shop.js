// ---------------------------------------------------------------------------
// shop.js
// Spending money: upgrades, bait, and selling gear and bait back.
//
// Design spec section 8.3 lists the money sinks. This file holds the ones that
// are not tackle boxes (those live in crates.js) or location unlocks (world.js).
// ---------------------------------------------------------------------------

/**
 * Can this upgrade be bought yet?
 *
 * Upgrades come in tiers - a bag before a case - and requires_upgrade is how a
 * tier says what has to come first.
 */
function upgradeIsAvailable(store, gameState, upgrade) {
    if (playerOwnsUpgrade(gameState, upgrade.id)) {
        return false;
    }
    if (!upgrade.requires_upgrade) {
        return true;
    }
    return playerOwnsUpgrade(gameState, upgrade.requires_upgrade);
}

function playerOwnsUpgrade(gameState, upgradeId) {
    return (gameState.upgrades || []).includes(upgradeId);
}

/**
 * Walks one upgrade family's tier chain from its root, so the shop can show
 * only the next tier worth buying instead of every tier at once. Tier order
 * is derived from requires_upgrade rather than authored a second time.
 *
 * Returns { tiers, ownedCount, nextUpgrade }:
 *   tiers        - every upgrade in this family, in tier order
 *   ownedCount   - how many of them the player already owns
 *   nextUpgrade  - the next one to buy, or null once every tier is owned
 *
 * Defensive against bad content, since this reads straight from a data file: a
 * step limit stops a requires_upgrade cycle from hanging the walk (the
 * validator's upgradeCannotRequireItself only catches direct self-reference,
 * not a longer loop), and any upgrade in the family the walk never reaches -
 * an orphan, or the second half of a fork where two tiers both require the
 * same one - is appended at the end rather than silently dropped from the shop.
 */
function describeUpgradeChain(store, gameState, storeName) {
    const family = store.lists.upgrades.filter(function (upgrade) {
        return upgrade.grows_store === storeName;
    });
    const familyIds = family.map(function (upgrade) { return upgrade.id; });

    // One child per parent. If two tiers both require the same upgrade, the
    // later one in file order loses the link here and falls through to the
    // "never reached" pass below rather than being lost.
    const childByParentId = {};
    for (const upgrade of family) {
        if (upgrade.requires_upgrade && familyIds.includes(upgrade.requires_upgrade)) {
            childByParentId[upgrade.requires_upgrade] = upgrade;
        }
    }

    const tiers = [];
    const visited = {};

    function walkFrom(startUpgrade) {
        let current = startUpgrade;
        let steps = 0;
        while (current && !visited[current.id] && steps <= family.length) {
            tiers.push(current);
            visited[current.id] = true;
            current = childByParentId[current.id] || null;
            steps += 1;
        }
    }

    // Roots first, in the order they were authored - a root being any tier
    // whose requires_upgrade is empty or points outside this family.
    for (const upgrade of family) {
        if (!upgrade.requires_upgrade || !familyIds.includes(upgrade.requires_upgrade)) {
            walkFrom(upgrade);
        }
    }

    // Whatever the walk above never reached still belongs in the shop.
    for (const upgrade of family) {
        if (!visited[upgrade.id]) {
            tiers.push(upgrade);
            visited[upgrade.id] = true;
        }
    }

    const ownedCount = tiers.filter(function (upgrade) {
        return playerOwnsUpgrade(gameState, upgrade.id);
    }).length;

    const nextUpgrade = tiers.find(function (upgrade) {
        return !playerOwnsUpgrade(gameState, upgrade.id);
    }) || null;

    return { tiers: tiers, ownedCount: ownedCount, nextUpgrade: nextUpgrade };
}

/**
 * Buys one upgrade.
 */
function buyUpgrade(store, gameState, upgradeId) {
    const upgrade = findById(store, upgradeId);

    if (!upgrade) {
        return { ok: false, message: "There is no such upgrade." };
    }
    if (playerOwnsUpgrade(gameState, upgradeId)) {
        return { ok: false, message: "You already own that." };
    }
    if (upgrade.requires_upgrade && !playerOwnsUpgrade(gameState, upgrade.requires_upgrade)) {
        const needed = findById(store, upgrade.requires_upgrade);
        return {
            ok: false,
            message: "You need the " + (needed ? needed.name : upgrade.requires_upgrade) + " first."
        };
    }

    const cost = typeof upgrade.cost === "number" ? upgrade.cost : 0;
    if (gameState.money < cost) {
        return { ok: false, message: "You need " + formatMoney(cost - gameState.money) + " more." };
    }

    gameState.money -= cost;
    recordMoney(gameState, "spent", "upgrades", cost);

    if (!Array.isArray(gameState.upgrades)) {
        gameState.upgrades = [];
    }
    gameState.upgrades.push(upgradeId);

    recordEvent(store, gameState, "Bought the " + upgrade.name + ".", "good");

    return { ok: true, message: upgrade.name + " bought." };
}

// ---------------------------------------------------------------------------
// Boats (roadmap 2, phase 28)
// ---------------------------------------------------------------------------

function playerOwnsBoat(gameState, boatId) {
    return (gameState.boats || []).includes(boatId);
}

/**
 * Can this boat be bought yet? Boats form one chain (not per-store families
 * like upgrades, since a single boat can grow more than one store at once) -
 * requires_boat is how a tier says what has to come first.
 */
function boatIsAvailable(store, gameState, boat) {
    if (playerOwnsBoat(gameState, boat.id)) {
        return false;
    }
    if (!boat.requires_boat) {
        return true;
    }
    return playerOwnsBoat(gameState, boat.requires_boat);
}

/**
 * Walks the whole boat chain from its root(s), the same way
 * describeUpgradeChain walks one upgrade family - roots first, a child map
 * built from requires_boat, a step limit to guard a cycle the validator's
 * boatCannotRequireItself would not catch (it only catches direct
 * self-reference), and anything the walk never reaches appended at the end
 * rather than silently dropped from the shop.
 *
 * Returns { tiers, ownedCount, nextBoat }.
 */
function describeBoatChain(store, gameState) {
    const family = store.lists.boats;
    const familyIds = family.map(function (boat) { return boat.id; });

    const childByParentId = {};
    for (const boat of family) {
        if (boat.requires_boat && familyIds.includes(boat.requires_boat)) {
            childByParentId[boat.requires_boat] = boat;
        }
    }

    const tiers = [];
    const visited = {};

    function walkFrom(startBoat) {
        let current = startBoat;
        let steps = 0;
        while (current && !visited[current.id] && steps <= family.length) {
            tiers.push(current);
            visited[current.id] = true;
            current = childByParentId[current.id] || null;
            steps += 1;
        }
    }

    for (const boat of family) {
        if (!boat.requires_boat || !familyIds.includes(boat.requires_boat)) {
            walkFrom(boat);
        }
    }

    for (const boat of family) {
        if (!visited[boat.id]) {
            tiers.push(boat);
            visited[boat.id] = true;
        }
    }

    const ownedCount = tiers.filter(function (boat) {
        return playerOwnsBoat(gameState, boat.id);
    }).length;

    const nextBoat = tiers.find(function (boat) {
        return !playerOwnsBoat(gameState, boat.id);
    }) || null;

    return { tiers: tiers, ownedCount: ownedCount, nextBoat: nextBoat };
}

/**
 * Buys one boat. Every boat you own adds its room; if it fits here you step
 * straight into it (when it's bigger than the one you're in), so the far-out
 * water it reaches opens at once - see refreshBoatOwnership in world.js.
 */
function buyBoat(store, gameState, boatId) {
    const boat = findById(store, boatId);

    if (!boat) {
        return { ok: false, message: "There is no such boat." };
    }
    if (playerOwnsBoat(gameState, boatId)) {
        return { ok: false, message: "You already own that." };
    }
    if (boat.requires_boat && !playerOwnsBoat(gameState, boat.requires_boat)) {
        const needed = findById(store, boat.requires_boat);
        return {
            ok: false,
            message: "You need the " + (needed ? needed.name : boat.requires_boat) + " first."
        };
    }

    // A worn title for the venue you are at takes a slice off (titles.js).
    const cost = computeBoatPurchaseCost(store, gameState, boat).cost;
    if (gameState.money < cost) {
        return { ok: false, message: "You need " + formatMoney(cost - gameState.money) + " more." };
    }

    gameState.money -= cost;
    recordMoney(gameState, "spent", "boats", cost);

    if (!Array.isArray(gameState.boats)) {
        gameState.boats = [];
    }
    gameState.boats.push(boatId);

    // Step into it if it fits here and beats the boat you're in.
    const location = findById(store, gameState.world.location);
    const current = gameState.boardedBoat ? findById(store, gameState.boardedBoat) : null;
    const steppedIn = boatCanLaunchAt(boat, location) && (!current || (boat.size || 0) > (current.size || 0));
    if (steppedIn) {
        gameState.boardedBoat = boat.id;
    }

    // world.ownsBoat and world.boatSize would otherwise stay stale until the
    // next refreshWorld (the next cast or travel) - refreshed here so
    // anything reading them right after a purchase (the pool preview panel,
    // in particular) is never out of step with what was just bought.
    refreshBoatOwnership(gameState, store);

    recordEvent(store, gameState, "Bought the " + boat.name + "."
        + (steppedIn ? " You're out on it now." : ""), "great");

    return { ok: true, message: boat.name + " bought." };
}

/**
 * Gets in one of your boats at the dock. It has to fit this place
 * (launch_tiers in boats.json).
 */
function boardBoat(store, gameState, boatId) {
    const boat = findById(store, boatId);
    if (!boat || !playerOwnsBoat(gameState, boatId)) {
        return { ok: false, message: "You don't own that boat." };
    }
    const location = findById(store, gameState.world.location);
    if (!boatCanLaunchAt(boat, location)) {
        return { ok: false, message: "The " + boat.name + " is too big for " + (location ? location.name : "here") + "." };
    }
    gameState.boardedBoat = boat.id;
    refreshBoatOwnership(gameState, store);
    return { ok: true, message: "You're in the " + boat.name + "." };
}

/**
 * Back to fishing from shore.
 */
function leaveBoat(store, gameState) {
    gameState.boardedBoat = null;
    refreshBoatOwnership(gameState, store);
    return { ok: true, message: "Back on shore." };
}

/**
 * What a boat sells back for: boats.sell_back_fraction of what it cost new
 * (half, Angel 2026-10-14).
 */
function computeBoatSellPrice(store, boat) {
    const fraction = typeof (store.gameConfig.boats || {}).sell_back_fraction === "number"
        ? store.gameConfig.boats.sell_back_fraction : 0.5;
    return Math.round((boat && typeof boat.cost === "number" ? boat.cost : 0) * fraction);
}

/**
 * Sells one of your boats. Refused when the room it gives is still in use -
 * the gear or fish would have nowhere to go.
 */
function sellBoat(store, gameState, boatId) {
    const boat = findById(store, boatId);
    if (!boat || !playerOwnsBoat(gameState, boatId)) {
        return { ok: false, message: "You don't own that boat." };
    }
    for (const storeName of Object.keys(boat.grows || {})) {
        const roomAfter = getCapacity(store, gameState, storeName) - boat.grows[storeName];
        const used = getUsedSlots(gameState, storeName, store);
        if (used > roomAfter) {
            return {
                ok: false,
                message: "Make room first: your " + describeStoreName(storeName) + " would be "
                    + (used - roomAfter) + " over without the " + boat.name + "."
            };
        }
    }

    const price = computeBoatSellPrice(store, boat);
    gameState.boats = gameState.boats.filter(id => id !== boatId);
    if (gameState.boardedBoat === boatId) {
        gameState.boardedBoat = null;
    }
    gameState.money += price;
    recordMoney(gameState, "earned", "boats", price);
    refreshBoatOwnership(gameState, store);

    recordEvent(store, gameState, "Sold the " + boat.name + " for " + formatMoney(price) + ".", "good");
    return { ok: true, message: boat.name + " sold for " + formatMoney(price) + "." };
}

/**
 * The player's word for an inventory store, for messages.
 */
function describeStoreName(storeName) {
    return storeName === "gear" ? "gear space" : storeName;
}

/**
 * Has the player fished at an ocean-tier location at all? Gates the Boats
 * tab in the shop - matches "A Boats tab that appears once you have reached
 * an ocean venue" rather than selling boats everywhere from the start.
 */
function hasReachedOceanTier(store, gameState) {
    for (const locationId of Object.keys(gameState.castsAtLocation || {})) {
        const location = findById(store, locationId);
        if (location && location.tier === "ocean") {
            return true;
        }
    }
    return false;
}

// ---------------------------------------------------------------------------
// Bait
// ---------------------------------------------------------------------------

/**
 * What one stack of a bait costs on the shelf.
 */
function baitShelfPrice(store, baitEntry) {
    const shopConfig = store.gameConfig.shop || {};
    const multiplier = typeof shopConfig.bait_price_multiplier === "number"
        ? shopConfig.bait_price_multiplier : 1;

    const value = typeof baitEntry.value === "number" ? baitEntry.value : 0;
    return Math.max(1, Math.round(value * multiplier));
}

/**
 * Buys one stack of bait.
 *
 * Design spec section 14, question 2: bait IS purchasable directly, because
 * otherwise running out of it becomes a dead end that only luck can fix.
 *
 * Buying a bait the player already has tops that stack back up rather than
 * taking a second slot, which is what stops the bait inventory filling with
 * half-used stacks of the same thing.
 */
function buyBait(store, gameState, baitId) {
    const baitEntry = findById(store, baitId);

    if (!baitEntry) {
        return { ok: false, message: "There is no such bait." };
    }

    const price = baitShelfPrice(store, baitEntry);
    if (gameState.money < price) {
        return { ok: false, message: "You need " + formatMoney(price - gameState.money) + " more." };
    }

    const usesPerStack = typeof baitEntry.uses === "number" ? baitEntry.uses : 1;
    const existingStack = findBaitStack(gameState, baitId);

    if (existingStack) {
        if (existingStack.usesRemaining === Infinity) {
            return { ok: false, message: "That one never runs out. Save your money." };
        }
        gameState.money -= price;
        recordMoney(gameState, "spent", "bait", price);
        existingStack.usesRemaining += usesPerStack;
        recordEvent(store, gameState, "Restocked " + baitEntry.name + ".", "neutral");
        return { ok: true, message: "Topped up your " + baitEntry.name + "." };
    }

    if (!hasRoomIn(store, gameState, "bait")) {
        return { ok: false, message: "Your bait space is full. Use something up or sell a lure first." };
    }

    gameState.money -= price;
    recordMoney(gameState, "spent", "bait", price);
    gameState.inventory.bait.push({ contentId: baitId, usesRemaining: usesPerStack });
    recordEvent(store, gameState, "Bought " + baitEntry.name + ".", "neutral");

    return { ok: true, message: "Bought " + baitEntry.name + "." };
}

// ---------------------------------------------------------------------------
// The emergency loaner rod, reel and line
// ---------------------------------------------------------------------------

/**
 * Hands over the free loaner for one essential slot ("rod", "reel" or
 * "line") named in game_config's emergency_gear block, and puts it straight
 * on the setup.
 *
 * This is the rescue for selling every rod (or reel, or line) you own and
 * having no money left for a tackle box - a dead end otherwise, since
 * nothing else in the game hands out gear for free. (Design spec section 14,
 * question 8.) Bypasses the gear cap for the same reason the free bait
 * bypasses the bait cap: its whole job is to be there when everything else
 * has run out.
 */
function claimEmergencyGear(store, gameState, slotName) {
    const gearId = (store.gameConfig.emergency_gear || {})[slotName];
    const gearEntry = gearId ? store.byId[gearId] : null;

    if (!gearEntry) {
        return { ok: false, message: "There is no loaner " + slotName + " set up for this game." };
    }

    const storeName = GEAR_STORE_FOR_SLOT[slotName];
    if (ownsAnyGearOfStore(store, gameState, storeName)) {
        return { ok: false, message: "You already own a " + slotName + " - this is only for when you have none." };
    }

    // Built by hand rather than through addGear, which would refuse this on a
    // full pack - the whole point of this rescue is to bypass the cap.
    const instance = { instanceId: takeNextInstanceId(gameState, "g"), contentId: gearId };
    const startingCondition = startingConditionFor(store, gearEntry);
    if (startingCondition !== undefined) {
        instance.condition = startingCondition;
    }
    gameState.inventory.gear.push(instance);
    gameState.equippedSetup[slotName] = instance.instanceId;

    recordEvent(store, gameState, "Picked up a loaner " + gearEntry.name + ".", "neutral");

    return { ok: true, message: gearEntry.name + " equipped." };
}

// ---------------------------------------------------------------------------
// Selling gear back
// ---------------------------------------------------------------------------

/**
 * What a piece of gear fetches second hand.
 *
 * Design spec section 14, question 1: gear IS sellable, at a fraction of its
 * value. That fraction is in game_config under shop.gear_sells_for_fraction -
 * set it to 0 if you decide gear should not be sellable after all.
 */
function gearSellPrice(store, gearEntry, rarityName) {
    const shopConfig = store.gameConfig.shop || {};
    const fraction = typeof shopConfig.gear_sells_for_fraction === "number"
        ? shopConfig.gear_sells_for_fraction : 0;

    // A rarer copy of the same gear sells for more. rarityName is the copy's
    // own rarity (effectiveGearRarity) when there is one; shop's
    // gear_sell_rarity_multipliers says how much more each rarity is worth.
    const multipliers = shopConfig.gear_sell_rarity_multipliers || {};
    // Gear with no rarity at all sells like a common one.
    const rarityMultiplier = rarityName && typeof multipliers[rarityName] === "number"
        ? multipliers[rarityName]
        : typeof multipliers.common === "number" ? multipliers.common : 1;

    const value = typeof gearEntry.value === "number" ? gearEntry.value : 0;
    return Math.max(0, Math.round(value * fraction * rarityMultiplier));
}

function gearCanBeSold(store) {
    const shopConfig = store.gameConfig.shop || {};
    return typeof shopConfig.gear_sells_for_fraction === "number"
        && shopConfig.gear_sells_for_fraction > 0;
}

/**
 * Sells one piece of gear out of the inventory.
 *
 * Anything currently on the rod is unequipped first, so the player can never
 * end up fishing with something they no longer own.
 */
function sellGear(store, gameState, instanceId) {
    const inventory = gameState.inventory.gear;

    let foundIndex = -1;
    for (let index = 0; index < inventory.length; index++) {
        if (inventory[index].instanceId === instanceId) {
            foundIndex = index;
        }
    }

    if (foundIndex < 0) {
        return { ok: false, message: "You do not have that." };
    }

    const instance = inventory[foundIndex];
    const gearEntry = findById(store, instance.contentId);

    if (!gearEntry) {
        inventory.splice(foundIndex, 1);
        return { ok: true, message: "Threw away something the game no longer recognises.", earned: 0 };
    }

    const price = gearSellPrice(store, gearEntry, effectiveGearRarity(gearEntry, instance));
    inventory.splice(foundIndex, 1);
    gameState.money += price;
    recordMoney(gameState, "earned", "gear", price);

    // If the exact instance sold was the one on the rod, take it off. A spare
    // of the same gear stays equipped - equippedSetup names an instance now,
    // not just a kind of gear.
    for (const slotName of Object.keys(gameState.equippedSetup)) {
        if (gameState.equippedSetup[slotName] === instance.instanceId) {
            gameState.equippedSetup[slotName] = null;
        }
    }

    recordEvent(store, gameState, "Sold a " + gearEntry.name + " for " + formatMoney(price) + ".", "neutral");

    return { ok: true, message: "Sold the " + gearEntry.name + ".", earned: price };
}

/**
 * The choices a "Sell one" button offers for one kind of gear the player owns
 * several of. Lures and rigs roll a rarity onto each copy, so a stack of three
 * Spinners can be two Common and one Rare - and the player should pick which
 * one goes, rather than the game picking for them (Angel 2026-10-11).
 *
 * Returns one row per rarity held, lowest rarity first:
 *   { rarity, count, instanceId, price, isEquipped }
 * instanceId is the copy that row sells - a spare before the one on the rod,
 * the same rule the single Sell button already follows. isEquipped is true
 * only when the copy picked IS the one on the rod (no spare of that rarity).
 * Read off whatever rarities the content and save hold, nothing hardcoded.
 */
function gearSellChoicesByRarity(store, gameState, contentId) {
    const gearEntry = findById(store, contentId);
    if (!gearEntry) {
        return [];
    }

    const equippedIds = Object.values(gameState.equippedSetup || {});
    const rowsByRarity = {};
    const order = [];

    for (const instance of gameState.inventory.gear) {
        if (instance.contentId !== contentId) {
            continue;
        }
        const rarity = effectiveGearRarity(gearEntry, instance) || "";
        const isEquipped = equippedIds.includes(instance.instanceId);
        let row = rowsByRarity[rarity];
        if (!row) {
            row = { rarity: rarity || undefined, count: 0, instanceId: instance.instanceId,
                price: gearSellPrice(store, gearEntry, rarity || undefined), isEquipped: isEquipped };
            rowsByRarity[rarity] = row;
            order.push(rarity);
        } else if (row.isEquipped && !isEquipped) {
            row.instanceId = instance.instanceId;
            row.isEquipped = false;
        }
        row.count += 1;
    }

    const ladder = (store.vocabulary && store.vocabulary.rarities) || [];
    return order
        .map(rarity => rowsByRarity[rarity])
        .sort((left, right) => ladder.indexOf(left.rarity) - ladder.indexOf(right.rarity));
}

// ---------------------------------------------------------------------------
// Selling bait back
// ---------------------------------------------------------------------------

/**
 * What a bait stack fetches second hand: its shelf price, times the shop's
 * bait_sells_for_fraction, scaled by how much of the stack is left. Half a
 * stack of minnows is worth half a full one.
 *
 * The free bait (worms) never sells. It never runs out, so it has no
 * "how much is left", and its job is to always be there - a player who sold
 * it would have nothing to fish their way back out of being broke with.
 * Returns 0 for anything that cannot be sold.
 */
function baitSellPrice(store, baitEntry, stack) {
    if (!baitEntry || !stack || !baitCanBeSold(store, stack)) {
        return 0;
    }

    const shopConfig = store.gameConfig.shop || {};
    const fraction = shopConfig.bait_sells_for_fraction;
    const usesPerStack = typeof baitEntry.uses === "number" && baitEntry.uses > 0 ? baitEntry.uses : 1;
    const portionLeft = stack.usesRemaining / usesPerStack;

    // At least 1 coin, so even the last few casts of a stack are worth
    // clicking Sell on rather than being stuck in the bait box.
    return Math.max(1, Math.round(baitShelfPrice(store, baitEntry) * fraction * portionLeft));
}

function baitCanBeSold(store, stack) {
    const shopConfig = store.gameConfig.shop || {};
    if (typeof shopConfig.bait_sells_for_fraction !== "number" || shopConfig.bait_sells_for_fraction <= 0) {
        return false;
    }
    if (!stack || stack.isFreeBait || stack.usesRemaining === Infinity
        || stack.contentId === store.gameConfig.free_bait) {
        return false;
    }
    return typeof stack.usesRemaining === "number" && stack.usesRemaining > 0;
}

/**
 * Sells a whole bait stack - the way out for a tackle box full of bait the
 * player does not want. Takes it off the rod if it was the equipped bait.
 */
function sellBaitStack(store, gameState, baitContentId) {
    const stack = findBaitStack(gameState, baitContentId);
    if (!stack) {
        return { ok: false, message: "You do not have that bait." };
    }

    const baitEntry = findById(store, baitContentId);
    if (!baitCanBeSold(store, stack)) {
        return { ok: false, message: "That one can't be sold." };
    }

    const price = baitSellPrice(store, baitEntry, stack);
    removeBaitStack(gameState, stack);
    gameState.money += price;
    recordMoney(gameState, "earned", "bait", price);

    if (gameState.equippedSetup.bait === baitContentId) {
        gameState.equippedSetup.bait = null;
    }

    const name = baitEntry ? baitEntry.name : baitContentId;
    recordEvent(store, gameState, "Sold your " + name + " for " + formatMoney(price) + ".", "neutral");

    return { ok: true, message: "Sold the " + name + ".", earned: price };
}

// ---------------------------------------------------------------------------
// Saved setups
// ---------------------------------------------------------------------------

/**
 * Saves the current rod setup under a name. (Design spec 9.2.)
 *
 * Stores CONTENT ids, not the instance ids equippedSetup actually holds - a
 * saved setup is meant to be portable to whatever matching gear you own
 * later, not tied to the exact physical rod that was equipped when you saved
 * it. Only ids are stored, never the gear objects, so a saved setup survives
 * content changes and stays small in the save file.
 */
function saveCurrentSetup(gameState, name) {
    const cleanName = String(name || "").trim();

    if (cleanName.length === 0) {
        return { ok: false, message: "Give the setup a name first." };
    }

    const slots = {};
    for (const slotName of Object.keys(gameState.equippedSetup)) {
        slots[slotName] = contentIdForEquippedSlot(gameState, slotName);
    }
    return saveSetupSlots(gameState, cleanName, slots);
}

/**
 * Saves a setup from content ids, slot by slot - what saveCurrentSetup does
 * once it has read the rod, and what the Gear Helper's "Save as setup" does
 * with a setup it suggested, without equipping anything.
 */
function saveSetupSlots(gameState, name, slots) {
    const cleanName = String(name || "").trim();

    if (cleanName.length === 0) {
        return { ok: false, message: "Give the setup a name first." };
    }

    if (!Array.isArray(gameState.savedSetups)) {
        gameState.savedSetups = [];
    }

    // Saving over a name that already exists replaces it, which is what
    // somebody means when they save "Deep Night Rig" a second time.
    for (const saved of gameState.savedSetups) {
        if (saved.name.toLowerCase() === cleanName.toLowerCase()) {
            saved.slots = slots;
            return { ok: true, message: "Updated \"" + saved.name + "\"." };
        }
    }

    gameState.savedSetups.push({ name: cleanName, slots: slots });
    return { ok: true, message: "Saved \"" + cleanName + "\"." };
}

/**
 * Puts a saved setup back on the rod.
 *
 * Anything in it that the player no longer owns is left empty rather than
 * silently equipped, and named in the message.
 */
function loadSavedSetup(store, gameState, name) {
    const saved = (gameState.savedSetups || []).find(entry => entry.name === name);

    if (!saved) {
        return { ok: false, message: "No setup saved under that name." };
    }

    const missing = [];

    for (const slotName of Object.keys(gameState.equippedSetup)) {
        const wantedContentId = saved.slots[slotName] || null;

        if (wantedContentId === null) {
            gameState.equippedSetup[slotName] = null;
            continue;
        }

        // Bait stays a content id. Every other slot needs an owned INSTANCE
        // of the wanted content id - the saved setup only remembers what kind
        // of gear it was, not which specific one, so any matching copy will do.
        if (slotName === "bait") {
            if (findBaitStack(gameState, wantedContentId) !== null) {
                gameState.equippedSetup[slotName] = wantedContentId;
            } else {
                gameState.equippedSetup[slotName] = null;
                const entry = findById(store, wantedContentId);
                missing.push(entry ? entry.name : wantedContentId);
            }
            continue;
        }

        const matchingInstance = gameState.inventory.gear.find(item => item.contentId === wantedContentId);
        if (matchingInstance) {
            gameState.equippedSetup[slotName] = matchingInstance.instanceId;
        } else {
            gameState.equippedSetup[slotName] = null;
            const entry = findById(store, wantedContentId);
            missing.push(entry ? entry.name : wantedContentId);
        }
    }

    if (missing.length > 0) {
        return {
            ok: true,
            message: "Loaded \"" + name + "\", but you no longer have: " + missing.join(", ") + "."
        };
    }
    return { ok: true, message: "Loaded \"" + name + "\"." };
}

function deleteSavedSetup(gameState, name) {
    gameState.savedSetups = (gameState.savedSetups || []).filter(entry => entry.name !== name);
}
