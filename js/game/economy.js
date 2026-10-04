// ---------------------------------------------------------------------------
// economy.js
// Working out what a catch is worth.
//
// The formula from design spec section 8.1:
//
//   final_price = base_value
//               x venue_multiplier (where it was caught - see computeVenueMultiplier)
//               x size_multiplier
//               x repeat_sale_multiplier (rises the more of this fish you sell)
//               x active_bonus_multiplier
//
// Every number that shapes it lives in game_config.json under "economy".
// ---------------------------------------------------------------------------

/**
 * Bigger fish are worth more.
 *
 * A fish at the very bottom of its size range sells at the low multiplier
 * (0.7 by default, so slightly less than base value), and one at the top of
 * its range sells at the high multiplier (2.5 by default).
 *
 * Anything with no size range at all - junk, mostly - sells at exactly 1.0.
 */
function computeSizeMultiplier(catchable, sizeInPounds, economyConfig) {
    const sizeRange = catchable.size_lb;

    const hasUsableSize = sizeRange
        && typeof sizeRange.min === "number"
        && typeof sizeRange.max === "number"
        && typeof sizeInPounds === "number";

    if (!hasUsableSize) {
        return 1.0;
    }

    const lowMultiplier = typeof economyConfig.size_multiplier_at_min_size === "number"
        ? economyConfig.size_multiplier_at_min_size : 0.7;
    const highMultiplier = typeof economyConfig.size_multiplier_at_max_size === "number"
        ? economyConfig.size_multiplier_at_max_size : 2.5;

    const span = sizeRange.max - sizeRange.min;

    // A range where min and max are the same would divide by zero.
    if (span <= 0) {
        return lowMultiplier;
    }

    let fractionOfRange = (sizeInPounds - sizeRange.min) / span;

    // A saved fish from older content could sit below the current range.
    if (fractionOfRange < 0) { fractionOfRange = 0; }

    // No upper clamp any more - a world record, one that beat its species'
    // known maximum, should sell for more than a fish that merely reached
    // it. (Roadmap 2, phase 22.)
    return lowMultiplier + (fractionOfRange * (highMultiplier - lowMultiplier));
}

/**
 * How many sales of a species the buyer still remembers right now - each one
 * adds to its price (see computeRepeatSaleMultiplier).
 *
 * The buyer forgets. A species loses one remembered sale for every few
 * in-game days it has not been sold, so the repeat-sale bonus has to be kept
 * up by selling that fish regularly.
 *
 * Nothing has to tick this down on a timer - it is worked out from the day the
 * species was last sold, every time the price is asked for. That means it
 * stays correct however long the game was closed for.
 */
function effectiveTimesSold(store, gameState, contentId) {
    const record = gameState.soldCounts[contentId];

    if (record === undefined || record === null) {
        return 0;
    }

    // A save written before Phase 5 stored a plain number here.
    if (typeof record === "number") {
        return record;
    }

    const economyConfig = store.gameConfig.economy || {};
    const recoveryDays = typeof economyConfig.decay_recovery_days === "number"
        ? economyConfig.decay_recovery_days : 0;

    const soldCount = typeof record.count === "number" ? record.count : 0;

    if (recoveryDays <= 0 || typeof record.lastSoldDay !== "number") {
        return soldCount;
    }

    const daysSince = gameState.world.day - record.lastSoldDay;
    const stepsRecovered = Math.floor(daysSince / recoveryDays);

    const remaining = soldCount - stepsRecovered;
    return remaining > 0 ? remaining : 0;
}

/**
 * How many in-game days until the buyer forgets one sale of this species (and
 * its repeat-sale bonus drops a step). Shown on the livewell card, so the
 * player knows how long they can leave it.
 */
