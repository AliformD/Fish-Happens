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
//
// Locations are ordered creek, creek, river, lake, ocean, ocean - the tier
// ladder, low to high. Several other systems (the travel screen, the journal's
// venue grouping) read this file order as the natural ladder, so keep new
// entries sorted by tier the same way. (Roadmap 2, phase 26.)
// ---------------------------------------------------------------------------

defineContent("locations.js", [
  {
    "id": "sawmill_creek",
    "name": "Sawmill Creek",
    "water_type": "freshwater",
    "available_depths": [
      "shallow"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 0,
    "tier": "creek",
    "travel_fee_same_tier": 0,
    "travel_fee_up_tier": 0,
    "description": "A skinny creek behind the old sawmill lot. Barely deep enough to get your knees wet, and that suits what lives in it just fine. Where everyone starts."
  },
  {
    "id": "cattail_creek",
    "name": "Cattail Creek",
    "water_type": "freshwater",
    "available_depths": [
      "shallow"
    ],
    "weather_profile": "inland_humid",
    "unlock_cost": 0,
    "tier": "creek",
    "travel_fee_same_tier": 0,
    "travel_fee_up_tier": 0,
    "description": "Thick with cattails and mosquito hum. The kind of water nobody bothers unlocking a boat for."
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
    "unlock_cost": 0,
    "tier": "river",
    "travel_fee_same_tier": 0,
    "travel_fee_up_tier": 40,
    "description": "Slow brown water under old cypress. The current hides deeper channels."
  },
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
    "tier": "lake",
    "travel_fee_same_tier": 0,
    "travel_fee_up_tier": 90,
    "boat_only_depths": [
      "mid"
    ],
    "boat_rental_cost": 25,
    "description": "A worn public pier on the town lake."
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
    "unlock_cost": 0,
    "tier": "ocean",
    "travel_fee_same_tier": 60,
    "travel_fee_up_tier": 150,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 80,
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
    "unlock_cost": 0,
    "tier": "ocean",
    "travel_fee_same_tier": 60,
    "travel_fee_up_tier": 220,
    "boat_only_depths": [
      "deep"
    ],
    "boat_rental_cost": 150,
    "description": "A freighter that went down in the sixties, now a reef. Everything big out here lives on top of it, and everything bigger lives underneath."
  }
]);
