// -------------------------------------------------------------------------
// content-bundle.js
// GENERATED FILE - DO NOT EDIT. Your changes here would be overwritten.
//
// Every file in the data folder, packed into one script so that the browser
// can read it straight off your hard drive. Edit the .json files instead,
// then run:
//
//     node tools/build-content.mjs
//
// See docs/adding-content.md.
// -------------------------------------------------------------------------

defineContent("baits.json", [
  {
    "id": "worm_bait",
    "name": "Worm",
    "excluded_from_boxes": true,
    "tier": "creek",
    "size": "small",
    "rarity": "common",
    "tags": [
      "worm"
    ],
    "bite_speed_mod": 0.75,
    "family_weight_mods": {
      "panfish": 1.1,
      "trout": 1.1,
      "bass": 1.1,
      "catfish": 0.9,
      "carp": 1
    },
    "consumable": true,
    "uses": 20,
    "value": 5,
    "description": "Panfish, trout, bass, catfish. Extremely versatile; strong scent."
  },
  {
    "id": "nightcrawler_bait",
    "name": "Nightcrawler",
    "tier": "creek",
    "size": "medium",
    "rarity": "common",
    "tags": [
      "worm"
    ],
    "bite_speed_mod": 1.05,
    "family_weight_mods": {
      "walleye": 1.8,
      "bass": 1.8,
      "catfish": 2.2,
      "sturgeon": 3
    },
    "consumable": true,
    "uses": 18,
    "value": 7,
    "description": "Walleye, bass, catfish. A big, juicy worm that stays on the hook."
  },
  {
    "id": "maggots_bait",
    "name": "Maggots",
    "tier": "creek",
    "size": "tiny",
    "rarity": "common",
    "tags": [
      "insect"
    ],
    "bite_speed_mod": 0.9,
    "family_weight_mods": {
      "panfish": 2.3,
      "trout": 2.3,
      "mbuna": 2.3,
      "cyprinid": 2
    },
    "consumable": true,
    "uses": 25,
    "value": 6,
    "description": "Panfish, trout, small fish. Tiny finesse bait."
  },
  {
    "id": "crickets_bait",
    "name": "Crickets",
    "tier": "creek",
    "end_look": "hopper",
    "size": "small",
    "rarity": "common",
    "tags": [
      "insect"
    ],
    "bite_speed_mod": 1.15,
    "family_weight_mods": {
      "panfish": 2.3,
      "trout": 2.3,
      "cichlid": 2
    },
    "consumable": true,
    "uses": 22,
    "value": 6,
    "description": "Panfish, trout, small predators. Excellent surface/shallow bait."
  },
  {
    "id": "grasshoppers_bait",
    "name": "Grasshoppers",
    "tier": "creek",
    "end_look": "hopper",
    "size": "small",
    "rarity": "common",
    "tags": [
      "insect"
    ],
    "bite_speed_mod": 1.1,
    "family_weight_mods": {
      "trout": 2.3,
      "panfish": 2.3
    },
    "consumable": true,
    "uses": 20,
    "value": 7,
    "description": "Trout, panfish, river fish. Surface/natural presentation."
  },
  {
    "id": "dough_ball_bait",
    "name": "Dough Balls",
    "tier": "river",
    "size": "small",
    "rarity": "common",
    "tags": [
      "dough",
      "bread"
    ],
    "bite_speed_mod": 1,
    "family_weight_mods": {
      "carp": 3.5,
      "baitfish": 1.9
    },
    "consumable": true,
    "uses": 20,
    "value": 8,
    "description": "Carp, shad, panfish. Soft bread dough squeezed onto the hook."
  },
  {
    "id": "sweet_corn_bait",
    "name": "Sweet Corn",
    "tier": "river",
    "size": "small",
    "rarity": "common",
    "tags": [
      "corn"
    ],
    "bite_speed_mod": 1,
    "family_weight_mods": {
      "carp": 2.8
    },
    "consumable": true,
    "uses": 25,
    "value": 6,
    "description": "Carp. A few kernels of sweet corn - carp can't leave it alone."
  },
  {
    "id": "leeches_bait",
    "name": "Leeches",
    "tier": "river",
    "end_look": "live_bait",
    "size": "small",
    "rarity": "common",
    "tags": [
      "baitfish"
    ],
    "bite_speed_mod": 1.2,
    "family_weight_mods": {
      "walleye": 2,
      "bass": 2,
      "panfish": 2
    },
    "consumable": true,
    "uses": 15,
    "value": 8,
    "description": "Walleye, bass, perch. Strong movement."
  },
  {
    "id": "minnow_bait",
    "name": "Minnow",
    "tier": "creek",
    "end_look": "live_bait",
    "size": "small",
    "rarity": "common",
    "tags": [
      "minnow"
    ],
    "bite_speed_mod": 1.2,
    "family_weight_mods": {
      "bass": 2,
      "walleye": 2,
      "panfish": 2
    },
    "consumable": true,
    "uses": 15,
    "value": 15,
    "description": "Bass, walleye, perch, predators. Universal small baitfish."
  },
  {
    "id": "shiner_bait",
    "name": "Shiner",
    "tier": "river",
    "end_look": "live_bait",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "minnow",
      "baitfish"
    ],
    "bite_speed_mod": 1.25,
    "family_weight_mods": {
      "bass": 2,
      "walleye": 2,
      "pike": 2
    },
    "consumable": true,
    "uses": 14,
    "value": 28,
    "description": "Bass, walleye, pike. Larger active baitfish."
  },
  {
    "id": "small_baitfish_bait",
    "name": "Small Baitfish",
    "tier": "river",
    "end_look": "live_bait",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "baitfish"
    ],
    "bite_speed_mod": 1.15,
    "consumable": true,
    "uses": 15,
    "value": 28,
    "description": "Freshwater predators. General predator bait.",
    "family_weight_mods": {
      "characin": 2.5,
      "cichlid": 2,
      "knifefish": 2
    }
  },
  {
    "id": "large_baitfish_bait",
    "name": "Large Baitfish",
    "tier": "lake",
    "end_look": "live_bait",
    "size": "huge",
    "rarity": "rare",
    "tags": [
      "baitfish"
    ],
    "bite_speed_mod": 1,
    "family_weight_mods": {
      "pike": 2.3,
      "catfish": 2.3,
      "wahoo": 2,
      "shark": 3
    },
    "consumable": true,
    "uses": 12,
    "value": 88,
    "description": "Pike, catfish, Amazon/Nile predators. Big predator presentation."
  },
  {
    "id": "shrimp_bait",
    "name": "Shrimp",
    "tier": "ocean",
    "size": "small",
    "rarity": "uncommon",
    "tags": [
      "shrimp",
      "saltwater"
    ],
    "bite_speed_mod": 1.25,
    "consumable": true,
    "uses": 15,
    "value": 25,
    "description": "Coastal, estuary, ocean. Highly attractive natural bait.",
    "family_weight_mods": {
      "snapper": 2.5,
      "porgy": 2.5,
      "bonefish": 3,
      "grunter": 2.5,
      "tripletail": 2.5,
      "wrasse": 2,
      "emperor": 2.5
    }
  },
  {
    "id": "squid_strip_bait",
    "name": "Squid Strip",
    "tier": "ocean",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "saltwater"
    ],
    "bite_speed_mod": 0.95,
    "consumable": true,
    "uses": 14,
    "value": 60,
    "description": "Ocean, bottom fish. Tough saltwater bait.",
    "family_weight_mods": {
      "snapper": 2.5,
      "grouper": 2.5,
      "hake": 2.5,
      "cod": 2.5,
      "dory": 2,
      "seabass": 2.5,
      "trumpeter": 2
    }
  },
  {
    "id": "mackerel_strip_bait",
    "name": "Mackerel Strip",
    "tier": "ocean",
    "size": "huge",
    "rarity": "uncommon",
    "tags": [
      "saltwater"
    ],
    "bite_speed_mod": 1,
    "consumable": true,
    "uses": 12,
    "value": 45,
    "description": "Large ocean predators. Strong scent/oily bait.",
    "family_weight_mods": {
      "shark": 3,
      "deepsea_shark": 3,
      "tuna": 2.5,
      "billfish": 2.5,
      "grouper": 2.5,
      "cobia": 2.5
    }
  },
  {
    "id": "sardine_bait",
    "name": "Sardine",
    "tier": "ocean",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "saltwater",
      "baitfish"
    ],
    "bite_speed_mod": 1.1,
    "consumable": true,
    "uses": 14,
    "value": 16,
    "description": "Ocean predators. Oily schooling baitfish.",
    "family_weight_mods": {
      "tuna": 3,
      "jack": 2.5,
      "mackerel": 2.5,
      "dolphinfish": 2.5,
      "kahawai": 2.5,
      "bluefish": 2.5
    }
  },
  {
    "id": "anchovy_bait",
    "name": "Anchovy",
    "tier": "ocean",
    "size": "small",
    "rarity": "uncommon",
    "tags": [
      "saltwater",
      "baitfish"
    ],
    "bite_speed_mod": 1.1,
    "consumable": true,
    "uses": 16,
    "value": 21,
    "description": "Ocean predators. Small oily baitfish.",
    "family_weight_mods": {
      "mackerel": 3,
      "jack": 2.5,
      "halfbeak": 2.5,
      "needlefish": 2.5,
      "seabass": 2
    }
  },
  {
    "id": "crab_bait",
    "name": "Crab",
    "tier": "ocean",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "crustacean",
      "saltwater"
    ],
    "bite_speed_mod": 0.9,
    "consumable": true,
    "uses": 12,
    "value": 55,
    "description": "Coastal/bottom fish. Tough shellfish bait.",
    "family_weight_mods": {
      "grouper": 2.5,
      "porgy": 2.5,
      "triggerfish": 3,
      "wrasse": 3,
      "tripletail": 3,
      "cobia": 2.5
    }
  },
  {
    "id": "mussel_bait",
    "name": "Mussel",
    "tier": "ocean",
    "size": "small",
    "rarity": "uncommon",
    "tags": [
      "crustacean",
      "saltwater"
    ],
    "bite_speed_mod": 0.85,
    "consumable": true,
    "uses": 14,
    "value": 36,
    "description": "Bottom feeders. Natural scent/presentation.",
    "family_weight_mods": {
      "porgy": 3,
      "wrasse": 2.5,
      "triggerfish": 2.5,
      "mullet": 2.5,
      "flatfish": 2.5
    }
  },
  {
    "id": "cut_bait",
    "name": "Cut Bait",
    "tier": "ocean",
    "size": "medium",
    "rarity": "uncommon",
    "tags": [
      "cutbait",
      "saltwater"
    ],
    "bite_speed_mod": 0.9,
    "family_weight_mods": {
      "catfish": 3.5,
      "shark": 2.5,
      "deepsea_shark": 2.5,
      "houndshark": 2.5,
      "snapper": 2,
      "characin": 2.5
    },
    "type_weight_mods": {
      "junk": 0.7
    },
    "consumable": true,
    "uses": 15,
    "value": 31,
    "description": "Catfish, large predators, ocean. Strong scent trail."
  },
  {
    "id": "dead_baitfish_bait",
    "name": "Dead Baitfish",
    "tier": "river",
    "size": "large",
    "rarity": "rare",
    "tags": [
      "cutbait",
      "baitfish"
    ],
    "bite_speed_mod": 0.8,
    "family_weight_mods": {
      "pike": 2.3,
      "catfish": 2.3,
      "sturgeon": 2.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "consumable": true,
    "uses": 12,
    "value": 75,
    "description": "Pike, catfish, large predators. Slow/scent-heavy presentation."
  },
  {
    "id": "chicken_liver_bait",
    "name": "Chicken/Liver Bait",
    "tier": "river",
    "size": "medium",
    "rarity": "rare",
    "tags": [
      "stinkbait"
    ],
    "bite_speed_mod": 0.8,
    "family_weight_mods": {
      "catfish": 3.5
    },
    "type_weight_mods": {
      "junk": 0.5,
      "fish": 1.15
    },
    "consumable": true,
    "uses": 18,
    "value": 75,
    "description": "Catfish and scavengers. Extremely strong scent."
  }
]);

defineContent("boats.json", [
  {
    "id": "inflatable_raft",
    "name": "Inflatable Raft",
    "description": "Pumps up in ten minutes, fits in the trunk, and gets you past the weed line on a calm lake.",
    "cost": 2500,
    "size": 1,
    "look": "raft",
    "launch_tiers": [
      "creek",
      "river",
      "lake",
      "ocean"
    ],
    "grows": {
      "gear": 2,
      "livewell": 3
    }
  },
  {
    "id": "jon_boat",
    "name": "Aluminum Jon Boat",
    "description": "Flat-bottomed, a little dented, and no longer at the mercy of the rental dock's hours.",
    "cost": 7500,
    "size": 2,
    "look": "jon",
    "launch_tiers": [
      "creek",
      "river",
      "lake",
      "ocean"
    ],
    "grows": {
      "gear": 5,
      "livewell": 6
    }
  },
  {
    "id": "bass_boat",
    "name": "Bass Boat",
    "description": "Glitter paint, a trolling motor up front and a livewell that bubbles. Built for big lakes.",
    "cost": 15000,
    "size": 3,
    "look": "bass",
    "launch_tiers": [
      "river",
      "lake",
      "ocean"
    ],
    "grows": {
      "gear": 8,
      "livewell": 8
    }
  },
  {
    "id": "bay_boat",
    "name": "Center Console Bay Boat",
    "description": "Room to move around, and a livewell that actually keeps up with you.",
    "cost": 25000,
    "size": 4,
    "look": "bay",
    "launch_tiers": [
      "lake",
      "ocean"
    ],
    "grows": {
      "gear": 10,
      "livewell": 10
    }
  },
  {
    "id": "sport_fisher",
    "name": "Offshore Sport Fisher",
    "description": "The kind of boat other people on the dock ask you about.",
    "cost": 60000,
    "size": 5,
    "look": "sport",
    "launch_tiers": [
      "ocean"
    ],
    "grows": {
      "gear": 20,
      "livewell": 16
    }
  },
  {
    "id": "fishing_yacht",
    "name": "Fishing Yacht",
    "description": "A flybridge, a fighting chair and a crew who don't ask questions. The only boat that goes where the monsters are.",
    "cost": 250000,
    "size": 6,
    "look": "yacht",
    "views": [
      "bow",
      "starboard",
      "stern",
      "port"
    ],
    "launch_tiers": [
      "ocean"
    ],
    "grows": {
      "gear": 30,
      "livewell": 24
    },
    "tank_look": {
      "water": [
        "#1f5f8f",
        "#103a63",
        "#061a33"
      ],
      "floor": "#d8cba3",
      "floor_dots": [
        "#e8dcb5",
        "#c4b48a",
        "#f2d36b"
      ],
      "lights": [
        "#7fd4ff",
        "#ffe08a"
      ],
      "trim": "#d4af37",
      "pieces": [
        {
          "type": "sea_fan",
          "x": 0.08,
          "colour": "#b0476a"
        },
        {
          "type": "anchor",
          "x": 0.24,
          "size": 1,
          "colour": "#3a4652"
        },
        {
          "type": "brain_coral",
          "x": 0.4,
          "colour": "#d98a5a"
        },
        {
          "type": "treasure",
          "x": 0.7,
          "size": 1,
          "colour": "#6b4524"
        },
        {
          "type": "coral",
          "x": 0.9,
          "colour": "#e06a7a"
        }
      ]
    }
  }
]);

defineContent("difficulty_tiers.json", {
  "_comment": "One row per rarity. Since 2026-10-11 (Angel) a fish does NOT simply play its own row: how hard it fights comes mostly from how big it is for its species, with rarity setting where that starts and ends - see fight_difficulty in game_config.json. Each fish gets a fight difficulty from 0 to 1, and the fields listed in fight_difficulty.blended_fields are blended between these rows by it: 0 plays exactly like the common row, 0.2 like uncommon, 0.4 rare, 0.6 epic, 0.8 legendary and 1 mythic, and anything in between is mixed from the two rows either side (rod_pull_beats is rounded to a whole beat). Everything else here is read from the fish's own rarity row as before. min_fight_steps is the fewest minigames a fish of this rarity makes you play after the hook set, whatever its size: 0 means it can come in straight after the hook set, 1 adds Rod pull, 2 adds Reel it in after that, 3 is the whole fight (Rod pull, Wear it out, Reel it in). A fish that is big for its kind can make you play more than this - see fight_difficulty.steps_at_difficulty. A fish entry can still set any of these in its own fight_override, which always wins.",
  "common": {
    "aggression": 0.15,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.2,
    "min_fight_steps": 0,
    "rod_pull_beats": 3,
    "stamina": 3,
    "tension_band_width": 0.45,
    "min_tension_floor": 0.1,
    "stamina_recovery_rate": 0.5
  },
  "uncommon": {
    "aggression": 0.25,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.3,
    "min_fight_steps": 0,
    "rod_pull_beats": 4,
    "stamina": 5,
    "tension_band_width": 0.34,
    "min_tension_floor": 0.2,
    "stamina_recovery_rate": 0.85
  },
  "rare": {
    "aggression": 0.4,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.45,
    "min_fight_steps": 1,
    "rod_pull_beats": 5,
    "stamina": 7,
    "tension_band_width": 0.24,
    "min_tension_floor": 0.3,
    "stamina_recovery_rate": 1.2
  },
  "epic": {
    "aggression": 0.55,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.55,
    "min_fight_steps": 2,
    "rod_pull_beats": 6,
    "stamina": 10,
    "tension_band_width": 0.18,
    "min_tension_floor": 0.39,
    "stamina_recovery_rate": 1.6
  },
  "legendary": {
    "aggression": 0.7,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.65,
    "min_fight_steps": 3,
    "rod_pull_beats": 7,
    "stamina": 14,
    "tension_band_width": 0.12,
    "min_tension_floor": 0.48,
    "stamina_recovery_rate": 2
  },
  "mythic": {
    "aggression": 0.8,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.75,
    "min_fight_steps": 3,
    "rod_pull_beats": 7,
    "stamina": 20,
    "tension_band_width": 0.08,
    "min_tension_floor": 0.55,
    "stamina_recovery_rate": 2.5
  }
});

defineContent("fish_amazon_river_brazil.json", [
  {
    "id": "arapaima",
    "name": "Arapaima",
    "type": "fish",
    "family": "primitive",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 40,
      "max": 360
    },
    "description": "Air-breathing, ancient, and genuinely scarce where people have fished it hard for a century - a real giant, not a myth.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "texas_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "pike",
      "colours": {
        "back": "#3e4a40",
        "side": "#7e8c80",
        "belly": "#d6d8cc",
        "fins": "#5a6458",
        "tail": "#a8322a"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#b03a2c"
        }
      ]
    }
  },
  {
    "id": "piraiba",
    "name": "Piraiba",
    "type": "fish",
    "family": "catfish",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 45,
      "max": 340
    },
    "description": "Locals reserve the name for anything over a hundred pounds. Everything smaller just gets called a catfish.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "deep"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4e52",
        "side": "#8e9496",
        "belly": "#e2e2dc",
        "fins": "#5c6064"
      }
    }
  },
  {
    "id": "red_bellied_piranha",
    "name": "Red-Bellied Piranha",
    "type": "fish",
    "family": "characin",
    "rarity": "common",
    "weight": 130,
    "base_value": 3,
    "size_lb": {
      "min": 0.3,
      "max": 8.6
    },
    "description": "Travels in numbers and eats in a hurry. The reputation is mostly earned.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "worm"
      ],
      "min_line_lb": 8
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#5c6268",
        "side": "#a6acae",
        "belly": "#c8402c",
        "fins": "#6a6e72"
      },
      "pattern": "small_spots",
      "pattern_colour": "#8a9094",
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#d04a30"
        }
      ]
    }
  },
  {
    "id": "black_piranha",
    "name": "Black Piranha",
    "type": "fish",
    "family": "characin",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 11
    },
    "description": "Bigger, more solitary, and considerably less interested in sharing a kill with the school.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "three_way_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#2e3034",
        "side": "#4e5256",
        "belly": "#6a6e70",
        "fins": "#3a3c3e"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c8281e"
        },
        {
          "type": "fin_edge",
          "colour": "#141516"
        }
      ]
    }
  },
  {
    "id": "tambaqui",
    "name": "Tambaqui",
    "type": "fish",
    "family": "characin",
    "rarity": "common",
    "weight": 65,
    "base_value": 4,
    "size_lb": {
      "min": 5,
      "max": 88
    },
    "description": "A fruit-and-nut eater with teeth built for cracking seeds, not flesh. Farmed almost as widely as it's caught.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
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
      "min_line_lb": 25
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#4a4e3c",
        "side": "#8c8a6c",
        "belly": "#2e2e28",
        "fins": "#3a3a30"
      }
    }
  },
  {
    "id": "peacock_bass",
    "name": "Peacock Bass",
    "type": "fish",
    "family": "cichlid",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 2,
      "max": 29
    },
    "description": "Not a bass at all - a cichlid with a temper and a fighting reputation to match.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "crankbait",
        "spinner"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "bass",
      "colours": {
        "back": "#4e6a36",
        "side": "#c8b84a",
        "belly": "#e8d8a0",
        "fins": "#c0602e"
      },
      "pattern": "bars",
      "pattern_colour": "#2e3424",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#1e2018",
          "edge": "#e0a030"
        }
      ]
    }
  },
  {
    "id": "freshwater_stingray",
    "name": "Freshwater Stingray",
    "type": "fish",
    "family": "stingray",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 8,
    "size_lb": {
      "min": 3,
      "max": 75
    },
    "description": "Buries itself in the sandy bottom and waits. Step carefully.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "sliding_sinker_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a5a46",
        "side": "#8a7a62",
        "belly": "#e8e2d6",
        "fins": "#5a4c3a"
      },
      "pattern": "spots",
      "pattern_colour": "#d8a848"
    }
  },
  {
    "id": "electric_eel",
    "name": "Electric Eel",
    "type": "fish",
    "family": "knifefish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 16,
    "size_lb": {
      "min": 5,
      "max": 48
    },
    "description": "Not a true eel, and not shy about proving it - up to 860 volts on demand.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "worm",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "lure": "paddle_tail_swimbait_lure",
      "rig": "football_jig_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "eel",
      "colours": {
        "back": "#3a3a32",
        "side": "#5a564a",
        "belly": "#c8803a",
        "fins": "#4a463c"
      },
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#d0883e"
        }
      ]
    }
  },
  {
    "id": "redtail_catfish",
    "name": "Redtail Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "rare",
    "weight": 9,
    "base_value": 19,
    "size_lb": {
      "min": 8,
      "max": 97
    },
    "description": "Grows a foot a year in the right water and never really stops.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "minnow"
      ],
      "min_line_lb": 35
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3e4038",
        "side": "#6e706a",
        "belly": "#e8e0c8",
        "fins": "#4a4a42",
        "tail": "#c83a26"
      },
      "pattern": "small_spots",
      "pattern_colour": "#24261f"
    }
  },
  {
    "id": "tiger_shovelnose_catfish",
    "name": "Tiger Shovelnose Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 29,
    "base_value": 5,
    "size_lb": {
      "min": 3,
      "max": 37
    },
    "description": "A flat, wide head built for ambushing anything that swims past on the bottom.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6a6a5a",
        "side": "#c8c4b0",
        "belly": "#f0eee4",
        "fins": "#9a9682"
      },
      "pattern": "bars",
      "pattern_colour": "#2a2a24"
    }
  },
  {
    "id": "pictus_catfish",
    "name": "Pictus Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 110,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.4
    },
    "description": "Whiskered and spotted, and rarely alone - they shoal even as adults.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#9aa0a4",
        "side": "#d8dcde",
        "belly": "#f2f2f0",
        "fins": "#c0c4c6"
      },
      "pattern": "spots",
      "pattern_colour": "#1e2022"
    }
  },
  {
    "id": "banjo_catfish",
    "name": "Banjo Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 0.02,
      "max": 0.3
    },
    "description": "Flattened, camouflaged, and motionless in the leaf litter until something edible wanders too close.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "maggots_bait",
      "rig": "river_float_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#5a4630",
        "side": "#7e6646",
        "belly": "#a89070",
        "fins": "#5e4a34"
      },
      "pattern": "mottle",
      "pattern_colour": "#3a2c1e"
    }
  },
  {
    "id": "corydoras_catfish",
    "name": "Corydoras Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 140,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.15
    },
    "description": "Tiny, armored, and endlessly patient about picking through the bottom for scraps.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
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
    "look": {
      "colours": {
        "back": "#7a6e58",
        "side": "#b4a888",
        "belly": "#e0d8c2",
        "fins": "#a09478"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a342a"
    }
  },
  {
    "id": "walking_catfish",
    "name": "Walking Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 75,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 2.6
    },
    "description": "Can breathe air and cross dry land between ponds. An invasive success story nobody asked for.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "stinkbait",
        "cutbait",
        "worm"
      ]
    },
    "look": {
      "shape": "eel",
      "colours": {
        "back": "#4a4a3e",
        "side": "#76705a",
        "belly": "#c8c0a8",
        "fins": "#56523e"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#9a9278"
        }
      ]
    }
  },
  {
    "id": "silver_arowana",
    "name": "Silver Arowana",
    "type": "fish",
    "family": "primitive",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 2,
      "max": 22
    },
    "description": "A surface hunter that leaps clear of the water for low-hanging insects.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 18
    },
    "perfect_setup": {
      "bait": "leeches_bait",
      "rig": "texas_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "ribbon",
      "colours": {
        "back": "#7a8478",
        "side": "#cfd4c8",
        "belly": "#ecefe8",
        "fins": "#8e9488"
      },
      "pattern": "chain",
      "pattern_colour": "#a8b0a4"
    }
  },
  {
    "id": "payara",
    "name": "Payara",
    "type": "fish",
    "family": "characin",
    "rarity": "rare",
    "weight": 8,
    "base_value": 9.5,
    "size_lb": {
      "min": 1,
      "max": 10
    },
    "description": "Two fangs long enough to pierce its own lower jaw when it closes its mouth.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "barracuda",
      "colours": {
        "back": "#6a7076",
        "side": "#c4c8cc",
        "belly": "#eef0f0",
        "fins": "#8e9294"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a2c2e"
        }
      ]
    }
  },
  {
    "id": "wolf_fish",
    "name": "Wolf Fish",
    "type": "fish",
    "family": "characin",
    "rarity": "common",
    "weight": 80,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 8.4
    },
    "description": "An ambush predator that can survive weeks buried in mud when the water dries up around it.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 10
    },
    "look": {
      "shape": "pike",
      "colours": {
        "back": "#3e3c30",
        "side": "#6a6650",
        "belly": "#a8a088",
        "fins": "#4c4a3a"
      },
      "pattern": "mottle",
      "pattern_colour": "#2a2820"
    }
  },
  {
    "id": "oscar",
    "name": "Oscar",
    "type": "fish",
    "family": "cichlid",
    "rarity": "common",
    "weight": 100,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 3.5
    },
    "description": "Recognizes its owner, rearranges its tank on purpose, and eats almost anything smaller than itself.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "crustacean"
      ]
    },
    "look": {
      "colours": {
        "back": "#3a3a30",
        "side": "#5e5a48",
        "belly": "#7a705a",
        "fins": "#3e3c32"
      },
      "pattern": "mottle",
      "pattern_colour": "#c8582a",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#1e1e18",
          "edge": "#d86a2a"
        }
      ]
    }
  },
  {
    "id": "freshwater_hatchetfish",
    "name": "Freshwater Hatchetfish",
    "type": "fish",
    "family": "characin",
    "rarity": "common",
    "weight": 120,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.08
    },
    "description": "Flies short distances above the water to escape a predator - the only fish in the river that can say that.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "insect",
        "dough"
      ]
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#8a8e7e",
        "side": "#d4d8cc",
        "belly": "#eef0e8",
        "fins": "#bcc0b2"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#3a3e38"
        }
      ]
    }
  },
  {
    "id": "silver_dollar",
    "name": "Silver Dollar",
    "type": "fish",
    "family": "characin",
    "rarity": "common",
    "weight": 115,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.6
    },
    "description": "Round, flat, and shaped like its namesake. Strips a plant bare in an afternoon.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "corn",
        "insect"
      ]
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#8e9498",
        "side": "#d2d6d8",
        "belly": "#eceeee",
        "fins": "#c0a090"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#b8402e"
        }
      ]
    }
  },
  {
    "id": "amazon_leaf_fish",
    "name": "Amazon Leaf Fish",
    "type": "fish",
    "family": "leaffish",
    "rarity": "uncommon",
    "weight": 23,
    "base_value": 5,
    "size_lb": {
      "min": 0.02,
      "max": 0.15
    },
    "description": "Drifts sideways like a dead leaf until something small swims within striking range.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "maggots_bait",
      "rig": "drift_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a5e36",
        "side": "#a8844e",
        "belly": "#c8a876",
        "fins": "#8a6c42"
      },
      "pattern": "mottle",
      "pattern_colour": "#5a4226",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#4a361e"
        }
      ]
    }
  },
  {
    "id": "black_ghost_knifefish",
    "name": "Black Ghost Knifefish",
    "type": "fish",
    "family": "knifefish",
    "rarity": "uncommon",
    "weight": 27,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 3
    },
    "description": "Navigates entirely by a weak electric field, since its eyesight barely works at all.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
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
        "insect",
        "shrimp"
      ]
    },
    "perfect_setup": {
      "bait": "grasshoppers_bait",
      "rig": "three_way_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#141414",
        "side": "#1e1e1e",
        "belly": "#2a2a2a",
        "fins": "#1a1a1a",
        "tail": "#e8e8e2"
      },
      "pattern": "bars",
      "pattern_colour": "#d8d8d0"
    }
  },
  {
    "id": "banded_knifefish",
    "name": "Banded Knifefish",
    "type": "fish",
    "family": "knifefish",
    "rarity": "common",
    "weight": 95,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 2
    },
    "description": "Swims equally well forward or backward, one long fin doing all the work.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a5e48",
        "side": "#a8987a",
        "belly": "#d4c8ae",
        "fins": "#8a7c62"
      },
      "pattern": "bars",
      "pattern_colour": "#3a3224"
    }
  },
  {
    "id": "pike_cichlid",
    "name": "Pike Cichlid",
    "type": "fish",
    "family": "cichlid",
    "rarity": "rare",
    "weight": 7,
    "base_value": 12,
    "size_lb": {
      "min": 0.5,
      "max": 6.5
    },
    "description": "An ambush predator built long and lean, made to chase down anything that hesitates.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "crankbait",
        "spinner"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "lure": "spinnerbait_lure",
      "rig": "three_way_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "pike",
      "colours": {
        "back": "#5a6450",
        "side": "#a4a888",
        "belly": "#dcd8c0",
        "fins": "#8a7e60"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#2e3028"
        },
        {
          "type": "tail_spot",
          "colour": "#1e201a",
          "edge": "#e0b04a"
        }
      ]
    }
  },
  {
    "id": "amazon_sailfin_catfish",
    "name": "Amazon Sailfin Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 90,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 1.4
    },
    "description": "An algae-eating pleco with a sail for a dorsal fin and a knack for showing up where it isn't wanted.",
    "requires": {
      "locations": [
        "amazon_river_brazil"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "corn",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3e3a30",
        "side": "#5e5848",
        "belly": "#8a8270",
        "fins": "#4a4638"
      },
      "pattern": "chain",
      "pattern_colour": "#a89878"
    }
  }
]);

defineContent("fish_caspian_sea.json", [
  {
    "id": "beluga_sturgeon",
    "name": "Beluga Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 120,
      "max": 1100
    },
    "description": "Older than most nations, and hunted for a century by people who only wanted what was inside it. A century has not been enough time to make it common again.",
    "_note_size": "The best-attested historical record (Volga estuary, 1827) runs to roughly 3,463lb - nearly 3x this game's own monster rod tier ceiling. Capped here well under that ceiling rather than transcribed, the same way Alligator Gar's real max was trimmed for a ceiling of its own; unlike every other giant shipped so far, no real number for this species actually fits without trimming.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "deep"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "steel_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5e6668",
        "side": "#a8b0b0",
        "belly": "#ecece6",
        "fins": "#6e7676"
      }
    }
  },
  {
    "id": "russian_sturgeon",
    "name": "Russian Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 134,
    "size_lb": {
      "min": 50,
      "max": 507
    },
    "description": "The source of true osetra caviar, and the reason the species has been fished nearly to nothing.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "worm",
        "crustacean"
      ],
      "min_line_lb": 75
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4c3a",
        "side": "#8e7c62",
        "belly": "#e2dac8",
        "fins": "#6a5c46"
      }
    }
  },
  {
    "id": "persian_sturgeon",
    "name": "Persian Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "epic",
    "weight": 2.2,
    "base_value": 28,
    "size_lb": {
      "min": 20,
      "max": 154
    },
    "description": "Shares nearly every river the Russian sturgeon does, and nearly every problem.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 45
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "sliding_sinker_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5c6870",
        "side": "#8e9ca4",
        "belly": "#e6e8e4",
        "fins": "#6c7880"
      }
    }
  },
  {
    "id": "starry_sturgeon",
    "name": "Starry Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "epic",
    "weight": 2.3,
    "base_value": 26,
    "size_lb": {
      "min": 20,
      "max": 176
    },
    "description": "Named for the bony, star-shaped plates running the length of its back.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "three_way_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4e4a3e",
        "side": "#7e7866",
        "belly": "#e8e4d8",
        "fins": "#5e5a4c"
      },
      "pattern": "back_spots",
      "pattern_colour": "#e4e0d0"
    }
  },
  {
    "id": "sterlet",
    "name": "Sterlet",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "rare",
    "weight": 8,
    "base_value": 10,
    "size_lb": {
      "min": 2,
      "max": 37
    },
    "description": "The smallest true sturgeon, and the only one doing well enough to still be farmed.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "crustacean"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "trolling_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5e5040",
        "side": "#9a8a72",
        "belly": "#e8d8b0",
        "fins": "#7a6a54"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#d8c8a0"
        }
      ]
    }
  },
  {
    "id": "ship_sturgeon",
    "name": "Ship Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "epic",
    "weight": 2,
    "base_value": 26,
    "size_lb": {
      "min": 25,
      "max": 264
    },
    "description": "A smooth-bellied sturgeon, and among the rarest fish in the entire sea.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 45
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "three_way_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3e4448",
        "side": "#6e7478",
        "belly": "#d8dcd8",
        "fins": "#4e5458"
      }
    }
  },
  {
    "id": "caspian_kutum",
    "name": "Caspian Kutum",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "common",
    "weight": 90,
    "base_value": 3,
    "size_lb": {
      "min": 1,
      "max": 11
    },
    "description": "The most commercially fished species on the southern coast, prized enough to have its own season.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "dough",
        "corn"
      ]
    },
    "look": {
      "colours": {
        "back": "#4a5054",
        "side": "#b8bcbc",
        "belly": "#eaeae4",
        "fins": "#7a7e80"
      }
    }
  },
  {
    "id": "caspian_roach",
    "name": "Caspian Roach",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 4.4
    },
    "description": "Small, silver, and everywhere - the default catch of the shallows.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "dough",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a6a6a",
        "side": "#c8ced0",
        "belly": "#eceeec",
        "fins": "#c45a3a"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c8382a"
        }
      ]
    }
  },
  {
    "id": "caspian_bream",
    "name": "Caspian Bream",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "common",
    "weight": 80,
    "base_value": 3,
    "size_lb": {
      "min": 2,
      "max": 25
    },
    "description": "Deep-bodied and slow, grubbing the bottom for anything it can find.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "dough",
        "corn",
        "crustacean"
      ],
      "min_line_lb": 8
    },
    "look": {
      "shape": "snapper",
      "colours": {
        "back": "#4a4c3e",
        "side": "#a8a48a",
        "belly": "#ddd8c2",
        "fins": "#5a5a4a"
      }
    }
  },
  {
    "id": "caspian_shad",
    "name": "Caspian Shad",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 110,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.55
    },
    "description": "Runs upriver to spawn and back out to the salt, the same migration it has made for a million years.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3e6a7a",
        "side": "#c8d4d6",
        "belly": "#f0f2f0",
        "fins": "#a8b4b6"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a3a40"
        }
      ]
    }
  },
  {
    "id": "caspian_anchovy",
    "name": "Caspian Anchovy",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 150,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.07
    },
    "description": "Barely worth the hook, but the whole sea runs on how many of these there are.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a8a8e",
        "side": "#ccd8d8",
        "belly": "#eef2f0",
        "fins": "#b4c0c0"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d8e2e2"
        }
      ]
    }
  },
  {
    "id": "bigeye_shad",
    "name": "Big-eye Shad",
    "type": "fish",
    "family": "baitfish",
    "rarity": "uncommon",
    "weight": 35,
    "base_value": 5,
    "size_lb": {
      "min": 0.2,
      "max": 1.03
    },
    "description": "Named for eyes built to catch what little light reaches open water.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "dough_ball_bait",
      "rig": "live_bait_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a6670",
        "side": "#c4ced0",
        "belly": "#eef0ee",
        "fins": "#a8b0b2"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#e8d070"
        }
      ]
    }
  },
  {
    "id": "caspian_sprat",
    "name": "Caspian Sprat",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 150,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.05
    },
    "description": "Travels in dense, silver schools that read as a single shifting shadow from above.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3e5a6a",
        "side": "#bcc8cc",
        "belly": "#ecf0ee",
        "fins": "#9aa6aa"
      }
    }
  },
  {
    "id": "caspian_pikeperch",
    "name": "Caspian Pike-perch",
    "type": "fish",
    "family": "percid",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 9,
    "size_lb": {
      "min": 2,
      "max": 44
    },
    "description": "A lean, toothy predator, and the closest relative the Walleye has on this side of the world.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "spinner",
        "crankbait",
        "jig"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6450",
        "side": "#a8ac90",
        "belly": "#e8e6d8",
        "fins": "#7a7e68"
      },
      "pattern": "bars",
      "pattern_colour": "#3e4636",
      "marks": [
        {
          "type": "eye",
          "colour": "#d8dcd0"
        }
      ]
    }
  },
  {
    "id": "european_perch",
    "name": "European Perch",
    "type": "fish",
    "family": "percid",
    "rarity": "common",
    "weight": 95,
    "base_value": 3,
    "size_lb": {
      "min": 0.3,
      "max": 8.3
    },
    "description": "Banded and spiny, and bold enough to strike bait twice its own body length away.",
    "requires": {
      "locations": [
        "caspian_sea"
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
    },
    "look": {
      "colours": {
        "back": "#4a5a2a",
        "side": "#a8a84a",
        "belly": "#ece4c4",
        "fins": "#7a7a3a",
        "tail": "#c8582e"
      },
      "pattern": "bars",
      "pattern_colour": "#262c18",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#d0602e"
        }
      ]
    }
  },
  {
    "id": "caspian_sea_goby",
    "name": "Caspian Sea Goby",
    "type": "fish",
    "family": "goby",
    "rarity": "common",
    "weight": 110,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.55
    },
    "description": "The largest of the sea's gobies, which is still not saying much.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a5e48",
        "side": "#9e9070",
        "belly": "#d8d0b8",
        "fins": "#7a6e56"
      },
      "pattern": "mottle",
      "pattern_colour": "#3e3628"
    }
  },
  {
    "id": "round_goby",
    "name": "Round Goby",
    "type": "fish",
    "family": "goby",
    "rarity": "common",
    "weight": 140,
    "base_value": 2,
    "size_lb": {
      "min": 0.15,
      "max": 1.1
    },
    "description": "A fused pair of fins works like a suction cup, holding it flat against the bottom in real current.",
    "requires": {
      "locations": [
        "caspian_sea",
        "lake_erie"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a5a46",
        "side": "#8e8a6c",
        "belly": "#c8c2a6",
        "fins": "#6a6852"
      },
      "pattern": "spots",
      "pattern_colour": "#2e2e24",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#1e1e18"
        }
      ]
    }
  },
  {
    "id": "monkey_goby",
    "name": "Monkey Goby",
    "type": "fish",
    "family": "goby",
    "rarity": "common",
    "weight": 120,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.22
    },
    "description": "Small, quick, and built to dart between rocks rather than fight the current.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#7a6a4c",
        "side": "#a8966e",
        "belly": "#dcd0b4",
        "fins": "#8a7a5a"
      },
      "pattern": "small_spots",
      "pattern_colour": "#4a3e2c"
    }
  },
  {
    "id": "racer_goby",
    "name": "Caspian Goby",
    "type": "fish",
    "family": "goby",
    "rarity": "common",
    "weight": 100,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.11
    },
    "description": "Named for how fast it moves for something this small.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#a89a7a",
        "side": "#c8bc9e",
        "belly": "#ece6d6",
        "fins": "#b4a888"
      },
      "pattern": "bars",
      "pattern_colour": "#6a5e48"
    }
  },
  {
    "id": "caspian_kilka",
    "name": "Caspian Black Sea Sprat",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 140,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.06
    },
    "description": "Kilka nets used to pull up more weight of these than every other Caspian species combined.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3a5a6e",
        "side": "#b8c6cc",
        "belly": "#eef0ee",
        "fins": "#9eaab0"
      }
    }
  },
  {
    "id": "caspian_silverside",
    "name": "Caspian Sea Silverside",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 145,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.03
    },
    "description": "A translucent sliver of a fish, barely visible until the light catches it right.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#b8c4be",
        "side": "#dce4e0",
        "belly": "#f2f4f2",
        "fins": "#ccd4d0"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#9eb0b8"
        }
      ]
    }
  },
  {
    "id": "caspian_shemaya",
    "name": "Caspian Shemaya",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "common",
    "weight": 85,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 1.1
    },
    "description": "A slender, silver cyprinid that schools in open water rather than hugging the bottom.",
    "_note_size": "No clean max-weight citation was found for this species specifically; the range reflects the wider Alburnus genus' typical size rather than a confirmed record for A. chalcoides.",
    "requires": {
      "locations": [
        "caspian_sea"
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
    "look": {
      "shape": "minnow",
      "colours": {
        "back": "#4e6464",
        "side": "#ccd2d2",
        "belly": "#f0f0ec",
        "fins": "#b0b8b6"
      }
    }
  },
  {
    "id": "caspian_barbel",
    "name": "Caspian Barbel",
    "type": "fish",
    "family": "carp",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 2,
      "max": 33
    },
    "description": "Whiskered and heavy-bodied, it grubs the riverbed the same way its Nile and Amazon cousins do.",
    "requires": {
      "locations": [
        "caspian_sea"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "dough"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "steel_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a5a3e",
        "side": "#a89a76",
        "belly": "#e2d8bc",
        "fins": "#8e6a4a"
      },
      "pattern": "small_spots",
      "pattern_colour": "#4a3e2a"
    }
  }
]);

defineContent("fish_cypress_creek_texas.json", [
  {
    "id": "stray_minnow",
    "name": "Stray Minnow",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 150,
    "base_value": 1,
    "size_lb": {
      "min": 0.05,
      "max": 0.4
    },
    "description": "Barely a mouthful. It bit anyway.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow",
        "mid",
        "deep"
      ]
    },
    "look": {
      "colours": {
        "back": "#5d6b5e",
        "side": "#b8c2b4",
        "belly": "#eef0e8",
        "fins": "#8a958a"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#3d463e"
        }
      ]
    }
  },
  {
    "id": "bluegill",
    "name": "Bluegill",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 120,
    "base_value": 1.45,
    "size_lb": {
      "min": 0.15,
      "max": 1.6
    },
    "description": "Blue-cheeked and fearless. Will attack a hook twice its size.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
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
      "bait": "worm_bait",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#33415a",
        "side": "#6f7f6a",
        "belly": "#e8a64a",
        "fins": "#3f4a4a"
      },
      "pattern": "bars",
      "pattern_colour": "#2a3348",
      "marks": [
        {
          "type": "ear_spot",
          "colour": "#14161c"
        },
        {
          "type": "belly_blush",
          "colour": "#e8873a"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 1.5
    },
    "description": "A panfish with the attitude of something much larger.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "minnow"
      ]
    },
    "look": {
      "colours": {
        "back": "#4a3a2a",
        "side": "#8a6a48",
        "belly": "#e6cf96",
        "fins": "#5a4430"
      },
      "pattern": "mottle",
      "pattern_colour": "#3a2a1e",
      "marks": [
        {
          "type": "eye",
          "colour": "#b8322a"
        },
        {
          "type": "ear_spot",
          "colour": "#2a1e16",
          "edge": "#c88a3a"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 3
    },
    "description": "The shellcracker. Grinds snails flat with plates in its throat.",
    "requires": {
      "locations": [
        "lake_erie",
        "cypress_creek_texas"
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
    },
    "look": {
      "colours": {
        "back": "#4b5a2c",
        "side": "#93a04e",
        "belly": "#ecd06a",
        "fins": "#5c6a36"
      },
      "pattern": "bars",
      "pattern_colour": "#3f4a24",
      "marks": [
        {
          "type": "ear_spot",
          "colour": "#1d2018",
          "edge": "#d8452b"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.8
    },
    "description": "A flash of brass in the shallows. Worth more as bait than as dinner.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "dough"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a6a2e",
        "side": "#d4b44a",
        "belly": "#f2e3a6",
        "fins": "#c08a3a"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#8a7a2a"
        }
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
    "base_value": 3,
    "size_lb": {
      "min": 1,
      "max": 8
    },
    "description": "A broad-mouthed ambush predator common to warm freshwater.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
      ],
      "depth": [
        "mid",
        "deep"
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
        "crankbait",
        "minnow",
        "spinner"
      ],
      "min_line_lb": 8
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "crankbait",
          "spinner",
          "soft_plastic",
          "swimbait"
        ]
      }
    },
    "perfect_setup": {
      "rod": "finesse_bass_rod",
      "lure": "inline_spinner_lure",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a4a26",
        "side": "#7f9248",
        "belly": "#ecebd2",
        "fins": "#4a5a30"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#2a3418"
        }
      ]
    }
  },
  {
    "id": "black_crappie",
    "name": "Black Crappie",
    "type": "fish",
    "family": "panfish",
    "rarity": "uncommon",
    "weight": 45,
    "base_value": 3.5,
    "size_lb": {
      "min": 0.4,
      "max": 3.5
    },
    "description": "Papermouth. Hooks tear free if you pull too hard.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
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
        "spinner",
        "insect"
      ]
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "minnow",
          "insect"
        ],
        "rig_tags": [
          "float"
        ]
      }
    },
    "perfect_setup": {
      "bait": "grasshoppers_bait",
      "rig": "slip_bobber_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2e3a30",
        "side": "#a8b09a",
        "belly": "#e8eadc",
        "fins": "#3a4234"
      },
      "pattern": "mottle",
      "pattern_colour": "#1e2620"
    }
  },
  {
    "id": "channel_catfish",
    "name": "Channel Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 70,
    "base_value": 3,
    "size_lb": {
      "min": 2,
      "max": 25
    },
    "description": "Whiskered and patient. Feeds by smell, which is why it finds the worst bait you own.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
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
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4e5a62",
        "side": "#8a969c",
        "belly": "#eef0ee",
        "fins": "#4e5a62"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2a3238"
    }
  },
  {
    "id": "bowfin",
    "name": "Bowfin",
    "type": "fish",
    "family": "primitive",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 2,
      "max": 18
    },
    "description": "A living fossil that breathes air and holds a grudge.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "minnow"
      ],
      "min_line_lb": 10
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "swimbait",
          "spinner"
        ],
        "rig_tags": [
          "weedless"
        ]
      }
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "curly_tail_grub_lure",
      "rig": [
        "texas_rig",
        "slip_sinker_rig"
      ],
      "depth": "mid"
    },
    "look": {
      "shape": "barracuda",
      "colours": {
        "back": "#3e4a2a",
        "side": "#6d7a44",
        "belly": "#d8d2a0",
        "fins": "#4a6a3a"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e3820",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#14161a",
          "edge": "#e0b03a"
        }
      ]
    }
  },
  {
    "id": "smallmouth_bass",
    "name": "Smallmouth Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "uncommon",
    "weight": 40,
    "base_value": 3.5,
    "size_lb": {
      "min": 1,
      "max": 6
    },
    "description": "Bronze and furious. Pound for pound it out-fights everything in the river.",
    "requires": {
      "locations": [
        "river_bend",
        "cypress_creek_texas",
        "lake_erie"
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "soft_plastic",
          "crustacean"
        ],
        "rig_tags": [
          "finesse",
          "drift"
        ]
      }
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "split_shot_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5a4a2a",
        "side": "#9a7a42",
        "belly": "#e8dcb4",
        "fins": "#6a5430"
      },
      "pattern": "bars",
      "pattern_colour": "#4a3a20",
      "marks": [
        {
          "type": "eye",
          "colour": "#c0392b"
        }
      ]
    }
  },
  {
    "id": "freshwater_drum",
    "name": "Freshwater Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 58,
    "base_value": 3,
    "size_lb": {
      "min": 1,
      "max": 15
    },
    "description": "Grunts at you from the bottom of the boat. Nobody is quite sure why.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "cypress_creek_texas"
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
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#6a6e72",
        "side": "#b4b8b8",
        "belly": "#f0eee6",
        "fins": "#7a7e80"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#5a5e60"
        }
      ]
    }
  },
  {
    "id": "white_crappie",
    "name": "White Crappie",
    "type": "fish",
    "family": "panfish",
    "rarity": "uncommon",
    "weight": 42,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 5.2
    },
    "description": "Silver cousin to the black crappie. Schools deep, scatters at the first splash.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "spinner"
      ]
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "lure": "inline_spinner_lure",
      "rig": "slip_bobber_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5e6a56",
        "side": "#cfd4c4",
        "belly": "#f4f4ec",
        "fins": "#8a9480"
      },
      "pattern": "bars",
      "pattern_colour": "#5a6450"
    }
  },
  {
    "id": "longear_sunfish",
    "name": "Longear Sunfish",
    "type": "fish",
    "family": "panfish",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 3.5,
    "size_lb": {
      "min": 0.05,
      "max": 1.75
    },
    "description": "Small enough to laugh at, colored like it knows better. Every fin's got a reason to be that bright.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "fixed_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#2f5650",
        "side": "#c66a2a",
        "belly": "#f2a43a",
        "fins": "#a85a28"
      },
      "pattern": "squiggles",
      "pattern_colour": "#5fc4c8",
      "marks": [
        {
          "type": "long_ear",
          "colour": "#16201e",
          "edge": "#9fe0ee"
        },
        {
          "type": "fin_edge",
          "colour": "#e07a2a"
        }
      ]
    }
  },
  {
    "id": "spotted_bass",
    "name": "Spotted Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "uncommon",
    "weight": 36,
    "base_value": 4.5,
    "size_lb": {
      "min": 0.5,
      "max": 11
    },
    "description": "Looks like a smallmouth, fights like a largemouth, settles for neither's reputation.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "crankbait",
        "spinner",
        "crustacean"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "slip_sinker_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3e4a2a",
        "side": "#8e9a5a",
        "belly": "#efeedc",
        "fins": "#4e5a34"
      },
      "pattern": "back_spots",
      "pattern_colour": "#2a3218",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#2e3a1e"
        }
      ]
    }
  },
  {
    "id": "rio_grande_cichlid",
    "name": "Rio Grande Cichlid",
    "type": "fish",
    "family": "cichlid",
    "rarity": "uncommon",
    "weight": 34,
    "base_value": 4,
    "size_lb": {
      "min": 0.1,
      "max": 2.1
    },
    "description": "South Texas' own. Territorial enough to charge a bait twice its size out of spite.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "crustacean"
      ]
    },
    "perfect_setup": {
      "bait": "maggots_bait",
      "rig": "fixed_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#3a4a42",
        "side": "#5e6e60",
        "belly": "#a8b49a",
        "fins": "#4a5a50"
      },
      "pattern": "small_spots",
      "pattern_colour": "#8fd8e8",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#1a1e1c"
        }
      ]
    }
  },
  {
    "id": "alligator_gar",
    "name": "Alligator Gar",
    "type": "fish",
    "family": "gar",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 60,
    "size_lb": {
      "min": 10,
      "max": 200
    },
    "fight_override": {
      "min_fight_steps": 3,
      "rod_pull_beats": 6,
      "stamina": 9,
      "stamina_recovery_rate": 5
    },
    "description": "Older than the river it swims in. Armor-plated, ambush-built, and considerably larger than the boat.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie"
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
        "cutbait"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "line": "heavy_braid_line",
      "bait": "cut_bait",
      "lure": "treble_hook",
      "rig": "steel_predator_rig",
      "depth": "deep",
      "time": [
        "dusk",
        "night"
      ]
    },
    "look": {
      "colours": {
        "back": "#4a4a2e",
        "side": "#8a8456",
        "belly": "#e6e0c0",
        "fins": "#5a5434"
      },
      "pattern": "spots",
      "pattern_colour": "#2e2c1c"
    }
  },
  {
    "id": "paddlefish",
    "name": "Paddlefish",
    "type": "fish",
    "family": "primitive",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 55,
    "size_lb": {
      "min": 15,
      "max": 170
    },
    "description": "A prehistoric filter-feeder with a paddle for a nose and no interest whatsoever in your lure.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "rig_tags": [
        "snag"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "hook": "treble_hook",
      "lure": "treble_hook",
      "rig": "snagging_rig",
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "dawn",
        "day"
      ],
      "weather": [
        "clear",
        "cloudy"
      ]
    },
    "look": {
      "shape": "paddlefish",
      "colours": {
        "back": "#4a5660",
        "side": "#8a969e",
        "belly": "#e8ecec",
        "fins": "#56626a"
      },
      "pattern": "none"
    }
  }
]);

defineContent("fish_key_west_florida.json", [
  {
    "id": "bonefish",
    "name": "Bonefish",
    "type": "fish",
    "family": "bonefish",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 19,
    "size_lb": {
      "min": 1,
      "max": 16
    },
    "description": "The gray ghost of the flats. Spooks off a shadow, a bad cast, or a boat wake from eighty yards out.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "minnow"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "lure": "soft_shrimp_lure",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#7a8a8e",
        "side": "#d0d8da",
        "belly": "#f4f6f6",
        "fins": "#a8b4b8"
      },
      "pattern": "stripes",
      "pattern_colour": "#b4bec2",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e8e0b0"
        }
      ]
    }
  },
  {
    "id": "common_snook",
    "name": "Common Snook",
    "type": "fish",
    "family": "snook",
    "rarity": "rare",
    "weight": 9,
    "base_value": 10,
    "size_lb": {
      "min": 2,
      "max": 53.63
    },
    "description": "A black lateral line drawn dead straight down a yellow flank. Ambushes from the mangrove shadow line and doesn't chase far past it.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "baitfish",
        "minnow",
        "crustacean"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "lure": "jerk_shad_lure",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#7a7458",
        "side": "#c8c4a0",
        "belly": "#eeead8",
        "fins": "#d8c054"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#1e1e1e"
        }
      ]
    }
  },
  {
    "id": "spotted_seatrout",
    "name": "Spotted Seatrout",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 70,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 17.44
    },
    "description": "Speckled flanks and a mouth full of soft flesh - handle it wrong and the hook tears right back out.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "crustacean"
      ],
      "min_line_lb": 10
    },
    "look": {
      "shape": "trout",
      "colours": {
        "back": "#5a6870",
        "side": "#b0bcbe",
        "belly": "#ecece6",
        "fins": "#9aa0a0"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2a2e30",
      "marks": [
        {
          "type": "eye",
          "colour": "#d8b040"
        }
      ]
    }
  },
  {
    "id": "lane_snapper",
    "name": "Lane Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "common",
    "weight": 75,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 7.7
    },
    "description": "Yellow stripes over pink, and small enough that a whole family of them shows up under the same dock light.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "cutbait"
      ],
      "min_line_lb": 8
    },
    "look": {
      "colours": {
        "back": "#d07a80",
        "side": "#f0a8a8",
        "belly": "#f6e0d8",
        "fins": "#e8c050"
      },
      "pattern": "stripes",
      "pattern_colour": "#e8c040",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#2a2224"
        }
      ]
    }
  },
  {
    "id": "jack_crevalle",
    "name": "Jack Crevalle",
    "type": "fish",
    "family": "jack",
    "rarity": "common",
    "weight": 65,
    "base_value": 4,
    "size_lb": {
      "min": 1,
      "max": 66.13
    },
    "description": "Nobody wants to eat it and everybody remembers fighting one. Pulls straight down and never really stops.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "baitfish",
        "minnow",
        "jig"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#4a5a5a",
        "side": "#c4c0a0",
        "belly": "#e8d878",
        "fins": "#d8b840"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e2224"
        },
        {
          "type": "fin_edge",
          "colour": "#e0c040"
        }
      ]
    }
  },
  {
    "id": "blue_runner",
    "name": "Blue Runner",
    "type": "fish",
    "family": "jack",
    "rarity": "common",
    "weight": 80,
    "base_value": 3,
    "size_lb": {
      "min": 0.3,
      "max": 11.24
    },
    "description": "Caught more often to become bait than to become dinner. Schools thick around any piling.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 8
    },
    "look": {
      "colours": {
        "back": "#4a6878",
        "side": "#b8c4c4",
        "belly": "#ecece4",
        "fins": "#8a9a9e"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a3238"
        }
      ]
    }
  },
  {
    "id": "ladyfish",
    "name": "Ladyfish",
    "type": "fish",
    "family": "ladyfish",
    "rarity": "common",
    "weight": 70,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 8
    },
    "description": "The poor man's tarpon. Jumps just as hard on a rig a tenth the price.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "jig",
        "spoon"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#6a8090",
        "side": "#d8e0e4",
        "belly": "#f6f8f8",
        "fins": "#c8d0b0"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#b0bcc4"
        }
      ]
    }
  },
  {
    "id": "lookdown",
    "name": "Lookdown",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 35,
    "base_value": 4,
    "size_lb": {
      "min": 0.1,
      "max": 4.63
    },
    "description": "A jack flattened into a mirror. Turns edge-on to the sun and disappears.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "shrimp"
      ],
      "min_line_lb": 6
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "rig": "fixed_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "shape": "dory",
      "colours": {
        "back": "#9aa6ae",
        "side": "#dce2e6",
        "belly": "#f4f6f6",
        "fins": "#c4ccd0"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#9aa6ae"
        }
      ]
    }
  },
  {
    "id": "atlantic_needlefish",
    "name": "Atlantic Needlefish",
    "type": "fish",
    "family": "needlefish",
    "rarity": "common",
    "weight": 60,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 5.07
    },
    "description": "A beak full of needle teeth on a body built like a pencil. Skitters across the surface instead of diving.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 6
    },
    "look": {
      "colours": {
        "back": "#3a6a70",
        "side": "#c4d4d6",
        "belly": "#f4f6f6",
        "fins": "#8aa8ac"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#4a7a8a"
        }
      ]
    }
  },
  {
    "id": "florida_pompano",
    "name": "Florida Pompano",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 8.25
    },
    "description": "Pound for pound the best eating fish on this stretch of coast, and priced like it at the dock.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "minnow"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "river_float_rig",
      "depth": "shallow"
    },
    "look": {
      "shape": "snapper",
      "colours": {
        "back": "#6a7a86",
        "side": "#d2d8dc",
        "belly": "#f2e48a",
        "fins": "#e0c040"
      },
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#f0d050"
        }
      ]
    }
  },
  {
    "id": "tripletail",
    "name": "Tripletail",
    "type": "fish",
    "family": "tripletail",
    "rarity": "rare",
    "weight": 10,
    "base_value": 10,
    "size_lb": {
      "min": 1,
      "max": 42.31
    },
    "description": "Drifts on its side next to a channel marker looking exactly like a dead leaf, until it isn't one.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "lure": "soft_crab_lure",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#5a4a32",
        "side": "#8a7450",
        "belly": "#c8b48c",
        "fins": "#4a3c28"
      },
      "pattern": "mottle",
      "pattern_colour": "#3a2e1e"
    }
  },
  {
    "id": "yellowtail_snapper",
    "name": "Yellowtail Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 11
    },
    "description": "A bright yellow racing stripe down the flank, and the fish every Keys menu is built around.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "cutbait"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a6a8a",
        "side": "#c0c8d0",
        "belly": "#f0eae0",
        "fins": "#e8c840",
        "tail": "#f0d030"
      },
      "pattern": "back_spots",
      "pattern_colour": "#e0c030",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#e8c428"
        }
      ]
    }
  },
  {
    "id": "great_barracuda",
    "name": "Great Barracuda",
    "type": "fish",
    "family": "barracuda",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 11,
    "size_lb": {
      "min": 2,
      "max": 101.19
    },
    "description": "Hangs motionless in the current sizing you up before it decides you're not worth the effort. Usually right.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "live_bait_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3e4e56",
        "side": "#c0c8cc",
        "belly": "#eef0f0",
        "fins": "#5a6870"
      },
      "pattern": "back_spots",
      "pattern_colour": "#1e2428",
      "marks": [
        {
          "type": "tail_tip",
          "colour": "#f0f0f0"
        }
      ]
    }
  },
  {
    "id": "atlantic_sailfish",
    "name": "Sailfish",
    "type": "fish",
    "family": "billfish",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 28,
    "size_lb": {
      "min": 20,
      "max": 142.38
    },
    "_note_size": "142lb 6oz, Angola, 2014 - IGFA all-tackle record.",
    "description": "Raises a sail taller than its own body when it's excited, and folds it flat when it isn't.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "flash",
        "jig"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "stand_up_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#1a2a5a",
        "side": "#7c8eb4",
        "belly": "#eef0f4",
        "fins": "#2a4a8a"
      },
      "pattern": "bars",
      "pattern_colour": "#8ab0e0",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a3a7a"
        }
      ]
    }
  },
  {
    "id": "white_marlin",
    "name": "White Marlin",
    "type": "fish",
    "family": "billfish",
    "rarity": "epic",
    "weight": 1.6,
    "base_value": 28,
    "size_lb": {
      "min": 25,
      "max": 181.88
    },
    "_note_size": "181lb 14oz, Evandro Coser, Vitoria, Brazil, 1979 - IGFA all-tackle record.",
    "description": "The smallest of the Atlantic billfish and still capable of taking your whole spool in a single run.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "flash",
        "jig"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "stand_up_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#24406e",
        "side": "#9aacc8",
        "belly": "#f0f2f4",
        "fins": "#3a5080"
      },
      "pattern": "bars",
      "pattern_colour": "#b0c4dc"
    }
  },
  {
    "id": "blackfin_tuna",
    "name": "Blackfin Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 8,
    "size_lb": {
      "min": 2,
      "max": 50.06
    },
    "description": "The smallest Atlantic tuna and the one you're most likely to actually see boatside, kite bait still in its mouth.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "drift_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#141c2e",
        "side": "#9ca4b0",
        "belly": "#e8eaee",
        "fins": "#2a2e3a"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#b8a050"
        },
        {
          "type": "fin_edge",
          "colour": "#2a2e3a"
        }
      ]
    }
  },
  {
    "id": "wahoo",
    "name": "Wahoo",
    "type": "fish",
    "family": "wahoo",
    "rarity": "rare",
    "weight": 9,
    "base_value": 17,
    "size_lb": {
      "min": 5,
      "max": 184
    },
    "_note_size": "184lb, Sara Hayward, Cabo San Lucas, 2005 - IGFA all-tackle record.",
    "description": "Built like a torpedo with teeth. Hits a trolled lure at highway speed and is gone again before the reel stops screaming.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "jig",
        "baitfish"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "spoon_heavy_lure",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#1e3a6a",
        "side": "#9ab0c8",
        "belly": "#eef2f4",
        "fins": "#2e4870"
      },
      "pattern": "bars",
      "pattern_colour": "#2a4a82"
    }
  },
  {
    "id": "cero_mackerel",
    "name": "Cero Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 18
    },
    "description": "A yellow racing stripe distinguishes it from its Spanish cousin - the fight doesn't.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sweet_corn_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2a4a6a",
        "side": "#c0c8d0",
        "belly": "#f0f2f2",
        "fins": "#6a7880"
      },
      "pattern": "small_spots",
      "pattern_colour": "#d4b040",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d0b048"
        }
      ]
    }
  },
  {
    "id": "horse_eye_jack",
    "name": "Horse-eye Jack",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 32
    },
    "description": "An eye too big for its face and a body built entirely around outrunning something bigger.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "finesse_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4e6070",
        "side": "#bcc6cc",
        "belly": "#eef0f0",
        "fins": "#d8c050",
        "tail": "#e0c040"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#1e1e1e"
        },
        {
          "type": "shoulder_spot",
          "colour": "#2a3036"
        }
      ]
    }
  },
  {
    "id": "african_pompano",
    "name": "African Pompano",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 9,
    "base_value": 13,
    "size_lb": {
      "min": 2,
      "max": 50.5
    },
    "_note_size": "50lb 8oz, Tom Sargent, Daytona Beach FL, 1990 - IGFA all-tackle record.",
    "description": "A deep-bodied jack with trailing threadlike fins as a juvenile, grown into a slab of muscle as an adult.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "jig",
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "lure": "soft_crawfish_lure",
      "rig": "deep_jigging_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "dory",
      "colours": {
        "back": "#7a8c98",
        "side": "#d4dce0",
        "belly": "#f2f4f4",
        "fins": "#a8b4bc"
      },
      "pattern": "bars",
      "pattern_colour": "#b8c4ca"
    }
  },
  {
    "id": "cubera_snapper",
    "name": "Cubera Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 3,
      "max": 124.75
    },
    "_note_size": "124lb 12oz, Garden Bank, Louisiana, 2007 - IGFA all-tackle record (Atlantic cubera).",
    "description": "The biggest snapper in the Atlantic, and the one most likely to break your rod off in the structure it came from.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "crustacean"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "high_low_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5a3a34",
        "side": "#8a5a50",
        "belly": "#d4b0a4",
        "fins": "#6a443c"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#a03028"
        }
      ]
    }
  },
  {
    "id": "mutton_snapper",
    "name": "Mutton Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 30.4
    },
    "_note_size": "30lb 4oz, Richard Casey, Dry Tortugas FL, 1998.",
    "description": "Wary enough to make a seasoned guide slow the boat down. A dark spot behind the gill is the tell.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "cutbait",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "rig": "split_shot_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6a7a50",
        "side": "#d08a7a",
        "belly": "#f0d6c8",
        "fins": "#d86a50"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e1e1e"
        },
        {
          "type": "side_stripe",
          "colour": "#3a7ab0"
        }
      ]
    }
  },
  {
    "id": "dog_snapper",
    "name": "Dog Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 31.88
    },
    "_note_size": "31lb 14oz, Jim Knight, TX Gulf, 2022 - IGFA all-tackle record.",
    "description": "Named for the canine teeth up front, not the temperament - though the temperament matches.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "split_shot_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a5a4a",
        "side": "#c08a74",
        "belly": "#ecd8c8",
        "fins": "#d09a6a"
      },
      "pattern": "bars",
      "pattern_colour": "#e8e0d4",
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#ece4d4"
        }
      ]
    }
  },
  {
    "id": "black_grouper",
    "name": "Black Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 5,
      "max": 124.13
    },
    "_note_size": "124lb 2oz, Alex Newman, Ft. Myers FL - IGFA all-tackle record.",
    "description": "Sits over a reef ledge and doesn't move until the hook is set - then goes straight back down into it.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a3a34",
        "side": "#6a6658",
        "belly": "#b8b2a0",
        "fins": "#2e2e2a"
      },
      "pattern": "chain",
      "pattern_colour": "#a88a48",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a3a5a"
        }
      ]
    }
  },
  {
    "id": "gag_grouper",
    "name": "Gag Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 20,
    "base_value": 8,
    "size_lb": {
      "min": 3,
      "max": 80.38
    },
    "_note_size": "80lb 6oz, Bill Smith, Destin FL, 1993 - IGFA all-tackle record.",
    "description": "The grouper most likely to end up on a plate, and still strong enough to spool a light reel.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 35
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "drift_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6a645a",
        "side": "#9a9282",
        "belly": "#d8d2c4",
        "fins": "#5a5448"
      },
      "pattern": "squiggles",
      "pattern_colour": "#4a443a",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e8e8e8"
        }
      ]
    }
  },
  {
    "id": "nassau_grouper",
    "name": "Nassau Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 22,
    "size_lb": {
      "min": 3,
      "max": 55.1
    },
    "description": "Once so common that divers could hand-feed it on any Caribbean reef. Decades of spawning-aggregation fishing changed that everywhere at once, and it hasn't come back - IUCN lists it Critically Endangered.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "baitfish"
      ],
      "min_line_lb": 35
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "heavy_bottom_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a6a58",
        "side": "#c0b098",
        "belly": "#ece4d4",
        "fins": "#8a7a66"
      },
      "pattern": "bars",
      "pattern_colour": "#4a3a2c",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#1a1a1a"
        }
      ]
    }
  },
  {
    "id": "scamp_grouper",
    "name": "Scamp Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 32
    },
    "description": "The grouper with the streamer-like tail fin, living a little deeper than its cousins on the same reef.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "jig"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a6a5a",
        "side": "#a8988a",
        "belly": "#e0d8cc",
        "fins": "#8a7060"
      },
      "pattern": "small_spots",
      "pattern_colour": "#6a4a3a",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a2e4a"
        }
      ]
    }
  },
  {
    "id": "hogfish",
    "name": "Hogfish",
    "type": "fish",
    "family": "wrasse",
    "rarity": "rare",
    "weight": 9,
    "base_value": 13,
    "size_lb": {
      "min": 1,
      "max": 21.94
    },
    "_note_size": "21lb 15oz, Charleston SC, 2011 - IGFA all-tackle record.",
    "description": "An elongated pig-like snout built for one thing: rooting crabs out of the rubble it grazes over.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "lure": "soft_crab_lure",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#c88a6a",
        "side": "#ead0b8",
        "belly": "#f6ece0",
        "fins": "#d8a080"
      },
      "pattern": "mottle",
      "pattern_colour": "#c07a64",
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e1e1e"
        },
        {
          "type": "fin_edge",
          "colour": "#c84a3a"
        }
      ]
    }
  },
  {
    "id": "queen_triggerfish",
    "name": "Queen Triggerfish",
    "type": "fish",
    "family": "triggerfish",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 14.19
    },
    "description": "Blue-lipped and gaudy, and able to lock a dorsal spine upright inside a crevice so nothing can pull it out.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a7a6a",
        "side": "#8aa8b0",
        "belly": "#e8d080",
        "fins": "#3a7ac0"
      },
      "pattern": "squiggles",
      "pattern_colour": "#3a8ad0",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#40a0e0"
        }
      ]
    }
  },
  {
    "id": "gray_triggerfish",
    "name": "Gray Triggerfish",
    "type": "fish",
    "family": "triggerfish",
    "rarity": "common",
    "weight": 55,
    "base_value": 3,
    "size_lb": {
      "min": 0.3,
      "max": 13.56
    },
    "description": "Drab compared to its queen-colored cousin, and twice as likely to steal the bait off a bottom rig before anything else gets to it.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#6a6a62",
        "side": "#9a9a8e",
        "belly": "#c8c6b8",
        "fins": "#7a7a70"
      },
      "pattern": "small_spots",
      "pattern_colour": "#4a6a8a"
    }
  },
  {
    "id": "oceanic_whitetip_shark",
    "name": "Oceanic Whitetip Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "epic",
    "weight": 2,
    "base_value": 27,
    "size_lb": {
      "min": 20,
      "max": 368
    },
    "_note_size": "368lb IGFA all-tackle record. Once one of the most abundant large sharks in the open ocean; longline bycatch cut the population by over 90% in a few decades, and IUCN now lists it Critically Endangered.",
    "description": "Rounded white-tipped fins and a total lack of caution around anything that might be food, including the boat.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 80
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "soft_eel_lure",
      "rig": "heavy_surf_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6a6458",
        "side": "#8a8478",
        "belly": "#e8e6e0",
        "fins": "#7a746a"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#f2f2f2"
        },
        {
          "type": "tail_tip",
          "colour": "#f2f2f2"
        }
      ]
    }
  },
  {
    "id": "silky_shark",
    "name": "Silky Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "rare",
    "weight": 9,
    "base_value": 18,
    "size_lb": {
      "min": 30,
      "max": 763
    },
    "_note_size": "763lb, Australia, 1994 - IGFA all-tackle record.",
    "description": "Smooth-skinned and fast, and the shark most likely to show up in a chum slick chasing a hooked tuna.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a5e66",
        "side": "#8a8e96",
        "belly": "#e6e6e4",
        "fins": "#5a5e66"
      }
    }
  },
  {
    "id": "blacktip_shark",
    "name": "Blacktip Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 9,
    "size_lb": {
      "min": 4,
      "max": 270.56
    },
    "_note_size": "270lb 9oz, Jurgen Oeder, Malindi Bay, Kenya, 1984 - IGFA all-tackle record.",
    "description": "The shark you'll see most, ink-dipped fin tips slicing along a sandbar in a few feet of water.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "rig": "texas_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a7c80",
        "side": "#a8aaa8",
        "belly": "#f0f0ec",
        "fins": "#7a7c80"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#141414"
        },
        {
          "type": "tail_tip",
          "colour": "#141414"
        }
      ]
    }
  },
  {
    "id": "bull_shark",
    "name": "Bull Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 40,
      "max": 697.75
    },
    "_note_size": "697lb 12oz, Ronald de Jager, Malindi, Kenya, 2001 - IGFA all-tackle record.",
    "description": "Stout, aggressive, and as at home a hundred miles up a freshwater river as it is on the reef - genuinely one of the most commonly encountered large sharks in Florida despite its size.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5c5a54",
        "side": "#7e7c74",
        "belly": "#e4e2dc",
        "fins": "#5a5852"
      }
    }
  },
  {
    "id": "great_hammerhead",
    "name": "Great Hammerhead",
    "type": "fish",
    "family": "shark",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 45,
      "max": 1140
    },
    "_note_size": "Real record: 1,280lb, Bucky Dennis, Boca Grande FL, 2006 - exceeds monster's 1200lb ceiling, capped here the same way Beluga Sturgeon's and Blue Marlin's records were. IUCN Critically Endangered since 2019 - decades of targeted fishing for its oversized fins.",
    "description": "A head stretched flat and wide into a sensory array, following the spring tarpon run right into Keys shallows.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 110
    },
    "perfect_setup": {
      "lure": "soft_eel_lure",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a6e72",
        "side": "#9a9ea0",
        "belly": "#ecece8",
        "fins": "#6a6e72"
      }
    }
  },
  {
    "id": "tiger_shark",
    "name": "Tiger Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 50,
      "max": 1200
    },
    "_note_size": "Real record: 1,785lb 11oz, Kevin Clapson, Ulladulla, Australia, 2004 - nearly 50% over monster's 1200lb ceiling, capped at the ceiling itself.",
    "description": "Faint dark bars down the flank of a shark that will eat nearly anything, license plates and all.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 110
    },
    "perfect_setup": {
      "bait": "large_baitfish_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a5e58",
        "side": "#8e8e80",
        "belly": "#e6e4dc",
        "fins": "#5c5e56"
      },
      "pattern": "bars",
      "pattern_colour": "#3a3c34"
    }
  },
  {
    "id": "lemon_shark",
    "name": "Lemon Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 18,
    "size_lb": {
      "min": 15,
      "max": 405
    },
    "_note_size": "405lb, Colleen Harlow, Buxton NC, 1988 - IGFA all-tackle record.",
    "description": "A yellowish cast to the skin that blends into sand flats, and one of the best-studied sharks on Earth for exactly that reason - it tolerates a researcher's tag well.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 80
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "rig": "heavy_surf_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#a69a6a",
        "side": "#c4b888",
        "belly": "#ece6cc",
        "fins": "#a89c6c"
      }
    }
  },
  {
    "id": "caribbean_reef_shark",
    "name": "Caribbean Reef Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 9,
    "size_lb": {
      "min": 4,
      "max": 154
    },
    "description": "The shark divers actually plan to see. Circles a reef wall in loose, unhurried patrols.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "large_baitfish_bait",
      "rig": "live_bait_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5e605a",
        "side": "#888a80",
        "belly": "#e6e4dc",
        "fins": "#5a5c56"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a2c2a"
        }
      ]
    }
  },
  {
    "id": "bigeye_tuna",
    "name": "Bigeye Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "epic",
    "weight": 2.2,
    "base_value": 25,
    "size_lb": {
      "min": 15,
      "max": 392.38
    },
    "_note_size": "392lb 6oz, Dieter Vogel, Canary Islands, 1996 - IGFA all-tackle record (Atlantic).",
    "description": "Bigger eyes than any other tuna, built for hunting in the low light hundreds of feet down.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "cutbait"
      ],
      "min_line_lb": 70
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#141e4a",
        "side": "#9ea6b4",
        "belly": "#eceef2",
        "fins": "#d8c050"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#1a1a20"
        },
        {
          "type": "fin_edge",
          "colour": "#e8c840"
        }
      ]
    }
  },
  {
    "id": "blue_shark",
    "name": "Blue Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "rare",
    "weight": 18,
    "base_value": 18,
    "size_lb": {
      "min": 20,
      "max": 528
    },
    "_note_size": "528lb, Joe Seidel, Montauk NY, 2001 - IGFA all-tackle record.",
    "description": "Slim, deep cobalt on top, and roams further offshore than almost anything else on this list.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "soft_eel_lure",
      "rig": "heavy_surf_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1e40a0",
        "side": "#5a80c8",
        "belly": "#f0f2f4",
        "fins": "#2a4ab0"
      }
    }
  },
  {
    "id": "sixgill_shark",
    "name": "Sixgill Shark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 45,
      "max": 1180
    },
    "_note_size": "Real record: 1,298lb 8oz, Faial Island, Azores - exceeds monster's 1200lb ceiling, capped here with headroom below the ceiling.",
    "description": "Six gill slits instead of the usual five, a leftover trait from one of the oldest surviving shark lineages on Earth.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 110
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4844",
        "side": "#686660",
        "belly": "#a8a49a",
        "fins": "#4a4844"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#5aa070"
        }
      ]
    }
  },
  {
    "id": "bigeye_thresher_shark",
    "name": "Bigeye Thresher Shark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 18,
    "size_lb": {
      "min": 40,
      "max": 802
    },
    "_note_size": "802lb, Dianne North, Tutukaka, New Zealand, 1981 - the largest documented bigeye thresher on record.",
    "description": "A tail as long as the rest of its body, used like a whip to stun baitfish before circling back to eat them.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a3e5a",
        "side": "#7a6e86",
        "belly": "#e8e4e8",
        "fins": "#4a3e5a"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#1a1a2a"
        }
      ]
    }
  },
  {
    "id": "gulper_shark",
    "name": "Gulper Shark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 13,
    "size_lb": {
      "min": 4,
      "max": 25
    },
    "_note_size": "No formal angling record exists - this deepwater species is essentially never rod-caught. Published samples run 2.0-4.65kg at 60-95cm TL (Crete/Galicia studies); scaled here toward the species' documented maximum length of ~166cm TL.",
    "description": "A slow-moving bottom shark that lives on a slope most rods never reach, feeding on whatever settles down there with it.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a6458",
        "side": "#8c8678",
        "belly": "#c8c2b4",
        "fins": "#5a5448"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#5ab090"
        }
      ]
    }
  },
  {
    "id": "portuguese_dogfish",
    "name": "Portuguese Dogfish",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 13,
    "size_lb": {
      "min": 3,
      "max": 22
    },
    "description": "One of the deepest-living sharks known, turning up well past a thousand feet on longlines set for something else.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3e2e26",
        "side": "#56423a",
        "belly": "#7a685c",
        "fins": "#3a2a22"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#5a9a80"
        }
      ]
    }
  },
  {
    "id": "kitefin_shark",
    "name": "Kitefin Shark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 10,
    "size_lb": {
      "min": 5,
      "max": 30
    },
    "_note_size": "No formal angling record. Based on a documented 13.6kg/30lb specimen at 142cm TL, scaled toward the species' documented maximum length of 182cm TL.",
    "description": "The largest luminous animal with a backbone, glowing faintly along its belly to erase its own silhouette from below.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2e2a2e",
        "side": "#48424a",
        "belly": "#5a5260",
        "fins": "#2a262a"
      },
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#3a8aa0"
        }
      ]
    }
  },
  {
    "id": "black_scabbardfish",
    "name": "Black Scabbardfish",
    "type": "fish",
    "family": "hairtail",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 8,
    "size_lb": {
      "min": 3,
      "max": 66
    },
    "description": "Coal-black, ribbon-thin, and hauled up from as deep as four thousand feet on the same longlines that work Madeira's canyons.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#141416",
        "side": "#2a2a2e",
        "belly": "#4a4648",
        "fins": "#1a1a1c"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c8c060"
        }
      ]
    }
  },
  {
    "id": "oilfish",
    "name": "Oilfish",
    "type": "fish",
    "family": "snake_mackerel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 18,
    "size_lb": {
      "min": 5,
      "max": 140
    },
    "description": "Named for a flesh so rich in indigestible wax esters that eating too much of it has a very memorable consequence.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "crankbait_deep_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a3026",
        "side": "#5a4a3a",
        "belly": "#8a7a66",
        "fins": "#30281e"
      },
      "pattern": "chain",
      "pattern_colour": "#2a2018"
    }
  },
  {
    "id": "escolar",
    "name": "Escolar",
    "type": "fish",
    "family": "snake_mackerel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 18,
    "size_lb": {
      "min": 5,
      "max": 173.8
    },
    "_note_size": "78.81kg/173.8lb - IGFA all-tackle record.",
    "description": "Sold under a dozen names as a substitute for tuna, and banned outright in a few countries for the same reason as its cousin the oilfish.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "crankbait_deep_lure",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a2a30",
        "side": "#4a4a50",
        "belly": "#8a8a8e",
        "fins": "#26262c"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#6a6a70"
        }
      ]
    }
  },
  {
    "id": "lancetfish",
    "name": "Lancetfish",
    "type": "fish",
    "family": "lancetfish",
    "rarity": "rare",
    "weight": 7,
    "base_value": 10,
    "size_lb": {
      "min": 2,
      "max": 19.8
    },
    "description": "Gelatinous, toothy, and nearly worthless to eat - most of what's known about deep ocean squid comes from cutting one open.",
    "requires": {
      "locations": [
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "football_jig_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6a78",
        "side": "#b8c4cc",
        "belly": "#e6ecee",
        "fins": "#2a3a5a"
      },
      "pattern": "spots",
      "pattern_colour": "#7a8a98",
      "marks": [
        {
          "type": "eye",
          "colour": "#e0e8ea"
        }
      ]
    }
  },
  {
    "id": "warsaw_grouper",
    "name": "Warsaw Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 25,
      "max": 436.75
    },
    "_note_size": "436lb 12oz, Steve Haeusler, Gulf of Mexico, FL, 1985 - IGFA all-tackle record.",
    "description": "A grouper the size of a door, sitting on structure four hundred feet down and pulling straight back into it the instant it feels the hook.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a2e26",
        "side": "#5a4a3e",
        "belly": "#9a8a7a",
        "fins": "#2e241e"
      },
      "pattern": "small_spots",
      "pattern_colour": "#d8d0c4"
    }
  },
  {
    "id": "snowy_grouper",
    "name": "Snowy Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 20,
    "base_value": 8,
    "size_lb": {
      "min": 2,
      "max": 70.44
    },
    "_note_size": "70lb 7oz, Roger Burnley, Norfolk Canyon, 2011 - IGFA all-tackle record.",
    "description": "White-spotted and far more modestly sized than its Warsaw cousin, but caught from the same deep-drop trips.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4a3e",
        "side": "#7c6a5a",
        "belly": "#c8b8a6",
        "fins": "#4a3a2e"
      },
      "pattern": "spots",
      "pattern_colour": "#f0eee8",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a221c"
        }
      ]
    }
  },
  {
    "id": "blackfin_snapper",
    "name": "Blackfin Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 30.5
    },
    "_note_size": "30lb 8oz, Carlos Perez, Cozumel, 1998 - IGFA all-tackle record.",
    "description": "A dark smudge at the base of the pectoral fin gives it away on a deep-reef rig otherwise full of look-alikes.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "surf_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c84444",
        "side": "#e4746a",
        "belly": "#f4d0c8",
        "fins": "#e08070"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1a1414"
        },
        {
          "type": "tail_tip",
          "colour": "#2a1a1a"
        }
      ]
    }
  },
  {
    "id": "silk_snapper",
    "name": "Silk Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 18.3
    },
    "description": "Red-eyed and yellow-finned, working the same deep reef edge as blackfin snapper a rod-length away.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "deep"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#d05a5a",
        "side": "#ec8c88",
        "belly": "#f6dad4",
        "fins": "#e8c050"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#d03020"
        },
        {
          "type": "fin_edge",
          "colour": "#3a2a28"
        }
      ]
    }
  },
  {
    "id": "roughtail_stingray",
    "name": "Roughtail Stingray",
    "type": "fish",
    "family": "stingray",
    "rarity": "epic",
    "weight": 2,
    "base_value": 27,
    "size_lb": {
      "min": 20,
      "max": 405
    },
    "_note_size": "405lb, Islamorada, Florida, 1972 - IGFA all-tackle record, caught in these exact waters.",
    "description": "The largest stingray in the Atlantic, a whip-tailed barn door that settles onto the bottom in water deep enough to hide it completely.",
    "requires": {
      "locations": [
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 80
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "soft_eel_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4a3a",
        "side": "#7a6a58",
        "belly": "#ece6dc",
        "fins": "#5a4a3a"
      }
    }
  }
]);

defineContent("fish_lake_erie.json", [
  {
    "id": "pumpkinseed",
    "name": "Pumpkinseed",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 95,
    "base_value": 2,
    "size_lb": {
      "min": 0.15,
      "max": 1.2
    },
    "description": "Orange-bellied and painted like a stained glass window.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a6a3a",
        "side": "#9aa25a",
        "belly": "#e89a3a",
        "fins": "#6a7040"
      },
      "pattern": "squiggles",
      "pattern_colour": "#3a8a9a",
      "marks": [
        {
          "type": "ear_spot",
          "colour": "#1e2018",
          "edge": "#d8402a"
        },
        {
          "type": "belly_blush",
          "colour": "#e88a30"
        }
      ]
    }
  },
  {
    "id": "golden_koi",
    "name": "Golden Koi",
    "type": "fish",
    "family": "carp",
    "rarity": "epic",
    "weight": 3,
    "base_value": 18,
    "size_lb": {
      "min": 3,
      "max": 18
    },
    "description": "Somebody's pond overflowed years ago. It has been eating well ever since.",
    "requires": {
      "locations": [
        "lake_erie"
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
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sweet_corn_bait",
      "rig": "slip_sinker_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#d8901e",
        "side": "#eeb040",
        "belly": "#f6dc98",
        "fins": "#e8a432"
      }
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
    "base_value": 223,
    "size_lb": {
      "min": 1,
      "max": 60
    },
    "description": "Nobody agrees on what it is. Everybody agrees it was there.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid",
        "deep"
      ],
      "time": [
        "night"
      ],
      "weather": [
        "fog"
      ],
      "min_line_lb": 40,
      "max_line_visibility": 2
    },
    "perfect_setup": {
      "bait": "large_baitfish_bait",
      "lure": "glide_bait_lure",
      "rig": "downrigger_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "sturgeon",
      "colours": {
        "back": "#7c8890",
        "side": "#b8c4c8",
        "belly": "#e4eaec",
        "fins": "#9aa6ac"
      },
      "pattern": "mottle",
      "pattern_colour": "#5a666e",
      "marks": [
        {
          "type": "eye",
          "colour": "#cfe8e0"
        }
      ]
    }
  },
  {
    "id": "lake_trout",
    "name": "Lake Trout",
    "type": "fish",
    "family": "trout",
    "rarity": "rare",
    "weight": 10,
    "base_value": 18,
    "size_lb": {
      "min": 2,
      "max": 72
    },
    "description": "Pulled back from local extinction one stocked fingerling at a time. Erie's eastern basin only saw them spawning on their own again in 2021, the first time in more than sixty years.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "spoon",
        "crankbait"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "lure": "spoon_lure",
      "rig": "downrigger_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3e4a3e",
        "side": "#7a8a7a",
        "belly": "#e8e6dc",
        "fins": "#6a7466"
      },
      "pattern": "small_spots",
      "pattern_colour": "#d8dcd0",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#f0f0ea"
        }
      ]
    }
  },
  {
    "id": "lake_whitefish",
    "name": "Lake Whitefish",
    "type": "fish",
    "family": "whitefish",
    "rarity": "uncommon",
    "weight": 32,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 14.4
    },
    "description": "A soft-mouthed bottom feeder that once filled commercial nets by the million pounds a year. Warmer winters and less ice cover have it sliding again just as it looked like it might come all the way back.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "jig"
      ]
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#7e8a8c",
        "side": "#cfd5d4",
        "belly": "#f2f2ee",
        "fins": "#a8b0ae"
      }
    }
  },
  {
    "id": "burbot",
    "name": "Burbot",
    "type": "fish",
    "family": "burbot",
    "rarity": "rare",
    "weight": 9,
    "base_value": 9,
    "size_lb": {
      "min": 1,
      "max": 25.1
    },
    "description": "The only freshwater member of the cod family, and built like one - eel-bodied, one chin whisker, and never seen unless you're fishing the bottom after dark.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "minnow",
        "worm"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "lure": "minnow_plug_lure",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a5236",
        "side": "#8a7e52",
        "belly": "#d6caa0",
        "fins": "#5e5638"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2a1c"
    }
  },
  {
    "id": "rock_bass",
    "name": "Rock Bass",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 100,
    "base_value": 2,
    "size_lb": {
      "min": 0.15,
      "max": 3
    },
    "description": "Red-eyed and rock-hugging. One of the two tied world records for the species came out of this very lake.",
    "requires": {
      "locations": [
        "lake_erie"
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
    },
    "look": {
      "colours": {
        "back": "#4e4a32",
        "side": "#8e8456",
        "belly": "#d8cc9e",
        "fins": "#5e5838"
      },
      "pattern": "back_spots",
      "pattern_colour": "#2a281c",
      "marks": [
        {
          "type": "eye",
          "colour": "#c8281e"
        },
        {
          "type": "ear_spot",
          "colour": "#1e1e16"
        }
      ]
    }
  },
  {
    "id": "white_perch",
    "name": "White Perch",
    "type": "fish",
    "family": "bass",
    "rarity": "common",
    "weight": 80,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 4.9
    },
    "description": "Not a true perch at all - closer kin to the White Bass than to the Yellow Perch. Spread through the lake thoroughly enough that most anglers call it a nuisance.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "worm",
        "spinner"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a7272",
        "side": "#c6cccc",
        "belly": "#eeeeea",
        "fins": "#9aa0a0"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#8e9696"
        }
      ]
    }
  },
  {
    "id": "rainbow_smelt",
    "name": "Rainbow Smelt",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.4
    },
    "description": "Runs upriver by the thousands every spring, thin enough that the light shows through it.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "seasons": [
        "spring"
      ],
      "bait_tags": [
        "insect",
        "worm",
        "dough"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a8a78",
        "side": "#d0dad4",
        "belly": "#f0f2ee",
        "fins": "#b8c4be"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#b4a6c8"
        }
      ]
    }
  },
  {
    "id": "emerald_shiner",
    "name": "Emerald Shiner",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 145,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.05
    },
    "description": "Barely bigger than a fingernail, and the single most important meal in the whole lake - everything with a mouth big enough eats these.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "dough",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#4e8a6a",
        "side": "#c8d8cc",
        "belly": "#eef2ee",
        "fins": "#c4d0c8"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#6aa888"
        }
      ]
    }
  }
]);

defineContent("fish_lake_malawi.json", [
  {
    "id": "usipa",
    "name": "Usipa",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 150,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.04
    },
    "description": "A finger-length cyprinid that schools by the billions - Lake Malawi's single biggest fishery by weight, outweighing every other species in the lake combined.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a8090",
        "side": "#ccd8dc",
        "belly": "#f0f2f0",
        "fins": "#b8c4c8"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#a8bcc4"
        }
      ]
    }
  },
  {
    "id": "kasawala_chambo",
    "name": "Kasawala Chambo",
    "type": "fish",
    "family": "cichlid",
    "rarity": "rare",
    "weight": 9,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 2.4
    },
    "description": "One of the Oreochromis species that make up Chambo, once the backbone of Malawi's fishing economy. Decades of overfishing have put it on the IUCN Red List as Critically Endangered.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "corn",
        "insect"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "trolling_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a5a52",
        "side": "#9aa494",
        "belly": "#dcdcc8",
        "fins": "#5e6658"
      },
      "pattern": "bars",
      "pattern_colour": "#3a4840",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#c4503a"
        }
      ]
    }
  },
  {
    "id": "lidole_chambo",
    "name": "Lidole Chambo",
    "type": "fish",
    "family": "cichlid",
    "rarity": "rare",
    "weight": 8,
    "base_value": 6,
    "size_lb": {
      "min": 0.25,
      "max": 2.09
    },
    "description": "A second chambo species, smaller than its Kasawala cousin and just as hard-hit - chambo landings have fallen so far that the fishery they built is now on the edge of collapse.",
    "_note_taxonomy": "A third recognized chambo species, Oreochromis karongae (now synonymized with the once-separate O. saka), is real and also Critically Endangered, but no max-weight record independent of these two was found - rather than invent one, it's left out rather than added as a guess.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "corn",
        "insect"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5e6a5e",
        "side": "#acb4a4",
        "belly": "#e2e2d2",
        "fins": "#727a6c"
      },
      "marks": [
        {
          "type": "ear_spot",
          "colour": "#2a2e28"
        }
      ]
    }
  },
  {
    "id": "utaka",
    "name": "Utaka",
    "type": "fish",
    "family": "cichlid",
    "rarity": "common",
    "weight": 140,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.07
    },
    "description": "Not one species but dozens - small, mouthbrooding, plankton-feeding cichlids across two genera, netted and sold as a single commercial catch-all.",
    "_note_size": "No single utaka species has a formal catch record as a group; size uses Copadichromis virginalis (13.2cm TL, the best-documented utaka species) run through its own published length-weight regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "insect",
        "dough",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#2e5a9a",
        "side": "#6a9ac8",
        "belly": "#c8d8e4",
        "fins": "#3e6aa0"
      },
      "pattern": "spots",
      "pattern_colour": "#1e2e50",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e8a03a"
        }
      ]
    }
  },
  {
    "id": "bumblebee_cichlid",
    "name": "Bumblebee Cichlid",
    "type": "fish",
    "family": "mbuna",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 0.005,
      "max": 0.03
    },
    "description": "Banded like its namesake and just as willing to make a scene - a rock-dwelling cichlid that holds one patch of reef and picks fights well above its size.",
    "_note_size": "Aquarium-trade sources claim 15-20cm, but the best-documented wild max length record is only 9.4cm SL; weight uses that figure through the species' own published regression rather than the larger, captive-fed aquarium figure.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "maggots_bait",
      "rig": "steel_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#2a2a24",
        "side": "#e0c030",
        "belly": "#e8d070",
        "fins": "#2a2a24"
      },
      "pattern": "bars",
      "pattern_colour": "#1c1c18"
    }
  },
  {
    "id": "blue_mbuna",
    "name": "Blue Mbuna",
    "type": "fish",
    "family": "mbuna",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 5,
    "size_lb": {
      "min": 0.03,
      "max": 0.21
    },
    "description": "A blunt-headed rock-scraper that spends its whole life grazing algae off the same stretch of boulders.",
    "_note_size": "One outlying source lists a 30cm SL max that no corroborating source repeats; used the well-corroborated 17cm TL max instead, through the species' own published regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "perfect_setup": {
      "bait": "dough_ball_bait",
      "rig": "steel_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#3a5ab8",
        "side": "#6a8ad8",
        "belly": "#a8bce8",
        "fins": "#2a3c8a"
      },
      "pattern": "bars",
      "pattern_colour": "#1e2c6e",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#141a3a"
        }
      ]
    }
  },
  {
    "id": "auratus_cichlid",
    "name": "Auratus Cichlid",
    "type": "fish",
    "family": "mbuna",
    "rarity": "common",
    "weight": 135,
    "base_value": 2,
    "size_lb": {
      "min": 0.01,
      "max": 0.04
    },
    "description": "One of the hardiest, most widespread mbuna in the lake, and one of the first Malawi cichlids ever kept in a home aquarium.",
    "_note_size": "Max length 11cm TL, run through the species' own published regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#e8c02a",
        "side": "#f2d860",
        "belly": "#f6e8a8",
        "fins": "#e0b830"
      },
      "pattern": "stripes",
      "pattern_colour": "#1e1e1a",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#f4f0d8"
        }
      ]
    }
  },
  {
    "id": "red_zebra_cichlid",
    "name": "Red Zebra Cichlid",
    "type": "fish",
    "family": "mbuna",
    "rarity": "common",
    "weight": 125,
    "base_value": 2,
    "size_lb": {
      "min": 0.003,
      "max": 0.02
    },
    "description": "Comes in more color morphs than almost any fish in the lake - the reddish-orange form that gave it its name is just one of several.",
    "_note_size": "Wild max length is 7.9cm SL (males), notably smaller than aquarium-trade claims of 10-12.7cm; run through the species' own published regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#d8602a",
        "side": "#ee8040",
        "belly": "#f4b070",
        "fins": "#e06a30"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e8c040"
        }
      ]
    }
  },
  {
    "id": "malawi_tigerfish",
    "name": "Malawi Tigerfish",
    "type": "fish",
    "family": "cichlid",
    "rarity": "uncommon",
    "weight": 32,
    "base_value": 5,
    "size_lb": {
      "min": 0.1,
      "max": 0.55
    },
    "description": "A slender, silver, open-water predator built like a torpedo - colored and shaped enough like a true tigerfish to earn the name, but no closer relative of one than any other cichlid in the lake.",
    "_note_size": "Max length 28cm TL run through the species' own published regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "minnow",
        "spinner"
      ]
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "rig": "steel_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "barracuda",
      "colours": {
        "back": "#5a6a72",
        "side": "#ccd4d8",
        "belly": "#f0f2f0",
        "fins": "#b0b8bc"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#7a8a92"
        }
      ]
    }
  },
  {
    "id": "kampango",
    "name": "Kampango",
    "type": "fish",
    "family": "catfish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 9,
    "size_lb": {
      "min": 2,
      "max": 21
    },
    "description": "The lake's largest true catfish, and Critically Endangered - its population fell more than 90 percent between 2006 and 2016. Hunts at night, and is blamed for eating more small cichlids than anything else in the lake.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "minnow"
      ],
      "min_line_lb": 14
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4e4a38",
        "side": "#7a7458",
        "belly": "#d4ccb0",
        "fins": "#5a5640"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2c20"
    }
  },
  {
    "id": "cornish_jack",
    "name": "Cornish Jack",
    "type": "fish",
    "family": "mormyrid",
    "rarity": "rare",
    "weight": 7,
    "base_value": 8,
    "size_lb": {
      "min": 1,
      "max": 10
    },
    "description": "The largest of the lake's six mormyrid species, and an electric one - it reads its surroundings through weak pulses instead of eyesight. Small groups shelter together in caves by day and hunt cichlids over the reefs at night.",
    "_note_size": "10lb/4.5kg is this species' own documented Lake Malawi maximum; elsewhere in Africa it grows much larger (up to 15kg/33lb), but that record wasn't caught in this lake, so it's not used here.",
    "requires": {
      "locations": [
        "lake_malawi"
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
        "cutbait",
        "spinner"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "lure": "minnow_plug_lure",
      "rig": "steel_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "pike",
      "colours": {
        "back": "#3e3832",
        "side": "#6a6056",
        "belly": "#a89a8a",
        "fins": "#4a423a"
      }
    }
  },
  {
    "id": "mpasa",
    "name": "Mpasa",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 6
    },
    "description": "Shaped and colored enough like a trout to earn the nickname Lake Salmon, though it's a true cyprinid with no relation to one. Runs up the lake's inflow rivers to spawn, and is prized by anglers for it.",
    "_note_size": "Sources disagree sharply on this species' real size - one commonly-cited max length is only 47cm TL, but field studies of actual spawning runs report a 60cm mean length and a widely cited 70cm max. Weight here uses the higher, field-consistent 70cm figure through the species' own published regression, not an unsourced ~8.8lb figure some secondary sources repeat.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "spinner"
      ]
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "trout",
      "colours": {
        "back": "#4a5e5a",
        "side": "#b0b8b0",
        "belly": "#ece8e0",
        "fins": "#8a7a6a"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a4440"
    }
  },
  {
    "id": "sanjika",
    "name": "Sanjika",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 5,
    "size_lb": {
      "min": 0.1,
      "max": 0.67
    },
    "description": "Mpasa's smaller, more heavily barred cousin, and a predator in its own right - Usipa make up a good share of its diet.",
    "_note_size": "No formal max-weight record was found; weight uses this species' own max length (34cm TL) through Mpasa's own published regression (same genus).",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "insect",
        "minnow"
      ]
    },
    "perfect_setup": {
      "bait": "grasshoppers_bait",
      "rig": "steel_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "shape": "trout",
      "colours": {
        "back": "#4e5e58",
        "side": "#a8b0a8",
        "belly": "#e8e6dc",
        "fins": "#9a6a4a"
      },
      "pattern": "bars",
      "pattern_colour": "#3a4440"
    }
  },
  {
    "id": "malawi_labeo",
    "name": "Malawi Labeo",
    "type": "fish",
    "family": "cyprinid",
    "rarity": "rare",
    "weight": 9,
    "base_value": 5,
    "size_lb": {
      "min": 0.15,
      "max": 1
    },
    "description": "A sandy-bottom grazer that once filled seine nets by the thousand along sheltered shorelines. Formerly one of the most abundant fish in the lake, it's Critically Endangered now - the same overfishing that gutted Chambo.",
    "_note_size": "No formal max-weight record was found for this species; weight uses its Lake-Malawi-specific max length (35cm TL, smaller than the species' overall 39cm max elsewhere) through a genus-level regression.",
    "requires": {
      "locations": [
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "dough",
        "corn"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sweet_corn_bait",
      "lure": "finesse_worm_lure",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#3e4040",
        "side": "#6a6c68",
        "belly": "#b8b8b0",
        "fins": "#4a4c48"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#8a8c86"
        }
      ]
    }
  }
]);

defineContent("fish_mozambique.json", [
  {
    "id": "spotted_grunter",
    "name": "Spotted Grunter",
    "type": "fish",
    "family": "grunter",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 21
    },
    "_note_size": "9.5kg (21lb), G. Getling, South African angling record, 1949.",
    "description": "A silver estuary fish with a taste for buried sand prawn, dug out of the mud at low tide and worked back up the gut on the turn.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp",
        "worm"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "slip_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#6f7a80",
        "side": "#c4ccd0",
        "belly": "#eef0ee",
        "fins": "#8a8f7a"
      },
      "pattern": "back_spots",
      "pattern_colour": "#3e3a34"
    }
  },
  {
    "id": "blacktail",
    "name": "Blacktail",
    "type": "fish",
    "family": "porgy",
    "rarity": "common",
    "weight": 100,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 6.6
    },
    "_note_size": "3kg max published weight - no formal IGFA record found for this abundant rock/surf species.",
    "description": "Ubiquitous along the rocks, and famously willing to take a scrap of bread meant for something else entirely.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "bread",
        "crustacean",
        "worm"
      ],
      "min_line_lb": 6
    },
    "look": {
      "colours": {
        "back": "#5d6670",
        "side": "#b9c0c4",
        "belly": "#e8ebeb",
        "fins": "#6d7276"
      },
      "pattern": "bars",
      "pattern_colour": "#8a9298",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#141414"
        }
      ]
    }
  },
  {
    "id": "natal_stumpnose",
    "name": "Natal Stumpnose",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 7,
    "size_lb": {
      "min": 0.3,
      "max": 17.1
    },
    "_note_size": "7.75kg (17.1lb), K.D. Schonwolf, South African angling record, 1984.",
    "description": "A blunt-headed seabream that moves between estuary and reef as it grows, chasing shrimp along the sandbanks.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "finesse_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6c7480",
        "side": "#c7ccc9",
        "belly": "#e8d98a",
        "fins": "#d9b23c"
      },
      "pattern": "stripes",
      "pattern_colour": "#b9a35a"
    }
  },
  {
    "id": "mangrove_jack",
    "name": "Mangrove Jack / Mangrove Red Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 0.5,
      "max": 26.5
    },
    "_note_size": "12kg (26.5lb), FishBase's published max weight - no formal IGFA all-tackle record found. Merges the source list's 'River Snapper / Mangrove Jack' (Shore) and 'Emperor Red Snapper' (Off Shore) entries, which share the identical binomial, Lutjanus argentimaculatus - the same species listed twice under different common names.",
    "description": "Red-eyed and territorial, holding tight to mangrove roots as a juvenile before moving out onto the reef as an adult.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "crustacean",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sweet_corn_bait",
      "rig": "sabiki_fish_finder_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6b3a2a",
        "side": "#b05a3c",
        "belly": "#d9a07c",
        "fins": "#8a3e2a"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c0392b"
        }
      ]
    }
  },
  {
    "id": "milkfish",
    "name": "Milkfish",
    "type": "fish",
    "family": "milkfish",
    "rarity": "common",
    "weight": 55,
    "base_value": 4.5,
    "size_lb": {
      "min": 2,
      "max": 43.4
    },
    "_note_size": "19.73kg (43lb 7oz), IGFA all-tackle record, El Salvador, 2012 - the best documented global record; no Mozambique-specific record found for this widely distributed Indo-Pacific/East African species.",
    "description": "A big-shouldered silver fish that grazes algae off the bottom instead of chasing bait, and fights far harder than its diet suggests.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "bread",
        "dough",
        "insect"
      ],
      "min_line_lb": 12
    },
    "look": {
      "colours": {
        "back": "#4f6f80",
        "side": "#c9d3d8",
        "belly": "#f0f2f2",
        "fins": "#7f8f98",
        "tail": "#5a7484"
      }
    }
  },
  {
    "id": "giant_trevally",
    "name": "Giant Trevally",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 2,
      "max": 160.6
    },
    "_note_size": "160lb 7oz (72.8kg), IGFA all-tackle record, Keiki Hamasaki, Kagoshima, Japan, 2006 - caught from shore. Merges the source list's Shore #7 and Off Shore #1 entries, the same species listed at two depth tiers.",
    "description": "The reef's apex predator, powerful enough to crush a hooked fish it steals off another angler's line whole.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "minnow",
        "flash"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "deep_jigging_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#3c4650",
        "side": "#9aa2a8",
        "belly": "#d8dcdc",
        "fins": "#2e3236"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2a3036"
    }
  },
  {
    "id": "bluefin_trevally",
    "name": "Bluefin Trevally",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 29.2
    },
    "_note_size": "13.24kg (29lb 3oz), IGFA all-tackle record, Clipperton Island, 2012. Merges Shore #8 and Off Shore #34.",
    "description": "Electric blue along the flanks, and one of the reef's fastest, most opportunistic hunters.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "jig",
        "minnow",
        "flash",
        "baitfish"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "leeches_bait",
      "rig": "fixed_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#2f5f7a",
        "side": "#8fb0c4",
        "belly": "#dde4e8",
        "fins": "#2f7fc0"
      },
      "pattern": "small_spots",
      "pattern_colour": "#1f3550"
    }
  },
  {
    "id": "golden_trevally",
    "name": "Golden Trevally",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 27,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 38.5
    },
    "_note_size": "17.45kg (38lb 8oz), IGFA all-tackle record, Australia, 2016.",
    "description": "Bright gold with faint dark bars as a juvenile, often seen trailing rays and sharks to pick up scraps they stir loose.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "jig",
        "baitfish"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "stand_up_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#8a7a3a",
        "side": "#d8c060",
        "belly": "#f2e2a0",
        "fins": "#e0b830"
      },
      "pattern": "bars",
      "pattern_colour": "#6a5a2a"
    }
  },
  {
    "id": "queenfish",
    "name": "Queenfish",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 39.4
    },
    "_note_size": "17.89kg (39lb 7oz), IGFA all-tackle record, Craig Oliver, Umkomaas, South Africa, 2010. Merges Shore #10 and Off Shore #35.",
    "description": "Silver and slab-sided, prone to spectacular leaps once hooked in the shallows.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "minnow",
        "spoon",
        "flash"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "steel_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#3e5a70",
        "side": "#c8d0d6",
        "belly": "#eef0f0",
        "fins": "#9aa4a8"
      },
      "pattern": "back_spots",
      "pattern_colour": "#2a3a48"
    }
  },
  {
    "id": "giant_herring",
    "name": "Giant Herring",
    "type": "fish",
    "family": "ladyfish",
    "rarity": "common",
    "weight": 60,
    "base_value": 8,
    "size_lb": {
      "min": 0.5,
      "max": 23.8
    },
    "_note_size": "10.8kg, FishBase's published max weight - no formal IGFA record found.",
    "description": "A silver tarpon-relative that rolls and leaps through the surf, all speed and very little food value.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "baitfish",
        "minnow",
        "spoon"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#4a6878",
        "side": "#c4d0d8",
        "belly": "#eef2f2",
        "fins": "#9aa8b0"
      }
    }
  },
  {
    "id": "houndfish",
    "name": "Houndfish",
    "type": "fish",
    "family": "needlefish",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 10.75
    },
    "_note_size": "4.88kg (10lb 12oz), IGFA all-tackle record, Bahamas, 2013 - the best documented global record for this wide-ranging Indo-Pacific/Atlantic species.",
    "description": "A long, toothy surface hunter that cruises just under the waves, all beak and nerves.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "baitfish",
        "minnow",
        "flash"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "leeches_bait",
      "rig": "steel_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#2e5a5a",
        "side": "#8fb4b0",
        "belly": "#e0ece8",
        "fins": "#4a7070"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#3a5f78"
        }
      ]
    }
  },
  {
    "id": "grey_mullet",
    "name": "Grey Mullet",
    "type": "fish",
    "family": "mullet",
    "rarity": "common",
    "weight": 110,
    "base_value": 5,
    "size_lb": {
      "min": 0.2,
      "max": 17.1
    },
    "_note_size": "7.77kg (17lb 2oz), IGFA all-tackle record, Mississippi, 1978 - the best documented global record for this cosmopolitan species.",
    "description": "Grey, schooling, and everywhere along the shoreline - the fish every other fish here is ultimately following.",
    "requires": {
      "locations": [
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "bread",
        "dough",
        "worm"
      ],
      "min_line_lb": 6
    },
    "look": {
      "colours": {
        "back": "#4e5a62",
        "side": "#a8b2b6",
        "belly": "#e4e6e4",
        "fins": "#6d767a"
      },
      "pattern": "stripes",
      "pattern_colour": "#5e686e"
    }
  },
  {
    "id": "cape_stumpnose",
    "name": "Cape Stumpnose",
    "type": "fish",
    "family": "porgy",
    "rarity": "common",
    "weight": 90,
    "base_value": 4.5,
    "size_lb": {
      "min": 0.1,
      "max": 5.3
    },
    "_note_size": "2.4kg max published weight - a small, common estuary sparid.",
    "description": "A small, deep-bodied seabream that schools thick around estuary mouths.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ],
      "min_line_lb": 4
    },
    "look": {
      "shape": "panfish",
      "colours": {
        "back": "#7a8088",
        "side": "#d0d4d4",
        "belly": "#eceeec",
        "fins": "#e2c040"
      }
    }
  },
  {
    "id": "dusky_kob",
    "name": "Dusky Kob",
    "type": "fish",
    "family": "drum",
    "rarity": "rare",
    "weight": 10,
    "base_value": 18,
    "size_lb": {
      "min": 1,
      "max": 162
    },
    "_note_size": "73.5kg (162lb), M.E. Stockings, South African angling record, 1934.",
    "description": "The big drum of this coast, a surf-fishing icon best worked after dark on cut bait in the gutters.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "worm"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "surf_bait_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#5a5a52",
        "side": "#a8a69a",
        "belly": "#e4e2d8",
        "fins": "#6e6a5c"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#c8c6b8"
        }
      ]
    }
  },
  {
    "id": "goldsilk_seabream",
    "name": "Goldsilk Seabream",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 6,
    "size_lb": {
      "min": 0.2,
      "max": 7
    },
    "_note_size": "3.2kg, FishBase's published max weight. Replaces the source list's 'Yellowfin Bream' - the real Yellowfin Bream (Acanthopagrus australis) is an Australian east-coast endemic; Acanthopagrus berda is the genuine Western Indian Ocean member of the same genus.",
    "description": "A mangrove-fringed estuary seabream, silver with a gold sheen along the back.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ],
      "min_line_lb": 6
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "fixed_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#8a7a40",
        "side": "#b6b6a2",
        "belly": "#dcdcd0",
        "fins": "#4a4a42"
      }
    }
  },
  {
    "id": "blackspot_snapper",
    "name": "Blackspot Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "common",
    "weight": 85,
    "base_value": 5,
    "size_lb": {
      "min": 0.1,
      "max": 3.3
    },
    "_note_size": "1.5kg max published weight - a small, abundant reef-flat snapper.",
    "description": "Small, quick, and marked with a single dark spot near the tail - a common reef-flat snapper.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "baitfish"
      ],
      "min_line_lb": 4
    },
    "look": {
      "colours": {
        "back": "#a07a4a",
        "side": "#d8c08a",
        "belly": "#f0e6c8",
        "fins": "#e0b040"
      },
      "pattern": "stripes",
      "pattern_colour": "#d8a830",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#1a1a1a"
        }
      ]
    }
  },
  {
    "id": "pickhandle_barracuda",
    "name": "Pickhandle Barracuda",
    "type": "fish",
    "family": "barracuda",
    "rarity": "uncommon",
    "weight": 35,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 25.4
    },
    "_note_size": "11.5kg, FishBase's published max weight - no formal IGFA record found.",
    "description": "Slimmer and more banded than its giant cousin, but every bit as quick to strike a flashing lure.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a5a50",
        "side": "#b8c2bc",
        "belly": "#e8ecea",
        "fins": "#8a9488",
        "tail": "#c8b040"
      },
      "pattern": "bars",
      "pattern_colour": "#3a4a40"
    }
  },
  {
    "id": "hottentot",
    "name": "Hottentot",
    "type": "fish",
    "family": "porgy",
    "rarity": "common",
    "weight": 80,
    "base_value": 6,
    "size_lb": {
      "min": 0.2,
      "max": 6.6
    },
    "_note_size": "3.00kg, J.H.C. Havenga, South African angling record (Western Cape), 1983.",
    "description": "A small, olive-brown reef seabream, endemic to southern Africa's rocky coastline.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "shrimp"
      ],
      "min_line_lb": 6
    },
    "look": {
      "colours": {
        "back": "#4a4a30",
        "side": "#7c7a52",
        "belly": "#b8b090",
        "fins": "#4e4c36"
      }
    }
  },
  {
    "id": "dogtooth_tuna",
    "name": "Dogtooth Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "epic",
    "weight": 2,
    "base_value": 26,
    "size_lb": {
      "min": 5,
      "max": 236.9
    },
    "_note_size": "107.5kg (236lb 15oz), IGFA all-tackle record, Tanzania, 2015.",
    "description": "A reef-associated tuna with a mouthful of dog-like teeth, hunting the drop-offs instead of the open blue.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "baitfish",
        "flash",
        "spoon"
      ],
      "min_line_lb": 60
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a3a5a",
        "side": "#a0a8b0",
        "belly": "#e0e4e6",
        "fins": "#6a7078"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#3a3a3a"
        }
      ]
    }
  },
  {
    "id": "longtail_tuna",
    "name": "Longtail Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 9,
    "size_lb": {
      "min": 2,
      "max": 79.1
    },
    "_note_size": "35.9kg (79lb 2oz), IGFA all-tackle record, Tim Simpson, Montague Island, Australia, 1982.",
    "description": "A smaller, coastal tuna that stays close to the reef edge rather than ranging the open ocean.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "baitfish",
        "flash"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "river_float_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#1f3058",
        "side": "#8a98a8",
        "belly": "#dfe4e8",
        "fins": "#5a6070"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#c8b040"
        }
      ]
    }
  },
  {
    "id": "narrow_barred_spanish_mackerel",
    "name": "Narrow-barred Spanish Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "rare",
    "weight": 12,
    "base_value": 18,
    "size_lb": {
      "min": 2,
      "max": 102.5
    },
    "_note_size": "46.5kg (102lb 8oz), IGFA all-tackle record, Ettienne Thiebaut, Cape Vidal, South Africa - caught from a kayak.",
    "description": "A long, barred mackerel prized along this coast, taken trolling a bait through open water.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "flash",
        "spoon",
        "baitfish"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "sabiki_fish_finder_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2e4a68",
        "side": "#b0bcc4",
        "belly": "#e8ecee",
        "fins": "#6a7480"
      },
      "pattern": "bars",
      "pattern_colour": "#3a4a5a"
    }
  },
  {
    "id": "black_marlin",
    "name": "Black Marlin",
    "type": "fish",
    "family": "billfish",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 60,
      "max": 1180
    },
    "_note_size": "Real IGFA all-tackle record is 1,560lb (Alfred Glassell Jr., Cabo Blanco, Peru, 1953) - clears even monster's 1200lb ceiling, capped at 1180lb the same way Beluga Sturgeon's, Blue Marlin's, Sixgill Shark's, Great Hammerhead's and Tiger Shark's records were.",
    "description": "The heaviest-bodied of the marlins, capable of towing a boat for hours once hooked in blue water.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "cutbait",
        "flash",
        "saltwater"
      ],
      "min_line_lb": 105
    },
    "perfect_setup": {
      "bait": "large_baitfish_bait",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1e2a3e",
        "side": "#8a9aac",
        "belly": "#dfe4e8",
        "fins": "#2a3448"
      }
    }
  },
  {
    "id": "striped_marlin",
    "name": "Striped Marlin",
    "type": "fish",
    "family": "billfish",
    "rarity": "epic",
    "weight": 2,
    "base_value": 27,
    "size_lb": {
      "min": 40,
      "max": 494
    },
    "_note_size": "494lb, IGFA all-tackle record, Bill Boniface, Tutukaka, New Zealand, 1986.",
    "description": "Marked with pale blue vertical stripes that flare bright when it's excited, often working bait balls at the surface.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "flash",
        "jig"
      ],
      "min_line_lb": 70
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "spoon_heavy_lure",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1e3a6a",
        "side": "#8aa8c8",
        "belly": "#e4e8ec",
        "fins": "#2a4a80"
      },
      "pattern": "bars",
      "pattern_colour": "#9ac4ec"
    }
  },
  {
    "id": "shortbill_spearfish",
    "name": "Shortbill Spearfish",
    "type": "fish",
    "family": "billfish",
    "rarity": "rare",
    "weight": 7,
    "base_value": 18,
    "size_lb": {
      "min": 10,
      "max": 101
    },
    "_note_size": "101lb, IGFA all-tackle record (current listing) - the smallest of the true billfish, easily mistaken for a small marlin at the boat.",
    "description": "The smallest and least commonly seen of the billfish, with a bill barely longer than its lower jaw.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "flash",
        "jig"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "lure": "metal_jig_lure",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1c2e50",
        "side": "#9aa8b8",
        "belly": "#e2e6ea",
        "fins": "#2a3a5a"
      }
    }
  },
  {
    "id": "rainbow_runner",
    "name": "Rainbow Runner",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 37.6
    },
    "_note_size": "17.04kg (37lb 9oz), IGFA all-tackle record, Mexico.",
    "description": "A sleek, torpedo-shaped jack with a green-and-blue racing stripe, usually found well offshore in loose schools.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "minnow",
        "baitfish"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "sabiki_fish_finder_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#1e5a8a",
        "side": "#8cc0b0",
        "belly": "#f0e8c8",
        "fins": "#c8b050",
        "tail": "#d8c060"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#2a8ac8"
        }
      ]
    }
  },
  {
    "id": "yellowtail_kingfish",
    "name": "Yellowtail Kingfish",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 9,
    "base_value": 18,
    "size_lb": {
      "min": 2,
      "max": 114.6
    },
    "_note_size": "114lb 10oz, IGFA all-tackle mark for the southern Seriola lalandi lalandi subspecies, the one occurring off this coast.",
    "description": "A big, deep-bodied jack that hunts reef structure and drop-offs, closely related to Almaco Jack and Greater Amberjack.",
    "requires": {
      "locations": [
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "baitfish",
        "minnow"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "jerk_shad_lure",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a4a6a",
        "side": "#c4ccd0",
        "belly": "#eef0f0",
        "fins": "#c8a830",
        "tail": "#e0c030"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d8b838"
        }
      ]
    }
  },
  {
    "id": "green_jobfish",
    "name": "Green Jobfish",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 9,
    "size_lb": {
      "min": 1,
      "max": 44.5
    },
    "_note_size": "44lb 8oz, IGFA all-tackle record, Japan.",
    "description": "A slender, fast-swimming snapper that hunts open water over the reef rather than hugging the bottom.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "baitfish",
        "cutbait"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a6a58",
        "side": "#8aa894",
        "belly": "#d0dcd0",
        "fins": "#5a7a60"
      }
    }
  },
  {
    "id": "red_emperor",
    "name": "Red Emperor",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 8.5,
    "size_lb": {
      "min": 2,
      "max": 72
    },
    "_note_size": "32.7kg, FishBase's published max weight - no formal IGFA record found. Despite the common name, this is a true snapper, genus Lutjanus.",
    "description": "A brilliant red reef snapper, one of the most prized table fish on this coast.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "cutbait",
        "jig"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "heavy_surf_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#b0283a",
        "side": "#e0707a",
        "belly": "#f4d0d0",
        "fins": "#c0303a"
      },
      "pattern": "bars",
      "pattern_colour": "#8a1a28"
    }
  },
  {
    "id": "malabar_snapper",
    "name": "Malabar Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "common",
    "weight": 55,
    "base_value": 6,
    "size_lb": {
      "min": 0.5,
      "max": 17
    },
    "_note_size": "7.9kg, FishBase's published max weight - no formal IGFA record found.",
    "description": "A common reef snapper, pale red with faint darker bars, taken over rubble and coral bottom.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "cutbait",
        "jig"
      ],
      "min_line_lb": 12
    },
    "look": {
      "colours": {
        "back": "#a04a4a",
        "side": "#d88a80",
        "belly": "#f0d8d0",
        "fins": "#c86a5a"
      },
      "pattern": "bars",
      "pattern_colour": "#8a3a38",
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#5a2a28"
        }
      ]
    }
  },
  {
    "id": "coral_trout",
    "name": "Coral Trout",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 32.1
    },
    "_note_size": "14.6kg (32lb 2oz), IGFA all-tackle record, Swain Reefs, Australia.",
    "description": "Vivid red with electric blue spots, ambushing prey from coral cover in shallow reef water.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "finesse_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#a0282a",
        "side": "#d84a3a",
        "belly": "#e8907a",
        "fins": "#c0383a"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a8ad8"
    }
  },
  {
    "id": "potato_grouper",
    "name": "Potato Grouper (Potato Bass)",
    "type": "fish",
    "family": "grouper",
    "rarity": "epic",
    "weight": 2.5,
    "base_value": 27,
    "size_lb": {
      "min": 5,
      "max": 242
    },
    "_note_size": "110kg (242lb), max published weight. The largest South African-documented catch is considerably smaller - 65.8kg (145lb), Durban, 1956 - both disclosed since no formal IGFA all-tackle record was found. IUCN Vulnerable; retention is restricted across much of its range.",
    "description": "A huge, curious reef grouper that will often follow a diver rather than flee - a real conservation concern where it's still fished hard.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 60
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a5a40",
        "side": "#c8bc9a",
        "belly": "#ece4cc",
        "fins": "#4a3e2c"
      },
      "pattern": "spots",
      "pattern_colour": "#3a2e20"
    }
  },
  {
    "id": "giant_grouper",
    "name": "Giant Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 104,
    "size_lb": {
      "min": 10,
      "max": 395
    },
    "_note_size": "179.5kg (395lb), IGFA all-tackle record, Shayne Keith Nelson, Latham Island, Tanzania, 2012 - the largest bony fish found on coral reefs anywhere in the world.",
    "description": "The largest bony fish on any coral reef on Earth, big enough to swallow prey whole and old enough to have outlived the boat that eventually lands it.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4a3a",
        "side": "#7a7a60",
        "belly": "#b0aa90",
        "fins": "#3a3a2e"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2e24",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#8a7a40"
        }
      ]
    }
  },
  {
    "id": "napoleon_wrasse",
    "name": "Napoleon Wrasse",
    "type": "fish",
    "family": "wrasse",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 25,
    "size_lb": {
      "min": 10,
      "max": 421
    },
    "_note_size": "191kg (421lb), max published weight - no formal IGFA all-tackle record found. IUCN Endangered and CITES Appendix II-listed; fishing for this species is banned or heavily restricted across much of its range.",
    "description": "The largest living member of the wrasse family, with a bulging forehead that grows more pronounced with age - increasingly rare wherever reef fishing goes unchecked.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "crustacean",
        "cutbait",
        "jig"
      ],
      "min_line_lb": 80
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a6a6a",
        "side": "#3a8a8a",
        "belly": "#70b0a8",
        "fins": "#2a5a6a"
      },
      "pattern": "squiggles",
      "pattern_colour": "#1a3e4a"
    }
  },
  {
    "id": "rusty_jobfish",
    "name": "Rusty Jobfish (Ruby Snapper)",
    "type": "fish",
    "family": "snapper",
    "rarity": "rare",
    "weight": 10,
    "base_value": 11,
    "size_lb": {
      "min": 2,
      "max": 55
    },
    "_note_size": "No formal IGFA all-tackle record found; scientific literature cites a maximum published weight in the 25-35kg range for this deepwater snapper - the conservative low end (25kg/55lb) is used.",
    "description": "A deep-dwelling, ruby-red snapper hauled up from well past the reef edge, its eyes bulging from the pressure change.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#9a3a3a",
        "side": "#c86a6a",
        "belly": "#e8c0b8",
        "fins": "#b04a4a"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#e0c060"
        }
      ]
    }
  },
  {
    "id": "blue_and_yellow_grouper",
    "name": "Blue-and-Yellow Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 33
    },
    "_note_size": "15.0kg, FishBase's published max weight. Replaces the source list's 'Yellowfin Grouper' - that common name properly belongs to the Atlantic-only Mycteroperca venenosa, a different species entirely; this fish's real common name is Blue-and-Yellow Grouper.",
    "description": "A deep-water grouper marked in bold blue and yellow, taken on the same drop-offs as Potato Grouper.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a4a8a",
        "side": "#3a64a8",
        "belly": "#6a8ac0",
        "fins": "#e8c020"
      }
    }
  },
  {
    "id": "red_throat_emperor",
    "name": "Red Throat Emperor",
    "type": "fish",
    "family": "emperor",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 21.2
    },
    "_note_size": "9.6kg, FishBase's published max weight. A true emperor, family Lethrinidae - genuinely distinct from the Lutjanidae snappers despite the shared 'emperor' common-name overlap with Red Emperor.",
    "description": "A reef-flat emperor bream named for the flash of red at its throat when it's pulled from the water.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "slip_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#6a6a5a",
        "side": "#c0c0b0",
        "belly": "#ece8dc",
        "fins": "#c87070"
      },
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#d0403a"
        }
      ]
    }
  },
  {
    "id": "bigeye_trevally",
    "name": "Bigeye Trevally",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 12,
    "base_value": 10,
    "size_lb": {
      "min": 1,
      "max": 31.5
    },
    "_note_size": "14.3kg (31lb 8oz), IGFA all-tackle record, Poivre Island, Seychelles, 1997. Replaces the source list's ambiguous 'Trevally / Giant Kingfish' label, which collides with the already-distinct Giant Trevally.",
    "description": "A large-eyed schooling trevally that hunts in tight, wheeling packs over reef structure.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "baitfish",
        "minnow",
        "flash"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "saltwater_clouser_lure",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a5068",
        "side": "#b0bcc8",
        "belly": "#e8ecee",
        "fins": "#8a96a0"
      },
      "marks": [
        {
          "type": "tail_tip",
          "colour": "#f0f0f0"
        }
      ]
    }
  },
  {
    "id": "cape_hake_deepwater",
    "name": "Deep-water Cape Hake",
    "type": "fish",
    "family": "hake",
    "rarity": "common",
    "weight": 90,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 17.6
    },
    "_note_size": "No confirmed maximum weight was found published for this species specifically; conservatively scaled down from its shallow-water sibling's own ORI-documented 12kg max, since stock assessments describe it as the smaller-bodied of the two Cape hakes on average.",
    "description": "The deeper-dwelling of the two Cape hakes, hauled up from well past the shelf edge.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#4a5260",
        "side": "#a8b0b8",
        "belly": "#e0e4e6",
        "fins": "#3a4048"
      }
    }
  },
  {
    "id": "cape_hake_shallow",
    "name": "Shallow-water Cape Hake",
    "type": "fish",
    "family": "hake",
    "rarity": "common",
    "weight": 95,
    "base_value": 6,
    "size_lb": {
      "min": 0.5,
      "max": 26.5
    },
    "_note_size": "12kg (26.5lb), ORI Fish Fact Sheet maximum.",
    "description": "A workhorse commercial fish, silver and soft-fleshed, caught over the continental shelf.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#7a828a",
        "side": "#c0c6ca",
        "belly": "#eef0f0",
        "fins": "#9aa0a6"
      }
    }
  },
  {
    "id": "kingklip",
    "name": "Kingklip",
    "type": "fish",
    "family": "kingklip",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 6,
    "size_lb": {
      "min": 1,
      "max": 33
    },
    "_note_size": "15kg (33lb) maximum recorded weight, consistent across FishBase and southern African fisheries sources.",
    "description": "Long, eel-bodied and bright orange-pink, one of the most prized food fish on this coast despite looking nothing like a typical catch.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c8603a",
        "side": "#e09070",
        "belly": "#f0d0b8",
        "fins": "#b85a3a"
      },
      "pattern": "mottle",
      "pattern_colour": "#a04a2a"
    }
  },
  {
    "id": "wreckfish",
    "name": "Wreckfish",
    "type": "fish",
    "family": "wreckfish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 5,
      "max": 190
    },
    "_note_size": "190lb, IGFA all-tackle record, Ranfurly Bank, New Zealand, 2010 - the best documented global record for this species; no Mozambique-specific record found. Replaces the source list's 'Hapuku', a related but distinct southern-hemisphere-temperate species (Polyprion oxygeneios) without a confirmed Mozambique range; Wreckfish (Polyprion americanus) is explicitly documented reaching both South Africa and the Indian Ocean.",
    "description": "A huge, deep-dwelling relative of Hapuku, found holding tight to wrecks and deep reef structure.",
    "requires": {
      "locations": [
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a3e44",
        "side": "#6a7078",
        "belly": "#a8aeb4",
        "fins": "#2e3236"
      }
    }
  },
  {
    "id": "great_white_shark",
    "name": "Great White Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 100,
      "max": 1190
    },
    "_note_size": "Real IGFA all-tackle record is 2,664lb (Alfred Dean, Ceduna, South Australia, 1959) - still the largest fish ever landed on rod and reel - capped at 1190lb against monster's 1200lb ceiling the same way this game's other largest sharks are. IUCN Vulnerable, and totally protected in South African waters since 1991; this coast is one of the species' most famous strongholds.",
    "description": "The ocean's most famous apex predator, and a fully protected species in these waters - what lands on the line here is a sighting to release, not a trophy to keep.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 110
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6670",
        "side": "#8a949c",
        "belly": "#f2f2f0",
        "fins": "#4a545c"
      }
    }
  },
  {
    "id": "orange_roughy",
    "name": "Orange Roughy",
    "type": "fish",
    "family": "roughy",
    "rarity": "rare",
    "weight": 10,
    "base_value": 9,
    "size_lb": {
      "min": 1,
      "max": 15.4
    },
    "_note_size": "Commonly-cited maximum weight is 7kg (15.4lb), though some sources report typical catches closer to 1-3.6kg - the higher, more commonly cited figure is used, disclosed given the spread in the literature.",
    "description": "A deep orange, slow-growing fish from cold water far below the reef, astonishingly long-lived for its modest size.",
    "requires": {
      "locations": [
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c8501e",
        "side": "#e07030",
        "belly": "#f0a060",
        "fins": "#d0602a"
      }
    }
  },
  {
    "id": "longtail_red_snapper",
    "name": "Longtail Red Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "rare",
    "weight": 9,
    "base_value": 9,
    "size_lb": {
      "min": 1,
      "max": 18
    },
    "_note_size": "No formal IGFA all-tackle record found; a Hawaii seafood-industry source describes typical catches in the 1-18lb range with larger specimens reported from the South Pacific - the upper end of the typical range is used.",
    "description": "A slender, brilliant red deepwater snapper with a distinctive trailing tail filament.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c02030",
        "side": "#e85060",
        "belly": "#f4c0c0",
        "fins": "#d03040"
      }
    }
  },
  {
    "id": "deepwater_cardinalfish",
    "name": "Deepwater Cardinalfish",
    "type": "fish",
    "family": "cardinalfish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 5,
    "size_lb": {
      "min": 0.2,
      "max": 1.2
    },
    "_note_size": "No formal weight record exists for this recently-described, small-bodied deepwater species (Epigonus idai, described 2018) - a conservative estimate is used. Genuinely endemic to Mozambique, known from nowhere else. Listed at mid and deep rather than deep-only, since its real weight sits under the heavy rod tier's 8lb min_fish_lb floor - the same Phase 47 Burbot fix, disclosed here as a catchability compromise rather than confirmed biology.",
    "description": "A small, deep-slope fish known only from Mozambican waters - one of the more recently described species on this coast.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "crankbait_deep_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#6a3a40",
        "side": "#a8606a",
        "belly": "#d8a8a8",
        "fins": "#8a4a50"
      }
    }
  },
  {
    "id": "softhead_grenadier",
    "name": "Softhead Grenadier",
    "type": "fish",
    "family": "grenadier",
    "rarity": "rare",
    "weight": 9,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 3
    },
    "_note_size": "No formal weight record found; grenadiers are small-bodied relative to their long, tapering tails. Listed at mid and deep rather than deep-only, since its real weight sits under the heavy rod tier's 8lb min_fish_lb floor - the same Phase 47 Burbot fix, disclosed as a catchability compromise.",
    "description": "A rat-tailed, big-eyed deepwater fish with a body that narrows to almost nothing past the dorsal fin.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "crankbait_deep_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4440",
        "side": "#8a827a",
        "belly": "#b8b0a8",
        "fins": "#3a3430"
      }
    }
  },
  {
    "id": "snake_mackerel",
    "name": "Snake Mackerel",
    "type": "fish",
    "family": "snake_mackerel",
    "rarity": "rare",
    "weight": 10,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 6
    },
    "_note_size": "No confirmed weight-in-kg record was found; conservatively scaled against its own much heavier Gempylidae family-mates already in the catalog (Oilfish, Escolar), given its far slimmer, eel-like body at a similar 100-125cm length. Listed at mid and deep rather than deep-only since it sits under the 8lb floor - defensible here since diel vertical migration into shallower water at night is a well-documented trait across the Gempylidae family, not just a catchability convenience.",
    "description": "A long, slender, silver mesopelagic fish, a smaller and slimmer relative of Oilfish and Escolar.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "crankbait_deep_lure",
      "rig": "jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a3e48",
        "side": "#9aa0a8",
        "belly": "#d0d4d8",
        "fins": "#2a2e36"
      }
    }
  },
  {
    "id": "cape_monkfish",
    "name": "Cape Monkfish",
    "type": "fish",
    "family": "anglerfish",
    "rarity": "rare",
    "weight": 7,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 7
    },
    "_note_size": "No confirmed weight record was found for Lophius vomerinus itself; scaled directly from the already-shipped Anglerfish/Monkfish (Lophius litulon, Osaka Bay), the same genus, whose own documented max is 7.7lb. Listed at mid and deep rather than deep-only for the same reason and the same Phase 47 Burbot fix that fish got - also genuinely biologically consistent, since both congeners range across a wide shelf depth. Replaces the source list's 'Deep-sea Anglerfish', originally resolved to the West African Atlantic-only Lophius vaillanti before research confirmed that species doesn't occur in South African or Mozambican waters.",
    "description": "A flattened, camouflaged ambush predator that lures prey close with a modified fin ray before engulfing it whole.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "lure": "metal_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a5a48",
        "side": "#8a7a62",
        "belly": "#e4dccc",
        "fins": "#4a3e30"
      },
      "pattern": "mottle",
      "pattern_colour": "#3e3428"
    }
  },
  {
    "id": "african_spotted_catshark",
    "name": "African Spotted Catshark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 8,
    "base_value": 6,
    "size_lb": {
      "min": 0.5,
      "max": 4
    },
    "_note_size": "No formal weight record found; a small-bodied catshark genus. Listed at mid and deep rather than deep-only since it sits under the 8lb floor - catsharks genuinely range across a shelf depth gradient, so this is a reasonably defensible widen rather than a pure convenience. Replaces the source list's vague 'Deepwater Catshark' - the closer-sounding Izak Catshark (Holohalaelurus regani) is confirmed South Africa/Namibia-only; this sister species is the one actually documented in Mozambican waters.",
    "description": "A small, spotted catshark that spends its days resting on the bottom well past the reef edge.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "paternoster_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#8a7a60",
        "side": "#b0a080",
        "belly": "#ece4d0",
        "fins": "#7a6a50"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a3024"
    }
  },
  {
    "id": "deepwater_stingray",
    "name": "Deepwater Stingray",
    "type": "fish",
    "family": "stingray",
    "rarity": "epic",
    "weight": 2,
    "base_value": 28,
    "size_lb": {
      "min": 10,
      "max": 150
    },
    "_note_size": "No formal weight record exists for this rarely-landed species; conservatively scaled from the already-shipped Roughtail Stingray's own documented weight-at-length ratio, adjusted down for Plesiobatis daviesi's smaller 270cm maximum length. FishBase explicitly documents this species' range as running from South Africa and Mozambique east to the Philippines and north to Japan - confirmed as the correct location for it, the mirror image of Key West's own wrong placement of this exact species/genus, which had to be replaced there.",
    "description": "A giant, rarely-seen ray of the outer shelf, with a sting long enough to be dangerous even to someone who knows to expect it.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 60
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "crankbait_deep_lure",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4038",
        "side": "#6a5e52",
        "belly": "#e8e4dc",
        "fins": "#3a322c"
      }
    }
  },
  {
    "id": "indo_pacific_conger",
    "name": "Indo-Pacific Conger",
    "type": "fish",
    "family": "eel",
    "rarity": "common",
    "weight": 55,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 15
    },
    "_note_size": "No confirmed weight record was found; scaled upward from the already-shipped American Eel (9lb max), for Congridae's thicker body. Confirmed range explicitly includes Mozambique and South Africa. Corrected from the source list's 'Deep' tier placement to shallow/mid - this is a reef and lagoon species documented only to about 80m, not a genuine deepwater fish; the mislabel is the same class of error the game's own Burbot-trap lessons are about, just caught from the biology side rather than the rod-tier side.",
    "description": "A thick-bodied reef eel that hides in crevices by day and hunts the shallows and lagoons by night.",
    "requires": {
      "locations": [
        "mozambique"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "worm"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#4a4a48",
        "side": "#6e6c66",
        "belly": "#c8c4b8",
        "fins": "#2e2e2c"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#1a1a1a"
        }
      ]
    }
  }
]);

defineContent("fish_new_zealand.json", [
  {
    "id": "nz_snapper",
    "name": "Snapper",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 0.5,
      "max": 37.94
    },
    "_note_size": "17.2kg (37lb 15oz), Kelly Shorland, New Zealand, 8 January 1992 - IGFA all-tackle world record. Same genus, Pagrus, as the already-shipped Red Seabream/Madai - real family and genus fit.",
    "description": "Pink-red over rock and sand, worked from wharves and rock ledges the length of the coast - New Zealand's single most-targeted recreational fish.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "baitfish",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "sabiki_fish_finder_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#c06a5a",
        "side": "#e0a090",
        "belly": "#f4e0d8",
        "fins": "#d08070"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3aa0d8"
    }
  },
  {
    "id": "kahawai",
    "name": "Kahawai",
    "type": "fish",
    "family": "kahawai",
    "rarity": "common",
    "weight": 110,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 19.27
    },
    "_note_size": "8.74kg (19lb 4oz), David Lugton, Currarong, Australia, 9 January 1994 - IGFA all-tackle world record for the species (called Australian Salmon there, though it is not related to true salmon at all).",
    "description": "Chases baitfish into the shallows in slashing, splashing schools - fights far harder than its reputation as bait or berley suggests.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "spoon",
        "minnow"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#2e5a6a",
        "side": "#b0c4c8",
        "belly": "#eef0f0",
        "fins": "#8a9a98"
      },
      "pattern": "back_spots",
      "pattern_colour": "#1e3a40"
    }
  },
  {
    "id": "yellow_eyed_mullet",
    "name": "Yellow-eyed Mullet",
    "type": "fish",
    "family": "mullet",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 2.09
    },
    "_note_size": "950g, FishBase's published maximum weight. A different genus (Aldrichetta) from the already-shipped Grey Mullet (Mugil) - same real family, Mugilidae, so the family bucket is reused but the fish is not.",
    "description": "A slim harbour and estuary mullet, yellow-eyed and quick, schooling thick enough to colour the shallows.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "bread",
        "dough",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a6a58",
        "side": "#c0c8c0",
        "belly": "#ecefe8",
        "fins": "#8a9480"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#e8c830"
        }
      ]
    }
  },
  {
    "id": "nz_trevally",
    "name": "Trevally",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 33.56
    },
    "_note_size": "15.25kg (33lb 9oz), IGFA all-tackle world record for silver/white trevally (Pseudocaranx georgianus/dentex).",
    "description": "Deep-bodied and hard-fighting, schooling over sand flats and reef edges within easy casting range of the rocks.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "minnow",
        "flash"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a5a5a",
        "side": "#b8c8c4",
        "belly": "#ecefe8",
        "fins": "#c8b048"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d8c050"
        },
        {
          "type": "shoulder_spot",
          "colour": "#1e1e1e"
        }
      ]
    }
  },
  {
    "id": "garfish",
    "name": "Garfish / Piper",
    "type": "fish",
    "family": "halfbeak",
    "rarity": "common",
    "weight": 100,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 1.5
    },
    "_note_size": "No formal weight record found; scaled from the already-shipped Japanese Halfbeak (same family, 0.9lb at roughly 30cm) for this species' documented ~40cm maximum length.",
    "description": "The lower jaw runs out into a thin orange spike, skimming the surface film in tight silver schools.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3a6a5a",
        "side": "#c8d4d0",
        "belly": "#f0f2f0",
        "fins": "#8aa49a"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#a8b8c0"
        }
      ]
    }
  },
  {
    "id": "red_gurnard",
    "name": "Red Gurnard",
    "type": "fish",
    "family": "gurnard",
    "rarity": "common",
    "weight": 90,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 4.4
    },
    "_note_size": "2kg, FishBase's published maximum weight.",
    "description": "Walks the sand on finger-like fin rays before it swims, and fans a bright blue-edged pectoral fin wide once it's hooked.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "shrimp"
      ],
      "min_line_lb": 6
    },
    "look": {
      "colours": {
        "back": "#a03a2a",
        "side": "#d06a50",
        "belly": "#f0d0c0",
        "fins": "#c84a3a"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#3a8ad8"
        }
      ]
    }
  },
  {
    "id": "rig_shark",
    "name": "Rig / Spotted Gummy Shark",
    "type": "fish",
    "family": "houndshark",
    "rarity": "rare",
    "weight": 10,
    "base_value": 9,
    "size_lb": {
      "min": 2,
      "max": 17
    },
    "_note_size": "No formal IGFA record for this New Zealand-endemic houndshark; the largest documented rod-caught specimen found is a 17lb fish, South Rakaia Beach - in line with the species' own documented maximum length of 151cm (females).",
    "description": "New Zealand's own small houndshark, the 'flake' of the fish-and-chip shop, taken by the same surfcasters who work the beach for Kahawai.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "crustacean",
        "cutbait",
        "baitfish"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "surf_bait_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#6a6e6a",
        "side": "#9a9e98",
        "belly": "#f0f0ec",
        "fins": "#5e625e"
      },
      "pattern": "small_spots",
      "pattern_colour": "#f0f0ea"
    }
  },
  {
    "id": "school_shark",
    "name": "School Shark",
    "type": "fish",
    "family": "houndshark",
    "rarity": "rare",
    "weight": 8,
    "base_value": 11,
    "size_lb": {
      "min": 3,
      "max": 62
    },
    "_note_size": "28.12kg (62lb), Kevin Mcloughlin, Port MacDonnell, Australia, 2 May 2021 - IGFA all-tackle world record for the species (also called Tope); a wide-ranging temperate houndshark also fished commercially around New Zealand. A different real family (Triakidae) from the game's existing shark bucket (Carcharhinidae/Sphyrnidae/Lamnidae), so it shares the new houndshark word with Rig instead.",
    "description": "A slim grey houndshark that schools by size and sex, fished commercially here for the same liver oil that once lit half the country's lamps.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "surf_bait_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#5a6068",
        "side": "#8a9098",
        "belly": "#eceeee",
        "fins": "#4a5058"
      }
    }
  },
  {
    "id": "sand_flounder",
    "name": "Sand Flounder",
    "type": "fish",
    "family": "flatfish",
    "rarity": "common",
    "weight": 120,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 1.76
    },
    "_note_size": "800g, typical documented maximum weight. Resolves the source list's genus-only 'Flatfish/Flounder (Rhombosolea spp.)' to Sand Flounder, the most commonly caught and best-documented of New Zealand's several Rhombosolea species.",
    "description": "Lies buried in harbour sand with both eyes on the same side of its head, waiting for the tide to bring the next meal past.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "cutbait"
      ]
    },
    "look": {
      "colours": {
        "back": "#7a6e56",
        "side": "#9a8c6e",
        "belly": "#f0ece0",
        "fins": "#6a5e48"
      },
      "pattern": "small_spots",
      "pattern_colour": "#5a4e3a"
    }
  },
  {
    "id": "blue_cod",
    "name": "Blue Cod",
    "type": "fish",
    "family": "grubfish",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 9.5
    },
    "_note_size": "4.31kg, New Zealand all-tackle record. Despite the name, this is not a true cod (Gadidae) at all but a grubfish (Pinguipedidae) - the same class of common-name trap this catalog already caught with Hake vs. Cod - so it earns its own family word rather than joining the existing cod bucket.",
    "description": "Blue-green and aggressive, a reef ambush predator that will follow a jig right up to the surface.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "leeches_bait",
      "rig": "live_bait_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#2a4a6a",
        "side": "#4a7088",
        "belly": "#d8e0e0",
        "fins": "#3a5a70"
      },
      "pattern": "mottle",
      "pattern_colour": "#1e3448"
    }
  },
  {
    "id": "tarakihi",
    "name": "Tarakihi",
    "type": "fish",
    "family": "trumpeter",
    "rarity": "uncommon",
    "weight": 35,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 13.2
    },
    "_note_size": "Commonly-cited maximum weight is 2.9kg, though specimens to 6kg (13.2lb) are documented - the higher figure is used, disclosed given the spread in the literature. Genus Nemadactylus was recently reclassified from Cheilodactylidae into Latridae, the same real family as Trumpeter (Latris) and Blue Moki (Latridopsis) - all three genuinely share this family word under current taxonomy.",
    "description": "New Zealand's staple table fish, taken over reef and foul ground in numbers that once supported the country's biggest inshore fishery.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#6a7680",
        "side": "#c8cdd0",
        "belly": "#eceeee",
        "fins": "#8a9298"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e1e1e"
        }
      ]
    }
  },
  {
    "id": "hapuku",
    "name": "Hapuku / Groper",
    "type": "fish",
    "family": "wreckfish",
    "rarity": "rare",
    "weight": 9,
    "base_value": 18,
    "size_lb": {
      "min": 3,
      "max": 220.5
    },
    "_note_size": "The species is documented to 100kg (220.5lb); New Zealand's own all-tackle record is 68.0kg (149.9lb), M. Hulena, Hawke's Bay, 15 January 2005. The real, well-documented southern-hemisphere-temperate species (Polyprion oxygeneios) genuinely native to New Zealand - unlike the already-shipped Wreckfish (Polyprion americanus), which this game's own Mozambique review used specifically because true Hapuku has no confirmed Mozambique range.",
    "description": "A huge, slow-growing bottom predator - New Zealand's own giant grouper-equivalent, and the real fish the already-shipped Wreckfish was named to distinguish itself from.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig",
        "deep"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "metal_jig_lure",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4e56",
        "side": "#7e848c",
        "belly": "#c4c8cc",
        "fins": "#3a3e44"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#c0c4c8"
        }
      ]
    }
  },
  {
    "id": "john_dory",
    "name": "John Dory",
    "type": "fish",
    "family": "dory",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 9.06
    },
    "_note_size": "9lb 1oz, Tim Christian, Mercury Bay, New Zealand, 2016 - IGFA all-tackle world record.",
    "description": "Flat as a coin and nearly invisible head-on, it drifts alongside baitfish until it's close enough to snap them sideways.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "minnow"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a6a50",
        "side": "#b8b098",
        "belly": "#e4dccc",
        "fins": "#8a7a5a"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1a1a1a",
          "edge": "#e8d8a0"
        }
      ]
    }
  },
  {
    "id": "bluenose",
    "name": "Bluenose",
    "type": "fish",
    "family": "warehou",
    "rarity": "rare",
    "weight": 8,
    "base_value": 18,
    "size_lb": {
      "min": 3,
      "max": 138.9
    },
    "_note_size": "63kg (138.9lb), FishBase's documented global maximum weight; New Zealand's own all-tackle record is 40.4kg (89lb). Merges the source list's Off Shore and Deep entries, the same species listed at two depth tiers. Real family Centrolophidae, shared with Blue Warehou.",
    "description": "A big-eyed deepwater predator taken well out past the shelf edge, prized enough that its market name is protected by law from being used for anything else.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig",
        "deep"
      ],
      "min_line_lb": 40
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "bucktail_jig_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "bass",
      "colours": {
        "back": "#2e4a68",
        "side": "#6a8098",
        "belly": "#c8d0d8",
        "fins": "#2a3a50"
      }
    }
  },
  {
    "id": "blue_moki",
    "name": "Blue Moki",
    "type": "fish",
    "family": "trumpeter",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 20.06
    },
    "_note_size": "9.1kg, New Zealand all-tackle record.",
    "description": "A long-snouted bottom fish that roots through gravel and kelp holdfasts for the shellfish and worms hiding underneath.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "crustacean"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a4a68",
        "side": "#7a8aa8",
        "belly": "#d0d8e0",
        "fins": "#3a4a60"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1a2030"
        }
      ]
    }
  },
  {
    "id": "trumpeter",
    "name": "Trumpeter",
    "type": "fish",
    "family": "trumpeter",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 8,
    "size_lb": {
      "min": 1,
      "max": 55.1
    },
    "_note_size": "25.0kg, FishBase's published maximum weight for Latris lineata.",
    "description": "Long-lived and slow-growing - some tagged fish are recaptured decades later, barely changed in size.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "crustacean",
        "cutbait"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "heavy_surf_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6448",
        "side": "#c0c4a0",
        "belly": "#ecead8",
        "fins": "#b8a868"
      },
      "pattern": "stripes",
      "pattern_colour": "#6a6a40"
    }
  },
  {
    "id": "red_cod",
    "name": "Red Cod",
    "type": "fish",
    "family": "morid",
    "rarity": "common",
    "weight": 80,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 6.6
    },
    "_note_size": "Typically 0.8-1.3kg; specimens to 3kg (6.6lb) documented at 80cm - the higher figure is used. Despite the name, this is not a true cod (Gadidae) but a morid (Moridae) - the same 'cod' common-name trap already caught with Hake - so it earns its own family word. Its real weight also happens to sit under the heavy rod tier's 8lb min_fish_lb floor, but this is not a Burbot-trap widen: it was already placed at mid+deep, not deep-only, on real biology grounds (Red Cod range broadly across the inshore-to-shelf gradient), so the floor was never actually at risk here.",
    "description": "Soft-fleshed and short-lived, caught in huge numbers over sand and mud - not a true cod at all, just an old sailor's name for the shape.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "worm"
      ],
      "min_line_lb": 8
    },
    "look": {
      "colours": {
        "back": "#a05a4a",
        "side": "#c88a78",
        "belly": "#ece0d8",
        "fins": "#8a4a3e"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a1a18"
        }
      ]
    }
  },
  {
    "id": "blue_warehou",
    "name": "Blue Warehou",
    "type": "fish",
    "family": "warehou",
    "rarity": "common",
    "weight": 75,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 15.4
    },
    "_note_size": "Typically 1-3kg; specimens to 7kg (15.4lb) documented.",
    "description": "A schooling pelagic fish, silver-blue and deep-bodied, that moves inshore in huge numbers on a predictable seasonal run.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "baitfish"
      ],
      "min_line_lb": 12
    },
    "look": {
      "colours": {
        "back": "#2e4a68",
        "side": "#8aa0b4",
        "belly": "#dce4ea",
        "fins": "#3a4a60"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e2a3e"
        }
      ]
    }
  },
  {
    "id": "gemfish",
    "name": "Gemfish",
    "type": "fish",
    "family": "snake_mackerel",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 24.69
    },
    "_note_size": "11.18kg (24lb 11oz), Ben Chissell, Tutukaka, New Zealand, 11 February 2019 - IGFA all-tackle world record. Merges the source list's Off Shore and Deep entries, the same species listed at two depth tiers. Real family Gempylidae, shared with the already-shipped Oilfish, Escolar and Snake Mackerel, and with Barracouta.",
    "description": "A long, silver, snake-mackerel relative that schools at the edge of the continental shelf and fights well above its weight.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a4a5a",
        "side": "#b8c0c8",
        "belly": "#e8ecee",
        "fins": "#4a5260"
      }
    }
  },
  {
    "id": "barracouta",
    "name": "Barracouta",
    "type": "fish",
    "family": "snake_mackerel",
    "rarity": "common",
    "weight": 95,
    "base_value": 3,
    "size_lb": {
      "min": 1,
      "max": 15.4
    },
    "_note_size": "Maximum recorded weight is cited as 6-7kg (13.2-15.4lb) across sources; the higher figure is used.",
    "description": "Vicious and razor-toothed, and everywhere - the fish every other predator on this coast is also trying to eat, called Snoek across the Indian Ocean under the same scientific name.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "baitfish",
        "flash"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#3a4a58",
        "side": "#a8b2ba",
        "belly": "#e4e8ea",
        "fins": "#2e3640"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#1a1e22"
        }
      ]
    }
  },
  {
    "id": "southern_bluefin_tuna",
    "name": "Southern Bluefin Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 104,
    "size_lb": {
      "min": 20,
      "max": 382.75
    },
    "_note_size": "382lb 12oz (173.6kg), Charles Baty, off White Island, New Zealand, 7 August 2022 - IGFA all-tackle world record, also the New Zealand national record. IUCN Critically Endangered - one of the most heavily overfished tuna species in the world. Clears extra_heavy's 300lb ceiling, so needs big_game power and correctly includes deep in its own depth list.",
    "description": "The most valuable fish in the ocean by weight, and one of the most endangered - New Zealand's own game-fishing grounds hold the current world record.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "minnow",
        "flash"
      ],
      "min_line_lb": 90
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1a2850",
        "side": "#8a98a8",
        "belly": "#e8ecee",
        "fins": "#3a4458"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e0c030"
        }
      ]
    }
  },
  {
    "id": "mako_shark",
    "name": "Shortfin Mako Shark",
    "type": "fish",
    "family": "shark",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 15,
      "max": 1190
    },
    "_note_size": "Real IGFA all-tackle record is 1,221lb, Luke Sweeney, Chatham, Massachusetts, USA, 21 July 2001 - clears even monster's 1200lb ceiling, capped at 1190lb the same way Sixgill Shark's, Black Marlin's and Great White Shark's records were. A cosmopolitan species and a genuine, well-documented New Zealand gamefish in its own right, not just a Massachusetts one. Same family (Lamnidae) as the already-shipped Great White Shark.",
    "description": "The fastest shark in the ocean, capable of clearing the water entirely once hooked.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a4a8a",
        "side": "#5a7aa8",
        "belly": "#f2f2f0",
        "fins": "#2a4070"
      }
    }
  },
  {
    "id": "hoki",
    "name": "Hoki",
    "type": "fish",
    "family": "hake",
    "rarity": "common",
    "weight": 100,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 13.2
    },
    "_note_size": "Maximum published weight is cited between 1.5kg and 6kg across sources; the higher figure (6kg/13.2lb) is used, disclosed given the spread in the literature. New Zealand's single largest fishery by volume.",
    "_note_taxonomy": "Genus Macruronus is placed in family Merlucciidae by FishBase, the same family as the already-shipped Cape Hake pair and the new Southern Hake below - a disclosed judgment call, the same class as this catalog's existing wahoo singleton-family call.",
    "description": "A long, silver, big-eyed fish hauled up by the trawl-load from well below the reach of any hook most anglers will ever drop.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "look": {
      "colours": {
        "back": "#4a6070",
        "side": "#b0c0c8",
        "belly": "#e8ecee",
        "fins": "#6a7a88"
      }
    }
  },
  {
    "id": "ling",
    "name": "Ling",
    "type": "fish",
    "family": "cusk_eel",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 8,
    "size_lb": {
      "min": 1,
      "max": 50.7
    },
    "_note_size": "160cm (23kg/50.7lb), the documented maximum size on the Chatham Rise. Not related to the true Ling of the Northern Hemisphere (Molva molva, family Lotidae) - this is Genypterus blacodes, family Ophidiidae, the cusk-eels.",
    "description": "An eel-shaped bottom predator with a face like a conger and flesh prized enough to be sold fresh at a premium over almost anything else on this list.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c08a6a",
        "side": "#e0b898",
        "belly": "#f0e4d8",
        "fins": "#a87050"
      },
      "pattern": "mottle",
      "pattern_colour": "#8a5a3a"
    }
  },
  {
    "id": "nz_hake",
    "name": "Hake",
    "type": "fish",
    "family": "hake",
    "rarity": "common",
    "weight": 85,
    "base_value": 3,
    "size_lb": {
      "min": 1,
      "max": 39.7
    },
    "_note_size": "Maximum size is documented as both 14kg and 18kg (39.7lb) across sources at up to 132cm - the higher figure is used, disclosed given the spread. Same genus, Merluccius, as the already-shipped Cape Hake pair - real family and genus fit.",
    "description": "A long-bodied, big-mouthed predator hauled from well below the reach of anything but a boat, sold fresh and split down the coast.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig",
        "deep"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#4a525a",
        "side": "#9aa4ac",
        "belly": "#dde2e6",
        "fins": "#3a4048"
      }
    }
  },
  {
    "id": "smooth_oreo",
    "name": "Smooth Oreo",
    "type": "fish",
    "family": "oreo",
    "rarity": "rare",
    "weight": 10,
    "base_value": 8,
    "size_lb": {
      "min": 1,
      "max": 11.02
    },
    "_note_size": "5.0kg, FishBase's published maximum weight. Clears the heavy rod tier's 8lb min_fish_lb floor with real margin, so this one stays deep-only.",
    "description": "A deep, round-bodied dory hauled from cold water on the continental slope, less angular and less spiky than its two close relatives.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a6a70",
        "side": "#a8a8ae",
        "belly": "#d0d0d4",
        "fins": "#4a4a52"
      }
    }
  },
  {
    "id": "black_oreo",
    "name": "Black Oreo",
    "type": "fish",
    "family": "oreo",
    "rarity": "rare",
    "weight": 9,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 3.3
    },
    "_note_size": "1.5kg, FishBase's published maximum weight - smaller than Smooth Oreo's own documented maximum despite Black Oreo commonly being described as the larger-bodied of the two; the published figures are used as given. Listed at mid and deep rather than deep-only since it sits under the heavy rod tier's 8lb min_fish_lb floor - the same Burbot-trap fix used elsewhere in this catalog, disclosed as a catchability compromise rather than certain biology, since this is genuinely a 600-1200m abyssal species.",
    "description": "One of New Zealand's two commercially fished oreo dories, sharper-spined and darker than its Smooth cousin, found only in the Southern Hemisphere.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "crankbait_deep_lure",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a2a30",
        "side": "#4a4a52",
        "belly": "#8a8a90",
        "fins": "#1e1e24"
      }
    }
  },
  {
    "id": "spiky_oreo",
    "name": "Spiky Oreo",
    "type": "fish",
    "family": "oreo",
    "rarity": "rare",
    "weight": 9,
    "base_value": 7,
    "size_lb": {
      "min": 0.3,
      "max": 4.4
    },
    "_note_size": "2.0kg, FishBase's published maximum weight. Listed at mid and deep rather than deep-only for the same disclosed Burbot-trap catchability compromise as Black Oreo.",
    "description": "The smallest and least-often-landed of the three oreo dories, its dorsal and pelvic spikes even more pronounced than Black Oreo's.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "crankbait_deep_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4a44",
        "side": "#8a7a70",
        "belly": "#c8bcb4",
        "fins": "#3a3230"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a2e2a"
    }
  },
  {
    "id": "serrulate_grenadier",
    "name": "Serrulate Grenadier",
    "type": "fish",
    "family": "grenadier",
    "rarity": "rare",
    "weight": 9,
    "base_value": 5,
    "size_lb": {
      "min": 0.2,
      "max": 1.5
    },
    "_note_size": "No formal weight record found, the same as the already-shipped Softhead Grenadier - scaled down from that fish's own disclosed 3lb estimate for this species' documented shorter 45cm maximum length (vs. Softhead Grenadier's roughly 60cm). Listed at mid and deep rather than deep-only for the same disclosed Burbot-trap catchability compromise. Resolves the source list's genus-only 'Rattail/Grenadier (Coryphaenoides spp.)' to Coryphaenoides serrulatus specifically - the already-shipped Softhead Grenadier is a different genus, Malacocephalus, so it is not reused here.",
    "description": "A rat-tailed deepwater fish with an oversized head and a body that tapers to almost nothing, found on the same slope grounds as the oreo dories.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6a645e",
        "side": "#9a9288",
        "belly": "#c8c2b8",
        "fins": "#4a4440"
      }
    }
  },
  {
    "id": "black_cardinalfish",
    "name": "Black Cardinalfish",
    "type": "fish",
    "family": "cardinalfish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 6.6
    },
    "_note_size": "0.8-2.5kg, typical weight range; up to 3kg (6.6lb) documented as a maximum. Can live past 100 years old. Listed at mid and deep rather than deep-only since its real weight sits under the heavy rod tier's 8lb min_fish_lb floor - the same Burbot-trap fix already used for the already-shipped Deepwater Cardinalfish, disclosed as a catchability compromise. Resolves the source list's genus-only 'Cardinalfish (Epigonus spp.)' to Epigonus telescopus specifically - the already-shipped Deepwater Cardinalfish (Epigonus idai) is documented as endemic to Mozambique, known from nowhere else, so it is not reused here.",
    "description": "A big-eyed, purplish-black deepwater fish that schools in loose clouds well off the bottom over rough ground - one of the longest-lived fish on this coast.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#2a2030",
        "side": "#4a3a52",
        "belly": "#6a5a70",
        "fins": "#2a2030"
      }
    }
  },
  {
    "id": "leafscale_gulper_shark",
    "name": "Leafscale Gulper Shark",
    "type": "fish",
    "family": "deepsea_shark",
    "rarity": "rare",
    "weight": 7,
    "base_value": 9,
    "size_lb": {
      "min": 3,
      "max": 24
    },
    "_note_size": "No formal angling record exists - like the already-shipped Gulper Shark, this deepwater species is essentially never rod-caught. FishBase gives a documented maximum length of 164cm, scaled here the same way the already-shipped Gulper Shark's own 25lb estimate was, given its near-identical 166cm maximum length. Resolves the source list's genus-only 'Deepwater Shark (Centrophorus spp.)' to Centrophorus squamosus (Leafscale Gulper Shark) specifically, rather than reusing the already-shipped Gulper Shark (Centrophorus granulosus) - that species' own documented range is a broad circumglobal band that does not specifically confirm New Zealand, where the genuinely well-documented, commercially-managed deepwater species is this one instead.",
    "description": "A slow-moving, large-eyed shark taken from well past where the sun reaches, fished commercially on the same grounds as Hoki and the Oreo dories.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4a3a",
        "side": "#7a6a58",
        "belly": "#a89a88",
        "fins": "#4a3c30"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#3aa86a"
        }
      ]
    }
  },
  {
    "id": "basketwork_eel",
    "name": "Basketwork Eel",
    "type": "fish",
    "family": "eel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 8,
    "size_lb": {
      "min": 1,
      "max": 11
    },
    "_note_size": "No formal weight record found; FishBase gives a documented maximum length of 180cm. Scaled down from the already-shipped Indo-Pacific Conger's own 15lb estimate at a comparable length, adjusted for this family's more slender cutthroat-eel body plan. Clears the heavy rod tier's 8lb floor, so stays deep-only, matching its real 183-2000m range.",
    "description": "A slender, big-eyed eel found on the continental slope far past 1,000m, named for the loosely woven look of its gill structure.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#8a7a68",
        "side": "#a89a88",
        "belly": "#d8d0c4",
        "fins": "#6a5e50"
      },
      "pattern": "chain",
      "pattern_colour": "#6a5a48"
    }
  },
  {
    "id": "lookdown_dory",
    "name": "Lookdown Dory",
    "type": "fish",
    "family": "dory",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 4,
    "size_lb": {
      "min": 0.3,
      "max": 4.4
    },
    "_note_size": "No formal weight record found; scaled from the documented common-length-to-maximum-length ratio (33cm common vs. 63cm maximum) off an average reported weight of roughly 2lb. Also called King Dory; family Cyttidae, closely related to John Dory's Zeidae, both order Zeiformes 'dories' - the shared family word is a disclosed ecological/order-level call, the same looseness this catalog already uses for shark and eel.",
    "description": "A smaller, deeper-bodied cousin of John Dory, taken from the same shelf-edge grounds a little further down.",
    "requires": {
      "locations": [
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "minnow"
      ],
      "min_line_lb": 10
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#8a8aa0",
        "side": "#c8c8d4",
        "belly": "#ecebef",
        "fins": "#9a9aaa"
      }
    }
  }
]);

defineContent("fish_nile_river_egypt.json", [
  {
    "id": "nile_perch",
    "name": "Nile Perch",
    "type": "fish",
    "family": "perch",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 9,
    "size_lb": {
      "min": 3,
      "max": 200
    },
    "description": "The Nile's apex predator, and abundant enough that introducing it to Lake Victoria wiped out most of the lake's native cichlids within a generation.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "minnow",
        "spinner"
      ],
      "min_line_lb": 45
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "football_jig_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6a6e",
        "side": "#b8c2c0",
        "belly": "#e8ecea",
        "fins": "#6e7a78"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#e0b030"
        }
      ]
    }
  },
  {
    "id": "nile_tilapia",
    "name": "Nile Tilapia",
    "type": "fish",
    "family": "cichlid",
    "rarity": "common",
    "weight": 140,
    "base_value": 3,
    "size_lb": {
      "min": 0.3,
      "max": 9.5
    },
    "description": "The most farmed fish on the planet - and long before anyone farmed it, it was already here.",
    "requires": {
      "locations": [
        "nile_river_egypt",
        "lake_malawi"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "corn",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#5b6650",
        "side": "#9aa38c",
        "belly": "#d9dccb",
        "fins": "#7a6e5e"
      },
      "pattern": "bars",
      "pattern_colour": "#4e5847",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#b84a3a"
        }
      ]
    }
  },
  {
    "id": "african_catfish",
    "name": "African Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 55,
    "base_value": 4,
    "size_lb": {
      "min": 2,
      "max": 130
    },
    "description": "Whiskered, air-gulping, and willing to eat almost anything - including, on a bad day, each other.",
    "requires": {
      "locations": [
        "nile_river_egypt",
        "lake_malawi"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "stinkbait",
        "cutbait",
        "worm",
        "crustacean"
      ],
      "min_line_lb": 30
    },
    "look": {
      "colours": {
        "back": "#3e3f36",
        "side": "#6b6a58",
        "belly": "#d6d2c2",
        "fins": "#4a4a40"
      },
      "pattern": "mottle",
      "pattern_colour": "#2c2d26"
    }
  },
  {
    "id": "tigerfish",
    "name": "Tigerfish",
    "type": "fish",
    "family": "characin",
    "rarity": "rare",
    "weight": 9,
    "base_value": 10,
    "size_lb": {
      "min": 1,
      "max": 9
    },
    "description": "Interlocking, razor teeth and a reputation for striking anything that moves - lure included, and often before the lure has even landed.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "spinner",
        "crankbait",
        "baitfish",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "football_jig_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "trout",
      "colours": {
        "back": "#5e6a72",
        "side": "#c9d0d2",
        "belly": "#eef1f1",
        "fins": "#c8462e",
        "tail": "#c03a26"
      },
      "pattern": "stripes",
      "pattern_colour": "#2a2e30"
    }
  },
  {
    "id": "electric_catfish",
    "name": "Electric Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 90,
    "size_lb": {
      "min": 10,
      "max": 51
    },
    "description": "Delivers a jolt strong enough to stun prey twice its size, and spends its days hidden in rock crevices avoiding exactly the kind of attention you're about to give it.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "worm"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "worm_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#8a7a62",
        "side": "#b7a68a",
        "belly": "#e6dccb",
        "fins": "#7a6a52"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2e2a24",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#3a3428"
        }
      ]
    }
  },
  {
    "id": "elephant_fish",
    "name": "Elephantfish",
    "type": "fish",
    "family": "mormyrid",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 9.3
    },
    "description": "Navigates muddy water with a weak electric field instead of eyesight - the long, trunk-like chin is doing more work than the eyes ever do.",
    "requires": {
      "locations": [
        "nile_river_egypt"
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
        "crustacean",
        "shrimp"
      ]
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "texas_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a332e",
        "side": "#6a5c52",
        "belly": "#a8988a",
        "fins": "#4a403a"
      }
    }
  },
  {
    "id": "giant_nile_barb",
    "name": "Giant Nile Barb",
    "type": "fish",
    "family": "carp",
    "rarity": "rare",
    "weight": 10,
    "base_value": 10,
    "size_lb": {
      "min": 2,
      "max": 15
    },
    "description": "A river carp built at scale, running upstream in a flood-season push that only lasts a few weeks a year.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "seasons": [
        "summer",
        "fall"
      ],
      "bait_tags": [
        "dough",
        "corn",
        "worm",
        "crustacean"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sweet_corn_bait",
      "rig": "slip_sinker_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5c6248",
        "side": "#b4b08a",
        "belly": "#e6e2cc",
        "fins": "#8c7a5a"
      }
    }
  },
  {
    "id": "african_barb",
    "name": "African Barb",
    "type": "fish",
    "family": "carp",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 1.8
    },
    "description": "A small, hardy generalist that's everywhere and eats everything - the Nile's answer to the minnow.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "dough",
        "corn"
      ]
    },
    "look": {
      "colours": {
        "back": "#7a7e64",
        "side": "#c8c6b0",
        "belly": "#ecebe0",
        "fins": "#b0a07a"
      },
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#2a2a26"
        }
      ]
    }
  },
  {
    "id": "african_knifefish",
    "name": "African Knifefish",
    "type": "fish",
    "family": "knifefish",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 5,
    "size_lb": {
      "min": 0.1,
      "max": 1
    },
    "description": "Swims by rippling one long fin down its whole underside - backward as easily as forward.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "perfect_setup": {
      "bait": "maggots_bait",
      "rig": "finesse_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3e3a30",
        "side": "#7a6e5a",
        "belly": "#b8ac94",
        "fins": "#5a5040"
      },
      "pattern": "mottle",
      "pattern_colour": "#2c2820"
    }
  },
  {
    "id": "bagrus_catfish",
    "name": "Bagrus Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 8,
    "size_lb": {
      "min": 3,
      "max": 77
    },
    "description": "Known locally as semutundu - an important commercial catch wherever it turns up, but never in the numbers of its smaller cousins.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "minnow"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5a5e60",
        "side": "#9ea4a4",
        "belly": "#e4e6e2",
        "fins": "#6e7270"
      },
      "pattern": "small_spots",
      "pattern_colour": "#33373a"
    }
  },
  {
    "id": "squeaker_catfish",
    "name": "Squeaker Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 32,
    "base_value": 5,
    "size_lb": {
      "min": 0.2,
      "max": 2
    },
    "description": "Named for the sound it makes rubbing its pectoral spines - you'll hear it in your hand before you understand why it's called that.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect",
        "shrimp"
      ]
    },
    "perfect_setup": {
      "bait": "crickets_bait",
      "rig": "river_float_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#6e5e48",
        "side": "#b5a483",
        "belly": "#e8dfcc",
        "fins": "#8a7a5e"
      },
      "pattern": "spots",
      "pattern_colour": "#3a3024"
    }
  },
  {
    "id": "upside_down_catfish",
    "name": "Upside-Down Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 135,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.3
    },
    "description": "Spends most of its life swimming belly-up, which turns out to be the correct orientation for feeding off the underside of things.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#8a7a5e",
        "side": "#a8987a",
        "belly": "#3a3226",
        "fins": "#7a6a50"
      },
      "pattern": "spots",
      "pattern_colour": "#3c3226"
    }
  },
  {
    "id": "sharptooth_catfish",
    "name": "Sharptooth Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 58,
    "base_value": 3,
    "size_lb": {
      "min": 2,
      "max": 33
    },
    "description": "A close cousin of the more famous African Catfish, sharing the same taste for anything it can fit in its mouth.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "stinkbait",
        "cutbait",
        "worm"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#4e4c3e",
        "side": "#7c785e",
        "belly": "#dcd6c4",
        "fins": "#565442"
      },
      "pattern": "mottle",
      "pattern_colour": "#363429"
    }
  },
  {
    "id": "vundu_catfish",
    "name": "Vundu Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "legendary",
    "weight": 0.8,
    "base_value": 104,
    "size_lb": {
      "min": 20,
      "max": 121
    },
    "description": "The largest true catfish in this stretch of river, and one that prefers the deep, still pools nobody bothers to check.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "dusk",
        "night"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait",
        "minnow"
      ],
      "min_line_lb": 50
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#464a4c",
        "side": "#7a7e7c",
        "belly": "#d8d8d0",
        "fins": "#4e5250"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2a2c2c"
    }
  },
  {
    "id": "african_butter_catfish",
    "name": "African Butter Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 120,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.55
    },
    "description": "Travels in tight schools near the surface, silver flashes that scatter the instant a shadow crosses the water.",
    "requires": {
      "locations": [
        "nile_river_egypt"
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
    },
    "look": {
      "colours": {
        "back": "#8a8c84",
        "side": "#d4d6ce",
        "belly": "#f0f0ea",
        "fins": "#b0b2aa"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2e302e"
        }
      ]
    }
  },
  {
    "id": "african_glass_catfish",
    "name": "African Glass Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 125,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.2
    },
    "description": "Nearly see-through, and never alone - where there's one, there are usually thirty more just out of sight.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#b8c0b8",
        "side": "#dfe5df",
        "belly": "#f1f4f0",
        "fins": "#cfd6cf"
      },
      "pattern": "stripes",
      "pattern_colour": "#5a6260",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#3e4644"
        }
      ]
    }
  },
  {
    "id": "african_pike",
    "name": "African Pike",
    "type": "fish",
    "family": "characin",
    "rarity": "rare",
    "weight": 9,
    "base_value": 10,
    "size_lb": {
      "min": 1,
      "max": 9
    },
    "description": "An ambush predator built like a spear, with a bite to match its name even though it isn't related to a real pike at all.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "crankbait",
        "spinner",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "crankbait_deep_lure",
      "rig": "river_float_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "pike",
      "colours": {
        "back": "#5a5c3e",
        "side": "#a8a07a",
        "belly": "#e2dcc4",
        "fins": "#a0503a"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3a3a2a"
    }
  },
  {
    "id": "bichir",
    "name": "Bichir",
    "type": "fish",
    "family": "primitive",
    "rarity": "rare",
    "weight": 8,
    "base_value": 7.5,
    "size_lb": {
      "min": 1,
      "max": 6
    },
    "description": "An armored, air-breathing throwback that looks like it swam straight out of the fossil record - because it basically did.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "minnow"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "lure": "fluke_lure",
      "rig": "texas_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#4a4c34",
        "side": "#7e7c56",
        "belly": "#d8cfa8",
        "fins": "#5e5c40"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2e20"
    }
  },
  {
    "id": "senegal_bichir",
    "name": "Senegal Bichir",
    "type": "fish",
    "family": "primitive",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 4
    },
    "description": "The smallest and most common of the river's living fossils - still built like something out of the Paleozoic.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "worm",
        "cutbait"
      ]
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#7a7a6a",
        "side": "#a9a894",
        "belly": "#e2ddc6",
        "fins": "#8e8c78"
      }
    }
  },
  {
    "id": "marbled_lungfish",
    "name": "Marbled Lungfish",
    "type": "fish",
    "family": "primitive",
    "rarity": "rare",
    "weight": 7,
    "base_value": 11,
    "size_lb": {
      "min": 5,
      "max": 37
    },
    "description": "Breathes air, burrows into mud to survive the dry season, and can outlast a drought that kills everything else sharing its pool.",
    "requires": {
      "locations": [
        "nile_river_egypt"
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
        "cutbait",
        "crustacean"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "soft_crawfish_lure",
      "rig": "swimbait_hook_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "eel",
      "colours": {
        "back": "#5a5a46",
        "side": "#8a8668",
        "belly": "#d4cbb2",
        "fins": "#6a6650"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2e22"
    }
  },
  {
    "id": "african_lungfish",
    "name": "African Lungfish",
    "type": "fish",
    "family": "primitive",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 4,
    "size_lb": {
      "min": 1,
      "max": 8.8
    },
    "description": "A smaller cousin of the marbled lungfish, with the same trick for surviving a river that isn't always there.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "cutbait",
        "crustacean"
      ]
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "finesse_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "eel",
      "colours": {
        "back": "#6a5e4a",
        "side": "#9a8c70",
        "belly": "#d8ccb2",
        "fins": "#7a6c56"
      },
      "pattern": "spots",
      "pattern_colour": "#3c3428"
    }
  },
  {
    "id": "redbelly_tilapia",
    "name": "Redbelly Tilapia",
    "type": "fish",
    "family": "cichlid",
    "rarity": "common",
    "weight": 110,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.66
    },
    "description": "A hardy, fast-breeding cichlid that turns up in nearly every quiet backwater along the river.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "corn",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#4e5a46",
        "side": "#8a9478",
        "belly": "#c44a32",
        "fins": "#5a6450"
      },
      "pattern": "bars",
      "pattern_colour": "#3e4838",
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#c8442c"
        },
        {
          "type": "tail_spot",
          "colour": "#2e2e28"
        }
      ]
    }
  },
  {
    "id": "mango_tilapia",
    "name": "Mango Tilapia",
    "type": "fish",
    "family": "cichlid",
    "rarity": "common",
    "weight": 95,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 3.5
    },
    "description": "Mouthbroods its young the way most tilapia do, and turns up often enough that nobody here calls it special.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "dough",
        "bread",
        "corn",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a7056",
        "side": "#b0b494",
        "belly": "#e4e2cc",
        "fins": "#8a8a6a"
      },
      "marks": [
        {
          "type": "ear_spot",
          "colour": "#2e2e28"
        }
      ]
    }
  },
  {
    "id": "nile_mormyrid",
    "name": "Nile Mormyrid",
    "type": "fish",
    "family": "mormyrid",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.4
    },
    "description": "A small relative of the elephantfish, using the same weak electric sense to find food in water too murky to see through.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a5048",
        "side": "#8e8274",
        "belly": "#c6baaa",
        "fins": "#6e6458"
      },
      "pattern": "bars",
      "pattern_colour": "#3e3630"
    }
  },
  {
    "id": "african_arowana",
    "name": "African Arowana",
    "type": "fish",
    "family": "primitive",
    "rarity": "rare",
    "weight": 8,
    "base_value": 12,
    "size_lb": {
      "min": 3,
      "max": 22
    },
    "description": "Builds a floating nest of plant matter and guards it fiercely - a genuine living fossil that hasn't changed much in millions of years.",
    "requires": {
      "locations": [
        "nile_river_egypt"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "cutbait",
        "insect"
      ],
      "min_line_lb": 18
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "lure": "streamer_lure",
      "rig": "texas_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#5e5a3c",
        "side": "#9a9470",
        "belly": "#d8d2b8",
        "fins": "#6e6a4c"
      },
      "pattern": "chain",
      "pattern_colour": "#4a4630"
    }
  }
]);

defineContent("fish_offshore_wreck.json", [
  {
    "id": "red_grouper",
    "name": "Red Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 4,
      "max": 40
    },
    "description": "Sits in a hole and pulls straight down. Winning is a matter of the first three seconds.",
    "requires": {
      "locations": [
        "offshore_wreck",
        "key_west_florida"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig",
        "deep"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#7a3e32",
        "side": "#a85a48",
        "belly": "#e2c0b0",
        "fins": "#8a4a3c"
      },
      "pattern": "mottle",
      "pattern_colour": "#e8d8d0",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a3a5a"
        }
      ]
    }
  },
  {
    "id": "almaco_jack",
    "name": "Almaco Jack",
    "type": "fish",
    "family": "jack",
    "rarity": "rare",
    "weight": 11,
    "base_value": 10,
    "size_lb": {
      "min": 5,
      "max": 35
    },
    "description": "Comes up out of the blue in a wolf pack and takes whatever is nearest.",
    "requires": {
      "locations": [
        "offshore_wreck",
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "flash",
        "jig",
        "baitfish",
        "spoon"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4e48",
        "side": "#9a8c80",
        "belly": "#dcd2c8",
        "fins": "#6a5850"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#c0a060"
        },
        {
          "type": "fin_edge",
          "colour": "#e8e0d8"
        }
      ]
    }
  },
  {
    "id": "goliath_grouper",
    "name": "Goliath Grouper",
    "type": "fish",
    "family": "grouper",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 104,
    "size_lb": {
      "min": 80,
      "max": 250
    },
    "fight_override": {
      "stamina": 18,
      "stamina_recovery_rate": 1.2
    },
    "description": "A fish the size of a car door. It does not run. It simply goes down, and you go with it.",
    "requires": {
      "locations": [
        "offshore_wreck",
        "key_west_florida"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "deep"
      ],
      "min_line_lb": 80
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a5236",
        "side": "#8a7e58",
        "belly": "#c8bc98",
        "fins": "#4e4630"
      },
      "pattern": "mottle",
      "pattern_colour": "#2e2a1e"
    }
  }
]);

defineContent("fish_osaka_bay.json", [
  {
    "id": "amberjack",
    "name": "Greater Amberjack",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 29,
    "base_value": 7.5,
    "size_lb": {
      "min": 10,
      "max": 70
    },
    "description": "Reef donkey. Dives straight back down into the wreck the second it feels the hook.",
    "requires": {
      "locations": [
        "offshore_wreck",
        "osaka_bay",
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "cutbait",
        "flash"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5c5a3e",
        "side": "#b9b49a",
        "belly": "#eeeae0",
        "fins": "#b39a3c"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#c9a640"
        },
        {
          "type": "fin_edge",
          "colour": "#d8b54a"
        }
      ]
    }
  },
  {
    "id": "swordfish",
    "name": "Broadbill Swordfish",
    "type": "fish",
    "family": "billfish",
    "rarity": "mythic",
    "weight": 0.25,
    "base_value": 250,
    "size_lb": {
      "min": 60,
      "max": 260
    },
    "description": "Comes up from a thousand feet in the dark to feed, and goes back down with your whole rig.",
    "requires": {
      "locations": [
        "offshore_wreck",
        "osaka_bay",
        "key_west_florida",
        "new_zealand"
      ],
      "depth": [
        "deep"
      ],
      "time": [
        "night"
      ],
      "bait_tags": [
        "baitfish",
        "deep",
        "saltwater"
      ],
      "min_line_lb": 80,
      "max_line_visibility": 3
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "billfish",
      "colours": {
        "back": "#2e2a33",
        "side": "#6c6670",
        "belly": "#d9d6d4",
        "fins": "#3a3540"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#1a1f2a"
        }
      ]
    }
  },
  {
    "id": "suzuki",
    "name": "Japanese Sea Bass / Suzuki",
    "type": "fish",
    "family": "seabass",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 20.7
    },
    "description": "Prized as much for the name change as the fish - Japanese anglers call it something different at every size it grows into.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "spinner",
        "jig"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "rig": "slip_bobber_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#4b5560",
        "side": "#b4bcc2",
        "belly": "#eef0f0",
        "fins": "#7b8590"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#5e6870"
        }
      ]
    }
  },
  {
    "id": "kurodai",
    "name": "Japanese Black Seabream / Kurodai",
    "type": "fish",
    "family": "porgy",
    "rarity": "common",
    "weight": 60,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 7.05
    },
    "description": "Wary and omnivorous enough to take sweet corn off a hook, a real technique Japanese anglers swear by.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "dough",
        "corn"
      ]
    },
    "look": {
      "colours": {
        "back": "#2c3036",
        "side": "#55606a",
        "belly": "#a8adb0",
        "fins": "#2a2e33"
      },
      "pattern": "bars",
      "pattern_colour": "#3b4148",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#1b1d20"
        }
      ]
    }
  },
  {
    "id": "mebaru",
    "name": "Japanese Rockfish / Mebaru",
    "type": "fish",
    "family": "rockfish",
    "rarity": "common",
    "weight": 70,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 1.76
    },
    "description": "Big-eyed and rock-bound, out hunting the breakwater at first light.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "minnow"
      ]
    },
    "look": {
      "colours": {
        "back": "#3d3a30",
        "side": "#7b7058",
        "belly": "#c9bfa6",
        "fins": "#5a5040"
      },
      "pattern": "mottle",
      "pattern_colour": "#2f2b22",
      "marks": [
        {
          "type": "eye",
          "colour": "#c9b260"
        }
      ]
    }
  },
  {
    "id": "ainame",
    "name": "Fat Greenling / Ainame",
    "type": "fish",
    "family": "greenling",
    "rarity": "common",
    "weight": 65,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 5.3
    },
    "description": "Sedentary and territorial over one patch of rock its whole life.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "crustacean",
        "jig"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a4630",
        "side": "#9a7a4e",
        "belly": "#d8c8a0",
        "fins": "#7a5c3a"
      },
      "pattern": "mottle",
      "pattern_colour": "#3e2e1e",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#c8b890"
        }
      ]
    }
  },
  {
    "id": "hirame",
    "name": "Japanese Flounder / Hirame",
    "type": "fish",
    "family": "flatfish",
    "rarity": "uncommon",
    "weight": 35,
    "base_value": 5,
    "size_lb": {
      "min": 0.5,
      "max": 20.1
    },
    "description": "Lies flat on the sand with both eyes on top, ambushing anything that swims over it. The biggest wild ones, over 4kg, earn the nickname 'zabuton hirame' - cushion flounder.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "minnow",
        "baitfish",
        "jig"
      ]
    },
    "perfect_setup": {
      "bait": "leeches_bait",
      "rig": "split_shot_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#5e5440",
        "side": "#7e7058",
        "belly": "#f2efe6",
        "fins": "#6a5e48"
      },
      "pattern": "small_spots",
      "pattern_colour": "#3c3428"
    }
  },
  {
    "id": "kisu",
    "name": "Japanese Whiting / Kisu",
    "type": "fish",
    "family": "whiting",
    "rarity": "common",
    "weight": 90,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.4
    },
    "description": "Small, silver, and so common off sandy beaches that it's most children's first saltwater catch.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#c8bf96",
        "side": "#e2dccb",
        "belly": "#f6f3ec",
        "fins": "#e0d6b0"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#b9ae86"
        }
      ]
    }
  },
  {
    "id": "japanese_halfbeak",
    "name": "Japanese Halfbeak",
    "type": "fish",
    "family": "halfbeak",
    "rarity": "common",
    "weight": 75,
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.9
    },
    "description": "The lower jaw runs out twice as far as the upper one, built for skimming the surface film.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ],
      "bait_tags": [
        "worm",
        "insect"
      ]
    },
    "look": {
      "colours": {
        "back": "#3d6a6a",
        "side": "#c8d6d6",
        "belly": "#f4f6f6",
        "fins": "#9fb2b2"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#a7bcc0"
        },
        {
          "type": "tail_tip",
          "colour": "#d0453a"
        }
      ]
    }
  },
  {
    "id": "saba",
    "name": "Japanese Mackerel / Saba",
    "type": "fish",
    "family": "mackerel",
    "rarity": "common",
    "weight": 55,
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 3.5
    },
    "description": "Runs in numbers thick enough to darken the water, and spoils fast enough that it's eaten same-day or not at all.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "spoon",
        "jig",
        "flash",
        "minnow"
      ]
    },
    "look": {
      "colours": {
        "back": "#1f5a5a",
        "side": "#a9c0c4",
        "belly": "#f0f2f2",
        "fins": "#6e8a8c"
      },
      "pattern": "squiggles",
      "pattern_colour": "#123a3e"
    }
  },
  {
    "id": "aji",
    "name": "Japanese Jack Mackerel / Aji",
    "type": "fish",
    "family": "jack",
    "rarity": "common",
    "weight": 60,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 2.9
    },
    "description": "The bread-and-butter catch off every pier in the bay, and the reason sabiki rigs exist.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "jig",
        "spinner",
        "minnow",
        "flash"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a7270",
        "side": "#bfc8c4",
        "belly": "#f2f2ea",
        "fins": "#c9c08a"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#d6cc96"
        },
        {
          "type": "shoulder_spot",
          "colour": "#2a2e30"
        }
      ]
    }
  },
  {
    "id": "buri",
    "name": "Japanese Amberjack / Buri",
    "type": "fish",
    "family": "jack",
    "rarity": "uncommon",
    "weight": 28,
    "base_value": 8,
    "size_lb": {
      "min": 2,
      "max": 88.2
    },
    "_note_size": "40.0kg is FishBase's published max weight, the more authoritative figure over the lower IGFA sport-record.",
    "description": "Called something different at every stage of growth, and the fish behind more farmed sashimi than any other species in Japan.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "jig",
        "minnow",
        "baitfish",
        "spoon"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "rig": "river_float_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#31506c",
        "side": "#b8c2c8",
        "belly": "#f0f2f2",
        "fins": "#c4b25c"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d8c050"
        }
      ]
    }
  },
  {
    "id": "bluefin_tuna",
    "name": "Pacific Bluefin Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "legendary",
    "weight": 0.7,
    "base_value": 104,
    "size_lb": {
      "min": 40,
      "max": 907.4
    },
    "_note_size": "907lb 6oz, Donna Pascoe, Three Kings, New Zealand, 2014 - the IGFA all-tackle record. Not caught in Japan, but used directly since Pacific Bluefin is one genuinely interconnected migratory population, not a case needing venue-specific trimming.",
    "description": "Near Threatened, and still recovering from under 5% of its original biomass. Runs the whole width of the Pacific in a single migration.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "cutbait",
        "jig",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "lure": "heavy_casting_jig_lure",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#13234a",
        "side": "#9aa6b6",
        "belly": "#e8ecee",
        "fins": "#3a4560",
        "tail": "#2a3550"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#d4c050"
        },
        {
          "type": "belly_blush",
          "colour": "#c8d0d8"
        }
      ]
    }
  },
  {
    "id": "yellowfin_tuna",
    "name": "Yellowfin Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "legendary",
    "weight": 0.65,
    "base_value": 104,
    "size_lb": {
      "min": 15,
      "max": 427
    },
    "_note_size": "427lb, Mike Livingston, Cabo San Lucas, 2012 - IGFA all-tackle record.",
    "description": "Bright-finned and built for speed, and the tuna behind most of the world's sashimi counters.",
    "requires": {
      "locations": [
        "osaka_bay",
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "jig",
        "flash",
        "saltwater"
      ],
      "min_line_lb": 60
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "lure": "heavy_casting_jig_lure",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1a2d58",
        "side": "#a8b2c0",
        "belly": "#eef0f2",
        "fins": "#e8c22a"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#e0c040"
        },
        {
          "type": "fin_edge",
          "colour": "#f0d030"
        }
      ]
    }
  },
  {
    "id": "albacore_tuna",
    "name": "Albacore Tuna",
    "type": "fish",
    "family": "tuna",
    "rarity": "rare",
    "weight": 10,
    "base_value": 16,
    "size_lb": {
      "min": 3,
      "max": 88
    },
    "description": "Long-finned and pale-fleshed, canned more than any other tuna on Earth.",
    "requires": {
      "locations": [
        "osaka_bay",
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "flash",
        "minnow"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "lure": "saltwater_clouser_lure",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#22305a",
        "side": "#9fa8b8",
        "belly": "#eceef2",
        "fins": "#4a5470"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#f0f0f0"
        },
        {
          "type": "tail_tip",
          "colour": "#f4f4f4"
        }
      ]
    }
  },
  {
    "id": "skipjack_tuna",
    "name": "Skipjack Tuna / Bonito",
    "type": "fish",
    "family": "tuna",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 9,
    "size_lb": {
      "min": 2,
      "max": 46.3
    },
    "description": "Fast, small, and the tuna behind katsuobushi - the shaved bonito flakes on every bowl of dashi.",
    "requires": {
      "locations": [
        "osaka_bay",
        "key_west_florida",
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "minnow"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2a2f5a",
        "side": "#b0b6c4",
        "belly": "#eef0f2",
        "fins": "#4a5068"
      },
      "pattern": "stripes",
      "pattern_colour": "#3c4258"
    }
  },
  {
    "id": "japanese_spanish_mackerel",
    "name": "Japanese Spanish Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "rare",
    "weight": 12,
    "base_value": 9,
    "size_lb": {
      "min": 1,
      "max": 23.3
    },
    "description": "Near Threatened from decades of heavy fishing pressure across its range.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "spoon",
        "flash",
        "minnow",
        "jig"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "lure": "saltwater_clouser_lure",
      "rig": "sabiki_fish_finder_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#3a5878",
        "side": "#bcc6cc",
        "belly": "#eef0f2",
        "fins": "#6a7a88"
      },
      "pattern": "spots",
      "pattern_colour": "#4a6070"
    }
  },
  {
    "id": "blue_marlin",
    "name": "Blue Marlin",
    "type": "fish",
    "family": "billfish",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 104,
    "size_lb": {
      "min": 50,
      "max": 1150
    },
    "_note_size": "The real IGFA all-tackle record (1,376lb, Jay de Beaubien, Hawaii, 1982) clears monster's 1200lb ceiling - capped here the same way Beluga Sturgeon's real record was, rather than transcribed.",
    "description": "Cobalt-backed and built to outrun anything in the water, including the boat.",
    "requires": {
      "locations": [
        "osaka_bay",
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "baitfish",
        "cutbait",
        "flash",
        "saltwater"
      ],
      "min_line_lb": 100
    },
    "perfect_setup": {
      "bait": "mackerel_strip_bait",
      "lure": "soft_eel_lure",
      "rig": "stand_up_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#14286a",
        "side": "#7c8ec0",
        "belly": "#eef0f4",
        "fins": "#203070"
      },
      "pattern": "bars",
      "pattern_colour": "#5c84c8"
    }
  },
  {
    "id": "mahi_mahi",
    "name": "Mahi-Mahi",
    "type": "fish",
    "family": "dolphinfish",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 9,
    "size_lb": {
      "min": 3,
      "max": 88
    },
    "description": "Grows faster than almost any fish in the sea, and loses its color within minutes of coming aboard.",
    "requires": {
      "locations": [
        "osaka_bay",
        "key_west_florida",
        "mozambique"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "jig",
        "spoon",
        "flash",
        "baitfish"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#1f8a6a",
        "side": "#d8c63a",
        "belly": "#f2e48a",
        "fins": "#3a9ad0"
      },
      "pattern": "small_spots",
      "pattern_colour": "#2a6aa0"
    }
  },
  {
    "id": "japanese_sardine",
    "name": "Japanese Sardine",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 130,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.22
    },
    "description": "Schools by the million, and everything bigger in the bay eats it.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "dough",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#2a5a7a",
        "side": "#c4ccd2",
        "belly": "#f2f4f4",
        "fins": "#9aa6ae"
      },
      "pattern": "spots",
      "pattern_colour": "#1e2a34"
    }
  },
  {
    "id": "madai",
    "name": "Red Seabream / Madai",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 25.6
    },
    "_note_size": "11.60kg, Kashima Nada, Ibaraki, August 2020 - Japan's own national game-fishing record.",
    "description": "Served whole at New Year and weddings alike - the fish of celebration in Japan.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm",
        "jig"
      ],
      "min_line_lb": 20
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#c8504e",
        "side": "#e88a84",
        "belly": "#f6dcd6",
        "fins": "#e47a70"
      },
      "pattern": "small_spots",
      "pattern_colour": "#5ab4d8",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2a3a48"
        }
      ]
    }
  },
  {
    "id": "amadai",
    "name": "Horsehead Tilefish / Amadai",
    "type": "fish",
    "family": "tilefish",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 2.9
    },
    "description": "Digs a burrow in soft sand and rarely strays far from the door.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid"
      ],
      "bait_tags": [
        "worm",
        "shrimp",
        "crustacean"
      ]
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "texas_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#d47048",
        "side": "#ec9c78",
        "belly": "#f6e2d0",
        "fins": "#e8b860"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c0c0b0"
        },
        {
          "type": "fin_edge",
          "colour": "#e8d070"
        }
      ]
    }
  },
  {
    "id": "pacific_cod",
    "name": "Pacific Cod",
    "type": "fish",
    "family": "cod",
    "rarity": "common",
    "weight": 50,
    "base_value": 4,
    "size_lb": {
      "min": 2,
      "max": 50
    },
    "description": "A cold-water bottom feeder that will eat almost anything that fits in its mouth.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "worm",
        "jig",
        "baitfish"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#6a6046",
        "side": "#a49a78",
        "belly": "#ece6d4",
        "fins": "#7c7258"
      },
      "pattern": "small_spots",
      "pattern_colour": "#4e4632",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#e8e0c8"
        }
      ]
    }
  },
  {
    "id": "walleye_pollock",
    "name": "Walleye Pollock",
    "type": "fish",
    "family": "cod",
    "rarity": "common",
    "weight": 60,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 8.6
    },
    "_note_size": "IUCN lists this species Near Threatened, driven by one historically-collapsed Aleutian Basin stock - but it remains one of the most heavily and sustainably fished whitefish on Earth elsewhere in its range, hence common rather than rare here.",
    "description": "The single most-landed whitefish in the world, and the fish behind most imitation crab.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "jig",
        "minnow",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#4e5a40",
        "side": "#a8ac90",
        "belly": "#eceae0",
        "fins": "#6a7058"
      },
      "pattern": "mottle",
      "pattern_colour": "#5e6448",
      "marks": [
        {
          "type": "eye",
          "colour": "#bfc4b0"
        }
      ]
    }
  },
  {
    "id": "tachiuo",
    "name": "Japanese Hairtail / Tachiuo",
    "type": "fish",
    "family": "hairtail",
    "rarity": "common",
    "weight": 55,
    "base_value": 3,
    "size_lb": {
      "min": 0.5,
      "max": 13.2
    },
    "_note_size": "Paired with Trichiurus japonicus specifically - a real, distinct species resolved from Japanese specimens, not the circumglobal T. lepturus 'Largehead Hairtail' the English name usually points to.",
    "description": "A blade of silver over two meters long and barely wider than a hand, hunting head-up in the water column at dusk.",
    "requires": {
      "locations": [
        "osaka_bay"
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
        "baitfish",
        "jig",
        "flash"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#a8b2be",
        "side": "#dfe4ea",
        "belly": "#f6f8fa",
        "fins": "#c0c8d0"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#d8dce0"
        }
      ]
    }
  },
  {
    "id": "kinmedai",
    "name": "Alfonsino",
    "type": "fish",
    "family": "alfonsino",
    "rarity": "rare",
    "weight": 10,
    "base_value": 8,
    "size_lb": {
      "min": 0.5,
      "max": 8.8
    },
    "_note_size": "4.0kg, FishBase's published max weight. Given at mid+deep rather than deep-only, both for the real range (25-1250m, usually 400-600m) and because 8.8lb clears the heavy rod tier's 8lb floor with only real margin.",
    "description": "Bright red and huge-eyed, hauled up from hundreds of meters down for New Year's sushi.",
    "requires": {
      "locations": [
        "osaka_bay",
        "mozambique",
        "new_zealand"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "cutbait",
        "jig"
      ],
      "min_line_lb": 6
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "lure": "saltwater_shrimp_fly_lure",
      "rig": "deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c82a2a",
        "side": "#e05040",
        "belly": "#f0a090",
        "fins": "#d83a30"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#d8b030"
        }
      ]
    }
  },
  {
    "id": "sablefish",
    "name": "Sablefish / Gindara",
    "type": "fish",
    "family": "sablefish",
    "rarity": "uncommon",
    "weight": 25,
    "base_value": 8,
    "size_lb": {
      "min": 2,
      "max": 55.1
    },
    "_note_size": "Corrected from the source list's 'Longspine Sablefish' - no such species or qualifier exists in Anoplopomatidae (only two species total worldwide). Plain sablefish's own range genuinely reaches southern Japan.",
    "description": "Black-skinned and buttery, best known in Japan marinated in miso as gindara.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "jig",
        "worm"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#1c1e22",
        "side": "#3a3e44",
        "belly": "#8a8e92",
        "fins": "#26282c"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#5a5e64"
        }
      ]
    }
  },
  {
    "id": "akamutsu",
    "name": "Blackthroat Seaperch / Akamutsu",
    "type": "fish",
    "family": "seaperch",
    "rarity": "rare",
    "weight": 9,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 5
    },
    "_note_size": "No formal max-weight record was found; weight uses Mebaru's (Sebastes inermis, 35.9cm/800g) own published regression against this species' own 40-60cm length range.",
    "description": "The black lining of its throat gives it away when the mouth opens - the rest of the fish is bright rose-red.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "jig"
      ],
      "min_line_lb": 6
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c04a54",
        "side": "#e07c80",
        "belly": "#f4d0d0",
        "fins": "#d06a70"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#2a2a30"
        },
        {
          "type": "fin_edge",
          "colour": "#e8a0a0"
        }
      ]
    }
  },
  {
    "id": "silver_scabbardfish",
    "name": "Silver Scabbardfish",
    "type": "fish",
    "family": "hairtail",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 17.6
    },
    "_note_size": "Replaces the source list's unverifiable 'Japanese Scabbardfish (Lepidopus japonicus)', which does not appear in FishBase, WoRMS or Eschmeyer's Catalog under that name. Lepidopus caudatus is real and FishBase explicitly documents it reaching Japan.",
    "description": "Ribbon-bodied and silver, close enough in shape to Tachiuo to share a family, just from deeper water.",
    "requires": {
      "locations": [
        "osaka_bay",
        "mozambique"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 12
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#b8c0c8",
        "side": "#e6eaee",
        "belly": "#f8fafc",
        "fins": "#a0a8b0"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#d0d6da"
        }
      ]
    }
  },
  {
    "id": "japanese_butterfish",
    "name": "Japanese Butterfish",
    "type": "fish",
    "family": "butterfish",
    "rarity": "uncommon",
    "weight": 24,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 22.5
    },
    "description": "Also called Pacific barrelfish - round-bodied and rich enough to earn the name.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "jig",
        "shrimp"
      ],
      "min_line_lb": 14
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a4e5e",
        "side": "#8c90a0",
        "belly": "#d0d0d8",
        "fins": "#555a6a"
      }
    }
  },
  {
    "id": "pacific_armorhead",
    "name": "Pacific Armorhead",
    "type": "fish",
    "family": "armorhead",
    "rarity": "rare",
    "weight": 8,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 2.6
    },
    "_note_size": "Corrected to Pentaceros wheeleri, the real Japan-adjacent species (Emperor Seamounts) - the source list's Pseudopentaceros richardsoni is a Southern Hemisphere species with no Japan record at all. Given at mid+deep: juveniles are genuinely epipelagic before settling on seamounts as adults.",
    "description": "Boom-and-bust by nature - dense, unpredictable aggregations on seamounts that collapsed under 1970s-80s trawling and still haven't fully recovered.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "jig",
        "minnow"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "lure": "jerk_shad_lure",
      "rig": "heavy_bait_rig",
      "depth": "deep"
    },
    "look": {
      "shape": "dory",
      "colours": {
        "back": "#5a5850",
        "side": "#8a8678",
        "belly": "#d8d2c0",
        "fins": "#4a463e"
      },
      "pattern": "mottle",
      "pattern_colour": "#3a3830"
    }
  },
  {
    "id": "greeneye",
    "name": "Big-eyed Greeneye",
    "type": "fish",
    "family": "greeneye",
    "rarity": "common",
    "weight": 100,
    "base_value": 2,
    "size_lb": {
      "min": 0.05,
      "max": 0.3
    },
    "_note_size": "Real depth citation (300-350m) is narrower than this venue's other mid+deep fish - kept mid+deep rather than excluded or deep-only (which would be mechanically uncatchable at 0.3lb).",
    "description": "Named for its eyes, which glow green in a diver's light. Bathydemersal and rarely seen alive.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "worm",
        "minnow"
      ]
    },
    "look": {
      "colours": {
        "back": "#7a7a5e",
        "side": "#c0bea8",
        "belly": "#ece8de",
        "fins": "#a8a690"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#4ad08a"
        }
      ]
    }
  },
  {
    "id": "deep_sea_smelt",
    "name": "Deep-sea Smelt",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 120,
    "base_value": 2,
    "size_lb": {
      "min": 0.02,
      "max": 0.15
    },
    "description": "Barely bigger than a finger, and a staple in the diet of everything larger down here.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "dough",
        "insect",
        "shrimp"
      ]
    },
    "look": {
      "colours": {
        "back": "#6a6e74",
        "side": "#c8ccd0",
        "belly": "#f0f2f2",
        "fins": "#a0a4a8"
      },
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#d0d6da"
        }
      ]
    }
  },
  {
    "id": "broadbanded_thornyhead",
    "name": "Broadbanded Thornyhead",
    "type": "fish",
    "family": "thornyhead",
    "rarity": "rare",
    "weight": 8,
    "base_value": 6,
    "size_lb": {
      "min": 0.3,
      "max": 3.5
    },
    "_note_size": "Stands in for the source list's generic 'Deep-sea Rockfish (Sebastolobus spp.)' - Sebastolobus macrochir is the real single species documented specifically off Japan (Sagami Bay to the Kuril Islands), unlike S. alascanus/altivelis, which are North American Pacific species. No formal weight record found; estimated via Mebaru's own regression. Its real depth range (257-1537m) is deeper than this venue's other mid+deep fish.",
    "description": "Spine-crowned and slow-growing, hauled up from well past where sunlight reaches.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "shrimp",
        "jig"
      ]
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "metal_jig_lure",
      "rig": "electric_deep_drop_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#b03a30",
        "side": "#d8604c",
        "belly": "#f0c0a8",
        "fins": "#c04a3a"
      },
      "pattern": "bars",
      "pattern_colour": "#6a2220",
      "marks": [
        {
          "type": "eye",
          "colour": "#e8c050"
        }
      ]
    }
  },
  {
    "id": "baramenuke",
    "name": "Brickred Rockfish / Baramenuke",
    "type": "fish",
    "family": "rockfish",
    "rarity": "rare",
    "weight": 8,
    "base_value": 7,
    "size_lb": {
      "min": 0.5,
      "max": 4.4
    },
    "_note_size": "Replaces the source list's 'Blackbelly Rosefish / Sebastes spp.' - Blackbelly Rosefish is the real common name of Helicolenus dactylopterus, an Atlantic-only species not even in genus Sebastes. Sebastes baramenuke is a real Sebastes documented in northern Japan. No formal weight record found; estimated via Mebaru's own regression.",
    "description": "Deep, slow-growing, and viviparous - it bears live young rather than laying eggs.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "worm",
        "jig"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "shrimp_bait",
      "lure": "soft_shrimp_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#b8342c",
        "side": "#d85a46",
        "belly": "#f0b8a0",
        "fins": "#c84432"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#3a2222"
        },
        {
          "type": "fin_edge",
          "colour": "#8a2a24"
        }
      ]
    }
  },
  {
    "id": "anglerfish_monkfish",
    "name": "Anglerfish / Monkfish",
    "type": "fish",
    "family": "anglerfish",
    "rarity": "rare",
    "weight": 9,
    "base_value": 7,
    "size_lb": {
      "min": 1,
      "max": 7.7
    },
    "_note_size": "3.5kg/7.7lb, FishBase's published max weight - under the heavy rod tier's 8lb floor. Given at mid+deep rather than deep-only to stay genuinely catchable, matching the Phase 47 Burbot fix; also biologically real, since Lophius litulon ranges across a wide shelf depth, not just the seafloor's deepest reach.",
    "description": "Almost entirely mouth, with a lure of skin dangling in front of it to bring dinner within striking range.",
    "requires": {
      "locations": [
        "osaka_bay"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "baitfish",
        "jig"
      ],
      "min_line_lb": 8
    },
    "perfect_setup": {
      "bait": "sardine_bait",
      "lure": "bucktail_jig_lure",
      "rig": "heavy_bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4a38",
        "side": "#7c6a52",
        "belly": "#e2d6c0",
        "fins": "#4e4030"
      },
      "pattern": "mottle",
      "pattern_colour": "#3a2e22",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#2e261c"
        }
      ]
    }
  }
]);

defineContent("fish_river_bend.json", [
  {
    "id": "yellow_perch",
    "name": "Yellow Perch",
    "type": "fish",
    "family": "panfish",
    "rarity": "common",
    "weight": 90,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 2
    },
    "description": "Banded gold. Travels in schools, so where there is one there are forty.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "float",
          "finesse"
        ]
      }
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#4e5a26",
        "side": "#d8b83a",
        "belly": "#f2ecc8",
        "fins": "#e07a2a"
      },
      "pattern": "bars",
      "pattern_colour": "#3a4220"
    }
  },
  {
    "id": "chain_pickerel",
    "name": "Chain Pickerel",
    "type": "fish",
    "family": "pike",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 4,
    "size_lb": {
      "min": 1,
      "max": 7
    },
    "description": "A green dagger with a chain-link pattern. All teeth, no patience.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "spoon",
          "spinner",
          "swimbait",
          "topwater"
        ]
      }
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2f4a28",
        "side": "#79943f",
        "belly": "#ebe8c8",
        "fins": "#4f6a2e"
      },
      "pattern": "chain",
      "pattern_colour": "#203619"
    }
  },
  {
    "id": "common_carp",
    "name": "Common Carp",
    "type": "fish",
    "family": "carp",
    "rarity": "common",
    "weight": 65,
    "base_value": 3,
    "size_lb": {
      "min": 2,
      "max": 30
    },
    "description": "Heavy, sullen, and stronger than it has any right to be.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend",
        "caspian_sea"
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
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#5a4a26",
        "side": "#b0904a",
        "belly": "#ecd8a4",
        "fins": "#8a5a32",
        "tail": "#a8502e"
      },
      "pattern": "chain",
      "pattern_colour": "#6a5226"
    }
  },
  {
    "id": "brown_bullhead",
    "name": "Brown Bullhead",
    "type": "fish",
    "family": "catfish",
    "rarity": "common",
    "weight": 60,
    "base_value": 2,
    "size_lb": {
      "min": 0.4,
      "max": 3.5
    },
    "description": "A small catfish that bites at night and stabs you with a fin while you unhook it.",
    "requires": {
      "locations": [
        "lake_erie",
        "river_bend"
      ],
      "depth": [
        "shallow",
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
        "cutbait",
        "dough"
      ]
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#3e3020",
        "side": "#7a6040",
        "belly": "#e2d4a8",
        "fins": "#3e3020"
      },
      "pattern": "mottle",
      "pattern_colour": "#2a2014"
    }
  },
  {
    "id": "northern_pike",
    "name": "Northern Pike",
    "type": "fish",
    "family": "pike",
    "rarity": "uncommon",
    "weight": 26,
    "base_value": 5,
    "size_lb": {
      "min": 3,
      "max": 22
    },
    "description": "The water wolf. Follows the lure to the rod tip, then decides.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie",
        "caspian_sea"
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "spoon",
          "crankbait",
          "jerkbait",
          "swimbait"
        ]
      }
    },
    "perfect_setup": {
      "lure": "lipless_crankbait_lure",
      "rig": "sliding_sinker_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#2e4426",
        "side": "#6a8440",
        "belly": "#efecd0",
        "fins": "#8a5a2e"
      },
      "pattern": "spots",
      "pattern_colour": "#d8dca4"
    }
  },
  {
    "id": "walleye",
    "name": "Walleye",
    "type": "fish",
    "family": "walleye",
    "rarity": "rare",
    "weight": 14,
    "base_value": 9,
    "size_lb": {
      "min": 1.5,
      "max": 12
    },
    "description": "Glassy-eyed and light-shy. Feeds in the dark, which is the whole trick.",
    "requires": {
      "locations": [
        "lake_erie",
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
        "crankbait"
      ],
      "min_line_lb": 15
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "minnow",
          "worm",
          "baitfish"
        ],
        "rig_tags": [
          "drift"
        ]
      }
    },
    "perfect_setup": {
      "bait": "minnow_bait",
      "lure": "minnow_plastic_lure",
      "rig": "crawler_harness_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4d4a26",
        "side": "#b89c45",
        "belly": "#efe3b6",
        "fins": "#6d6230"
      },
      "pattern": "bars",
      "pattern_colour": "#3a3620",
      "marks": [
        {
          "type": "eye",
          "colour": "#dfe8d6"
        },
        {
          "type": "tail_tip",
          "colour": "#ffffff"
        }
      ]
    }
  },
  {
    "id": "longnose_gar",
    "name": "Longnose Gar",
    "type": "fish",
    "family": "gar",
    "rarity": "rare",
    "weight": 11,
    "base_value": 10,
    "size_lb": {
      "min": 3,
      "max": 28
    },
    "description": "An armoured tube with a beak full of needles. Hooks do not set easily in bone.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "float"
        ]
      }
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "streamer_lure",
      "rig": "river_float_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#4a5030",
        "side": "#9a9a6a",
        "belly": "#ecebd4",
        "fins": "#5a5a36"
      },
      "pattern": "back_spots",
      "pattern_colour": "#2a2c1c"
    }
  },
  {
    "id": "muskellunge",
    "name": "Muskellunge",
    "type": "fish",
    "family": "pike",
    "rarity": "rare",
    "weight": 7,
    "base_value": 11,
    "size_lb": {
      "min": 8,
      "max": 45
    },
    "description": "The fish of ten thousand casts. It has been following you for a while.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie"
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "jerkbait",
          "swimbait",
          "spinner",
          "crankbait"
        ]
      }
    },
    "perfect_setup": {
      "lure": "paddle_tail_swimbait_lure",
      "rig": [
        "swimbait_hook_rig",
        "steel_predator_rig"
      ],
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a5236",
        "side": "#a8a670",
        "belly": "#efecd6",
        "fins": "#8a6a3a"
      },
      "pattern": "bars",
      "pattern_colour": "#3e4428"
    }
  },
  {
    "id": "albino_channel_cat",
    "name": "Albino Channel Cat",
    "type": "fish",
    "family": "catfish",
    "rarity": "epic",
    "weight": 2.5,
    "base_value": 21,
    "size_lb": {
      "min": 10,
      "max": 45
    },
    "description": "A pale shape that comes up out of the channel like a submarine surfacing.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": [
        "sliding_sinker_rig",
        "steel_bottom_rig"
      ],
      "depth": "deep",
      "weather": "rain"
    },
    "look": {
      "colours": {
        "back": "#e8d8c8",
        "side": "#f4e8dc",
        "belly": "#fffaf2",
        "fins": "#e8c8b8"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "eye",
          "colour": "#e06a7a"
        }
      ]
    }
  },
  {
    "id": "moonlit_gar",
    "name": "Moonlit Gar",
    "type": "fish",
    "family": "gar",
    "rarity": "legendary",
    "weight": 0.6,
    "base_value": 85,
    "size_lb": {
      "min": 6,
      "max": 35
    },
    "fight_override": {
      "rod_pull_beats": 6,
      "aggression": 0.9
    },
    "description": "It only surfaces on still summer nights, and it does not like being seen.",
    "requires": {
      "locations": [
        "lake_erie",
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
        "cutbait"
      ],
      "min_line_lb": 30,
      "max_line_visibility": 2
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "float"
        ]
      }
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "lure": "paddle_tail_swimbait_lure",
      "rig": "river_float_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2a3654",
        "side": "#7e92b8",
        "belly": "#e4ecf8",
        "fins": "#3a4a6e"
      },
      "pattern": "small_spots",
      "pattern_colour": "#e8f0ff",
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#c8d8f8"
        }
      ]
    }
  },
  {
    "id": "gizzard_shad",
    "name": "Gizzard Shad",
    "type": "fish",
    "family": "baitfish",
    "rarity": "common",
    "weight": 95,
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 2.5
    },
    "description": "Filter feeder that travels in clouds. Everything with teeth follows them around.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "dough",
          "bread"
        ],
        "rig_tags": [
          "float"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#4a6070",
        "side": "#c4ccd0",
        "belly": "#f2f4f2",
        "fins": "#8a9aa2"
      },
      "pattern": "none",
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a3a46"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.5,
      "max": 4
    },
    "description": "Silver and striped. When they push bait to the surface the whole bay boils.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "spinner",
          "spoon",
          "flash",
          "jig"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#4a5a6a",
        "side": "#c8ced2",
        "belly": "#f4f4f0",
        "fins": "#8a949a"
      },
      "pattern": "stripes",
      "pattern_colour": "#4a5460"
    }
  },
  {
    "id": "striped_bass",
    "name": "Striped Bass",
    "type": "fish",
    "family": "bass",
    "rarity": "uncommon",
    "weight": 34,
    "base_value": 7,
    "size_lb": {
      "min": 3,
      "max": 30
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "spoon",
          "swimbait",
          "jerkbait",
          "flash"
        ]
      }
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "spinner_rig",
      "depth": "mid"
    },
    "look": {
      "shape": "perch",
      "colours": {
        "back": "#3e4e5e",
        "side": "#c4cace",
        "belly": "#f4f4f0",
        "fins": "#7a848a"
      },
      "pattern": "stripes",
      "pattern_colour": "#262e36"
    }
  },
  {
    "id": "flathead_catfish",
    "name": "Flathead Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "uncommon",
    "weight": 22,
    "base_value": 8,
    "size_lb": {
      "min": 5,
      "max": 55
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
      "rig_tags": [
        "bottom"
      ],
      "min_line_lb": 25
    },
    "perfect_setup": {
      "bait": "small_baitfish_bait",
      "rig": "bottom_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a4428",
        "side": "#9c7c4a",
        "belly": "#ece0bc",
        "fins": "#5a4428"
      },
      "pattern": "mottle",
      "pattern_colour": "#3c2a18"
    }
  },
  {
    "id": "brook_trout",
    "name": "Brook Trout",
    "type": "fish",
    "family": "trout",
    "rarity": "uncommon",
    "weight": 30,
    "base_value": 5,
    "size_lb": {
      "min": 0.3,
      "max": 4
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
      "weather": [
        "clear",
        "cloudy"
      ],
      "seasons": [
        "winter",
        "spring"
      ],
      "bait_tags": [
        "insect",
        "worm"
      ],
      "rig_tags": [
        "drift"
      ],
      "max_line_visibility": 2
    },
    "perfect_setup": {
      "bait": "nightcrawler_bait",
      "rig": "live_bait_rig",
      "depth": "mid"
    },
    "look": {
      "colours": {
        "back": "#2e4030",
        "side": "#5a6e4a",
        "belly": "#e8703a",
        "fins": "#d8602e"
      },
      "pattern": "squiggles",
      "pattern_colour": "#a8b46a",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#f4f4f0"
        },
        {
          "type": "belly_blush",
          "colour": "#e8602e"
        }
      ]
    }
  },
  {
    "id": "rainbow_trout",
    "name": "Rainbow Trout",
    "type": "fish",
    "family": "trout",
    "rarity": "uncommon",
    "weight": 36,
    "base_value": 4,
    "size_lb": {
      "min": 0.5,
      "max": 8
    },
    "description": "A stocked fish that has forgotten it was ever stocked.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie"
      ],
      "depth": [
        "shallow",
        "mid"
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "insect",
          "worm",
          "dough"
        ],
        "rig_tags": [
          "drift",
          "float"
        ]
      }
    },
    "perfect_setup": {
      "bait": "dough_ball_bait",
      "rig": "drift_rig",
      "depth": "shallow"
    },
    "look": {
      "colours": {
        "back": "#4d5e3a",
        "side": "#b9bba8",
        "belly": "#efeee6",
        "fins": "#7a7d62"
      },
      "pattern": "small_spots",
      "pattern_colour": "#1f241a",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#e0788a"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.2,
      "max": 1.6
    },
    "description": "A chain pickerel that never grew up, and just as bad tempered.",
    "requires": {
      "locations": [
        "lake_erie",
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
    },
    "requires_at": {
      "river_bend": {
        "bait_tags": [
          "spinner",
          "swimbait",
          "topwater"
        ]
      }
    },
    "look": {
      "colours": {
        "back": "#3a4a2a",
        "side": "#7a8a4a",
        "belly": "#e8e4c4",
        "fins": "#c0502e"
      },
      "pattern": "bars",
      "pattern_colour": "#2a3420"
    }
  },
  {
    "id": "deep_channel_blue",
    "name": "Blue Catfish",
    "type": "fish",
    "family": "catfish",
    "rarity": "rare",
    "weight": 10,
    "base_value": 14,
    "size_lb": {
      "min": 8,
      "max": 70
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
        "stinkbait"
      ],
      "rig_tags": [
        "bottom"
      ],
      "min_line_lb": 30
    },
    "perfect_setup": {
      "bait": "chicken_liver_bait",
      "rig": "bottom_rig",
      "depth": "deep",
      "time": "night"
    },
    "look": {
      "colours": {
        "back": "#3a4c62",
        "side": "#7890aa",
        "belly": "#eef2f4",
        "fins": "#3a4c62"
      },
      "pattern": "none"
    }
  },
  {
    "id": "lake_sturgeon",
    "name": "Lake Sturgeon",
    "type": "fish",
    "family": "sturgeon",
    "rarity": "epic",
    "weight": 2.2,
    "base_value": 24,
    "size_lb": {
      "min": 15,
      "max": 90
    },
    "description": "Armour plated and older than the pier. Bottom feeding since before the dinosaurs.",
    "requires": {
      "locations": [
        "river_bend",
        "lake_erie"
      ],
      "depth": [
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "stinkbait"
      ],
      "min_line_lb": 40
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "perfect_setup": {
      "bait": "dead_baitfish_bait",
      "lure": "spoon_heavy_lure",
      "rig": [
        "three_way_rig",
        "heavy_bottom_rig"
      ],
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4e4a40",
        "side": "#8a8678",
        "belly": "#e8e4d8",
        "fins": "#5a564a"
      },
      "pattern": "none"
    }
  },
  {
    "id": "american_eel",
    "name": "American Eel",
    "type": "fish",
    "family": "eel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 10,
    "size_lb": {
      "min": 1,
      "max": 9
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
      ],
      "min_line_lb": 15
    },
    "requires_at": {
      "river_bend": {
        "rig_tags": [
          "bottom"
        ]
      }
    },
    "perfect_setup": {
      "bait": "cut_bait",
      "lure": "soft_plastic_worm_lure",
      "rig": "sliding_sinker_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a3a1e",
        "side": "#7a7a3a",
        "belly": "#e2dca8",
        "fins": "#4a4a26"
      },
      "pattern": "none"
    }
  }
]);

defineContent("fish_salt_jetty.json", [
  {
    "id": "black_drum",
    "name": "Black Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "common",
    "weight": 55,
    "base_value": 3,
    "size_lb": {
      "min": 3,
      "max": 40
    },
    "description": "You hear it before you land it. A low croak through the hull of the world.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
        "mid",
        "deep"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp",
        "cutbait"
      ],
      "min_line_lb": 15
    },
    "look": {
      "colours": {
        "back": "#3a3a3e",
        "side": "#7a7a7c",
        "belly": "#c8c6c0",
        "fins": "#2e2e30"
      },
      "pattern": "bars",
      "pattern_colour": "#2a2a2c"
    }
  },
  {
    "id": "red_snapper",
    "name": "Red Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "uncommon",
    "weight": 32,
    "base_value": 5,
    "size_lb": {
      "min": 2,
      "max": 20
    },
    "description": "Rose-coloured and structure-bound. Comes up fighting the whole way.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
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
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "heavy_surf_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#c43a3a",
        "side": "#e6706a",
        "belly": "#f6cfc8",
        "fins": "#d8504a"
      },
      "marks": [
        {
          "type": "eye",
          "colour": "#c82020"
        },
        {
          "type": "fin_edge",
          "colour": "#6a1a1a"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.1,
      "max": 0.8
    },
    "description": "Steals bait faster than you can put it on. Better used as bait itself.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "shallow",
        "mid"
      ],
      "bait_tags": [
        "shrimp",
        "crustacean",
        "worm"
      ]
    },
    "look": {
      "colours": {
        "back": "#5a6e7a",
        "side": "#b4c0c0",
        "belly": "#e8ecea",
        "fins": "#d8c060"
      },
      "pattern": "stripes",
      "pattern_colour": "#d8b84a",
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#2a2a2a"
        }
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
    "base_value": 2,
    "size_lb": {
      "min": 0.3,
      "max": 3
    },
    "description": "Croaks in the bucket all the way home.",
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
        "worm",
        "cutbait"
      ]
    },
    "look": {
      "colours": {
        "back": "#8a7e5a",
        "side": "#c8bc94",
        "belly": "#ece4cc",
        "fins": "#c8b070"
      },
      "pattern": "small_spots",
      "pattern_colour": "#6a5a3a"
    }
  },
  {
    "id": "gray_snapper",
    "name": "Gray Snapper",
    "type": "fish",
    "family": "snapper",
    "rarity": "common",
    "weight": 64,
    "base_value": 2,
    "size_lb": {
      "min": 0.5,
      "max": 8
    },
    "description": "Also called the mangrove snapper. Clever enough to be annoying about it.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
        "mid",
        "deep"
      ],
      "bait_tags": [
        "shrimp",
        "minnow",
        "crustacean"
      ],
      "min_line_lb": 12
    },
    "look": {
      "colours": {
        "back": "#5a4a40",
        "side": "#8a7468",
        "belly": "#d0c0b4",
        "fins": "#7a5a50"
      },
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#3a2420"
        },
        {
          "type": "eye",
          "colour": "#a04030"
        }
      ]
    }
  },
  {
    "id": "black_sea_bass",
    "name": "Black Sea Bass",
    "type": "fish",
    "family": "seabass",
    "rarity": "common",
    "weight": 60,
    "base_value": 2,
    "size_lb": {
      "min": 0.5,
      "max": 7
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
    },
    "look": {
      "colours": {
        "back": "#1e2228",
        "side": "#3a404a",
        "belly": "#7a7e86",
        "fins": "#2a2e36"
      },
      "pattern": "chain",
      "pattern_colour": "#6c7a8a",
      "marks": [
        {
          "type": "fin_edge",
          "colour": "#e8e8e8"
        }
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
    "base_value": 3,
    "size_lb": {
      "min": 0.8,
      "max": 14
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
    },
    "look": {
      "colours": {
        "back": "#6a5a42",
        "side": "#8c7a5c",
        "belly": "#f2eee4",
        "fins": "#6e5e46"
      },
      "pattern": "mottle",
      "pattern_colour": "#4a3e2c"
    }
  },
  {
    "id": "sheepshead",
    "name": "Sheepshead",
    "type": "fish",
    "family": "porgy",
    "rarity": "uncommon",
    "weight": 38,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 15
    },
    "description": "Has human teeth. Uses them on barnacles, and on your hook before you notice.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
        "mid",
        "deep"
      ],
      "bait_tags": [
        "crustacean",
        "shrimp"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "crab_bait",
      "rig": "surf_bait_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#6c6e66",
        "side": "#c4c4b8",
        "belly": "#eceae2",
        "fins": "#4a4c48"
      },
      "pattern": "bars",
      "pattern_colour": "#1e2020"
    }
  },
  {
    "id": "spanish_mackerel",
    "name": "Spanish Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "uncommon",
    "weight": 33,
    "base_value": 4,
    "size_lb": {
      "min": 1,
      "max": 9
    },
    "description": "Comes through in a fast silver wave and is gone again in a minute.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck",
        "key_west_florida"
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
    },
    "perfect_setup": {
      "bait": "shiner_bait",
      "rig": "spinner_rig",
      "depth": [
        "mid",
        "deep"
      ]
    },
    "look": {
      "colours": {
        "back": "#2a5070",
        "side": "#c2cad0",
        "belly": "#f0f2f2",
        "fins": "#6a7880"
      },
      "pattern": "spots",
      "pattern_colour": "#d8b440"
    }
  },
  {
    "id": "bluefish",
    "name": "Bluefish",
    "type": "fish",
    "family": "bluefish",
    "rarity": "uncommon",
    "weight": 31,
    "base_value": 5,
    "size_lb": {
      "min": 1,
      "max": 16
    },
    "description": "Bites through line, leader and occasionally the fish it was already eating.",
    "requires": {
      "locations": [
        "salt_jetty"
      ],
      "depth": [
        "mid",
        "deep"
      ],
      "bait_tags": [
        "cutbait",
        "flash",
        "spoon",
        "saltwater"
      ],
      "min_line_lb": 15
    },
    "perfect_setup": {
      "bait": "squid_strip_bait",
      "rig": "high_low_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a6a6a",
        "side": "#a8c0bc",
        "belly": "#eef0ee",
        "fins": "#6c8a86"
      },
      "marks": [
        {
          "type": "shoulder_spot",
          "colour": "#1e2a2a"
        }
      ]
    }
  },
  {
    "id": "red_drum",
    "name": "Red Drum",
    "type": "fish",
    "family": "drum",
    "rarity": "rare",
    "weight": 13,
    "base_value": 13,
    "size_lb": {
      "min": 3,
      "max": 45
    },
    "description": "Copper flanked with a black spot on the tail, so the sharks bite the wrong end.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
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
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "lure": "soft_crab_lure",
      "rig": "surf_bait_rig",
      "depth": [
        "shallow",
        "mid"
      ]
    },
    "look": {
      "colours": {
        "back": "#8a5a34",
        "side": "#c8884a",
        "belly": "#efe0cc",
        "fins": "#b07a48"
      },
      "marks": [
        {
          "type": "tail_spot",
          "colour": "#141414",
          "edge": "#e8d8c0"
        }
      ]
    }
  },
  {
    "id": "king_mackerel",
    "name": "King Mackerel",
    "type": "fish",
    "family": "mackerel",
    "rarity": "rare",
    "weight": 9,
    "base_value": 12,
    "size_lb": {
      "min": 8,
      "max": 60
    },
    "description": "Takes a bait at forty miles an hour and empties half your spool doing it.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck",
        "key_west_florida"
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
    },
    "perfect_setup": {
      "bait": "anchovy_bait",
      "rig": "sabiki_fish_finder_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#3a4a5a",
        "side": "#b6bcc2",
        "belly": "#eef0f2",
        "fins": "#5a6670"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#4a5664"
        }
      ]
    }
  },
  {
    "id": "cobia",
    "name": "Cobia",
    "type": "fish",
    "family": "cobia",
    "rarity": "rare",
    "weight": 6,
    "base_value": 14,
    "size_lb": {
      "min": 10,
      "max": 80
    },
    "description": "Follows rays and turtles around, and will happily follow your boat instead.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck",
        "key_west_florida",
        "mozambique"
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
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "rig": "heavy_surf_rig",
      "depth": [
        "mid",
        "deep"
      ]
    },
    "look": {
      "colours": {
        "back": "#3a2e26",
        "side": "#6a5a4a",
        "belly": "#d8d0c0",
        "fins": "#2e2620"
      },
      "pattern": "stripes",
      "pattern_colour": "#e8e2d4",
      "marks": [
        {
          "type": "side_stripe",
          "colour": "#1e1814"
        }
      ]
    }
  },
  {
    "id": "permit",
    "name": "Permit",
    "type": "fish",
    "family": "jack",
    "rarity": "epic",
    "weight": 1.8,
    "base_value": 21,
    "size_lb": {
      "min": 5,
      "max": 40
    },
    "description": "The most refusals of anything that swims. It has seen your leader and it is not impressed.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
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
    },
    "perfect_setup": {
      "bait": "mussel_bait",
      "lure": "saltwater_shrimp_fly_lure",
      "rig": "deep_jigging_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#5a6c7a",
        "side": "#c8ced2",
        "belly": "#eceae0",
        "fins": "#3a3e44"
      },
      "marks": [
        {
          "type": "belly_blush",
          "colour": "#e0b860"
        }
      ]
    }
  },
  {
    "id": "tarpon",
    "name": "Tarpon",
    "type": "fish",
    "family": "tarpon",
    "rarity": "legendary",
    "weight": 0.9,
    "base_value": 104,
    "size_lb": {
      "min": 30,
      "max": 170
    },
    "fight_override": {
      "aggression": 0.9
    },
    "description": "The silver king. Jumps clear of the water, shakes its head, and is gone before the splash lands.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck",
        "key_west_florida"
      ],
      "depth": [
        "shallow",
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
      "lure": "soft_eel_lure",
      "rig": "paternoster_rig",
      "depth": "deep"
    },
    "look": {
      "colours": {
        "back": "#4a5e6a",
        "side": "#d6dde2",
        "belly": "#f6f8f8",
        "fins": "#7c8a92"
      },
      "marks": [
        {
          "type": "lateral_line",
          "colour": "#a8b4ba"
        }
      ]
    }
  }
]);

defineContent("game_config.json", {
  "_comment": "Global tuning numbers. The code reads these instead of hardcoding values, so you can retune the game by editing this one file. Any line starting with an underscore is a note to yourself and is ignored by the game.",
  "starting_money": 125,
  "starting_location": "cypress_creek_texas",
  "_comment_starter_setup": "The rod setup the player begins with. These are IDs from rods.json, reels.json, lines.json, baits.json. Use null for an empty slot.",
  "starter_setup": {
    "rod": "creek_finesse_rod",
    "reel": "creek_button_50_reel",
    "line": "finesse_mono_line",
    "bait": "worm_bait",
    "lure": null,
    "rig": null
  },
  "_comment_starter_gear": "Extra gear the player owns at the start, on top of the starter setup above.",
  "starter_gear": [
    "finesse_bass_rod",
    "bass_mono_line",
    "inline_spinner_lure"
  ],
  "starter_bait": [
    "crickets_bait"
  ],
  "_comment_free_bait": "Bait that can never run out, so the player can never get stuck with no way to fish. See design spec section 14, question 3.",
  "free_bait": "worm_bait",
  "_comment_emergency_gear": "The free rod, reel and line offered in the Shop the moment the player owns none of one of them at all - selling every rod you own, say. These should be worse than the starter gear, so claiming one is a rescue rather than a reason to sell everything. Marked excluded_from_boxes in their own files so they never turn up as loot. See design spec section 14, question 8.",
  "emergency_gear": {
    "rod": "loaner_rod",
    "reel": "loaner_reel",
    "line": "loaner_line"
  },
  "_comment_shop": "The shop. See design spec section 14 - these are the open questions, answered.",
  "shop": {
    "_comment_gear_sell": "Question 1: gear IS sellable, at a fraction of its value. That is what stops a full inventory becoming a dead end. Set to 0 to make gear unsellable.",
    "gear_sells_for_fraction": 0.3,
    "_comment_gear_sell_rarity": "A rarer copy of the same gear sells for more: its value, times gear_sells_for_fraction, times the multiplier for its rarity here. Common to epic were cut 15% on 2026-10-14 (Angel); legendary and mythic kept.",
    "gear_sell_rarity_multipliers": {
      "common": 0.85,
      "uncommon": 1.105,
      "rare": 1.445,
      "epic": 2.125,
      "legendary": 3,
      "mythic": 6
    },
    "_comment_bait": "Question 2: bait IS purchasable directly, so running out is never a dead end. This multiplies the bait's value to get its shelf price.",
    "bait_price_multiplier": 1,
    "_comment_bait_sell": "Bait (except the free bait, worms) can be sold back for its shelf price times this, scaled by how many casts are left in the stack. Set to 0 to make bait unsellable.",
    "bait_sells_for_fraction": 0.25,
    "_comment_specials": "Question 5: special items grant GEAR rather than money, because opening something is a better moment than being handed cash. A special with no grants block just sells for its base_value like anything else."
  },
  "_comment_retired_content": "Gear that was folded into another item. A save that still holds one of the old ids gets the new item instead, so nobody loses a rig they owned. Old id on the left, what it became on the right. (Angel, 2026-10-03: the five finesse bass rigs became one Finesse Rig, and the Weighted Swimbait rig became the Swimbait Hook.)",
  "retired_content": {
    "ned_rig": "finesse_rig",
    "wacky_rig": "finesse_rig",
    "neko_rig": "finesse_rig",
    "shaky_head_rig": "finesse_rig",
    "drop_shot_rig": "finesse_rig",
    "weighted_swimbait_rig": "swimbait_hook_rig"
  },
  "_comment_gear_tier_odds": "Which tier's gear a tackle box hands out. Every box in tackleboxes.json names its own tier, and every piece of gear names the tier it belongs to. These are relative weights, not percentages that must add to 100: same_tier is the box's own tier, one_tier_down and one_tier_up are the tiers either side of it, and further is shared between every tier two or more steps away. A tier that does not exist (nothing is below creek) just drops out, so a creek box is about 98% creek gear, 2% river gear and a tiny chance of lake or ocean gear.",
  "gear_tier_odds": {
    "same_tier": 90,
    "one_tier_down": 8,
    "one_tier_up": 1.8,
    "further": 0.2
  },
  "_comment_outclassed_gear": "Bigger water needs gear built for it. When a fish is hooked at a venue, every rod, reel and line from a LOWER tier than the venue adds a chance that the fish gets away (js/game/cast.js, computeOutclassedGear). chance_per_piece_per_tier_below is read by the VENUE's tier, and counts once for every tier the piece is below it: at 0.25, a river reel at a lake adds 0.25, and the same reel at an ocean venue adds 0.5. Gear from the venue's own tier or higher adds nothing, and so does gear with no tier. Bait, lures and rigs never count. max_chance caps the total. 0 turns it off for venues of that tier - creek and river venues are off, so moving between them works exactly as before.",
  "outclassed_gear": {
    "chance_per_piece_per_tier_below": {
      "creek": 0,
      "river": 0,
      "lake": 0.25,
      "ocean": 0.25
    },
    "max_chance": 0.95
  },
  "_comment_display_caps": "Four separate trophy walls, one per location tier, base capacity before any upgrade. See vocabulary.inventory_stores and data/upgrades.js. (Roadmap 2, phase 31.)",
  "_comment_bait_space_stores": "Gear kinds that take a BAIT slot instead of a gear slot (Angel, 2026-10-15), so a Bait Box never hands over something only gear space can hold. Every copy of one kind shares a single slot, like a bait stack. Rigs joined lures here the same day.",
  "bait_space_stores": [
    "lures",
    "rigs"
  ],
  "inventory_caps": {
    "gear": 20,
    "bait": 10,
    "livewell": 10,
    "display_creek": 1,
    "display_river": 2,
    "display_lake": 5,
    "display_ocean": 10
  },
  "_comment_world_defaults": "Where a brand new game starts. After that the world runs itself - see the world block below. start_clock_minutes is the time of day on day 1, counted in minutes past midnight, so 480 is 8am.",
  "world_defaults": {
    "time": "day",
    "weather": "clear",
    "season": "summer",
    "depth": "mid",
    "start_clock_minutes": 480
  },
  "_comment_world": "The clock, the calendar, and how the sky is divided up.",
  "world": {
    "_comment_minutes_per_cast": "Every cast pushes the clock forward by a random amount in this range. Keeping it irregular stops the day feeling countable. At 12-25 minutes a full day is roughly 80 casts.",
    "minutes_per_cast": {
      "min": 12,
      "max": 25
    },
    "days_per_season": 15,
    "_comment_time_bands": "Which hours count as which band. Night wraps past midnight, which is why its from_hour is bigger than its to_hour. The names here must match the time_bands list in the vocabulary at the bottom of this file.",
    "time_bands": [
      {
        "name": "dawn",
        "from_hour": 5,
        "to_hour": 8
      },
      {
        "name": "day",
        "from_hour": 8,
        "to_hour": 17
      },
      {
        "name": "dusk",
        "from_hour": 17,
        "to_hour": 20
      },
      {
        "name": "night",
        "from_hour": 20,
        "to_hour": 5
      }
    ]
  },
  "economy": {
    "_comment": "final_price = base_value x size_multiplier x repeat_sale_multiplier x bonus_multiplier",
    "size_multiplier_at_min_size": 0.7,
    "size_multiplier_at_max_size": 2.5,
    "_comment_repeat_sale": "The more of one fish you sell, the more the buyer pays for it (Angel, 2026-09-27). Every sale adds repeat_sale_step to that species' price multiplier, up to repeat_sale_cap - at 0.03 and 1.5 that is +3% a sale, maxing out after about 17 sales.",
    "_comment_sell_all_bonus": "Selling the whole livewell at once with Sell everything pays a bonus on the total (Angel, 2026-10-04). Size part: from size_min_percent with the starting livewell up to size_max_percent with the biggest livewell you can build (every upgrade and boat). Same-rarity part: if every fish in the sale is the same rarity, starting at same_rarity_start_percent for same_rarity_starts_at and adding same_rarity_step_percent per rarity above (uncommon 4, rare 6, epic 8, legendary 10, mythic 12). Junk does not count towards or against the rarity check. Both need the livewell at least min_full_fraction full, so selling one fish is not a bulk sale.",
    "sell_all_bonus": {
      "size_min_percent": 2,
      "size_max_percent": 6,
      "same_rarity_starts_at": "uncommon",
      "same_rarity_start_percent": 4,
      "same_rarity_step_percent": 2,
      "min_full_fraction": 0.5
    },
    "repeat_sale_step": 0.03,
    "repeat_sale_cap": 1.5,
    "_comment_repeat_sale_by_rarity": "Rarer fish climb on a curve instead of a straight line (Angel, 2026-09-28), so going after one rare fish on purpose pays off more than piling up commons. Each sale multiplies that fish's price by growth, up to cap. Uncommon at 1.06: x1.34 after 5 sales, x1.79 after 10, capped at x2 after 12. Rare at 1.08: x1.47 after 5, x2.16 after 10, capped at x2.5 after 12. A rarity not listed here (common) uses repeat_sale_step and repeat_sale_cap above.",
    "repeat_sale_by_rarity": {
      "uncommon": {
        "growth": 1.06,
        "cap": 2
      },
      "rare": {
        "growth": 1.08,
        "cap": 2.5
      },
      "epic": {
        "growth": 1.1,
        "cap": 3
      },
      "legendary": {
        "growth": 1.1,
        "cap": 3
      },
      "mythic": {
        "growth": 1.1,
        "cap": 3
      }
    },
    "_comment_recovery": "The buyer forgets. A species loses one remembered sale (one repeat_sale_step of its bonus) after this many in-game days without being sold, so the bonus has to be kept up by selling that fish regularly.",
    "decay_recovery_days": 3,
    "_comment_tier_prices": "Retuned 2026-09-27 (Angel): creek 0.75 so the start is forgiving, then river 1.9, lake 5.0 and ocean 5.5 so each step up is clearly bigger. Measured with node tools/simulate-tiers.mjs --boat (150 random own-tier setups a place, net of gear, bait and boat): a player who has found a good setup earns about 280 a day at the creek, 750-800 at a river, 2,200-3,100 at a lake and 7,700-8,200 at the ocean. Each place nudges its own price with sell_price_multiplier in locations.json to land near those. 2026-09-28: when rarer fish started snowballing on repeat sales (repeat_sale_by_rarity), the river nudges were cut 10% and the ocean nudges 20% to keep those totals, since rivers and oceans are where most of the rarer fish are sold. A fish's base_value is what it is worth at a creek. These multiply it by the tier of the place it was CAUGHT, so the same bluegill is worth more out of a lake than out of a creek - moving up a tier is where the money is. Each location in locations.json can also nudge its own prices with sell_price_multiplier, so every place in one tier earns about the same. Only fish - junk and special items keep their own prices.",
    "tier_price_multipliers": {
      "creek": 0.75,
      "river": 1.9,
      "lake": 5,
      "ocean": 5.5
    },
    "_comment_junk_value": "Junk sells for this share of the cheapest fish that lives where it was pulled up (at an ordinary size, with that place's tier price) - so a boot from the ocean is worth more than one from the creek. Angel, 2026-09-27: junk is a silly surprise, never worth nothing. A junk item's own base_value is only used for a catch with no recorded location.",
    "junk_value_share_of_cheapest_fish": 0.25
  },
  "_comment_junk": "How often junk turns up (Angel, 2026-09-27). Every cast rolls for junk on its own, before any fish comes by, at 1 in this many casts for the tier of the place you are fishing. A bad setup does NOT bring more junk - it just brings fewer bites. Change these numbers to make junk rarer (bigger) or more common (smaller).",
  "junk": {
    "one_in_casts_by_tier": {
      "creek": 55,
      "river": 60,
      "lake": 68,
      "ocean": 88
    },
    "default_one_in_casts": 40
  },
  "_comment_sunken_chest": "The Sunken Chest (Angel, 2026-10-04). A catch that can come up at ANY venue, with ANY setup, at the same steady chance: every cast rolls for it on its own, before junk and before any fish comes by, at 1 in one_in_casts. Your gear, bait, depth and time of day make no difference - that is on purpose, so it is a fun surprise and a small catch-up for anyone, but never a money machine. It is opened the moment it is landed (it never goes in the livewell) and holds what one pull from the TACKLE box of that venue's tier would (rods, reels and lines - never bait), so a creek chest is a creek box and an ocean chest is an ocean box. 150 is about once every two in-game days of fishing. Bigger = rarer. catchable_id is the item in special.json.",
  "sunken_chest": {
    "catchable_id": "sunken_chest",
    "one_in_casts": 120
  },
  "_comment_treasure": "Treasure (Angel, 2026-10-14): the items in special.json, like the Waterlogged Wallet, the Lost Tackle Box and the Sunken Strongbox. Like junk, treasure is its own kind of loot with its own roll: every cast rolls for it on its own, after the Sunken Chest and before junk and any fish, at 1 in one_in_casts, whatever your gear. Then one is picked by its weight from the treasure that could be down there (its depth and line). It used to share the ruler with the fish and never turn a setup down, so a big-game setup most fish refused pulled up treasure as often as 1 cast in 3, while most setups saw it about 1 in 150 to 200. Bigger = rarer. Junk and treasure show no rarity in the game - they show Junk or Treasure instead.",
  "treasure": {
    "one_in_casts": 180
  },
  "_comment_loot_bonus_items": "Bonus items (Angel, 2026-10-04). Every time a loot box or chest is opened - bought from the shop (bait or tackle) or fished up - there is a chance of one extra item on top. That same chance is rolled again for each extra, so: 2 items about 7 in 100 opens, 3 items about 1 in 200, 4 items about 1 in 3,000. max_extra caps it so a box can never go on forever. A bonus item is rolled exactly like the box's own item. 0 turns bonuses off.",
  "loot_bonus_items": {
    "chance": 0.09,
    "max_extra": 12
  },
  "_comment_box_bait": "Bait that comes out of a Bait Box (Angel, 2026-10-09). The box rolls a rarity for the bait the same way it does for most lures and rigs, and the rarity decides how big the stack is: the bait's normal stack (its uses in baits.json, what the Bait tab sells) times uses_multiplier_by_rarity. So a common Crab is 12 casts and a legendary one is 240. The Bait tab always sells the plain 1x stack. Set rolls_rarity to false to go back to box bait being one normal stack at the bait's own rarity. Worms are excluded_from_boxes in baits.json because they are free and never run out.",
  "box_bait": {
    "rolls_rarity": true,
    "uses_multiplier_by_rarity": {
      "common": 1,
      "uncommon": 2.5,
      "rare": 5,
      "epic": 10,
      "legendary": 20,
      "mythic": 40
    }
  },
  "_comment_journal_cards": "The Journal's four card phases (Angel, 2026-09-27). Phase 1 is '?????'. Phase 2 comes from a glimpse - a fish that swam off from your bait or got away on the line - and shows its name jumbled up plus the hints it left. Phase 3 is the first catch: the real name and your first-found details. Phase 4 comes at full_info_catches catches and shows everything the fish needs (place, depth, time, bait, line and so on); the catches in between reveal those one bit at a time. A fish never seen at all (phase 1) can be bought up to phase 2 for buy_spotted_info_multiplier times its value, but only while you are fishing at a venue it lives in (Angel, 2026-10-01) - that gets its jumbled name plus a rumour or two about where and when it feeds. From phase 2 on the player can pay to jump ahead to phase 3 or 4 - the price is the fish's value times buy_basic_info_multiplier or buy_full_info_multiplier, never below min_price. Paying only buys the information, not the catch. All four prices were cut to a quarter of what they were (Angel, 2026-10-04 - up to 500-800 for one fish was far more than intended; it should be grindable, not pocket change). The fish's value is its base_value times the tier price of the first place it lives.",
  "journal_cards": {
    "full_info_catches": 5,
    "buy_spotted_info_multiplier": 0.5,
    "buy_basic_info_multiplier": 1.25,
    "buy_full_info_multiplier": 3,
    "min_price": 6,
    "hints_kept": 3,
    "_comment_favourite_setup": "A fish's favourite setup shows on its Journal card a piece at a time: its pieces are shared out over these catch counts, so a fish with three pieces shows one at each, and every piece is known at the last (Angel, 2026-10-30). Order: bait or lure on the hook, rig, lure, depth, time, weather. Buying full info before the card is fully known includes it; after that it can be bought on its own for buy_favourite_setup_multiplier x the fish's value.",
    "favourite_setup_catches": [
      5,
      20,
      50
    ],
    "buy_favourite_setup_multiplier": 2
  },
  "_comment_bonuses": "Rotating sale bonuses. THIS is the system that makes gear variety matter - a bonus on a fish the player cannot currently reach is the strongest possible reason to open another tackle box. (Design spec 8.2.)",
  "bonuses": {
    "_comment_pace": "The market changes every 12 in-game hours (Angel, 2026-10-04 - once a day was too long a stretch of selling into a market that did not match your catch, worst early on). Each want lasts until the next change, so one is always up. The board avoids repeating the kind of want it just had.",
    "roll_every_hours": {
      "min": 12,
      "max": 12
    },
    "how_many_at_once": {
      "min": 1,
      "max": 1
    },
    "multiplier": {
      "min": 1.5,
      "max": 3
    },
    "_comment_multiplier_by_kind": "Wants that cover nearly everything you catch (a whole water type, one place) pay less than narrow ones, or an always-on board would just be a raise. Kinds not listed here use the multiplier range above.",
    "multiplier_by_kind": {
      "water_type": {
        "min": 1.2,
        "max": 1.5
      },
      "location": {
        "min": 1.2,
        "max": 1.5
      },
      "pan_size": {
        "min": 1.3,
        "max": 2
      },
      "depth": {
        "min": 1.3,
        "max": 2
      },
      "newcomer": {
        "min": 1.3,
        "max": 2
      }
    },
    "duration_hours": {
      "min": 12,
      "max": 12
    },
    "_comment_kinds": "What a want can be about: a fish family, a rarity, a water type, trophy-size fish, one species (only ones you have caught), one place (only ones you have unlocked), small pan-size fish, fish that live at a depth, fish that eat a bait (diet_tags below), fish over a weight (half of a caught species' biggest size, rounded), or 'Something new' (species caught fewer than newcomer_below_count times). Depths, baits and weights come from species the player has caught. Each reads the content rather than a written list, so a new family, species or place gets picked up on its own. Take a kind out of this list to stop it appearing.",
    "kinds": [
      "family",
      "rarity",
      "water_type",
      "trophy",
      "species",
      "location",
      "pan_size",
      "depth",
      "diet",
      "heavyweight",
      "newcomer"
    ],
    "_comment_trophy": "A trophy bonus pays out on anything caught at or above this fraction of its size range.",
    "trophy_min_fraction": 0.75,
    "_comment_pan_size": "A pan-size bonus pays out on any fish at or below this fraction of its size range.",
    "pan_size_max_fraction": 0.4,
    "_comment_diet": "The baits a 'Fish that eat ...' want can name, and the words shown for each. Lure-style tags are left out on purpose - the want is about what a fish eats.",
    "diet_tags": {
      "worm": "worms",
      "minnow": "minnows",
      "insect": "insects",
      "shrimp": "shrimp",
      "crustacean": "crayfish and crabs",
      "cutbait": "cut bait",
      "dough": "dough bait",
      "corn": "corn",
      "bread": "bread"
    },
    "_comment_newcomer": "The 'Something new' want pays on any species caught fewer than this many times.",
    "newcomer_below_count": 5,
    "_comment_urgent": "A bonus with this many hours or fewer left is highlighted, so a good deal about to expire is hard to miss.",
    "urgent_below_hours": 5,
    "_comment_junk_drive": "A rare clean-up drive (Angel, 2026-09-27). Each time the market board changes (every 12 in-game hours) there is chance_per_board of it being swapped for this instead: for duration_hours, junk sells for multiplier times its usual price. Only after the player has caught some junk. 0.025 is about once every 20 in-game days - raise it to see it more, lower it to see it less, 0 turns it off. One of the names is picked at random.",
    "junk_drive": {
      "chance_per_board": 0.025,
      "multiplier": 4,
      "duration_hours": 8,
      "names": [
        "Clean Waters Drive",
        "River Rescue Recycling Week",
        "Shoreline Cleanup Crew",
        "Reel It In Recycling Initiative"
      ]
    }
  },
  "_comment_fight_difficulty": "How hard each fish fights (Angel, 2026-10-11: difficulty should mostly come from how big a fish is compared with its species' maximum, so a hard fight feels earned, with rarity setting the fewest minigames you play). Every fish gets a FIGHT DIFFICULTY from 0 (easiest) to 1 (hardest) the moment it bites. Its rarity picks a range from range_by_rarity, and its size picks where in that range it lands: the smallest of its kind gets the first number, one at its species' maximum gets the second (a world record counts as the maximum). size_curve bends that: above 1, ordinary-sized fish stay near the bottom of the range and only the big ones climb steeply (1.5 means a fish halfway up its size range gets about 35% of the way up the range). The ranges overlap on purpose, so a giant uncommon can fight harder than a small epic. WHAT IT DRIVES: the fields in blended_fields are blended between the rarity rows of difficulty_tiers.json (0 is the common row, 0.2 uncommon, 0.4 rare, 0.6 epic, 0.8 legendary, 1 mythic); the Rod pull tempo; how far Wear it out's and Reel it in's green bands drift and how often they narrow (their *_by_rarity tables are read the same blended way); how long Reel it in takes; the Heads up! target; and the pause before each fight step (fight.encounter_pause). HOW MANY MINIGAMES: after the hook set a fish plays 0 to 3 of them - 1 is Rod pull, 2 is Rod pull then Reel it in, 3 is the whole fight (Rod pull, Wear it out, Reel it in). Each number in steps_at_difficulty the fish's difficulty reaches adds one, and its rarity's min_fight_steps (difficulty_tiers.json) is the fewest it ever plays. So with 0.2 / 0.35 / 0.45: about 85% of common fish come in right after the hook set and the rest after a Rod pull; about half of uncommon fish need a Rod pull and the biggest a Reel it in too; every rare fish plays at least a Rod pull and the big ones the whole fight; epic fish at least two steps; legendary and mythic always the whole fight. A fish whose gear is about to fail, or that outweighs the line, always plays the whole fight. Junk and special items count as difficulty 0 and keep their own catch chances (hookset.non_fish_catch_after_hookset, rod_pull.non_fish_catch_after). See computeFightDifficulty and computeFightSteps, js/game/fight.js.",
  "fight_difficulty": {
    "range_by_rarity": {
      "common": [
        0,
        0.35
      ],
      "uncommon": [
        0.12,
        0.5
      ],
      "rare": [
        0.27,
        0.65
      ],
      "epic": [
        0.42,
        0.8
      ],
      "legendary": [
        0.57,
        0.92
      ],
      "mythic": [
        0.7,
        1
      ]
    },
    "size_curve": 1.5,
    "steps_at_difficulty": [
      0.2,
      0.35,
      0.45
    ],
    "blended_fields": [
      "rod_pull_beats",
      "stamina",
      "tension_band_width",
      "min_tension_floor",
      "stamina_recovery_rate"
    ]
  },
  "_comment_fight": "Every number that controls how the fishing minigame FEELS. Tension and stamina are measured 0 to 1 and in stamina points per second. If fights feel too twitchy or too slow, this is the block to edit.",
  "fight": {
    "_comment_cast_bar": "How the cast bar moves, by the RARITY of the rod copy in your hands. sweep_ms is how long one pass from empty to full takes (higher is slower and easier to aim). wobble is how unsteady it is, 0 to 0.9: 0.35 means its speed swings anywhere from 65% to 135% of normal, so a common rod is quick AND hard to stop where you meant to, while a rare one moves at a steady, controlled pace. cast_bar_sweep_ms is only the fallback for a rod with no rarity at all. (Roadmap 4, phase 54.)",
    "cast_bar_sweep_ms": 1400,
    "cast_bar_by_rod_rarity": {
      "common": {
        "sweep_ms": 900,
        "wobble": 0.35
      },
      "uncommon": {
        "sweep_ms": 1050,
        "wobble": 0.2
      },
      "rare": {
        "sweep_ms": 1200,
        "wobble": 0.1
      },
      "epic": {
        "sweep_ms": 1350,
        "wobble": 0
      },
      "legendary": {
        "sweep_ms": 1450,
        "wobble": 0
      },
      "mythic": {
        "sweep_ms": 1550,
        "wobble": 0
      }
    },
    "_comment_line_cast": "Heavy line casts shorter. Anything stronger than line_cast_free_up_to_lb loses line_cast_penalty_per_10_lb of reach for every 10lb over, up to line_cast_penalty_max. Reach is on the same 0-1 scale as the cast bar, so 0.1 is a tenth of the bar. Each line's material adds its own cast_reach_bonus on top - see line_material_table. (Roadmap 4, phase 54.)",
    "line_cast_free_up_to_lb": 20,
    "line_cast_penalty_per_10_lb": 0.01,
    "line_cast_penalty_max": 0.1,
    "_comment_wait": "When each fish swims by the bait: a random moment between wait_minimum_ms and wait_maximum_ms, divided by the bait's (or lure's) bite_speed_mod, so better bait brings every fish sooner. See the bite block for how many come by and what decides whether they bite. (Roadmap 4, phase 55 widened this from 15 to 25 seconds, since up to three fish now share it.)",
    "wait_minimum_ms": 2000,
    "wait_maximum_ms": 25000,
    "_comment_stage_pause": "A settling beat before every new stage of a cast goes live, rolled fresh each time somewhere between these two numbers - long enough to see what the stage is asking for before it starts timing you, short enough that it never feels like waiting. Presses during it are ignored. (Roadmap 4, phase 54.) Since 2026-10-01 this only covers the cast, the wait and the Fish Happens bar right after the strike - for every step after that, encounter_pause below takes over.",
    "stage_pause_min_ms": 350,
    "stage_pause_max_ms": 550,
    "_comment_encounter_pause": "Once a fish has bitten, the beat before each step of the fight (Rod pull, Wear it out, Reel it in, Heads up!) is NOT the short stage_pause above - it is rolled from a range that shrinks as the fish gets harder (Angel, 2026-10-01: playtesters found it too quick; later the same day Angel cut every number here by 40% as the first version felt too long, and took the Fish Happens bar off it - right after the strike it keeps the short stage_pause). DIFFICULTY is a number from 0 (easy) to 1 (hardest): the venue's tier_difficulty, plus fish_weight times the fish's own fight difficulty (see fight_difficulty - mostly how big it is for its species, then its rarity). Before 2026-10-11 this was 0.45 x rarity plus 0.25 x size; fish_weight 0.7 keeps the same total. At difficulty 0 the pause is rolled anywhere in calm_ms. At difficulty 1 it is rolled from the venue's fastest_ms_by_tier to that plus hardest_spread_ms. In between, both ends slide smoothly. So the creek can never get faster than 0.6 seconds, the ocean can get down to 0.27 seconds. GEAR: a poor setup adds to the difficulty - mismatched_reel when the reel family does not suit the rod, per_outclassed_tier for every rod, reel or line piece per tier it is below the venue, fish_outweighs_line when the fish is heavier than the line - never more than max in total. Gear alone can never push a pause below gear_fastest_ms; only a hard fish can go faster than that. Junk and special items count as difficulty 0. See computeEncounterPause, js/game/fight.js.",
    "encounter_pause": {
      "calm_ms": [
        900,
        1500
      ],
      "hardest_spread_ms": 180,
      "fastest_ms_by_tier": {
        "creek": 600,
        "river": 480,
        "lake": 360,
        "ocean": 270
      },
      "tier_difficulty": {
        "creek": 0,
        "river": 0.1,
        "lake": 0.2,
        "ocean": 0.3
      },
      "fish_weight": 0.7,
      "gear": {
        "mismatched_reel": 0.15,
        "per_outclassed_tier": 0.1,
        "fish_outweighs_line": 0.15,
        "max": 0.4
      },
      "gear_fastest_ms": 480
    },
    "_comment_perfect_hookset": "A perfect hook set makes the rest of the fight slightly easier: the fish starts Wear it out with perfect_hookset_stamina_multiplier of its stamina, and a band perfect_hookset_band_bonus wider - and sells for perfect_hookset_value_bonus more. (Roadmap 4, phase 58 softened the stamina cut from 0.7 to 0.85 and added the band.)",
    "perfect_hookset_stamina_multiplier": 0.85,
    "perfect_hookset_band_bonus": 0.1,
    "perfect_hookset_value_bonus": 1.15,
    "tension_rise_per_second": 0.9,
    "tension_fall_per_second": 0.7,
    "_comment_tension_speed": "A rare fish has a very narrow safe band. If the meter moved at the same speed for everyone, that band would be physically impossible to sit inside. So the meter slows down as the band narrows - but not all the way, which is what makes rare fish demand real precision instead of luck. Reference band is the width that runs at full speed; the exponent decides how much narrower bands slow down. 1 would make every tier equally easy, 0 would make the top tiers impossible.",
    "tension_speed_reference_band": 0.5,
    "tension_speed_band_exponent": 0.6,
    "_comment_stamina": "How fast the fish tires while you keep pressure on. It only recovers when the line actually goes slack, which is what makes min_tension_floor matter.",
    "stamina_drain_per_second": 3.8,
    "_comment_wear_out_length": "Stretches the whole of Wear it out in time (Angel, 2026-10-02: it ended slightly too quickly). The fish tires, and gets its strength back, this many times more slowly - every stamina rate above, the tier's stamina_recovery_rate and run_stamina_recovery alike - so the fight plays the same, just this much longer. 1 is how it was; 1.25 is a quarter longer.",
    "wear_out_length_multiplier": 1.25,
    "_comment_band_motion": "The green band in Wear it out moves (Angel, 2026-10-02: holding it in one spot was too simple). DRIFT: the band's centre wanders gently side to side, never more than band_drift_by_rarity of the meter away from where it started (0.05 = 5% of the bar), so harder fish drift a little further. Since 2026-10-11 this table and band_narrowing_by_rarity are read by the fish's fight difficulty (see fight_difficulty), blending the two rows either side, not just its rarity - a missing row counts as no drift / no narrowing. It wanders on two slow waves, band_drift_periods_seconds long, so it never settles into an exact back-and-forth, and it eases in over band_drift_ramp_seconds so the fight always starts dead centre. NARROWING: fish as hard as a rare one and up have a chance of the band slowly closing in as the fish tires - by the time the fish is spent it is narrowing_at_end narrower (0.3 = 30%). chance is how often that happens, rolled fresh for every fight. The drag still sets how wide the band starts. Never narrower than 0.04 of the bar. See computeBandMotion, js/game/fight.js.",
    "band_drift_by_rarity": {
      "common": 0.03,
      "uncommon": 0.04,
      "rare": 0.05,
      "epic": 0.06,
      "legendary": 0.07,
      "mythic": 0.08
    },
    "band_drift_periods_seconds": [
      4.5,
      2.7
    ],
    "band_drift_ramp_seconds": 1.5,
    "band_narrowing_by_rarity": {
      "rare": {
        "chance": 0.5,
        "narrowing_at_end": 0.3
      },
      "epic": {
        "chance": 0.65,
        "narrowing_at_end": 0.36
      },
      "legendary": {
        "chance": 0.8,
        "narrowing_at_end": 0.42
      },
      "mythic": {
        "chance": 1,
        "narrowing_at_end": 0.48
      }
    },
    "_comment_danger": "How long you can sit outside the safe band before losing the fish. Filling at 1.0 per second means about one second of slack line, or one second of over-pulling, and it is gone.",
    "danger_fill_per_second": 1,
    "danger_drain_per_second": 1.5,
    "_comment_drag": "Wear it out and the DRAG SETTING. The player sets the drag on each reel before casting (0 to 1 of the reel's own drag_lb, never below min_drag_fraction; a reel never set sits at default_drag_fraction; fallback_max_drag_lb is only for a setup with no reel drag at all). The fight compares that drag with the fish's own weight. Heavier drag tires the fish faster (drag ratio to the power drag_drain_power, clamped to drag_drain_min..max - also how fast tension climbs) but narrows the green band (ratio to the power -drag_band_power, clamped to drag_band_min..max). Lighter drag is the other way round - and the fish RUNS more often: run_base_per_second, times (0.5 + the fish's aggression), times the ratio to the power -run_ratio_power (clamped to run_ratio_min..max). A run lasts run_seconds_min..max: the fish takes line, gets run_stamina_recovery of its full stamina back per second, and hauls on the tension (run_tension_push_per_second, harder against a heavier drag). Pulling too tight fills the danger bar faster when the drag is heavier than the line, and faster again when the fish outweighs the line - so a fish up to heavy_fish_line_multiple times the line's strength can be landed, with a light drag and a careful hand; heavier than that and the line snaps. See computeDragEffects, js/game/fight.js. (Roadmap 4, phase 58.)",
    "default_drag_fraction": 0.5,
    "min_drag_fraction": 0.1,
    "fallback_max_drag_lb": 15,
    "drag_drain_power": 0.5,
    "drag_drain_min": 0.6,
    "drag_drain_max": 1.6,
    "drag_band_power": 0.35,
    "drag_band_min": 0.7,
    "drag_band_max": 1.4,
    "_comment_gear_band": "How much the GEAR changes the Wear it out band (Angel, 2026-10-11: early players were punished too hard by starter gear). The line's tension_forgiveness, the reel's tension_forgiveness_mod and the drag (above) together make the band wider or narrower than the fish's own tension_band_width. Only gear_band_penalty_share of a narrowing is kept (0.4 = 40%, so gear that would have made the band 30% narrower makes it 12% narrower), and gear_band_bonus_share of a widening. 1 and 1 would be the full old effect. The hardest band still comes from the fish: heavy for its kind and rare. See createFightSession, js/game/fight.js.",
    "gear_band_penalty_share": 0.4,
    "gear_band_bonus_share": 0.75,
    "run_base_per_second": 0.12,
    "run_ratio_power": 0.6,
    "run_ratio_min": 0.5,
    "run_ratio_max": 2.5,
    "run_seconds_min": 0.8,
    "run_seconds_max": 1.6,
    "run_stamina_recovery": 0.12,
    "run_tension_push_per_second": 0.6,
    "heavy_fish_line_multiple": 2,
    "_comment_mismatched_reel_penalty": "How wearing the wrong family of reel on a rod shows up in a fight - not whether it is winnable, only how efficiently it runs. Applied to a reel's own retrieve_speed and drag_lb alike, only when computeSetupFitness (js/engine/conditions.js) finds the equipped reel's family is not one this rod's own type accepts. A matched pair is completely unaffected - this multiplier never touches anything when rod_type_fit_table already says yes. (Roadmap 3, phase 42.)",
    "mismatched_reel_penalty": 0.85
  },
  "catch": {
    "_comment_size_bands": "How a rolled size lands inside its species' own min-max range, worked out as a fraction of that span - 0 is the smallest that species gets, 1 is its known maximum. Every fish uses the same bands; only the pounds they translate to differ per species. A band is picked by weight (odds_weight), heavily favouring the first one, then the size is rolled evenly somewhere inside whichever band came up.",
    "size_bands": [
      {
        "id": "typical",
        "max_fraction": 0.45,
        "odds_weight": 100
      },
      {
        "id": "solid",
        "max_fraction": 0.7,
        "odds_weight": 42
      },
      {
        "id": "big",
        "max_fraction": 0.85,
        "odds_weight": 16
      },
      {
        "id": "huge",
        "max_fraction": 0.97,
        "odds_weight": 5
      },
      {
        "id": "giant",
        "max_fraction": 1,
        "odds_weight": 1
      }
    ],
    "_comment_escalation": "Landing in the top band (giant) earns one more roll of the dice: usually nothing, but on a success the size is pushed one band-width further out and the dice is rolled again. Each extra link is exactly as unlikely as the last, so a chain long enough to beat the species' known maximum - a world record - is possible but genuinely rare.",
    "size_escalation_chance": 0.12,
    "_comment_max_escalation_links": "The hard ceiling on that chain, and so on how far past its known maximum the biggest possible fish in the game can go. At 8 links and the chance above it is never reached in practice, but it is what decides the top of the scale, and it also stops a chance of 1 looping forever. Set it to 0 to switch world records off entirely.",
    "max_escalation_links": 8,
    "_comment_perfect_setup": "How much one matching perfect_setup field (see a fish's own entry - rod, line, bait, lure, rig, depth) multiplies that fish's odds of being hooked. Applied once per matching field, so a fish naming all six and matching every one gets this number to the sixth power. A field that is absent is not a preference; one that is present but does not match never subtracts anything - it just does not add.",
    "perfect_setup_bonus_per_field": 1.15
  },
  "_comment_hookset": "Stage 4 of a cast - Fish Happens, setting the hook. The hook-set bar fills once, 0 to 1, over the fish's own tier's hookset_bar_ms (difficulty_tiers.json), plus the rod action's hookset_window_mod in milliseconds. The target zone (green) lands at a random spot between target_min_position and target_max_position. HOW WIDE IT IS (Angel, 2026-10-11: it was too narrow for everyone, and starter tackle made it narrowest of all): mostly the FISH - width_by_rarity is read at the fish's fight difficulty (see fight_difficulty: how big it is for its kind, with its rarity setting the range), blending the two rows either side, so a small common fish gets the common number and a giant mythic the mythic one. The TACKLE then adds a little on top: grace_by_rarity for the rarer of the bait and lure, plus rig_grace_by_rarity for the rig (all as shares of the bar, 0.01 = 1% of the bar). The perfect strip (gold) is the middle share of the target from perfect_share_by_rarity, read the same way, so it closes in a little on harder fish too (perfect_share is only used if that table is missing; default_grace only if width_by_rarity is missing). A miss loses the fish at its tier's hookset_miss_escape chance, plus up to miss_size_escape_bonus more for a fish near its species' maximum size, never above escape_chance_cap. A clean set on junk or a special item lands it right there non_fish_catch_after_hookset of the time; a fish is caught there only when it plays no minigames at all (see fight_difficulty). See computeHooksetGrace and buildHooksetBar, js/game/fight.js, and js/game/encounter.js. (Roadmap 4, phase 56.)",
  "hookset": {
    "width_by_rarity": {
      "common": 0.22,
      "uncommon": 0.2,
      "rare": 0.17,
      "epic": 0.145,
      "legendary": 0.125,
      "mythic": 0.11
    },
    "grace_by_rarity": {
      "common": 0,
      "uncommon": 0.01,
      "rare": 0.02,
      "epic": 0.03,
      "legendary": 0.04,
      "mythic": 0.05
    },
    "rig_grace_by_rarity": {
      "common": 0.005,
      "uncommon": 0.01,
      "rare": 0.015,
      "epic": 0.02,
      "legendary": 0.025,
      "mythic": 0.03
    },
    "perfect_share_by_rarity": {
      "common": 0.38,
      "uncommon": 0.36,
      "rare": 0.34,
      "epic": 0.31,
      "legendary": 0.28,
      "mythic": 0.25
    },
    "default_grace": 0.1,
    "target_min_position": 0.4,
    "target_max_position": 1,
    "perfect_share": 0.3333,
    "default_fill_ms": 1200,
    "minimum_fill_ms": 400,
    "miss_size_escape_bonus": 0.2,
    "escape_chance_cap": 0.95,
    "non_fish_catch_after_hookset": 0.85,
    "_comment_bite_reaction": "The bite itself, just before the Fish Happens bar. The moment a fish bites, a gold ! pops up over the bobber, and its ring runs down over reaction_window_ms. Strike inside that and it is a quick hook: the catch sells for quick_hook_value_bonus more (on top of a perfect set's bonus) and the ! stays up through Fish Happens. Too slow, and the ! goes - and the fish gets away slow_reaction_escape_share of this fish's missed-set escape chance (see above); if it stays on, Fish Happens goes on as normal. Pressing while the water stirs just before the bite rules out the quick hook for that bite, so holding or hammering the button never wins it. See judgeBiteReaction, js/game/encounter.js.",
    "reaction_window_ms": 600,
    "quick_hook_value_bonus": 1.05,
    "slow_reaction_escape_share": 0.5
  },
  "_comment_rod_pull": "Stage 5 of a cast - Rod pull. A row of circles flashes once in a rhythm, then a ring closes in on each one in the same rhythm and the player presses as it lands. How many beats is rod_pull_beats (difficulty_tiers.json - 3 at the easiest up to 7 for the hardest, blended by the fish's fight difficulty, see fight_difficulty); the gaps between beats are built like a bar of music, from mixed note lengths at a tempo set by the fish's fight difficulty (see _comment_rhythm below). A press within grace_ms of a beat is a hit, and within perfect_ms it is a PERFECT hit; a little further out, up to off_beat_ms, it is a miss on that beat; further than that it is ignored. A beat that passes without a press is a miss. breath_ms is the pause between the pattern flashing and the first ring closing. approach_ms is how long a ring takes to close. The first miss in an encounter loses the fish first_miss_escape of the time, and every miss after that adds escape_per_extra_miss. Once the rhythm is done, junk and special items are caught non_fish_catch_after of the time; a fish is caught there only when it plays a single minigame (see fight_difficulty). See js/game/rod-pull.js. (Roadmap 4, phase 57.)",
  "rod_pull": {
    "_comment_rhythm": "How the gaps between notes are picked (Angel, 2026-10-01: varied rhythms you have to read, like eighth-eighth-quarter, never 2.5-second waits). Every fish gets a TEMPO - how long one quarter note lasts - sliding from quarter_note_ms_easiest at fight difficulty 0 to quarter_note_ms_hardest at fight difficulty 1 (see fight_difficulty; before 2026-10-11 it went by rarity alone). Each gap is then one of note_values, picked at random by weight: beats is its length in quarter notes (0.5 is an eighth, 0.75 a dotted eighth, 1.5 a dotted quarter), and its weight slides from weight_easiest to weight_hardest the same way, so easy fish play plain, roomy rhythms and the hardest get quick, syncopated ones. Any note that would come out shorter than gap_ms_min or longer than gap_ms_max at that tempo is left out. So the easiest fish's gaps are 450, 675 or 900ms, and the hardest's 300, 450, 600 or 900ms (mostly the short ones). Angel, 2026-10-11: the gaps felt slightly too long and too varied, so the tempo went from 1200-600 to 900-600, the longest gap from 1200 to 900ms and the half note came out - the gaps are about a quarter shorter on average and closer together, but still mixed so you have to read them. Two rules keep it from feeling like a metronome: the same gap never comes three times in a row, and every rhythm has at least two different gaps in it.",
    "quarter_note_ms_easiest": 900,
    "quarter_note_ms_hardest": 600,
    "gap_ms_min": 300,
    "gap_ms_max": 900,
    "note_values": [
      {
        "name": "eighth",
        "beats": 0.5,
        "weight_easiest": 3,
        "weight_hardest": 3
      },
      {
        "name": "dotted eighth",
        "beats": 0.75,
        "weight_easiest": 1,
        "weight_hardest": 2
      },
      {
        "name": "quarter",
        "beats": 1,
        "weight_easiest": 3,
        "weight_hardest": 2
      },
      {
        "name": "dotted quarter",
        "beats": 1.5,
        "weight_easiest": 0,
        "weight_hardest": 0.5
      }
    ],
    "_comment_breath": "The pause between the last flash of the pattern and the first ring starting to close - the moment to get ready to copy it. Was 600 (hard-coded); 800 since 2026-10-01 (Angel).",
    "breath_ms": 800,
    "default_beats": 3,
    "grace_ms": 160,
    "_comment_perfect": "Angel, 2026-10-11: every press shows how it went - the ring and circle turn red for a miss, green for a good press, and gold with a sparkle for a perfect one (a hit within perfect_ms of the beat, either side), each with its own sound, and the rod in the water kicks back as you drive the hook in. Perfect is ONLY a look and a sound: it counts exactly like a good press, so it never changes whether you catch the fish. 0 turns perfect off.",
    "perfect_ms": 60,
    "off_beat_ms": 250,
    "approach_ms": 700,
    "first_miss_escape": 0.25,
    "escape_per_extra_miss": 0.28,
    "non_fish_catch_after": 0.95,
    "_comment_hit_pitch": "Each good press in a row plays the hit sound a little higher, climbing a major scale (Angel, 2026-10-04: more satisfying). The numbers are semitones above the sound's normal pitch for the 1st, 2nd, 3rd... good press in a row: 0, 2, 4, 5, 7, 9, 11, 12 is do-re-mi-fa-so-la-ti-do. A miss starts it over from the bottom. Past the end of the list it stays on the last note. An empty list turns this off.",
    "hit_pitch_steps": [
      0,
      2,
      4,
      5,
      7,
      9,
      11,
      12
    ]
  },
  "_comment_reel_in": "Stage 7 of a cast - Reel it in, once the fish is spent. Every tap pushes a marker tap_push along the bar; the fish pulls it back drift_per_second, times (drift_calm_multiplier + drift_per_aggression x its aggression). The target range is band_center plus or minus band_half_width (centre_share of it is drawn as the bright centre). With the marker in range the fish comes in: over the fish's own reel-in time at the centre (see _comment_duration below), falling to edge_rate of that speed at the range's edge, and nothing outside it. Fish (never junk or special items) JUMP or DIVE: the gap before each is rolled between event_gap_min_seconds and event_gap_max_seconds - an aggressive fish rolls from the shorter end, its top end pulled down by up to event_gap_aggression_cut of the span; a warning shows for event_warning_ms; then it lasts event_seconds_min..max (aggressive fish use more of the span). Taps during one push nothing, and each rolls the hook pulling free: hook_out_first, plus hook_out_per_extra for every extra tap in the same one. A jump costs jump_progress_loss_min..max of the progress, but the fish does not pull while it is in the air; a dive pulls the marker back dive_drift_multiplier times as hard. A perfect hook set spaces them out by perfect_event_gap_multiplier (never past event_gap_max_seconds) and multiplies the hook-out chance by perfect_hook_out_multiplier. See js/game/reel-in.js. (Roadmap 4, phase 59.)",
  "reel_in": {
    "marker_start": 0.2,
    "tap_push": 0.08,
    "drift_per_second": 0.22,
    "drift_calm_multiplier": 0.6,
    "drift_per_aggression": 0.6,
    "band_center": 0.62,
    "band_half_width": 0.16,
    "centre_share": 0.33,
    "_comment_duration": "How long Reel it in takes with the marker held in the bright centre (Angel, 2026-10-01: it ended too quickly, and should not feel the same every time). Each fish gets its own time: duration_seconds_easiest at fight difficulty 0, up to duration_seconds_hardest at fight difficulty 1, sliding evenly in between (see fight_difficulty - mostly how big the fish is for its species, then its rarity; before 2026-10-11 this mixed 60% rarity and 40% size here). On top of that, every fish's time is nudged at random by up to duration_wobble either way (0.1 = 10%). Those times are for a normal reel (retrieve_speed 1): a faster reel divides the time by its retrieve_speed, a slower one stretches it, and a reel that does not suit its rod is slowed by the mismatch penalty. Keeping the marker off-centre makes it take longer.",
    "duration_seconds_easiest": 6,
    "duration_seconds_hardest": 18,
    "duration_wobble": 0.1,
    "edge_rate": 0.4,
    "_comment_event_gap": "Jumps and dives come anywhere from 1.5 to 8 seconds apart (Angel, 2026-10-01). Was 3-7, then 2.5-5.5.",
    "event_gap_min_seconds": 1.5,
    "event_gap_max_seconds": 8,
    "event_gap_aggression_cut": 0.5,
    "event_warning_ms": 450,
    "event_seconds_min": 0.8,
    "event_seconds_max": 1.6,
    "jump_progress_loss_min": 0.03,
    "jump_progress_loss_max": 0.08,
    "dive_drift_multiplier": 2,
    "hook_out_first": 0.05,
    "hook_out_per_extra": 0.03,
    "perfect_event_gap_multiplier": 1.33,
    "perfect_hook_out_multiplier": 0.6,
    "_comment_drag_drift": "The DRAG SETTING changes how fast the fish pulls the marker back when you stop tapping (Angel, 2026-10-01). The pull is multiplied by drag_drift_at_loosest with the drag turned all the way down, drag_drift_at_default at the reel's default setting, and drag_drift_at_tightest turned all the way up, sliding smoothly in between. So a tight drag makes Reel it in easier - but in Wear it out a tight drag is what snaps the line on a fish heavier than the line, so only a loose drag can land those. That is the trade-off: tight for easy fish, loose for a wider variety at a harder Reel it in.",
    "drag_drift_at_loosest": 1.5,
    "drag_drift_at_default": 1,
    "drag_drift_at_tightest": 0.6,
    "_comment_band_motion": "The green range moves too (Angel, 2026-10-02), the same way as Wear it out's band (see fight._comment_band_motion): it DRIFTS side to side by up to band_drift_by_rarity - only for the hardest fish, so ordinary fish stay a steady rhythm - and for fish as hard as a rare one and up it has a chance of NARROWING as the fish comes in, narrowing_at_end narrower once it is all the way in. Never narrower than 0.03 either side of the centre. Like Wear it out, both tables are read by the fish's fight difficulty, blending the rows either side (a missing row counts as none). Junk and special items never move.",
    "band_drift_by_rarity": {
      "epic": 0.04,
      "legendary": 0.07,
      "mythic": 0.1
    },
    "band_drift_periods_seconds": [
      3.8,
      2.3
    ],
    "band_drift_ramp_seconds": 1.5,
    "band_narrowing_by_rarity": {
      "rare": {
        "chance": 0.5,
        "narrowing_at_end": 0.3
      },
      "epic": {
        "chance": 0.65,
        "narrowing_at_end": 0.36
      },
      "legendary": {
        "chance": 0.8,
        "narrowing_at_end": 0.42
      },
      "mythic": {
        "chance": 1,
        "narrowing_at_end": 0.48
      }
    }
  },
  "_comment_heads_up": "Stage 8 of a cast - Heads up!, a surprise. As Rod pull, Wear it out or Reel it in starts, trigger_chance of the time (never with Simplified Fights on) the player must tap at the right speed for one of durations_seconds. A dial shows their taps per minute - the taps in the last rate_window_seconds (never counted over less than rate_minimum_window_seconds, so two quick first taps cannot spike it) - with the hidden target from target_apm_by_rarity marked green, no numbers (since 2026-10-11 read by the fish's fight difficulty, blending the rows either side - see fight_difficulty). Every earlier Heads up! in the same encounter raises both ends by repeat_step_apm. While the needle is in the green a bar fills; it needs required_share of the time. Win: the fish sells for win_bonus_min..max more. Lose: a fresh random lose_escape_min..max chance it gets away. See js/game/heads-up.js. (Roadmap 4, phase 60.)",
  "heads_up": {
    "trigger_chance": 0.15,
    "durations_seconds": [
      5,
      10,
      15
    ],
    "target_apm_by_rarity": {
      "common": [
        80,
        120
      ],
      "uncommon": [
        100,
        150
      ],
      "rare": [
        130,
        180
      ],
      "epic": [
        160,
        210
      ],
      "legendary": [
        190,
        240
      ],
      "mythic": [
        210,
        250
      ]
    },
    "default_target_apm": [
      80,
      120
    ],
    "repeat_step_apm": 55,
    "required_share": 0.45,
    "rate_window_seconds": 2,
    "rate_minimum_window_seconds": 1,
    "win_bonus_min": 0.02,
    "win_bonus_max": 0.06,
    "lose_escape_min": 0.03,
    "lose_escape_max": 0.15
  },
  "_comment_bite": "Stages 2 and 3 of a cast - Waiting, and Will it bite? Up to fish_per_cast fish swim by the bait, each chosen by venue, depth and season. Each checks the time of day, the weather, what is on the hook, how visible the line is, whether the rod can even feel it, and whether the bait is a sensible size for it (presentation_size_table). The first one that is happy bites; one that is not swims off and leaves a hint. leave_after_ms is how long after the last fish swims off before the cast ends with nothing. size_falloff_power is how fast the odds drop outside a bait's size range: at twice its top weight a fish bites (1/2)^power of the time. aggression_size_bonus and aggression_luck shape each fish's aggression on top of its tier's own (difficulty_tiers.json). See js/game/bite.js. (Roadmap 4, phase 55.) quiet_cast_chance_by_tier: the chance, by the place's tier, that a cast is simply quiet and nothing comes by at all - it keeps a day's takings near what they were before setups could target fish, without touching prices (Angel, 2026-10-04). Angel found that much dead time with no hints felt bad, so it is now 1 in 6 everywhere (2026-10-08), accepting that players earn more. Targeted fish are lifted to make up for it, so their 1-in-N odds still hold per cast.",
  "bite": {
    "fish_per_cast": 5,
    "leave_after_ms": 1200,
    "size_falloff_power": 2,
    "aggression_size_bonus": 0.2,
    "aggression_luck": 0.1,
    "quiet_cast_chance_by_tier": {
      "creek": 0.1667,
      "river": 0.1667,
      "lake": 0.1667,
      "ocean": 0.1667
    },
    "_comment_linger": "A fish that is going to bite sometimes hangs about first (Angel, 2026-10-11: bites came too steadily, and the quiet wait is the cozy part). chance: how often a bite is held back (0.5 = half of them; 0 turns it off). extra_min_ms / extra_max_ms: how much longer that bite takes, rolled at random between the two (2000-5000 = 2 to 5 seconds). Other bites still come as quick as ever. Only real time changes: the in-game clock moves the same amount per cast, so money per in-game day is unchanged. Pure luck, never a marble bag. See rollBiteLingerMs, js/game/bite.js.",
    "linger": {
      "chance": 0.5,
      "extra_min_ms": 2000,
      "extra_max_ms": 5000
    }
  },
  "_comment_matching_slots": "Matching slots stack (Angel, 2026-10-09). Your bait, lure and rig each count as a match for a fish when they carry something it wants (one of its bait_tags, or for the rig one of its rig_tags too). Every match after the first multiplies that fish's chance to swim over by bonus_per_extra_slot, so the right bait on the right rig, or a bait and a lure together, pulls a fish in harder than bait alone: 2 means two matches are 2x and all three are 4x. 1 turns it off. Rare and rarer fish on their favourite setup are still held to targeting.one_in_by_rarity below, so this mostly changes common and uncommon fish. See computeMatchingSlotsMultiplier in js/game/bite.js.",
  "matching_slots": {
    "bonus_per_extra_slot": 2
  },
  "_comment_targeting": "How much your setup decides which fish swims over (Angel, 2026-10-04, reworked 2026-10-17 as a chance ladder: every right choice adds to the chance). dislike_hook: a fish that does not want what is on your hook, or how your rig fishes it, is this many times as likely to come by (0.15 = about 7 times less often). wrong_time: the same for each of the hour and the weather it is not feeding in. one_in_by_rarity: with every favourite in a fish's perfect_setup matched, at its favourite depth, and its time, weather and season right, it bites about 1 in this many casts. Rarer is always harder. A rarity left out here gets no targeting, only catch.perfect_setup_bonus_per_field. piece_weights: how much each favourite piece a fish names is worth - hook, bait, lure, rig, or a favourite time or weather for a fish no lure suits. A fish can favour any mix (Angel: not every fish needs a lure and a rig). The share of the ladder matched (matched weight / weight of the pieces it names) to the power ladder_power scales the 1 in N: a bait-and-rig fish with only its bait is about 1 in 7 for an uncommon. Away from its favourite depth there is no lift at all. never_zero (Angel, 2026-10-17): nothing is ever impossible. wrong_food: how often a fish takes food it does not want, or bait on a rig it does not like, compared to food it does (0.025 = 1 in 40 as often). off_condition: the same for each of its time, weather and season that is wrong (0.167 = about 1 in 6 as often, so two wrong is about 1 in 36 and three about 1 in 216). These are the whole effect: part is the fish coming by less often (dislike_hook, wrong_time; a wrong season only makes it scarcer), the rest is it biting less often. no_ceiling_rarities: rarities that are only lifted, never held down - one_in_by_rarity normally also caps how often a fish of that rarity can bite. max_total_share caps how much of the water targeted fish can take between them. min_take_chance: a fish that would turn this setup down more often than not anyway (bait far too small or too big for it, too small for the rod to feel) gets no lift at all below this chance of taking it. full_match_one_in_by_rarity (Angel, 2026-10-30): the player who has worked a fish out and gone after it - every favourite piece matched, at its favourite depth, and its time, weather and season all right - gets this 1 in N instead of one_in_by_rarity. Picked so an average player LANDS one about every 8 casts for a rare, 18 for an epic, 40 for a legendary and 75 for a mythic (some get away in the fight, more the rarer they are). Everything short of that - part of the setup, the wrong hour, or not trying for it at all - keeps one_in_by_rarity, so rarity holds for players who don't know the setup yet. A rarity left out uses one_in_by_rarity for both. Run node tools/check-targeting.mjs to see the real numbers for every fish. See findTargetOneIn in js/game/bite.js.",
  "targeting": {
    "dislike_hook": 0.15,
    "wrong_time": 0.3,
    "one_in_by_rarity": {
      "uncommon": 3,
      "rare": 8,
      "epic": 15,
      "legendary": 35,
      "mythic": 70
    },
    "full_match_one_in_by_rarity": {
      "rare": 7,
      "epic": 14,
      "legendary": 28,
      "mythic": 45
    },
    "piece_weights": {
      "hook": 1,
      "bait": 1,
      "rig": 1.5,
      "lure": 2.5,
      "time": 2.5,
      "weather": 2.5
    },
    "ladder_power": 1,
    "never_zero": {
      "wrong_food": 0.025,
      "off_condition": 0.167
    },
    "no_ceiling_rarities": [
      "uncommon"
    ],
    "max_total_share": 0.8,
    "min_take_chance": 0.25
  },
  "_comment_weather_moods": "Bad weather changes who is out (Angel, 2026-10-04). In each weather named under by_weather, a small fish (the biggest of its kind is small_fish_max_lb or less) comes by small_fish times as often, and a predator comes by predators times as often and is predator_aggression_bonus more aggressive, so it fights harder. A fish that is both small and a predator counts as small: it hides. Predators are the fish whose family is in predator_families; a fish can say \"predator\": true or false itself to override that. note is the line shown when the weather turns. See js/game/bite.js.",
  "weather_moods": {
    "small_fish_max_lb": 5,
    "predator_families": [
      "pike",
      "bass",
      "walleye",
      "gar",
      "catfish",
      "trout",
      "burbot",
      "eel",
      "knifefish",
      "shark",
      "deepsea_shark",
      "houndshark",
      "jack",
      "barracuda",
      "tuna",
      "billfish",
      "wahoo",
      "mackerel",
      "snake_mackerel",
      "hairtail",
      "lancetfish",
      "grouper",
      "snapper",
      "snook",
      "tarpon",
      "cobia",
      "bluefish",
      "dolphinfish",
      "needlefish",
      "ladyfish",
      "kahawai",
      "seabass",
      "cod",
      "hake",
      "kingklip",
      "dory",
      "anglerfish"
    ],
    "by_weather": {
      "storm": {
        "small_fish": 0.2,
        "predators": 2.5,
        "predator_aggression_bonus": 0.15,
        "note": "Small fish are hiding from the storm, and the big predators are out hunting."
      },
      "rain": {
        "small_fish": 0.6,
        "predators": 1.75,
        "predator_aggression_bonus": 0.075,
        "note": "The rain is sending small fish deeper, and the predators are getting bolder."
      }
    }
  },
  "_comment_presentation_size_table": "What a bait or lure's size word stands for: the range of fish weights that will happily take it. A fish outside the range might still bite, but the further outside, the less likely - see size_falloff_power in the bite block. With a bait and a lure both on, the bigger of the two is what the fish sees. A size with no max_fish_lb has no upper limit. (Roadmap 4, phase 55.)",
  "presentation_size_table": {
    "tiny": {
      "min_fish_lb": 0,
      "max_fish_lb": 5
    },
    "small": {
      "min_fish_lb": 0.05,
      "max_fish_lb": 20
    },
    "medium": {
      "min_fish_lb": 0.5,
      "max_fish_lb": 80
    },
    "large": {
      "min_fish_lb": 3,
      "max_fish_lb": 600
    },
    "huge": {
      "min_fish_lb": 20
    }
  },
  "_comment_ui": "Numbers that only change what the player is shown, never what the game does.",
  "ui": {
    "_comment_event_log_length": "How many lines the cast log on the Fish screen remembers. Older lines are dropped, which is what stops a long session growing the save file forever.",
    "event_log_length": 40,
    "_comment_rare_catch_mention": "A catch this unlikely or rarer gets an \"About 1 cast in N with this setup\" line. Deliberately low: saying \"1 cast in 12\" about a bluegill would make the line meaningless by the time something genuinely rare turned up. 0.02 is one cast in fifty.",
    "rare_catch_mention_below": 0.02
  },
  "_comment_wildlife": "Background animals in the living water on the Fish tab (Angel, 2026-10-03). Purely for looks - they never change a catch. Every so often (a random wait between the two numbers of seconds) the game rolls chance_per_check; on a success one animal from that tier's list plays somewhere in the background. A tier's rare animal, if it has one, replaces the normal pick 1 time in one_in. They can appear at any time on the Fish tab and during every stage of a catch, fight included (Angel, 2026-10-04), but never with Reduce motion on. Every place has its own list under places below; the tier lists here are the fallback.",
  "scene_taps": {
    "_comment": "Little things in the picture you can tap, just for fun (Angel, 2026-10-14). A hidden surprise: not in the guide or the tutorial. Each place's scene in locations.json names its tap toy (\"tap\"), and only tapping that thing does anything. The turtle rule for all of them: one tap does something small; another within tap_window_seconds does more; taps_to_leave taps in a row give the payoff (leave_seconds long). away_seconds after the payoff starts it comes back (return_seconds). The numbers at the top are for every toy; a toy under \"toys\" can change its own. Read by js/game/scene-taps.js.",
    "tap_window_seconds": 10,
    "taps_to_leave": 3,
    "wiggle_seconds": 1.4,
    "leave_seconds": 6,
    "away_seconds": 60,
    "return_seconds": 6,
    "toys": {
      "turtles": {
        "leave_seconds": 7,
        "return_seconds": 9
      },
      "frog": {
        "leave_seconds": 3,
        "return_seconds": 4
      },
      "felucca": {
        "leave_seconds": 9,
        "return_seconds": 9
      },
      "lilyfrog": {
        "leave_seconds": 4,
        "return_seconds": 4
      },
      "crab": {
        "leave_seconds": 4,
        "return_seconds": 4
      },
      "ghostcrab": {
        "leave_seconds": 3,
        "return_seconds": 3
      },
      "lighthouse": {
        "leave_seconds": 5,
        "away_seconds": 30,
        "return_seconds": 0.5
      },
      "baobab": {
        "leave_seconds": 5,
        "away_seconds": 30,
        "return_seconds": 0.5
      },
      "cat": {
        "leave_seconds": 8,
        "return_seconds": 6
      },
      "marker": {
        "leave_seconds": 5,
        "away_seconds": 30,
        "return_seconds": 0.5
      },
      "gull": {
        "leave_seconds": 4,
        "away_seconds": 30,
        "return_seconds": 0.5
      },
      "frond": {
        "leave_seconds": 8,
        "away_seconds": 30,
        "return_seconds": 0.5
      },
      "pohutukawa": {
        "leave_seconds": 4,
        "away_seconds": 60,
        "return_seconds": 4
      }
    }
  },
  "wildlife": {
    "seconds_between_checks_min": 20,
    "seconds_between_checks_max": 45,
    "chance_per_check": 0.3,
    "animals": {
      "creek": [
        "bird"
      ],
      "river": [
        "jumping_fish"
      ],
      "lake": [
        "jumping_fish"
      ],
      "ocean": [
        "dolphins",
        "orca",
        "seagulls"
      ]
    },
    "_comment_places": "A place listed here uses its own list of animals instead of its tier's. Since 2026-10-12 (Angel) every place has its own animals that really live there; the tier lists above are only for a new place nobody has given a list yet. The loon belongs to Lake Erie only (Angel, 2026-10-11). An animal listed twice comes twice as often: the River Bend gator is listed twice (Angel, 2026-10-31: it was hardly ever seen). Turtles only show at a place whose scene in locations.json has turtles on a log. Animal names the game knows: bird, jumping_fish, loon, lake_monster, dolphins, orca, seagulls, heron, turtles, gator, crocodile, egret, boto (pink river dolphin), macaws, caspian_seal, flamingos, fish_eagle, otter, black_kite, cormorant, pelican, shark_fin, whale_spout, frigatebird, sea_turtle, humpback, gannets, fur_seal.",
    "places": {
      "cypress_creek_texas": [
        "heron",
        "turtles",
        "bird",
        "jumping_fish"
      ],
      "river_bend": [
        "gator",
        "gator",
        "heron",
        "jumping_fish"
      ],
      "nile_river_egypt": [
        "egret",
        "crocodile",
        "jumping_fish"
      ],
      "amazon_river_brazil": [
        "boto",
        "macaws",
        "jumping_fish"
      ],
      "lake_erie": [
        "loon",
        "jumping_fish",
        "seagulls"
      ],
      "caspian_sea": [
        "caspian_seal",
        "flamingos",
        "jumping_fish"
      ],
      "lake_malawi": [
        "fish_eagle",
        "otter",
        "jumping_fish"
      ],
      "osaka_bay": [
        "black_kite",
        "cormorant",
        "dolphins"
      ],
      "salt_jetty": [
        "pelican",
        "seagulls",
        "dolphins"
      ],
      "offshore_wreck": [
        "shark_fin",
        "whale_spout",
        "frigatebird",
        "orca"
      ],
      "key_west_florida": [
        "pelican",
        "sea_turtle",
        "frigatebird",
        "dolphins"
      ],
      "mozambique": [
        "humpback",
        "dolphins",
        "seagulls"
      ],
      "new_zealand": [
        "gannets",
        "orca",
        "fur_seal"
      ]
    },
    "_comment_calls": "Animals you also hear. Any place with one of these animals on its list plays its call in the background sounds: a chance to call every seconds_between_chances (give or take), taking it chance of the time. The loon used to get a chance every 9 seconds at 60% at every lake; now it is about once every minute, and only where it lives (Angel, 2026-10-11: it called too often). Animal calls the game knows: loon.",
    "calls": {
      "loon": {
        "seconds_between_chances": 24,
        "chance": 0.4
      }
    },
    "_comment_rare_animals": "1 in 1000 of the lake's animals is the monster. With the numbers above an animal plays about every 2 minutes, so most players will only ever see it once or twice, if at all.",
    "rare_animals": {
      "lake": {
        "animal": "lake_monster",
        "one_in": 1000
      }
    }
  },
  "_comment_durability": "Gear that wears out. Two separate mechanics: rods, reels and lines wear down gradually and are destroyed for good once their condition hits zero, unless the player repairs them first by trading in two spare copies of the same piece at the same rarity or the one directly below (repair below; Angel, 2026-10-14, narrowed 2026-10-15). Lures and rigs do not wear down; instead each failed cast rolls a chance to lose the equipped one outright, except a snapped line, which always takes them both.",
  "durability": {
    "_comment_max_by_rarity": "Starting/maximum condition for a rod, reel or line, purely by its own rarity. Raised 3x on 2026-09-27 (Angel): at the old values a common rod lasted 45 casts and a line 30, so replacing gear from boxes cost about as much as a creek day earned. Raised another 35% on 2026-10-14 (Angel), so a common rod now lasts about 180 casts and a line about 120 (it was 135 and 90), so something needs replacing every few sittings - often enough that opening boxes stays exciting, cheap enough that it never eats the whole day. Check with node tools/simulate-career.mjs.",
    "max_by_rarity": {
      "common": 365,
      "uncommon": 535,
      "rare": 729,
      "epic": 1600,
      "legendary": 2236,
      "mythic": 3888
    },
    "_comment_wear_per_cast": "How much condition one cast costs, per gear store. Lines wear fastest. Lures, rigs and bait are not listed here - they do not use this mechanic at all.",
    "wear_per_cast": {
      "rods": 2,
      "reels": 2,
      "lines": 3
    },
    "_comment_warning_fraction": "The condition bar turns to a warning colour at or below this fraction of maximum, so a break is never a total surprise.",
    "warning_fraction": 0.2,
    "_comment_low_notice_fraction": "When a rod, reel or line on the rod drops to this fraction of its maximum or below, a message pops up once telling the player to swap it soon (Angel, 2026-10-18). A piece wearing out completely gets its own message too.",
    "low_notice_fraction": 0.1,
    "_comment_repair": "Repairing a worn rod, reel or line (Angel, 2026-10-14): trade in spares_needed spare copies of the exact same piece, each at the same rarity or at most max_rarity_steps_below steps lower (Angel, 2026-10-15: 1, so two uncommon can fix a rare but not an epic), and it goes back to full condition. Copies on the rod right now never count as spares. spares_needed 0 turns repair off.",
    "repair": {
      "spares_needed": 2,
      "max_rarity_steps_below": 1
    },
    "_comment_save_scale": "When max_by_rarity goes up, gear already in a save gets its condition scaled by the same amount once, so nothing looks more worn after an update. condition_scale_version is bumped with each change and condition_scale is how much to multiply by; a save remembers the last version it applied (gearConditionScaleVersion).",
    "condition_scale_version": 1,
    "condition_scale": 1.35,
    "_comment_lure_rig_loss_chance": "The chance of losing the equipped lure or rig outright after a failed cast (a missed hookset or a lost fight), rolled separately for each. Rarer gear survives a failure more often. A snapped line ignores this table entirely and always takes both - that includes pulling too hard in a fight until the line parts. Lowered to under half on 2026-09-28 (Angel): at 35% a common lure was gone after about three fumbles, which felt like it broke all the time; now a common one lasts about seven.",
    "lure_rig_loss_chance_by_rarity": {
      "common": 0.15,
      "uncommon": 0.12,
      "rare": 0.09,
      "epic": 0.06,
      "legendary": 0.04,
      "mythic": 0.02
    }
  },
  "_comment_boats": "Boats (Angel, 2026-10-03 and 2026-10-14). Far-out water at a place is its boat_only_depths; boat_size_needed (locations.json) says the smallest boat that gets out to each one, and each boat in boats.json has a size (1 raft .. 6 yacht) and the kinds of place it launches at. You fish far-out water from the boat you are in (picked at the Dock on the Fish tab) or from a rental. The dock rents during rentable_time_bands; a rental lasts through that night until rental_ends_at_hour the next morning (5 = when dawn starts) and counts as a boat of rental_size_by_tier. Out on a boat, any rod can fish the far-out water it reaches. Every boat you own adds its room (grows). A boat sells back for sell_back_fraction of its price.",
  "boats": {
    "rentable_time_bands": [
      "dawn",
      "day"
    ],
    "rental_ends_at_hour": 5,
    "rental_size_by_tier": {
      "lake": 3,
      "ocean": 5
    },
    "sell_back_fraction": 0.5
  },
  "_comment_marble_bags": "Makes luck feel the way the numbers look, without changing any chance (Angel, 2026-10-07). Each kind of roll draws from its own bag of numbered marbles, each standing for one slice of the roll; a drawn marble stays out until the bag is empty and refilled, so streaks of bad (or good) luck even out sooner while the long-run odds stay exactly the same. A deck is one win's worth of marbles - deck_size: \"auto\" works it out from the roll's own chance (7% is about 1 in 14, so 14; 25% or more is 4), a number fixes it for rolls whose chance moves around. decks_per_bag works like decks in a casino shoe: more decks, more swing before luck evens out. A roll not listed in bags, or set to \"on\": false, stays pure luck; on: false at the top turns every bag off. max_deck_size caps an auto deck for very rare chances. Bags are kept in the save (marbleBags). See js/util/random.js.",
  "marble_bags": {
    "on": true,
    "decks_per_bag": 4,
    "max_deck_size": 1000,
    "bags": {
      "fish_pick": {
        "deck_size": 100,
        "_note": "Which fish swims by. 4 decks of the 1 in 100 mythic favourite. The fish are lined up biggest share first so the slices line up with rarity."
      },
      "quiet_cast": {
        "deck_size": "auto"
      },
      "junk": {
        "deck_size": "auto"
      },
      "sunken_chest": {
        "deck_size": "auto"
      },
      "treasure": {
        "deck_size": "auto"
      },
      "size_band": {
        "deck_size": 164,
        "_note": "Typical to giant. A giant is 1 in 164."
      },
      "world_record": {
        "deck_size": "auto"
      },
      "bait_size_refusal": {
        "deck_size": 4
      },
      "off_condition_bite": {
        "deck_size": 6,
        "_note": "A fish biting on food or at a time it would rather not. The chance moves around, so a fixed deck."
      },
      "hookset_miss_escape": {
        "deck_size": 4
      },
      "slow_hook_escape": {
        "deck_size": 4
      },
      "catch_after_hookset": {
        "deck_size": "auto"
      },
      "rod_pull_miss_escape": {
        "deck_size": 4
      },
      "catch_after_rod_pull": {
        "deck_size": "auto"
      },
      "outclassed_gear": {
        "deck_size": "auto"
      },
      "heads_up_trigger": {
        "deck_size": "auto"
      },
      "heads_up_escape": {
        "deck_size": 10
      },
      "reel_in_hook_out": {
        "deck_size": 4
      },
      "gear_loss": {
        "deck_size": "auto"
      },
      "box_rarity": {
        "deck_size": 50,
        "_note": "One bag per box. 4 decks of a 2% epic. The pity counter still works on top."
      },
      "box_tier": {
        "deck_size": 55,
        "_note": "One bag per box tier. 4 decks of the 1.8% one-tier-up gear."
      },
      "box_bonus": {
        "deck_size": "auto"
      },
      "junk_drive": {
        "deck_size": "auto"
      },
      "weather_day": {
        "deck_size": 10,
        "_note": "The type of day, one bag per weather profile. Hour-by-hour weather stays pure luck."
      }
    }
  },
  "_comment_familiarity": "How well the player knows one species, purely from the number of times they have caught it - entry.count in the journal, nothing new to track. Ranks are a ladder read top-down: the highest rank whose count you have reached is the one that applies. size_boost_at_max_rank and sell_bonus_at_max_rank both scale linearly with rank progress, reaching their full amount only at the last rank (Mastery) - a smooth curve, not a single unlock. See computeFamiliarityRank/computeSizeRollModifiers in journal.js and computeSpeciesBonus in economy.js. (Roadmap 2, phase 30.)",
  "familiarity": {
    "ranks": [
      {
        "name": "Rookie",
        "count": 0
      },
      {
        "name": "Angler",
        "count": 12
      },
      {
        "name": "Regular",
        "count": 28
      },
      {
        "name": "Sharp",
        "count": 60
      },
      {
        "name": "Veteran",
        "count": 85
      },
      {
        "name": "Expert",
        "count": 135
      },
      {
        "name": "Elite",
        "count": 220
      },
      {
        "name": "Mastery",
        "count": 275
      }
    ],
    "size_boost_at_max_rank": 0.28,
    "sell_bonus_at_max_rank": 0.26,
    "_comment_spawn_boost": "How much more often a species you know well swims by your bait, scaling the same way up to this at the top rank. A mounted trophy has its own spawn boost (mounted_trophy.spawn_boost_by_band); a species gets whichever of the two is higher, never both. (Roadmap 4, phase 55.)",
    "spawn_boost_at_max_rank": 0.18
  },
  "_comment_mounted_trophy": "A fish kept on a trophy wall pays a permanent bonus on its whole species - see computeMountedTrophyBonus in js/game/inventory.js. Scaled by the BEST currently-mounted specimen's own size band (catch.size_bands' ids), never summed across several mounts of the same species. An ordinary (typical-band) mount pays nothing; rarer bands pay progressively more. A mounted world record ignores the band table entirely and pays these two flat numbers instead - it does not stack with the band bonus.",
  "mounted_trophy": {
    "sell_bonus_by_band": {
      "typical": 0,
      "solid": 0.03,
      "big": 0.06,
      "huge": 0.09,
      "giant": 0.13
    },
    "size_bonus_by_band": {
      "typical": 0,
      "solid": 0.005,
      "big": 0.01,
      "huge": 0.015,
      "giant": 0.02
    },
    "world_record_sell_bonus": 0.15,
    "world_record_size_bonus": 0.02,
    "_comment_spawn_boost": "How much more often a species with a trophy mounted swims by your bait, by the best mounted specimen's size band. Compared against familiarity.spawn_boost_at_max_rank - the higher of the two applies, never both. (Roadmap 4, phase 55.)",
    "spawn_boost_by_band": {
      "typical": 0,
      "solid": 0.03,
      "big": 0.06,
      "huge": 0.1,
      "giant": 0.15
    },
    "world_record_spawn_boost": 0.15
  },
  "_comment_venue_mastery": "A venue is mastered once every fish species it offers has been caught at least once - see isVenueMastered in js/game/journal.js, computed straight from the journal, nothing new to save. A mastered venue does two things: every size roll made there leans toward a bigger fish by this flat fraction (folded into computeSizeRollModifiers alongside familiarity and mounted trophy - the three simply add together), and gear stops wearing down there at all (js/game/cast.js's beginCast skips calling tickWearForCast entirely at a mastered venue). Unlike familiarity or a mounted trophy this carries no sell-price term of its own - its economic effect flows through the existing size-multiplier ceiling instead of adding a new one. (Roadmap 2, phase 32.)",
  "venue_mastery": {
    "size_boost": 0.35
  },
  "_comment_titles": "Venue titles (Angel, 2026-10-01). Catch every fish at a venue (the same test as venue mastery) and you earn that venue's title - its wording is the \"title\" field in locations.json. Wear one at a time from the Livewell tab's Titles wall; changing is free. It only pays off at its own venue: fish caught there sell for sell_bonus more (0.02 = 2%), and while you are standing at that venue boat rentals cost boat_rental_discount less and boats in the shop cost boat_purchase_discount less (0.10 = 10%). See js/game/titles.js.",
  "titles": {
    "sell_bonus": 0.02,
    "boat_rental_discount": 0.1,
    "boat_purchase_discount": 0.1
  },
  "_comment_gear_helper": "The Gear Helper (Angel, 2026-10-08; plan: https://claude.ai/code/artifact/faabd5df-260d-480a-b22e-60eef9f93055). A dock character looks at your gear, Journal and the water right now and offers two goals to work on. It never names a fish or gear in code: everything is read from the content files, so fish and gear can be added, removed or rebalanced freely. See js/game/gear-helper.js. fee_by_tier: what one piece of advice costs, by the venue's tier; the first one is free. rare_from: the lowest rarity the 'chase something rare' goal counts. same_setup_margin: two setups this close (0.05 = 5%) count as equally good, and then the one kinder to your gear wins. little_gear_fish: when this many fish or fewer here bite on anything you own, money comes first so you can open boxes. goal_priority: which goal is offered first (discover_new = a setup likely to land a fish you have never caught, never named; fix_the_hint = gear you own that wins over a fish that turned you down; fill_journal = catch more of a fish whose card is not full yet; come_back_later = a fish you know that only bites at another time, weather or season, and the owned setup to bring). later_fish_checked: how many of those fish it looks at, rarest first (more is slower). worn_warning_below: warn when a suggested rod, reel or line has less than this much condition left (0.25 = a quarter). trophy_aim_band: the size band (catch.size_bands) the trophy-wall tips assume you'll mount. when several have an answer (higher first). chance_words: how odds are put into words for players, from the highest step down - no numbers are ever shown.",
  "gear_helper": {
    "fee_by_tier": {
      "creek": 12,
      "river": 45,
      "lake": 160,
      "ocean": 440
    },
    "first_use_free": true,
    "rare_from": "rare",
    "same_setup_margin": 0.05,
    "little_gear_fish": 3,
    "goal_priority": {
      "chase_rare": 25,
      "discover_new": 22,
      "fix_the_hint": 17,
      "use_your_setup": 15,
      "fill_journal": 15,
      "come_back_later": 15,
      "make_money": 20
    },
    "later_fish_checked": 3,
    "worn_warning_below": 0.35,
    "trophy_aim_band": "big",
    "chance_words": [
      {
        "at_least": 0.2,
        "words": "a good chance"
      },
      {
        "at_least": 0.07,
        "words": "a fair chance"
      },
      {
        "at_least": 0.02,
        "words": "an outside chance"
      },
      {
        "at_least": 0,
        "words": "a long shot"
      }
    ]
  },
  "_comment_gear_look": "How your rod, reel and line look while you fish (Angel, 2026-10-11). Nothing is drawn by hand: js/game/gear-look.js builds the look from the gear's own facts (a rod's length, power, action, type and tier, a reel's family and drag, a line's material and strength) and js/ui/rod-art.js draws it. tier_colours is the rod's colour for each tier; rod_colour is used for a tier not listed. line_colours is the line's colour for each material (rgba, the last number is how see-through it is); line_colour is used for a material not listed. rarity_touches says from which rarity of YOUR copy each special touch starts: thread wraps in the rarity colour at each ring, a rarity-coloured trim on the reel, a shine that runs up the rod now and then (more often from fast_shine_from), gold rings and reel, sparkles off the tip during a fight, and a short trail behind the cast. heavy_handle_from_power: rods this powerful or more (and every conventional or electric rod) get a black foam handle instead of cork. WHAT IS ON THE END (Angel, 2026-10-18): a bait, lure or rig can pick its own look on the water with \"end_look\" (one of vocabulary.end_looks, drawn by js/ui/end-look-art.js). A float rig shows its float, then a rig with a look (the planer board), then the lure, then a surface bait like a cricket. under_float_looks are bait looks drawn UNDER the float instead (a live minnow swimming below it). A bait's own look only shows when the rig is not one that sinks it: sinking_rig_tags lists those rig tags. Anything without an end_look keeps the old bobber, lure flash or topwater look. Purely for looks - none of this changes a catch.",
  "gear_look": {
    "tier_colours": {
      "creek": "#8a6440",
      "river": "#4d6b3c",
      "lake": "#2c4f82",
      "ocean": "#d6dcdc"
    },
    "rod_colour": "#2a3436",
    "line_colours": {
      "monofilament": "rgba(234, 244, 242, 0.6)",
      "braid": "rgba(236, 226, 80, 0.95)",
      "fluorocarbon": "rgba(200, 230, 240, 0.28)",
      "copolymer": "rgba(150, 220, 205, 0.7)",
      "wire": "rgba(170, 180, 186, 0.9)"
    },
    "line_colour": "rgba(234, 244, 242, 0.55)",
    "rarity_touches": {
      "wraps_from": "uncommon",
      "reel_trim_from": "rare",
      "shine_from": "epic",
      "fast_shine_from": "legendary",
      "gold_from": "legendary",
      "sparkle_from": "legendary",
      "cast_trail_from": "mythic"
    },
    "heavy_handle_from_power": "heavy",
    "under_float_looks": [
      "live_bait"
    ],
    "sinking_rig_tags": [
      "bottom",
      "drift",
      "jig",
      "weedless",
      "finesse"
    ]
  },
  "_comment_gear_categories": "THE GEAR CATEGORY TABLES. A rod, reel or line can describe itself with one word - a rod's \"power\", \"action\" or \"length\", a reel's \"family\", a line's \"material\" - and the matching table below fills in the numbers that word stands for. Write a rod as { \"power\": \"medium_heavy\" } instead of typing max_fish_lb and min_fish_lb by hand, and every medium_heavy rod in the game moves together when you edit one row here. A number written on the item itself ALWAYS wins over the table, so one odd rod can still break the pattern. The words themselves have to be in the vocabulary at the bottom of this file, and every word there needs a row here. See CATEGORY_TABLES in js/data/manifest.js for how a table is wired to a field. (Roadmap 3, phases 35 and 37.)",
  "_comment_rod_power_table": "POWER is how much fish a rod can lift. It sets the weight range the rod can land: max_fish_lb is the ceiling, min_fish_lb the floor below which a fish is too small to register on it. Heavier is not better - a heavy rod cannot feel a bluegill, and the floor is what makes that true.",
  "rod_power_table": {
    "ultralight": {
      "max_fish_lb": 5
    },
    "light": {
      "max_fish_lb": 10
    },
    "medium_light": {
      "max_fish_lb": 18
    },
    "medium": {
      "max_fish_lb": 30
    },
    "medium_heavy": {
      "max_fish_lb": 60,
      "min_fish_lb": 3
    },
    "heavy": {
      "max_fish_lb": 120,
      "min_fish_lb": 8
    },
    "extra_heavy": {
      "max_fish_lb": 300,
      "min_fish_lb": 15
    },
    "_comment_endgame_tiers": "big_game stopped being pure headroom in phase 45: Arapaima and Piraiba (Amazon River, Brazil) are real, unfudged record weights (400lb/440lb) that clear extra_heavy's 300lb ceiling, so an extra_heavy rod can still hook either one but risks a snapped rod on the biggest rolls - landing them reliably needs a big_game rod's 600lb ceiling instead. Russian Sturgeon (Caspian Sea, phase 46) and Yellowfin Tuna (Osaka Bay, phase 49) later joined the same bracket, and Key West, Florida (phase 50) added six more at once - Bigeye Tuna, Blue Shark, Lemon Shark, Oceanic Whitetip Shark, Roughtail Stingray and Warsaw Grouper - real sharks and billfish are enormous. Mozambique (phase 51) added three more: Giant Grouper, Napoleon Wrasse and Striped Marlin. New Zealand (phase 52) added one more: Southern Bluefin Tuna (382lb 12oz, IGFA all-tackle world record, off White Island, 2022). monster stopped being pure headroom in phase 46, when Beluga Sturgeon (Caspian Sea) became the first fish needing it - Osaka Bay's Bluefin Tuna and Blue Marlin (phase 49) were the second and third, and Key West (phase 50) added six more: Bull Shark, Silky Shark and Bigeye Thresher Shark, plus three real records that clear even monster's own 1200lb ceiling and needed capping the same way Beluga Sturgeon's and Blue Marlin's records were - Sixgill Shark, Great Hammerhead and Tiger Shark. Mozambique (phase 51) added two more, both capped against monster's own 1200lb ceiling the same way Beluga Sturgeon's, Blue Marlin's and Key West's three were: Great White Shark and Black Marlin. New Zealand (phase 52) added one more, Shortfin Mako Shark, capped against monster's own 1200lb ceiling the same way. Both tiers' min_fish_lb stay high enough that only the biggest fish in the game register on them at all - a big_game or monster rod still cannot feel a panfish. (Roadmap 3, phase 37; big_game opened by phase 45; monster opened by phase 46.)",
    "big_game": {
      "max_fish_lb": 600,
      "min_fish_lb": 30
    },
    "monster": {
      "max_fish_lb": 1200,
      "min_fish_lb": 60
    }
  },
  "_comment_rod_length_table": "LENGTH is how far a cast actually reaches. cast_reach_bonus is added to the player's own cast-power-bar result before it picks a depth band (see depthFromCastPower, js/game/fight.js), so a long rod turns a mediocre cast into one that still reaches deep water, and a short rod makes even a good cast fall short. depth_reach (written on the rod itself, not here) still decides WHICH bands a rod can reach at all - length only decides where within that a given cast lands. (Roadmap 3, phase 37.)",
  "rod_length_table": {
    "short": {
      "cast_reach_bonus": -0.15
    },
    "medium_short": {
      "cast_reach_bonus": -0.05
    },
    "medium": {
      "cast_reach_bonus": 0
    },
    "long": {
      "cast_reach_bonus": 0.1
    },
    "extra_long": {
      "cast_reach_bonus": 0.2
    }
  },
  "_comment_rod_action_table": "ACTION is where the rod bends, which is really how much of a bite you feel. A fast tip telegraphs everything and gives you longer to set the hook (hookset_window_mod is in milliseconds, added to how long the hook-set bar takes to fill - roadmap 4, phase 56); a slow rod bends deep and tells you almost nothing until the fish is already going, so its bar runs faster. The trade for a sensitive action is paid in power and price, not here - see the carbon finesse rod, which reads every bite and can still only lift twelve pounds.",
  "rod_action_table": {
    "slow": {
      "hookset_window_mod": -60
    },
    "moderate": {
      "hookset_window_mod": -20
    },
    "moderate_fast": {
      "hookset_window_mod": 20
    },
    "fast": {
      "hookset_window_mod": 70
    },
    "extra_fast": {
      "hookset_window_mod": 120
    }
  },
  "_comment_reel_family_table": "The FAMILY a reel belongs to. retrieve_speed multiplies how fast line comes in (and, since roadmap 3 phase 38, how fast a beaten fish is landed - see land_seconds under fight above), drag_lb is how much pull it can hold before the fish takes line (and now sets the pace of the fight itself - see the fight block's own drag comment), and tension_forgiveness_mod widens or narrows the safe band in the fight. Read down the list and none of them is simply the best one: a baitcast reel is quick and punishing, a conventional is slow with enormous drag, and an electric does the fighting for you at the cost of any speed at all. Most real reels (roadmap 3 phase 38's 55-reel catalog) write their own retrieve_speed and drag_lb rather than inheriting this table's - the sheet gives a real number per reel, not just per family, the same way a line's strength_lb always has. Fly is the one family whose reels genuinely do not: the sheet gives no real gear ratio or drag for a fly reel, so every Fly entry inherits this row as-is.",
  "reel_family_table": {
    "spincast": {
      "retrieve_speed": 0.9,
      "drag_lb": 8,
      "tension_forgiveness_mod": 0
    },
    "spinning": {
      "retrieve_speed": 1.1,
      "drag_lb": 15,
      "tension_forgiveness_mod": 0.05
    },
    "baitcast": {
      "retrieve_speed": 1.3,
      "drag_lb": 25,
      "tension_forgiveness_mod": -0.05
    },
    "conventional": {
      "retrieve_speed": 1.15,
      "drag_lb": 60,
      "tension_forgiveness_mod": 0.15
    },
    "_comment_trolling": "Slower than plain conventional (real gear ratios in the sheet run 4.3-4.8:1, well under conventional's own range) with a little more forgiveness, since a trolling reel is built for sustained pressure rather than a sudden fight.",
    "conventional_trolling": {
      "retrieve_speed": 0.9,
      "drag_lb": 30,
      "tension_forgiveness_mod": 0.18
    },
    "electric": {
      "retrieve_speed": 0.7,
      "drag_lb": 150,
      "tension_forgiveness_mod": 0.35
    },
    "_comment_fly": "Light, precision gear - the numbers here are the only ones a Fly reel will ever use (see the table's own top comment).",
    "fly": {
      "retrieve_speed": 1,
      "drag_lb": 8,
      "tension_forgiveness_mod": 0.1
    }
  },
  "_comment_rod_type_fit_table": "Which reel families work well on which rod type - the table computeSetupFitness (js/engine/conditions.js) checks a currently-equipped pair against. Real-world cousins count as a fit, not just an exact word match: a spincast reel is mechanically close enough to a spinning reel to share a rod, and conventional_trolling is just a slower conventional. \"fly\" is deliberately in no list at all - there is no fly-style rod in the game yet, so every fly reel is a soft mismatch on every rod until Fly Fishing (a later, optional phase) gives it something to actually fit. A rod can override this table entirely for itself with its own fits_reel_families.",
  "rod_type_fit_table": {
    "spinning": [
      "spinning",
      "spincast"
    ],
    "baitcast": [
      "baitcast"
    ],
    "conventional": [
      "conventional",
      "conventional_trolling"
    ],
    "electric": [
      "electric"
    ]
  },
  "_comment_line_material_table": "What a line is MADE OF. visibility is 1 to 5 where 1 is the hardest for a fish to see, and tension_forgiveness is how much the line stretches and so how much slack the fight forgives - above 1 is forgiving, below 1 is unforgiving. cast_reach_bonus is how much further (or shorter) a line of this material casts, on the cast bar's own 0-1 scale: thin, slick braid flies furthest, stiff wire drags the most. It adds to the rod's own length bonus. (Roadmap 4, phase 54.) A line's strength_lb is deliberately NOT in here: that is the number that separates one spool of mono from the next, so it stays written on the item itself. Braid is the strongest for its thickness and the easiest to see, which is the whole reason a leader exists.",
  "line_material_table": {
    "monofilament": {
      "visibility": 4,
      "tension_forgiveness": 1.25,
      "cast_reach_bonus": 0
    },
    "copolymer": {
      "visibility": 3,
      "tension_forgiveness": 1.1,
      "cast_reach_bonus": 0.02
    },
    "fluorocarbon": {
      "visibility": 1,
      "tension_forgiveness": 1,
      "cast_reach_bonus": -0.02
    },
    "braid": {
      "visibility": 5,
      "tension_forgiveness": 0.7,
      "cast_reach_bonus": 0.05
    },
    "wire": {
      "visibility": 5,
      "tension_forgiveness": 0.6,
      "cast_reach_bonus": -0.1
    }
  },
  "_comment_vocabulary": "The allowed words for each condition field. If you want a new season or a new depth band, add it here first, then the validator will stop complaining about it in your fish files.",
  "vocabulary": {
    "types": [
      "fish",
      "junk",
      "special"
    ],
    "rarities": [
      "common",
      "uncommon",
      "rare",
      "epic",
      "legendary",
      "mythic"
    ],
    "depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "time_bands": [
      "dawn",
      "day",
      "dusk",
      "night"
    ],
    "weather_states": [
      "clear",
      "cloudy",
      "rain",
      "storm",
      "fog"
    ],
    "seasons": [
      "spring",
      "summer",
      "fall",
      "winter"
    ],
    "water_types": [
      "freshwater",
      "saltwater",
      "brackish"
    ],
    "location_tiers": [
      "creek",
      "river",
      "lake",
      "ocean"
    ],
    "inventory_stores": [
      "gear",
      "bait",
      "livewell",
      "display_creek",
      "display_river",
      "display_lake",
      "display_ocean"
    ],
    "sound_categories": [
      "effects",
      "music"
    ],
    "sound_kinds": [
      "file",
      "synth"
    ],
    "_comment_gear_categories": "The category words a rod, reel or line is allowed to describe itself with. Every word listed here needs a matching row in its table above (rod_types is checked separately, against rod_type_fit_table, by its own validator rule rather than the generic CATEGORY_TABLES one - see js/data/validator.js's validateRodTypeFitTable), or the word would quietly stand for nothing - the content check says so if one is missing.",
    "rod_powers": [
      "ultralight",
      "light",
      "medium_light",
      "medium",
      "medium_heavy",
      "heavy",
      "extra_heavy",
      "big_game",
      "monster"
    ],
    "rod_actions": [
      "slow",
      "moderate",
      "moderate_fast",
      "fast",
      "extra_fast"
    ],
    "rod_lengths": [
      "short",
      "medium_short",
      "medium",
      "long",
      "extra_long"
    ],
    "_comment_rod_types": "The family of reel a rod is built around - shown on the card, and enforced since roadmap 3 phase 42: rod_type_fit_table (above) says which reel families work well on which rod type, and computeSetupFitness (js/engine/conditions.js) checks the currently-equipped pair against it. A mismatch is a soft penalty, not a wall - see fight.mismatched_reel_penalty.",
    "rod_types": [
      "spinning",
      "baitcast",
      "conventional",
      "electric"
    ],
    "reel_families": [
      "spincast",
      "spinning",
      "baitcast",
      "conventional",
      "conventional_trolling",
      "electric",
      "fly"
    ],
    "line_materials": [
      "monofilament",
      "copolymer",
      "fluorocarbon",
      "braid",
      "wire"
    ],
    "presentation_sizes": [
      "tiny",
      "small",
      "medium",
      "large",
      "huge"
    ],
    "end_looks": [
      "round_bobber",
      "slip_bobber",
      "stick_float",
      "pike_float",
      "live_bait",
      "popper",
      "walker",
      "prop",
      "frog",
      "pencil",
      "dry_fly",
      "bug",
      "hopper",
      "planer"
    ]
  }
});

defineContent("junk.json", [
  {
    "id": "old_boot",
    "name": "Old Boot",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 28,
    "base_value": 0,
    "description": "Size eleven. Still laced.",
    "requires": {
      "locations": [
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "rusty_can",
    "name": "Rusty Can",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 32,
    "base_value": 0,
    "description": "The label came off decades ago. The rust did not.",
    "requires": {
      "locations": [
        "river_bend",
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "waterlogged_branch",
    "name": "Waterlogged Branch",
    "type": "junk",
    "family": "debris",
    "rarity": "rare",
    "weight": 26,
    "base_value": 0,
    "description": "For one glorious second you thought it was fighting back.",
    "requires": {
      "locations": [
        "lake_erie"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "plastic_bag",
    "name": "Plastic Bag",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 24,
    "base_value": 0,
    "description": "Drifting like a jellyfish. Fooled you, fooled the fish.",
    "requires": {
      "locations": [
        "lake_erie",
        "cypress_creek_texas"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "tangled_line",
    "name": "Someone Else's Tangled Line",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 18,
    "base_value": 1,
    "description": "A bird's nest of monofilament with a rusted hook still tied on.",
    "requires": {
      "locations": [
        "nile_river_egypt",
        "amazon_river_brazil",
        "lake_erie",
        "lake_malawi"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "sunken_tire",
    "name": "Sunken Tire",
    "type": "junk",
    "family": "debris",
    "rarity": "rare",
    "weight": 14,
    "base_value": 2,
    "description": "Heavy enough to feel like the fish of a lifetime for about four seconds.",
    "requires": {
      "locations": [
        "caspian_sea",
        "osaka_bay"
      ],
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "barnacled_bottle",
    "name": "Barnacled Bottle",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 20,
    "base_value": 1,
    "description": "Empty. Not the interesting kind of bottle.",
    "requires": {
      "locations": [
        "salt_jetty",
        "key_west_florida"
      ],
      "depth": [
        "mid"
      ]
    }
  },
  {
    "id": "shopping_cart",
    "name": "Shopping Cart",
    "type": "junk",
    "family": "debris",
    "rarity": "rare",
    "weight": 5,
    "base_value": 6,
    "description": "How. How did it get out this far.",
    "requires": {
      "locations": [
        "lake_erie",
        "caspian_sea"
      ],
      "depth": [
        "deep"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "crab_trap",
    "name": "Derelict Crab Trap",
    "type": "junk",
    "family": "debris",
    "rarity": "rare",
    "weight": 16,
    "base_value": 3,
    "description": "Still fishing, years after anybody stopped checking it.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "depth": [
        "mid",
        "deep"
      ]
    }
  },
  {
    "id": "rusted_hull_plate",
    "name": "Rusted Hull Plate",
    "type": "junk",
    "family": "debris",
    "rarity": "rare",
    "weight": 22,
    "base_value": 1,
    "description": "A piece of the wreck itself, come loose at last.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ]
    }
  },
  {
    "id": "tangled_net",
    "name": "Tangled Net",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 18,
    "base_value": 2,
    "description": "Half a mile of monofilament that somebody cut loose rather than deal with.",
    "requires": {
      "locations": [
        "salt_jetty",
        "offshore_wreck"
      ],
      "min_line_lb": 15
    }
  },
  {
    "id": "waterlogged_boot_sole",
    "name": "Sole of a Boot",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 20,
    "base_value": 0,
    "description": "Just the sole. You find yourself wondering about the rest.",
    "requires": {}
  },
  {
    "id": "chip_bag",
    "name": "Chip Bag",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 24,
    "base_value": 0,
    "description": "Silver on the inside, sun-bleached on the outside. Fish investigate everything shiny once.",
    "requires": {
      "locations": [
        "cypress_creek_texas",
        "caspian_sea"
      ]
    }
  },
  {
    "id": "lost_lure",
    "name": "Someone Else's Lure",
    "type": "junk",
    "family": "refuse",
    "rarity": "rare",
    "weight": 16,
    "base_value": 2,
    "description": "A bad cast from years ago, still hooked to a foot of abandoned line.",
    "requires": {
      "locations": [
        "river_bend",
        "nile_river_egypt",
        "amazon_river_brazil"
      ]
    }
  }
]);

defineContent("lines.json", [
  {
    "id": "feather_mono_line",
    "name": "Feather Mono",
    "tier": "creek",
    "material": "monofilament",
    "strength_lb": 2,
    "tension_forgiveness": 1.35,
    "value": 6,
    "description": "Panfish"
  },
  {
    "id": "trout_mono_line",
    "name": "Trout Mono",
    "tier": "creek",
    "material": "monofilament",
    "strength_lb": 4,
    "value": 14,
    "description": "Trout"
  },
  {
    "id": "light_mono_line",
    "name": "Light Mono",
    "tier": "creek",
    "material": "monofilament",
    "strength_lb": 6,
    "value": 25,
    "description": "Panfish/small bass"
  },
  {
    "id": "finesse_mono_line",
    "name": "Finesse Mono",
    "tier": "creek",
    "rarity": "common",
    "material": "monofilament",
    "strength_lb": 8,
    "value": 36,
    "description": "Finesse"
  },
  {
    "id": "general_mono_line",
    "name": "General Mono",
    "tier": "creek",
    "material": "monofilament",
    "strength_lb": 10,
    "value": 49,
    "description": "General freshwater"
  },
  {
    "id": "bass_mono_line",
    "name": "Bass Mono",
    "tier": "creek",
    "rarity": "common",
    "material": "monofilament",
    "strength_lb": 12,
    "tension_forgiveness": 1.1,
    "value": 63,
    "description": "Bass"
  },
  {
    "id": "heavy_bass_mono_line",
    "name": "Heavy Bass Mono",
    "tier": "river",
    "material": "monofilament",
    "strength_lb": 15,
    "tension_forgiveness": 1.1,
    "value": 85,
    "description": "Bass"
  },
  {
    "id": "predator_mono_line",
    "name": "Predator Mono",
    "tier": "river",
    "material": "monofilament",
    "strength_lb": 20,
    "tension_forgiveness": 0.95,
    "value": 126,
    "description": "Pike/catfish"
  },
  {
    "id": "heavy_mono_line",
    "name": "Heavy Mono",
    "tier": "river",
    "material": "monofilament",
    "strength_lb": 25,
    "tension_forgiveness": 0.95,
    "value": 170,
    "description": "Large predators"
  },
  {
    "id": "big_game_mono_line",
    "name": "Big Game Mono",
    "tier": "river",
    "material": "monofilament",
    "strength_lb": 40,
    "tension_forgiveness": 0.95,
    "value": 320,
    "description": "Large fish"
  },
  {
    "id": "finesse_braid_line",
    "name": "Finesse Braid",
    "tier": "creek",
    "material": "braid",
    "strength_lb": 6,
    "visibility": 2,
    "value": 45,
    "description": "Finesse"
  },
  {
    "id": "light_braid_line",
    "name": "Light Braid",
    "rarity": "uncommon",
    "tier": "creek",
    "material": "braid",
    "strength_lb": 10,
    "visibility": 2,
    "value": 90,
    "description": "Bass/trout"
  },
  {
    "id": "bass_braid_line",
    "name": "Bass Braid",
    "tier": "river",
    "material": "braid",
    "strength_lb": 15,
    "visibility": 2,
    "value": 155,
    "description": "Bass"
  },
  {
    "id": "power_braid_line",
    "name": "Power Braid",
    "tier": "river",
    "material": "braid",
    "strength_lb": 20,
    "visibility": 3,
    "value": 228,
    "description": "Heavy bass"
  },
  {
    "id": "structure_braid_line",
    "name": "Structure Braid",
    "tier": "river",
    "material": "braid",
    "strength_lb": 30,
    "visibility": 3,
    "value": 395,
    "description": "Vegetation"
  },
  {
    "id": "predator_braid_line",
    "name": "Predator Braid",
    "tier": "lake",
    "material": "braid",
    "strength_lb": 60,
    "visibility": 3,
    "value": 582,
    "description": "Pike/muskie"
  },
  {
    "id": "heavy_braid_line",
    "name": "Heavy Braid",
    "tier": "river",
    "material": "braid",
    "strength_lb": 65,
    "visibility": 2.5,
    "value": 786,
    "description": "Catfish"
  },
  {
    "id": "monster_braid_line",
    "name": "Monster Braid",
    "tier": "lake",
    "material": "braid",
    "strength_lb": 65,
    "visibility": 3,
    "value": 1121,
    "description": "Giant predators"
  },
  {
    "id": "big_game_braid_line",
    "name": "Big Game Braid",
    "tier": "ocean",
    "material": "braid",
    "strength_lb": 80,
    "visibility": 3,
    "value": 1483,
    "description": "Offshore"
  },
  {
    "id": "extreme_braid_line",
    "name": "Extreme Braid",
    "tier": "ocean",
    "material": "braid",
    "strength_lb": 100,
    "visibility": 3,
    "value": 2005,
    "description": "Heavy offshore"
  },
  {
    "id": "saltwater_fluoro_line",
    "name": "Saltwater Fluoro",
    "tier": "ocean",
    "material": "fluorocarbon",
    "strength_lb": 60,
    "value": 1300,
    "description": "Clear, tough leader for spooky flats fish - permit, bonefish, tarpon."
  },
  {
    "id": "clear_finesse_line",
    "name": "Clear Finesse",
    "tier": "creek",
    "material": "fluorocarbon",
    "strength_lb": 4,
    "value": 36,
    "description": "Clear water"
  },
  {
    "id": "finesse_fluoro_line",
    "name": "Finesse Fluoro",
    "tier": "creek",
    "material": "fluorocarbon",
    "strength_lb": 6,
    "value": 62,
    "description": "Finesse bass"
  },
  {
    "id": "light_fluoro_line",
    "name": "Light Fluoro",
    "rarity": "uncommon",
    "tier": "creek",
    "material": "fluorocarbon",
    "strength_lb": 8,
    "value": 91,
    "description": "Bass/walleye"
  },
  {
    "id": "bass_fluoro_line",
    "name": "Bass Fluoro",
    "rarity": "rare",
    "tier": "creek",
    "material": "fluorocarbon",
    "strength_lb": 10,
    "value": 123,
    "description": "Bass",
    "visibility": 2,
    "tension_forgiveness": 1,
    "cast_reach_bonus": 1.2
  },
  {
    "id": "heavy_bass_fluoro_line",
    "name": "Heavy Bass Fluoro",
    "rarity": "rare",
    "tier": "creek",
    "material": "fluorocarbon",
    "strength_lb": 14,
    "value": 157,
    "description": "Bass"
  },
  {
    "id": "structure_fluoro_line",
    "name": "Structure Fluoro",
    "tier": "river",
    "material": "fluorocarbon",
    "strength_lb": 15,
    "value": 213,
    "description": "Cover"
  },
  {
    "id": "predator_fluoro_line",
    "name": "Predator Fluoro",
    "tier": "river",
    "material": "fluorocarbon",
    "strength_lb": 20,
    "value": 314,
    "description": "Pike/walleye"
  },
  {
    "id": "heavy_fluoro_line",
    "name": "Heavy Fluoro",
    "tier": "river",
    "material": "fluorocarbon",
    "strength_lb": 25,
    "value": 424,
    "description": "Large predators"
  },
  {
    "id": "big_fluoro_line",
    "name": "Big Fluoro",
    "tier": "river",
    "material": "fluorocarbon",
    "strength_lb": 30,
    "value": 543,
    "description": "Large fish"
  },
  {
    "id": "monster_fluoro_line",
    "name": "Monster Fluoro",
    "tier": "lake",
    "material": "fluorocarbon",
    "strength_lb": 40,
    "value": 800,
    "description": "Heavy freshwater"
  },
  {
    "id": "light_copolymer_line",
    "name": "Light Copolymer",
    "tier": "creek",
    "material": "copolymer",
    "strength_lb": 4,
    "tension_forgiveness": 1.2,
    "value": 19,
    "description": "Trout"
  },
  {
    "id": "finesse_copolymer_line",
    "name": "Finesse Copolymer",
    "tier": "creek",
    "material": "copolymer",
    "strength_lb": 6,
    "value": 34,
    "description": "Finesse"
  },
  {
    "id": "general_copolymer_line",
    "name": "General Copolymer",
    "tier": "creek",
    "material": "copolymer",
    "strength_lb": 8,
    "value": 50,
    "description": "General"
  },
  {
    "id": "bass_copolymer_line",
    "name": "Bass Copolymer",
    "tier": "creek",
    "material": "copolymer",
    "strength_lb": 10,
    "value": 67,
    "description": "Bass"
  },
  {
    "id": "heavy_copolymer_line",
    "name": "Heavy Copolymer",
    "rarity": "uncommon",
    "tier": "creek",
    "material": "copolymer",
    "strength_lb": 12,
    "value": 86,
    "description": "Bass"
  },
  {
    "id": "predator_copolymer_line",
    "name": "Predator Copolymer",
    "tier": "river",
    "material": "copolymer",
    "strength_lb": 15,
    "value": 116,
    "description": "Pike/catfish"
  },
  {
    "id": "heavy_predator_line",
    "name": "Heavy Predator",
    "tier": "river",
    "material": "copolymer",
    "strength_lb": 20,
    "value": 171,
    "description": "Large predators"
  },
  {
    "id": "big_copolymer_line",
    "name": "Big Copolymer",
    "tier": "river",
    "material": "copolymer",
    "strength_lb": 25,
    "value": 231,
    "description": "Large fish"
  },
  {
    "id": "game_copolymer_line",
    "name": "Game Copolymer",
    "tier": "river",
    "material": "copolymer",
    "strength_lb": 30,
    "value": 296,
    "description": "Heavy freshwater"
  },
  {
    "id": "heavy_game_copolymer_line",
    "name": "Heavy Game Copolymer",
    "tier": "lake",
    "material": "copolymer",
    "strength_lb": 40,
    "value": 436,
    "description": "Big fish"
  },
  {
    "id": "sturgeon_mono_line",
    "name": "Sturgeon Mono",
    "tier": "lake",
    "material": "monofilament",
    "strength_lb": 80,
    "value": 640,
    "description": "Lake sturgeon, river giants. Thick, stretchy and very hard to break."
  },
  {
    "id": "tournament_braid_line",
    "name": "Tournament Braid",
    "tier": "ocean",
    "material": "braid",
    "strength_lb": 130,
    "value": 2700,
    "description": "Big sharks, marlin. The heaviest braid anyone sells."
  },
  {
    "id": "wind_on_leader_line",
    "name": "Wind-On Leader",
    "tier": "ocean",
    "material": "monofilament",
    "strength_lb": 200,
    "value": 3400,
    "description": "Giant sharks, billfish. Heavy leader line that winds right onto the reel."
  },
  {
    "id": "unlimited_class_line",
    "name": "Unlimited Class",
    "tier": "ocean",
    "material": "monofilament",
    "strength_lb": 300,
    "value": 4800,
    "description": "Record-class monsters. No line class, no limits, no excuses."
  },
  {
    "id": "loaner_line",
    "name": "Borrowed Line",
    "tier": "creek",
    "rarity": "common",
    "material": "monofilament",
    "strength_lb": 5,
    "visibility": 5,
    "tension_forgiveness": 0.7,
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Old mono off somebody's garage spool. It holds. Mostly."
  }
]);

defineContent("locations.json", [
  {
    "id": "cypress_creek_texas",
    "name": "Cypress Creek, Texas",
    "title": "Cypress Creek Regular",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 0,
    "tier": "creek",
    "gateway": true,
    "travel_fee_same_tier": 0,
    "travel_fee_up_tier": 0,
    "description": "Clear Hill Country water running over limestone. Catfish holes around every bend, and one deep, still pool nobody swims in - not with what's rumored to live at the bottom of it. Where everyone starts.",
    "helper": {
      "name": "Earl",
      "role": "Runs the bait stand by the bridge",
      "greeting": "Well now, let's see what you've got in that box."
    },
    "scene": {
      "tap": "turtles",
      "horizon": 0.5,
      "water": {
        "top": "#4f8c7a",
        "low": "#1a4038",
        "flow": 0.5
      },
      "far": [
        [
          "treeline",
          {
            "style": "liveoak",
            "colour": "#2e4c2c",
            "height": 0.15,
            "lift": 0.045
          }
        ],
        [
          "treeline",
          {
            "style": "juniper",
            "colour": "#1f3a26",
            "height": 0.11,
            "lift": 0.045,
            "from": 0.5,
            "to": 1
          }
        ],
        [
          "bluff",
          {
            "height": 0.05,
            "colour": "#d2c6a2"
          }
        ],
        [
          "log",
          {
            "x": 0.6
          }
        ]
      ],
      "near": [
        [
          "oakbranch",
          {}
        ],
        [
          "ledge",
          {}
        ],
        [
          "pricklypear",
          {
            "x": 0.1
          }
        ]
      ],
      "turtles": {
        "count": 3
      },
      "ambient": {
        "night": "fireflies",
        "day": "dragonflies"
      }
    },
    "tank_look": {
      "water": [
        "#86cdb8",
        "#3f8f80",
        "#22564c"
      ],
      "floor": "#c9bd98",
      "floor_dots": [
        "#b3a77f",
        "#ddd2b0",
        "#9a8f6c"
      ],
      "pieces": [
        {
          "type": "ledge",
          "x": 0.72,
          "size": 1,
          "colour": "#d6ccae"
        },
        {
          "type": "rocks",
          "x": 0.14,
          "size": 0.7,
          "colour": "#b9b39c"
        },
        {
          "type": "plants",
          "x": 0.9,
          "size": 0.9,
          "colour": "#3f8a52"
        },
        {
          "type": "leaves",
          "x": 0.42,
          "size": 0.8,
          "colour": "#8a6a3a"
        }
      ]
    }
  },
  {
    "id": "river_bend",
    "name": "Cypress River Bend",
    "title": "Keeper of the Bend",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 150,
    "tier": "river",
    "gateway": true,
    "travel_fee_same_tier": 10,
    "travel_fee_up_tier": 100,
    "sell_price_multiplier": 0.9,
    "description": "Slow brown water under old cypress. The current hides deeper channels.",
    "helper": {
      "name": "June",
      "role": "Paddles the bend every morning",
      "greeting": "Current's slow today. Let me show you where it's hiding."
    },
    "scene": {
      "tap": "frog",
      "horizon": 0.44,
      "water": {
        "top": "#62806a",
        "low": "#1f3428",
        "flow": 0.45,
        "glint": true,
        "away": {
          "vanish": 0.52
        }
      },
      "far": [
        [
          "treeline",
          {
            "style": "round",
            "colour": "#2a4a32",
            "height": 0.075,
            "lift": 0,
            "shade": true
          }
        ],
        [
          "riverlight",
          {}
        ],
        [
          "reach",
          {
            "side": "left",
            "style": "round",
            "colour": "#1e3a26",
            "ground": "#4e5a3a",
            "end": 0.36,
            "reach": 0.9,
            "bulge": 0.12,
            "cypress": true,
            "shade": true
          }
        ],
        [
          "reach",
          {
            "side": "right",
            "style": "round",
            "colour": "#22402a",
            "ground": "#52583a",
            "end": 0.64,
            "reach": 0.42,
            "bulge": 0.18,
            "cypress": true,
            "shade": true
          }
        ],
        [
          "mist",
          {
            "alpha": 0.15
          }
        ]
      ],
      "near": [
        [
          "grass",
          {
            "side": "left",
            "colour": "#2a4a2a"
          }
        ]
      ],
      "ambient": {
        "day": "debris",
        "night": "fireflies"
      }
    },
    "tank_look": {
      "water": [
        "#93a874",
        "#506a44",
        "#2c3c26"
      ],
      "floor": "#6e5a3c",
      "floor_dots": [
        "#86704c",
        "#55452e",
        "#9c8a64"
      ],
      "pieces": [
        {
          "type": "rocks",
          "x": 0.18,
          "size": 0.9,
          "colour": "#8a8a7a"
        },
        {
          "type": "log",
          "x": 0.52,
          "size": 1,
          "colour": "#4e3b26"
        },
        {
          "type": "rocks",
          "x": 0.8,
          "size": 0.7,
          "colour": "#7a7a6a"
        },
        {
          "type": "plants",
          "x": 0.93,
          "size": 0.8,
          "colour": "#4a7a3e"
        }
      ]
    }
  },
  {
    "id": "nile_river_egypt",
    "name": "Nile River, Egypt",
    "title": "Pharaoh of the Nile",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 200,
    "tier": "river",
    "travel_fee_same_tier": 25,
    "travel_fee_up_tier": 100,
    "sell_price_multiplier": 1.12,
    "description": "Wide, brown, and slow enough to feel like it isn't moving at all - until something big enough to matter breaks the surface.",
    "helper": {
      "name": "Karim",
      "role": "Felucca boatman who's fished here all his life",
      "greeting": "The river is patient. Your tackle should be too."
    },
    "scene": {
      "tap": "felucca",
      "horizon": 0.44,
      "sky": {
        "day": [
          "#2a6a86",
          "#7ab0c0",
          "#e2d2a8"
        ]
      },
      "water": {
        "top": "#5d6a52",
        "low": "#191d12",
        "flow": 0.6
      },
      "far": [
        [
          "desert",
          {
            "colour": "#c8a46e",
            "height": 0.075,
            "freq": 0.007
          }
        ],
        [
          "pyramids",
          {
            "x": 0.56,
            "size": 0.13,
            "colour": "#d0ac70"
          }
        ],
        [
          "nilebank",
          {
            "colour": "#4a6a2c",
            "height": 0.022,
            "houses": "#c8a670",
            "villages": [
              0.14
            ]
          }
        ],
        [
          "bank",
          {
            "colour": "#7a6a44",
            "depth": 0.012,
            "lift": 0.004
          }
        ],
        [
          "treeline",
          {
            "style": "palms",
            "full": true,
            "colour": "#2e4a26",
            "trunk": "#6a5434",
            "dates": "#a0582a",
            "height": 0.115,
            "lift": 0.008,
            "from": 0,
            "to": 0.5,
            "gap": 0.35
          }
        ]
      ],
      "near": [
        [
          "papyrus",
          {
            "side": "left",
            "colour": "#2c4a26"
          }
        ]
      ],
      "ambient": {
        "day": "felucca",
        "dusk": "felucca",
        "dawn": "felucca",
        "night": "debris"
      }
    },
    "tank_look": {
      "water": [
        "#b0a274",
        "#706646",
        "#3c3624"
      ],
      "floor": "#8a7650",
      "floor_dots": [
        "#9e8a62",
        "#6e5e3e"
      ],
      "pieces": [
        {
          "type": "reeds",
          "x": 0.07,
          "size": 1,
          "colour": "#7a8a3a"
        },
        {
          "type": "rocks",
          "x": 0.5,
          "size": 0.6,
          "colour": "#9a8a6a"
        },
        {
          "type": "reeds",
          "x": 0.9,
          "size": 1.1,
          "colour": "#6a7a32"
        }
      ]
    }
  },
  {
    "id": "amazon_river_brazil",
    "name": "Amazon River, Brazil",
    "title": "Amazon Legend",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 270,
    "tier": "river",
    "travel_fee_same_tier": 25,
    "travel_fee_up_tier": 100,
    "sell_price_multiplier": 0.6,
    "description": "Wide, warm, and never still - the water moves even when nothing on the surface does. Everything from a coin-sized hatchetfish to a fish the size of a person calls some part of this river home.",
    "helper": {
      "name": "Luana",
      "role": "River guide with a dugout canoe",
      "greeting": "Everything here bites. The trick is choosing what."
    },
    "scene": {
      "tap": "lilyfrog",
      "horizon": 0.42,
      "water": {
        "top": "#7a5d3c",
        "low": "#22170c",
        "flow": 1.2,
        "along": true
      },
      "far": [
        [
          "treeline",
          {
            "style": "jungle",
            "colour": "#24503a",
            "height": 0.17,
            "lift": 0.012,
            "haze": 0.32,
            "emergent": false
          }
        ],
        [
          "treeline",
          {
            "style": "jungle",
            "colour": "#163a22",
            "height": 0.12,
            "lift": 0,
            "reflect": 0.06
          }
        ],
        [
          "stilthouse",
          {
            "x": 0.22
          }
        ],
        [
          "mist",
          {
            "colour": "#cfe0d6",
            "alpha": 0.22
          }
        ]
      ],
      "near": [
        [
          "jungleleaves",
          {}
        ],
        [
          "lilypads",
          {
            "side": "left"
          }
        ]
      ],
      "ambient": {
        "day": "debris",
        "dawn": "mistdrift",
        "night": "fireflies"
      }
    },
    "tank_look": {
      "water": [
        "#8f6e3c",
        "#4e3a1e",
        "#28190c"
      ],
      "floor": "#3e2c18",
      "floor_dots": [
        "#54402a",
        "#2a1e10"
      ],
      "pieces": [
        {
          "type": "roots",
          "x": 0.2,
          "size": 1.1,
          "colour": "#3a2814"
        },
        {
          "type": "leaves",
          "x": 0.5,
          "size": 1,
          "colour": "#8a5a2a"
        },
        {
          "type": "roots",
          "x": 0.82,
          "size": 1,
          "colour": "#33230f"
        }
      ]
    }
  },
  {
    "id": "caspian_sea",
    "name": "Caspian Sea",
    "title": "Caspian Sturgeon Hunter",
    "water_type": "brackish",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 400,
    "tier": "lake",
    "travel_fee_same_tier": 100,
    "travel_fee_up_tier": 400,
    "boat_only_depths": [
      "mid",
      "deep"
    ],
    "boat_rental_cost": 250,
    "boat_size_needed": {
      "mid": 2,
      "deep": 2
    },
    "sell_price_multiplier": 2.4,
    "description": "Salt enough to earn the name sea, and big enough that the far shore is a different country - sometimes several. The shallows belong to whatever fits in your hand; everything past them belongs to whoever rents a boat.",
    "helper": {
      "name": "Arman",
      "role": "Net mender on the shore",
      "greeting": "Big water, little secrets. Show me your gear."
    },
    "scene": {
      "tap": "crab",
      "horizon": 0.45,
      "sky": {
        "day": [
          "#2a6a80",
          "#80b0b8",
          "#d8d0b0"
        ]
      },
      "water": {
        "top": "#2f6a70",
        "low": "#0a1a1e",
        "flow": 0
      },
      "far": [
        [
          "hills",
          {
            "colour": "#9a8a6a",
            "height": 0.012,
            "freq": 0.004
          }
        ],
        [
          "oilrigs",
          {
            "xs": [
              0.18,
              0.31,
              0.83
            ]
          }
        ]
      ],
      "near": [
        [
          "sand",
          {
            "side": "left",
            "colour": "#7a6a4a"
          }
        ]
      ]
    },
    "tank_look": {
      "water": [
        "#8fa8a2",
        "#4e6a66",
        "#2a3e3c"
      ],
      "floor": "#8a8676",
      "floor_dots": [
        "#a4a090",
        "#6e6a5c"
      ],
      "pieces": [
        {
          "type": "shells",
          "x": 0.28,
          "size": 1,
          "colour": "#d8d0bc"
        },
        {
          "type": "rocks",
          "x": 0.58,
          "size": 0.8,
          "colour": "#7a7c74"
        },
        {
          "type": "shells",
          "x": 0.82,
          "size": 0.8,
          "colour": "#c8bfa8"
        }
      ]
    }
  },
  {
    "id": "lake_erie",
    "name": "Lake Erie",
    "title": "Erie Walleye Whisperer",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 800,
    "tier": "lake",
    "gateway": true,
    "travel_fee_same_tier": 100,
    "travel_fee_up_tier": 400,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 250,
    "boat_size_needed": {
      "deep": 1
    },
    "sell_price_multiplier": 1.72,
    "description": "The shallowest and warmest of the five Great Lakes, and the one everyone actually fishes - the reason it's called the Walleye Capital of the World. Most of what lives here never needs anything but the shoreline. The cold water past the drop-off is a different lake, and it stays that way until you rent a boat to reach it.",
    "helper": {
      "name": "Dot",
      "role": "Owns the marina bait shop",
      "greeting": "Walleye capital of the world, hon. Let's get you one."
    },
    "scene": {
      "tap": "lighthouse",
      "horizon": 0.46,
      "water": {
        "top": "#1c5a5c",
        "low": "#071316",
        "flow": 0
      },
      "far": [
        [
          "hills",
          {
            "colour": "#3e6060",
            "height": 0.04,
            "freq": 0.009,
            "from": 0,
            "to": 0.78
          }
        ],
        [
          "treeline",
          {
            "style": "round",
            "colour": "#14322f",
            "height": 0.042,
            "lift": 0,
            "from": 0,
            "to": 0.5
          }
        ],
        [
          "cottages",
          {
            "from": 0.06,
            "to": 0.44,
            "walls": [
              "#e8e4da",
              "#c8d4d8",
              "#e0cfa8"
            ],
            "roofs": [
              "#6a3a34",
              "#3a4a5a",
              "#5a4a3a"
            ]
          }
        ],
        [
          "shimmer",
          {}
        ],
        [
          "pilings",
          {
            "x": 0.06,
            "y": 0.2,
            "run": 0.16,
            "count": 6
          }
        ],
        [
          "lighthouse",
          {
            "x": 0.6,
            "body": "#e8e4da",
            "top": "#b8423a",
            "pier": 0.49,
            "house": true,
            "reflection": true
          }
        ]
      ],
      "near": [
        [
          "rocks",
          {
            "side": "left",
            "colour": "#3a3e3a",
            "top": "#9a9a8c",
            "grass": "#7a8a44",
            "slabs": true
          }
        ]
      ],
      "ambient": {
        "day": "freighter",
        "dusk": "freighter",
        "dawn": "freighter",
        "night": "beam"
      }
    },
    "tank_look": {
      "water": [
        "#7fae70",
        "#3e6a40",
        "#203a22"
      ],
      "floor": "#5a5440",
      "floor_dots": [
        "#6e6850",
        "#46402e"
      ],
      "pieces": [
        {
          "type": "plants",
          "x": 0.08,
          "size": 0.9,
          "colour": "#3e7a3a"
        },
        {
          "type": "log",
          "x": 0.35,
          "size": 0.9,
          "colour": "#4a3a26"
        },
        {
          "type": "rocks",
          "x": 0.76,
          "size": 0.9,
          "colour": "#7a7a6e"
        },
        {
          "type": "shells",
          "x": 0.78,
          "size": 0.7,
          "colour": "#2e2a22"
        }
      ]
    }
  },
  {
    "id": "lake_malawi",
    "name": "Lake Malawi",
    "title": "Malawi Cichlid Sage",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 900,
    "tier": "lake",
    "travel_fee_same_tier": 100,
    "travel_fee_up_tier": 400,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 250,
    "boat_size_needed": {
      "deep": 1
    },
    "sell_price_multiplier": 1.2,
    "description": "One of Africa's Great Rift Valley lakes, and home to more fish species than any other lake on Earth - nearly all of them small, rock-bound cichlids that never leave the shallows in their entire lives. The real size of the place is out past the drop-off, where the bottom falls away into some of the deepest water on the continent, and a rented boat is the only way to reach it.",
    "helper": {
      "name": "Chikondi",
      "role": "Keeps a cichlid tank at the jetty",
      "greeting": "Hundreds of fish live here. Let's find yours."
    },
    "scene": {
      "tap": "baobab",
      "horizon": 0.47,
      "water": {
        "top": "#1f8080",
        "low": "#06262c",
        "flow": 0,
        "clear": true
      },
      "far": [
        [
          "mountains",
          {
            "colour": "#3a5a6a",
            "height": 0.16,
            "haze": 0.45
          }
        ],
        [
          "mountains",
          {
            "colour": "#24403e",
            "height": 0.07,
            "haze": 0.1,
            "seed": 7
          }
        ],
        [
          "boulders",
          {
            "colour": "#5a5a52"
          }
        ],
        [
          "baobab",
          {
            "x": 0.82
          }
        ]
      ],
      "near": [
        [
          "boulder",
          {
            "side": "left",
            "colour": "#4a4a44"
          }
        ]
      ],
      "ambient": {
        "day": "canoe",
        "dawn": "canoe",
        "dusk": "canoe"
      }
    },
    "tank_look": {
      "water": [
        "#6cc0e6",
        "#2d84b8",
        "#185a86"
      ],
      "floor": "#d9c79a",
      "floor_dots": [
        "#c9b585",
        "#e8dab4",
        "#b8a273"
      ],
      "pieces": [
        {
          "type": "rocks",
          "x": 0.15,
          "size": 0.8,
          "colour": "#7d8a8f"
        },
        {
          "type": "rocks",
          "x": 0.72,
          "size": 1.5,
          "colour": "#6a777c"
        },
        {
          "type": "rocks",
          "x": 0.86,
          "size": 1.2,
          "colour": "#8d989b"
        }
      ]
    }
  },
  {
    "id": "osaka_bay",
    "name": "Osaka Bay",
    "title": "Osaka Bay Sensei",
    "water_type": "saltwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 5000,
    "tier": "ocean",
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "mid",
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "mid": 4,
      "deep": 5
    },
    "sell_price_multiplier": 0.75,
    "description": "A working harbor ringed by breakwaters, with open Pacific water past the mouth of the bay. Rockfish and seabream work the breakwater rocks in casting distance of the ferries; everything that made this a byword for Japanese seafood - tuna, yellowtail, red seabream - runs deeper, past where the shore gear can reach.",
    "helper": {
      "name": "Haru",
      "role": "Harbor master who fishes on his breaks",
      "greeting": "The breakwater teaches. I only translate."
    },
    "scene": {
      "tap": "cat",
      "horizon": 0.42,
      "water": {
        "top": "#1d5a6c",
        "low": "#041218",
        "flow": 0,
        "swell": true
      },
      "far": [
        [
          "skyline",
          {
            "colour": "#2a4450",
            "from": 0.3,
            "to": 1
          }
        ],
        [
          "bridge",
          {
            "x0": -0.05,
            "x1": 0.32,
            "colour": "#3a5462"
          }
        ],
        [
          "cranes",
          {
            "xs": [
              0.78,
              0.86
            ],
            "colour": "#b24a3a"
          }
        ],
        [
          "breakwater",
          {
            "y": 0.1,
            "from": 0.08,
            "to": 0.7,
            "light": "#d0463c"
          }
        ]
      ],
      "near": [
        [
          "tetrapods",
          {
            "side": "left"
          }
        ]
      ],
      "ambient": {
        "night": "citylights",
        "day": "ferry"
      }
    },
    "tank_look": {
      "water": [
        "#6f9ea6",
        "#356670",
        "#1a3a42"
      ],
      "floor": "#5a5a52",
      "floor_dots": [
        "#6e6e64",
        "#46463e"
      ],
      "pieces": [
        {
          "type": "pilings",
          "x": 0.18,
          "size": 1,
          "colour": "#4a3e30"
        },
        {
          "type": "shells",
          "x": 0.5,
          "size": 0.8,
          "colour": "#b8b0a0"
        },
        {
          "type": "pilings",
          "x": 0.8,
          "size": 1,
          "colour": "#42362a"
        }
      ]
    }
  },
  {
    "id": "salt_jetty",
    "name": "Inlet Rock Jetty",
    "title": "Jetty Rat",
    "water_type": "saltwater",
    "available_depths": [
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 3500,
    "tier": "ocean",
    "gateway": true,
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "deep": 3
    },
    "sell_price_multiplier": 2.54,
    "description": "Black rock stacked into the inlet. The tide does half the work and all the damage.",
    "helper": {
      "name": "Sal",
      "role": "Has fished the same rock for thirty years",
      "greeting": "Tide's turning. Here's how you make it count."
    },
    "scene": {
      "tap": "marker",
      "horizon": 0.42,
      "water": {
        "top": "#1e6474",
        "low": "#041014",
        "flow": 0,
        "swell": true
      },
      "far": [
        [
          "treeline",
          {
            "style": "dunes",
            "colour": "#b4a47c",
            "height": 0.022,
            "from": 0.55,
            "to": 1
          }
        ],
        [
          "jetty",
          {
            "from": 1.05,
            "to": 0.32,
            "colour": "#43403c"
          }
        ],
        [
          "marker",
          {
            "x": 0.2,
            "colour": "#2a8a4a"
          }
        ]
      ],
      "near": [
        [
          "blackrocks",
          {
            "side": "left"
          }
        ]
      ],
      "ambient": {
        "day": "spray",
        "dusk": "spray",
        "dawn": "spray",
        "night": "spray"
      }
    },
    "tank_look": {
      "water": [
        "#7eaca6",
        "#3c6e6c",
        "#1e3e3e"
      ],
      "floor": "#b0a684",
      "floor_dots": [
        "#c4ba98",
        "#948a6a"
      ],
      "pieces": [
        {
          "type": "rocks",
          "x": 0.1,
          "size": 1.3,
          "colour": "#6e706a"
        },
        {
          "type": "rocks",
          "x": 0.3,
          "size": 1,
          "colour": "#7e807a"
        },
        {
          "type": "seagrass",
          "x": 0.58,
          "size": 0.9,
          "colour": "#5a8a3a"
        },
        {
          "type": "rocks",
          "x": 0.86,
          "size": 1.4,
          "colour": "#64665e"
        }
      ]
    }
  },
  {
    "id": "offshore_wreck",
    "name": "The Offshore Wreck",
    "title": "Ghost of the Wreck",
    "water_type": "saltwater",
    "available_depths": [
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 1500,
    "tier": "ocean",
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "deep": 5
    },
    "sell_price_multiplier": 0.55,
    "description": "A freighter that went down in the sixties, now a reef. Everything big out here lives on top of it, and everything bigger lives underneath.",
    "helper": {
      "name": "Captain Rosa",
      "role": "Runs the charter boat to the wreck",
      "greeting": "Everything big lives on that wreck. Let's go get it."
    },
    "scene": {
      "tap": "gull",
      "horizon": 0.4,
      "water": {
        "top": "#165a78",
        "low": "#020c14",
        "flow": 0,
        "swell": 1.6
      },
      "far": [],
      "near": [
        [
          "boatrail",
          {}
        ]
      ],
      "ambient": {
        "day": "buoy",
        "dawn": "buoy",
        "dusk": "buoy",
        "night": "buoy"
      }
    },
    "tank_look": {
      "water": [
        "#24506a",
        "#122f42",
        "#08161f"
      ],
      "floor": "#3a3a34",
      "floor_dots": [
        "#4a4a42",
        "#2a2a26"
      ],
      "pieces": [
        {
          "type": "wreck",
          "x": 0.72,
          "size": 1,
          "colour": "#1c2a2e"
        }
      ]
    }
  },
  {
    "id": "key_west_florida",
    "name": "Key West, Florida",
    "title": "Key West Flats Legend",
    "water_type": "saltwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 2500,
    "tier": "ocean",
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "mid",
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "mid": 4,
      "deep": 5
    },
    "sell_price_multiplier": 1.51,
    "description": "The southernmost point in the continental United States, where the Gulf of Mexico meets the open Atlantic over grass flats, reef, and a wall that drops into blue water within sight of the docks. Tarpon, bonefish and permit work the flats in casting distance of town; everything that made this the sport-fishing capital of the country runs past the reef, in water deep enough to need a boat.",
    "helper": {
      "name": "Benny",
      "role": "Flats guide with a sunburn and a smile",
      "greeting": "Grass flats, open blue, and you in the middle."
    },
    "scene": {
      "tap": "frond",
      "horizon": 0.43,
      "water": {
        "top": "#1e5a86",
        "low": "#2aa8a0",
        "flow": 0,
        "swell": 0.6,
        "flats": true
      },
      "far": [
        [
          "treeline",
          {
            "style": "mangrove",
            "colour": "#1e3e2a",
            "height": 0.03,
            "from": 0.05,
            "to": 0.4
          }
        ],
        [
          "treeline",
          {
            "style": "palms",
            "colour": "#204030",
            "height": 0.07,
            "from": 0.62,
            "to": 0.98,
            "gap": 0.3
          }
        ],
        [
          "lighthouse",
          {
            "x": 0.74,
            "body": "#eae6dc",
            "top": "#1a1a1a"
          }
        ]
      ],
      "near": [
        [
          "frond",
          {
            "side": "left"
          }
        ]
      ]
    },
    "tank_look": {
      "water": [
        "#7fe0de",
        "#2fb1c0",
        "#167c96"
      ],
      "floor": "#f0e6c8",
      "floor_dots": [
        "#e2d6b2",
        "#fff6dc",
        "#d6c79c"
      ],
      "pieces": [
        {
          "type": "coral",
          "x": 0.14,
          "size": 1,
          "colour": "#e46f6a"
        },
        {
          "type": "sea_fan",
          "x": 0.34,
          "size": 1,
          "colour": "#9b5bb5"
        },
        {
          "type": "brain_coral",
          "x": 0.64,
          "size": 1,
          "colour": "#c9a56b"
        },
        {
          "type": "coral",
          "x": 0.86,
          "size": 0.8,
          "colour": "#f2a24b"
        }
      ]
    }
  },
  {
    "id": "mozambique",
    "name": "Mozambique",
    "title": "Mozambique Marlin Chaser",
    "water_type": "saltwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 3500,
    "tier": "ocean",
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "mid",
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "mid": 4,
      "deep": 5
    },
    "sell_price_multiplier": 0.77,
    "description": "Eleven hundred miles of Indian Ocean coastline, from mangrove river mouths to a reef wall that drops straight into blue water. Grunter, stumpnose and mullet work the estuaries within casting distance of the beach; everything that put this coast on the world game-fishing map - giant trevally, marlin, sailfish, the sharks that follow them - runs past the reef, in water deep enough to need a boat.",
    "helper": {
      "name": "Amina",
      "role": "Dive-boat skipper who knows the reef wall",
      "greeting": "The reef drops away fast. So should your doubts."
    },
    "scene": {
      "tap": "ghostcrab",
      "horizon": 0.42,
      "water": {
        "top": "#16608a",
        "low": "#03101c",
        "flow": 0,
        "swell": true
      },
      "far": [
        [
          "bank",
          {
            "colour": "#e2d4b0",
            "depth": 0.012,
            "lift": 0.006,
            "from": 0.48,
            "to": 1
          }
        ],
        [
          "treeline",
          {
            "style": "palms",
            "colour": "#1f3a26",
            "height": 0.09,
            "lift": 0.01,
            "from": 0.5,
            "to": 1,
            "gap": 0.35
          }
        ]
      ],
      "near": [
        [
          "sand",
          {
            "side": "left",
            "colour": "#d8c8a0"
          }
        ]
      ],
      "ambient": {
        "day": "dhow",
        "dawn": "dhow",
        "dusk": "dhow"
      }
    },
    "tank_look": {
      "water": [
        "#6ad0d0",
        "#2a9aa8",
        "#14607a"
      ],
      "floor": "#e8dcb8",
      "floor_dots": [
        "#d8caa0",
        "#f4ecd4"
      ],
      "pieces": [
        {
          "type": "seagrass",
          "x": 0.12,
          "size": 1,
          "colour": "#4e9a4a"
        },
        {
          "type": "seagrass",
          "x": 0.4,
          "size": 0.8,
          "colour": "#5aa852"
        },
        {
          "type": "brain_coral",
          "x": 0.72,
          "size": 0.9,
          "colour": "#b89a6a"
        },
        {
          "type": "coral",
          "x": 0.9,
          "size": 0.9,
          "colour": "#d86a8a"
        }
      ]
    }
  },
  {
    "id": "new_zealand",
    "name": "New Zealand",
    "title": "Kiwi Deep Runner",
    "water_type": "saltwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 4000,
    "tier": "ocean",
    "travel_fee_same_tier": 300,
    "travel_fee_up_tier": 1500,
    "boat_only_depths": [
      "mid",
      "deep"
    ],
    "boat_rental_cost": 500,
    "boat_size_needed": {
      "mid": 4,
      "deep": 5
    },
    "sell_price_multiplier": 0.55,
    "description": "A long, cold-currented coastline where Snapper, Kahawai and Trevally work the harbours and rock ledges within casting distance of the wharves; everything that makes this water famous in its own right - Hapuku, Bluenose, marlin-class Southern Bluefin Tuna, and the Mako, Orange Roughy and gulper shark grounds far past the shelf edge - runs deep enough to need a boat.",
    "helper": {
      "name": "Mere",
      "role": "Rock-fishing elder on the harbour ledges",
      "greeting": "Kia ora. Let's see what the harbour wants today."
    },
    "scene": {
      "tap": "pohutukawa",
      "horizon": 0.43,
      "water": {
        "top": "#1a5a6a",
        "low": "#031216",
        "flow": 0,
        "swell": true
      },
      "far": [
        [
          "volcano",
          {
            "x": 0.3,
            "w": 0.62,
            "h": 0.075,
            "colour": "#2e4a40"
          }
        ],
        [
          "hills",
          {
            "colour": "#244a34",
            "height": 0.04,
            "freq": 0.012,
            "from": 0.62,
            "to": 1
          }
        ]
      ],
      "near": [
        [
          "wharf",
          {
            "side": "left"
          }
        ],
        [
          "pohutukawa",
          {
            "side": "left"
          }
        ]
      ]
    },
    "tank_look": {
      "water": [
        "#4d8f85",
        "#24564f",
        "#0f2b27"
      ],
      "floor": "#4b4a3c",
      "floor_dots": [
        "#5d5c4a",
        "#3a392e"
      ],
      "pieces": [
        {
          "type": "rocks",
          "x": 0.2,
          "size": 1,
          "colour": "#55574c"
        },
        {
          "type": "kelp",
          "x": 0.08
        },
        {
          "type": "kelp",
          "x": 0.3
        },
        {
          "type": "kelp",
          "x": 0.62
        },
        {
          "type": "rocks",
          "x": 0.7,
          "size": 1.1,
          "colour": "#4d4f45"
        },
        {
          "type": "kelp",
          "x": 0.9
        }
      ]
    }
  }
]);

defineContent("lures.json", [
  {
    "id": "spoon_lure",
    "name": "Spoon",
    "tier": "river",
    "size": "small",
    "tags": [
      "spoon",
      "flash"
    ],
    "family_weight_mods": {
      "trout": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 55,
    "description": "Trout, pike, salmon, predators. Flash + wobble."
  },
  {
    "id": "inline_spinner_lure",
    "name": "Inline Spinner",
    "tier": "creek",
    "size": "small",
    "rarity": "uncommon",
    "tags": [
      "spinner",
      "flash"
    ],
    "family_weight_mods": {
      "trout": 2.1,
      "panfish": 2.7
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 40,
    "description": "Trout, panfish, river predators. Flash + vibration."
  },
  {
    "id": "spinnerbait_lure",
    "name": "Spinnerbait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "spinner",
      "flash"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 60,
    "description": "Bass, pike, predators. Flash + vibration."
  },
  {
    "id": "chatterbait_lure",
    "name": "Chatterbait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "flash"
    ],
    "family_weight_mods": {
      "bass": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 65,
    "description": "Bass, predators. Strong vibration."
  },
  {
    "id": "blade_bait_lure",
    "name": "Blade Bait",
    "tier": "river",
    "size": "small",
    "tags": [
      "flash"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "walleye": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 58,
    "description": "Bass, walleye, deep predators. Fast vibrating action."
  },
  {
    "id": "crankbait_shallow_lure",
    "name": "Crankbait – Shallow",
    "rarity": "rare",
    "tier": "creek",
    "size": "small",
    "tags": [
      "crankbait"
    ],
    "family_weight_mods": {
      "bass": 4.2
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 60,
    "description": "Bass, predators. Searches shallow water."
  },
  {
    "id": "crankbait_medium_lure",
    "name": "Crankbait – Medium",
    "tier": "river",
    "size": "medium",
    "tags": [
      "crankbait"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "walleye": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 55,
    "description": "Bass, walleye. Mid-depth searching."
  },
  {
    "id": "crankbait_deep_lure",
    "name": "Crankbait – Deep",
    "tier": "river",
    "size": "medium",
    "tags": [
      "crankbait",
      "deep"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "walleye": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 65,
    "description": "Bass, walleye, predators. Deep presentation."
  },
  {
    "id": "lipless_crankbait_lure",
    "name": "Lipless Crankbait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "crankbait"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "walleye": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 60,
    "description": "Bass, walleye, predators. Vibration + long casts."
  },
  {
    "id": "jerkbait_lure",
    "name": "Jerkbait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "jerkbait"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "trout": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 70,
    "description": "Bass, trout, predators. Erratic wounded-fish action."
  },
  {
    "id": "minnow_plug_lure",
    "name": "Minnow Plug",
    "tier": "lake",
    "size": "medium",
    "tags": [
      "minnow"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 75,
    "description": "Predators, salmon, ocean. Baitfish imitation.",
    "family_weight_mods": {
      "pike": 2.3,
      "walleye": 2.3,
      "trout": 2.3
    }
  },
  {
    "id": "topwater_popper_lure",
    "name": "Topwater Popper",
    "rarity": "epic",
    "tier": "creek",
    "end_look": "popper",
    "size": "small",
    "tags": [
      "topwater"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "bass": 4.6
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 2,
    "value": 75,
    "description": "Bass, tropical predators. Surface disturbance."
  },
  {
    "id": "topwater_walker_lure",
    "name": "Topwater Walker",
    "tier": "lake",
    "end_look": "walker",
    "size": "medium",
    "tags": [
      "topwater"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 65,
    "description": "Bass, pike, ocean predators. Side-to-side surface action."
  },
  {
    "id": "topwater_prop_bait_lure",
    "name": "Topwater Prop Bait",
    "tier": "river",
    "end_look": "prop",
    "size": "medium",
    "tags": [
      "topwater"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "bass": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 62,
    "description": "Bass, predators. Surface splash/vibration."
  },
  {
    "id": "frog_lure",
    "name": "Frog Lure",
    "tier": "lake",
    "end_look": "frog",
    "size": "medium",
    "tags": [
      "topwater"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 68,
    "description": "Bass, pike, vegetation predators. Excellent heavy-cover lure."
  },
  {
    "id": "swimbait_hard_lure",
    "name": "Swimbait – Hard",
    "tier": "lake",
    "size": "large",
    "tags": [
      "swimbait"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 95,
    "description": "Bass, pike, muskie, large predators. Realistic swimming action."
  },
  {
    "id": "glide_bait_lure",
    "name": "Glide Bait",
    "tier": "lake",
    "size": "large",
    "tags": [
      "swimbait"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 0.8,
    "value": 130,
    "description": "Trophy bass, pike, predators. Slow wide swimming action."
  },
  {
    "id": "pencil_popper_lure",
    "name": "Pencil Popper",
    "tier": "ocean",
    "end_look": "pencil",
    "size": "large",
    "tags": [
      "topwater"
    ],
    "depth_lock": [
      "shallow"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 72,
    "description": "Saltwater predators. Long-range surface lure.",
    "family_weight_mods": {
      "tuna": 2.5,
      "jack": 3,
      "bluefish": 3,
      "barracuda": 2.5,
      "kahawai": 2.5
    }
  },
  {
    "id": "metal_jig_lure",
    "name": "Metal Jig",
    "tier": "lake",
    "size": "medium",
    "tags": [
      "jig"
    ],
    "depth_bonus": [
      "deep"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 80,
    "description": "Ocean, large lakes, predators. Vertical/long-distance jigging.",
    "family_weight_mods": {
      "trout": 2.3,
      "whitefish": 2.3,
      "burbot": 2
    }
  },
  {
    "id": "heavy_casting_jig_lure",
    "name": "Heavy Casting Jig",
    "tier": "ocean",
    "size": "large",
    "tags": [
      "jig",
      "deep"
    ],
    "depth_bonus": [
      "deep"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 85,
    "description": "Offshore/shore predators. Long casts + deep water.",
    "family_weight_mods": {
      "tuna": 2.5,
      "jack": 2.5,
      "grouper": 2.5,
      "wahoo": 2.5,
      "snapper": 2
    }
  },
  {
    "id": "bucktail_jig_lure",
    "name": "Bucktail Jig",
    "tier": "lake",
    "size": "medium",
    "tags": [
      "jig"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "pike": 2.8,
      "bass": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 58,
    "description": "Ocean, pike, bass, predators. Versatile moving presentation."
  },
  {
    "id": "spoon_heavy_lure",
    "name": "Spoon – Heavy",
    "tier": "lake",
    "size": "large",
    "tags": [
      "spoon",
      "flash"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "pike": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 90,
    "description": "Salmon, pike, ocean predators. Heavy flash + distance."
  },
  {
    "id": "trolling_crankbait_lure",
    "name": "Trolling Crankbait",
    "tier": "lake",
    "size": "medium",
    "tags": [
      "crankbait",
      "deep"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "walleye": 3.2,
      "pike": 2.8,
      "percid": 2.5,
      "trout": 2.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 85,
    "description": "Walleye, pike, lake trout. A long-lipped crankbait built to dive deep behind a moving boat."
  },
  {
    "id": "bucktail_spinner_lure",
    "name": "Bucktail Spinner",
    "tier": "lake",
    "size": "large",
    "tags": [
      "spinner",
      "flash"
    ],
    "family_weight_mods": {
      "pike": 3.5,
      "bass": 2.5
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 88,
    "description": "Pike, muskie, big bass. A big blade over a hair skirt that thumps through open water."
  },
  {
    "id": "trolling_spoon_lure",
    "name": "Trolling Spoon",
    "tier": "ocean",
    "size": "medium",
    "tags": [
      "spoon",
      "flash"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "mackerel": 3,
      "tuna": 2.8,
      "jack": 2.5,
      "dolphinfish": 2.5,
      "barracuda": 2.5,
      "wahoo": 2.5
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 92,
    "description": "Mackerel, tuna, jacks, mahi. A thin flashing spoon trolled fast behind the boat."
  },
  {
    "id": "saltwater_spinner_lure",
    "name": "Saltwater Spinner",
    "tier": "ocean",
    "size": "small",
    "tags": [
      "spinner",
      "flash"
    ],
    "family_weight_mods": {
      "jack": 2.5,
      "seabass": 2.5
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 60,
    "description": "Jacks, sea bass, inshore fish. A corrosion-proof inline spinner for the surf and jetties."
  },
  {
    "id": "soft_plastic_worm_lure",
    "name": "Soft Plastic Worm",
    "tier": "creek",
    "size": "small",
    "tags": [
      "worm",
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 2.7,
      "walleye": 1.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 15,
    "description": "Bass, walleye, general. Versatile finesse bait."
  },
  {
    "id": "finesse_worm_lure",
    "name": "Finesse Worm",
    "tier": "creek",
    "size": "small",
    "tags": [
      "worm",
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 1.8,
      "walleye": 2.6
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 0.8,
    "value": 16,
    "description": "Bass, walleye. Subtle action."
  },
  {
    "id": "stick_bait_lure",
    "name": "Stick Bait",
    "tier": "creek",
    "size": "small",
    "tags": [
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 1.9,
      "panfish": 2.2
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 0.8,
    "value": 21,
    "description": "Bass, panfish. Slow fall, subtle action."
  },
  {
    "id": "creature_bait_lure",
    "name": "Creature Bait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 22,
    "description": "Bass, predators. Strong appendage movement."
  },
  {
    "id": "craw_lure",
    "name": "Craw",
    "tier": "creek",
    "size": "small",
    "tags": [
      "crustacean",
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 3.5
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 14,
    "description": "Bass, bottom predators. Bottom presentation."
  },
  {
    "id": "tube_lure",
    "name": "Tube",
    "tier": "creek",
    "size": "small",
    "tags": [
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 2.2,
      "panfish": 2.4
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 16,
    "description": "Bass, perch, predators. Erratic falling action."
  },
  {
    "id": "grub_lure",
    "name": "Grub",
    "rarity": "rare",
    "tier": "creek",
    "size": "small",
    "tags": [
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 2.1,
      "walleye": 2.1,
      "panfish": 2.13
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 14,
    "description": "Bass, walleye, panfish. Simple swimming tail."
  },
  {
    "id": "curly_tail_grub_lure",
    "name": "Curly-Tail Grub",
    "tier": "creek",
    "size": "small",
    "tags": [
      "soft_plastic"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 15,
    "description": "General freshwater. Strong tail vibration."
  },
  {
    "id": "paddle_tail_swimbait_lure",
    "name": "Paddle-Tail Swimbait",
    "tier": "river",
    "size": "medium",
    "tags": [
      "minnow",
      "swimbait"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 0.8,
    "value": 24,
    "description": "Bass, pike, predators. Natural swimming action."
  },
  {
    "id": "minnow_plastic_lure",
    "name": "Minnow Plastic",
    "rarity": "uncommon",
    "tier": "creek",
    "size": "small",
    "tags": [
      "minnow",
      "swimbait"
    ],
    "family_weight_mods": {
      "walleye": 2.8,
      "bass": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 35,
    "description": "Walleye, bass, predators. Baitfish imitation."
  },
  {
    "id": "fluke_lure",
    "name": "Fluke",
    "tier": "river",
    "size": "small",
    "tags": [
      "minnow",
      "swimbait"
    ],
    "family_weight_mods": {
      "bass": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 20,
    "description": "Bass, predators. Darting baitfish action."
  },
  {
    "id": "jerk_shad_lure",
    "name": "Jerk Shad",
    "tier": "ocean",
    "size": "medium",
    "tags": [
      "minnow"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8,
      "snook": 3,
      "seabass": 2.5,
      "barracuda": 2.5
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 24,
    "description": "Bass, pike, saltwater. Erratic baitfish action."
  },
  {
    "id": "paddle_tail_shad_lure",
    "name": "Paddle Tail Shad",
    "tier": "river",
    "size": "medium",
    "tags": [
      "minnow",
      "swimbait"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1.25,
    "value": 22,
    "description": "Freshwater predators. Strong vibration."
  },
  {
    "id": "soft_frog_lure",
    "name": "Soft Frog",
    "tier": "lake",
    "end_look": "frog",
    "size": "medium",
    "tags": [
      "topwater",
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 26,
    "description": "Bass, pike. Weedless surface/cover."
  },
  {
    "id": "soft_lizard_lure",
    "name": "Soft Lizard",
    "tier": "river",
    "size": "medium",
    "tags": [
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 0.8,
    "value": 16,
    "description": "Bass. Crawling/slow presentation."
  },
  {
    "id": "soft_crawfish_lure",
    "name": "Soft Crawfish",
    "tier": "river",
    "size": "small",
    "tags": [
      "crustacean",
      "soft_plastic"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "walleye": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 18,
    "description": "Bass, walleye, predators. Bottom presentation."
  },
  {
    "id": "soft_shrimp_lure",
    "name": "Soft Shrimp",
    "tier": "ocean",
    "size": "small",
    "tags": [
      "shrimp"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 20,
    "description": "Saltwater, tropical. Shrimp imitation.",
    "family_weight_mods": {
      "bonefish": 3,
      "snook": 2.5,
      "snapper": 2,
      "tripletail": 2.5
    }
  },
  {
    "id": "soft_crab_lure",
    "name": "Soft Crab",
    "tier": "ocean",
    "size": "small",
    "tags": [
      "crustacean"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 20,
    "description": "Saltwater bottom fish. Crab imitation.",
    "family_weight_mods": {
      "bonefish": 2.5,
      "triggerfish": 2.5,
      "tripletail": 2.5,
      "wrasse": 2.5
    }
  },
  {
    "id": "soft_squid_lure",
    "name": "Soft Squid",
    "tier": "ocean",
    "size": "medium",
    "tags": [
      "saltwater"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 20,
    "description": "Ocean. Cephalopod imitation.",
    "family_weight_mods": {
      "snapper": 2.5,
      "grouper": 2.5,
      "hake": 2.5,
      "dory": 2.5
    }
  },
  {
    "id": "soft_eel_lure",
    "name": "Soft Eel",
    "tier": "ocean",
    "size": "large",
    "tags": [
      "saltwater"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 22,
    "description": "Ocean predators. Long swimming profile.",
    "family_weight_mods": {
      "cobia": 3,
      "tarpon": 3,
      "seabass": 2.5,
      "grouper": 2
    }
  },
  {
    "id": "dry_fly_lure",
    "name": "Dry Fly",
    "tier": "creek",
    "end_look": "dry_fly",
    "size": "tiny",
    "tags": [
      "insect"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "trout": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 28,
    "description": "Trout, surface feeders. Floats on surface."
  },
  {
    "id": "nymph_lure",
    "name": "Nymph",
    "tier": "river",
    "size": "tiny",
    "tags": [
      "insect"
    ],
    "family_weight_mods": {
      "trout": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 26,
    "description": "Trout, river fish. Subsurface presentation."
  },
  {
    "id": "wet_fly_lure",
    "name": "Wet Fly",
    "tier": "river",
    "size": "tiny",
    "tags": [
      "insect"
    ],
    "family_weight_mods": {
      "trout": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 26,
    "description": "Trout, river fish. Subsurface movement."
  },
  {
    "id": "streamer_lure",
    "name": "Streamer",
    "tier": "river",
    "size": "small",
    "tags": [
      "minnow"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "trout": 2.8
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 34,
    "description": "Bass, trout, predators. Baitfish imitation."
  },
  {
    "id": "popping_bug_lure",
    "name": "Popping Bug",
    "rarity": "uncommon",
    "tier": "creek",
    "end_look": "bug",
    "size": "tiny",
    "tags": [
      "insect"
    ],
    "family_weight_mods": {
      "bass": 2.2,
      "panfish": 2.2
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 35,
    "description": "Bass, panfish. Surface disturbance."
  },
  {
    "id": "large_predator_fly_lure",
    "name": "Large Predator Fly",
    "tier": "lake",
    "size": "medium",
    "tags": [
      "saltwater"
    ],
    "family_weight_mods": {
      "pike": 4.3
    },
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 48,
    "description": "Pike, tropical predators. Large baitfish imitation."
  },
  {
    "id": "saltwater_clouser_lure",
    "name": "Saltwater Clouser",
    "tier": "ocean",
    "size": "small",
    "tags": [
      "saltwater",
      "minnow"
    ],
    "depth_bonus": [
      "deep"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 42,
    "description": "Coastal predators. Deep baitfish presentation.",
    "family_weight_mods": {
      "jack": 2.5,
      "ladyfish": 3,
      "needlefish": 2.5,
      "bluefish": 2.5,
      "snook": 2
    }
  },
  {
    "id": "saltwater_shrimp_fly_lure",
    "name": "Saltwater Shrimp Fly",
    "tier": "ocean",
    "size": "small",
    "tags": [
      "saltwater",
      "shrimp"
    ],
    "type_weight_mods": {
      "junk": 0.6
    },
    "bite_speed_mod": 1,
    "value": 38,
    "description": "Coastal fish. Shrimp imitation.",
    "family_weight_mods": {
      "bonefish": 3,
      "ladyfish": 2.5,
      "snook": 2.5
    }
  },
  {
    "id": "treble_hook",
    "name": "Treble Hook",
    "tier": "river",
    "value": 10,
    "description": "A treble hook is a specialized fishing hook that features three points (barbs) attached to a single common shank in a triangular formation",
    "tags": [],
    "depth_bonus": [
      "deep"
    ],
    "depth_lock": [
      "mid",
      "deep"
    ],
    "family_weight_mods": {
      "sturgeon": 1.5,
      "shark": 1,
      "deepsea_shark": 2,
      "gar": 4,
      "pike": 1.5
    },
    "size": "large",
    "end_look": "live_bait"
  }
]);

defineContent("reels.json", [
  {
    "id": "creek_button_50_reel",
    "name": "Creek Button 50",
    "tier": "creek",
    "rarity": "common",
    "family": "spincast",
    "retrieve_speed": 0.96,
    "drag_lb": 4,
    "value": 12,
    "description": "Tiny panfish"
  },
  {
    "id": "panfish_button_80_reel",
    "name": "Panfish Button 80",
    "tier": "creek",
    "family": "spincast",
    "retrieve_speed": 1,
    "drag_lb": 6,
    "value": 18,
    "description": "Bluegill, perch"
  },
  {
    "id": "youth_explorer_100_reel",
    "name": "Youth Explorer 100",
    "tier": "creek",
    "family": "spincast",
    "retrieve_speed": 1.02,
    "drag_lb": 7,
    "value": 21,
    "description": "Beginner all-around"
  },
  {
    "id": "pond_caster_120_reel",
    "name": "Pond Caster 120",
    "tier": "creek",
    "family": "spincast",
    "retrieve_speed": 1.04,
    "drag_lb": 9,
    "value": 27,
    "description": "Panfish/small bass"
  },
  {
    "id": "easycast_150_reel",
    "name": "EasyCast 150",
    "tier": "creek",
    "family": "spincast",
    "retrieve_speed": 1.06,
    "drag_lb": 10,
    "value": 30,
    "description": "General freshwater"
  },
  {
    "id": "heavy_button_200_reel",
    "name": "Heavy Button 200",
    "tier": "creek",
    "family": "spincast",
    "retrieve_speed": 1,
    "drag_lb": 12,
    "value": 36,
    "description": "Bass, walleye"
  },
  {
    "id": "feather_500_reel",
    "name": "Feather 500",
    "tier": "creek",
    "family": "spinning",
    "retrieve_speed": 1,
    "drag_lb": 5,
    "value": 20,
    "description": "Ultralight"
  },
  {
    "id": "creek_1000_reel",
    "name": "Creek 1000",
    "tier": "creek",
    "family": "spinning",
    "retrieve_speed": 1.02,
    "drag_lb": 7,
    "value": 28,
    "description": "Trout/panfish"
  },
  {
    "id": "finesse_1500_reel",
    "name": "Finesse 1500",
    "tier": "creek",
    "family": "spinning",
    "retrieve_speed": 1.04,
    "drag_lb": 8,
    "value": 32,
    "description": "Finesse"
  },
  {
    "id": "light_2000_reel",
    "name": "Light 2000",
    "tier": "creek",
    "family": "spinning",
    "retrieve_speed": 1.04,
    "drag_lb": 10,
    "value": 40,
    "description": "Crappie/trout"
  },
  {
    "id": "walleye_2500_reel",
    "name": "Walleye 2500",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.04,
    "drag_lb": 12,
    "value": 48,
    "description": "Walleye"
  },
  {
    "id": "bass_2500_reel",
    "name": "Bass 2500",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.2,
    "drag_lb": 12,
    "value": 48,
    "description": "Finesse bass"
  },
  {
    "id": "all_round_3000_reel",
    "name": "All-Round 3000",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.16,
    "drag_lb": 15,
    "value": 60,
    "description": "General freshwater"
  },
  {
    "id": "power_3000_reel",
    "name": "Power 3000",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.24,
    "drag_lb": 17,
    "value": 68,
    "description": "Bass/inshore"
  },
  {
    "id": "bass_pro_3500_reel",
    "name": "Bass Pro 3500",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.24,
    "drag_lb": 18,
    "value": 72,
    "description": "Bass"
  },
  {
    "id": "river_4000_reel",
    "name": "River 4000",
    "tier": "river",
    "family": "spinning",
    "retrieve_speed": 1.12,
    "drag_lb": 20,
    "value": 80,
    "description": "Walleye/pike"
  },
  {
    "id": "inshore_4000_reel",
    "name": "Inshore 4000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.2,
    "drag_lb": 22,
    "value": 88,
    "description": "Redfish/inshore"
  },
  {
    "id": "distance_5000_reel",
    "name": "Distance 5000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.12,
    "drag_lb": 25,
    "value": 100,
    "description": "Shore casting"
  },
  {
    "id": "surf_6000_reel",
    "name": "Surf 6000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.1,
    "drag_lb": 28,
    "value": 112,
    "description": "Surf"
  },
  {
    "id": "heavy_surf_8000_reel",
    "name": "Heavy Surf 8000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.06,
    "drag_lb": 32,
    "value": 128,
    "description": "Big surf fish"
  },
  {
    "id": "predator_8000_reel",
    "name": "Predator 8000",
    "tier": "lake",
    "family": "spinning",
    "retrieve_speed": 1.16,
    "drag_lb": 35,
    "value": 140,
    "description": "Pike/large predators"
  },
  {
    "id": "ice_1000_reel",
    "name": "Ice 1000",
    "tier": "lake",
    "family": "spinning",
    "retrieve_speed": 1,
    "drag_lb": 6,
    "value": 60,
    "description": "Small, smooth and sealed against the cold. Made for light lake rods."
  },
  {
    "id": "offshore_10000_reel",
    "name": "Offshore 10000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.12,
    "drag_lb": 40,
    "value": 160,
    "description": "Heavy inshore/offshore"
  },
  {
    "id": "offshore_14000_reel",
    "name": "Offshore 14000",
    "tier": "ocean",
    "family": "spinning",
    "retrieve_speed": 1.06,
    "drag_lb": 45,
    "value": 180,
    "description": "Large saltwater fish"
  },
  {
    "id": "finesse_caster_70_reel",
    "name": "Finesse Caster 70",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.42,
    "drag_lb": 8,
    "value": 48,
    "description": "Finesse bass"
  },
  {
    "id": "light_caster_100_reel",
    "name": "Light Caster 100",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.36,
    "drag_lb": 10,
    "value": 60,
    "description": "Small lures"
  },
  {
    "id": "bass_caster_150_reel",
    "name": "Bass Caster 150",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.42,
    "drag_lb": 14,
    "value": 84,
    "description": "General bass"
  },
  {
    "id": "power_caster_150_reel",
    "name": "Power Caster 150",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.28,
    "drag_lb": 16,
    "value": 96,
    "description": "Jigs"
  },
  {
    "id": "fast_caster_150_reel",
    "name": "Fast Caster 150",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.62,
    "drag_lb": 15,
    "value": 90,
    "description": "Frogs/topwater"
  },
  {
    "id": "crank_caster_200_reel",
    "name": "Crank Caster 200",
    "tier": "river",
    "family": "baitcast",
    "retrieve_speed": 1.1,
    "drag_lb": 15,
    "value": 90,
    "description": "Crankbaits"
  },
  {
    "id": "heavy_caster_200_reel",
    "name": "Heavy Caster 200",
    "tier": "lake",
    "family": "baitcast",
    "retrieve_speed": 1.26,
    "drag_lb": 20,
    "value": 120,
    "description": "Heavy bass"
  },
  {
    "id": "swimbait_caster_300_reel",
    "name": "Swimbait Caster 300",
    "tier": "lake",
    "family": "baitcast",
    "retrieve_speed": 1.24,
    "drag_lb": 22,
    "value": 132,
    "description": "Big swimbaits"
  },
  {
    "id": "predator_caster_300_reel",
    "name": "Predator Caster 300",
    "tier": "lake",
    "family": "baitcast",
    "retrieve_speed": 1.4,
    "drag_lb": 25,
    "value": 150,
    "description": "Pike/muskie"
  },
  {
    "id": "monster_caster_400_reel",
    "name": "Monster Caster 400",
    "tier": "lake",
    "family": "baitcast",
    "retrieve_speed": 1.16,
    "drag_lb": 28,
    "value": 168,
    "description": "Giant predators"
  },
  {
    "id": "surf_conventional_20_reel",
    "name": "Surf Conventional 20",
    "tier": "ocean",
    "family": "conventional",
    "retrieve_speed": 1.06,
    "drag_lb": 15,
    "value": 75,
    "description": "Shore casting"
  },
  {
    "id": "beach_caster_30_reel",
    "name": "Beach Caster 30",
    "tier": "ocean",
    "family": "conventional",
    "retrieve_speed": 1.02,
    "drag_lb": 20,
    "value": 100,
    "description": "Surf"
  },
  {
    "id": "long_cast_40_reel",
    "name": "Long Cast 40",
    "tier": "ocean",
    "family": "conventional",
    "retrieve_speed": 1,
    "drag_lb": 25,
    "value": 125,
    "description": "Distance casting"
  },
  {
    "id": "heavy_surf_50_reel",
    "name": "Heavy Surf 50",
    "tier": "ocean",
    "family": "conventional",
    "retrieve_speed": 0.96,
    "drag_lb": 30,
    "value": 150,
    "description": "Heavy surf"
  },
  {
    "id": "predator_surf_60_reel",
    "name": "Predator Surf 60",
    "tier": "ocean",
    "family": "conventional",
    "retrieve_speed": 0.92,
    "drag_lb": 35,
    "value": 175,
    "description": "Large shore predators"
  },
  {
    "id": "lake_troller_20_reel",
    "name": "Lake Troller 20",
    "tier": "river",
    "family": "conventional_trolling",
    "retrieve_speed": 0.96,
    "drag_lb": 18,
    "value": 108,
    "description": "Walleye"
  },
  {
    "id": "great_lakes_30_reel",
    "name": "Great Lakes 30",
    "tier": "lake",
    "family": "conventional_trolling",
    "retrieve_speed": 0.9,
    "drag_lb": 22,
    "value": 132,
    "description": "Salmon/trout"
  },
  {
    "id": "deep_troller_40_reel",
    "name": "Deep Troller 40",
    "tier": "lake",
    "family": "conventional_trolling",
    "retrieve_speed": 0.86,
    "drag_lb": 28,
    "value": 168,
    "description": "Lake trout"
  },
  {
    "id": "heavy_troller_50_reel",
    "name": "Heavy Troller 50",
    "tier": "lake",
    "family": "conventional_trolling",
    "retrieve_speed": 0.82,
    "drag_lb": 32,
    "value": 192,
    "description": "Large predators"
  },
  {
    "id": "big_water_70_reel",
    "name": "Big Water 70",
    "tier": "lake",
    "family": "conventional_trolling",
    "retrieve_speed": 0.76,
    "drag_lb": 40,
    "value": 240,
    "description": "Giant lake fish"
  },
  {
    "id": "two_speed_80_reel",
    "name": "Two-Speed 80",
    "tier": "ocean",
    "family": "conventional_trolling",
    "retrieve_speed": 1.2,
    "drag_lb": 50,
    "value": 300,
    "description": "Big-game trolling"
  },
  {
    "id": "creek_fly_1_reel",
    "name": "Creek Fly 1",
    "tier": "creek",
    "family": "fly",
    "value": 40,
    "description": "Light fly reel - Tiny trout/panfish"
  },
  {
    "id": "trout_fly_3_reel",
    "name": "Trout Fly 3",
    "tier": "creek",
    "family": "fly",
    "value": 40,
    "description": "Light fly reel - Small trout"
  },
  {
    "id": "general_fly_5_reel",
    "name": "General Fly 5",
    "tier": "river",
    "family": "fly",
    "value": 80,
    "description": "Medium fly reel - Trout/bass"
  },
  {
    "id": "bass_fly_7_reel",
    "name": "Bass Fly 7",
    "tier": "river",
    "family": "fly",
    "value": 80,
    "description": "Medium fly reel - Bass"
  },
  {
    "id": "river_salmon_9_reel",
    "name": "River Salmon 9",
    "tier": "river",
    "family": "fly",
    "value": 150,
    "description": "Heavy fly reel - Salmon/steelhead"
  },
  {
    "id": "saltwater_fly_11_reel",
    "name": "Saltwater Fly 11",
    "tier": "ocean",
    "family": "fly",
    "value": 150,
    "description": "Heavy fly reel - Large saltwater"
  },
  {
    "id": "deep_assist_500_reel",
    "name": "Deep Assist 500",
    "tier": "lake",
    "family": "electric",
    "drag_lb": 35,
    "value": 700,
    "description": "Deep lake/sea (rated to 500 ft)"
  },
  {
    "id": "electric_800_reel",
    "name": "Electric 800",
    "tier": "ocean",
    "family": "electric",
    "drag_lb": 45,
    "value": 900,
    "description": "Deep drop (rated to 800 ft)"
  },
  {
    "id": "deep_hunter_1000_reel",
    "name": "Deep Hunter 1000",
    "tier": "ocean",
    "family": "electric",
    "drag_lb": 55,
    "value": 1100,
    "description": "Deep sea (rated to 1,000 ft)"
  },
  {
    "id": "power_drop_1500_reel",
    "name": "Power Drop 1500",
    "tier": "ocean",
    "family": "electric",
    "drag_lb": 65,
    "value": 1300,
    "description": "Extreme depth (rated to 1,500 ft)"
  },
  {
    "id": "monster_electric_2000_reel",
    "name": "Monster Electric 2000",
    "tier": "ocean",
    "family": "electric",
    "drag_lb": 80,
    "value": 1600,
    "description": "Endgame deep sea (rated to 2,000+ ft)"
  },
  {
    "id": "loaner_reel",
    "name": "Borrowed Reel",
    "tier": "creek",
    "rarity": "common",
    "family": "spincast",
    "retrieve_speed": 0.7,
    "drag_lb": 4,
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Grinds a little on every turn. Still turns."
  }
]);

defineContent("rigs.json", [
  {
    "id": "plain_hook_rig",
    "name": "Plain Hook",
    "tier": "creek",
    "tags": [
      "worm",
      "insect"
    ],
    "value": 5,
    "description": "Worms, insects, small bait. Simple bait presentation."
  },
  {
    "id": "weighted_hook_rig",
    "name": "Weighted Hook",
    "tier": "creek",
    "tags": [
      "bottom"
    ],
    "value": 5,
    "description": "Live/dead bait. A weighted hook that sinks your bait to the bottom."
  },
  {
    "id": "split_shot_rig",
    "name": "Split Shot",
    "tier": "creek",
    "tags": [
      "drift"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "panfish": 1.9,
      "trout": 1.9
    },
    "value": 5,
    "description": "Panfish, trout. Light weights that let your bait drift naturally with the current."
  },
  {
    "id": "slip_sinker_rig",
    "name": "Slip Sinker",
    "tier": "creek",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "mid",
      "deep"
    ],
    "value": 6,
    "description": "Bottom bait. Lets bait sit on bottom.",
    "family_weight_mods": {
      "catfish": 1.9,
      "carp": 1.9
    }
  },
  {
    "id": "slip_bobber_rig",
    "name": "Slip Bobber",
    "tier": "creek",
    "end_look": "slip_bobber",
    "tags": [
      "float"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "panfish": 1.9,
      "walleye": 1.9,
      "trout": 1.9
    },
    "value": 23,
    "description": "Panfish, walleye, trout. Suspended bait."
  },
  {
    "id": "fixed_bobber_rig",
    "name": "Fixed Bobber",
    "tier": "creek",
    "end_look": "round_bobber",
    "tags": [
      "float"
    ],
    "depth_lock": [
      "shallow"
    ],
    "family_weight_mods": {
      "panfish": 2.8
    },
    "type_weight_mods": {
      "junk": 0.4
    },
    "value": 6,
    "description": "Panfish, beginner fishing. Simple shallow presentation."
  },
  {
    "id": "bottom_rig",
    "name": "Bottom Rig",
    "tier": "river",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "catfish": 3.2
    },
    "value": 24,
    "description": "Catfish, freshwater. Bait presented on bottom."
  },
  {
    "id": "sliding_sinker_rig",
    "name": "Sliding Sinker Rig",
    "tier": "river",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "catfish": 2.3
    },
    "value": 25,
    "description": "Catfish, bottom feeders. Keeps live or dead bait on the bottom and lets the fish take line without feeling the sinker."
  },
  {
    "id": "paternoster_rig",
    "name": "Paternoster Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 26,
    "description": "Surf, bottom fishing. Keeps bait elevated above bottom.",
    "family_weight_mods": {
      "snapper": 2,
      "porgy": 2,
      "hake": 2,
      "gurnard": 2
    }
  },
  {
    "id": "high_low_rig",
    "name": "High-Low Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 26,
    "description": "Surf, saltwater. Multiple bait presentations.",
    "family_weight_mods": {
      "porgy": 2.5,
      "snapper": 2,
      "flatfish": 2,
      "whiting": 2.5
    }
  },
  {
    "id": "carolina_rig",
    "name": "Carolina Rig",
    "tier": "river",
    "tags": [
      "bottom"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "catfish": 1.6
    },
    "value": 27,
    "description": "Bass, catfish. A sliding sinker dragged slowly along the bottom."
  },
  {
    "id": "texas_rig",
    "name": "Texas Rig",
    "tier": "river",
    "tags": [
      "weedless"
    ],
    "family_weight_mods": {
      "bass": 4.3,
      "primitive": 1.9
    },
    "value": 28,
    "description": "Bass, bowfin. A weed-proof soft plastic for thick cover."
  },
  {
    "id": "finesse_rig",
    "name": "Finesse Rig",
    "tier": "river",
    "tags": [
      "finesse"
    ],
    "family_weight_mods": {
      "bass": 3.8,
      "panfish": 1.9,
      "walleye": 1.6
    },
    "value": 30,
    "description": "Smallmouth, perch, walleye. A small, slow soft-plastic or bait presentation for picky fish. Covers the ned, wacky, neko, shaky head and drop shot rigs."
  },
  {
    "id": "football_jig_rig",
    "name": "Football Jig",
    "tier": "river",
    "tags": [
      "jig"
    ],
    "depth_bonus": [
      "deep"
    ],
    "family_weight_mods": {
      "bass": 3.2
    },
    "value": 32,
    "description": "Bass. Deep rocky-bottom presentation."
  },
  {
    "id": "swimbait_hook_rig",
    "name": "Swimbait Hook",
    "tier": "river",
    "tags": [
      "weedless"
    ],
    "family_weight_mods": {
      "bass": 2.8,
      "pike": 2.3,
      "primitive": 1.6
    },
    "value": 33,
    "description": "Bass, pike, bowfin. A weedless hook for soft swimbaits."
  },
  {
    "id": "spinner_rig",
    "name": "Spinner Rig",
    "tier": "river",
    "tags": [
      "spinner",
      "flash"
    ],
    "family_weight_mods": {
      "bass": 1.9,
      "trout": 1.9,
      "walleye": 1.9
    },
    "value": 34,
    "description": "Bass, trout, walleye. Flash/vibration."
  },
  {
    "id": "crawler_harness_rig",
    "name": "Crawler Harness",
    "tier": "river",
    "tags": [
      "spinner",
      "drift"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "walleye": 4.3
    },
    "value": 35,
    "description": "Walleye. Spinner blades in front of a nightcrawler, drifted slowly with the current. Needs a worm on it."
  },
  {
    "id": "three_way_rig",
    "name": "Three-Way Rig",
    "tier": "river",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 35,
    "description": "Rivers, catfish. Keeps bait off bottom/current.",
    "family_weight_mods": {
      "walleye": 2,
      "catfish": 2,
      "sturgeon": 2.3
    }
  },
  {
    "id": "drift_rig",
    "name": "Drift Rig",
    "tier": "river",
    "tags": [
      "drift"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "trout": 2.8,
      "walleye": 1.9
    },
    "value": 36,
    "description": "Trout, walleye. A light sinker that bounces your bait along with the current, the way real food moves."
  },
  {
    "id": "river_float_rig",
    "name": "River Float",
    "tier": "river",
    "end_look": "stick_float",
    "tags": [
      "float"
    ],
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "panfish": 1.9,
      "trout": 1.9,
      "gar": 2.3
    },
    "value": 30,
    "description": "Crappie, trout, gar. A long float that holds your bait at the right depth in moving water."
  },
  {
    "id": "live_bait_rig",
    "name": "Live Bait Rig",
    "tier": "river",
    "tags": [
      "bottom",
      "drift"
    ],
    "family_weight_mods": {
      "walleye": 1.9,
      "catfish": 1.6
    },
    "value": 37,
    "description": "Walleye, catfish. A slip-sinker rig for walking live bait slowly along the bottom."
  },
  {
    "id": "dead_bait_rig",
    "name": "Dead Bait Rig",
    "tier": "river",
    "tags": [
      "bottom"
    ],
    "family_weight_mods": {
      "pike": 2.8,
      "catfish": 2.3
    },
    "value": 37,
    "description": "Pike, catfish. Dead bait laid on the bottom."
  },
  {
    "id": "steel_leader_rig",
    "name": "Steel Leader Rig",
    "tier": "lake",
    "line_strength_bonus_lb": 10,
    "family_weight_mods": {
      "pike": 3.2,
      "gar": 3.2
    },
    "value": 114,
    "description": "Pike, muskie. Tooth protection."
  },
  {
    "id": "steel_predator_rig",
    "name": "Steel Predator Rig",
    "tier": "lake",
    "line_strength_bonus_lb": 14,
    "family_weight_mods": {
      "pike": 3.8,
      "gar": 3.8
    },
    "value": 117,
    "description": "Large pike/muskie. Heavy bait + tooth protection."
  },
  {
    "id": "steel_bobber_rig",
    "name": "Steel Bobber Rig",
    "tier": "lake",
    "end_look": "pike_float",
    "tags": [
      "float"
    ],
    "depth_lock": [
      "shallow"
    ],
    "line_strength_bonus_lb": 10,
    "family_weight_mods": {
      "pike": 2.8
    },
    "value": 119,
    "description": "Pike, muskie. Suspended bait + tooth protection."
  },
  {
    "id": "steel_bottom_rig",
    "name": "Steel Bottom Rig",
    "tier": "lake",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "line_strength_bonus_lb": 12,
    "family_weight_mods": {
      "pike": 2.8
    },
    "value": 121,
    "description": "Pike, large predators. Bottom bait + tooth protection."
  },
  {
    "id": "trolling_rig",
    "name": "Trolling Rig",
    "tier": "lake",
    "depth_bonus": [
      "mid"
    ],
    "family_weight_mods": {
      "walleye": 3.2
    },
    "value": 123,
    "description": "Walleye, salmon, lake trout. Controlled boat presentation."
  },
  {
    "id": "downrigger_rig",
    "name": "Downrigger Rig",
    "tier": "lake",
    "depth_bonus": [
      "deep"
    ],
    "value": 125,
    "description": "Great Lakes. Deep trolling.",
    "family_weight_mods": {
      "trout": 2.8,
      "whitefish": 2.3
    }
  },
  {
    "id": "planer_board_rig",
    "name": "Planer Board Rig",
    "tier": "lake",
    "end_look": "planer",
    "family_weight_mods": {
      "walleye": 2.8
    },
    "value": 127,
    "description": "Walleye, salmon. Spreads bait/lures away from boat."
  },
  {
    "id": "leadcore_rig",
    "name": "Leadcore Rig",
    "tier": "lake",
    "depth_bonus": [
      "deep"
    ],
    "value": 129,
    "description": "Deep trolling. Gets lure deep without extreme weight.",
    "family_weight_mods": {
      "trout": 2.3,
      "walleye": 2.3
    }
  },
  {
    "id": "jigging_rig",
    "name": "Jigging Rig",
    "tier": "lake",
    "tags": [
      "jig"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 131,
    "description": "Offshore, deep lakes. Vertical jig presentation.",
    "family_weight_mods": {
      "walleye": 2.3,
      "burbot": 2.3,
      "whitefish": 2.3
    }
  },
  {
    "id": "deep_jigging_rig",
    "name": "Deep Jigging Rig",
    "tier": "ocean",
    "tags": [
      "jig"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 133,
    "description": "Large predators. Heavy vertical jigging.",
    "family_weight_mods": {
      "grouper": 2.5,
      "snapper": 2.5,
      "jack": 2.5,
      "tuna": 2
    }
  },
  {
    "id": "heavy_bottom_rig",
    "name": "Heavy Bottom Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 135,
    "description": "Offshore. Deep bait fishing.",
    "family_weight_mods": {
      "grouper": 2.8,
      "cod": 2.5,
      "hake": 2.5
    }
  },
  {
    "id": "deep_drop_rig",
    "name": "Deep Drop Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 137,
    "description": "Offshore. Extreme-depth bait fishing.",
    "family_weight_mods": {
      "deepsea_shark": 2.5,
      "grenadier": 3,
      "roughy": 3,
      "oreo": 3,
      "alfonsino": 2.5,
      "wreckfish": 2.5
    }
  },
  {
    "id": "electric_deep_drop_rig",
    "name": "Electric Deep Drop",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 140,
    "description": "Electric reels. Deep-water automated retrieval.",
    "family_weight_mods": {
      "deepsea_shark": 2.5,
      "grenadier": 3,
      "roughy": 3,
      "oreo": 3,
      "wreckfish": 2.5,
      "tilefish": 2.5,
      "kingklip": 2.5,
      "sablefish": 2.5,
      "thornyhead": 2.5
    }
  },
  {
    "id": "heavy_bait_rig",
    "name": "Heavy Bait Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "depth_bonus": [
      "deep"
    ],
    "value": 142,
    "description": "Big game. Large bait + heavy terminal tackle.",
    "family_weight_mods": {
      "shark": 2.8,
      "houndshark": 2.5,
      "cobia": 2.5
    }
  },
  {
    "id": "stand_up_rig",
    "name": "Stand-Up Rig",
    "tier": "ocean",
    "depth_bonus": [
      "deep"
    ],
    "value": 144,
    "description": "Offshore big game. Designed for stand-up fighting.",
    "family_weight_mods": {
      "tuna": 2.8,
      "billfish": 2.8,
      "shark": 2.5
    }
  },
  {
    "id": "surf_bait_rig",
    "name": "Surf Bait Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "value": 49,
    "description": "Shore fishing. Long-distance bait presentation.",
    "family_weight_mods": {
      "houndshark": 2.5,
      "flatfish": 2.5,
      "drum": 2.5,
      "bluefish": 2
    }
  },
  {
    "id": "heavy_surf_rig",
    "name": "Heavy Surf Rig",
    "tier": "ocean",
    "tags": [
      "bottom"
    ],
    "value": 49,
    "description": "Large shore fish. Heavy bait/rough conditions.",
    "family_weight_mods": {
      "shark": 2.8,
      "drum": 2.5,
      "cobia": 2.5
    }
  },
  {
    "id": "sabiki_fish_finder_rig",
    "name": "Sabiki/Fish-Finder Rig",
    "tier": "ocean",
    "tags": [
      "flash",
      "baitfish",
      "saltwater"
    ],
    "type_weight_mods": {
      "junk": 0.5
    },
    "value": 50,
    "description": "Bait gathering. Multiple small hooks for schooling fish.",
    "family_weight_mods": {
      "mackerel": 3,
      "baitfish": 3,
      "halfbeak": 2.5
    }
  },
  {
    "id": "loaner_rig",
    "name": "Borrowed Rig",
    "tier": "creek",
    "rarity": "common",
    "value": 0,
    "excluded_from_boxes": true,
    "description": "A bent hook and a mismatched split shot, tied on by somebody in a hurry."
  },
  {
    "id": "snagging_rig",
    "name": "Snagging Rig",
    "value": 8,
    "description": "a specialized fishing setup designed to externally impale or \"snag\" fish in the body rather than catching them in the mouth with bait",
    "tags": [
      "snag"
    ],
    "depth_bonus": [
      "shallow",
      "mid"
    ]
  }
]);

defineContent("rods.json", [
  {
    "id": "creek_finesse_rod",
    "name": "Creek Finesse",
    "tier": "creek",
    "rarity": "common",
    "power": "ultralight",
    "action": "moderate_fast",
    "length": "short",
    "type": "spinning",
    "depth_reach": [
      "shallow"
    ],
    "value": 20,
    "description": "Small panfish, creek trout"
  },
  {
    "id": "panfish_feather_rod",
    "name": "Panfish Feather",
    "tier": "creek",
    "power": "ultralight",
    "action": "fast",
    "length": "short",
    "type": "spinning",
    "depth_reach": [
      "shallow"
    ],
    "value": 20,
    "description": "Bluegill, crappie, perch"
  },
  {
    "id": "crappie_light_rod",
    "name": "Crappie Light",
    "tier": "creek",
    "power": "light",
    "action": "moderate_fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 40,
    "description": "Crappie, perch, small trout"
  },
  {
    "id": "pond_picker_rod",
    "name": "Pond Picker",
    "tier": "creek",
    "power": "light",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 40,
    "description": "Small bass, panfish"
  },
  {
    "id": "trout_stream_rod",
    "name": "Trout Stream",
    "tier": "creek",
    "power": "light",
    "action": "moderate",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 40,
    "description": "Trout, small river fish"
  },
  {
    "id": "ultralight_explorer_rod",
    "name": "Ultralight Explorer",
    "tier": "creek",
    "power": "ultralight",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow"
    ],
    "value": 20,
    "description": "Light-lure exploration"
  },
  {
    "id": "finesse_creek_rod",
    "name": "Finesse Creek",
    "tier": "creek",
    "power": "light",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 40,
    "description": "Trout, panfish, finesse"
  },
  {
    "id": "light_float_rod",
    "name": "Light Float Rod",
    "tier": "creek",
    "power": "light",
    "action": "moderate",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 40,
    "description": "Float fishing, live bait"
  },
  {
    "id": "walleye_finesse_rod",
    "name": "Walleye Finesse",
    "tier": "river",
    "power": "medium_light",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 70,
    "description": "Walleye jigging"
  },
  {
    "id": "ned_finesse_rod",
    "name": "Ned Finesse",
    "tier": "river",
    "power": "medium_light",
    "action": "extra_fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 70,
    "description": "Ned rigs, tiny plastics"
  },
  {
    "id": "drop_shot_specialist_rod",
    "name": "Drop Shot Specialist",
    "tier": "river",
    "power": "medium_light",
    "action": "fast",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 70,
    "description": "Deep drop-shot fishing"
  },
  {
    "id": "finesse_bass_rod",
    "name": "Finesse Bass",
    "tier": "creek",
    "rarity": "common",
    "power": "medium_light",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 70,
    "description": "Smallmouth/largemouth"
  },
  {
    "id": "all_around_spinning_rod",
    "name": "All-Around Spinning",
    "tier": "river",
    "power": "medium",
    "action": "fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "General freshwater"
  },
  {
    "id": "river_walleye_rod",
    "name": "River Walleye",
    "tier": "river",
    "power": "medium",
    "action": "fast",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Walleye, river fishing"
  },
  {
    "id": "jerkbait_spinning_rod",
    "name": "Jerkbait Spinning",
    "tier": "river",
    "power": "medium",
    "action": "moderate_fast",
    "length": "medium_short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Jerkbaits, small hardbaits"
  },
  {
    "id": "bass_distance_rod",
    "name": "Bass Distance",
    "tier": "river",
    "power": "medium",
    "action": "fast",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Long casts, bass"
  },
  {
    "id": "inshore_light_rod",
    "name": "Inshore Light",
    "tier": "ocean",
    "power": "medium",
    "action": "fast",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Speckled trout, small redfish"
  },
  {
    "id": "light_surf_rod",
    "name": "Light Surf",
    "tier": "ocean",
    "power": "medium",
    "action": "moderate_fast",
    "length": "long",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Shore casting"
  },
  {
    "id": "shore_distance_rod",
    "name": "Shore Distance",
    "tier": "ocean",
    "power": "medium_heavy",
    "action": "moderate",
    "length": "extra_long",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Surf/shore fishing"
  },
  {
    "id": "steelhead_drift_rod",
    "name": "Steelhead Drift",
    "tier": "river",
    "power": "medium_light",
    "action": "moderate",
    "length": "long",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 70,
    "description": "Steelhead, salmon"
  },
  {
    "id": "steelhead_long_drift_rod",
    "name": "Steelhead Long Drift",
    "tier": "river",
    "power": "medium",
    "action": "moderate",
    "length": "extra_long",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Big rivers, float fishing"
  },
  {
    "id": "bass_all_rounder_rod",
    "name": "Bass All-Rounder",
    "tier": "river",
    "power": "medium",
    "action": "fast",
    "length": "medium_short",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "General bass"
  },
  {
    "id": "jerkbait_caster_rod",
    "name": "Jerkbait Caster",
    "tier": "river",
    "power": "medium",
    "action": "moderate",
    "length": "medium_short",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Jerkbaits"
  },
  {
    "id": "crankbait_caster_rod",
    "name": "Crankbait Caster",
    "tier": "river",
    "power": "medium",
    "action": "moderate",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "Crankbaits"
  },
  {
    "id": "spinnerbait_caster_rod",
    "name": "Spinnerbait Caster",
    "tier": "river",
    "power": "medium_heavy",
    "action": "moderate_fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Spinnerbaits"
  },
  {
    "id": "texas_rig_caster_rod",
    "name": "Texas Rig Caster",
    "tier": "river",
    "power": "medium_heavy",
    "action": "fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Texas rigs"
  },
  {
    "id": "bass_jig_caster_rod",
    "name": "Bass Jig Caster",
    "tier": "river",
    "power": "medium_heavy",
    "action": "fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Jigs"
  },
  {
    "id": "frog_heavy_caster_rod",
    "name": "Frog Heavy Caster",
    "tier": "lake",
    "power": "heavy",
    "action": "fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Frogs, heavy vegetation"
  },
  {
    "id": "flipping_stick_rod",
    "name": "Flipping Stick",
    "tier": "lake",
    "power": "heavy",
    "action": "extra_fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Flipping/pitching"
  },
  {
    "id": "big_swimbait_caster_rod",
    "name": "Big Swimbait Caster",
    "tier": "lake",
    "power": "heavy",
    "action": "moderate_fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Large swimbaits"
  },
  {
    "id": "muskie_hunter_rod",
    "name": "Muskie Hunter",
    "tier": "lake",
    "power": "extra_heavy",
    "action": "fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Muskie, giant pike"
  },
  {
    "id": "river_predator_rod",
    "name": "River Predator",
    "tier": "river",
    "power": "heavy",
    "action": "fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Pike, catfish, large bass"
  },
  {
    "id": "heavy_swimbait_rod",
    "name": "Heavy Swimbait",
    "tier": "lake",
    "power": "extra_heavy",
    "action": "moderate_fast",
    "length": "medium",
    "type": "baitcast",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Trophy predators"
  },
  {
    "id": "catfish_caster_rod",
    "name": "Catfish Caster",
    "tier": "river",
    "power": "heavy",
    "action": "moderate",
    "length": "medium",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Catfish"
  },
  {
    "id": "big_catfish_rod",
    "name": "Big Catfish",
    "tier": "river",
    "power": "heavy",
    "action": "moderate",
    "length": "long",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Large catfish"
  },
  {
    "id": "monster_catfish_rod",
    "name": "Monster Catfish",
    "tier": "river",
    "power": "extra_heavy",
    "action": "moderate",
    "length": "extra_long",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Trophy river catfish"
  },
  {
    "id": "river_monster_rod",
    "name": "River Monster",
    "tier": "river",
    "power": "extra_heavy",
    "action": "fast",
    "length": "long",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Giant freshwater predators"
  },
  {
    "id": "great_lakes_trolling_rod",
    "name": "Great Lakes Trolling",
    "tier": "lake",
    "power": "medium_heavy",
    "action": "moderate",
    "length": "medium",
    "type": "conventional",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Lake Erie trolling"
  },
  {
    "id": "salmon_trolling_rod",
    "name": "Salmon Trolling",
    "tier": "lake",
    "power": "medium_heavy",
    "action": "moderate",
    "length": "long",
    "type": "conventional",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Salmon, lake trout"
  },
  {
    "id": "heavy_lake_trolling_rod",
    "name": "Heavy Lake Trolling",
    "tier": "lake",
    "power": "heavy",
    "action": "moderate",
    "length": "long",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Lake trout, salmon"
  },
  {
    "id": "downrigger_heavy_rod",
    "name": "Downrigger Heavy",
    "tier": "lake",
    "power": "heavy",
    "action": "moderate",
    "length": "medium",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Deep trolling"
  },
  {
    "id": "big_lake_rod",
    "name": "Big Lake Rod",
    "tier": "lake",
    "power": "heavy",
    "action": "moderate_fast",
    "length": "long",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Caspian/Lake Erie monsters"
  },
  {
    "id": "ice_jigging_rod",
    "name": "Ice Jigging",
    "tier": "lake",
    "power": "ultralight",
    "action": "fast",
    "length": "short",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 90,
    "description": "Short and sensitive. Perch, smelt and the little lake fish - through the ice in winter, off the boat in summer."
  },
  {
    "id": "kokanee_trolling_rod",
    "name": "Kokanee Trolling",
    "tier": "lake",
    "power": "light",
    "action": "moderate",
    "length": "medium",
    "type": "conventional",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 120,
    "description": "A light trolling rod for big lakes. Soft enough to feel small fish, with a line-counter reel's reach."
  },
  {
    "id": "surf_predator_rod",
    "name": "Surf Predator",
    "tier": "ocean",
    "power": "heavy",
    "action": "moderate",
    "length": "extra_long",
    "type": "spinning",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Big shore fish"
  },
  {
    "id": "heavy_surf_rod",
    "name": "Heavy Surf",
    "tier": "ocean",
    "power": "heavy",
    "action": "moderate",
    "length": "extra_long",
    "type": "spinning",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Long-distance surf casting"
  },
  {
    "id": "giant_surf_rod",
    "name": "Giant Surf",
    "tier": "ocean",
    "power": "extra_heavy",
    "action": "moderate",
    "length": "extra_long",
    "type": "spinning",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Heavy bait/surf"
  },
  {
    "id": "inshore_heavy_rod",
    "name": "Inshore Heavy",
    "tier": "ocean",
    "power": "medium_heavy",
    "action": "fast",
    "length": "medium",
    "type": "spinning",
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "value": 220,
    "description": "Redfish, snook, jacks"
  },
  {
    "id": "offshore_jigging_rod",
    "name": "Offshore Jigging",
    "tier": "ocean",
    "power": "heavy",
    "action": "fast",
    "length": "medium_short",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 450,
    "description": "Vertical jigging"
  },
  {
    "id": "heavy_jigging_rod",
    "name": "Heavy Jigging",
    "tier": "ocean",
    "power": "extra_heavy",
    "action": "fast",
    "length": "short",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Large offshore predators"
  },
  {
    "id": "offshore_stand_up_rod",
    "name": "Offshore Stand-Up",
    "tier": "ocean",
    "power": "extra_heavy",
    "action": "moderate_fast",
    "length": "short",
    "type": "conventional",
    "depth_reach": [
      "mid",
      "deep"
    ],
    "value": 900,
    "description": "Stand-up big game"
  },
  {
    "id": "offshore_stand_up_heavy_rod",
    "name": "Offshore Stand-Up Heavy",
    "tier": "ocean",
    "power": "big_game",
    "action": "moderate",
    "length": "short",
    "type": "conventional",
    "depth_reach": [
      "deep"
    ],
    "value": 1800,
    "description": "Tuna-class fish"
  },
  {
    "id": "deep_sea_electric_rod",
    "name": "Deep Sea Electric",
    "tier": "ocean",
    "power": "big_game",
    "action": "moderate",
    "length": "short",
    "type": "electric",
    "depth_reach": [
      "deep"
    ],
    "value": 1800,
    "description": "Deep-water electric fishing"
  },
  {
    "id": "deep_drop_electric_rod",
    "name": "Deep Drop Electric",
    "tier": "ocean",
    "power": "big_game",
    "action": "moderate",
    "length": "short",
    "type": "electric",
    "depth_reach": [
      "deep"
    ],
    "value": 1800,
    "description": "Deep-drop fishing"
  },
  {
    "id": "monster_electric_rod",
    "name": "Monster Electric",
    "tier": "ocean",
    "power": "monster",
    "action": "moderate",
    "length": "medium_short",
    "type": "electric",
    "depth_reach": [
      "deep"
    ],
    "value": 3600,
    "description": "Extreme deep-sea"
  },
  {
    "id": "heavy_boat_rail_rod",
    "name": "Heavy Boat Rail",
    "tier": "ocean",
    "power": "big_game",
    "action": "moderate",
    "length": "medium_short",
    "type": "conventional",
    "depth_reach": [
      "deep"
    ],
    "value": 1800,
    "description": "Rail/boat monster fishing"
  },
  {
    "id": "big_game_chair_rod",
    "name": "Big Game Chair Rod",
    "tier": "ocean",
    "power": "monster",
    "action": "moderate",
    "length": "short",
    "type": "conventional",
    "depth_reach": [
      "deep"
    ],
    "value": 3600,
    "description": "Extreme offshore fish"
  },
  {
    "id": "loaner_rod",
    "name": "Borrowed Rod",
    "tier": "creek",
    "rarity": "common",
    "power": "ultralight",
    "action": "slow",
    "length": "short",
    "type": "spinning",
    "depth_reach": [
      "shallow"
    ],
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Somebody's forgotten garage-sale rod. It will get a hook in the water, and that is the whole job."
  }
]);

defineContent("sounds.json", [
  {
    "id": "ui_confirm",
    "name": "Confirm",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/ui_confirm.wav",
    "base_volume": 0.7,
    "description": "Two quick marimba notes. Proves the engine can play a real audio file from this page - try it from the Settings screen."
  },
  {
    "id": "ui_tick",
    "name": "Tick",
    "category": "effects",
    "kind": "synth",
    "synth": {
      "wave": "square",
      "frequency": 660,
      "duration_ms": 45
    },
    "base_volume": 0.5,
    "description": "A tiny synthesized tick, generated on the fly rather than loaded from a file."
  },
  {
    "id": "coins",
    "name": "Coins",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/coins.wav",
    "base_volume": 0.6,
    "description": "Coins going into the till when fish are sold - a jingle of bright pings and one clear bell."
  },
  {
    "id": "cast_whoosh",
    "name": "Cast",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/cast_whoosh.wav",
    "base_volume": 0.55,
    "description": "The rod swishing through the air and the line zipping off the reel, right as the cast bar locks in."
  },
  {
    "id": "bait_splash",
    "name": "Splash",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/bait_splash.wav",
    "base_volume": 0.6,
    "description": "The bait plopping into the water, with a couple of droplets, as the wait for a bite begins."
  },
  {
    "id": "nibble",
    "name": "Nibble",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/nibble.wav",
    "base_volume": 0.55,
    "description": "Two small plops at the bobber - the water stirring just before the bite. Quieter than the splash: it should make you lean in, not jump."
  },
  {
    "id": "reel_click",
    "name": "Reel click",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/reel_click.wav",
    "base_volume": 0.4,
    "description": "A turn of the reel ratchet under load - three clicks, repeated every 180ms while holding to reel in a fight, so holding sounds like one steady ratchet."
  },
  {
    "id": "fish_happens",
    "name": "Fish Happens",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fish_happens.wav",
    "base_volume": 0.8,
    "description": "THE bite - the game's signature sound, and the cue to set the hook. A splash, a soft low thump as the rod loads, and two bright bells ringing out over it."
  },
  {
    "id": "rod_pull_tick",
    "name": "Rod pull - rhythm tick",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/rod_pull_tick.wav",
    "base_volume": 0.45,
    "description": "One beat of the Rod pull rhythm, as each circle flashes to show it. A light wooden tick, short so a run of them never grates."
  },
  {
    "id": "rod_pull_hit",
    "name": "Rod pull - good pull",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/rod_pull_hit.wav",
    "base_volume": 0.6,
    "description": "A Rod pull press right on the beat - a deeper wooden knock, the rod loading against the fish."
  },
  {
    "id": "rod_pull_perfect",
    "name": "Rod pull - perfect pull",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/rod_pull_perfect.wav",
    "base_volume": 0.6,
    "description": "A Rod pull press dead on the beat - the good-pull knock with a bright little bell over it. Climbs the same scale as good pulls."
  },
  {
    "id": "rod_pull_miss",
    "name": "Rod pull - missed pull",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/rod_pull_miss.wav",
    "base_volume": 0.5,
    "description": "A Rod pull beat missed or mistimed - the line going slack, a soft flub and a low sagging note. Says \"not that\" without stinging."
  },
  {
    "id": "fish_run",
    "name": "Fish runs",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fish_run.wav",
    "base_volume": 0.55,
    "description": "A fish making a run during Wear it out - the drag ratchet screaming as line tears off. The cue to ease off."
  },
  {
    "id": "fish_exhausted",
    "name": "Fish spent",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fish_exhausted.wav",
    "base_volume": 0.6,
    "description": "The fish has nothing left - Wear it out is won and it is time to bring it in. A gentle falling pair of marimba notes."
  },
  {
    "id": "reel_tap",
    "name": "Reel tap",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/reel_tap.wav",
    "base_volume": 0.4,
    "description": "One tap of the reel during Reel it in - a short burst of ratchet and a small thunk of the handle. Kept light, since it plays several times a second."
  },
  {
    "id": "fish_jump",
    "name": "Fish jumps",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fish_jump.wav",
    "base_volume": 0.6,
    "description": "The fish leaps during Reel it in - a splash out, droplets, and a bigger splash back down. The cue to stop tapping until it settles."
  },
  {
    "id": "fish_dive",
    "name": "Fish dives",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fish_dive.wav",
    "base_volume": 0.65,
    "description": "The fish dives hard during Reel it in - a deep falling whoomp and a trail of bubbles. The cue to stop tapping until it settles."
  },
  {
    "id": "heads_up",
    "name": "Heads up!",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/heads_up.wav",
    "base_volume": 0.7,
    "description": "A Heads up! interrupts the encounter - a soft bump and a quick rising three-note call. Grabs attention without stinging."
  },
  {
    "id": "hookset_snap",
    "name": "Hookset",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/hookset_snap.wav",
    "base_volume": 0.65,
    "description": "Setting the hook - a sharp crack and the line whipping tight. A perfect or a normal set, both play this."
  },
  {
    "id": "hookset_miss",
    "name": "Missed hookset",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/hookset_miss.wav",
    "base_volume": 0.5,
    "description": "The window closed before the hook was set. A limp swish and a dull thud on purpose - it should not feel like a punishment."
  },
  {
    "id": "fight_strain",
    "name": "Line under strain",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fight_strain.wav",
    "base_volume": 0.4,
    "description": "The line straining - a buzzy, rattling whine as the tension marker leaves the safe band. A warning that it is close to snapping."
  },
  {
    "id": "catch_lost",
    "name": "Lost the fish",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/catch_lost.wav",
    "base_volume": 0.55,
    "description": "The line snapped, the rod failed, or the fight was lost outright. A slack swish and two soft falling notes."
  },
  {
    "id": "catch_landed",
    "name": "Catch landed",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/catch_landed.wav",
    "base_volume": 0.65,
    "description": "The base sound every successful catch gets, whatever else plays alongside it: a warm marimba phrase that climbs and lands."
  },
  {
    "id": "personal_best",
    "name": "Personal best",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/personal_best.wav",
    "base_volume": 0.7,
    "description": "Layered ON TOP of catch_landed, never instead of it, when a catch beats the biggest you have ever landed of that species. Waits for the marimba, then a rising run of bells."
  },
  {
    "id": "trophy",
    "name": "Trophy",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/trophy.wav",
    "base_volume": 0.75,
    "description": "Layered ON TOP of catch_landed, never instead of it, for a catch large enough to count as a trophy. A golden run of six bells over a warm chord, with a long sparkle."
  },
  {
    "id": "crate_shake",
    "name": "Crate shake",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_shake.wav",
    "base_volume": 0.55,
    "description": "Something rattling around inside the box, the moment the reveal starts."
  },
  {
    "id": "crate_latch",
    "name": "Crate latch",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_latch.wav",
    "base_volume": 0.6,
    "description": "The latches letting go - two small metal clicks."
  },
  {
    "id": "crate_open",
    "name": "Crate open",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_open.wav",
    "base_volume": 0.65,
    "description": "The hinge creaking, plus a rising tone as the lid comes open."
  },
  {
    "id": "crate_reveal_common",
    "name": "Reveal - common",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_common.wav",
    "base_volume": 0.5,
    "description": "A common item landing - one bell, the plainest of the six reveal chimes."
  },
  {
    "id": "crate_reveal_uncommon",
    "name": "Reveal - uncommon",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_uncommon.wav",
    "base_volume": 0.5,
    "description": "An uncommon item landing - two bells."
  },
  {
    "id": "crate_reveal_rare",
    "name": "Reveal - rare",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_rare.wav",
    "base_volume": 0.55,
    "description": "A rare item landing - three bells and a touch of sparkle."
  },
  {
    "id": "crate_reveal_epic",
    "name": "Reveal - epic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_epic.wav",
    "base_volume": 0.6,
    "description": "An epic item landing - four bells and more sparkle."
  },
  {
    "id": "crate_reveal_legendary",
    "name": "Reveal - legendary",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_legendary.wav",
    "base_volume": 0.65,
    "description": "A legendary item landing - five bells over a warm low note."
  },
  {
    "id": "crate_reveal_mythic",
    "name": "Reveal - mythic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_mythic.wav",
    "base_volume": 0.75,
    "description": "The biggest of the six reveal chimes, for the rarest tier in the game - seven bells over a chord, a long sparkle and a scatter of tiny bells."
  },
  {
    "id": "crate_pity",
    "name": "Reveal - owed",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_pity.wav",
    "base_volume": 0.6,
    "description": "The pity slot landing. Deliberately calmer and steadier than the rarity chimes above - it was always coming, so it should not sound like luck."
  },
  {
    "id": "crate_bonus",
    "name": "Reveal - bonus item",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_bonus.wav",
    "base_volume": 0.65,
    "description": "A box or chest giving an extra item on top (Angel, 2026-10-04). A whoosh up into a bouncy run of plucked notes and a little ta-da - deliberately unlike the six rarity bells, so a bonus sounds like its own special event."
  },
  {
    "id": "crate_rattle_long",
    "name": "Crate rattle (long)",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_rattle_long.wav",
    "base_volume": 0.6,
    "description": "The box fighting to open (Angel, 2026-10-14): rattles that speed up and get louder over a low rumble that climbs."
  },
  {
    "id": "crate_tick_common",
    "name": "Colour tick - common",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_common.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes common while the box cycles through the rarity colours. Each rarity has its own note, low to high."
  },
  {
    "id": "crate_tick_uncommon",
    "name": "Colour tick - uncommon",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_uncommon.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes uncommon."
  },
  {
    "id": "crate_tick_rare",
    "name": "Colour tick - rare",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_rare.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes rare."
  },
  {
    "id": "crate_tick_epic",
    "name": "Colour tick - epic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_epic.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes epic."
  },
  {
    "id": "crate_tick_legendary",
    "name": "Colour tick - legendary",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_legendary.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes legendary."
  },
  {
    "id": "crate_tick_mythic",
    "name": "Colour tick - mythic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_tick_mythic.wav",
    "base_volume": 0.45,
    "description": "One tick as the light passes mythic, the highest note."
  },
  {
    "id": "crate_extra_lap",
    "name": "Colour cycle - still going",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_extra_lap.wav",
    "base_volume": 0.5,
    "description": "A soft rising sweep under the extra lap of colours a rare-or-better box gets."
  },
  {
    "id": "crate_settle",
    "name": "Colour settles",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_settle.wav",
    "base_volume": 0.7,
    "description": "The light locking in on the rarity inside: a deep thump, a bright clang and a swell of air."
  },
  {
    "id": "crate_burst_open",
    "name": "Lid bursts open",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_burst_open.wav",
    "base_volume": 0.65,
    "description": "A short creak, then a big whoosh as the lid flies off."
  },
  {
    "id": "crate_bonus_drumroll",
    "name": "Bonus - drum roll",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_bonus_drumroll.wav",
    "base_volume": 0.65,
    "description": "The open box shaking again before a bonus item, with a drum roll that grows."
  },
  {
    "id": "crate_bonus_fanfare",
    "name": "Bonus - fanfare",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_bonus_fanfare.wav",
    "base_volume": 0.75,
    "description": "A bonus item landing: ta-ta-taaa chord stabs, a run of bells, a low chord and a long sparkle."
  },
  {
    "id": "tap_foghorn",
    "name": "Foghorn (lighthouse tap)",
    "category": "effects",
    "kind": "synth",
    "synth": {
      "wave": "triangle",
      "frequency": 147,
      "duration_ms": 1600
    },
    "base_volume": 0.6,
    "description": "A soft low foghorn when you tap the Lake Erie lighthouse (js/game/scene-taps.js). Generated on the fly."
  },
  {
    "id": "tap_bell",
    "name": "Marker bell (Salt Jetty tap)",
    "category": "effects",
    "kind": "synth",
    "synth": {
      "wave": "sine",
      "frequency": 1568,
      "duration_ms": 700
    },
    "base_volume": 0.35,
    "description": "The channel marker's bell clanging when you tap it at Salt Jetty. Generated on the fly."
  },
  {
    "id": "tap_chirp",
    "name": "Tui chirp (New Zealand tap)",
    "category": "effects",
    "kind": "synth",
    "synth": {
      "wave": "sine",
      "frequency": 2093,
      "duration_ms": 90
    },
    "base_volume": 0.3,
    "description": "One note of the tui calling from the pohutukawa when you tap it. Played a few times at different pitches. Generated on the fly."
  },
  {
    "id": "frog_croak",
    "name": "Bullfrog croak (River Bend tap)",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/frog_croak.wav",
    "base_volume": 0.7,
    "description": "River Bend's bullfrog: one deep, booming 'rrr-uum' when you tap the grass twice. Made by tools/generate-placeholder-sounds.mjs (Angel, 2026-10-31: the old croak was the nibble played lower and sounded thin)."
  },
  {
    "id": "frog_splash",
    "name": "Frog splash (River Bend tap)",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/frog_splash.wav",
    "base_volume": 0.6,
    "description": "The bullfrog leaping into the river: a deep bloop, the slap of the water and drops falling back. Heavier than the bait splash."
  },
  {
    "id": "grass_rustle",
    "name": "Grass rustle (River Bend tap)",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/grass_rustle.wav",
    "base_volume": 0.45,
    "description": "Soft rustling as the grass at your feet moves when you tap it."
  }
]);

defineContent("special.json", [
  {
    "id": "message_bottle",
    "name": "Message in a Bottle",
    "type": "special",
    "family": "curiosity",
    "rarity": "rare",
    "weight": 1.4,
    "base_value": 20,
    "description": "Corked and dry inside. Somebody had things to say.",
    "requires": {
      "depth": [
        "shallow"
      ]
    }
  },
  {
    "id": "waterlogged_wallet",
    "name": "Waterlogged Wallet",
    "type": "special",
    "family": "curiosity",
    "rarity": "uncommon",
    "weight": 0.9,
    "base_value": 25,
    "description": "The cash dried out better than the photographs did.",
    "requires": {
      "depth": [
        "mid",
        "deep"
      ]
    }
  },
  {
    "id": "lost_tacklebox",
    "name": "Lost Tackle Box",
    "type": "special",
    "family": "cache",
    "rarity": "rare",
    "weight": 1,
    "base_value": 150,
    "description": "Somebody's whole afternoon, dropped off the end of the pier and never recovered.",
    "grants": {
      "pool": "any_gear",
      "count": 1,
      "min_rarity": "common"
    },
    "requires": {
      "depth": [
        "mid",
        "deep"
      ],
      "min_line_lb": 12
    }
  },
  {
    "id": "skadattle_tackle_case",
    "name": "Skadattle Case",
    "type": "special",
    "family": "cache",
    "rarity": "rare",
    "weight": 1,
    "base_value": 50,
    "description": "Property of Home Depot. ",
    "grants": {
      "pool": "any_gear",
      "count": 1,
      "min_rarity": "uncommon"
    },
    "requires": {
      "depth": [
        "mid",
        "deep"
      ],
      "min_line_lb": 18
    }
  },
  {
    "id": "sunken_strongbox",
    "name": "Sunken Strongbox",
    "type": "special",
    "family": "cache",
    "rarity": "epic",
    "weight": 0.5,
    "base_value": 600,
    "description": "Iron banded and swollen shut. Whatever is inside has been waiting.",
    "grants": {
      "pool": "any_gear",
      "count": 1,
      "min_rarity": "rare"
    },
    "requires": {
      "depth": [
        "deep"
      ],
      "min_line_lb": 25
    }
  },
  {
    "id": "ships_bell",
    "name": "Ship's Bell",
    "type": "special",
    "family": "curiosity",
    "rarity": "rare",
    "weight": 1.6,
    "base_value": 320,
    "description": "Green with verdigris, and the name still readable if you rub at it.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "min_line_lb": 25
    }
  },
  {
    "id": "purser_strongbox",
    "name": "Purser's Strongbox",
    "type": "special",
    "family": "cache",
    "rarity": "legendary",
    "weight": 0.3,
    "base_value": 1500,
    "grants": {
      "pool": "any_gear",
      "count": 1,
      "min_rarity": "epic"
    },
    "description": "Sixty years underwater and the lock still holds. The hinges do not.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "min_line_lb": 40
    }
  },
  {
    "id": "sunken_chest",
    "name": "Sunken Chest",
    "type": "special",
    "family": "cache",
    "rarity": "rare",
    "weight": 1,
    "base_value": 0,
    "description": "Barnacles on the lid and a lock rusted half through. Whatever went down with it was somebody's best tackle.",
    "grants": {
      "pool": "rods_reels_lines",
      "count": 1,
      "opened_on_catch": true
    }
  }
]);

defineContent("tackleboxes.json", [
  {
    "id": "creek_tackle_box",
    "name": "Creek Tackle Box",
    "cost": 25,
    "tier": "creek",
    "art": "creek_tin",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "rods_reels_lines"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A dented tin from the bait shop by the creek. One rod, reel or line, sized for small water and small fish."
  },
  {
    "id": "creek_bait_box",
    "name": "Creek Bait Box",
    "cost": 20,
    "tier": "creek",
    "art": "creek_bait_cup",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "baits_lures_rigs"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A foam cup and a paper sack. One bait, lure or rig for sunfish, bass and catfish."
  },
  {
    "id": "river_tackle_box",
    "name": "River Tackle Box",
    "cost": 50,
    "tier": "river",
    "art": "river_plastic_box",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "rods_reels_lines"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A proper plastic tackle box with a latch that works. One rod, reel or line with the backbone for moving water and river monsters."
  },
  {
    "id": "river_bait_box",
    "name": "River Bait Box",
    "cost": 45,
    "tier": "river",
    "art": "river_minnow_bucket",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "baits_lures_rigs"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "Crankbaits, drift rigs and something that smells awful. One bait, lure or rig for the rivers."
  },
  {
    "id": "lake_tackle_box",
    "name": "Lake Tackle Box",
    "cost": 145,
    "tier": "lake",
    "art": "lake_hard_case",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "rods_reels_lines"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A hard case with trolling decals on the lid. One rod, reel or line for big open water and the deep drop-offs."
  },
  {
    "id": "lake_bait_box",
    "name": "Lake Bait Box",
    "cost": 125,
    "tier": "lake",
    "art": "lake_canvas_bag",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "baits_lures_rigs"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "Steel leaders, big swimbaits and downrigger clips. One bait, lure or rig for lake predators."
  },
  {
    "id": "ocean_tackle_box",
    "name": "Offshore Tackle Crate",
    "cost": 350,
    "tier": "ocean",
    "art": "ocean_charter_crate",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "rods_reels_lines"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A salt-crusted crate off a charter boat. One rod, reel or line built for surf, reefs and blue water."
  },
  {
    "id": "ocean_bait_box",
    "name": "Saltwater Bait Cooler",
    "cost": 290,
    "tier": "ocean",
    "art": "ocean_cooler",
    "slots": 1,
    "guaranteed": [
      {
        "slot": 1,
        "pool": "baits_lures_rigs"
      }
    ],
    "rarity_odds": {
      "common": 45,
      "uncommon": 30,
      "rare": 14,
      "epic": 8,
      "legendary": 2.2,
      "mythic": 0.8
    },
    "pity": {
      "rarity": "epic",
      "after_boxes": 12
    },
    "description": "A cooler full of ice, squid and heavy rigs. One bait, lure or rig for the ocean."
  }
]);

defineContent("upgrades.json", [
  {
    "id": "tackle_tray",
    "name": "Extra Tackle Tray",
    "description": "A second tray for the box. Five more places to put things you will never use.",
    "cost": 150,
    "grows_store": "gear",
    "extra_slots": 5
  },
  {
    "id": "deep_pockets",
    "name": "Deep Pockets",
    "description": "3 more places to put things you will never use.",
    "cost": 70,
    "grows_store": "gear",
    "extra_slots": 3
  },
  {
    "id": "gear_bag",
    "name": "Shoulder Gear Bag",
    "description": "Canvas, waterproof, and far heavier than it looks once it is full.",
    "cost": 320,
    "grows_store": "gear",
    "extra_slots": 6,
    "requires_upgrade": "tackle_tray"
  },
  {
    "id": "rolling_gear_case",
    "name": "Rolling Gear Case",
    "description": "You have become the sort of person who wheels their fishing gear around.",
    "cost": 400,
    "grows_store": "gear",
    "extra_slots": 8,
    "requires_upgrade": "gear_bag"
  },
  {
    "id": "truck_toolbox",
    "name": "Truck Bed Toolbox",
    "description": "Bolted across the truck bed. Locks, mostly.",
    "cost": 900,
    "grows_store": "gear",
    "extra_slots": 8,
    "requires_upgrade": "rolling_gear_case"
  },
  {
    "id": "tackle_closet",
    "name": "Tackle Closet",
    "description": "The hall closet, reassigned. The coats have been told.",
    "cost": 2200,
    "grows_store": "gear",
    "extra_slots": 10,
    "requires_upgrade": "truck_toolbox"
  },
  {
    "id": "garage_tackle_wall",
    "name": "Garage Tackle Wall",
    "description": "Pegboard from floor to ceiling. Every lure has an address.",
    "cost": 4400,
    "grows_store": "gear",
    "extra_slots": 10,
    "requires_upgrade": "tackle_closet"
  },
  {
    "id": "gear_shed",
    "name": "Gear Shed",
    "description": "A whole shed out back, just for this. The neighbours have opinions.",
    "cost": 8800,
    "grows_store": "gear",
    "extra_slots": 12,
    "requires_upgrade": "garage_tackle_wall"
  },
  {
    "id": "tackle_shop_backroom",
    "name": "Tackle Shop Backroom",
    "description": "You rent the back of the bait shop now. Earl gave you a key.",
    "cost": 16500,
    "grows_store": "gear",
    "extra_slots": 14,
    "requires_upgrade": "gear_shed"
  },
  {
    "id": "bait_cooler",
    "name": "Bait Cooler",
    "description": "Keeps live bait alive and cut bait from becoming a problem.",
    "cost": 165,
    "grows_store": "bait",
    "extra_slots": 4
  },
  {
    "id": "aerated_bait_tank",
    "name": "Aerated Bait Tank",
    "description": "Bubbles. Somehow this counts as equipment.",
    "cost": 220,
    "grows_store": "bait",
    "extra_slots": 5,
    "requires_upgrade": "bait_cooler"
  },
  {
    "id": "bait_fridge",
    "name": "Bait Fridge",
    "description": "A second fridge in the garage. Nobody else opens it twice.",
    "cost": 400,
    "grows_store": "bait",
    "extra_slots": 5,
    "requires_upgrade": "aerated_bait_tank"
  },
  {
    "id": "minnow_barrel",
    "name": "Minnow Barrel",
    "description": "A blue barrel with a bubbler. Somehow always full.",
    "cost": 750,
    "grows_store": "bait",
    "extra_slots": 6,
    "requires_upgrade": "bait_fridge"
  },
  {
    "id": "plumbed_bait_well",
    "name": "Plumbed Bait Well",
    "description": "Fresh water in, old water out, no more buckets.",
    "cost": 1500,
    "grows_store": "bait",
    "extra_slots": 6,
    "requires_upgrade": "minnow_barrel"
  },
  {
    "id": "bait_chest_freezer",
    "name": "Bait Chest Freezer",
    "description": "Squid on the left, ice cream on the right. Labels matter.",
    "cost": 3000,
    "grows_store": "bait",
    "extra_slots": 8,
    "requires_upgrade": "plumbed_bait_well"
  },
  {
    "id": "bait_shop_tank",
    "name": "Bait Shop Tank",
    "description": "A proper display tank, the kind with a light in the lid.",
    "cost": 6000,
    "grows_store": "bait",
    "extra_slots": 8,
    "requires_upgrade": "bait_chest_freezer"
  },
  {
    "id": "walk_in_bait_cooler",
    "name": "Walk-in Bait Cooler",
    "description": "You can stand inside it. You should not stay there.",
    "cost": 11000,
    "grows_store": "bait",
    "extra_slots": 10,
    "requires_upgrade": "bait_shop_tank"
  },
  {
    "id": "bucket_and_stringer",
    "name": "Bucket and Stringer",
    "description": "Low technology, high capacity. Five more fish before you have to walk back.",
    "cost": 330,
    "grows_store": "livewell",
    "extra_slots": 5
  },
  {
    "id": "portable_livewell",
    "name": "Portable Livewell",
    "description": "A battery, a pump, and a lid that never quite shuts.",
    "cost": 440,
    "grows_store": "livewell",
    "extra_slots": 6,
    "requires_upgrade": "bucket_and_stringer"
  },
  {
    "id": "insulated_hauler",
    "name": "Insulated Hauler",
    "description": "You can now stay out until the fish run out instead of the space.",
    "cost": 550,
    "grows_store": "livewell",
    "extra_slots": 8,
    "requires_upgrade": "portable_livewell"
  },
  {
    "id": "twin_livewell",
    "name": "Twin Livewell",
    "description": "Two tanks, two pumps, twice the room.",
    "cost": 1100,
    "grows_store": "livewell",
    "extra_slots": 8,
    "requires_upgrade": "insulated_hauler"
  },
  {
    "id": "recirculating_tank",
    "name": "Recirculating Tank",
    "description": "Filters, chillers and a hum you stop hearing after an hour.",
    "cost": 2200,
    "grows_store": "livewell",
    "extra_slots": 10,
    "requires_upgrade": "twin_livewell"
  },
  {
    "id": "chilled_fish_hold",
    "name": "Chilled Fish Hold",
    "description": "An insulated hold that keeps the catch cold all day.",
    "cost": 4400,
    "grows_store": "livewell",
    "extra_slots": 10,
    "requires_upgrade": "recirculating_tank"
  },
  {
    "id": "slush_ice_hold",
    "name": "Slush Ice Hold",
    "description": "Salt water and crushed ice, the way the charter boats do it.",
    "cost": 8800,
    "grows_store": "livewell",
    "extra_slots": 12,
    "requires_upgrade": "chilled_fish_hold"
  },
  {
    "id": "holding_pen",
    "name": "Holding Pen",
    "description": "A floating pen off the dock. Room for a very good day.",
    "cost": 16500,
    "grows_store": "livewell",
    "extra_slots": 14,
    "requires_upgrade": "slush_ice_hold"
  },
  {
    "id": "lake_wall_shelf",
    "name": "Lake Wall Shelf",
    "description": "A single extra shelf bolted in below the mantel.",
    "cost": 4125,
    "grows_store": "display_lake",
    "extra_slots": 1
  },
  {
    "id": "lake_wall_extension",
    "name": "Lake Wall Extension",
    "description": "The shelf grows into a proper row.",
    "cost": 6875,
    "grows_store": "display_lake",
    "extra_slots": 1,
    "requires_upgrade": "lake_wall_shelf"
  },
  {
    "id": "lake_wall_annex",
    "name": "Lake Wall Annex",
    "description": "The whole wall, finished corner to corner.",
    "cost": 11000,
    "grows_store": "display_lake",
    "extra_slots": 1,
    "requires_upgrade": "lake_wall_extension"
  },
  {
    "id": "ocean_teak_shelf",
    "name": "Teak Shelf",
    "description": "One teak shelf screwed into the cabin wall.",
    "cost": 4950,
    "grows_store": "display_ocean",
    "extra_slots": 1
  },
  {
    "id": "ocean_brass_rail",
    "name": "Brass Trophy Rail",
    "description": "A brass rail along the cabin wall, one more mount than the shelf alone.",
    "cost": 6930,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_teak_shelf"
  },
  {
    "id": "ocean_corner_mount",
    "name": "Corner Mount",
    "description": "The corner nobody was using for anything else.",
    "cost": 9570,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_brass_rail"
  },
  {
    "id": "ocean_second_row",
    "name": "Second Row",
    "description": "A second row above the first, up out of the spray.",
    "cost": 12870,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_corner_mount"
  },
  {
    "id": "ocean_cross_beam",
    "name": "Cabin Cross Beam",
    "description": "A beam run across the cabin ceiling, upside down and proud of it.",
    "cost": 17325,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_second_row"
  },
  {
    "id": "ocean_cabin_extension",
    "name": "Cabin Extension",
    "description": "The cabin wall itself, pushed out another foot.",
    "cost": 23100,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_cross_beam"
  },
  {
    "id": "ocean_stern_gallery",
    "name": "Stern Gallery",
    "description": "A gallery built onto the stern, glass on three sides.",
    "cost": 30525,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_cabin_extension"
  },
  {
    "id": "ocean_flying_bridge_rack",
    "name": "Flying Bridge Rack",
    "description": "A rack up on the flying bridge, where only the captain sees it first.",
    "cost": 39600,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_stern_gallery"
  },
  {
    "id": "ocean_tower_mount",
    "name": "Tuna Tower Mount",
    "description": "The tuna tower, put to a better use than spotting fish.",
    "cost": 51150,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_flying_bridge_rack"
  },
  {
    "id": "ocean_captains_wall",
    "name": "Captain's Wall",
    "description": "The captain's own cabin wall - the last open space left on the boat.",
    "cost": 66000,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_tower_mount"
  }
]);

defineContent("weather_profiles.json", [
  {
    "id": "inland_humid",
    "name": "Inland Florida",
    "description": "Hot mornings, afternoon thunderstorms that arrive on a timetable, and fog off the water before dawn.",
    "block_hours": 3,
    "day_type_odds": {
      "clear_day": 42,
      "scattered": 41,
      "stormy": 17
    },
    "day_types": {
      "clear_day": {
        "states": {
          "clear": 76,
          "cloudy": 24
        }
      },
      "scattered": {
        "states": {
          "clear": 34,
          "cloudy": 41,
          "rain": 25
        },
        "afternoon_rain_boost": 3
      },
      "stormy": {
        "states": {
          "cloudy": 30,
          "rain": 49,
          "storm": 21
        },
        "afternoon_rain_boost": 2
      }
    },
    "_comment_afternoon": "Showers spike sharply through the middle of the afternoon, which is the pattern the whole peninsula runs on.",
    "afternoon_hours": {
      "from": 14,
      "to": 18
    },
    "_comment_fog": "Fog forms over still water through the night and burns off after sunrise. The window wraps past midnight, which is why 'from' is a bigger number than 'to'. This is the rarest sky in the game, and some things only come up in it - so how much of this window overlaps the night time band decides whether those things are findable at all.",
    "night_fog": {
      "chance": 0.22,
      "from": 23,
      "to": 8
    },
    "intensity": {
      "clear": {
        "min": 0,
        "max": 0
      },
      "cloudy": {
        "min": 0,
        "max": 1
      },
      "rain": {
        "min": 1,
        "max": 2
      },
      "storm": {
        "min": 2,
        "max": 3
      },
      "fog": {
        "min": 1,
        "max": 2
      }
    }
  },
  {
    "id": "coastal_storm",
    "name": "Open Coast",
    "description": "Wind off the water all day, weather that arrives without warning, and far less fog than inland.",
    "block_hours": 3,
    "day_type_odds": {
      "clear_day": 33,
      "scattered": 42,
      "stormy": 25
    },
    "day_types": {
      "clear_day": {
        "states": {
          "clear": 62,
          "cloudy": 38
        }
      },
      "scattered": {
        "states": {
          "clear": 26,
          "cloudy": 45,
          "rain": 29
        },
        "afternoon_rain_boost": 1.8
      },
      "stormy": {
        "states": {
          "cloudy": 24,
          "rain": 46,
          "storm": 30
        },
        "afternoon_rain_boost": 1.5
      }
    },
    "afternoon_hours": {
      "from": 13,
      "to": 19
    },
    "night_fog": {
      "chance": 0.08,
      "from": 0,
      "to": 7
    },
    "intensity": {
      "clear": {
        "min": 0,
        "max": 1
      },
      "cloudy": {
        "min": 1,
        "max": 2
      },
      "rain": {
        "min": 1,
        "max": 3
      },
      "storm": {
        "min": 2,
        "max": 3
      },
      "fog": {
        "min": 1,
        "max": 2
      }
    }
  }
]);
