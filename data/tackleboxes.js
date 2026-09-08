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
    "id": "bait_bucket",
    "name": "Bait Bucket",
    "cost": 80,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "baits" },
      { "slot": 2, "pool": "baits" }
    ],
    "rarity_odds": {
      "common": 60, "uncommon": 40
    },
    "pity": { "rarity": "uncommon", "after_boxes": 3 },
    "description": "Nothing but bait. The cheapest way to try something your worm and bread never attract."
  },
  {
    "id": "lure_tin",
    "name": "Lure Tin",
    "cost": 120,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "lures" },
      { "slot": 2, "pool": "lures" }
    ],
    "rarity_odds": {
      "uncommon": 65, "rare": 35
    },
    "pity": { "rarity": "rare", "after_boxes": 4 },
    "description": "Reusable, never runs out, never in the bait box you already own. Lures only."
  },
  {
    "id": "sinker_satchel",
    "name": "Sinker Satchel",
    "cost": 140,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "tackle" },
      { "slot": 2, "pool": "tackle" }
    ],
    "rarity_odds": {
      "common": 55, "uncommon": 30, "rare": 15
    },
    "pity": { "rarity": "rare", "after_boxes": 5 },
    "description": "Small extras for the tackle slot. Nothing here casts or reels, everything here changes what bites."
  },
  {
    "id": "line_spool_box",
    "name": "Line Spool Box",
    "cost": 180,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "lines" },
      { "slot": 2, "pool": "lines", "min_rarity": "uncommon" }
    ],
    "rarity_odds": {
      "common": 45, "uncommon": 20, "rare": 15, "epic": 15, "legendary": 4, "mythic": 1
    },
    "pity": { "rarity": "epic", "after_boxes": 6 },
    "description": "Every spool in here is line. Solves one problem - your line isn't strong enough, or isn't quiet enough - without gambling on a rod you don't need."
  },
  {
    "id": "starter_box",
    "name": "Starter Tackle Box",
    "cost": 200,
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
    "cost": 500,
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
    "cost": 1800,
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
  },
  {
    "id": "reel_case",
    "name": "Reel Case",
    "cost": 640,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "reels" },
      { "slot": 2, "pool": "reels", "min_rarity": "rare" }
    ],
    "rarity_odds": {
      "common": 35, "rare": 40, "epic": 20, "legendary": 5
    },
    "pity": { "rarity": "epic", "after_boxes": 5 },
    "description": "Nothing but reels, with a rare or better guaranteed in the second slot. For when the rod is fine and the reel is holding you back."
  },
  {
    "id": "rod_rack",
    "name": "Rod Rack",
    "cost": 760,
    "slots": 2,
    "guaranteed": [
      { "slot": 1, "pool": "rods" },
      { "slot": 2, "pool": "rods", "min_rarity": "rare" }
    ],
    "rarity_odds": {
      "common": 30, "rare": 25, "epic": 20, "legendary": 20, "mythic": 5
    },
    "pity": { "rarity": "legendary", "after_boxes": 6 },
    "description": "Nothing but rods, with a rare or better guaranteed in the second slot. Deep water and big fish both start here."
  },
  {
    "id": "deep_sea_crate",
    "name": "Deep Sea Crate",
    "cost": 4400,
    "slots": 6,
    "guaranteed": [
      { "slot": 1, "pool": "any_gear", "min_rarity": "uncommon" },
      { "slot": 6, "pool": "any_gear", "min_rarity": "epic" }
    ],
    "rarity_odds": {
      "common": 20, "uncommon": 30, "rare": 25, "epic": 15, "legendary": 8, "mythic": 2
    },
    "pity": { "rarity": "legendary", "after_boxes": 6 },
    "description": "The serious purchase. Six slots, a guaranteed epic in the last one, and better odds at every tier than anything cheaper."
  }
]);
