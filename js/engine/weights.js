// ---------------------------------------------------------------------------
// weights.js
// Step 3 of the catch engine: adjust how likely each survivor is.
//
// A catchable's "weight" is a relative frequency, not a real-world weight.
// A weight of 1 is far rarer than a weight of 100. Weights only ever compete
// against the other entries that survived the same filter, which is why a
// legendary fish with weight 0.6 is still findable once you have narrowed the
// pool down to the handful of things that bite at night in the fog.
// ---------------------------------------------------------------------------

/**
 * STEP 3 OF THE CATCH ENGINE.
 *
 * Starts from each entry's base weight and multiplies it by every matching
 * modifier the equipped bait, lure and tackle provide.
 *
 * Returns a list of { catchable, finalWeight }.
 */
export function applyWeightModifiers(possibleCatchables, modifierSources) {
    const weighted = [];

    for (const catchable of possibleCatchables) {

        let finalWeight = typeof catchable.weight === "number" ? catchable.weight : 0;

        for (const source of modifierSources) {

            // "Bass are twice as likely on a crankbait."
            if (source.family_weight_mods && catchable.family) {
                const familyMultiplier = source.family_weight_mods[catchable.family];
                if (typeof familyMultiplier === "number") {
                    finalWeight = finalWeight * familyMultiplier;
                }
            }

            // "Live shrimp pulls in fish and pushes away junk."
            if (source.type_weight_mods && catchable.type) {
                const typeMultiplier = source.type_weight_mods[catchable.type];
                if (typeof typeMultiplier === "number") {
                    finalWeight = finalWeight * typeMultiplier;
                }
            }
        }

        // A modifier can drive something to zero, which means "not on this
        // setup". Leaving it in the list with zero weight is harmless because
        // the weighted roll can never land on it, but dropping it keeps the
        // debug pool readout honest.
        if (finalWeight > 0) {
            weighted.push({ catchable: catchable, finalWeight: finalWeight });
        }
    }

    return weighted;
}

/**
 * Adds up every final weight. Used by the roll and by the odds readout.
 */
export function sumWeights(weightedList) {
    let total = 0;
    for (const item of weightedList) {
        total += item.finalWeight;
    }
    return total;
}
