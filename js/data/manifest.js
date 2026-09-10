// ---------------------------------------------------------------------------
// manifest.js
// The list of every content file the game loads at startup.
//
// TO ADD A NEW CONTENT FILE: add one line to CONTENT_FILES below and create
// the .json file in the data folder. Nothing else in the code needs to change.
//
// - fileName    : the file inside the /data folder
// - shape       : "list" means the file holds [ ... ], "object" means { ... }
// - schemaName  : which set of validation rules to check it against (see schemas.js)
// - storeAs     : the name this content gets inside the content store
// - mergeInto   : optional. Several files can pour into one shared pool.
//                 fish, junk and special all merge into "catchables" because
//                 the catch engine treats them identically (design spec 4.1).
// ---------------------------------------------------------------------------

const CONTENT_FILES = [
    // Configuration and tuning. These load first because everything else
    // validates against the vocabulary and rarity tiers they define.
    { fileName: "game_config.json",       shape: "object", schemaName: "gameConfig",      storeAs: "gameConfig" },
    { fileName: "difficulty_tiers.json",  shape: "object", schemaName: "difficultyTiers", storeAs: "difficultyTiers" },

    // The world.
    { fileName: "weather_profiles.json",  shape: "list",   schemaName: "weatherProfile",  storeAs: "weatherProfiles" },
    { fileName: "locations.json",         shape: "list",   schemaName: "location",        storeAs: "locations" },

    // Everything that can end up on the end of the line.
    // All three use the same schema and the same engine.
    { fileName: "fish.json",              shape: "list",   schemaName: "catchable",       storeAs: "fish",    mergeInto: "catchables" },
    { fileName: "junk.json",              shape: "list",   schemaName: "catchable",       storeAs: "junk",    mergeInto: "catchables" },
    { fileName: "special.json",           shape: "list",   schemaName: "catchable",       storeAs: "special", mergeInto: "catchables" },

    // Gear. Each type gets its own store because a setup slot only accepts
    // one type, but they also merge into "allGear" for tackle box rolls.
    { fileName: "rods.json",              shape: "list",   schemaName: "rod",             storeAs: "rods",   mergeInto: "allGear" },
    { fileName: "reels.json",             shape: "list",   schemaName: "reel",            storeAs: "reels",  mergeInto: "allGear" },
    { fileName: "lines.json",             shape: "list",   schemaName: "line",            storeAs: "lines",  mergeInto: "allGear" },
    { fileName: "baits.json",             shape: "list",   schemaName: "bait",            storeAs: "baits",  mergeInto: "allGear" },
    { fileName: "lures.json",             shape: "list",   schemaName: "lure",            storeAs: "lures",  mergeInto: "allGear" },
    { fileName: "tackle.json",            shape: "list",   schemaName: "tackle",          storeAs: "tackle", mergeInto: "allGear" },

    // Loot crates.
    { fileName: "tackleboxes.json",       shape: "list",   schemaName: "tacklebox",       storeAs: "tackleboxes" },
    { fileName: "upgrades.json",          shape: "list",   schemaName: "upgrade",         storeAs: "upgrades" },
    { fileName: "boats.json",             shape: "list",   schemaName: "boat",            storeAs: "boats" },

    // What the game sounds like. See js/ui/sound-engine.js.
    { fileName: "sounds.json",            shape: "list",   schemaName: "sound",           storeAs: "sounds" }
];

/**
 * Which gear store belongs in which setup slot.
 * The setup screen reads this so that adding a new gear type later is a
 * one-line change rather than a rewrite.
 */
const SETUP_SLOTS = [
    { slotName: "rod",    label: "Rod",    storeName: "rods",   required: true },
    { slotName: "reel",   label: "Reel",   storeName: "reels",  required: true },
    { slotName: "line",   label: "Line",   storeName: "lines",  required: true },
    { slotName: "bait",   label: "Bait",   storeName: "baits",  required: false },
    { slotName: "lure",   label: "Lure",   storeName: "lures",  required: false },
    { slotName: "tackle", label: "Tackle", storeName: "tackle", required: false }
];

/**
 * Gear that describes itself with a category word instead of raw numbers.
 *
 * A rod written as { "power": "medium_heavy" } gets max_fish_lb and min_fish_lb
 * filled in from the rod_power_table block in game_config.json, so forty rods
 * can share one set of numbers and move together when you edit that one row.
 * A number the item states itself always wins, so one odd rod can still break
 * the pattern.
 *
 * TO ADD A NEW CATEGORY: add one line here, a matching table and vocabulary
 * list in game_config.json, and one field rule in schemas.js. The filling-in
 * itself is done once by applyCategoryTables (js/data/validator.js) and nothing
 * in the engine ever learns that a table existed.
 *
 * - storeName    : which gear store this applies to, matching storeAs above
 * - field        : the field on the item that holds the category word
 * - configTable  : the block in game_config.json holding one row per word
 * - vocabulary   : the list in game_config's vocabulary holding the same words
 *
 * (Roadmap 3, phases 35 and 37.)
 */
const CATEGORY_TABLES = [
    { storeName: "rods",  field: "power",    configTable: "rod_power_table",     vocabulary: "rod_powers" },
    { storeName: "rods",  field: "action",   configTable: "rod_action_table",    vocabulary: "rod_actions" },
    { storeName: "rods",  field: "length",   configTable: "rod_length_table",    vocabulary: "rod_lengths" },
    { storeName: "reels", field: "family",   configTable: "reel_family_table",   vocabulary: "reel_families" },
    { storeName: "lines", field: "material", configTable: "line_material_table", vocabulary: "line_materials" }
];

/**
 * The folder the JSON files live in, relative to index.html.
 */
const DATA_FOLDER = "data/";
