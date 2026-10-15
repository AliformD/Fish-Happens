// ---------------------------------------------------------------------------
// crates.js
// Opening tackle boxes. (Design spec 4.4 and Phase 4.)
//
// This is the FIRST of the game's two nested random pulls. The box decides
// what gear you own; the gear decides which table every cast rolls on. That is
// why a box is not a power-up - it is a key to a different pool of fish.
//
// Nothing here names a single piece of gear. It works from the rarity odds in
// tackleboxes.json and whatever happens to be in the gear files.
// ---------------------------------------------------------------------------

/**
 * Where a rarity sits in the ladder. Higher is rarer.
 * The ladder itself comes from the vocabulary, so adding a rarity to
 * game_config puts it in the right place here automatically.
 */
function rarityRank(store, rarityName) {
    const ladder = store.vocabulary.rarities || [];
    return ladder.indexOf(rarityName);
}

/**
 * Every piece of gear of a given rarity.
 *
 * "pool" is a name from the box's guaranteed list - "any_gear" for
 * everything, or one of GEAR_POOL_NAMES's specific store names (rods, reels,
 * lines, baits, lures, rigs) to restrict a slot to just that kind. That is
 * what turns a "Line Spool Box" into a box that only ever holds lines,
 * rather than a label with no effect. (Design spec 14, item 9.) An
 * unrecognised pool name falls back to everything rather than turning up
 * nothing - the validator is what catches the typo.
 *
 * Anything marked excluded_from_boxes never turns up here - that is how the
 * emergency loaner gear from Phase 10 stays a deliberate rescue rather than
 * a chance at a free (if terrible) prize. (Design spec 14, question 8.)
 *
 * A gear entry with NO rarity of its own (roadmap 3 - "Muskie Hunter" is
 * always Muskie Hunter, but the copy you pull decides its own rarity) is a
 * candidate at EVERY rarity, not just one. That is what lets it be found
 * however far the ladder is walked, and it is why pickGearOfRarity never
 * has to step down past it for want of a matching rank.
 */
function findGearOfRarity(store, poolName, rarityName, tierName) {
    const matching = [];
    for (const gearItem of listGearInPool(store, poolName)) {
        if (gearItem.excluded_from_boxes === true) {
            continue;
        }

        // A box rolls a gear tier first (rollGearTier below). Gear with no
        // tier written on it fits every tier, so untagged content still
        // turns up rather than vanishing from every box.
        if (tierName && gearItem.tier !== undefined && gearItem.tier !== tierName) {
            continue;
        }
        if (gearItem.rarity === rarityName || gearItem.rarity === undefined
            || boxBaitRollsRarity(store, gearItem)) {
            matching.push(gearItem);
        }
    }
    return matching;
}

/**
 * Every piece of gear a pool name covers. A group name (GEAR_POOL_GROUPS in
 * schemas.js, like "rods_reels_lines") joins several stores together; an
 * unrecognised name falls back to everything.
 */
function listGearInPool(store, poolName) {
    if (poolName && GEAR_POOL_GROUPS[poolName]) {
        let joined = [];
        for (const storeName of GEAR_POOL_GROUPS[poolName]) {
            joined = joined.concat(store.lists[storeName] || []);
        }
        return joined;
    }
    if (poolName && poolName !== "any_gear" && store.lists[poolName]) {
        return store.lists[poolName];
    }
    return store.lists.allGear;
}

/**
 * Picks which tier's gear one box pull comes from.
 *
 * A box of a given tier mostly holds its own tier's gear. The odds live in
 * game_config.json under gear_tier_odds:
 *   same_tier       - the box's own tier
 *   one_tier_down   - the tier just below it
 *   one_tier_up     - the tier just above it (a lucky pull)
 *   further         - shared between every tier two or more steps away
 * A tier that does not exist (nothing sits below creek) simply drops off, so
 * a creek box ends up almost entirely creek gear.
 *
 * A box with no tier returns null, which means "any tier".
 */
