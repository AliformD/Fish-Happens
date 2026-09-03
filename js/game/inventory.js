// ---------------------------------------------------------------------------
// inventory.js
// Adding things to and taking things out of the player's storage.
//
// There are four separate stores with separate caps, because scarcity is the
// point - a full gear inventory forces you to decide what a setup is FOR.
// (Design spec section 9.1.)
// ---------------------------------------------------------------------------

import { takeNextInstanceId } from "./state.js";

/**
 * The cap for one store, read from game_config.json plus any bought upgrades.
 */
export function getCapacity(store, gameState, storeName) {
    const caps = store.gameConfig.inventory_caps || {};
    const baseCap = typeof caps[storeName] === "number" ? caps[storeName] : 0;

    // Phase 4 adds purchasable upgrades. Each one records which store it grows
    // and by how much, so this loop never needs changing when new ones appear.
    let bonusFromUpgrades = 0;
    for (const upgrade of (gameState.upgrades || [])) {
        if (upgrade && upgrade.growsStore === storeName && typeof upgrade.extraSlots === "number") {
            bonusFromUpgrades += upgrade.extraSlots;
        }
    }

    return baseCap + bonusFromUpgrades;
}

export function getUsedSlots(gameState, storeName) {
    const list = gameState.inventory[storeName];
    return Array.isArray(list) ? list.length : 0;
}

export function hasRoomIn(store, gameState, storeName) {
    return getUsedSlots(gameState, storeName) < getCapacity(store, gameState, storeName);
}

// ---------------------------------------------------------------------------
// Gear
// ---------------------------------------------------------------------------

/**
 * Puts one piece of gear in the gear inventory.
 * Returns the new instance, or null when there was no room.
 */
export function addGear(store, gameState, contentId) {
    if (!hasRoomIn(store, gameState, "gear")) {
        return null;
    }
    const instance = {
        instanceId: takeNextInstanceId(gameState, "g"),
        contentId: contentId
    };
    gameState.inventory.gear.push(instance);
    return instance;
}

// ---------------------------------------------------------------------------
// Bait
// ---------------------------------------------------------------------------

/**
 * Finds the bait stack the player is currently fishing with.
 */
export function findBaitStack(gameState, baitContentId) {
    for (const stack of gameState.inventory.bait) {
        if (stack.contentId === baitContentId) {
            return stack;
        }
    }
    return null;
}

/**
 * Uses up one go of the equipped bait.
 *
 * The bait named in game_config as "free_bait" never runs out, so the player
 * can always fish their way back out of being broke.
 * (Design spec section 14, question 3.)
 *
 * Returns a short message when a stack ran out, otherwise null.
 */
export function consumeOneBaitUse(store, gameState) {
    const equippedBaitId = gameState.equippedSetup.bait;
    if (!equippedBaitId) {
        return null;
    }

    const baitEntry = store.byId[equippedBaitId];
    if (!baitEntry || baitEntry.consumable !== true) {
        return null;
    }

    if (store.gameConfig.free_bait === equippedBaitId) {
        return null;
    }

    const stack = findBaitStack(gameState, equippedBaitId);
    if (!stack) {
        return null;
    }

    stack.usesRemaining -= 1;

    if (stack.usesRemaining <= 0) {
        removeBaitStack(gameState, stack);
        gameState.equippedSetup.bait = null;
        return "You used the last of your " + baitEntry.name + ".";
    }

    return null;
}

function removeBaitStack(gameState, stackToRemove) {
    const index = gameState.inventory.bait.indexOf(stackToRemove);
    if (index >= 0) {
        gameState.inventory.bait.splice(index, 1);
    }
}

/**
 * Makes sure the free bait is always somewhere the player can reach it, so
 * the game can never reach a dead end with no bait and no money.
 */
export function ensureFreeBaitAvailable(store, gameState) {
    const freeBaitId = store.gameConfig.free_bait;
    if (!freeBaitId || !store.byId[freeBaitId]) {
        return;
    }
    if (findBaitStack(gameState, freeBaitId)) {
        return;
    }
    // The free bait does not count against the bait cap, because its whole job
    // is to be the thing that is always there.
    gameState.inventory.bait.push({
        contentId: freeBaitId,
        usesRemaining: Infinity,
        isFreeBait: true
    });
}

// ---------------------------------------------------------------------------
// The livewell (caught fish waiting to be sold)
// ---------------------------------------------------------------------------

/**
 * Puts a landed catch in the livewell.
 * Returns the stored item, or null when the livewell is full.
 */
export function addToLivewell(store, gameState, catchResult) {
    if (!hasRoomIn(store, gameState, "livewell")) {
        return null;
    }

    const storedItem = {
        instanceId: takeNextInstanceId(gameState, "c"),
        contentId: catchResult.catchable.id,
        sizeInPounds: catchResult.sizeInPounds,
        isTrophy: catchResult.isTrophy,
        caughtOnDay: gameState.world.day
    };

    gameState.inventory.livewell.push(storedItem);
    return storedItem;
}

export function removeFromLivewell(gameState, instanceId) {
    const livewell = gameState.inventory.livewell;
    for (let index = 0; index < livewell.length; index++) {
        if (livewell[index].instanceId === instanceId) {
            return livewell.splice(index, 1)[0];
        }
    }
    return null;
}

export function findInLivewell(gameState, instanceId) {
    for (const item of gameState.inventory.livewell) {
        if (item.instanceId === instanceId) {
            return item;
        }
    }
    return null;
}
