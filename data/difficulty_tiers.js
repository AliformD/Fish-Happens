// ---------------------------------------------------------------------------
// difficulty_tiers.js
// How hard a fight is, by rarity. One place to retune the whole game.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
//
// The content itself is written in JSON, exactly as before.
// ---------------------------------------------------------------------------

defineContent("difficulty_tiers.js", {
  "common": {
    "hookset_window_ms": 900,
    "perfect_window_ms": 320,
    "stamina": 3,
    "tension_band_width": 0.45,
    "min_tension_floor": 0.10,
    "erratic": 1,
    "direction_change_ms": 2200,
    "stamina_recovery_rate": 0.5
  },
  "uncommon": {
    "hookset_window_ms": 690,
    "perfect_window_ms": 220,
    "stamina": 5,
    "tension_band_width": 0.34,
    "min_tension_floor": 0.20,
    "erratic": 2,
    "direction_change_ms": 1650,
    "stamina_recovery_rate": 0.85
  },
  "rare": {
    "hookset_window_ms": 480,
    "perfect_window_ms": 120,
    "stamina": 7,
    "tension_band_width": 0.24,
    "min_tension_floor": 0.30,
    "erratic": 3,
    "direction_change_ms": 1100,
    "stamina_recovery_rate": 1.2
  },
  "epic": {
    "hookset_window_ms": 370,
    "perfect_window_ms": 88,
    "stamina": 10,
    "tension_band_width": 0.18,
    "min_tension_floor": 0.39,
    "erratic": 4,
    "direction_change_ms": 825,
    "stamina_recovery_rate": 1.6
  },
  "legendary": {
    "hookset_window_ms": 260,
    "perfect_window_ms": 55,
    "stamina": 14,
    "tension_band_width": 0.12,
    "min_tension_floor": 0.48,
    "erratic": 5,
    "direction_change_ms": 550,
    "stamina_recovery_rate": 2.0
  },
  "mythic": {
    "hookset_window_ms": 190,
    "perfect_window_ms": 38,
    "stamina": 20,
    "tension_band_width": 0.08,
    "min_tension_floor": 0.55,
    "erratic": 6,
    "direction_change_ms": 400,
    "stamina_recovery_rate": 2.5
  }
});