function rollGearTier(store, tackleBox) {
    if (!tackleBox.tier) {
        return null;
    }

    const ladder = store.vocabulary.location_tiers || [];
    const boxRank = ladder.indexOf(tackleBox.tier);
    if (boxRank < 0) {
        return null;
    }

    const odds = store.gameConfig.gear_tier_odds || {};
    const readOdds = (name, fallback) => typeof odds[name] === "number" ? odds[name] : fallback;
    const sameTier = readOdds("same_tier", 100);
    const oneDown = readOdds("one_tier_down", 0);
    const oneUp = readOdds("one_tier_up", 0);
    const further = readOdds("further", 0);

    let furtherCount = 0;
    for (let rank = 0; rank < ladder.length; rank++) {
        if (Math.abs(rank - boxRank) >= 2) {
            furtherCount += 1;
        }
    }

    const names = [];
    const weights = [];
    let total = 0;
    for (let rank = 0; rank < ladder.length; rank++) {
        const step = rank - boxRank;
        let weight = 0;
        if (step === 0) { weight = sameTier; }
        else if (step === -1) { weight = oneDown; }
        else if (step === 1) { weight = oneUp; }
        else { weight = further / furtherCount; }

        if (weight > 0) {
            names.push(ladder[rank]);
            weights.push(weight);
            total += weight;
        }
    }

    if (total <= 0) {
        return tackleBox.tier;
    }

    let roll = randomFractionFromBag("box_tier:" + tackleBox.tier) * total;
    for (let index = 0; index < names.length; index++) {
        roll -= weights[index];
        if (roll < 0) {
            return names[index];
        }
    }
    return names[names.length - 1];
}

/**
 * Rolls one rarity from a box's odds.
 *
 * minimumRarity, when given, drops everything below it off the table first -
 * that is how a guaranteed slot works.
 */
function rollRarity(store, tackleBox, minimumRarity) {
    const odds = tackleBox.rarity_odds || {};
    const minimumRank = minimumRarity ? rarityRank(store, minimumRarity) : -1;

    const names = [];
    const weights = [];
    let total = 0;

    for (const rarityName of Object.keys(odds)) {
        if (rarityRank(store, rarityName) < minimumRank) {
            continue;
        }
        const weight = typeof odds[rarityName] === "number" ? odds[rarityName] : 0;
        if (weight <= 0) {
            continue;
        }
        names.push(rarityName);
        weights.push(weight);
        total += weight;
    }

    // The box's odds do not reach the guaranteed minimum at all. Rather than
    // hand back nothing, give exactly the minimum that was promised.
    if (names.length === 0) {
        return minimumRarity || null;
    }

    // A guaranteed (pity) roll cuts the low rarities off the ruler, so it
    // rolls on plain luck rather than taking a marble meant for the full one.
    let roll = (minimumRarity ? randomFraction() : randomFractionFromBag("box_rarity:" + tackleBox.id)) * total;
    for (let index = 0; index < names.length; index++) {
        roll -= weights[index];
        if (roll < 0) {
            return names[index];
        }
    }
    return names[names.length - 1];
}

/**
 * Picks an actual item once a rarity has been rolled.
 *
 * If no gear exists at that rarity - easy to do while writing content - it
 * steps DOWN the ladder rather than handing back nothing, and says so, so the
 * player is never silently short-changed a slot.
 *
 * rarityGiven is always the rarity this pick should be TREATED as - for
 * ordinary content that is just gear.rarity, unchanged; for a rarity-less
 * entry (roadmap 3) findGearOfRarity makes it a candidate at every rank, so
 * this never has to step down to find one and rarityGiven always lands on
 * wantedRarity itself. That is what the caller stamps onto the instance it
 * creates - see addGear's rolledRarity parameter.
 */
function pickGearOfRarity(store, poolName, wantedRarity, tierChoices) {
    const ladder = store.vocabulary.rarities || [];

    // tierChoices is the rolled tier first, then what to fall back to if that
    // tier has nothing in this pool - the box's own tier, then any tier at all.
    const tiersToTry = Array.isArray(tierChoices) && tierChoices.length > 0 ? tierChoices : [null];

    for (const tierName of tiersToTry) {
        let rank = rarityRank(store, wantedRarity);

        while (rank >= 0) {
            const rarityName = ladder[rank];
            const candidates = findGearOfRarity(store, poolName, rarityName, tierName);

            if (candidates.length > 0) {
                return {
                    gear: pickOneFrom(candidates),
                    rarityRolled: wantedRarity,
                    rarityGiven: rarityName
                };
            }
            rank -= 1;
        }
    }

    // There is no gear at all. The validator will have said so loudly.
    return null;
}

