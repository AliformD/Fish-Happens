// ---------------------------------------------------------------------------
// wildlife.js
// Background animals in the living water (Angel, 2026-10-03).
//
// Now and then something happens far off in the picture on the Fish tab: a
// bird flies over the creek, a fish jumps in the river, a duck paddles across
// the lake, dolphins or an orca surface out at sea - and, very rarely, a
// faint monster's head rises out of a lake.
//
// It is only for looks. This file decides WHEN to roll and WHICH animal,
// using the "wildlife" block of game_config.json; js/ui/water-scene.js does
// the drawing. Nothing here touches a catch or the save.
// ---------------------------------------------------------------------------

// Every animal the water scene knows how to draw. A name in game_config that
// is not on this list is skipped (and reported by the content check).
const WILDLIFE_ANIMALS = ["bird", "jumping_fish", "duck", "lake_monster", "dolphins", "orca", "seagulls"];

/**
 * The wildlife block from game_config.json, with fallbacks, so a config
 * without one still gets the animals Angel asked for.
 */
function getWildlifeConfig(store) {
    const config = ((store && store.gameConfig) || {}).wildlife || {};
    function numberOr(value, fallback) {
        return typeof value === "number" ? value : fallback;
    }
    const minimum = numberOr(config.seconds_between_checks_min, 20);
    return {
        secondsMin: minimum,
        secondsMax: Math.max(minimum, numberOr(config.seconds_between_checks_max, 45)),
        chance: numberOr(config.chance_per_check, 0.3),
        animals: config.animals || {
            creek: ["bird"],
            river: ["jumping_fish"],
            lake: ["duck", "jumping_fish"],
            ocean: ["dolphins", "orca", "seagulls"]
        },
        rareAnimals: config.rare_animals || {
            lake: { animal: "lake_monster", one_in: 1000 }
        }
    };
}

/**
 * How long to wait before the next roll, in milliseconds.
 */
function rollWildlifeWaitMs(wildlifeConfig) {
    return randomBetween(wildlifeConfig.secondsMin, wildlifeConfig.secondsMax) * 1000;
}

/**
 * Picks an animal for a tier without the chance roll: the tier's rare
 * animal 1 time in its one_in, otherwise one from its normal list. Null
 * when the tier has no animals.
 */
function pickWildlifeAnimal(wildlifeConfig, tier) {
    const rare = wildlifeConfig.rareAnimals[tier];
    if (rare && WILDLIFE_ANIMALS.indexOf(rare.animal) !== -1
            && typeof rare.one_in === "number" && rare.one_in > 0
            && chanceSucceeds(1 / rare.one_in)) {
        return rare.animal;
    }
    const known = (wildlifeConfig.animals[tier] || []).filter(function (animal) {
        return WILDLIFE_ANIMALS.indexOf(animal) !== -1;
    });
    return pickOneFrom(known);
}

/**
 * One roll: chance_per_check that something shows, and if so which animal.
 * Returns the animal's name, or null for "nothing this time".
 */
function rollWildlife(wildlifeConfig, tier) {
    if (!chanceSucceeds(wildlifeConfig.chance)) {
        return null;
    }
    return pickWildlifeAnimal(wildlifeConfig, tier);
}
