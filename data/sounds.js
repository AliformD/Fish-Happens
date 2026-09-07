// ---------------------------------------------------------------------------
// sounds.js
// Every sound the game can play, described by name rather than hardcoded
// into the code that plays it - see js/ui/sound-engine.js.
//
// Two kinds of entry:
//   "file"  - a real audio file, played through an <audio> element. Use this
//             for anything that should sound organic: a splash, a reel, a
//             catch. The "file" field is a path from index.html, the same
//             way a CSS or JS file is referenced.
//   "synth" - a tiny tone generated on the fly with the Web Audio API, no
//             file needed. Use this only for small interface feedback - a
//             tap, a tick - where a whole audio file would be overkill.
//
// The two only exist because of what actually works when this game is
// opened straight off a hard drive rather than through a server: a real
// <audio> element plays a real file just fine from a file:// page, but the
// Web Audio API's usual way of loading a file (fetch, then decode) is
// blocked there. Generating a tone with oscillator nodes never needs to
// fetch anything, so it is never blocked either. See the roadmap's
// "Decision B" for how this was worked out.
//
// PLACEHOLDERS, NOT FINAL AUDIO. Every "file" sound below except ui_confirm
// is synthesized rather than recorded - see tools/generate-placeholder-
// sounds.mjs, which is what wrote the .wav files under assets/sounds/. Real
// recordings are being sourced per the roadmap's Decision C (Freesound
// first, Kenney as a fallback). Swapping one in later means replacing the
// file at the same path and touching nothing else - that is the entire
// point of naming every sound here instead of in code.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// The defineContent(...) line at the top and the matching ); at the very
// bottom are how the game picks this file up. Leave those two alone and
// change anything you like in between.
// ---------------------------------------------------------------------------

defineContent("sounds.js", [
  {
    "id": "ui_confirm",
    "name": "Confirm",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/ui_confirm.wav",
    "base_volume": 0.7,
    "description": "A short two-note chime. Proves the engine can play a real audio file from this page - try it from the Settings screen."
  },
  {
    "id": "ui_tick",
    "name": "Tick",
    "category": "effects",
    "kind": "synth",
    "synth": { "wave": "square", "frequency": 660, "duration_ms": 45 },
    "base_volume": 0.5,
    "description": "A tiny synthesized tick, generated on the fly rather than loaded from a file."
  },

  // Phase 13 - one for every named moment in a cast. All placeholders (see
  // the file header) until real recordings are sourced.
  {
    "id": "cast_whoosh",
    "name": "Cast",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/cast_whoosh.wav",
    "base_volume": 0.55,
    "description": "The rod swinging, right as the cast bar locks in."
  },
  {
    "id": "bait_splash",
    "name": "Splash",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/bait_splash.wav",
    "base_volume": 0.6,
    "description": "The bait hitting the water, as the wait for a bite begins."
  },
  {
    "id": "reel_click",
    "name": "Reel click",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/reel_click.wav",
    "base_volume": 0.4,
    "description": "One click of the reel under load, repeated while holding to reel in a fight."
  },
  {
    "id": "hookset_snap",
    "name": "Hookset",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/hookset_snap.wav",
    "base_volume": 0.65,
    "description": "Setting the hook - a perfect or a normal set, both play this."
  },
  {
    "id": "hookset_miss",
    "name": "Missed hookset",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/hookset_miss.wav",
    "base_volume": 0.5,
    "description": "The window closed before the hook was set. A soft, dull, anticlimactic thud on purpose - it should not feel like a punishment."
  },
  {
    "id": "fight_strain",
    "name": "Line under strain",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/fight_strain.wav",
    "base_volume": 0.4,
    "description": "The moment the tension marker leaves the safe band during a fight."
  },
  {
    "id": "catch_lost",
    "name": "Lost the fish",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/catch_lost.wav",
    "base_volume": 0.55,
    "description": "The line snapped, the rod failed, or the fight was lost outright."
  },
  {
    "id": "catch_landed",
    "name": "Catch landed",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/catch_landed.wav",
    "base_volume": 0.65,
    "description": "The base sound every successful catch gets, whatever else plays alongside it."
  },
  {
    "id": "personal_best",
    "name": "Personal best",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/personal_best.wav",
    "base_volume": 0.7,
    "description": "Layered ON TOP of catch_landed, never instead of it, when a catch beats the biggest you have ever landed of that species."
  },
  {
    "id": "trophy",
    "name": "Trophy",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/trophy.wav",
    "base_volume": 0.75,
    "description": "Layered ON TOP of catch_landed, never instead of it, for a catch large enough to count as a trophy."
  },

  // Phase 16 - opening a tackle box. Three build-up sounds, then one reveal
  // chime per rarity plus a separate steadier one for the pity slot.
  {
    "id": "crate_shake",
    "name": "Crate shake",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_shake.wav",
    "base_volume": 0.55,
    "description": "The box rattling, the moment the reveal starts."
  },
  {
    "id": "crate_latch",
    "name": "Crate latch",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_latch.wav",
    "base_volume": 0.6,
    "description": "The latches letting go."
  },
  {
    "id": "crate_open",
    "name": "Crate open",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_open.wav",
    "base_volume": 0.65,
    "description": "The hinge, plus a rising tone as the lid comes open."
  },
  {
    "id": "crate_reveal_common",
    "name": "Reveal - common",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_common.wav",
    "base_volume": 0.5,
    "description": "A common item landing - the plainest of the six reveal chimes."
  },
  {
    "id": "crate_reveal_uncommon",
    "name": "Reveal - uncommon",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_uncommon.wav",
    "base_volume": 0.5,
    "description": "An uncommon item landing."
  },
  {
    "id": "crate_reveal_rare",
    "name": "Reveal - rare",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_rare.wav",
    "base_volume": 0.55,
    "description": "A rare item landing."
  },
  {
    "id": "crate_reveal_epic",
    "name": "Reveal - epic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_epic.wav",
    "base_volume": 0.6,
    "description": "An epic item landing."
  },
  {
    "id": "crate_reveal_legendary",
    "name": "Reveal - legendary",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_legendary.wav",
    "base_volume": 0.65,
    "description": "A legendary item landing."
  },
  {
    "id": "crate_reveal_mythic",
    "name": "Reveal - mythic",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_reveal_mythic.wav",
    "base_volume": 0.75,
    "description": "The biggest of the six reveal chimes, for the rarest tier in the game."
  },
  {
    "id": "crate_pity",
    "name": "Reveal - owed",
    "category": "effects",
    "kind": "file",
    "file": "assets/sounds/crate_pity.wav",
    "base_volume": 0.6,
    "description": "The pity slot landing. Deliberately calmer and steadier than the rarity chimes above - it was always coming, so it should not sound like luck."
  }
]);
