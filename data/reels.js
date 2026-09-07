// ---------------------------------------------------------------------------
// reels.js
// Every reel.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("reels.js", [
  {
    "id": "plastic_spincast_reel",
    "name": "Plastic Spincast Reel",
    "rarity": "common",
    "retrieve_speed": 1.0,
    "drag_lb": 8,
    "tension_forgiveness_mod": 0.0,
    "value": 12,
    "description": "Push button, hope. The drag is a suggestion."
  },
  {
    "id": "basic_spinning_reel",
    "name": "Basic Spinning Reel",
    "rarity": "common",
    "retrieve_speed": 1.1,
    "drag_lb": 12,
    "tension_forgiveness_mod": 0.05,
    "value": 30,
    "description": "Smooth enough. Honest enough."
  },
  {
    "id": "loaner_reel",
    "name": "Borrowed Reel",
    "rarity": "common",
    "retrieve_speed": 0.8,
    "drag_lb": 4,
    "tension_forgiveness_mod": -0.1,
    "value": 0,
    "excluded_from_boxes": true,
    "description": "Grinds a little on every turn. Still turns."
  },
  {
    "id": "sealed_baitrunner_reel",
    "name": "Sealed Baitrunner Reel",
    "rarity": "rare",
    "retrieve_speed": 1.25,
    "drag_lb": 30,
    "tension_forgiveness_mod": 0.12,
    "value": 150,
    "description": "Lets a fish run before it feels you. Sealed against grit and bad weather."
  },
  {
    "id": "machined_offshore_reel",
    "name": "Machined Offshore Reel",
    "rarity": "epic",
    "retrieve_speed": 1.4,
    "drag_lb": 55,
    "tension_forgiveness_mod": 0.2,
    "value": 480,
    "description": "Milled from one block of aluminium. Weighs as much as the rod."
  },
  {
    "id": "two_speed_offshore_reel",
    "name": "Two Speed Offshore Reel",
    "rarity": "legendary",
    "retrieve_speed": 1.5,
    "drag_lb": 90,
    "tension_forgiveness_mod": 0.28,
    "value": 2400,
    "description": "Low gear for lifting, high gear for line you have to win back. Weighs as much as a brick."
  }
]);
