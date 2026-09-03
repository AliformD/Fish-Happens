// ---------------------------------------------------------------------------
// roll.js
// Steps 4 and 5 of the catch engine: pick the winner, then roll its size.
// ---------------------------------------------------------------------------

import { randomFraction, randomBetween, chanceSucceeds } from "../util/random.js";

/**
 * STEP 4 OF THE CATCH ENGINE - the weighted roll.
 *
 * Imagine laying every survivor end to end on a ruler, each taking up as much
 * space as its final weight. Then throw a dart at the ruler. Whichever entry
 * the dart lands on is the catch.
 *
 * A common fish with weight 100 takes up a lot of ruler. A legendary with
 * weight 0.6 takes up a sliver. Both are possible on every single cast, which
 * is the "one more cast" pillar in design spec section 1.
 */
export function pickWeightedEntry(weightedList, totalWeight) {
    if (weightedList.length === 0) {
        return null;
    }

    const dartPosition = randomFraction() * totalWeight;

    let runningTotal = 0;
    for (const item of weightedList) {
        runningTotal += item.finalWeight;
        if (dartPosition < runningTotal) {
            return item.catchable;
        }
    }

    // Floating point arithmetic can very occasionally leave the dart a hair
    // past the end of the ruler. Landing on the last entry is correct there.
    return weightedList[weightedList.length - 1].catchable;
}

/**
 * STEP 5 OF THE CATCH ENGINE - roll the size.
 *
 * Sizes lean small. Raising a number between 0 and 1 to a power above 1 pushes
 * it toward 0, so with a skew of 2.2 most catches land in the bottom third of
 * the range and a genuinely big one feels like an event.
 *
 * A trophy roll skips the skew entirely and rolls in the top slice instead.
 *
 * Returns { sizeInPounds, isTrophy, fractionOfRange }.
 * An entry with no size_lb block (junk, usually) comes back with a null size.
 */
export function rollSize(catchable, catchConfig) {
    const sizeRange = catchable.size_lb;

    if (!sizeRange || typeof sizeRange.min !== "number" || typeof sizeRange.max !== "number") {
        return { sizeInPounds: null, isTrophy: false, fractionOfRange: 0 };
    }

    const skew = typeof catchConfig.size_low_skew === "number" ? catchConfig.size_low_skew : 2.2;
    const trophyChance = typeof catchConfig.trophy_chance === "number" ? catchConfig.trophy_chance : 0.03;
    const trophyFloor = typeof catchConfig.trophy_min_fraction === "number" ? catchConfig.trophy_min_fraction : 0.9;

    const isTrophy = chanceSucceeds(trophyChance);

    let fractionOfRange;
    if (isTrophy) {
        fractionOfRange = randomBetween(trophyFloor, 1.0);
    } else {
        fractionOfRange = Math.pow(randomFraction(), skew);
    }

    const span = sizeRange.max - sizeRange.min;
    const sizeInPounds = sizeRange.min + (fractionOfRange * span);

    return {
        sizeInPounds: sizeInPounds,
        isTrophy: isTrophy,
        fractionOfRange: fractionOfRange
    };
}