/**
 * The tiers one pull should try, in order: the tier it rolled, then the box's
 * own tier, then anything. Duplicates are fine - trying a tier twice costs
 * nothing and finds nothing new.
 */
function tierChoicesFor(rolledTier, tackleBox) {
    const choices = [];
    if (rolledTier) { choices.push(rolledTier); }
    if (tackleBox && tackleBox.tier) { choices.push(tackleBox.tier); }
    choices.push(null);
    return choices;
}

/**
 * The rarity to stamp onto a NEW instance for one pull result, or undefined
 * when nothing should be stamped at all.
 *
 * A rarity-bearing gear entry needs nothing - its instance falls back to the
 * content's own rarity exactly as it always has. A rarity-less entry
 * (roadmap 3) needs its rolled rarity written onto the instance being
 * created, or it would read as indestructible. A bait always passes its
 * rolled rarity on, because that decides how big its stack is (box_bait in
 * game_config, see computeBoxBaitUses in inventory.js). Shared by every place that
 * turns a pull result into an owned instance - openTackleBox below, and the
 * special-grant loop in cast.js's finishCastLanded.
 */
function rarityToStampOnInstance(result) {
    if (result.gear.rarity === undefined || result.gear._storeName === "baits") {
        return result.rarityGiven;
    }
    return undefined;
}

/**
 * How many bonus items one opening adds on top (Angel, 2026-10-04). The
 * chance in game_config's loot_bonus_items is rolled once; every time it
 * hits, it is rolled again for one more - so two items is uncommon, three is
 * rare and four is a story. max_extra stops it running away.
 */
function rollBonusItemCount(store) {
    const bonusConfig = (store.gameConfig || {}).loot_bonus_items || {};
    const chance = typeof bonusConfig.chance === "number" ? bonusConfig.chance : 0;
    const maxExtra = typeof bonusConfig.max_extra === "number" ? bonusConfig.max_extra : 5;
    if (chance <= 0) {
        return 0;
    }

    let extra = 0;
    while (extra < maxExtra && chanceSucceedsFromBag("box_bonus", chance)) {
        extra += 1;
    }
    return extra;
}

/**
 * One more pull from a box, rolled exactly like its own slot would be, and
 * marked isBonus so the reveal screen can make a fuss of it. Null when the
 * box's pool has no gear at all.
 */
function rollBonusPull(store, tackleBox, poolName, minimumRarity) {
    const rarityName = rollRarity(store, tackleBox, minimumRarity || null);
    const rolledTier = rollGearTier(store, tackleBox);
    const picked = pickGearOfRarity(store, poolName, rarityName, tierChoicesFor(rolledTier, tackleBox));
    if (!picked) {
        return null;
    }
    return {
        gear: picked.gear,
        rarityGiven: picked.rarityGiven,
        wasGuaranteed: false,
        wasPity: false,
        isBonus: true,
        poolName: poolName
    };
}

/**
 * Adds any bonus items onto the end of a box's results. The bonus pulls come
 * from the pool of the box's first slot, so a bait box's bonus is still bait
 * and a tackle box's is still a rod, reel or line.
 */
function addBonusPulls(store, tackleBox, results, minimumRarity) {
    if (results.length === 0) {
        return results;
    }
    const poolName = results[0].poolName || "any_gear";
    const extraCount = rollBonusItemCount(store);
    for (let index = 0; index < extraCount; index++) {
        const bonus = rollBonusPull(store, tackleBox, poolName, minimumRarity);
        if (bonus) {
            results.push(bonus);
        }
    }
    return results;
}

/**
 * Works out what one box would contain, without spending anything.
 *
 * Split out from buying so that the reveal screen, the tests and the
 * simulator all roll a box exactly the same way.
 */
