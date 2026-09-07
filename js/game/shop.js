// ---------------------------------------------------------------------------
// shop.js
// Spending money: upgrades, bait, and selling gear back.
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

    if (!Array.isArray(gameState.upgrades)) {
        gameState.upgrades = [];
    }
    gameState.upgrades.push(upgradeId);

    recordEvent(gameState, "Bought the " + upgrade.name + ".", "good");

    return { ok: true, message: upgrade.name + " bought." };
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
        existingStack.usesRemaining += usesPerStack;
        recordEvent(gameState, "Restocked " + baitEntry.name + ".", "neutral");
        return { ok: true, message: "Topped up your " + baitEntry.name + "." };
    }

    if (!hasRoomIn(store, gameState, "bait")) {
        return { ok: false, message: "Your bait box is full. Use something up first." };
    }

    gameState.money -= price;
    gameState.inventory.bait.push({ contentId: baitId, usesRemaining: usesPerStack });
    recordEvent(gameState, "Bought " + baitEntry.name + ".", "neutral");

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

    gameState.inventory.gear.push({
        instanceId: takeNextInstanceId(gameState, "g"),
        contentId: gearId
    });
    gameState.equippedSetup[slotName] = gearId;

    recordEvent(gameState, "Picked up a loaner " + gearEntry.name + ".", "neutral");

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
function gearSellPrice(store, gearEntry) {
    const shopConfig = store.gameConfig.shop || {};
    const fraction = typeof shopConfig.gear_sells_for_fraction === "number"
        ? shopConfig.gear_sells_for_fraction : 0;

    const value = typeof gearEntry.value === "number" ? gearEntry.value : 0;
    return Math.max(0, Math.round(value * fraction));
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

    const price = gearSellPrice(store, gearEntry);
    inventory.splice(foundIndex, 1);
    gameState.money += price;

    // If that was the last one of its kind and it was on the rod, take it off.
    const stillOwnOne = inventory.some(other => other.contentId === instance.contentId);
    if (!stillOwnOne) {
        for (const slotName of Object.keys(gameState.equippedSetup)) {
            if (gameState.equippedSetup[slotName] === instance.contentId) {
                gameState.equippedSetup[slotName] = null;
            }
        }
    }

    recordEvent(gameState, "Sold a " + gearEntry.name + " for " + formatMoney(price) + ".", "neutral");

    return { ok: true, message: "Sold the " + gearEntry.name + ".", earned: price };
}

// ---------------------------------------------------------------------------
// Saved setups
// ---------------------------------------------------------------------------

/**
 * Saves the current rod setup under a name. (Design spec 9.2.)
 *
 * Only the ids are stored, never the gear objects, so a saved setup survives
 * content changes and stays small in the save file.
 */
function saveCurrentSetup(gameState, name) {
    const cleanName = String(name || "").trim();

    if (cleanName.length === 0) {
        return { ok: false, message: "Give the setup a name first." };
    }

    if (!Array.isArray(gameState.savedSetups)) {
        gameState.savedSetups = [];
    }

    const slots = Object.assign({}, gameState.equippedSetup);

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
        const wantedId = saved.slots[slotName] || null;

        if (wantedId === null) {
            gameState.equippedSetup[slotName] = null;
            continue;
        }

        const stillOwned = slotName === "bait"
            ? findBaitStack(gameState, wantedId) !== null
            : gameState.inventory.gear.some(item => item.contentId === wantedId);

        if (stillOwned) {
            gameState.equippedSetup[slotName] = wantedId;
        } else {
            gameState.equippedSetup[slotName] = null;
            const entry = findById(store, wantedId);
            missing.push(entry ? entry.name : wantedId);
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
