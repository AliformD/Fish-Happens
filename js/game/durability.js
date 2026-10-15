// ---------------------------------------------------------------------------
// durability.js
// Gear that wears out and gear that can be lost outright.
//
// Two separate mechanics, matched to the two kinds of failure the design asks
// for:
//
//   - Rods, reels and lines wear down a little every cast (fastest on lines)
//     and are destroyed for good once their condition reaches zero (roadmap
//     2, phase 25) - unless the player repairs one first by trading in two
//     spare copies of the same piece (Angel, 2026-10-14; repairGear below).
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

// ---------------------------------------------------------------------------
// Repair (Angel, 2026-10-14)
// ---------------------------------------------------------------------------

/**
 * How many spare copies a repair takes, from game_config durability.repair.
 * 0 (or no config at all) means repair is switched off.
 */
function repairSparesNeeded(store) {
    const repair = (store.gameConfig.durability || {}).repair || {};
    return typeof repair.spares_needed === "number" && repair.spares_needed > 0
        ? Math.floor(repair.spares_needed) : 0;
}

/**
 * How many rarity steps below the piece a spare may be, from game_config
 * durability.repair.max_rarity_steps_below (Angel, 2026-10-15: same rarity or
 * the one directly below, so commons can never fix legendary gear). Missing
 * means 1.
 */
function repairMaxRarityStepsBelow(store) {
    const repair = (store.gameConfig.durability || {}).repair || {};
    return typeof repair.max_rarity_steps_below === "number" && repair.max_rarity_steps_below >= 0
        ? Math.floor(repair.max_rarity_steps_below) : 1;
}

/**
 * The rarities a spare may be to repair this piece, its own first, read from
 * the rarity ladder in the game data. Empty when the piece has no rarity on
 * the ladder.
 */
function listRepairSpareRarities(store, entry, instance) {
    const ladder = store.vocabulary.rarities || [];
    const targetRank = ladder.indexOf(effectiveGearRarity(entry, instance));
    if (targetRank < 0) {
        return [];
    }
    const lowestRank = Math.max(0, targetRank - repairMaxRarityStepsBelow(store));
    return ladder.slice(lowestRank, targetRank + 1).reverse();
}

/**
 * The copies that could be traded in to repair one rod, reel or line: the
 * exact same piece (same content id), at the same rarity or up to
 * max_rarity_steps_below lower (one step by default), never the
 * one being repaired and never one that is on the rod right now. Cheapest
 * first - lowest rarity, then most worn - so a repair always uses up the
 * least valuable spares.
 */
function listRepairSpares(store, gameState, instanceId) {
    const target = gameState.inventory.gear.find(item => item.instanceId === instanceId);
    const entry = target ? findById(store, target.contentId) : null;
    if (!target || !entry || !WEARABLE_STORES.includes(entry._storeName)) {
        return [];
    }

    const ladder = store.vocabulary.rarities || [];
    const targetRank = ladder.indexOf(effectiveGearRarity(entry, target));
    const lowestRank = targetRank - repairMaxRarityStepsBelow(store);
    const equippedIds = Object.values(gameState.equippedSetup || {});

    return gameState.inventory.gear
        .filter(function (other) {
            return other.instanceId !== instanceId
                && other.contentId === target.contentId
                && !equippedIds.includes(other.instanceId)
                && ladder.indexOf(effectiveGearRarity(entry, other)) <= targetRank
                && ladder.indexOf(effectiveGearRarity(entry, other)) >= lowestRank;
        })
        .sort(function (left, right) {
            const rankGap = ladder.indexOf(effectiveGearRarity(entry, left))
                - ladder.indexOf(effectiveGearRarity(entry, right));
            if (rankGap !== 0) {
                return rankGap;
            }
            return describeConditionFraction(store, left, entry).fraction
                - describeConditionFraction(store, right, entry).fraction;
        });
}

/**
 * Whether one rod, reel or line can be repaired right now, and why not.
 * Returns { canRepair, needed, sparesOwned, reason } - reason is "off",
 * "not_wearable", "full" or "not_enough_spares" when canRepair is false.
 */
function describeRepair(store, gameState, instanceId) {
    const needed = repairSparesNeeded(store);
    const target = gameState.inventory.gear.find(item => item.instanceId === instanceId);
    const entry = target ? findById(store, target.contentId) : null;
    const result = { canRepair: false, needed: needed, sparesOwned: 0, reason: "off" };

    if (needed === 0) {
        return result;
    }
    if (!target || !entry || !WEARABLE_STORES.includes(entry._storeName)) {
        result.reason = "not_wearable";
        return result;
    }

    result.sparesOwned = listRepairSpares(store, gameState, instanceId).length;
    if (getGearCondition(store, target, entry) >= computeMaxDurability(store, entry, target)) {
        result.reason = "full";
        return result;
    }
    if (result.sparesOwned < needed) {
        result.reason = "not_enough_spares";
        return result;
    }

    result.canRepair = true;
    result.reason = null;
    return result;
}

/**
 * Repairs one rod, reel or line back to full condition, using up the
 * cheapest spares listRepairSpares finds. The spares are gone for good.
 */
function repairGear(store, gameState, instanceId) {
    const check = describeRepair(store, gameState, instanceId);
    if (!check.canRepair) {
        const reasons = {
            off: "Repairs are switched off.",
            not_wearable: "Only rods, reels and lines can be repaired.",
            full: "That is already in full condition.",
            not_enough_spares: "You need " + check.needed + " spare copies of it, at the same rarity or one below."
        };
        return { ok: false, message: reasons[check.reason] || "That cannot be repaired." };
    }

    const target = gameState.inventory.gear.find(item => item.instanceId === instanceId);
    const entry = findById(store, target.contentId);
    const spares = listRepairSpares(store, gameState, instanceId).slice(0, check.needed);
    const spareIds = spares.map(spare => spare.instanceId);

    gameState.inventory.gear = gameState.inventory.gear.filter(item => !spareIds.includes(item.instanceId));
    target.condition = computeMaxDurability(store, entry, target);

    recordEvent(store, gameState, "Repaired your " + entry.name + " with " + spares.length
        + " spare copies. It is like new.", "good");

    return { ok: true, message: "Your " + entry.name + " is like new.", usedSpares: spares };
}

/**
 * Gear already in a save gets its condition scaled once when max_by_rarity
 * goes up (game_config durability.condition_scale / condition_scale_version),
 * so an update never makes owned gear look more worn than it was. A new game
 * starts at the current version, so this does nothing for it. Returns true
 * when it changed anything.
 */
function scaleSavedGearCondition(store, gameState) {
    const config = store.gameConfig.durability || {};
    const version = typeof config.condition_scale_version === "number" ? config.condition_scale_version : 0;
    const applied = typeof gameState.gearConditionScaleVersion === "number" ? gameState.gearConditionScaleVersion : 0;
    if (applied >= version) {
        return false;
    }

    const scale = typeof config.condition_scale === "number" ? config.condition_scale : 1;
    const gear = gameState.inventory && Array.isArray(gameState.inventory.gear) ? gameState.inventory.gear : [];
    for (const instance of gear) {
        const entry = findById(store, instance.contentId);
        if (!entry || typeof instance.condition !== "number" || !isFinite(instance.condition)) {
            continue;
        }
        instance.condition = Math.min(computeMaxDurability(store, entry, instance),
            Math.round(instance.condition * scale));
    }

    gameState.gearConditionScaleVersion = version;
    return true;
}