function rollTackleBoxContents(store, gameState, tackleBox) {
    const slotCount = typeof tackleBox.slots === "number" ? tackleBox.slots : 1;
    const guaranteed = Array.isArray(tackleBox.guaranteed) ? tackleBox.guaranteed : [];

    const results = [];

    for (let slotNumber = 1; slotNumber <= slotCount; slotNumber++) {

        // A guaranteed entry for this slot sets a floor on what it can be.
        let minimumRarity = null;
        let poolName = "any_gear";

        for (const promise of guaranteed) {
            if (promise && promise.slot === slotNumber) {
                minimumRarity = promise.min_rarity || null;
                poolName = promise.pool || "any_gear";
            }
        }

        const rarityName = rollRarity(store, tackleBox, minimumRarity);
        const rolledTier = rollGearTier(store, tackleBox);
        const picked = pickGearOfRarity(store, poolName, rarityName, tierChoicesFor(rolledTier, tackleBox));

        if (picked) {
            results.push({
                gear: picked.gear,
                rarityGiven: picked.rarityGiven,
                wasGuaranteed: minimumRarity !== null,
                wasPity: false,

                // Remembered so a pity payout (below) replacing this slot
                // still draws from the same pool it promised, rather than
                // handing a specialist box's forced hit back from anywhere.
                poolName: poolName
            });
        }
    }

    // Pity is settled on the box's own slots first, then any bonus items go
    // on the end - a bonus is luck on top, never a replacement.
    return addBonusPulls(store, tackleBox, applyPity(store, gameState, tackleBox, results));
}

/**
 * The pity counter. Required, not optional.
 *
 * After N boxes with nothing at or above the promised rarity, the next box is
 * forced to contain one. Without this, unlucky players stall and quit.
 * (Design spec 4.4.)
 *
 * This reads the counter but does NOT write it - the counter only moves when a
 * box is actually paid for, in openTackleBox below.
 */
function applyPity(store, gameState, tackleBox, results) {
    const pity = tackleBox.pity;

    if (!pity || typeof pity.after_boxes !== "number" || !pity.rarity) {
        return results;
    }

    const promisedRank = rarityRank(store, pity.rarity);

    // Did this box already deliver on its own?
    for (const result of results) {
        if (rarityRank(store, result.rarityGiven) >= promisedRank) {
            return results;
        }
    }

    const boxesSinceHit = (gameState.pityCounters || {})[tackleBox.id] || 0;
    if (boxesSinceHit < pity.after_boxes) {
        return results;
    }

    if (results.length === 0) {
        return results;
    }

    // Owed one. Upgrade a slot rather than adding one, so a four-slot box
    // stays a four-slot box - and the least interesting slot, so nothing
    // guaranteed is lost.
    let worstIndex = 0;
    let worstRank = Infinity;
    for (let index = 0; index < results.length; index++) {
        const rank = rarityRank(store, results[index].rarityGiven);
        if (!results[index].wasGuaranteed && rank < worstRank) {
            worstRank = rank;
            worstIndex = index;
        }
    }

    // Rolled from that same slot's own pool, so a specialist box's forced
    // hit still honours what the box promised - a Reel Case's pity payout is
    // still a reel, never whatever "any_gear" happened to turn up.
    const worstPool = results[worstIndex].poolName || "any_gear";
    const picked = pickGearOfRarity(store, worstPool, pity.rarity, tierChoicesFor(null, tackleBox));
    if (!picked) {
        return results;
    }

    results[worstIndex] = {
        gear: picked.gear,
        rarityGiven: picked.rarityGiven,
        wasGuaranteed: false,
        wasPity: true,
        poolName: worstPool
    };

    return results;
}

/**
 * Moves the pity counter after a box has been opened.
 */
function updatePityCounter(store, gameState, tackleBox, results) {
    const pity = tackleBox.pity;
    if (!pity || !pity.rarity) {
        return;
    }

    if (!gameState.pityCounters) {
        gameState.pityCounters = {};
    }

    const promisedRank = rarityRank(store, pity.rarity);

    let gotOne = false;
    for (const result of results) {
        if (rarityRank(store, result.rarityGiven) >= promisedRank) {
            gotOne = true;
        }
    }

    gameState.pityCounters[tackleBox.id] = gotOne
        ? 0
        : (gameState.pityCounters[tackleBox.id] || 0) + 1;
}

/**
 * How many more boxes of this kind before the pity counter fires.
 * Shown on the shop card, because a visible counter is most of what makes a
 * pity system feel fair rather than mysterious.
 */
function boxesUntilPity(store, gameState, tackleBox) {
    const pity = tackleBox.pity;
    if (!pity || typeof pity.after_boxes !== "number") {
        return null;
    }
    const soFar = (gameState.pityCounters || {})[tackleBox.id] || 0;
    const remaining = pity.after_boxes - soFar;
    return remaining > 0 ? remaining : 0;
}

