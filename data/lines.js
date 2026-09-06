// ---------------------------------------------------------------------------
// lines.js
// Every fishing line.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("lines.js", [
  {
    "id": "mono_8",
    "name": "8lb Monofilament",
    "rarity": "common",
    "strength_lb": 8,
    "visibility": 4,
    "tension_forgiveness": 1.25,
    "value": 10,
    "description": "Stretches like a rubber band, which forgives a lot of mistakes and hides none of your line."
  },
  {
    "id": "mono_12",
    "name": "12lb Monofilament",
    "rarity": "common",
    "strength_lb": 12,
    "visibility": 4,
    "tension_forgiveness": 1.2,
    "value": 22,
    "description": "The same forgiving stretch, with more to lean on."
  },
  {
    "id": "loaner_line",
    "name": "Borrowed Line",
    "rarity": "common",
    "strength_lb": 5,
    "visibility": 5,
    "tension_forgiveness": 0.6,
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Old mono off somebody's garage spool. It holds. Mostly."
  },
  {
    "id": "fluoro_15",
    "name": "15lb Fluorocarbon",
    "rarity": "rare",
    "strength_lb": 15,
    "visibility": 1,
    "tension_forgiveness": 1.0,
    "value": 95,
    "description": "Nearly invisible underwater. Spooky fish in clear water will not touch anything else."
  },
  {
    "id": "braid_20",
    "name": "20lb Braided Line",
    "rarity": "uncommon",
    "strength_lb": 20,
    "visibility": 3,
    "tension_forgiveness": 0.8,
    "value": 60,
    "description": "No stretch at all. Every mistake goes straight to the hook."
  },
  {
    "id": "braid_40",
    "name": "40lb Braided Line",
    "rarity": "epic",
    "strength_lb": 40,
    "visibility": 3,
    "tension_forgiveness": 0.7,
    "value": 240,
    "description": "You will not break this line. You will break something else instead."
  },
  {
    "id": "fluoro_30",
    "name": "30lb Fluorocarbon",
    "rarity": "epic",
    "strength_lb": 30,
    "visibility": 1,
    "tension_forgiveness": 0.95,
    "value": 380,
    "description": "Heavy and still almost invisible. The only way to put real pressure on a fish that is watching your line."
  },
  {
    "id": "coated_stealth_50",
    "name": "50lb Coated Stealth Braid",
    "rarity": "legendary",
    "strength_lb": 50,
    "visibility": 2,
    "tension_forgiveness": 0.75,
    "value": 1400,
    "description": "Braid sheathed in a dulled coating. Strong enough for anything, quiet enough for the things that are listening."
  },
  {
    "id": "hollow_core_130",
    "name": "130lb Hollow Core Braid",
    "rarity": "mythic",
    "strength_lb": 130,
    "visibility": 3,
    "tension_forgiveness": 0.65,
    "value": 3200,
    "description": "Spliced rather than knotted. Rated for things that do not care how big your boat is."
  }
]);
