// ---------------------------------------------------------------------------
// schemas.js
// Describes what a correct entry looks like in each content file.
//
// The validator (validator.js) reads these descriptions and checks your JSON
// against them. Nothing here runs game logic - these are just rules on paper.
//
// TO LET YOURSELF USE A NEW FIELD: add it here as optional. Until you do, the
// validator will still let it through, but it will list it as a possible typo,
// which is exactly what you want most of the time.
//
// Each field rule can have:
//   required   - true if the entry is broken without it
//   kind       - what sort of value is allowed (the list is in validator.js)
//   vocabulary - for "word" and "wordList": which list in game_config.vocabulary
//   references - for "idList" and "id": which content store the ID must exist in
//   minimum / maximum - for numbers
// ---------------------------------------------------------------------------

/**
 * The words a fish's "look" may use. js/ui/fishart.js draws each one; the
 * self-test checks the two lists agree, so a shape can't be added in one
 * place and forgotten in the other.
 */
const FISH_LOOK_WORDS = {
    shapes: ["panfish", "bass", "carp", "catfish", "gar", "pike", "eel", "flatfish", "shark", "ray",
        "snapper", "grouper", "trout", "perch", "tuna", "billfish", "cichlid", "sturgeon", "paddlefish",
        "drum", "barracuda", "minnow", "cod", "angler", "ribbon", "dory", "trigger"],
    patterns: ["none", "bars", "stripes", "spots", "small_spots", "mottle", "chain", "squiggles", "back_spots"],
    marks: ["ear_spot", "long_ear", "side_stripe", "lateral_line", "tail_spot", "shoulder_spot",
        "fin_edge", "eye", "belly_blush", "tail_tip"],
    colours: ["back", "side", "belly", "fins", "tail"]
};

/**
 * The pieces a livewell tank look can put on the bottom. Each one is drawn
 * by js/ui/view-livewell-tank.js; the self-test checks the lists agree.
 */
const TANK_LOOK_PIECES = ["rocks", "ledge", "plants", "reeds", "roots", "log", "kelp", "coral",
    "brain_coral", "sea_fan", "seagrass", "pilings", "wreck", "lily_pads", "shells", "leaves"];

/**
 * The optional "requires" block that appears on every catchable.
 * EVERY field in here is optional. A missing field means "no restriction".
 * That rule is what keeps a typical fish entry down to four or five lines.
 */
const REQUIRES_FIELDS = {
    locations:          { kind: "idList",   references: "locations" },
    depth:              { kind: "wordList", vocabulary: "depths" },
    time:               { kind: "wordList", vocabulary: "time_bands" },
    weather:            { kind: "wordList", vocabulary: "weather_states" },
    seasons:            { kind: "wordList", vocabulary: "seasons" },
    bait_tags:          { kind: "baitTagList" },

    // How the bait has to be fished - "bottom", "float", "drift" and so on.
    // Only rigs carry these tags. Checked on top of bait_tags: the fish
    // needs one of its bait tags AND one of these. (Angel, 2026-10-03.)
    rig_tags:           { kind: "rigTagList" },

    min_line_lb:        { kind: "number", minimum: 0 },
    max_line_visibility: { kind: "number", minimum: 1, maximum: 5 }
};

/**
 * The fields a "requires_at" block can change for one location - every
 * requirement except where the fish lives, which only "requires" decides.
 */
const REQUIRES_AT_FIELDS = Object.assign({}, REQUIRES_FIELDS);
delete REQUIRES_AT_FIELDS.locations;

/**
 * The optional "perfect_setup" block a catchable can carry (roadmap 2,
 * phase 29). EVERY field is optional, same rule as REQUIRES_FIELDS - a
 * missing field just means the species has no preference there. Deliberately
 * no "reel" field: a reel affects the fight, never what bites in the first
 * place, so it has nothing to be "preferred" about.
 *
 * Each field can be one id or a list where any one counts (Angel,
 * 2026-10-04). "hook" is a bait OR a lure - whichever is on the hook - so a
 * fish can name its favourite things to eat without forcing the player to
 * carry both at once.
 */
