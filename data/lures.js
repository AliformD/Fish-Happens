// ---------------------------------------------------------------------------
// lures.js
// Every lure. Lures are reusable and carry tags, like baits do.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("lures.js", [
  {
    "id": "inline_spinner",
    "name": "Inline Spinner",
    "rarity": "uncommon",
    "tags": ["spinner", "flash"],
    "depth_bonus": [],
    "family_weight_mods": { "bass": 1.4, "panfish": 1.2, "pike": 1.3 },
    "type_weight_mods": { "junk": 0.6 },
    "consumable": false,
    "value": 45,
    "description": "A blade that thumps and flashes. Never needs replacing, never runs out."
  },
  {
    "id": "silver_spoon",
    "name": "Silver Spoon",
    "rarity": "uncommon",
    "tags": ["spoon", "flash", "minnow"],
    "depth_bonus": ["mid"],
    "family_weight_mods": { "pike": 2.2, "walleye": 1.6, "bass": 1.1 },
    "type_weight_mods": { "junk": 0.5 },
    "consumable": false,
    "value": 80,
    "description": "A wobbling scrap of polished metal that predators cannot leave alone."
  },
  {
    "id": "deep_diving_crank",
    "name": "Deep Diving Crankbait",
    "rarity": "rare",
    "tags": ["crankbait", "flash", "deep"],
    "depth_bonus": ["deep"],
    "family_weight_mods": { "bass": 2.0, "pike": 1.5, "walleye": 1.4 },
    "type_weight_mods": { "junk": 0.7 },
    "consumable": false,
    "value": 120,
    "description": "Digs for the bottom on the retrieve and drags your line down with it."
  },
  {
    "id": "glow_jig",
    "name": "Glow Jig",
    "rarity": "rare",
    "tags": ["glow", "minnow", "jig"],
    "depth_bonus": ["deep"],
    "family_weight_mods": { "walleye": 2.4, "panfish": 1.3 },
    "type_weight_mods": { "junk": 0.5, "special": 1.2 },
    "consumable": false,
    "value": 140,
    "description": "Charge it in the light and it burns green for a quarter of an hour. Night gear."
  }
]);
