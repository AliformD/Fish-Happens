// ---------------------------------------------------------------------------
// junk.js
// Every piece of rubbish that can end up on your hook.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("junk.js", [
  {
    "id": "old_boot",
    "name": "Old Boot",
    "type": "junk",
    "family": "refuse",
    "rarity": "common",
    "weight": 28,
    "base_value": 1,
    "description": "Size eleven. Still laced.",
    "requires": {}
  },
  {
    "id": "rusty_can",
    "name": "Rusty Can",
    "type": "junk",
    "family": "refuse",
    "rarity": "common",
    "weight": 32,
    "base_value": 1,
    "description": "The label came off decades ago. The rust did not.",
    "requires": {}
  },
  {
    "id": "waterlogged_branch",
    "name": "Waterlogged Branch",
    "type": "junk",
    "family": "debris",
    "rarity": "common",
    "weight": 26,
    "base_value": 0,
    "description": "For one glorious second you thought it was fighting back.",
    "requires": {}
  },
  {
    "id": "plastic_bag",
    "name": "Plastic Bag",
    "type": "junk",
    "family": "refuse",
    "rarity": "common",
    "weight": 24,
    "base_value": 0,
    "description": "Drifting like a jellyfish. Fooled you, fooled the fish.",
    "requires": {}
  },
  {
    "id": "tangled_line",
    "name": "Someone Else's Tangled Line",
    "type": "junk",
    "family": "refuse",
    "rarity": "common",
    "weight": 18,
    "base_value": 2,
    "description": "A bird's nest of monofilament with a rusted hook still tied on.",
    "requires": {}
  },
  {
    "id": "sunken_tire",
    "name": "Sunken Tire",
    "type": "junk",
    "family": "debris",
    "rarity": "common",
    "weight": 14,
    "base_value": 3,
    "description": "Heavy enough to feel like the fish of a lifetime for about four seconds.",
    "requires": {
      "depth": [
        "mid",
        "deep"
      ]
    }
  },
  {
    "id": "barnacled_bottle",
    "name": "Barnacled Bottle",
    "type": "junk",
    "family": "refuse",
    "rarity": "common",
    "weight": 20,
    "base_value": 2,
    "description": "Empty. Not the interesting kind of bottle.",
    "requires": {
      "locations": [
        "salt_jetty"
      ]
    }
  },
  {
    "id": "shopping_cart",
    "name": "Shopping Cart",
    "type": "junk",
    "family": "debris",
    "rarity": "uncommon",
    "weight": 5,
    "base_value": 8,
    "description": "How. How did it get out this far.",
    "requires": {
      "depth": [
        "mid",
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
    "rarity": "common",
    "weight": 16,
    "base_value": 4,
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
    "rarity": "common",
    "weight": 22,
    "base_value": 2,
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
    "rarity": "common",
    "weight": 18,
    "base_value": 3,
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
    "rarity": "common",
    "weight": 20,
    "base_value": 0,
    "description": "Just the sole. You find yourself wondering about the rest.",
    "requires": {}
  }
]);