/**
 * Whether the player has reached a tier yet: true once any place of that
 * tier is unlocked (the starting creek is free, so always). A box with no
 * tier is never locked.
 */
function tierIsUnlocked(store, gameState, tierName) {
    if (!tierName) {
        return true;
    }
    return store.lists.locations.some(function (location) {
        return location.tier === tierName && isLocationUnlocked(store, gameState, location.id);
    });
}

/**
 * Tier boxes stay locked until the player unlocks their first place of that
 * tier (Angel, 2026-10-14) - always the tier's gateway, since every other
 * place in a tier needs the gateway first. Boxes from tiers already reached,
 * lower ones included, stay open. Returns { locked, gateway, message }.
 * The Sunken Chest and other grants never come through here, so they are
 * never locked.
 */
function describeTackleBoxLock(store, gameState, tackleBox) {
    if (!tackleBox || tierIsUnlocked(store, gameState, tackleBox.tier)) {
        return { locked: false, gateway: null, message: "" };
    }
    const gateway = findTierGateway(store, tackleBox.tier);
    const tierWord = capitaliseFirstLetter(tackleBox.tier);
    return {
        locked: true,
        gateway: gateway,
        message: gateway
            ? "Unlock " + gateway.name + " to open " + tierWord + " boxes."
            : "Reach the " + tackleBox.tier + " tier to open " + tierWord + " boxes."
    };
}

/**
 * Buys and opens one box.
 *
 * Returns { ok, message, results, overflow } where overflow lists anything
 * that could not fit in the gear inventory. Nothing is ever silently lost -
 * the reveal screen offers to sell the overflow instead.
 */
function openTackleBox(store, gameState, tackleBoxId) {
    const tackleBox = findById(store, tackleBoxId);

    if (!tackleBox) {
        return { ok: false, message: "There is no such tackle box." };
    }

    const lock = describeTackleBoxLock(store, gameState, tackleBox);
    if (lock.locked) {
        return { ok: false, message: lock.message };
    }

    const cost = typeof tackleBox.cost === "number" ? tackleBox.cost : 0;
    if (gameState.money < cost) {
        return {
            ok: false,
            message: "You need " + formatMoney(cost - gameState.money) + " more."
        };
    }

    const results = rollTackleBoxContents(store, gameState, tackleBox);

    if (results.length === 0) {
        return {
            ok: false,
            message: "That box came up empty, which means there is no gear in your content files."
        };
    }

    gameState.money -= cost;
    recordMoney(gameState, "spent", "boxes", cost);
    updatePityCounter(store, gameState, tackleBox, results);

    // Try to stow everything. Whatever will not fit is handed back. A bait
    // pull routes to a bait stack rather than the gear inventory -
    // stowGrantedGear (js/game/inventory.js) makes that call.
    const overflow = [];
    for (const result of results) {
        const stored = stowGrantedGear(store, gameState, result.gear.id, rarityToStampOnInstance(result));
        if (stored === null) {
            overflow.push(result);
        }
    }

    recordEvent(store, gameState, "Opened a " + tackleBox.name + ".", "good");

    return { ok: true, results: results, overflow: overflow, tackleBox: tackleBox };
}

/**
 * What a special item hands over when it is landed.
 *
 * Design spec section 14, question 5: specials grant GEAR rather than money,
 * because opening something is a better moment than being handed cash. A
 * special with no grants block just sells for its base_value like anything else.
 */
