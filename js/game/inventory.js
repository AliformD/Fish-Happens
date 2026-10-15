// ---------------------------------------------------------------------------
// inventory.js
// Adding things to and taking things out of the player's storage.
//
// Every store (gear, bait, livewell, and the four trophy walls) has its own
// separate cap, because scarcity is the point - a full gear inventory forces
// you to decide what a setup is FOR. (Design spec section 9.1.)
// ---------------------------------------------------------------------------

/**
 * The cap for one store, read from game_config.json plus any bought upgrades.
 */
function getCapacity(store, gameState, storeName) {
    const caps = store.gameConfig.inventory_caps || {};
    const baseCap = typeof caps[storeName] === "number" ? caps[storeName] : 0;

    // Upgrades are stored as a list of ids, and each one says in upgrades.json
    // which inventory it grows and by how much. Adding a new upgrade is a data
    // change - this loop never needs touching.
    let bonusFromUpgrades = 0;
    for (const upgradeId of (gameState.upgrades || [])) {
        const upgrade = findById(store, upgradeId);
        if (upgrade && upgrade.grows_store === storeName && typeof upgrade.extra_slots === "number") {
            bonusFromUpgrades += upgrade.extra_slots;
        }
    }

    // Boats work the same way, except one boat can grow several inventories
    // at once (its own gear and livewell capacity), so each boat names a
    // small map of storeName -> extra slots instead of just one pair. See
    // boats.json. (Roadmap 2, phase 28.)
    let bonusFromBoats = 0;
    for (const boatId of (gameState.boats || [])) {
        const boat = findById(store, boatId);
        if (boat && boat.grows && typeof boat.grows[storeName] === "number") {
            bonusFromBoats += boat.grows[storeName];
        }
    }

    return baseCap + bonusFromUpgrades + bonusFromBoats;
}

/**
 * Which storage a piece of gear takes up a slot in. Most gear uses gear
 * space, but game_config's bait_space_stores names the kinds that sit with
 * the bait instead - lures and rigs, so a Bait Box never hands over
 * something only gear space can hold (Angel, 2026-10-15). They still live in
 * the gear list underneath, each copy with its own rarity, so equipping,
 * losing and selling them all work the way they always have; only the
 * counting moves.
 */
function storageSpaceForGear(store, entry) {
    if (!entry) {
        return "gear";
    }
    if (entry._storeName === "baits") {
        return "bait";
    }
    const baitSpaceStores = (store && store.gameConfig && store.gameConfig.bait_space_stores) || [];
    return baitSpaceStores.includes(entry._storeName) ? "bait" : "gear";
}

/**
 * How many slots of one storage are in use.
 *
 * Gear space counts every copy, the same as always. Bait space counts each
 * bait stack, plus one slot per KIND of lure or rig held - three copies of the same
 * spinner share a slot, like a stack of bait - so a pile of spares never
 * crowds the bait out.
 *
 * Pass the content store so a lure or rig can be told apart from a rod; without it
 * the old plain count is all that can be given.
 */
function getUsedSlots(gameState, storeName, store) {
    const list = gameState.inventory[storeName];
    const plainCount = Array.isArray(list) ? list.length : 0;
    if (!store || (storeName !== "gear" && storeName !== "bait")) {
        return plainCount;
    }

    const gear = gameState.inventory.gear || [];
    if (storeName === "gear") {
        return gear.filter(function (instance) {
            return storageSpaceForGear(store, store.byId[instance.contentId]) === "gear";
        }).length;
    }

    const gearKindsInBaitSpace = new Set();
    for (const instance of gear) {
        if (storageSpaceForGear(store, store.byId[instance.contentId]) === "bait") {
            gearKindsInBaitSpace.add(instance.contentId);
        }
    }
    return plainCount + gearKindsInBaitSpace.size;
}

function hasRoomIn(store, gameState, storeName) {
    return getUsedSlots(gameState, storeName, store) < getCapacity(store, gameState, storeName);
}

/**
 * Whether one more copy of this gear fits. A lure or rig of a kind already held
 * always fits - it joins that kind's slot the way a bait restocks its stack.
 */
function hasRoomForGear(store, gameState, contentId) {
    const entry = store.byId[contentId];
    const space = storageSpaceForGear(store, entry);
    if (space === "bait" && entry._storeName !== "baits"
        && gameState.inventory.gear.some(instance => instance.contentId === contentId)) {
        return true;
    }
    return hasRoomIn(store, gameState, space);
}

/**
 * The setup slots a cast cannot happen without. Bait and lure are not on this
 * list because the free bait from game_config always exists, so running out
 * of those is never an unrecoverable dead end the way owning zero rods is.
 */
