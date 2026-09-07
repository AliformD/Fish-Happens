// ---------------------------------------------------------------------------
// rods.js
// Every rod.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("rods.js", [
  {
    "id": "fiberglass_starter_rod",
    "name": "Fiberglass Starter Rod",
    "rarity": "common",
    "cast_power": {
      "min": 10,
      "max": 45
    },
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "hookset_window_mod": 0,
    "max_fish_lb": 8,
    "value": 15,
    "description": "Heavy, slow, and indestructible in every way that does not matter."
  },
  {
    "id": "medium_spinning_rod",
    "name": "Medium Spinning Rod",
    "rarity": "common",
    "cast_power": {
      "min": 20,
      "max": 65
    },
    "depth_reach": [
      "shallow",
      "mid"
    ],
    "hookset_window_mod": 0,
    "max_fish_lb": 15,
    "value": 40,
    "description": "The rod everyone owns. There is a reason for that."
  },
  {
    "id": "carbon_finesse_rod",
    "name": "Carbon Finesse Rod",
    "rarity": "epic",
    "cast_power": {
      "min": 15,
      "max": 70
    },
    "depth_reach": [
      "shallow",
      "mid",
      "deep"
    ],
    "hookset_window_mod": 120,
    "max_fish_lb": 12,
    "value": 220,
    "description": "Telegraphs every bite straight into your wrist. Snaps if you insult it."
  },
  {
    "id": "heavy_surf_rod",
    "name": "Heavy Surf Rod",
    "rarity": "rare",
    "cast_power": {
      "min": 40,
      "max": 100
    },
    "depth_reach": [
      "mid",
      "deep"
    ],
    "hookset_window_mod": -60,
    "max_fish_lb": 45,
    "min_fish_lb": 3,
    "value": 180,
    "description": "Built to throw lead over breakers. Subtlety is not among its features."
  },
  {
    "id": "deep_channel_broomstick",
    "name": "Deep Channel Broomstick",
    "rarity": "legendary",
    "cast_power": {
      "min": 35,
      "max": 95
    },
    "depth_reach": [
      "mid",
      "deep"
    ],
    "hookset_window_mod": -40,
    "max_fish_lb": 90,
    "min_fish_lb": 8,
    "value": 900,
    "description": "Rated for things that are not supposed to be in a lake."
  },
  {
    "id": "loaner_rod",
    "name": "Borrowed Rod",
    "rarity": "common",
    "cast_power": {
      "min": 8,
      "max": 25
    },
    "depth_reach": [
      "shallow"
    ],
    "hookset_window_mod": -30,
    "max_fish_lb": 5,
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Somebody's forgotten garage-sale rod. It will get a hook in the water, and that is the whole job."
  },
  {
    "id": "offshore_standup_rod",
    "name": "Offshore Stand-Up Rod",
    "rarity": "mythic",
    "cast_power": {
      "min": 45,
      "max": 100
    },
    "depth_reach": [
      "deep"
    ],
    "hookset_window_mod": -80,
    "max_fish_lb": 300,
    "min_fish_lb": 15,
    "value": 4200,
    "description": "Short, thick and unbending. You do not cast this so much as deploy it."
  }
]);
