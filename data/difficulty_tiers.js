// ---------------------------------------------------------------------------
// difficulty_tiers.js
// How hard a fight is, by rarity. One place to retune the whole game.
//
// A fish does not write its own fight settings. It declares a rarity and picks
// up this whole curve automatically, which keeps a typical fish entry down to
// four or five lines. If you want ONE fish to break the pattern, give it a
// "fight_override" block - see docs/adding-content.md.
//
// fight_style decides which stages a fish of this rarity runs:
//   "none"    - lands automatically once the hook is set
//   "tension" - short fight, tension meter only, no direction to fight against
//   "full"    - tension meter plus the directional pull
//
// skip_fight_under_rod_fraction skips the fight entirely for a fish smaller
// than this fraction of the rod's max_fish_lb. 0.30 means "a common fish under
// 30% of what the rod can hold just comes in". Use 0 to never skip.
//
// EDIT THE BLOCK BETWEEN THE TWO WRAPPER LINES.
// ---------------------------------------------------------------------------

defineContent("difficulty_tiers.js", {
  "common": {
    "hookset_window_ms": 900,
    "perfect_window_ms": 320,
    "stamina": 3,
    "tension_band_width": 0.45,
    "min_tension_floor": 0.1,
    "erratic": 1,
    "direction_change_ms": 2200,
    "stamina_recovery_rate": 0.5,
    "fight_style": "tension",
    "skip_fight_under_rod_fraction": 0.3
  },
  "uncommon": {
    "hookset_window_ms": 690,
    "perfect_window_ms": 220,
    "stamina": 5,
    "tension_band_width": 0.34,
    "min_tension_floor": 0.2,
    "erratic": 2,
    "direction_change_ms": 1650,
    "stamina_recovery_rate": 0.85,
    "fight_style": "tension",
    "skip_fight_under_rod_fraction": 0.0
  },
  "rare": {
    "hookset_window_ms": 480,
    "perfect_window_ms": 120,
    "stamina": 7,
    "tension_band_width": 0.24,
    "min_tension_floor": 0.3,
    "erratic": 3,
    "direction_change_ms": 1100,
    "stamina_recovery_rate": 1.2,
    "fight_style": "full",
    "skip_fight_under_rod_fraction": 0.0
  },
  "epic": {
    "hookset_window_ms": 370,
    "perfect_window_ms": 88,
    "stamina": 10,
    "tension_band_width": 0.18,
    "min_tension_floor": 0.39,
    "erratic": 4,
    "direction_change_ms": 825,
    "stamina_recovery_rate": 1.6,
    "fight_style": "full",
    "skip_fight_under_rod_fraction": 0.0
  },
  "legendary": {
    "hookset_window_ms": 260,
    "perfect_window_ms": 55,
    "stamina": 14,
    "tension_band_width": 0.12,
    "min_tension_floor": 0.48,
    "erratic": 5,
    "direction_change_ms": 550,
    "stamina_recovery_rate": 2.0,
    "fight_style": "full",
    "skip_fight_under_rod_fraction": 0.0
  },
  "mythic": {
    "hookset_window_ms": 190,
    "perfect_window_ms": 38,
    "stamina": 20,
    "tension_band_width": 0.08,
    "min_tension_floor": 0.55,
    "erratic": 6,
    "direction_change_ms": 400,
    "stamina_recovery_rate": 2.5,
    "fight_style": "full",
    "skip_fight_under_rod_fraction": 0.0
  }
});