function daysUntilNextRecovery(store, gameState, contentId) {
    const record = gameState.soldCounts[contentId];

    if (record === undefined || record === null || typeof record === "number") {
        return null;
    }
    if (effectiveTimesSold(store, gameState, contentId) <= 0) {
        return null;
    }

    const economyConfig = store.gameConfig.economy || {};
    const recoveryDays = typeof economyConfig.decay_recovery_days === "number"
        ? economyConfig.decay_recovery_days : 0;

    if (recoveryDays <= 0 || typeof record.lastSoldDay !== "number") {
        return null;
    }

    const daysSince = gameState.world.day - record.lastSoldDay;
    return recoveryDays - (daysSince % recoveryDays);
}

/**
 * The buyer pays more for a fish you keep bringing in.
 *
 * Common fish climb in a straight line: each sale raises the price one step
 * (3% by default), up to a cap (x1.5 by default).
 *
 * Rarer fish climb on a curve instead (Angel, 2026-09-28). Each sale
 * MULTIPLIES the price by that rarity's "growth" (x1.06 for an uncommon),
 * so every sale adds a little more than the one before - the first few
 * barely show, then it snowballs up to that rarity's own, higher cap. That
 * is what makes finding a rare fish, working out how to catch it and then
 * going after it on purpose pay off better than piling up commons. The
 * numbers live in economy.repeat_sale_by_rarity in game_config.json; a
 * rarity that isn't listed there uses the straight line.
 *
 * Stop selling a fish for a while and the buyer slowly forgets you (see
 * effectiveTimesSold), so the bonus drifts back down.
 */
function computeRepeatSaleMultiplier(timesSold, economyConfig, rarity) {
    const curves = economyConfig.repeat_sale_by_rarity || {};
    const curve = rarity ? curves[rarity] : null;

    if (curve && typeof curve.growth === "number" && typeof curve.cap === "number") {
        return Math.min(curve.cap, Math.pow(curve.growth, timesSold));
    }

    const stepPerSale = typeof economyConfig.repeat_sale_step === "number"
        ? economyConfig.repeat_sale_step : 0.03;
    const cap = typeof economyConfig.repeat_sale_cap === "number"
        ? economyConfig.repeat_sale_cap : 1.5;

    return Math.min(cap, 1 + (stepPerSale * timesSold));
}

/**
 * Everything the rotating sale bonuses add up to for one catch.
 * The bonuses themselves live in bonuses.js. (Design spec 8.2.)
 */
function computeBonusMultiplier(store, gameState, catchable, caughtItem) {
    let multiplier = 1;

    for (const bonus of (gameState.activeBonuses || [])) {
        if (bonusAppliesTo(store, bonus, catchable, caughtItem, gameState)) {
            multiplier = multiplier * bonus.multiplier;
        }
    }

    return multiplier;
}

/**
 * Which bonuses are paying out on this catch, so the sell screen can name them
 * rather than just showing a number the player has to work out.
 */
function listBonusesApplyingTo(store, gameState, catchable, caughtItem) {
    const matching = [];

    for (const bonus of (gameState.activeBonuses || [])) {
        if (bonusAppliesTo(store, bonus, catchable, caughtItem, gameState)) {
            matching.push(bonus);
        }
    }

    return matching;
}

/**
 * Every PERMANENT per-species bonus that isn't one of the sale's other,
 * temporary multipliers - familiarity, a mounted trophy, venue mastery in a
 * later phase - named individually rather than folded into one opaque
 * number, so the Livewell's sell breakdown can show exactly which of them
 * are paying out on this catch (design spec: "shown in full ... because
 * price decay only teaches the player anything if they can see it
 * happening" - the same principle applies to a bonus stacking with another
 * bonus). One function every future source adds one more `if` block to.
 * (Roadmap 2, phase 30 names this "Two shared channels"; phase 31 is the
 * first time two of them are active on the same fish at once, which is what
 * made a single combined number stop being honest.)
 */
