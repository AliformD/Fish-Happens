// ---------------------------------------------------------------------------
// weather_profiles.js
// What the sky does, and where.
//
// Each location names one of these in its weather_profile field.
//
// HOW IT WORKS, in two layers (design spec 7.2):
//
//   Layer 1 - at the start of each day one DAY TYPE is rolled: a clear day,
//             a scattered day, or a stormy one.
//   Layer 2 - the day is cut into blocks of a few hours, and each block rolls
//             its own state from that day type's odds.
//
// Weather is only ever a filter input - a fish can require rain, and rain is
// therefore rare enough to make that fish rare. It is not a simulation, and it
// is not meant to become one.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// ---------------------------------------------------------------------------

defineContent("weather_profiles.js", [
  {
    "id": "inland_humid",
    "name": "Inland Florida",
    "description": "Hot mornings, afternoon thunderstorms that arrive on a timetable, and fog off the water before dawn.",

    "block_hours": 3,

    "day_type_odds": { "clear_day": 42, "scattered": 41, "stormy": 17 },

    "day_types": {
      "clear_day": { "states": { "clear": 76, "cloudy": 24 } },
      "scattered": { "states": { "clear": 34, "cloudy": 41, "rain": 25 }, "afternoon_rain_boost": 3.0 },
      "stormy":    { "states": { "cloudy": 30, "rain": 49, "storm": 21 }, "afternoon_rain_boost": 2.0 }
    },

    "_comment_afternoon": "Showers spike sharply through the middle of the afternoon, which is the pattern the whole peninsula runs on.",
    "afternoon_hours": { "from": 14, "to": 18 },

    "_comment_fog": "Fog forms over still water through the night and burns off after sunrise. The window wraps past midnight, which is why 'from' is a bigger number than 'to'. This is the rarest sky in the game, and some things only come up in it - so how much of this window overlaps the night time band decides whether those things are findable at all.",
    "night_fog": { "chance": 0.22, "from": 23, "to": 8 },

    "intensity": {
      "clear":  { "min": 0, "max": 0 },
      "cloudy": { "min": 0, "max": 1 },
      "rain":   { "min": 1, "max": 2 },
      "storm":  { "min": 2, "max": 3 },
      "fog":    { "min": 1, "max": 2 }
    }
  },
  {
    "id": "coastal_storm",
    "name": "Open Coast",
    "description": "Wind off the water all day, weather that arrives without warning, and far less fog than inland.",

    "block_hours": 3,

    "day_type_odds": { "clear_day": 33, "scattered": 42, "stormy": 25 },

    "day_types": {
      "clear_day": { "states": { "clear": 62, "cloudy": 38 } },
      "scattered": { "states": { "clear": 26, "cloudy": 45, "rain": 29 }, "afternoon_rain_boost": 1.8 },
      "stormy":    { "states": { "cloudy": 24, "rain": 46, "storm": 30 }, "afternoon_rain_boost": 1.5 }
    },

    "afternoon_hours": { "from": 13, "to": 19 },

    "night_fog": { "chance": 0.08, "from": 0, "to": 7 },

    "intensity": {
      "clear":  { "min": 0, "max": 1 },
      "cloudy": { "min": 1, "max": 2 },
      "rain":   { "min": 1, "max": 3 },
      "storm":  { "min": 2, "max": 3 },
      "fog":    { "min": 1, "max": 2 }
    }
  }
]);
