# Roadmap 4 — The Fishing Encounter

Catching a fish is the heart of the game, and before this roadmap it felt
bland: five fixed stages (cast, wait, hookset, fight, land), most fish skipping
the fight entirely, and stages popping up too fast to react to. This roadmap
rebuilds the whole encounter into eight stages that tie the gear, the fish's
own traits and the world into every step.

## The eight stages

| # | Stage | In one line |
|---|---|---|
| 1 | **Power** | The cast bar, with its depth zones drawn on it. The rod's rarity sets its speed and steadiness; rod length and line decide where the zones sit. |
| 2 | **Waiting** | Up to three fish swim by, chosen by venue, depth and season, weighted by the setup, mounted trophies and familiarity. Each gets its size, value and aggression the moment it appears. |
| 3 | **Will it bite?** | Each fish checks the time of day, weather, bait tags, line visibility, bait size and whether the rod can even feel it. A refusal leaves a hint that never names the fish. |
| 4 | **Fish Happens** | The signature bite sound, then a hook-set bar with a target at a random spot from 40% to 100%. Tackle rarity sizes the target. A miss can lose the fish; commons are caught right away 85% of the time. |
| 5 | **Rod pull** | Rhythm circles (3 to 7 by rarity). Misses risk the fish: 25%, then +28% each. |
| 6 | **Wear it out** | The tension meter on one button, plus a player-set drag. Heavy drag tires the fish fast but narrows the band; light drag is forgiving, but the fish runs. |
| 7 | **Reel it in** | Tap to hold a marker in range, and stop when the fish jumps or dives. |
| 8 | **Heads up!** | A 15% surprise at the start of stages 5–7: tap fast to beat a hidden target. Win +2–6% sell value; lose, and there's a 3–15% chance the fish escapes. |

A random 350–550ms pause sits between every stage.

## Decisions the designer made

| Question | Answer |
|---|---|
| Stage count | Eight, numbered in order. There was never a stage 6 missing; Heads up! is 8. |
| How bites work | A few fish (up to three) swim by; the first that likes the setup bites. |
| Heads up! | Win: +2–6% sell value. Lose: a 3–15% escape chance. Never at the very end of a catch. |
| Fish heavier than the line | Landable with a light drag, up to 2x the line's strength. Heavier still snaps. |
| Epic and mythic | After Rod pull, epic is caught 7% of the time (between rare's 14% and legendary's 0%). Mythic always keeps fighting. |
| Wear it out controls | One action button. The left/right pulling goes away. |
| Hook-set target size | From the rarity of the bait, lure and rig. |
| Trophies and familiarity | Make that fish show up up to about 15% more often. |

## The phases

| Phase | Stage(s) | Status |
|---|---|---|
| 54 | Groundwork + Stage 1 Power | built |
| 55 | Stages 2–3 Waiting and Will it bite? | |
| 56 | Stage 4 Fish Happens | |
| 57 | Stage 5 Rod pull | |
| 58 | Stage 6 Wear it out + drag | |
| 59 | Stage 7 Reel it in | |
| 60 | Stage 8 Heads up! | |
| 61 | Tuning and wrap-up | |

Every phase leaves the game fully playable: until a stage is rebuilt, the old
one it replaces keeps running in its place.

---

## Phase 54 — built

**Groundwork, and Stage 1: Power.**

- **The minigame screen is split into a shell and one file per stage.**
  `js/ui/view-minigame.js` (715 lines before) now only builds the overlay,
  listens for input, runs the frame loop and switches stages. Each stage is a
  small object with `begin`, `frame` and `press`, in its own file:
  `minigame-cast.js`, `minigame-wait.js`, `minigame-hookset.js` and
  `minigame-wear-out.js`. Everything a stage shares - the overlay's pieces,
  the cast in progress, the drawing helpers, `enterStage` and `finish` - lives
  on one `run` object, and `run.state` is emptied at every stage change so
  nothing leaks from one stage into the next. Apart from the changes below,
  every stage plays exactly as it did; later phases replace these files one
  at a time. Presses are now judged at the moment they arrive rather than
  whenever the next frame is drawn.
- **A random 350–550ms pause before every stage** (`rollStagePauseMs`,
  `js/game/fight.js`; `fight.stage_pause_min_ms`/`stage_pause_max_ms`),
  replacing the fixed 300ms `stage_pause_ms`. As before, the stage is visible
  during the pause but its clock has not started and presses are ignored.
- **Stage titles lost their "Stage N of 5"** and now name the stage: Power,
  Waiting, Set the hook, Wear it out, Bring it in.
- **The cast bar shows its depth zones.** `listCastDepthZones` works out which
  stretch of the bar lands in which depth from the same rule
  `depthFromCastPower` uses, so where a zone is drawn is exactly where a cast
  lands. A self-test checks that at 400 points along the bar for five
  different setups.
- **The rod's rarity sets the bar's speed and steadiness**
  (`getCastBarSettings`, `fight.cast_bar_by_rod_rarity`): one sweep takes
  0.9s on a common rod, rising to 1.55s on a mythic, and common, uncommon and
  rare rods wobble - 35%, 20% and 10% speed swings. The wobble
  (`computeCastBarPosition`) bends the bar's clock with two slow waves that
  never line up with the sweep, so it speeds up and slows down in a slightly
  different place every cast but never runs backwards. The rarity is the
  rolled rarity of the exact rod copy in hand (`equippedGearRarity`,
  `js/game/durability.js` - the hook set will use the same helper for bait,
  lure and rig).
- **The line changes the cast** (`computeCastReachBonus`). Each line material
  now carries a `cast_reach_bonus` in `line_material_table` - braid +0.05,
  copolymer +0.02, mono 0, fluorocarbon -0.02, wire -0.10 - and line
  heavier than 20lb loses 0.01 per extra 10lb, capped at 0.10. It adds to the
  rod length's own bonus from roadmap 3 phase 37.

**Verified** with 636/636 in `tools/self-test.mjs` - 16 new checks in "The
cast bar and the pause between stages", each confirmed load-bearing by
breaking the rule it guards and watching it fail, then restoring.
`check-content.mjs` clean (0 errors, 0 warnings). A real Playwright check from
`file://` at 360px and 1200px played ten full casts through the split screen
(every stage reached, every cast landed, no console errors, no horizontal
overflow), measured every pause at 375–584ms (the 350–550ms roll plus a frame
or two of measuring delay), and, with a shallow-and-mid rod plus the
Three-Way Rig at Cypress River Bend, showed the three zones at the expected
positions (Shallow 0–38.3%, Mid to 71.7%, Deep beyond - the medium-short rod
shifting them 5% right) with the common rod's bar taking about 0.9s per sweep
and a legendary copy of the same rod about 1.45s. Two forced fights, one with
the left/right pull and one without, ran through the moved fight and landing
code to a landed catch.
