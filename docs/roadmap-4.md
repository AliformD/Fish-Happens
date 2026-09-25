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
| 55 | Stages 2–3 Waiting and Will it bite? | built |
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

---

## Phase 55 — built

**Stages 2 and 3: Waiting, and Will it bite?**

- **The water fills up first, and the fish decide for themselves.** New
  `js/game/bite.js`. `buildSpawnPool` holds everything that could be here -
  a fish only needs the venue, the depth the cast reached and the season
  (`SPAWN_REQUIREMENTS`); junk and special items keep every condition they
  name, as before - weighted exactly as the old catch pool was
  (`applyWeightModifiers` plus the perfect-setup bonus, whose context builder
  `buildPerfectSetupContext` is now shared with `previewPool`).
  `rollEncounterSpawn` then sends up to `bite.fish_per_cast` (3) of them past
  the bait, each at its own moment - `rollWaitMilliseconds`, now 2–25 seconds
  (`fight.wait_maximum_ms` was 15000), still divided by bite speed.
- **Every fish is given its size and aggression the moment it appears.**
  Size comes from `rollSize` with the same familiarity/trophy/venue size
  boosts as before. Aggression (`rollAggression`) starts from a new optional
  `aggression` in each difficulty tier (0.15 common up to 0.8 mythic), adds up
  to 0.2 for a fish near the top of its size range and ±0.1 of luck. Nothing
  reads it yet; Phases 58–59 will.
- **Will it bite?** `findBiteRefusal` checks, in order: time of day, weather,
  bait tags, line visibility (`BITE_REQUIREMENTS`), then whether the rod can
  feel it (this fish's own weight against the rod's `min_fish_lb` - reason
  `unfelt`), then whether the bait is a sensible size for it. The first fish
  with no reason to refuse bites; every other one leaves a hint
  (`buildRefusalHint`) that says what went wrong and roughly how big it was -
  "Something small nosed your worm and turned away" - and never its name.
  Junk and special items never refuse; they are snagged.
- **Bait and lure sizes.** Every bait and lure now carries a `size` word
  (tiny, small, medium, large, huge - new vocabulary `presentation_sizes`).
  `presentation_size_table` gives each the fish weights that happily take it
  (tiny up to 5lb, small 0.05–20, medium 0.5–80, large 3–600, huge 20 and
  up). Outside the range a bite gets less likely the further out a fish is -
  (limit ÷ weight)^2, so a quarter of the time at twice the top of the range.
  With a bait and a lure both on, the bigger one counts. The validator
  requires a row for every size word.
- **Trophies and familiarity make a species swim by more often**
  (`computeSpawnBoost`): up to +15% at the top familiarity rank
  (`familiarity.spawn_boost_at_max_rank`), or +3/6/10/15% for a mounted
  solid/big/huge/giant specimen and +15% for a world record
  (`mounted_trophy.spawn_boost_by_band`, `world_record_spawn_boost` - read
  through `computeMountedTrophyBonus`, which gained a `spawnBonusFraction`).
  Whichever is higher applies, never both.
- **What gets hooked comes out in the same proportions as before.** Every
  fish is drawn the same way and only the happy ones bite, so the catch
  shares match the old single roll - a self-test checks it over 6,000 casts
  against `previewPool`, with a rod that feels everything and a bait with no
  size. The new thing is the empty cast.
- **A real problem found and fixed while measuring:** the first version let
  species too small ever to register on a heavy rod swim up and be "too
  small to feel" every time, burning the cast's three chances - empty-cast
  rates hit 53–68% with sensible setups (Osaka Bay shallows on shrimp, Lake
  Erie on a heavy rod). The old catch pool's rule came back: a species whose
  `size_lb.max` is under the rod's `min_fish_lb` is not in the water for that
  rod at all. Individual fish of a species that can get big enough are still
  checked one by one.
- **The screens.** `minigame-wait.js` plays the wait out in time: a ripple
  and the hint line as each fish swims off, the tell 700ms before a real
  bite, and a new **Reel in** button to give up on a quiet cast (the bait is
  spent either way, as it always was). `beginCast` (`js/game/cast.js`) now
  rolls the passers and carries them, a `noBite` flag and the cast's
  `conditions` on the session; the hookset windows, fight plan and gear
  check only exist when something bit. New `finishCastNoBite` returns a
  `no_bite` outcome - nothing goes in the journal - and the Fish screen shows
  it as a **Nothing bit** card listing every hint the player saw.
- **Tools.** `performCast` hands back the fish that came by, and
  `simulate.mjs` now reports the empty-cast rate and why fish refused.

**Measured with `simulate.mjs`, old vs new (6,000 casts each):** the default
Sawmill Creek start, 0% empty casts; Cypress River Bend mid on a worm, 3.2%;
the Nile deep on large baitfish with an extra-heavy rod, 8.7%; Inlet Rock
Jetty mid on cut bait with a heavy rod, 12.4%; Osaka Bay shallows on shrimp,
23.2%; Lake Erie mid on minnows with a heavy rod, 23.2%. In every case "wrong
bait" is the leading reason. A deliberately wrong bait - chicken liver at a
freshwater river - comes up empty about 70% of the time, which is the
lesson.

**Verified** with 662/662 in `tools/self-test.mjs` - 26 new checks in
"Waiting, and Will it bite?", stable across five back-to-back runs (several
are statistical), and each confirmed load-bearing by breaking the rule it
guards and watching it fail, then restoring. Two older checks that read the
catch off `beginCast` were moved onto the session's own `conditions`, since
a cast can now legitimately end with nothing hooked. `check-content.mjs`
clean (0 errors, 0 warnings). A real Playwright check from `file://` at 360px
and 1200px: chicken liver at Cypress River Bend showed hints appearing live
with a ripple and ended on a Nothing bit card listing them; Reel in ended a
cast early with "You reeled in"; a worm at Sawmill Creek still bit and went
through the hook set to a catch. A squashed wait button beside Reel in was
found in the screenshots and fixed. No console errors, no horizontal
overflow.
