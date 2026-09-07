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
 * modifier the equipped bait, lure and tackle provide, then by however much
 * this catchable's own perfect_setup preferences match the current one.
 *
 * perfectSetupContext is optional - {rod, line, bait, lure, tackle, depth,
 * bonusPerField}, built by previewPool (js/engine/catch-engine.js) from the
 * current gear and conditions. Omitting it (or a catchable having no
 * perfect_setup at all) applies no bonus, so every existing 2-argument call
 * keeps working exactly as before. Unlike the bait/lure/tackle modifiers
 * above, which are the same for every catchable, perfect_setup is the first
 * modifier driven by the catchable itself. (Roadmap 2, phase 29.)
 *
 * Returns a list of { catchable, finalWeight }.
 */
function applyWeightModifiers(possibleCatchables, modifierSources, perfectSetupContext) {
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

        // One multiplier per perfect_setup field that matches the current
        // setup. A field the fish does not name is never checked; a field it
        // does name but the setup does not match simply contributes nothing
        // - there is no penalty curve here, only a bonus one.
        if (perfectSetupContext && catchable.perfect_setup) {
            const bonusPerField = typeof perfectSetupContext.bonusPerField === "number"
                ? perfectSetupContext.bonusPerField : 1;

            for (const fieldName of Object.keys(catchable.perfect_setup)) {
                if (catchable.perfect_setup[fieldName] === perfectSetupContext[fieldName]) {
                    finalWeight = finalWeight * bonusPerField;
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
function sumWeights(weightedList) {
    let total = 0;
    for (const item of weightedList) {
        total += item.finalWeight;
    }
    return total;
}