function listSpeciesBonusesApplying(store, gameState, catchable) {
    const applying = [];

    const entry = getJournalEntry(gameState, catchable.id);
    const count = entry ? entry.count : 0;
    const rank = computeFamiliarityRank(store, count);
    const maxSellBonus = ((store.gameConfig || {}).familiarity || {}).sell_bonus_at_max_rank;
    const familiarityFraction = computeFamiliarityBonusFraction(rank, maxSellBonus);
    if (familiarityFraction > 0) {
        applying.push({ label: "Familiarity", multiplier: 1 + familiarityFraction });
    }

    const mountedBonus = computeMountedTrophyBonus(store, gameState, catchable);
    if (mountedBonus.sellBonusFraction > 0) {
        applying.push({
            label: mountedBonus.isWorldRecordBonus ? "Mounted world record" : "Mounted trophy",
            multiplier: 1 + mountedBonus.sellBonusFraction
        });
    }

    return applying;
}

/**
 * The single combined multiplier computeSellPrice folds into its formula -
 * a plain product over listSpeciesBonusesApplying above.
 */
function computeSpeciesBonus(store, gameState, catchable) {
    let multiplier = 1;
    for (const bonus of listSpeciesBonusesApplying(store, gameState, catchable)) {
        multiplier *= bonus.multiplier;
    }
    return multiplier;
}

/**
 * The full price for one caught thing, plus a breakdown so the sell screen can
 * show the player exactly why it is worth what it is worth.
 *
 * caughtItem looks like { contentId, sizeInPounds, isTrophy, ... }.
 */
function computeSellPrice(store, gameState, caughtItem) {
    const catchable = store.byId[caughtItem.contentId];

    // The save refers to something that no longer exists in the content files.
    // Never crash - report it as worthless and let the caller decide.
    //
    // This returns the SAME SHAPE as a normal price, every field included.
    // Handing back a shorter object was a quiet trap: any caller reading
    // bonusesApplying would work perfectly until the day somebody renamed a
    // fish, and then crash on a save that mentioned the old name.
    if (!catchable) {
        return {
            finalPrice: 0,
            isMissingContent: true,
            baseValue: 0,
            sizeMultiplier: 1,
            repeatSaleMultiplier: 1,
            bonusMultiplier: 1,
            hooksetBonus: 1,
            speciesBonusMultiplier: 1,
            speciesBonusesApplying: [],
            venueMultiplier: 1,
            venueName: null,
            timesSold: 0,
            bonusesApplying: [],
            daysUntilRecovery: null
        };
    }

    const economyConfig = store.gameConfig.economy || {};
    // An opened box (a Lost Tackle Box, a strongbox...) handed its gear over
    // the moment it was landed, so what is left in the livewell is only the
    // empty box - it sells like junk, not for its full value (Angel,
    // 2026-10-04: a 150-coin empty box on top of a free item was too much).
    // isEmptiedBox needs no save flag: a box with gear inside is always
    // opened as it is caught, so every one already in a livewell is empty.
    const isEmptyBox = isEmptiedBox(catchable);
    const junkValue = catchable.type === "junk" || isEmptyBox
        ? computeJunkValueAt(store, caughtItem.caughtAtLocation) : null;
    const baseValue = junkValue !== null ? junkValue
        : isEmptyBox ? leftoverBoxFallbackValue(store, catchable)
        : (typeof catchable.base_value === "number" ? catchable.base_value : 0);
    const timesSold = effectiveTimesSold(store, gameState, catchable.id);

    const sizeMultiplier = computeSizeMultiplier(catchable, caughtItem.sizeInPounds, economyConfig);
    const repeatSaleMultiplier = computeRepeatSaleMultiplier(timesSold, economyConfig,
        catchable.type === "fish" ? catchable.rarity : null);
    const bonusMultiplier = computeBonusMultiplier(store, gameState, catchable, caughtItem);
    const speciesBonusesApplying = listSpeciesBonusesApplying(store, gameState, catchable);

    // A worn venue title pays on fish caught at its own venue (titles.js).
    // It needs to know where this catch came from, which is why it is added
    // here rather than in listSpeciesBonusesApplying.
    const titleBonus = computeTitleSellBonus(store, gameState, catchable, caughtItem);
    if (titleBonus) {
        speciesBonusesApplying.push(titleBonus);
    }

    let speciesBonusMultiplier = 1;
    for (const bonus of speciesBonusesApplying) {
        speciesBonusMultiplier *= bonus.multiplier;
    }

    const venue = computeVenueMultiplier(store, catchable, caughtItem);

    // A perfect hookset is worth a little more at the counter. Older saves and
    // anything landed on a normal hookset have no bonus recorded, which reads
    // as 1 and leaves the formula unchanged.
    const hooksetBonus = (typeof caughtItem.valueBonus === "number" && caughtItem.valueBonus > 0)
        ? caughtItem.valueBonus
        : 1;

    // A fish always fetches at least 1, so a small creek fish is never
    // worth nothing at the counter now that creek prices sit below 1x.
    const rawPrice = baseValue * sizeMultiplier * repeatSaleMultiplier * bonusMultiplier
        * hooksetBonus * speciesBonusMultiplier * venue.multiplier;
    const finalPrice = (catchable.type === "fish" || catchable.type === "junk" || isEmptyBox) && baseValue > 0
        ? Math.max(1, rawPrice) : rawPrice;

    return {
        finalPrice: finalPrice,
        isMissingContent: false,
        baseValue: baseValue,
        sizeMultiplier: sizeMultiplier,
        repeatSaleMultiplier: repeatSaleMultiplier,
        bonusMultiplier: bonusMultiplier,
        hooksetBonus: hooksetBonus,
        speciesBonusMultiplier: speciesBonusMultiplier,
        speciesBonusesApplying: speciesBonusesApplying,
        venueMultiplier: venue.multiplier,
        venueName: venue.name,
        timesSold: timesSold,
        bonusesApplying: listBonusesApplyingTo(store, gameState, catchable, caughtItem),
        daysUntilRecovery: daysUntilNextRecovery(store, gameState, catchable.id)
    };
}

