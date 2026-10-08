// ---------------------------------------------------------------------------
// durability.js
// Gear that wears out and gear that can be lost outright.
//
// Two separate mechanics, matched to the two kinds of failure the design asks
// for:
//
//   - Rods, reels and lines wear down a little every cast (fastest on lines)
//     and are destroyed for good once their condition reaches zero. No
//     repair - that is the whole point (roadmap 2, phase 25).
//   - Lures and rigs do not wear down. Instead, each FAILED cast rolls a
//     per-rarity chance to lose the equipped one outright. A snapped line is
//     the one exception: it always takes both, no roll involved.
//
// Bait needs nothing from this file - consumeOneBaitUse already spends it on
// every single cast regardless of outcome, so "gone with the line" is already
// true for bait by construction.
// ---------------------------------------------------------------------------

/**
 * The rod/reel/line stores that wear down gradually.
 */
const WEARABLE_STORES = ["rods", "reels", "lines"];
const WEARABLE_SLOTS = ["rod", "reel", "line"];

/**
 * The lure/rig slots that can be lost outright on a failed cast.
 */
const LOSABLE_SLOTS = ["lure", "rig"];

/**
 * Which rarity actually governs one gear instance's durability and loss odds.
 *
 * A box roadmap 3 lets pull from a pool with no rarity written on the content
 * at all - "Muskie Hunter" is always Muskie Hunter, but the COPY you pull can
 * be a common that wears out in a week or a mythic that lasts, decided at the
 * moment it is created. That rolled rarity lives on the instance
 * (instance.rarity). When there is none - every piece of gear before roadmap
 * 3, and any of it for a long time yet - this falls back to the rarity
 * written on the content entry itself, exactly as it has always worked.
 */
function effectiveGearRarity(contentEntry, instance) {
    if (instance && typeof instance.rarity === "string") {
        return instance.rarity;
    }
    return contentEntry ? contentEntry.rarity : undefined;
}

/**
 * The rarity of whatever is equipped in one setup slot right now - the rolled
 * rarity of that exact copy when it has one, otherwise the content entry's
 * own. Bait lives in stacks rather than copies, so it always reads the
 * content entry. Returns undefined for an empty slot or a rarity-less item.
 * (Roadmap 4, phase 54 - the cast bar reads the rod's; the hook set will read
 * the bait's, lure's and rig's.)
 */
function equippedGearRarity(store, gameState, slotName) {
    const storedValue = gameState.equippedSetup ? gameState.equippedSetup[slotName] : null;
    if (!storedValue) {
        return undefined;
    }
    if (slotName === "bait") {
        const bait = findById(store, storedValue);
        return bait ? bait.rarity : undefined;
    }

    const instance = gameState.inventory.gear.find(item => item.instanceId === storedValue);
    const contentEntry = instance ? findById(store, instance.contentId) : null;
    return contentEntry ? effectiveGearRarity(contentEntry, instance) : undefined;
}

/**
 * The starting - and maximum - condition for a piece of gear, purely from its
 * rarity. Missing config or an unrecognised rarity reads as indestructible
 * rather than crashing or breaking the instance immediately.
 *
 * instance is optional - pass it when checking an owned instance so a rolled
 * per-copy rarity is honoured; omit it (or call before the instance exists)
 * to fall back to the content entry's own rarity.
 */
function computeMaxDurability(store, contentEntry, instance) {
    const table = (store.gameConfig.durability || {}).max_by_rarity || {};
    const max = table[effectiveGearRarity(contentEntry, instance)];
    return typeof max === "number" ? max : Infinity;
}

/**
 * The condition a brand new instance of this gear should start at, or
 * undefined when this gear type does not wear at all - so a lure or a rig
 * never carries a meaningless condition number.
 *
 * instance is the shell of the instance being created - already carrying its
 * rolled rarity, if it has one, before condition is added to it - so a
 * rarity-less content entry still starts at the right maximum for THIS copy.
 */
function startingConditionFor(store, contentEntry, instance) {
    if (!contentEntry || !WEARABLE_STORES.includes(contentEntry._storeName)) {
        return undefined;
    }
    return computeMaxDurability(store, contentEntry, instance);
}

/**
 * How much condition one cast costs a given gear store ("rods", "reels" or
 * "lines"). Lures, rigs and bait are never in this table, so they always
 * read as zero - they simply do not wear this way.
 */
function wearRatePerCast(store, storeName) {
    const table = (store.gameConfig.durability || {}).wear_per_cast || {};
    return typeof table[storeName] === "number" ? table[storeName] : 0;
}

