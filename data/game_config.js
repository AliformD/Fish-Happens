// ---------------------------------------------------------------------------
// game_config.js
// Global tuning numbers for the whole game.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("game_config.js", {
  "_comment": "Global tuning numbers. The code reads these instead of hardcoding values, so you can retune the game by editing this one file. Any line starting with an underscore is a note to yourself and is ignored by the game.",

  "starting_money": 300,
  "starting_location": "lake_pier",

  "_comment_starter_setup": "The rod setup the player begins with. These are IDs from rods.json, reels.json, lines.json, baits.json. Use null for an empty slot.",
  "starter_setup": {
    "rod": "fiberglass_starter_rod",
    "reel": "plastic_spincast_reel",
    "line": "mono_8",
    "bait": "garden_worm",
    "lure": null,
    "tackle": null
  },

  "_comment_starter_gear": "Extra gear the player owns at the start, on top of the starter setup above.",
  "starter_gear": ["medium_spinning_rod", "mono_12", "inline_spinner"],
  "starter_bait": ["dough_ball"],

  "_comment_free_bait": "Bait that can never run out, so the player can never get stuck with no way to fish. See design spec section 14, question 3.",
  "free_bait": "garden_worm",

  "inventory_caps": {
    "gear": 20,
    "bait": 8,
    "livewell": 10,
    "display": 6
  },

  "_comment_world_defaults": "PHASE 1 ONLY. Time, weather and seasons are not simulated yet (that is Phase 3). Until then the world sits at these fixed values, and the Conditions panel on the Fish screen lets you change them by hand for testing.",
  "world_defaults": {
    "time": "day",
    "weather": "clear",
    "season": "summer",
    "depth": "mid"
  },

  "economy": {
    "_comment": "final_price = base_value x size_multiplier x decay_multiplier x bonus_multiplier",
    "size_multiplier_at_min_size": 0.7,
    "size_multiplier_at_max_size": 2.5,
    "decay_step_per_sale": 0.05,
    "decay_floor": 0.25,
    "decay_recovery_days": 3
  },

  "catch": {
    "_comment_size_low_skew": "How strongly a rolled size leans toward the small end. 1 = perfectly even. Higher = more small fish. 2.2 means most catches are noticeably under average.",
    "size_low_skew": 2.2,
    "_comment_trophy": "A trophy roll ignores the skew and rolls in the top slice of the size range instead.",
    "trophy_chance": 0.03,
    "trophy_min_fraction": 0.9,
    "_comment_junk_value_share": "Junk sells for this fraction of its base_value. Junk has no size roll.",
    "junk_sells_at": 1.0
  },

  "_comment_vocabulary": "The allowed words for each condition field. If you want a new season or a new depth band, add it here first, then the validator will stop complaining about it in your fish files.",
  "vocabulary": {
    "types": ["fish", "junk", "special"],
    "rarities": ["common", "uncommon", "rare", "epic", "legendary", "mythic"],
    "depths": ["shallow", "mid", "deep"],
    "time_bands": ["dawn", "day", "dusk", "night"],
    "weather_states": ["clear", "cloudy", "rain", "storm", "fog"],
    "seasons": ["spring", "summer", "fall", "winter"],
    "water_types": ["freshwater", "saltwater", "brackish"]
  }
});
