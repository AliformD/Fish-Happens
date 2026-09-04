// ---------------------------------------------------------------------------
// economy.js
// Working out what a catch is worth.
//
// The formula from design spec section 8.1:
//
//   final_price = base_value
//               x size_multiplier
//               x decay_multiplier
//               x active_bonus_multiplier
//
// Every number that shapes it lives in game_config.js under "economy".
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

    // A saved fish from older content could sit outside the current range.
    if (fractionOfRange < 0) { fractionOfRange = 0; }
    if (fractionOfRange > 1) { fractionOfRange = 1; }

    return lowMultiplier + (fractionOfRange * (highMultiplier - lowMultiplier));
}

/**
 * The market gets bored of a species you keep selling.
 *
 * Each sale knocks the price down one step (5% by default) and it never falls
 * below the floor (25% by default). This is what stops the player finding one
 * profitable fish and farming it forever. (Design spec section 8.1.)
 */
function computeDecayMultiplier(timesSold, economyConfig) {
    const stepPerSale = typeof economyConfig.decay_step_per_sale === "number"
        ? economyConfig.decay_step_per_sale : 0.05;
    const floor = typeof economyConfig.decay_floor === "number"
        ? economyConfig.decay_floor : 0.25;

    const undecayed = 1 - (stepPerSale * timesSold);

    return Math.max(floor, undecayed);
}

/**
 * Phase 5 will fill this in with the rotating sale bonuses.
 * Until then it always returns 1, which leaves the formula unchanged.
 */
function computeBonusMultiplier(gameState, catchable) {
    let multiplier = 1;

    for (const bonus of (gameState.activeBonuses || [])) {
        if (bonusApplies(bonus, catchable)) {
            multiplier = multiplier * bonus.multiplier;
        }
    }

    return multiplier;
}

/**
 * Does one rotating bonus apply to this catch?
 * Written generically so Phase 5 only has to create the bonus objects.
 */
function bonusApplies(bonus, catchable) {
    if (!bonus || typeof bonus.multiplier !== "number") {
        return false;
    }
    if (bonus.family && bonus.family !== catchable.family) {
        return false;
    }
    if (bonus.rarity && bonus.rarity !== catchable.rarity) {
        return false;
    }
    if (bonus.type && bonus.type !== catchable.type) {
        return false;
    }
    return true;
}

/**
 * The full price for one caught thing, plus a breakdown so the sell screen can
 * show the player exactly why it is worth what it is worth.
 *
 * caughtItem looks like { contentId, sizeInPounds, isTrophy, ... }.
 */
function computeSellPrice(store, gameState, caughtItem) {
    const catchable = store.byId[caughtItem.contentId];

    // The save refers to something that no longer exists in the JSON.
    // Never crash - report it as worthless and let the caller decide.
    if (!catchable) {
        return {
            finalPrice: 0,
            isMissingContent: true,
            baseValue: 0,
            sizeMultiplier: 1,
            decayMultiplier: 1,
            bonusMultiplier: 1,
            timesSold: 0
        };
    }

    const economyConfig = store.gameConfig.economy || {};
    const baseValue = typeof catchable.base_value === "number" ? catchable.base_value : 0;
    const timesSold = gameState.soldCounts[catchable.id] || 0;

    const sizeMultiplier = computeSizeMultiplier(catchable, caughtItem.sizeInPounds, economyConfig);
    const decayMultiplier = computeDecayMultiplier(timesSold, economyConfig);
    const bonusMultiplier = computeBonusMultiplier(gameState, catchable);

    // A perfect hookset is worth a little more at the counter. Older saves and
    // anything landed on a normal hookset have no bonus recorded, which reads
    // as 1 and leaves the formula unchanged.
    const hooksetBonus = (typeof caughtItem.valueBonus === "number" && caughtItem.valueBonus > 0)
        ? caughtItem.valueBonus
        : 1;

    const finalPrice = baseValue * sizeMultiplier * decayMultiplier * bonusMultiplier * hooksetBonus;

    return {
        finalPrice: finalPrice,
        isMissingContent: false,
        baseValue: baseValue,
        sizeMultiplier: sizeMultiplier,
        decayMultiplier: decayMultiplier,
        bonusMultiplier: bonusMultiplier,
        hooksetBonus: hooksetBonus,
        timesSold: timesSold
    };
}

/**
 * Records that a species was sold, which pushes its price down for next time.
 */
function recordSale(gameState, contentId) {
    const current = gameState.soldCounts[contentId] || 0;
    gameState.soldCounts[contentId] = current + 1;
}
