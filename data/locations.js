// ---------------------------------------------------------------------------
// locations.js
// Every place you can fish.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("locations.js", [
  {
    "id": "lake_pier",
    "name": "Municipal Lake Pier",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 0,
    "description": "A worn public pier. Where everyone starts."
  },
  {
    "id": "river_bend",
    "name": "Cypress River Bend",
    "water_type": "freshwater",
    "available_depths": [
      "shallow",
      "mid",
      "deep"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 1500,
    "description": "Slow brown water under old cypress. The current hides deeper channels."
  },
  {
    "id": "salt_jetty",
    "name": "Inlet Rock Jetty",
    "water_type": "saltwater",
    "available_depths": [
      "mid",
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 6000,
    "description": "Black rock stacked into the inlet. The tide does half the work and all the damage."
  },
  {
    "id": "offshore_wreck",
    "name": "The Offshore Wreck",
    "water_type": "saltwater",
    "available_depths": [
      "deep"
    ],
    "weather_profile": "coastal_storm",
    "unlock_cost": 18000,
    "description": "A freighter that went down in the sixties, now a reef. Everything big out here lives on top of it, and everything bigger lives underneath."
  }
]);