const ESSENTIAL_SETUP_SLOTS = ["rod", "reel", "line"];

/**
 * Does the player own at least one piece of gear from this store - "rods",
 * "reels" or "lines" - anywhere in their inventory? Ownership, not what is
 * currently equipped: an unequipped rod just needs a trip to the Gear screen,
 * which is not the dead end Phase 10 exists to prevent.
 */
function ownsAnyGearOfStore(store, gameState, storeName) {
    for (const instance of gameState.inventory.gear) {
        const entry = store.byId[instance.contentId];
        if (entry && entry._storeName === storeName) {
            return true;
        }
    }
    return false;
}

/**
 * Which essential slots ("rod", "reel", "line") the player owns nothing for
 * at all. An empty list means a legal setup is always reachable without
 * outside help. (Design spec section 14, question 8.)
 */
function listMissingEssentialGear(store, gameState) {
    const missing = [];
    for (const slotName of ESSENTIAL_SETUP_SLOTS) {
        const storeName = GEAR_STORE_FOR_SLOT[slotName];
        if (!ownsAnyGearOfStore(store, gameState, storeName)) {
            missing.push(slotName);
        }
    }
    return missing;
}

// ---------------------------------------------------------------------------
// Gear
// ---------------------------------------------------------------------------

/**
 * Puts one piece of gear in the gear inventory.
 *
 * rolledRarity is optional - hand it in when this instance came from a box
 * roll of content that has no rarity of its own (roadmap 3), so THIS copy
 * carries the rarity that was actually rolled rather than reading as
 * indestructible. Content that still writes its own rarity needs nothing
 * here at all; effectiveGearRarity falls back to it unchanged.
 *
 * Room is checked in whichever storage it takes up (storageSpaceForGear):
 * gear space for a rod, bait space for a lure or rig.
 *
 * Returns the new instance, or null when there was no room.
 */
function addGear(store, gameState, contentId, rolledRarity) {
    if (!hasRoomForGear(store, gameState, contentId)) {
        return null;
    }
    const instance = {
        instanceId: takeNextInstanceId(gameState, "g"),
        contentId: contentId
    };
    if (typeof rolledRarity === "string") {
        instance.rarity = rolledRarity;
    }
    const startingCondition = startingConditionFor(store, store.byId[contentId], instance);
    if (startingCondition !== undefined) {
        instance.condition = startingCondition;
    }
    gameState.inventory.gear.push(instance);
    return instance;
}

// ---------------------------------------------------------------------------
// Bait
// ---------------------------------------------------------------------------

/**
 * Finds the bait stack the player is currently fishing with.
 */
function findBaitStack(gameState, baitContentId) {
    for (const stack of gameState.inventory.bait) {
        if (stack.contentId === baitContentId) {
            return stack;
        }
    }
    return null;
}

/**
 * Whether a Bait Box rolls its own rarity for this bait (game_config's
 * box_bait.rolls_rarity, Angel 2026-10-09). When it does, a bait is a
 * candidate at every rarity in a box, the same as a rarity-less lure or rig,
 * and the rarity it lands on decides the size of the stack.
 */
function boxBaitRollsRarity(store, gearItem) {
    const config = (store.gameConfig || {}).box_bait || {};
    return config.rolls_rarity === true && !!gearItem && gearItem._storeName === "baits";
}

/**
 * How many casts a stack of this bait holds. With no rarity (the Bait tab,
 * the dev tools) it is the bait's own uses. A box pull multiplies that by
 * box_bait.uses_multiplier_by_rarity for the rarity it rolled, so a rare
 * Crab is five normal stacks in one.
 */
function computeBoxBaitUses(store, baitEntry, rolledRarity) {
    const usesPerStack = typeof baitEntry.uses === "number" ? baitEntry.uses : 1;
    const config = (store.gameConfig || {}).box_bait || {};
    const multipliers = config.uses_multiplier_by_rarity || {};
    const multiplier = config.rolls_rarity === true && rolledRarity
        && typeof multipliers[rolledRarity] === "number"
        ? multipliers[rolledRarity] : 1;
    return Math.max(1, Math.round(usesPerStack * multiplier));
}

/**
 * Stows a bait a tackle box or special-item grant handed over - the same
 * restock-or-create move buyBait makes, since a bait pull has no separate
 * per-copy identity to track the way a rod or lure instance does. Returns
 * the stack, or null when there was no room for a brand new one.
 */