function rollSpecialGrants(store, gameState, catchable) {
    const grants = catchable.grants;

    if (!grants) {
        return [];
    }

    const count = typeof grants.count === "number" ? grants.count : 1;
    const minimumRarity = grants.min_rarity || null;
    const poolName = grants.pool || "any_gear";

    // A cache pulled up at a creek holds creek gear, and one pulled up
    // offshore holds ocean gear. It rolls exactly like one pull from that
    // tier's own tackle box - the same rarity odds, the same gear tier
    // odds - with the grant's min_rarity as a floor.
    // The Sunken Chest (pool "rods_reels_lines") is always the tier's TACKLE
    // box, never its bait box (Angel, 2026-10-04) - so the box picked is the
    // one of this tier whose own slot draws from the same pool, falling back
    // to the first box of the tier for a pool no box uses (like any_gear).
    const location = gameState.world ? findById(store, gameState.world.location) : null;
    const boxesOfTier = location && Array.isArray(store.lists.tackleboxes)
        ? store.lists.tackleboxes.filter(box => box.tier === location.tier)
        : [];
    const tierBox = boxesOfTier.find(box => Array.isArray(box.guaranteed)
            && box.guaranteed.some(promise => promise && promise.pool === poolName))
        || boxesOfTier[0] || null;

    const results = [];

    for (let index = 0; index < count; index++) {
        if (tierBox) {
            const rarityName = rollRarity(store, tierBox, minimumRarity);
            const rolledTier = rollGearTier(store, tierBox);
            const picked = pickGearOfRarity(store, poolName, rarityName, tierChoicesFor(rolledTier, tierBox));
            if (picked) {
                results.push({ gear: picked.gear, rarityGiven: picked.rarityGiven, wasGuaranteed: false, wasPity: false, poolName: poolName });
            }
            continue;
        }

        // No tier box to borrow odds from, so a grant rolls evenly across
        // everything at or above the minimum rarity it promises.
        const ladder = store.vocabulary.rarities || [];
        const minimumRank = minimumRarity ? rarityRank(store, minimumRarity) : 0;

        // A rarity-less item (roadmap 3) is a candidate at EVERY rank
        // findGearOfRarity is asked about, so walking the ladder like this
        // would otherwise push it in once per rank and pick it far more
        // often than a rarity-bearing item ever gets picked. De-duplicated,
        // it is seen exactly once - same odds as everything else here.
        const candidates = [];
        for (let rank = minimumRank; rank < ladder.length; rank++) {
            for (const gearItem of findGearOfRarity(store, poolName, ladder[rank])) {
                if (!candidates.includes(gearItem)) {
                    candidates.push(gearItem);
                }
            }
        }

        const chosen = pickOneFrom(candidates);
        if (chosen) {
            // A rarity-bearing item's rarity is simply its own, as always. A
            // rarity-less item was drawn evenly from every rank at or above
            // the minimum, so its instance's rarity is rolled the same way -
            // evenly across that same range - rather than picking one rank
            // for it out of nowhere.
            const rarityGiven = chosen.rarity !== undefined
                ? chosen.rarity
                : ladder[randomWholeNumber(minimumRank, ladder.length - 1)];
            results.push({ gear: chosen, rarityGiven: rarityGiven, wasGuaranteed: false, wasPity: false });
        }
    }

    // A chest pulled out of the water gets the same chance of bonus items as
    // a box from the shop (Angel, 2026-10-04).
    if (tierBox) {
        addBonusPulls(store, tierBox, results, minimumRarity);
    }

    return results;
}

/**
 * True for a special item that is opened the moment it is landed (the
 * Sunken Chest) rather than kept in the livewell to sell.
 */
function isOpenedOnCatch(catchable) {
    return Boolean(catchable && catchable.grants && catchable.grants.opened_on_catch === true);
}

// ---------------------------------------------------------------------------
// The full-bag safety net (Angel, 2026-10-04)
//
// Whatever a box or chest hands over that will not fit is never lost. The
// reveal screen offers two ways out for each one: sell the new item on the
// spot, or sell something already in the bag to make room and keep the new
// one. Anything still left when the screen closes is sold for the player
// rather than thrown away. A result that has been dealt with carries
// settled: "sold" or "kept".
// ---------------------------------------------------------------------------

/**
 * Which storage a pulled item needs a slot in - "bait" for a bait or a lure,
 * "gear" for everything else (see storageSpaceForGear in inventory.js).
 */
function overflowStoreName(result, store) {
    return storageSpaceForGear(store, result.gear);
}

/**
 * Whether a pulled item is a bait stack (sold by casts left) rather than a
 * piece of gear with a rarity (sold at the second-hand gear price). A lure
 * shares the bait's space but is still sold like gear.
 */
function overflowIsBaitStack(result) {
    return Boolean(result.gear && result.gear._storeName === "baits");
}

/**
 * What a pulled item that did not fit sells for straight out of the box: a
 * full stack's resale price for a bait, the usual second-hand price for gear.
 */
