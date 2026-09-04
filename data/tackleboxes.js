// ---------------------------------------------------------------------------
// tackleboxes.js
// The loot crates and their odds.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("tackleboxes.js", [
  {
    "id": "starter_box",
    "name": "Starter Tackle Box",
    "cost": 100,
    "slots": 3,
    "guaranteed": [
      { "slot": 1, "pool": "any_gear", "min_rarity": "common" }
    ],
    "rarity_odds": {
      "common": 78, "uncommon": 19, "rare": 2.8, "epic": 0.2
    },
    "pity": { "rarity": "uncommon", "after_boxes": 4 },
    "description": "Cardboard and hope. Mostly line and sinkers, but everyone starts here."
  },
  {
    "id": "standard_box",
    "name": "Standard Tackle Box",
    "cost": 250,
    "slots": 4,
    "guaranteed": [
      { "slot": 1, "pool": "any_gear", "min_rarity": "common" },
      { "slot": 4, "pool": "any_gear", "min_rarity": "uncommon" }
    ],
    "rarity_odds": {
      "common": 60, "uncommon": 27, "rare": 10, "epic": 2.5, "legendary": 0.5
    },
    "pity": { "rarity": "rare", "after_boxes": 8 },
    "description": "The workhorse box. A guaranteed uncommon in the last slot."
  },
  {
    "id": "pro_box",
    "name": "Pro Series Tackle Box",
    "cost": 900,
    "slots": 5,
    "guaranteed": [
      { "slot": 1, "pool": "any_gear", "min_rarity": "uncommon" },
      { "slot": 5, "pool": "any_gear", "min_rarity": "rare" }
    ],
    "rarity_odds": {
      "common": 30, "uncommon": 38, "rare": 24, "epic": 6.5, "legendary": 1.4, "mythic": 0.1
    },
    "pity": { "rarity": "epic", "after_boxes": 10 },
    "description": "Sealed hard case. A guaranteed rare in the last slot, and the only box that can hold a mythic."
  }
]);
