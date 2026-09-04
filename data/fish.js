// ---------------------------------------------------------------------------
// fish.js
// Every fish in the game.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("fish.js", [
  {
    "id": "stray_minnow",
    "name": "Stray Minnow",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 150,
    "base_value": 2,
    "size_lb": { "min": 0.05, "max": 0.4 },
    "description": "Barely a mouthful. It bit anyway.",
    "requires": {}
  },
  {
    "id": "bluegill",
    "name": "Bluegill",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 120,
    "base_value": 4,
    "size_lb": { "min": 0.15, "max": 1.6 },
    "description": "Blue-cheeked and fearless. Will attack a hook twice its size.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "insect", "dough"]
    }
  },
  {
    "id": "pumpkinseed",
    "name": "Pumpkinseed",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 95,
    "base_value": 5,
    "size_lb": { "min": 0.15, "max": 1.2 },
    "description": "Orange-bellied and painted like a stained glass window.",
    "requires": {
      "locations": ["lake_pier"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "insect"]
    }
  },
  {
    "id": "warmouth",
    "name": "Warmouth",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 80,
    "base_value": 6,
    "size_lb": { "min": 0.2, "max": 1.5 },
    "description": "A panfish with the attitude of something much larger.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "insect", "minnow"]
    }
  },
  {
    "id": "yellow_perch",
    "name": "Yellow Perch",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 90,
    "base_value": 5,
    "size_lb": { "min": 0.2, "max": 2.0 },
    "description": "Banded gold. Travels in schools, so where there is one there are forty.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "insect", "minnow"]
    }
  },
  {
    "id": "redear_sunfish",
    "name": "Redear Sunfish",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 70,
    "base_value": 7,
    "size_lb": { "min": 0.3, "max": 3.0 },
    "description": "The shellcracker. Grinds snails flat with plates in its throat.",
    "requires": {
      "locations": ["lake_pier"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "crustacean", "insect"]
    }
  },
  {
    "id": "golden_shiner",
    "name": "Golden Shiner",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 85,
    "base_value": 3,
    "size_lb": { "min": 0.1, "max": 0.8 },
    "description": "A flash of brass in the shallows. Worth more as bait than as dinner.",
    "requires": {
      "depth": ["shallow", "mid"],
      "bait_tags": ["worm", "dough", "insect"]
    }
  },
  {
    "id": "largemouth_bass",
    "name": "Largemouth Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "common",
    "weight": 100,
    "base_value": 12,
    "size_lb": { "min": 1.0, "max": 8.0 },
    "description": "A broad-mouthed ambush predator common to warm freshwater.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "time": ["dawn", "day", "dusk"],
      "weather": ["clear", "cloudy", "rain"],
      "seasons": ["spring", "summer", "fall"],
      "bait_tags": ["worm", "minnow", "spinner", "crankbait"],
      "min_line_lb": 8
    }
  },
  {
    "id": "black_crappie",
    "name": "Black Crappie",
    "type": "fish",
    "family": "panfish",
    "rarity": "uncommon",
    "weight": 45,
    "base_value": 14,
    "size_lb": { "min": 0.4, "max": 3.5 },
    "description": "Papermouth. Hooks tear free if you pull too hard.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["mid"],
      "time": ["dawn", "dusk"],
      "bait_tags": ["minnow", "worm", "spinner"]
    }
  },
  {
    "id": "chain_pickerel",
    "name": "Chain Pickerel",
    "type": "fish",
    "family": "pike",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 22,
    "size_lb": { "min": 1.0, "max": 7.0 },
    "description": "A green dagger with a chain-link pattern. All teeth, no patience.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["minnow", "worm", "spinner", "spoon"],
      "min_line_lb": 10
    }
  },
  {
    "id": "common_carp",
    "name": "Common Carp",
    "type": "fish",
    "family": "carp",
    "rarity": "common",
    "weight": 65,
    "base_value": 16,
    "size_lb": { "min": 2.0, "max": 30.0 },
    "description": "Heavy, sullen, and stronger than it has any right to be.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "bait_tags": ["dough", "corn", "bread"],
      "min_line_lb": 10
    }
  },
  {
    "id": "channel_catfish",
    "name": "Channel Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 70,
    "base_value": 15,
    "size_lb": { "min": 2.0, "max": 25.0 },
    "description": "Whiskered and patient. Feeds by smell, which is why it finds the worst bait you own.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["mid", "deep"],
      "time": ["dusk", "night"],
      "bait_tags": ["worm", "stinkbait", "cutbait"],
      "min_line_lb": 10
    }
  },
  {
    "id": "brown_bullhead",
    "name": "Brown Bullhead",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 60,
    "base_value": 6,
    "size_lb": { "min": 0.4, "max": 3.5 },
    "description": "A small catfish that bites at night and stabs you with a fin while you unhook it.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "time": ["dusk", "night"],
      "bait_tags": ["worm", "stinkbait", "cutbait", "dough"]
    }
  },
  {
    "id": "bowfin",
    "name": "Bowfin",
    "type": "fish",
    "family": "primitive",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 28,
    "size_lb": { "min": 2.0, "max": 18.0 },
    "description": "A living fossil that breathes air and holds a grudge.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["mid", "deep"],
      "bait_tags": ["cutbait", "minnow", "worm"],
      "min_line_lb": 12
    }
  },
  {
    "id": "smallmouth_bass",
    "name": "Smallmouth Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "uncommon",
    "weight": 40,
    "base_value": 24,
    "size_lb": { "min": 1.0, "max": 6.0 },
    "description": "Bronze and furious. Pound for pound it out-fights everything in the river.",
    "requires": {
      "locations": ["river_bend"],
      "depth": ["mid", "deep"],
      "weather": ["clear", "cloudy"],
      "bait_tags": ["minnow", "crankbait", "spinner", "crustacean"],
      "min_line_lb": 10
    }
  },
  {
    "id": "northern_pike",
    "name": "Northern Pike",
    "type": "fish",
    "family": "pike",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 40,
    "size_lb": { "min": 3.0, "max": 22.0 },
    "description": "The water wolf. Follows the lure to the rod tip, then decides.",
    "requires": {
      "locations": ["river_bend", "lake_pier"],
      "depth": ["mid", "deep"],
      "seasons": ["spring", "fall", "winter"],
      "bait_tags": ["minnow", "spoon", "crankbait"],
      "min_line_lb": 14
    }
  },
  {
    "id": "walleye",
    "name": "Walleye",
    "type": "fish",
    "family": "walleye",
    "rarity": "rare",
    "weight": 14,
    "base_value": 55,
    "size_lb": { "min": 1.5, "max": 12.0 },
    "description": "Glassy-eyed and light-shy. Feeds in the dark, which is the whole trick.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["mid", "deep"],
      "time": ["dusk", "night"],
      "bait_tags": ["minnow", "spinner", "glow", "crankbait"],
      "min_line_lb": 12
    }
  },
  {
    "id": "longnose_gar",
    "name": "Longnose Gar",
    "type": "fish",
    "family": "gar",
    "rarity": "rare",
    "weight": 11,
    "base_value": 65,
    "size_lb": { "min": 3.0, "max": 28.0 },
    "description": "An armoured tube with a beak full of needles. Hooks do not set easily in bone.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["shallow", "mid"],
      "seasons": ["spring", "summer"],
      "bait_tags": ["minnow", "cutbait"],
      "min_line_lb": 20
    }
  },
  {
    "id": "muskellunge",
    "name": "Muskellunge",
    "type": "fish",
    "family": "pike",
    "rarity": "rare",
    "weight": 7,
    "base_value": 110,
    "size_lb": { "min": 8.0, "max": 45.0 },
    "description": "The fish of ten thousand casts. It has been following you for a while.",
    "requires": {
      "locations": ["river_bend"],
      "depth": ["deep"],
      "weather": ["cloudy", "rain", "storm"],
      "bait_tags": ["spoon", "crankbait", "minnow"],
      "min_line_lb": 20
    }
  },
  {
    "id": "golden_koi",
    "name": "Golden Koi",
    "type": "fish",
    "family": "carp",
    "rarity": "epic",
    "weight": 3,
    "base_value": 240,
    "size_lb": { "min": 3.0, "max": 18.0 },
    "description": "Somebody's pond overflowed years ago. It has been eating well ever since.",
    "requires": {
      "locations": ["lake_pier"],
      "depth": ["shallow", "mid"],
      "time": ["day"],
      "weather": ["clear"],
      "bait_tags": ["dough", "corn", "bread"],
      "min_line_lb": 12
    }
  },
  {
    "id": "albino_channel_cat",
    "name": "Albino Channel Cat",
    "type": "fish",
    "family": "catfish",
    "rarity": "epic",
    "weight": 2.5,
    "base_value": 280,
    "size_lb": { "min": 10.0, "max": 45.0 },
    "description": "A pale shape that comes up out of the channel like a submarine surfacing.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["deep"],
      "time": ["night"],
      "bait_tags": ["stinkbait", "cutbait"],
      "min_line_lb": 25
    }
  },
  {
    "id": "moonlit_gar",
    "name": "Moonlit Gar",
    "type": "fish",
    "family": "gar",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 750,
    "size_lb": { "min": 6.0, "max": 35.0 },
    "fight_override": { "erratic": 6 },
    "description": "It only surfaces on still summer nights, and it does not like being seen.",
    "requires": {
      "locations": ["lake_pier", "river_bend"],
      "depth": ["mid", "deep"],
      "time": ["night"],
      "weather": ["clear"],
      "seasons": ["summer"],
      "bait_tags": ["minnow", "cutbait", "glow"],
      "min_line_lb": 30,
      "max_line_visibility": 2
    }
  },
  {
    "id": "the_pier_ghost",
    "name": "The Pier Ghost",
    "type": "fish",
    "family": "unknown",
    "rarity": "mythic",
    "_note_weight": "At 0.08 this worked out at one sighting every seven in-game years, which is not a chase, it is a rumour. 0.4 puts it at roughly one a year for someone fishing normally, and much sooner for anyone who deliberately hunts foggy nights. Lower it if that feels too generous.",
    "weight": 0.4,
    "base_value": 3200,
    "size_lb": { "min": 1.0, "max": 60.0 },
    "description": "Nobody agrees on what it is. Everybody agrees it was there.",
    "requires": {
      "locations": ["lake_pier"],
      "time": ["night"],
      "weather": ["fog"],
      "min_line_lb": 40,
      "max_line_visibility": 2
    }
  },
  {
    "id": "black_drum",
    "name": "Black Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 55,
    "base_value": 30,
    "size_lb": { "min": 3.0, "max": 40.0 },
    "description": "You hear it before you land it. A low croak through the hull of the world.",
    "requires": {
      "locations": ["salt_jetty"],
      "bait_tags": ["crustacean", "shrimp", "cutbait"],
      "min_line_lb": 15
    }
  },
  {
    "id": "red_snapper",
    "name": "Red Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 32,
    "base_value": 60,
    "size_lb": { "min": 2.0, "max": 20.0 },
    "description": "Rose-coloured and structure-bound. Comes up fighting the whole way.",
    "requires": {
      "locations": ["salt_jetty"],
      "depth": ["deep"],
      "bait_tags": ["shrimp", "minnow", "cutbait", "crustacean"],
      "min_line_lb": 15
    }
  }
]);
