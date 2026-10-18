// ---------------------------------------------------------------------------
// gear-look.js
// How your rod, reel and line LOOK while you fish (Angel, 2026-10-11: "if
// somebody gets really lucky and they get an epic or a legendary piece of
// gear it would be cool to actually see it while you're fishing").
//
// No rod is drawn by hand. The look is built from parts, and each part is
// picked by a fact already written on the gear in rods.json, reels.json and
// lines.json - like a character creator:
//
//   rod length, power, action  how long, how thick, and where it bends
//                              (placed by their order in the vocabulary in
//                              game_config.json, so a new word just slots in)
//   rod type                   which side the line rings sit on
//   rod tier                   the rod's colour (gear_look.tier_colours)
//   reel family                the reel's shape; its drag sets its size
//   line material              the line's colour (gear_look.line_colours);
//                              its strength sets how thick it is
//   rig and lure               what is on the end: a bobber, a lure under
//                              the water, or a topwater lure on top
//   end_look on bait/lure/rig  that float, lure or bait's own look on the
//                              water (js/ui/end-look-art.js draws it)
//   your copy's rarity         the special touches (gear_look.rarity_touches)
//
// So new gear gets a look the moment it is added to the files, and a word
// the game has never seen just gets a plain default part.
//
// This file only works out WHAT to show. js/ui/rod-art.js draws it.
// ---------------------------------------------------------------------------

// Used when game_config.json has no gear_look block, or leaves a part out.
const GEAR_LOOK_DEFAULTS = {
    tier_colours: { creek: "#8a6440", river: "#4d6b3c", lake: "#2c4f82", ocean: "#d6dcdc" },
    rod_colour: "#2a3436",
    line_colours: {
        monofilament: "rgba(234, 244, 242, 0.6)",
        braid: "rgba(236, 226, 80, 0.95)",
        fluorocarbon: "rgba(200, 230, 240, 0.28)",
        copolymer: "rgba(150, 220, 205, 0.7)",
        wire: "rgba(170, 180, 186, 0.9)"
    },
    line_colour: "rgba(234, 244, 242, 0.55)",
    rarity_touches: {
        wraps_from: "uncommon",
        reel_trim_from: "rare",
        shine_from: "epic",
        fast_shine_from: "legendary",
        gold_from: "legendary",
        sparkle_from: "legendary",
        cast_trail_from: "mythic"
    },
    heavy_handle_from_power: "heavy",
    under_float_looks: ["live_bait"],
    sinking_rig_tags: ["bottom", "drift", "jig", "weedless", "finesse"]
};

/**
 * The gear_look block from game_config.json, with every missing piece
 * filled in from GEAR_LOOK_DEFAULTS.
 */
function getGearLookConfig(store) {
    const config = (store && store.gameConfig && store.gameConfig.gear_look) || {};
    return {
        tierColours: Object.assign({}, GEAR_LOOK_DEFAULTS.tier_colours, config.tier_colours || {}),
        rodColour: config.rod_colour || GEAR_LOOK_DEFAULTS.rod_colour,
        lineColours: Object.assign({}, GEAR_LOOK_DEFAULTS.line_colours, config.line_colours || {}),
        lineColour: config.line_colour || GEAR_LOOK_DEFAULTS.line_colour,
        rarityTouches: Object.assign({}, GEAR_LOOK_DEFAULTS.rarity_touches, config.rarity_touches || {}),
        heavyHandleFromPower: config.heavy_handle_from_power || GEAR_LOOK_DEFAULTS.heavy_handle_from_power,
        underFloatLooks: config.under_float_looks || GEAR_LOOK_DEFAULTS.under_float_looks,
        sinkingRigTags: config.sinking_rig_tags || GEAR_LOOK_DEFAULTS.sinking_rig_tags
    };
}

/**
 * Where a word sits in its vocabulary list, as 0 (first) to 1 (last).
 * A word that is not in the list sits in the middle.
 */
function placeInVocabulary(store, listName, word) {
    const list = (store && store.vocabulary && store.vocabulary[listName]) || [];
    const index = list.indexOf(word);
    if (index === -1 || list.length < 2) {
        return 0.5;
    }
    return index / (list.length - 1);
}

/**
 * The equipped copy in one slot, and the content entry it is a copy of.
 * Null for an empty slot or a copy that no longer exists.
 */
function findEquippedGear(store, gameState, slotName) {
    const storedValue = gameState && gameState.equippedSetup ? gameState.equippedSetup[slotName] : null;
    if (!storedValue) {
        return null;
    }
    if (slotName === "bait") {
        const bait = findById(store, storedValue);
        return bait ? { entry: bait, rarity: bait.rarity } : null;
    }
    const gear = (gameState.inventory && gameState.inventory.gear) || [];
    const instance = gear.find(item => item.instanceId === storedValue);
    const entry = instance ? findById(store, instance.contentId) : null;
    if (!entry) {
        return null;
    }
    return { entry: entry, rarity: effectiveGearRarity(entry, instance) };
}

/**
 * 0 to 1 on a gentle curve: from (at or below) "low" to (at or above) "high".
 * Used for reel drag and line strength, which run from a few pounds to
 * hundreds, so the small ones still look different from each other.
 */