const PERFECT_SETUP_FIELDS = {
    rod:    { kind: "oneOrMoreIds",   references: "rods" },
    line:   { kind: "oneOrMoreIds",   references: "lines" },
    hook:   { kind: "oneOrMoreIds",   references: ["baits", "lures"] },
    bait:   { kind: "oneOrMoreIds",   references: "baits" },
    lure:   { kind: "oneOrMoreIds",   references: "lures" },
    rig:    { kind: "oneOrMoreIds",   references: "rigs" },
    depth:  { kind: "oneOrMoreWords", vocabulary: "depths" },
    // A favourite time or weather, for a fish no lure suits (Angel,
    // 2026-10-17). It is a piece of the chance ladder, not a rule.
    time:    { kind: "oneOrMoreWords", vocabulary: "time_bands" },
    weather: { kind: "oneOrMoreWords", vocabulary: "weather_states" }
};

/**
 * Fish, junk and special items all use this one schema.
 * The only thing that differs between them is the "type" field.
 */
const CATCHABLE_SCHEMA = {
    friendlyName: "catchable",
    fields: {
        id:             { required: true,  kind: "identifier" },
        name:           { required: true,  kind: "text" },
        type:           { required: true,  kind: "word", vocabulary: "types" },
        family:         { required: false, kind: "text" },
        rarity:         { required: true,  kind: "rarity" },
        weight:         { required: true,  kind: "number", minimum: 0 },
        base_value:     { required: true,  kind: "number", minimum: 0 },
        size_lb:        { required: false, kind: "range" },
        fight_override: { required: false, kind: "objectOrNull" },
        description:    { required: false, kind: "text" },
        grants:         { required: false, kind: "object" },
        requires:       { required: false, kind: "nested", nestedFields: REQUIRES_FIELDS },

        // A fish that lives in more than one place can be fished differently
        // in one of them. Each key is a location id from requires.locations,
        // and its block lists only the fields that are different there -
        // everything else comes from "requires". For example:
        //   "requires_at": { "river_bend": { "rig_tags": ["bottom"] } }
        // See requirementsAt in js/engine/filter.js. (Angel, 2026-10-03.)
        requires_at:    { required: false, kind: "requiresByLocation", nestedFields: REQUIRES_AT_FIELDS },

        // The setup this species likes best, if it has one at all. Matching
        // a named field raises the odds of hooking it; a field left out
        // means no preference, and a field that just doesn't match never
        // hurts. See applyWeightModifiers in js/engine/weights.js.
        // (Roadmap 2, phase 29.)
        perfect_setup:  { required: false, kind: "nested", nestedFields: PERFECT_SETUP_FIELDS },

        // Whether bad weather brings this fish out hunting. Left out, its
        // family decides (game_config weather_moods.predator_families).
        // (Angel, 2026-10-04.)
        predator:       { required: false, kind: "boolean" },

        // An escape hatch for hand-drawn art. When set, the Journal shows
        // this image instead of drawing the family's procedural shape - see
        // js/ui/fishart.js. A path from index.html, the same way a sound's
        // "file" field works.
        artwork:        { required: false, kind: "text" },

        // How the fish is drawn: its body shape, colours, pattern and marks,
        // so it looks like the real fish. Every part is optional - anything
        // left out is picked from the fish's id. The words allowed are in
        // FISH_LOOK_WORDS below; see js/ui/fishart.js. (Angel, 2026-10-12.)
        look:           { required: false, kind: "object" }
    },
    // Rules that need to look at more than one field at once.
    wholeEntryChecks: ["fishNeedsSizeRange", "perfectSetupDepthMustBeReachable", "requiresAtMustBeItsOwnPlaces",
        "fishLookUsesKnownWords"]
};

/**
 * Fields every piece of gear shares, whatever type it is.
 */
const SHARED_GEAR_FIELDS = {
    id:          { required: true,  kind: "identifier" },
    name:        { required: true,  kind: "text" },

    // Optional, not required - roadmap 3. Gear with no rarity of its own gets
    // one rolled onto each copy when a tackle box hands it out, rather than
    // one rarity being baked into the design forever. Content that still
    // writes its own rarity works exactly as it always has -
    // effectiveGearRarity (js/game/durability.js) only rolls one when there
    // is nothing else to fall back to. Fixed, named gear with no box roll
    // behind it (starter_setup, emergency_gear, starter_gear) still needs an
    // explicit rarity - the validator warns if one of those omits it.
    rarity:      { required: false, kind: "rarity" },

    // Which rung of the location ladder this gear belongs to - creek, river,
    // lake or ocean. A tackle box mostly hands out gear of its own tier (see
    // gear_tier_odds in game_config.json and rollGearTier in crates.js), so
    // a creek box gives creek gear and only rarely something bigger. Gear
    // with no tier can turn up from a box of any tier.
    tier:        { required: false, kind: "word", vocabulary: "location_tiers" },

    value:       { required: true,  kind: "number", minimum: 0 },
    description: { required: false, kind: "text" },

    // For gear that should only ever be handed out by name - a loaner rod
    // referenced from game_config's emergency_gear, say - never as a random
    // tackle box pull or special-item grant. See findGearOfRarity in crates.js.
    excluded_from_boxes: { required: false, kind: "boolean" }
};