/**
 * The condition a gear instance is actually sitting at right now.
 *
 * A save written before this phase (or any instance nothing has ticked yet)
 * has no condition field at all - that reads as freshly full, not as broken
 * and not as a crash.
 */
function getGearCondition(store, instance, contentEntry) {
    return typeof instance.condition === "number"
        ? instance.condition
        : computeMaxDurability(store, contentEntry, instance);
}

/**
 * What fraction of its maximum a gear instance has left, and whether that is
 * low enough to warrant a warning colour on its condition bar.
 */
function describeConditionFraction(store, instance, contentEntry) {
    const max = computeMaxDurability(store, contentEntry, instance);
    const current = getGearCondition(store, instance, contentEntry);
    const fraction = max > 0 && isFinite(max) ? Math.max(0, Math.min(1, current / max)) : 1;

    const warningFraction = typeof (store.gameConfig.durability || {}).warning_fraction === "number"
        ? store.gameConfig.durability.warning_fraction
        : 0.2;

    return { fraction: fraction, isLow: fraction <= warningFraction };
}

/**
 * Removes a broken or lost gear instance for good: out of the inventory, off
 * whatever slot it was equipped to, with a plain-language reason logged.
 */
function breakGearInstance(store, gameState, instanceId, message) {
    const inventory = gameState.inventory.gear;
    const index = inventory.findIndex(item => item.instanceId === instanceId);
    if (index >= 0) {
        inventory.splice(index, 1);
    }

    for (const slotName of Object.keys(gameState.equippedSetup)) {
        if (gameState.equippedSetup[slotName] === instanceId) {
            gameState.equippedSetup[slotName] = null;
        }
    }

    recordEvent(store, gameState, message, "bad");
}

/**
 * Wears the equipped rod, reel and line down by one cast's worth, destroying
 * anything that runs out. Called once per cast, unconditionally - the same
 * way consumeOneBaitUse already runs unconditionally every cast.
 *
 * Returns the messages for whatever broke, for the outcome card.
 */
function tickWearForCast(store, gameState) {
    const messages = [];

    for (const slotName of WEARABLE_SLOTS) {
        const instanceId = gameState.equippedSetup[slotName];
        if (!instanceId) {
            continue;
        }

        const instance = gameState.inventory.gear.find(item => item.instanceId === instanceId);
        const contentEntry = instance ? findById(store, instance.contentId) : null;
        if (!instance || !contentEntry) {
            continue;
        }

        const wear = wearRatePerCast(store, GEAR_STORE_FOR_SLOT[slotName]);
        if (wear <= 0) {
            continue;
        }

        const remaining = getGearCondition(store, instance, contentEntry) - wear;

        if (remaining <= 0) {
            const message = "Your " + contentEntry.name + " wore through and is gone.";
            breakGearInstance(store, gameState, instanceId, message);
            messages.push(message);
        } else {
            instance.condition = remaining;
        }
    }

    return messages;
}

/**
 * Rolls whether the equipped lure and/or rig survive a failed cast.
 *
 * isLineSnap makes this deterministic rather than a roll - "the lure and bait
 * or rig are gone with the line" is definite, not a chance, when the line
 * itself is what failed.
 *
 * Returns the messages for whatever was lost, for the outcome card.
 */
function rollLureRigLossOnFailure(store, gameState, isLineSnap) {
    const messages = [];
    const lossTable = (store.gameConfig.durability || {}).lure_rig_loss_chance_by_rarity || {};

    for (const slotName of LOSABLE_SLOTS) {
        const instanceId = gameState.equippedSetup[slotName];
        if (!instanceId) {
            continue;
        }

        const instance = gameState.inventory.gear.find(item => item.instanceId === instanceId);
        const contentEntry = instance ? findById(store, instance.contentId) : null;
        if (!instance || !contentEntry) {
            continue;
        }

        const rarity = effectiveGearRarity(contentEntry, instance);
        const chance = typeof lossTable[rarity] === "number" ? lossTable[rarity] : 0;
        const lost = isLineSnap || chanceSucceedsFromBag("gear_loss", chance);
        if (!lost) {
            continue;
        }

        const message = isLineSnap
            ? "The line took your " + contentEntry.name + " with it."
            : "Your " + contentEntry.name + " broke off and is gone.";
        breakGearInstance(store, gameState, instanceId, message);
        messages.push(message);
    }

    return messages;
}
