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
    "size_lb": {
      "min": 0.05,
      "max": 0.4
    },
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
    "size_lb": {
      "min": 0.15,
      "max": 1.6
    },
    "description": "Blue-cheeked and fearless. Will attack a hook twice its size.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "dough"
      ]
    },
    "perfect_setup": {
      "bait": "garden_worm",
      "depth": "shallow"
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
    "size_lb": {
      "min": 0.15,
      "max": 1.2
    },
    "description": "Orange-bellied and painted like a stained glass window.",
    "requires": {
      "locations": [
        "lake_pier"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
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
    "size_lb": {
      "min": 0.2,
      "max": 1.5
    },
    "description": "A panfish with the attitude of something much larger.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "minnow"
      ]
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
    "size_lb": {
      "min": 0.2,
      "max": 2.0
    },
    "description": "Banded gold. Travels in schools, so where there is one there are forty.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "minnow"
      ]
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
    "size_lb": {
      "min": 0.3,
      "max": 3.0
    },
    "description": "The shellcracker. Grinds snails flat with plates in its throat.",
    "requires": {
      "locations": [
        "lake_pier"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "insect"
      ]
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
    "size_lb": {
      "min": 0.1,
      "max": 0.8
    },
    "description": "A flash of brass in the shallows. Worth more as bait than as dinner.",
    "requires": {
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "dough",
        "insect"
      ]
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
    "size_lb": {
      "min": 1.0,
      "max": 8.0
    },
    "description": "A broad-mouthed ambush predator common to warm freshwater.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "dawn",
        "day",
        "dusk"
      ],
      "weather": [
        "clear",
        "cloudy",
        "rain"
      ],
      "seasons": [
        "spring",
        "summer",
        "fall"
      ],
      "bait_tags": [
        "worm",
        "minnow",
        "spinner",
        "crankbait"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "rod": "medium_spinning_rod",
      "lure": "inline_spinner",
      "depth": "mid"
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
    "size_lb": {
      "min": 0.4,
      "max": 3.5
    },
    "description": "Papermouth. Hooks tear free if you pull too hard.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid"
      ],
      "time": [
        "dawn",
        "dusk"
      ],
      "bait_tags": [
        "minnow",
        "worm",
        "spinner"
      ]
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
    "size_lb": {
      "min": 1.0,
      "max": 7.0
    },
    "description": "A green dagger with a chain-link pattern. All teeth, no patience.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "worm",
        "spinner",
        "spoon"
      ],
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
    "size_lb": {
      "min": 2.0,
      "max": 30.0
    },
    "description": "Heavy, sullen, and stronger than it has any right to be.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "corn",
        "bread"
      ],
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
    "size_lb": {
      "min": 2.0,
      "max": 25.0
    },
    "description": "Whiskered and patient. Feeds by smell, which is why it finds the worst bait you own.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "worm",
        "stinkbait",
        "cutbait"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "stink_bait",
      "depth": "deep"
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
    "size_lb": {
      "min": 0.4,
      "max": 3.5
    },
    "description": "A small catfish that bites at night and stabs you with a fin while you unhook it.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "worm",
        "stinkbait",
        "cutbait",
        "dough"
      ]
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
    "size_lb": {
      "min": 2.0,
      "max": 18.0
    },
    "description": "A living fossil that breathes air and holds a grudge.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "worm"
      ],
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
    "size_lb": {
      "min": 1.0,
      "max": 6.0
    },
    "description": "Bronze and furious. Pound for pound it out-fights everything in the river.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "weather": [
        "clear",
        "cloudy"
      ],
      "bait_tags": [
        "minnow",
        "crankbait",
        "spinner",
        "crustacean"
      ],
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
    "size_lb": {
      "min": 3.0,
      "max": 22.0
    },
    "description": "The water wolf. Follows the lure to the rod tip, then decides.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_pier"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "seasons": [
        "spring",
        "fall",
        "winter"
      ],
      "bait_tags": [
        "minnow",
        "spoon",
        "crankbait"
      ],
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
    "size_lb": {
      "min": 1.5,
      "max": 12.0
    },
    "description": "Glassy-eyed and light-shy. Feeds in the dark, which is the whole trick.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "minnow",
        "spinner",
        "glow",
        "crankbait"
      ],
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
    "size_lb": {
      "min": 3.0,
      "max": 28.0
    },
    "description": "An armoured tube with a beak full of needles. Hooks do not set easily in bone.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "seasons": [
        "spring",
        "summer"
      ],
      "bait_tags": [
        "minnow",
        "cutbait"
      ],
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
    "size_lb": {
      "min": 8.0,
      "max": 45.0
    },
    "description": "The fish of ten thousand casts. It has been following you for a while.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "deep"
      ],
      "weather": [
        "cloudy",
        "rain",
        "storm"
      ],
      "bait_tags": [
        "spoon",
        "crankbait",
        "minnow"
      ],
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
    "size_lb": {
      "min": 3.0,
      "max": 18.0
    },
    "description": "Somebody's pond overflowed years ago. It has been eating well ever since.",
    "requires": {
      "locations": [
        "lake_pier"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "day"
      ],
      "weather": [
        "clear"
      ],
      "bait_tags": [
        "dough",
        "corn",
        "bread"
      ],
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
    "size_lb": {
      "min": 10.0,
      "max": 45.0
    },
    "description": "A pale shape that comes up out of the channel like a submarine surfacing.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "stinkbait",
        "cutbait"
      ],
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
    "size_lb": {
      "min": 6.0,
      "max": 35.0
    },
    "fight_override": {
      "erratic": 6
    },
    "description": "It only surfaces on still summer nights, and it does not like being seen.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "night"
      ],
      "weather": [
        "clear"
      ],
      "seasons": [
        "summer"
      ],
      "bait_tags": [
        "minnow",
        "cutbait",
        "glow"
      ],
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
    "size_lb": {
      "min": 1.0,
      "max": 60.0
    },
    "description": "Nobody agrees on what it is. Everybody agrees it was there.",
    "requires": {
      "locations": [
        "lake_pier"
      ],
      "time": [
        "night"
      ],
      "weather": [
        "fog"
      ],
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
    "size_lb": {
      "min": 3.0,
      "max": 40.0
    },
    "description": "You hear it before you land it. A low croak through the hull of the world.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp",
        "cutbait"
      ],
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
    "size_lb": {
      "min": 2.0,
      "max": 20.0
    },
    "description": "Rose-coloured and structure-bound. Comes up fighting the whole way.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "gizzard_shad",
    "name": "Gizzard Shad",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 95,
    "base_value": 3,
    "size_lb": {
      "min": 0.2,
      "max": 2.5
    },
    "description": "Filter feeder that travels in clouds. Everything with teeth follows them around.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    }
  },
  {
    "id": "white_bass",
    "name": "White Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "common",
    "weight": 72,
    "base_value": 11,
    "size_lb": {
      "min": 0.5,
      "max": 4.0
    },
    "description": "Silver and striped. When they push bait to the surface the whole bay boils.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "spinner",
        "flash"
      ]
    }
  },
  {
    "id": "striped_bass",
    "name": "Striped Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "uncommon",
    "weight": 34,
    "base_value": 38,
    "size_lb": {
      "min": 3.0,
      "max": 30.0
    },
    "description": "Runs bait down in open water and does not stop when hooked.",
    "requires": {
      "locations": [
        "river_bend",
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "spoon",
        "flash"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "freshwater_drum",
    "name": "Freshwater Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 58,
    "base_value": 9,
    "size_lb": {
      "min": 1.0,
      "max": 15.0
    },
    "description": "Grunts at you from the bottom of the boat. Nobody is quite sure why.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "cutbait"
      ]
    }
  },
  {
    "id": "flathead_catfish",
    "name": "Flathead Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 55,
    "size_lb": {
      "min": 5.0,
      "max": 55.0
    },
    "description": "Will not touch anything dead. Wants it alive, wants it big, wants it now.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 25
    }
  },
  {
    "id": "brook_trout",
    "name": "Brook Trout",
    "type": "fish",
    "family": "trout",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 26,
    "size_lb": {
      "min": 0.3,
      "max": 4.0
    },
    "description": "Wants cold, clean water and will not forgive a heavy line.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "seasons": [
        "winter",
        "spring"
      ],
      "weather": [
        "clear",
        "cloudy"
      ],
      "bait_tags": [
        "insect",
        "worm",
        "spinner"
      ],
      "max_line_visibility": 2
    }
  },
  {
    "id": "rainbow_trout",
    "name": "Rainbow Trout",
    "type": "fish",
    "family": "trout",
    "rarity": "uncommon",
    "weight": 36,
    "base_value": 22,
    "size_lb": {
      "min": 0.5,
      "max": 8.0
    },
    "description": "A stocked fish that has forgotten it was ever stocked.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "seasons": [
        "winter",
        "spring",
        "fall"
      ],
      "bait_tags": [
        "insect",
        "worm",
        "spinner",
        "dough"
      ]
    }
  },
  {
    "id": "redfin_pickerel",
    "name": "Redfin Pickerel",
    "type": "fish",
    "family": "pike",
    "rarity": "common",
    "weight": 54,
    "base_value": 8,
    "size_lb": {
      "min": 0.2,
      "max": 1.6
    },
    "description": "A chain pickerel that never grew up, and just as bad tempered.",
    "requires": {
      "locations": [
        "lake_pier",
        "river_bend"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "worm",
        "spinner"
      ]
    }
  },
  {
    "id": "deep_channel_blue",
    "name": "Blue Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "rare",
    "weight": 10,
    "base_value": 95,
    "size_lb": {
      "min": 8.0,
      "max": 70.0
    },
    "description": "Holds in the old river channel where the current has cut deepest.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "deep"
      ],
      "min_line_lb": 30
    }
  },
  {
    "id": "lake_sturgeon",
    "name": "Lake Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "epic",
    "weight": 2.2,
    "base_value": 420,
    "size_lb": {
      "min": 15.0,
      "max": 90.0
    },
    "description": "Armour plated and older than the pier. Bottom feeding since before the dinosaurs.",
    "requires": {
      "locations": [
        "river_bend"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 40
    }
  },
  {
    "id": "american_eel",
    "name": "American Eel",
    "type": "fish",
    "family": "eel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 80,
    "size_lb": {
      "min": 1.0,
      "max": 9.0
    },
    "description": "Ties itself and your line into the same knot. Born in the sea, dies in the sea.",
    "requires": {
      "locations": [
        "river_bend",
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "worm",
        "cutbait"
      ]
    }
  },
  {
    "id": "pinfish",
    "name": "Pinfish",
    "type": "fish",
    "family": "porgy",
    "rarity": "common",
    "weight": 115,
    "base_value": 3,
    "size_lb": {
      "min": 0.1,
      "max": 0.8
    },
    "description": "Steals bait faster than you can put it on. Better used as bait itself.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ]
    }
  },
  {
    "id": "atlantic_croaker",
    "name": "Atlantic Croaker",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 88,
    "base_value": 7,
    "size_lb": {
      "min": 0.3,
      "max": 3.0
    },
    "description": "Croaks in the bucket all the way home.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "bait_tags": [
        "shrimp",
        "worm",
        "cutbait"
      ]
    }
  },
  {
    "id": "gray_snapper",
    "name": "Gray Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "common",
    "weight": 64,
    "base_value": 18,
    "size_lb": {
      "min": 0.5,
      "max": 8.0
    },
    "description": "Also called the mangrove snapper. Clever enough to be annoying about it.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "crustacean"
      ],
      "min_line_lb": 12
    }
  },
  {
    "id": "black_sea_bass",
    "name": "Black Sea Bass",
    "type": "fish",
    "family": "seabass",
    "rarity": "common",
    "weight": 60,
    "base_value": 20,
    "size_lb": {
      "min": 0.5,
      "max": 7.0
    },
    "description": "Structure loving and endlessly curious about anything shiny.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "cutbait",
        "jig",
        "crustacean"
      ]
    }
  },
  {
    "id": "southern_flounder",
    "name": "Southern Flounder",
    "type": "fish",
    "family": "flatfish",
    "rarity": "common",
    "weight": 52,
    "base_value": 24,
    "size_lb": {
      "min": 0.8,
      "max": 14.0
    },
    "description": "Lies flat in the sand with both eyes on the same side, waiting.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "shrimp",
        "jig"
      ]
    }
  },
  {
    "id": "sheepshead",
    "name": "Sheepshead",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 34,
    "size_lb": {
      "min": 1.0,
      "max": 15.0
    },
    "description": "Has human teeth. Uses them on barnacles, and on your hook before you notice.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "spanish_mackerel",
    "name": "Spanish Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "uncommon",
    "weight": 33,
    "base_value": 30,
    "size_lb": {
      "min": 1.0,
      "max": 9.0
    },
    "description": "Comes through in a fast silver wave and is gone again in a minute.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 12
    }
  },
  {
    "id": "bluefish",
    "name": "Bluefish",
    "type": "fish",
    "family": "bluefish",
    "rarity": "uncommon",
    "weight": 31,
    "base_value": 26,
    "size_lb": {
      "min": 1.0,
      "max": 16.0
    },
    "description": "Bites through line, leader and occasionally the fish it was already eating.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "bait_tags": [
        "cutbait",
        "flash",
        "spoon",
        "saltwater"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "red_drum",
    "name": "Red Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "rare",
    "weight": 13,
    "base_value": 85,
    "size_lb": {
      "min": 3.0,
      "max": 45.0
    },
    "description": "Copper flanked with a black spot on the tail, so the sharks bite the wrong end.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "dawn",
        "dusk",
        "night"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp",
        "cutbait",
        "saltwater"
      ],
      "min_line_lb": 20
    }
  },
  {
    "id": "king_mackerel",
    "name": "King Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "rare",
    "weight": 8,
    "base_value": 140,
    "size_lb": {
      "min": 8.0,
      "max": 60.0
    },
    "description": "Takes a bait at forty miles an hour and empties half your spool doing it.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 25
    }
  },
  {
    "id": "cobia",
    "name": "Cobia",
    "type": "fish",
    "family": "cobia",
    "rarity": "rare",
    "weight": 6,
    "base_value": 175,
    "size_lb": {
      "min": 10.0,
      "max": 80.0
    },
    "description": "Follows rays and turtles around, and will happily follow your boat instead.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "weather": [
        "clear",
        "cloudy"
      ],
      "bait_tags": [
        "crustacean",
        "cutbait",
        "jig"
      ],
      "min_line_lb": 30
    }
  },
  {
    "id": "permit",
    "name": "Permit",
    "type": "fish",
    "family": "jack",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 480,
    "size_lb": {
      "min": 5.0,
      "max": 40.0
    },
    "description": "The most refusals of anything that swims. It has seen your leader and it is not impressed.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "weather": [
        "clear"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp"
      ],
      "min_line_lb": 20,
      "max_line_visibility": 2
    }
  },
  {
    "id": "amberjack",
    "name": "Greater Amberjack",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 29,
    "base_value": 75,
    "size_lb": {
      "min": 10.0,
      "max": 70.0
    },
    "description": "Reef donkey. Dives straight back down into the wreck the second it feels the hook.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "cutbait",
        "flash"
      ],
      "min_line_lb": 30
    }
  },
  {
    "id": "red_grouper",
    "name": "Red Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 88,
    "size_lb": {
      "min": 4.0,
      "max": 40.0
    },
    "description": "Sits in a hole and pulls straight down. Winning is a matter of the first three seconds.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig",
        "deep"
      ],
      "min_line_lb": 30
    }
  },
  {
    "id": "almaco_jack",
    "name": "Almaco Jack",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 11,
    "base_value": 150,
    "size_lb": {
      "min": 5.0,
      "max": 35.0
    },
    "description": "Comes up out of the blue in a wolf pack and takes whatever is nearest.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "bait_tags": [
        "flash",
        "jig",
        "baitfish",
        "spoon"
      ],
      "min_line_lb": 25
    }
  },
  {
    "id": "tarpon",
    "name": "Tarpon",
    "type": "fish",
    "family": "tarpon",
    "rarity": "legendary",
    "weight": 0.9,
    "base_value": 900,
    "size_lb": {
      "min": 30.0,
      "max": 170.0
    },
    "fight_override": {
      "erratic": 6,
      "direction_change_ms": 420
    },
    "description": "The silver king. Jumps clear of the water, shakes its head, and is gone before the splash lands.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "dawn",
        "dusk",
        "night"
      ],
      "seasons": [
        "spring",
        "summer"
      ],
      "bait_tags": [
        "saltwater",
        "cutbait",
        "baitfish"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "rod": "offshore_standup_rod",
      "line": "hollow_core_130",
      "depth": "deep"
    }
  },
  {
    "id": "goliath_grouper",
    "name": "Goliath Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 1100,
    "size_lb": {
      "min": 80.0,
      "max": 250.0
    },
    "fight_override": {
      "stamina": 18,
      "stamina_recovery_rate": 1.2
    },
    "description": "A fish the size of a car door. It does not run. It simply goes down, and you go with it.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 80
    }
  },
  {
    "id": "swordfish",
    "name": "Broadbill Swordfish",
    "type": "fish",
    "family": "billfish",
    "rarity": "mythic",
    "weight": 0.25,
    "base_value": 4200,
    "size_lb": {
      "min": 60.0,
      "max": 260.0
    },
    "description": "Comes up from a thousand feet in the dark to feed, and goes back down with your whole rig.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "glow",
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 80,
      "max_line_visibility": 3
    }
  }
]);