/**
 * Builds a gear schema by starting from the shared fields and adding the
 * ones unique to that gear type. Saves repeating six lines five times over.
 */
function buildGearSchema(friendlyName, extraFields) {
    return {
        friendlyName: friendlyName,
        fields: Object.assign({}, SHARED_GEAR_FIELDS, extraFields),
        wholeEntryChecks: []
    };
}

const SCHEMAS = {

    catchable: CATCHABLE_SCHEMA,

    // The category words below - power, action, length, family, material -
    // are shorthand. Naming one fills in the numbers it stands for from the
    // matching table in game_config.json, so a rod can be written with a power
    // word and no weights at all and still satisfy the required fields here.
    // Anything written on the item itself wins over the table. See
    // CATEGORY_TABLES in manifest.js. (Roadmap 3, phases 35 and 37.)

    rod: buildGearSchema("rod", {
        power:              { required: false, kind: "word", vocabulary: "rod_powers" },
        action:             { required: false, kind: "word", vocabulary: "rod_actions" },

        // How far a cast actually reaches. Fills in cast_reach_bonus from
        // rod_length_table - see depthFromCastPower, js/game/fight.js.
        // (Roadmap 3, phase 37 - this is the real job the old required
        // cast_power range never did; nothing ever read it.)
        length:             { required: false, kind: "word", vocabulary: "rod_lengths" },
        cast_reach_bonus:   { required: false, kind: "number" },

        // The family of reel this rod is built around. Shown on the card,
        // and checked against rod_type_fit_table (game_config.json) at
        // runtime by computeSetupFitness (js/engine/conditions.js) - a
        // mismatched reel is a soft penalty, not a wall. See
        // vocabulary.rod_types in game_config.json. (Roadmap 3, phase 42.)
        type:               { required: false, kind: "word", vocabulary: "rod_types" },

        // Overrides rod_type_fit_table entirely for this one rod - the same
        // "a word you write yourself always wins" rule every other category
        // field in this game follows. None of the real rods need this
        // today; it exists so a future genuine crossover design isn't stuck
        // fighting the table. (Roadmap 3, phase 42.)
        fits_reel_families: { required: false, kind: "wordList", vocabulary: "reel_families" },

        depth_reach:        { required: true,  kind: "wordList", vocabulary: "depths" },
        hookset_window_mod: { required: false, kind: "number" },
        max_fish_lb:        { required: true,  kind: "number", minimum: 0 },
        min_fish_lb:        { required: false, kind: "number", minimum: 0 }
    }),

    reel: buildGearSchema("reel", {
        family:                   { required: false, kind: "word", vocabulary: "reel_families" },
        retrieve_speed:           { required: false, kind: "number", minimum: 0 },
        drag_lb:                  { required: false, kind: "number", minimum: 0 },
        tension_forgiveness_mod:  { required: false, kind: "number" }
    }),

    line: buildGearSchema("line", {
        material:            { required: false, kind: "word", vocabulary: "line_materials" },
        strength_lb:         { required: true,  kind: "number", minimum: 0 },
        visibility:          { required: true,  kind: "number", minimum: 1, maximum: 5 },
        tension_forgiveness: { required: true,  kind: "number", minimum: 0 },

        // How much further (or shorter) this line casts. Usually filled in
        // from line_material_table by the material word - see
        // computeCastReachBonus, js/game/fight.js. (Roadmap 4, phase 54.)
        cast_reach_bonus:    { required: false, kind: "number" }
    }),

    bait: buildGearSchema("bait", {
        tags:             { required: true,  kind: "textList" },
        bite_speed_mod:   { required: false, kind: "number", minimum: 0 },
        type_weight_mods: { required: false, kind: "numberMap", vocabulary: "types" },
        family_weight_mods: { required: false, kind: "numberMap" },
        consumable:       { required: false, kind: "boolean" },
        uses:             { required: false, kind: "number", minimum: 0 },

        // How big it is on the hook - a fish too big for it may ignore it, one
        // too small may not be able to eat it. See presentation_size_table
        // in game_config.json and js/game/bite.js. (Roadmap 4, phase 55.)
        size:             { required: false, kind: "word", vocabulary: "presentation_sizes" },

        // How it looks out on the water: a float, a topwater lure or a
        // surface bait. One of vocabulary.end_looks; drawn by
        // js/ui/end-look-art.js. Left out = the plain old look. (Angel, 2026-10-18.)
        end_look:       { required: false, kind: "word", vocabulary: "end_looks" }
    }),

    lure: buildGearSchema("lure", {
        tags:               { required: true,  kind: "textList" },
        depth_bonus:        { required: false, kind: "wordList", vocabulary: "depths" },
        depth_lock:         { required: false, kind: "wordList", vocabulary: "depths" },
        family_weight_mods: { required: false, kind: "numberMap" },
        type_weight_mods:   { required: false, kind: "numberMap", vocabulary: "types" },

        // rollWaitMilliseconds (js/game/fight.js) has always read this off a
        // lure as a fallback when the bait has none - the schema just never
        // let a lure actually set one. (Roadmap 3, phase 41.)
        bite_speed_mod:     { required: false, kind: "number", minimum: 0 },

        // How big it is on the hook - see the bait's own size field above.
        // (Roadmap 4, phase 55.)
        size:               { required: false, kind: "word", vocabulary: "presentation_sizes" },

        // How it looks out on the water: a float, a topwater lure or a
        // surface bait. One of vocabulary.end_looks; drawn by
        // js/ui/end-look-art.js. Left out = the plain old look. (Angel, 2026-10-18.)
        end_look:         { required: false, kind: "word", vocabulary: "end_looks" }
    }),

    rig: buildGearSchema("rig", {
        tags:                    { required: false, kind: "textList" },
        depth_bonus:             { required: false, kind: "wordList", vocabulary: "depths" },
        depth_lock:              { required: false, kind: "wordList", vocabulary: "depths" },
        line_strength_bonus_lb:  { required: false, kind: "number", minimum: 0 },
        family_weight_mods:      { required: false, kind: "numberMap" },
        type_weight_mods:        { required: false, kind: "numberMap", vocabulary: "types" },

        // How it looks out on the water: a float, a topwater lure or a
        // surface bait. One of vocabulary.end_looks; drawn by
        // js/ui/end-look-art.js. Left out = the plain old look. (Angel, 2026-10-18.)
        end_look:              { required: false, kind: "word", vocabulary: "end_looks" }
    }),

    weatherProfile: {
        friendlyName: "weather profile",
        fields: {
            id:              { required: true,  kind: "identifier" },
            name:            { required: true,  kind: "text" },
            description:     { required: false, kind: "text" },
            block_hours:     { required: false, kind: "number", minimum: 1, maximum: 24 },
            day_type_odds:   { required: true,  kind: "numberMap" },
            day_types:       { required: true,  kind: "object" },
            afternoon_hours: { required: false, kind: "object" },
            night_fog:       { required: false, kind: "object" },
            intensity:       { required: false, kind: "numberMapOfRanges", vocabulary: "weather_states" }
        },
        wholeEntryChecks: ["weatherStatesMustBeReal"]
    },

    location: {
        friendlyName: "location",
        fields: {
            id:                    { required: true,  kind: "identifier" },
            name:                  { required: true,  kind: "text" },

            // The title the player earns by catching every fish here - see
            // js/game/titles.js. Left out, it reads "Master of <name>".
            title:                 { required: false, kind: "text" },
            water_type:            { required: true,  kind: "word", vocabulary: "water_types" },
            available_depths:      { required: true,  kind: "wordList", vocabulary: "depths" },
            weather_profile:       { required: false, kind: "id", references: "weatherProfiles" },
            unlock_cost:           { required: true,  kind: "number", minimum: 0 },
            tier:                  { required: true,  kind: "word", vocabulary: "location_tiers" },

            // The one place per tier you have to unlock first - see
            // findUnlockBlocker in js/game/world.js.
            gateway:               { required: false, kind: "boolean" },

            // Nudges what fish caught here sell for, on top of the tier's own
            // multiplier - see computeVenueMultiplier in js/game/economy.js.
            sell_price_multiplier: { required: false, kind: "number", minimum: 0 },

            travel_fee_same_tier:  { required: true,  kind: "number", minimum: 0 },
            travel_fee_up_tier:    { required: true,  kind: "number", minimum: 0 },
            boat_only_depths:      { required: false, kind: "wordList", vocabulary: "depths" },
            boat_rental_cost:      { required: false, kind: "number", minimum: 0 },
            // The smallest boat that gets out to each far-out depth here, e.g.
            // { "mid": 4, "deep": 5 }. A far-out depth not named needs size 1.
            boat_size_needed:      { required: false, kind: "numberMap", vocabulary: "depths" },
            description:           { required: false, kind: "text" },

            // The dock character who gives Gear Helper advice here: name,
            // who they are, and a line or two they open with. See
            // js/ui/view-gear-helper.js. (Angel, 2026-10-09.)
            helper:                { required: false, kind: "object" },

            // What this place looks like on the Fish tab: the far shore,
            // things close to you, the water's colour and one small thing
            // that moves. See js/game/venue-scene.js. Left out, the place
            // keeps the plain look of its tier. (Angel, 2026-10-12.)
            scene:                 { required: false, kind: "object" },

            // How the livewell tank looks once this water is mastered: the
            // water's colours from top to bottom, the bottom, and the pieces
            // on it (rocks, kelp, coral...). The piece words are in
            // TANK_LOOK_PIECES below; see js/ui/view-livewell-tank.js.
            // (Angel, 2026-10-12.)
            tank_look:             { required: false, kind: "object" }
        },
        wholeEntryChecks: ["boatDepthsMustBeOffered", "helperNeedsNameAndLine", "sceneMustBeDrawable", "tankLookUsesKnownPieces"]
    },

    tacklebox: {
        friendlyName: "tackle box",
        fields: {
            id:          { required: true,  kind: "identifier" },
            name:        { required: true,  kind: "text" },
            cost:        { required: true,  kind: "number", minimum: 0 },

            // Which tier's gear this box mostly holds - see gear_tier_odds
            // in game_config.json. A box with no tier rolls from all gear.
            tier:        { required: false, kind: "word", vocabulary: "location_tiers" },

            // Which drawing the Shop and the opening use (js/ui/box-art.js).
            // Missing or unknown falls back to the plain crate.
            art:         { required: false, kind: "text" },

            slots:       { required: true,  kind: "number", minimum: 1 },
            guaranteed:  { required: false, kind: "objectList" },
            rarity_odds: { required: true,  kind: "numberMap", vocabulary: "rarities" },
            pity:        { required: false, kind: "object" },
            description: { required: false, kind: "text" }
        },
        wholeEntryChecks: ["rarityOddsShouldTotalOneHundred", "pityRarityMustExist", "guaranteedSlotsMustBeValid"]
    },

    upgrade: {
        friendlyName: "upgrade",
        fields: {
            id:               { required: true,  kind: "identifier" },
            name:             { required: true,  kind: "text" },
            description:      { required: false, kind: "text" },
            cost:             { required: true,  kind: "number", minimum: 0 },
            grows_store:      { required: true,  kind: "word", vocabulary: "inventory_stores" },
            extra_slots:      { required: true,  kind: "number", minimum: 0 },
            requires_upgrade: { required: false, kind: "id", references: "upgrades" }
        },
        wholeEntryChecks: ["upgradeCannotRequireItself"]
    },

    boat: {
        friendlyName: "boat",
        fields: {
            id:            { required: true,  kind: "identifier" },
            name:          { required: true,  kind: "text" },
            description:   { required: false, kind: "text" },
            cost:          { required: true,  kind: "number", minimum: 0 },
            grows:         { required: true,  kind: "numberMap", vocabulary: "inventory_stores" },
            // How big a boat it is (1 raft .. 6 yacht): far-out water names the
            // size it needs (boat_size_needed in locations.json).
            size:          { required: false, kind: "number", minimum: 1 },
            // Which picture it has (js/ui/boat-art.js): raft, jon, bass, bay,
            // sport or yacht. Left out = no picture.
            look:          { required: false, kind: "text" },
            // The kinds of place it can be put in the water at. Left out = anywhere.
            launch_tiers:  { required: false, kind: "wordList", vocabulary: "location_tiers" },
            // Its own livewell tank look, yours while you own the boat (same
            // shape as a location's tank_look; see js/game/livewell-tank.js).
            tank_look:     { required: false, kind: "object" },
            // The sides you can walk round to and fish from: bow, starboard,
            // stern, port (js/game/world.js). Left out = only the front.
            views:         { required: false, kind: "textList" },
            requires_boat: { required: false, kind: "id", references: "boats" }
        },
        wholeEntryChecks: ["boatCannotRequireItself"]
    },

    sound: {
        friendlyName: "sound",
        fields: {
            id:          { required: true,  kind: "identifier" },
            name:        { required: true,  kind: "text" },
            category:    { required: true,  kind: "word", vocabulary: "sound_categories" },
            kind:        { required: true,  kind: "word", vocabulary: "sound_kinds" },

            // Exactly one of these two applies, depending on "kind" - see
            // soundNeedsFileOrSynth below.
            file:        { required: false, kind: "text" },
            synth:       { required: false, kind: "object" },

            base_volume: { required: false, kind: "number", minimum: 0, maximum: 1 },
            description: { required: false, kind: "text" }
        },
        wholeEntryChecks: ["soundNeedsFileOrSynth"]
    },

    // difficulty_tiers.json and game_config.json are single objects rather than
    // lists, so they get their own hand-written checks in validator.js.
    difficultyTiers: {
        friendlyName: "difficulty tier",
        isSingleObject: true,
        fields: {
            // Setting the hook (roadmap 4, phase 56): how long the hook-set bar
            // takes to fill, and the chance a missed set loses the fish.
            hookset_bar_ms:        { required: true, kind: "number", minimum: 0 },
            hookset_miss_escape:   { required: true, kind: "number", minimum: 0, maximum: 1 },

            // The fewest minigames after the hook set a fish of this rarity
            // makes you play, whatever its size: 0 none, 1 Rod pull, 2 Rod
            // pull and Reel it in, 3 the whole fight. (Angel, 2026-10-11.)
            min_fight_steps:       { required: true, kind: "number", minimum: 0, maximum: 3 },

            // Rod pull (roadmap 4, phase 57): how many beats the rhythm has.
            rod_pull_beats:        { required: true, kind: "number", minimum: 1 },
            stamina:               { required: true, kind: "number", minimum: 0 },
            tension_band_width:    { required: true, kind: "number", minimum: 0, maximum: 1 },
            min_tension_floor:     { required: true, kind: "number", minimum: 0, maximum: 1 },
            stamina_recovery_rate: { required: true, kind: "number", minimum: 0 },

            // How fierce a fish of this rarity starts out, 0 to 1 - each fish
            // then rolls its own around this. See rollAggression,
            // js/game/bite.js. (Roadmap 4, phase 55.)
            aggression:            { required: false, kind: "number", minimum: 0, maximum: 1 }
        },
        wholeEntryChecks: []
    },

    gameConfig: {
        friendlyName: "game config",
        isSingleObject: true,
        fields: {},
        wholeEntryChecks: []
    }
};

/**
 * The full list of setup slot names, used when validating starter_setup.
 */
const GEAR_STORE_FOR_SLOT = {
    rod: "rods",
    reel: "reels",
    line: "lines",
    bait: "baits",
    lure: "lures",
    rig: "rigs"
};

/**
 * Pool names that stand for several gear stores at once. A tier's Tackle Box
 * rolls from rods_reels_lines and its Bait Box from baits_lures_rigs, so each
 * box is one pool rather than a guess at which store to pick first.
 */
const GEAR_POOL_GROUPS = {
    rods_reels_lines: ["rods", "reels", "lines"],
    baits_lures_rigs: ["baits", "lures", "rigs"]
};

/**
 * The names a tackle box slot's "pool" field can use to restrict what it
 * rolls from - "any_gear" for everything, one gear store name to roll
 * only that kind (a "Line Spool Box" that only ever holds lines, say), or
 * one of the GEAR_POOL_GROUPS above.
 * Shared between the validator (which checks a box's pool names are real)
 * and crates.js (which does the actual filtering). (Design spec 14, item 9.)
 */
const GEAR_POOL_NAMES = ["any_gear", "rods", "reels", "lines", "baits", "lures", "rigs"]
    .concat(Object.keys(GEAR_POOL_GROUPS));
