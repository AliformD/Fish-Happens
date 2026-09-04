// ---------------------------------------------------------------------------
// special.js
// Bottles, caches and other odd finds.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("special.js", [
  {
    "id": "message_bottle",
    "name": "Message in a Bottle",
    "type": "special",
    "family": "curiosity",
    "rarity": "uncommon",
    "weight": 6,
    "base_value": 45,
    "description": "Corked and dry inside. Somebody had things to say.",
    "requires": {}
  },
  {
    "id": "waterlogged_wallet",
    "name": "Waterlogged Wallet",
    "type": "special",
    "family": "curiosity",
    "rarity": "uncommon",
    "weight": 4,
    "base_value": 70,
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
    "weight": 2,
    "base_value": 150,
    "description": "Somebody's whole afternoon, dropped off the end of the pier and never recovered.",
    "grants": {
      "pool": "any_gear",
      "count": 2,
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
    "id": "sunken_strongbox",
    "name": "Sunken Strongbox",
    "type": "special",
    "family": "cache",
    "rarity": "epic",
    "weight": 0.7,
    "base_value": 600,
    "description": "Iron banded and swollen shut. Whatever is inside has been waiting.",
    "grants": {
      "pool": "any_gear",
      "count": 3,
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
      "count": 4,
      "min_rarity": "epic"
    },
    "description": "Sixty years underwater and the lock still holds. The hinges do not.",
    "requires": {
      "locations": [
        "offshore_wreck"
      ],
      "min_line_lb": 40
    }
  }
]);
