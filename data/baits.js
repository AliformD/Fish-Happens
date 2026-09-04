// ---------------------------------------------------------------------------
// baits.js
// Every bait. Baits are consumable and carry tags that fish look for.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("baits.js", [
  {
    "id": "garden_worm",
    "name": "Garden Worm",
    "rarity": "common",
    "tags": ["worm", "insect"],
    "bite_speed_mod": 1.0,
    "type_weight_mods": { "fish": 1.0, "junk": 1.0, "special": 1.0 },
    "consumable": true,
    "uses": 25,
    "value": 5,
    "description": "Dug out of the yard. Catches everything badly and nothing well."
  },
  {
    "id": "dough_ball",
    "name": "Dough Ball",
    "rarity": "common",
    "tags": ["dough", "corn", "bread"],
    "bite_speed_mod": 1.4,
    "type_weight_mods": { "fish": 1.0, "junk": 1.2, "special": 0.8 },
    "consumable": true,
    "uses": 20,
    "value": 8,
    "description": "Bread and water pressed into a lump. Bites come fast, but so does garbage."
  },
  {
    "id": "minnow_bucket",
    "name": "Minnow Bucket",
    "rarity": "uncommon",
    "tags": ["minnow", "baitfish"],
    "bite_speed_mod": 1.15,
    "type_weight_mods": { "fish": 1.3, "junk": 0.6, "special": 1.0 },
    "consumable": true,
    "uses": 15,
    "value": 18,
    "description": "Live and panicking. Predators notice."
  },
  {
    "id": "stink_bait",
    "name": "Stink Bait",
    "rarity": "uncommon",
    "tags": ["stinkbait", "cutbait"],
    "bite_speed_mod": 0.8,
    "type_weight_mods": { "fish": 1.1, "junk": 0.5, "special": 1.0 },
    "consumable": true,
    "uses": 12,
    "value": 14,
    "description": "You will smell it on your hands for two days. The catfish are worth it."
  },
  {
    "id": "live_shrimp",
    "name": "Live Shrimp",
    "rarity": "uncommon",
    "tags": ["shrimp", "crustacean", "saltwater"],
    "bite_speed_mod": 1.3,
    "type_weight_mods": { "fish": 1.2, "junk": 0.7, "special": 1.0 },
    "consumable": true,
    "uses": 15,
    "value": 25,
    "description": "Saltwater currency. Almost everything in the inlet eats these."
  },
  {
    "id": "cut_mullet",
    "name": "Cut Mullet",
    "rarity": "uncommon",
    "tags": ["cutbait", "saltwater"],
    "bite_speed_mod": 0.9,
    "type_weight_mods": { "fish": 1.25, "junk": 0.5, "special": 1.1 },
    "consumable": true,
    "uses": 14,
    "value": 20,
    "description": "Oily chunks that lay down a scent trail. Big fish food."
  }
]);