function spreadBetween(value, low, high) {
    if (typeof value !== "number" || value <= low) {
        return 0;
    }
    return Math.min(1, Math.log(value / low) / Math.log(high / low));
}

/**
 * Everything the painter needs to draw the player's setup, worked out once
 * whenever the gear might have changed. Every part is always filled in, even
 * with nothing equipped, so the painter never has to check.
 */
function buildGearLook(store, gameState) {
    const config = getGearLookConfig(store);
    const ladder = (store && store.vocabulary && store.vocabulary.rarities) || [];
    function rank(rarityName) {
        const index = ladder.indexOf(rarityName);
        return index === -1 ? 0 : index;
    }
    function reaches(rarityName, touchName) {
        const from = ladder.indexOf(config.rarityTouches[touchName]);
        return from !== -1 && rank(rarityName) >= from;
    }

    const rod = findEquippedGear(store, gameState, "rod");
    const reel = findEquippedGear(store, gameState, "reel");
    const line = findEquippedGear(store, gameState, "line");
    const lure = findEquippedGear(store, gameState, "lure");
    const rig = findEquippedGear(store, gameState, "rig");

    const rodEntry = rod ? rod.entry : {};
    const rodRarity = rod && rod.rarity ? rod.rarity : "common";
    const reelEntry = reel ? reel.entry : {};
    const reelRarity = reel && reel.rarity ? reel.rarity : "common";
    const lineEntry = line ? line.entry : {};

    // A heavy rod (or any rod built for a conventional or electric reel)
    // gets a black foam handle; lighter ones get cork.
    const powerPlace = placeInVocabulary(store, "rod_powers", rodEntry.power);
    const heavyFrom = placeInVocabulary(store, "rod_powers", config.heavyHandleFromPower);
    const heavyHandle = powerPlace >= heavyFrom || rodEntry.type === "conventional" || rodEntry.type === "electric";

    // What is on the end. A float rig always shows its bobber. Otherwise a
    // lure shows itself (on top of the water if it is a topwater lure), and
    // bait on its own hangs under the usual bobber.
    const rigTags = rig && Array.isArray(rig.entry.tags) ? rig.entry.tags : [];
    const lureTags = lure && Array.isArray(lure.entry.tags) ? lure.entry.tags : [];
    let end = "bobber";
    if (lure && rigTags.indexOf("float") === -1) {
        end = lureTags.indexOf("topwater") !== -1 ? "topwater" : "lure";
    }

    // Which float, topwater lure or surface bait it is, when the item picks
    // its own look with end_look (Angel, 2026-10-18). A float rig shows its
    // float; then a rig with a look of its own (the planer board); then the
    // lure; then a bait that floats, like a cricket, unless the rig sinks it.
    // Live bait is drawn under whatever float is showing instead.
    const bait = findEquippedGear(store, gameState, "bait");
    const rigLook = rig ? rig.entry.end_look || null : null;
    const lureLook = lure ? lure.entry.end_look || null : null;
    const baitLook = bait ? bait.entry.end_look || null : null;
    const baitGoesUnder = baitLook !== null && config.underFloatLooks.indexOf(baitLook) !== -1;
    const rigSinksBait = rigTags.some(tag => config.sinkingRigTags.indexOf(tag) !== -1);
    let endLook = null;
    if (rigTags.indexOf("float") !== -1 || rigLook) {
        endLook = rigLook;
    } else if (lure) {
        endLook = lureLook;
    } else if (baitLook && !baitGoesUnder && !rigSinksBait) {
        endLook = baitLook;
    }
    const showsFloat = end === "bobber" && (rigTags.indexOf("float") !== -1 || endLook === null);

    return {
        rod: {
            name: rodEntry.name || null,
            rarity: rodRarity,
            rank: rank(rodRarity),
            length: placeInVocabulary(store, "rod_lengths", rodEntry.length),
            power: powerPlace,
            // 0 = slow (bends all the way down), 1 = extra fast (only the tip)
            action: placeInVocabulary(store, "rod_actions", rodEntry.action),
            ringsOnTop: rodEntry.type !== undefined && rodEntry.type !== "spinning",
            colour: config.tierColours[rodEntry.tier] || config.rodColour,
            heavyHandle: heavyHandle,
            wraps: reaches(rodRarity, "wraps_from"),
            shine: reaches(rodRarity, "shine_from"),
            fastShine: reaches(rodRarity, "fast_shine_from"),
            goldRings: reaches(rodRarity, "gold_from"),
            sparkle: reaches(rodRarity, "sparkle_from"),
            castTrail: reaches(rodRarity, "cast_trail_from")
        },
        reel: {
            name: reelEntry.name || null,
            family: reelEntry.family || "spincast",
            rarity: reelRarity,
            size: spreadBetween(reelEntry.drag_lb, 4, 60),
            trim: reaches(reelRarity, "reel_trim_from"),
            gold: reaches(reelRarity, "gold_from")
        },
        line: {
            name: lineEntry.name || null,
            colour: config.lineColours[lineEntry.material] || config.lineColour,
            thickness: spreadBetween(lineEntry.strength_lb, 2, 300),
            glint: lineEntry.material === "fluorocarbon"
        },
        end: end,
        endLook: endLook,
        underLook: showsFloat && baitGoesUnder ? baitLook : null
    };
}
