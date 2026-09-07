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
// THIS PHASE ONLY SHIPS THE ENGINE AND TWO TEST SOUNDS. The actual fishing
// sound set - cast, splash, reel, hookset, catch, trophy - is Phase 13's
// content, added here with no change to sound-engine.js at all.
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
  }
]);