function overflowSellPrice(store, result) {
    if (overflowIsBaitStack(result)) {
        const fullStack = {
            contentId: result.gear.id,
            usesRemaining: computeBoxBaitUses(store, result.gear, result.rarityGiven)
        };
        return baitSellPrice(store, result.gear, fullStack);
    }
    return gearSellPrice(store, result.gear, result.rarityGiven);
}

/**
 * Sells one item that did not fit, straight out of the box.
 */
function sellOverflowItem(store, gameState, result) {
    if (result.settled) {
        return { ok: false, message: "That one is already dealt with." };
    }
    const price = overflowSellPrice(store, result);
    gameState.money += price;
    recordMoney(gameState, "earned", overflowIsBaitStack(result) ? "bait" : "gear", price);
    recordEvent(store, gameState,
        "Sold a " + result.gear.name + " straight out of the box for " + formatMoney(price) + ".", "neutral");
    result.settled = "sold";
    return { ok: true, earned: price };
}

/**
 * Everything already in the bag that could be sold to make room for one item
 * that did not fit - from the same inventory it needs a slot in. Each row is
 * { kind, id, name, rarity, price, inUse }, cheapest first, with anything on
 * the rod right now last, so the obvious pick is at the top.
 */
function listRoomMakers(store, gameState, result) {
    const rows = [];
    const equippedIds = Object.values(gameState.equippedSetup || {});

    const space = overflowStoreName(result, store);
    const copiesByKind = {};
    for (const instance of gameState.inventory.gear) {
        copiesByKind[instance.contentId] = (copiesByKind[instance.contentId] || 0) + 1;
    }

    if (space === "bait") {
        for (const stack of gameState.inventory.bait) {
            const baitEntry = store.byId[stack.contentId];
            if (!baitEntry || !baitCanBeSold(store, stack)) {
                continue;
            }
            rows.push({
                kind: "bait", id: stack.contentId, name: baitEntry.name,
                rarity: baitEntry.rarity || "common",
                price: baitSellPrice(store, baitEntry, stack),
                inUse: gameState.equippedSetup.bait === stack.contentId
            });
        }
    }

    // Gear that takes a slot in this same space. In bait space every copy of
    // one lure or rig shares a slot, so only one that is the last of its kind
    // frees one up when sold.
    for (const instance of gameState.inventory.gear) {
        const gearEntry = store.byId[instance.contentId];
        if (!gearEntry || storageSpaceForGear(store, gearEntry) !== space) {
            continue;
        }
        if (space === "bait" && copiesByKind[instance.contentId] > 1) {
            continue;
        }
        const rarity = effectiveGearRarity(gearEntry, instance);
        rows.push({
            kind: "gear", id: instance.instanceId, name: gearEntry.name,
            rarity: rarity || "common",
            price: gearSellPrice(store, gearEntry, rarity),
            inUse: equippedIds.includes(instance.instanceId)
        });
    }

    rows.sort((first, second) => (first.inUse - second.inUse) || (first.price - second.price));
    return rows;
}

/**
 * Sells one thing from the bag (a row from listRoomMakers) and puts the item
 * that did not fit in its place.
 */
function swapOverflowIn(store, gameState, result, kind, id) {
    if (result.settled) {
        return { ok: false, message: "That one is already dealt with." };
    }

    const sold = kind === "bait"
        ? sellBaitStack(store, gameState, id)
        : sellGear(store, gameState, id);
    if (!sold.ok) {
        return sold;
    }

    if (stowGrantedGear(store, gameState, result.gear.id, rarityToStampOnInstance(result)) === null) {
        // Selling one thing should always free one slot. If it somehow did
        // not, the new item is sold too rather than lost.
        sellOverflowItem(store, gameState, result);
        return { ok: false, message: "Still no room, so the new one was sold as well." };
    }

    recordEvent(store, gameState, "Made room for a " + result.gear.name + ".", "good");
    result.settled = "kept";
    return { ok: true, earned: sold.earned };
}

/**
 * Sells everything that did not fit and has not been dealt with yet - what
 * happens when the reveal screen is closed with something still waiting.
 * Returns the total earned.
 */
function sellUnsettledOverflow(store, gameState, overflow) {
    let total = 0;
    for (const result of overflow) {
        if (!result.settled) {
            total += sellOverflowItem(store, gameState, result).earned || 0;
        }
    }
    return total;
}