/**
 * What the cheapest fish that lives at one location sells for there, at an
 * ordinary size (x1) - its base_value times that place's tier price and
 * nudge. Null for a location with no fish of its own.
 */
function cheapestFishValueAt(store, locationId) {
    const location = store.byId[locationId];
    if (!location) {
        return null;
    }

    const tierMultipliers = (store.gameConfig.economy || {}).tier_price_multipliers || {};
    const tierMultiplier = typeof tierMultipliers[location.tier] === "number"
        ? tierMultipliers[location.tier] : 1;
    const venueNudge = typeof location.sell_price_multiplier === "number"
        ? location.sell_price_multiplier : 1;

    let cheapest = null;
    for (const fish of store.lists.fish || []) {
        const places = fish.requires && Array.isArray(fish.requires.locations)
            ? fish.requires.locations : null;
        if (places !== null && !places.includes(locationId)) {
            continue;
        }
        if (typeof fish.base_value !== "number" || fish.base_value <= 0) {
            continue;
        }
        if (cheapest === null || fish.base_value < cheapest) {
            cheapest = fish.base_value;
        }
    }

    return cheapest === null ? null : cheapest * tierMultiplier * venueNudge;
}

/**
 * What a piece of junk is worth where it was pulled up: a share (a quarter
 * by default - economy.junk_value_share_of_cheapest_fish) of the cheapest
 * fish that lives there, so junk is never worth nothing and is worth more
 * the further up the ladder you are (Angel, 2026-09-27). Null when the catch
 * has no recorded location or that place has no fish, so the junk's own
 * base_value is used instead.
 */
function computeJunkValueAt(store, locationId) {
    if (!locationId) {
        return null;
    }
    const cheapest = cheapestFishValueAt(store, locationId);
    if (cheapest === null) {
        return null;
    }
    const share = (store.gameConfig.economy || {}).junk_value_share_of_cheapest_fish;
    return cheapest * (typeof share === "number" ? share : 0.25);
}

/**
 * True for a caught item that held gear (a grants block) - it was opened when
 * it was landed, so any copy of it kept in the livewell is just the empty box.
 */
