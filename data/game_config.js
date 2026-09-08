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
  "starting_location": "sawmill_creek",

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

  "_comment_emergency_gear": "The free rod, reel and line offered in the Shop the moment the player owns none of one of them at all - selling every rod you own, say. These should be worse than the starter gear, so claiming one is a rescue rather than a reason to sell everything. Marked excluded_from_boxes in their own files so they never turn up as loot. See design spec section 14, question 8.",
  "emergency_gear": {
    "rod": "loaner_rod",
    "reel": "loaner_reel",
    "line": "loaner_line"
  },

  "_comment_shop": "The shop. See design spec section 14 - these are the open questions, answered.",
  "shop": {
    "_comment_gear_sell": "Question 1: gear IS sellable, at a fraction of its value. That is what stops a full inventory becoming a dead end. Set to 0 to make gear unsellable.",
    "gear_sells_for_fraction": 0.4,

    "_comment_bait": "Question 2: bait IS purchasable directly, so running out is never a dead end. This multiplies the bait's value to get its shelf price.",
    "bait_price_multiplier": 1.0,

    "_comment_specials": "Question 5: special items grant GEAR rather than money, because opening something is a better moment than being handed cash. A special with no grants block just sells for its base_value like anything else."
  },

  "_comment_display_caps": "Four separate trophy walls, one per location tier, base capacity before any upgrade. See vocabulary.inventory_stores and data/upgrades.js. (Roadmap 2, phase 31.)",
  "inventory_caps": {
    "gear": 20,
    "bait": 8,
    "livewell": 10,
    "display_creek": 1,
    "display_river": 2,
    "display_lake": 5,
    "display_ocean": 10
  },

  "_comment_world_defaults": "Where a brand new game starts. After that the world runs itself - see the world block below.",
  "world_defaults": {
    "time": "day",
    "weather": "clear",
    "season": "summer",
    "depth": "mid"
  },

  "_comment_world": "The clock, the calendar, and how the sky is divided up.",
  "world": {
    "_comment_minutes_per_cast": "Every cast pushes the clock forward by a random amount in this range. Keeping it irregular stops the day feeling countable. At 12-25 minutes a full day is roughly 80 casts.",
    "minutes_per_cast": { "min": 12, "max": 25 },

    "days_per_season": 15,

    "_comment_time_bands": "Which hours count as which band. Night wraps past midnight, which is why its from_hour is bigger than its to_hour. The names here must match the time_bands list in the vocabulary at the bottom of this file.",
    "time_bands": [
      { "name": "dawn",  "from_hour": 5,  "to_hour": 8 },
      { "name": "day",   "from_hour": 8,  "to_hour": 17 },
      { "name": "dusk",  "from_hour": 17, "to_hour": 20 },
      { "name": "night", "from_hour": 20, "to_hour": 5 }
    ]
  },

  "economy": {
    "_comment": "final_price = base_value x size_multiplier x decay_multiplier x bonus_multiplier",
    "size_multiplier_at_min_size": 0.7,
    "size_multiplier_at_max_size": 2.5,
    "decay_step_per_sale": 0.05,
    "decay_floor": 0.25,

    "_comment_recovery": "The market forgets. Every species wins back one 'sold' step after this many in-game days without being sold, so old fish become worth selling again. Without this the player eventually runs out of profitable things to catch.",
    "decay_recovery_days": 3
  },

  "_comment_bonuses": "Rotating sale bonuses. THIS is the system that makes gear variety matter - a bonus on a fish the player cannot currently reach is the strongest possible reason to open another tackle box. (Design spec 8.2.)",
  "bonuses": {
    "roll_every_hours": { "min": 6, "max": 10 },
    "how_many_at_once": { "min": 1, "max": 3 },
    "multiplier": { "min": 1.5, "max": 3.0 },
    "duration_hours": { "min": 8, "max": 24 },

    "_comment_kinds": "What a bonus can target. Every one of these reads the content rather than a written list, so a new family or a new rarity gets picked up on its own.",
    "kinds": ["family", "rarity", "water_type", "trophy"],

    "_comment_trophy": "A trophy bonus pays out on anything caught at or above this fraction of its size range.",
    "trophy_min_fraction": 0.75,

    "_comment_urgent": "A bonus with this many hours or fewer left is highlighted, so a good deal about to expire is hard to miss.",
    "urgent_below_hours": 5
  },

  "_comment_fight": "Every number that controls how the fishing minigame FEELS. Tension and stamina are measured 0 to 1 and in stamina points per second. If fights feel too twitchy or too slow, this is the block to edit.",
  "fight": {
    "cast_bar_sweep_ms": 1400,

    "wait_minimum_ms": 2000,
    "wait_maximum_ms": 15000,

    "_comment_stage_pause": "A short settling beat before every new stage of a cast goes live - long enough to read what the stage is asking for before it starts timing you, short enough that it never feels like waiting.",
    "stage_pause_ms": 300,

    "hookset_minimum_window_ms": 150,
    "set_the_hook_taps": 3,
    "set_the_hook_window_ms": 2500,
    "perfect_hookset_stamina_multiplier": 0.7,
    "perfect_hookset_value_bonus": 1.15,

    "tension_rise_per_second": 0.9,
    "tension_fall_per_second": 0.7,
    "wrong_direction_tension_multiplier": 1.8,

    "_comment_tension_speed": "A rare fish has a very narrow safe band. If the meter moved at the same speed for everyone, that band would be physically impossible to sit inside. So the meter slows down as the band narrows - but not all the way, which is what makes rare fish demand real precision instead of luck. Reference band is the width that runs at full speed; the exponent decides how much narrower bands slow down. 1 would make every tier equally easy, 0 would make the top tiers impossible.",
    "tension_speed_reference_band": 0.5,
    "tension_speed_band_exponent": 0.6,

    "_comment_stamina": "How fast the fish tires while you keep pressure on. It only recovers when the line actually goes slack, which is what makes min_tension_floor matter.",
    "stamina_drain_per_second": 3.8,

    "_comment_danger": "How long you can sit outside the safe band before losing the fish. Filling at 1.0 per second means about one second of slack line, or one second of over-pulling, and it is gone.",
    "danger_fill_per_second": 1.0,
    "danger_drain_per_second": 1.5,

    "land_seconds": 3.0
  },

  "catch": {
    "_comment_size_bands": "How a rolled size lands inside its species' own min-max range, worked out as a fraction of that span - 0 is the smallest that species gets, 1 is its known maximum. Every fish uses the same bands; only the pounds they translate to differ per species. A band is picked by weight (odds_weight), heavily favouring the first one, then the size is rolled evenly somewhere inside whichever band came up.",
    "size_bands": [
      { "id": "typical", "max_fraction": 0.45, "odds_weight": 100 },
      { "id": "solid",   "max_fraction": 0.70, "odds_weight": 42 },
      { "id": "big",     "max_fraction": 0.85, "odds_weight": 16 },
      { "id": "huge",    "max_fraction": 0.97, "odds_weight": 5 },
      { "id": "giant",   "max_fraction": 1.0,  "odds_weight": 1 }
    ],

    "_comment_escalation": "Landing in the top band (giant) earns one more roll of the dice: usually nothing, but on a success the size is pushed one band-width further out and the dice is rolled again. Each extra link is exactly as unlikely as the last, so a chain long enough to beat the species' known maximum - a world record - is possible but genuinely rare.",
    "size_escalation_chance": 0.12,

    "_comment_junk_value_share": "Junk sells for this fraction of its base_value. Junk has no size roll.",
    "junk_sells_at": 1.0,

    "_comment_perfect_setup": "How much one matching perfect_setup field (see a fish's own entry - rod, line, bait, lure, tackle, depth) multiplies that fish's odds of being hooked. Applied once per matching field, so a fish naming all six and matching every one gets this number to the sixth power. A field that is absent is not a preference; one that is present but does not match never subtracts anything - it just does not add.",
    "perfect_setup_bonus_per_field": 1.15
  },

  "_comment_durability": "Gear that wears out. Two separate mechanics: rods, reels and lines wear down gradually and are destroyed for good once their condition hits zero (no repair - that is the whole point). Lures and tackle do not wear down; instead each failed cast rolls a chance to lose the equipped one outright, except a snapped line, which always takes them both.",
  "durability": {
    "_comment_max_by_rarity": "Starting/maximum condition for a rod, reel or line, purely by its own rarity.",
    "max_by_rarity": {
      "common": 60,
      "uncommon": 90,
      "rare": 130,
      "epic": 190,
      "legendary": 260,
      "mythic": 350
    },

    "_comment_wear_per_cast": "How much condition one cast costs, per gear store. Lines wear fastest. Lures, tackle and bait are not listed here - they do not use this mechanic at all.",
    "wear_per_cast": {
      "rods": 1,
      "reels": 1,
      "lines": 3
    },

    "_comment_warning_fraction": "The condition bar turns to a warning colour at or below this fraction of maximum, so a break is never a total surprise.",
    "warning_fraction": 0.2,

    "_comment_lure_tackle_loss_chance": "The chance of losing the equipped lure or tackle outright after a failed cast (a missed hookset or a lost fight), rolled separately for each. Rarer gear survives a failure more often. A snapped line ignores this table entirely and always takes both.",
    "lure_tackle_loss_chance_by_rarity": {
      "common": 0.35,
      "uncommon": 0.28,
      "rare": 0.20,
      "epic": 0.14,
      "legendary": 0.09,
      "mythic": 0.05
    }
  },

  "_comment_boats": "A universal, un-owned boat rental (roadmap 2, phase 27) - a boat_rental_cost paid at a location gets you into its boat_only_depths until nightfall. Phase 28 adds real boats you can buy outright, which skip this fee entirely.",
  "boats": {
    "rentable_time_bands": ["dawn", "day"]
  },

  "_comment_familiarity": "How well the player knows one species, purely from the number of times they have caught it - entry.count in the journal, nothing new to track. Ranks are a ladder read top-down: the highest rank whose count you have reached is the one that applies. size_boost_at_max_rank and sell_bonus_at_max_rank both scale linearly with rank progress, reaching their full amount only at the last rank (Mastery) - a smooth curve, not a single unlock. See computeFamiliarityRank/computeSizeRollModifiers in journal.js and computeSpeciesBonus in economy.js. (Roadmap 2, phase 30.)",
  "familiarity": {
    "ranks": [
      { "name": "Rookie",  "count": 0 },
      { "name": "Angler",  "count": 10 },
      { "name": "Regular", "count": 25 },
      { "name": "Sharp",   "count": 50 },
      { "name": "Veteran", "count": 75 },
      { "name": "Expert",  "count": 125 },
      { "name": "Elite",   "count": 200 },
      { "name": "Mastery", "count": 250 }
    ],
    "size_boost_at_max_rank": 0.25,
    "sell_bonus_at_max_rank": 0.25
  },

  "_comment_mounted_trophy": "A fish kept on a trophy wall pays a permanent bonus on its whole species - see computeMountedTrophyBonus in js/game/inventory.js. Scaled by the BEST currently-mounted specimen's own size band (catch.size_bands' ids), never summed across several mounts of the same species. An ordinary (typical-band) mount pays nothing; rarer bands pay progressively more. A mounted world record ignores the band table entirely and pays these two flat numbers instead - it does not stack with the band bonus.",
  "mounted_trophy": {
    "sell_bonus_by_band": { "typical": 0, "solid": 0.02, "big": 0.04, "huge": 0.07, "giant": 0.10 },
    "size_bonus_by_band": { "typical": 0, "solid": 0.005, "big": 0.01, "huge": 0.015, "giant": 0.02 },
    "world_record_sell_bonus": 0.15,
    "world_record_size_bonus": 0.02
  },

  "_comment_venue_mastery": "A venue is mastered once every fish species it offers has been caught at least once - see isVenueMastered in js/game/journal.js, computed straight from the journal, nothing new to save. A mastered venue does two things: every size roll made there leans toward a bigger fish by this flat fraction (folded into computeSizeRollModifiers alongside familiarity and mounted trophy - the three simply add together), and gear stops wearing down there at all (js/game/cast.js's beginCast skips calling tickWearForCast entirely at a mastered venue). Unlike familiarity or a mounted trophy this carries no sell-price term of its own - its economic effect flows through the existing size-multiplier ceiling instead of adding a new one. (Roadmap 2, phase 32.)",
  "venue_mastery": {
    "size_boost": 0.35
  },

  "_comment_vocabulary": "The allowed words for each condition field. If you want a new season or a new depth band, add it here first, then the validator will stop complaining about it in your fish files.",
  "vocabulary": {
    "types": ["fish", "junk", "special"],
    "rarities": ["common", "uncommon", "rare", "epic", "legendary", "mythic"],
    "depths": ["shallow", "mid", "deep"],
    "time_bands": ["dawn", "day", "dusk", "night"],
    "weather_states": ["clear", "cloudy", "rain", "storm", "fog"],
    "seasons": ["spring", "summer", "fall", "winter"],
    "water_types": ["freshwater", "saltwater", "brackish"],
    "location_tiers": ["creek", "river", "lake", "ocean"],
    "fight_styles": ["none", "tension", "full"],
    "inventory_stores": ["gear", "bait", "livewell", "display_creek", "display_river", "display_lake", "display_ocean"],
    "sound_categories": ["effects", "music"],
    "sound_kinds": ["file", "synth"]
  }
});
