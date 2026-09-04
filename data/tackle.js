// ---------------------------------------------------------------------------
// tackle.js
// Optional extras that change what a setup can reach or attract.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("tackle.js", [
  {
    "id": "split_shot_sinker",
    "name": "Split Shot Sinker",
    "rarity": "common",
    "tags": [],
    "depth_bonus": ["mid"],
    "type_weight_mods": {},
    "family_weight_mods": {},
    "consumable": false,
    "value": 6,
    "description": "A pinched lead ball. Gets your bait down where it was not getting before."
  },
  {
    "id": "bobber_float",
    "name": "Bobber Float",
    "rarity": "common",
    "tags": [],
    "depth_lock": ["shallow"],
    "type_weight_mods": { "junk": 0.4 },
    "family_weight_mods": { "panfish": 1.5 },
    "consumable": false,
    "value": 8,
    "description": "Holds the bait up in the shallows. Keeps it out of the mud and out of the junk."
  },
  {
    "id": "steel_leader",
    "name": "Steel Leader",
    "rarity": "uncommon",
    "tags": [],
    "line_strength_bonus_lb": 10,
    "family_weight_mods": { "pike": 1.6, "gar": 1.8 },
    "consumable": false,
    "value": 55,
    "description": "A short wire trace between line and hook. Toothy fish stop cutting you off."
  },
  {
    "id": "chum_pouch",
    "name": "Chum Pouch",
    "rarity": "rare",
    "tags": [],
    "type_weight_mods": { "fish": 1.4, "junk": 0.7 },
    "family_weight_mods": {},
    "consumable": false,
    "value": 190,
    "description": "A mesh bag that leaks scent into the water. Everything nearby comes to look."
  }
]);