function isEmptiedBox(catchable) {
    return Boolean(catchable && catchable.grants);
}

/**
 * The name to show for a caught item: "Lost Tackle Box (empty)" once its
 * gear has been taken out, otherwise just its name.
 */
function describeCaughtItemName(catchable) {
    return isEmptiedBox(catchable) ? catchable.name + " (empty)" : catchable.name;
}

/**
 * What an empty box sells for when there is no recorded place to price it
 * like junk from: the same share of its own base_value that junk gets of a
 * fish, so it is still small change.
 */
function leftoverBoxFallbackValue(store, catchable) {
    const share = (store.gameConfig.economy || {}).junk_value_share_of_cheapest_fish;
    const value = typeof catchable.base_value === "number" ? catchable.base_value : 0;
    return value * (typeof share === "number" ? share : 0.25) * 0.1;
}

/**
 * Fish caught further up the ladder sell for more.
 *
 * A fish's base_value is what it is worth at a creek. Where it was CAUGHT
 * multiplies that: economy.tier_price_multipliers in game_config.json has one
 * number per tier, and a location can nudge its own price up or down with
 * sell_price_multiplier (so every venue in a tier can be tuned to earn about
 * the same). A bluegill pulled out of Lake Erie sells for lake money - the
 * lakes and the ocean are where the money is, whatever you catch there.
 *
 * Only fish. Junk and special items keep their own fixed prices. A catch with
 * no recorded location (an old save) sells at x1.
 *
 * Returns { multiplier, name } - name is the location, for the sell screen.
 */
function computeVenueMultiplier(store, catchable, caughtItem) {
    if (catchable.type !== "fish" || !caughtItem.caughtAtLocation) {
        return { multiplier: 1, name: null };
    }

    const location = store.byId[caughtItem.caughtAtLocation];
    if (!location) {
        return { multiplier: 1, name: null };
    }

    const tierMultipliers = (store.gameConfig.economy || {}).tier_price_multipliers || {};
    const tierMultiplier = typeof tierMultipliers[location.tier] === "number"
        ? tierMultipliers[location.tier] : 1;
    const venueNudge = typeof location.sell_price_multiplier === "number"
        ? location.sell_price_multiplier : 1;

    return { multiplier: tierMultiplier * venueNudge, name: location.name };
}

/**
 * The price multiplier at the very first tier (the creek) - the "normal"
 * price the sell screen measures every other place against.
 *
 * The sell screen shows a fish's base value already at creek prices, and the
 * "Caught at" line as how much MORE (or less) that place pays than the creek.
 * So Cypress Creek shows no line at all instead of a x0.50 that looks like a
 * penalty, and a lake shows the bonus it really is. The money paid is exactly
 * the same either way - this only changes which number is called "normal".
 * (Angel, 2026-09-27.)
 */
function computeStartingPriceMultiplier(store) {
    const tierMultipliers = (store.gameConfig.economy || {}).tier_price_multipliers || {};
    const creekMultiplier = tierMultipliers.creek;
    return (typeof creekMultiplier === "number" && creekMultiplier > 0) ? creekMultiplier : 1;
}

/**
 * Records that a species was sold, which pushes its price down for next time.
 *
 * The count written back is the EFFECTIVE one plus this sale - so any value
 * the species had already won back over time is kept, rather than the old
 * number springing back the moment you sell one.
 */
function recordSale(store, gameState, contentId) {
    const alreadyCounting = effectiveTimesSold(store, gameState, contentId);

    gameState.soldCounts[contentId] = {
        count: alreadyCounting + 1,
        lastSoldDay: gameState.world.day
    };
}

// ---------------------------------------------------------------------------
// Selling the whole livewell at once (Angel, 2026-10-04)
// ---------------------------------------------------------------------------

/**
 * The biggest the livewell can ever get: the starting size plus every
 * livewell upgrade and every boat. Read from the content, so a new upgrade
 * moves the top of the sell-all scale on its own.
 */