function stowGrantedBait(store, gameState, baitEntry, rolledRarity) {
    const usesPerStack = computeBoxBaitUses(store, baitEntry, rolledRarity);
    const existingStack = findBaitStack(gameState, baitEntry.id);

    if (existingStack) {
        if (existingStack.usesRemaining !== Infinity) {
            existingStack.usesRemaining += usesPerStack;
        }
        return existingStack;
    }

    if (!hasRoomIn(store, gameState, "bait")) {
        return null;
    }

    const stack = { contentId: baitEntry.id, usesRemaining: usesPerStack };
    gameState.inventory.bait.push(stack);
    return stack;
}

/**
 * Stows one piece of gear a tackle box or special-item grant handed over.
 * Bait never lives in the gear inventory - it is a consumable stack, not a
 * durability-tracked instance - so a rolled bait routes to stowGrantedBait
 * instead of addGear. Everything else works exactly as it always has.
 *
 * (Roadmap 3, phase 41 - openTackleBox and cast.js's special-grant loop
 * both called addGear unconditionally before this existed, which meant a
 * real bait_bucket pull silently vanished into the gear array, since
 * nothing that reads bait ever looks there.)
 *
 * Returns a truthy value on success, or null when there was no room.
 */
function stowGrantedGear(store, gameState, contentId, rolledRarity) {
    const entry = store.byId[contentId];
    if (entry && entry._storeName === "baits") {
        return stowGrantedBait(store, gameState, entry, rolledRarity);
    }
    return addGear(store, gameState, contentId, rolledRarity);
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
function consumeOneBaitUse(store, gameState) {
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
function ensureFreeBaitAvailable(store, gameState) {
    const freeBaitId = store.gameConfig.free_bait;
    if (!freeBaitId || !store.byId[freeBaitId]) {
        return;
    }
    const existingStack = findBaitStack(gameState, freeBaitId);
    if (existingStack) {
        // Older saves started the free bait as a normal 20-cast stack that
        // never went down. Make it the unlimited stack it always acted as.
        existingStack.usesRemaining = Infinity;
        existingStack.isFreeBait = true;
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
function addToLivewell(store, gameState, catchResult) {
    if (!hasRoomIn(store, gameState, "livewell")) {
        return null;
    }

    const storedItem = {
        instanceId: takeNextInstanceId(gameState, "c"),
        contentId: catchResult.catchable.id,
        sizeInPounds: catchResult.sizeInPounds,
        isTrophy: catchResult.isTrophy,
        isWorldRecord: catchResult.isWorldRecord,

        // Which size band the catch landed in - a mounted fish's own trophy
        // bonus is scaled by this. (Roadmap 2, phase 31.)
        sizeBandId: catchResult.sizeBandId,

        caughtOnDay: gameState.world.day,

        // Where it came from, because a bonus on saltwater catches has no
        // other way of knowing. The fish entry itself cannot say - the same
        // species can live in more than one place.
        caughtAtLocation: gameState.world.location
    };

    gameState.inventory.livewell.push(storedItem);
    return storedItem;
}

function removeFromLivewell(gameState, instanceId) {
    const livewell = gameState.inventory.livewell;
    for (let index = 0; index < livewell.length; index++) {
        if (livewell[index].instanceId === instanceId) {
            return livewell.splice(index, 1)[0];
        }
    }
    return null;
}

function findInLivewell(gameState, instanceId) {
    for (const item of gameState.inventory.livewell) {
        if (item.instanceId === instanceId) {
            return item;
        }
    }
    return null;
}

// ---------------------------------------------------------------------------
// The trophy walls (one per location tier)
//
// Four separate display stores instead of one flat "display" - which wall a
// fish lands on is decided by where it was caught, not chosen by the player.
// (Roadmap 2, phase 31.)
// ---------------------------------------------------------------------------

const DISPLAY_STORE_NAMES = ["display_creek", "display_river", "display_lake", "display_ocean"];

/**
 * Which trophy wall a livewell item belongs on, worked out from the tier of
 * the location it was caught at. Falls back to "creek" for a location that
 * no longer exists in the content files, rather than crashing.
 */
function displayStoreNameFor(store, item) {
    const location = findById(store, item.caughtAtLocation);
    const tier = location && location.tier ? location.tier : "creek";
    return "display_" + tier;
}

/**
 * Moves a fish out of the livewell and onto the trophy wall matching the
 * tier of the water it was caught in.
 *
 * A displayed fish is kept permanently and can never be sold. That is the
 * whole point of it - it costs you the money the fish was worth, which is what
 * makes choosing to keep one mean something. (Design spec 9.1.)
 */
function moveToDisplayCase(store, gameState, instanceId) {
    const item = findInLivewell(gameState, instanceId);
    if (!item) {
        return { ok: false, message: "That is not in your livewell." };
    }

    const storeName = displayStoreNameFor(store, item);
    const tierName = storeName.slice("display_".length);

    if (!hasRoomIn(store, gameState, storeName)) {
        return { ok: false, message: "Your " + tierName + " wall is full." };
    }

    removeFromLivewell(gameState, instanceId);
    gameState.inventory[storeName].push(item);

    const catchable = findById(store, item.contentId);
    recordEvent(store, gameState,
        "Put a " + (catchable ? catchable.name : item.contentId) + " on display.", "great");

    return { ok: true, message: "On display." };
}

/**
 * Takes a fish back off whichever wall it is on and returns it to the
 * livewell, where it can be sold or released like anything else. The caller
 * only has an instanceId, not the tier, so this checks all four.
 */
function takeOffDisplay(store, gameState, instanceId) {
    for (const storeName of DISPLAY_STORE_NAMES) {
        const displayCase = gameState.inventory[storeName];

        let foundIndex = -1;
        for (let index = 0; index < displayCase.length; index++) {
            if (displayCase[index].instanceId === instanceId) {
                foundIndex = index;
            }
        }

        if (foundIndex < 0) {
            continue;
        }
        if (!hasRoomIn(store, gameState, "livewell")) {
            return { ok: false, message: "No room in your livewell to take it down." };
        }

        const item = displayCase.splice(foundIndex, 1)[0];
        gameState.inventory.livewell.push(item);
        return { ok: true, message: "Taken down." };
    }

    return { ok: false, message: "That is not on display." };
}

/**
 * Every currently mounted specimen of one species, across all four walls.
 * Taking a mount down removes it from this list immediately - the bonus
 * below is "as long as it stays on the wall", not "once ever caught".
 */
function listMountedItemsForSpecies(store, gameState, contentId) {
    const matches = [];
    for (const storeName of DISPLAY_STORE_NAMES) {
        for (const item of (gameState.inventory[storeName] || [])) {
            if (item.contentId === contentId) {
                matches.push(item);
            }
        }
    }
    return matches;
}

/**
 * The permanent per-species bonus a mounted fish earns, scaled by the BEST
 * currently-mounted specimen's own size band - never summed across several
 * mounts of the same species, which would make mounting ten of the same fish
 * an obvious way to multiply the bonus. A mounted world record ignores the
 * band table and pays its own two flat numbers instead, and does not stack
 * with the band bonus. Both fields feed the two shared channels: the sell
 * side (js/game/economy.js's listSpeciesBonusesApplying) and the size-roll
 * side (js/game/journal.js's computeSizeRollModifiers). (Roadmap 2, phase 31.)
 * A third field, spawnBonusFraction, makes that species show up more often -
 * read by computeSpawnBoost in js/game/bite.js. (Roadmap 4, phase 55.)
 */
function computeMountedTrophyBonus(store, gameState, catchable) {
    const config = store.gameConfig.mounted_trophy || {};
    const mounted = listMountedItemsForSpecies(store, gameState, catchable.id);

    if (mounted.length === 0) {
        return { sellBonusFraction: 0, sizeBonusFraction: 0, spawnBonusFraction: 0, isWorldRecordBonus: false };
    }

    const hasWorldRecord = mounted.some(function (item) { return item.isWorldRecord === true; });
    if (hasWorldRecord) {
        return {
            sellBonusFraction: typeof config.world_record_sell_bonus === "number" ? config.world_record_sell_bonus : 0,
            sizeBonusFraction: typeof config.world_record_size_bonus === "number" ? config.world_record_size_bonus : 0,
            spawnBonusFraction: typeof config.world_record_spawn_boost === "number" ? config.world_record_spawn_boost : 0,
            isWorldRecordBonus: true
        };
    }

    const bandOrder = ((store.gameConfig.catch || {}).size_bands || []).map(function (band) { return band.id; });
    let bestRank = -1;
    for (const item of mounted) {
        const rank = bandOrder.indexOf(item.sizeBandId);
        if (rank > bestRank) {
            bestRank = rank;
        }
    }
    if (bestRank < 0) {
        return { sellBonusFraction: 0, sizeBonusFraction: 0, spawnBonusFraction: 0, isWorldRecordBonus: false };
    }

    const bandId = bandOrder[bestRank];
    const sellByBand = config.sell_bonus_by_band || {};
    const sizeByBand = config.size_bonus_by_band || {};
    const spawnByBand = config.spawn_boost_by_band || {};
    return {
        sellBonusFraction: typeof sellByBand[bandId] === "number" ? sellByBand[bandId] : 0,
        sizeBonusFraction: typeof sizeByBand[bandId] === "number" ? sizeByBand[bandId] : 0,
        spawnBonusFraction: typeof spawnByBand[bandId] === "number" ? spawnByBand[bandId] : 0,
        isWorldRecordBonus: false
    };
}
