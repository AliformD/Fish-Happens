// ---------------------------------------------------------------------------
// wildlife.js
// Background animals in the living water (Angel, 2026-10-03).
//
// Now and then something happens far off in the picture on the Fish tab: a
// bird flies over the creek, a fish jumps in the river, a loon paddles across
// Lake Erie, dolphins or an orca surface out at sea - and, very rarely, a
// faint monster's head rises out of a lake.
//
// Most places just use their tier's animals. A place can have its own list
// instead ("places" in the wildlife block), which is how the loon belongs to
// Lake Erie alone (Angel, 2026-10-11: a loon makes no sense on Lake Malawi).
// An animal with a call ("calls" in the same block) is also heard at every
// place that has it on its list - js/ui/ambience.js plays the sound.
//
// It is only for looks. This file decides WHEN to roll and WHICH animal,
// using the "wildlife" block of game_config.json; js/ui/water-scene.js does
// the drawing. Nothing here touches a catch or the save.
// ---------------------------------------------------------------------------

// Every animal the water scene knows how to draw. A name in game_config that
// is not on this list is skipped (and reported by the content check).
const WILDLIFE_ANIMALS = ["bird", "jumping_fish", "loon", "lake_monster", "dolphins", "orca", "seagulls",
    // Each place's own animals (Angel, 2026-10-12), drawn by js/ui/venue-scenery.js.
    "heron", "turtles", "gator", "crocodile", "egret", "boto", "macaws", "caspian_seal", "flamingos",
    "fish_eagle", "otter", "black_kite", "cormorant", "pelican", "shark_fin", "whale_spout", "frigatebird",
    "sea_turtle", "humpback", "gannets", "fur_seal"];

// The animals js/ui/ambience.js has a call for (AMBIENCE_CALLS there). An
// animal in the "calls" block that is not on this list is never heard (and
// the content check says so).
const WILDLIFE_ANIMALS_WITH_CALLS = ["loon"];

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
            lake: ["jumping_fish"],
            ocean: ["dolphins", "orca", "seagulls"]
        },
        places: config.places || {
            lake_erie: ["loon", "jumping_fish"]
        },
        rareAnimals: config.rare_animals || {
            lake: { animal: "lake_monster", one_in: 1000 }
        },
        calls: config.calls || {
            loon: { seconds_between_chances: 24, chance: 0.4 }
        }
    };
}

/**
 * The animals that live at one place: its own list from "places" when it
 * has one, otherwise its tier's list.
 */
function wildlifeAnimalsAt(wildlifeConfig, tier, locationId) {
    const ownList = locationId ? wildlifeConfig.places[locationId] : null;
    return Array.isArray(ownList) ? ownList : (wildlifeConfig.animals[tier] || []);
}

/**
 * The animal call heard at a place, or null for none: the first animal on
 * the place's list that has a call. Returns { animal, every, chance } -
 * every is the seconds between chances to call, chance how likely it is to
 * take each one.
 */
function wildlifeCallAt(wildlifeConfig, tier, locationId) {
    for (const animal of wildlifeAnimalsAt(wildlifeConfig, tier, locationId)) {
        const call = wildlifeConfig.calls[animal];
        if (call && typeof call.seconds_between_chances === "number" && call.seconds_between_chances > 0
                && typeof call.chance === "number") {
            return { animal: animal, every: call.seconds_between_chances, chance: call.chance };
        }
    }
    return null;
}

/**
 * How long to wait before the next roll, in milliseconds.
 */
function rollWildlifeWaitMs(wildlifeConfig) {
    return randomBetween(wildlifeConfig.secondsMin, wildlifeConfig.secondsMax) * 1000;
}

/**
 * Picks an animal for a place without the chance roll: the tier's rare
 * animal 1 time in its one_in, otherwise one from the place's normal list
 * (see wildlifeAnimalsAt). Null when there are no animals there.
 */
function pickWildlifeAnimal(wildlifeConfig, tier, locationId) {
    const rare = wildlifeConfig.rareAnimals[tier];
    if (rare && WILDLIFE_ANIMALS.indexOf(rare.animal) !== -1
            && typeof rare.one_in === "number" && rare.one_in > 0
            && chanceSucceeds(1 / rare.one_in)) {
        return rare.animal;
    }
    const known = wildlifeAnimalsAt(wildlifeConfig, tier, locationId).filter(function (animal) {
        return WILDLIFE_ANIMALS.indexOf(animal) !== -1;
    });
    return pickOneFrom(known);
}

/**
 * One roll: chance_per_check that something shows, and if so which animal.
 * Returns the animal's name, or null for "nothing this time".
 */
function rollWildlife(wildlifeConfig, tier, locationId) {
    if (!chanceSucceeds(wildlifeConfig.chance)) {
        return null;
    }
    return pickWildlifeAnimal(wildlifeConfig, tier, locationId);
}