function computeLargestLivewellCapacity(store) {
    const caps = store.gameConfig.inventory_caps || {};
    let total = typeof caps.livewell === "number" ? caps.livewell : 0;

    for (const upgrade of (store.lists.upgrades || [])) {
        if (upgrade.grows_store === "livewell" && typeof upgrade.extra_slots === "number") {
            total += upgrade.extra_slots;
        }
    }
    for (const boat of (store.lists.boats || [])) {
        if (boat.grows && typeof boat.grows.livewell === "number") {
            total += boat.grows.livewell;
        }
    }
    return total;
}

/**
 * The extra a Sell everything pays on top of the fish themselves.
 *
 * Two parts, added together:
 * - a bigger livewell earns more (size_min_percent with the starting one,
 *   size_max_percent with the biggest that can be built);
 * - a sale where every fish is the same rarity earns more again, more for a
 *   rarer rarity.
 * Both only count once the livewell is at least min_full_fraction full, so
 * one fish sold on its own is not a bulk sale.
 *
 * saleTotal is what the items sell for one at a time. Returns every piece so
 * the Livewell screen can explain exactly where the bonus came from.
 */
function computeSellAllBonus(store, gameState, saleTotal) {
    const config = ((store.gameConfig || {}).economy || {}).sell_all_bonus || {};
    const livewell = gameState.inventory.livewell || [];
    const capacity = getCapacity(store, gameState, "livewell");

    const minFullFraction = typeof config.min_full_fraction === "number" ? config.min_full_fraction : 0.5;
    const itemsNeeded = Math.max(1, Math.ceil(capacity * minFullFraction));

    const result = {
        eligible: false,
        itemsNeeded: itemsNeeded,
        capacity: capacity,
        sizePercent: 0,
        rarityPercent: 0,
        sharedRarity: null,
        totalPercent: 0,
        bonusAmount: 0
    };

    if (livewell.length < itemsNeeded) {
        return result;
    }
    result.eligible = true;

    // Size part: a straight line from the starting livewell to the largest.
    const lowest = typeof config.size_min_percent === "number" ? config.size_min_percent : 2;
    const highest = typeof config.size_max_percent === "number" ? config.size_max_percent : 6;
    const startingSize = (store.gameConfig.inventory_caps || {}).livewell || capacity;
    const largestSize = computeLargestLivewellCapacity(store);
    let progress = largestSize > startingSize ? (capacity - startingSize) / (largestSize - startingSize) : 1;
    progress = Math.max(0, Math.min(1, progress));
    result.sizePercent = Math.round((lowest + (highest - lowest) * progress) * 10) / 10;

    // Same-rarity part. Only fish are looked at - a boot in the livewell
    // neither spoils nor earns it.
    const rarities = [];
    for (const storedItem of livewell) {
        const catchable = store.byId[storedItem.contentId];
        if (catchable && catchable.type === "fish" && !rarities.includes(catchable.rarity)) {
            rarities.push(catchable.rarity);
        }
    }
    if (rarities.length === 1) {
        const order = (store.vocabulary && store.vocabulary.rarities)
            || ["common", "uncommon", "rare", "epic", "legendary", "mythic"];
        const startsAt = order.indexOf(config.same_rarity_starts_at || "uncommon");
        const position = order.indexOf(rarities[0]);
        if (startsAt >= 0 && position >= startsAt) {
            const startPercent = typeof config.same_rarity_start_percent === "number"
                ? config.same_rarity_start_percent : 4;
            const stepPercent = typeof config.same_rarity_step_percent === "number"
                ? config.same_rarity_step_percent : 2;
            result.sharedRarity = rarities[0];
            result.rarityPercent = startPercent + stepPercent * (position - startsAt);
        }
    }

    result.totalPercent = Math.round((result.sizePercent + result.rarityPercent) * 10) / 10;
    result.bonusAmount = Math.round(saleTotal * result.totalPercent / 100);
    return result;
}
