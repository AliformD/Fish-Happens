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
| 56 | Stage 4 Fish Happens | built |
| 57 | Stage 5 Rod pull | built |
| 58 | Stage 6 Wear it out + drag | built |
| 59 | Stage 7 Reel it in | built |
| 60 | Stage 8 Heads up! | built |
| 61 | Tuning and wrap-up | built |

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

---

## Phase 56 — built

**Stage 4: Fish Happens.**

- **The bite.** The moment a fish bites, the headline flashes **FISH
  HAPPENS!** in gold, the panel shakes and glows, and the signature sound
  plays. Three candidates were made - a reel scream, a bite bell and a line
  twang - generated by `tools/generate-placeholder-sounds.mjs`, which gained
  an `--only=` option so writing new sounds no longer rewrites every other
  file (every noise layer is random). The designer picked the **reel
  scream** and asked for it to be satisfying and distinct but never abrasive
  at full volume. So it was retuned before it became the one signature
  `fish_happens` sound: the harsh opening - a sawtooth sweep up to 2.6kHz
  over bright hiss - became a ratchet of short, rounded clicks that speed up
  (0.9-1.4kHz, the drag giving line), over muffled line hiss; the low thump
  stayed as the satisfying hit; and the bell became a soft rising two-note
  chime (C6 then G6, 8ms onsets). Measured with a small FFT script, the share
  of its energy in the 2-5kHz band ears are most sensitive to fell from 6.3%
  to 0.2%, and above 5kHz from 2.3% to nothing - in the opening quarter
  second alone, from about 16% to 1%. `base_volume` is 0.8, and its loudest
  moment sits level with the trophy sound. The other two candidates, and the
  temporary picker on the More screen, are gone.
- **The hook-set bar** (`buildHooksetBar`, `judgeHooksetBar` in
  `js/game/fight.js`, replacing `computeHooksetWindows`/`judgeHookset`). It
  fills once, 0 to 1, over the fish tier's new `hookset_bar_ms` (1200 for
  every rarity to start) plus the rod action's `hookset_window_mod` - now
  milliseconds added to the fill, so a sensitive rod still gives you longer.
  The target zone lands at a random spot from 40% to 100% of the bar; the
  perfect strip is its middle third. Stopping outside the target, or letting
  the bar run out, is a miss. The bar is rolled once in `beginCast`
  (`castSession.hooksetBar`).
- **The target's size comes from the tackle** (`computeHooksetGrace`): the
  rarer of the equipped bait and lure sets the base
  (`hookset.grace_by_rarity`, 10% of the bar for common up to 20% for
  mythic) and a rig adds its own (`rig_grace_by_rarity`, +1% to +6%), all by
  the rolled rarity of the exact copies equipped (`equippedGearRarity`).
- **What a hook set means** - new `js/game/encounter.js`, which will hold every
  roll between stages. A miss loses the fish at its tier's new
  `hookset_miss_escape` chance (common 20% up to mythic 75%), plus up to 20%
  more the nearer it is to its species' maximum size, never above 95%
  (`computeHooksetMissEscapeChance`). A fish that survives a miss is "Still on
  - barely!" and always has to be fought. A clean set on a common or uncommon
  fish, junk or a special item lands it right there 85% of the time (the
  tier's new `catch_after_hookset`; `hookset.non_fish_catch_after_hookset`) -
  never when the gear is about to fail, or the fish outweighs the line.
  Everything else goes on to the fight, which until Phase 57 is still the old
  one.
- **Getting away** is a new `escaped` outcome (`finishCastEscaped`): its own
  message, the lure/rig loss roll a lost fight always had, and nothing in the
  journal. It shares the Fish screen card with a lost fight, minus the
  Simplified Fights tip, which would not have helped.
- **Removed:** the "Drive it home" taps after an ordinary set
  (`MINIGAME_SETTING_STAGE`, `fight.set_the_hook_taps` and
  `set_the_hook_window_ms`), `fight.hookset_minimum_window_ms`, the tiers'
  `hookset_window_ms` and `perfect_window_ms`, and the old `missed` outcome.
  Simplified Fights still ends every catch at the hook set.

**Verified** with 667/667 in `tools/self-test.mjs` - the old "hookset window"
group replaced by "Fish Happens: setting the hook" (13 checks, several
statistical, stable across four back-to-back runs), each confirmed
load-bearing by breaking the rule it guards and watching it fail. Removing
the 95% cap slipped through at first - no real tier plus the size bonus ever
reaches it - so a check with an override past the cap was added, and now
catches it. `check-content.mjs` clean (0 errors, 0 warnings). A real
Playwright check from `file://` at 360px and 1200px, with the dice forced and
presses timed off the bar's own position: a perfect set played the bite
sound, the hook snap and the catch, and landed; a clean set that was not an
instant catch went into the fight; an early press with an escape forced
ended on "It spat the hook"; no press at all with a survival forced went into
the fight as "Still on - barely!"; picking B under Sound saved it and played
it. No console errors, no horizontal overflow.

---

## Phase 57 — built

**Stage 5: Rod pull.**

- **The rhythm** (new `js/game/rod-pull.js`). `buildRodPullPattern` gives a
  fish its beats - the tier's new `rod_pull_beats`, 3 for common up to 7 for
  legendary and mythic - with the gap before each one picked at random from
  `rod_pull.beat_gaps_ms` (320/480/640ms), so it is a real quick-quick-slow
  rhythm rather than a metronome.
- **On screen** (new `js/ui/minigame-rod-pull.js`). A row of circles flashes
  once, left to right, in the rhythm, each with a soft tick
  (`rod_pull_tick`). After a breath, a white ring closes in on each circle
  over `approach_ms` (700ms), landing exactly on its beat; the player presses
  as it lands (`rod_pull_hit`, a low thunk, for a good pull). Presses are
  judged at the moment they arrive.
- **Judging** (`judgeRodPullPress`, `findMissedRodPullBeats`). A press counts
  against the nearest beat still to play: within 120ms either side it is a
  hit; up to 250ms off it is a miss on that beat; further off it is ignored,
  so a stray tap between beats costs nothing. A ring that closes with no
  press is a miss.
- **Misses** (`computeRodPullMissEscapeChance`). The first miss in an
  encounter loses the fish 25% of the time, and each one after adds 28% -
  25%, 53%, 81%, then certain. The count lives on the cast session, so it
  carries across the whole encounter.
- **After the rhythm** (`computeCatchAfterRodPullChance`): caught right there
  95% of the time for common and uncommon fish, junk and special items, 14%
  for rare, 7% for epic, never for legendary or mythic (the tier's new
  `catch_after_rod_pull`; `rod_pull.non_fish_catch_after`) - and never when
  the gear is about to fail or the fish outweighs the line. Anything not
  caught goes on to the fight, which until Phase 58 is still the old one.
- **Doomed gear breaks here now.** A rod or line that was never going to hold
  gives way partway through the rhythm - the fish is felt first, the same
  lesson the old fight taught.
- **Flow.** Anything the hook set does not end goes to Rod pull; Simplified
  Fights still skips straight past it. The two new sounds were checked with
  the same frequency analysis as the bite sound: nothing above 2kHz.
- **Found and fixed on the way:** the Fish Happens flash left its gold
  headline on every later stage. The minigame shell now clears a stage's
  panel-wide effects when the next stage starts.

**Verified** with 677/677 in `tools/self-test.mjs` - 10 new checks in "Rod
pull", each confirmed load-bearing by breaking the rule it guards and
watching it fail. `check-content.mjs` clean (0 errors, 0 warnings). A real
Playwright check from `file://` at 360px and 1200px, with a bot pressing as
each ring landed (every press within 13ms of its beat, all scored as hits): a
clean rhythm with no catch roll went on to "Wear it out"; with the catch
roll forced it landed the fish; pressing nothing with an escape forced ended
on "It shook loose"; a doomed line played two good pulls, then snapped. No
console errors, no horizontal overflow.

---

## Phase 58 — built

**Stage 6: Wear it out, and the drag setting.**

- **One action button.** The old full fight's pull-left/pull-right is gone:
  hold the button (or Space) to pull, let go to ease off, and keep the
  tension marker in the green band until the fish is spent. The minigame
  shell learned to treat a stage as *held* rather than pressed
  (`holdsPrimary`), and the Controls panel now has one key, the main action.
  The tiers lost `erratic`, `direction_change_ms`, `fight_style` and
  `skip_fight_under_rod_fraction`; the two fish that overrode `erratic`
  (Moonlit Gar, Tarpon) now override `aggression` instead (0.85, 0.9).
  `planFightStages` now wears out every fish that gets this far - the hook
  set and Rod pull do the early catching the old "small for the rod" skip
  used to.
- **The drag setting.** A slider in the Fish screen's "Your setup" panel,
  Light to Heavy, shown in pounds out of the reel's own `drag_lb`, and kept
  on the reel copy itself (`instance.dragFraction`, via `getDragFraction` /
  `setDragFraction`; half by default, never below 10%). It warns when the drag
  is set heavier than the line. The cast carries it (`castSession.dragLb`).
  A mismatched reel's maximum drag takes the same penalty its retrieve speed
  always did (`computeMaxDragLb`). The old clamped `dragMultiplier`
  (`drag_reference_lb`, `drag_multiplier_min/max`) is retired.
- **What the drag does** (`computeDragEffects`), from the drag against *this
  fish's* weight: heavier drag tires it faster and loads the line faster, but
  narrows the green band; lighter drag widens the band, but the fish runs
  more often. A **run** lasts 0.8-1.6s: the fish takes line, gets 12% of its
  full stamina back per second, and hauls on the tension - hard against a
  heavy drag, gently against a light one. More aggressive fish run more.
  On screen a run glows the panel gold, plays the drag giving line
  (`fish_run`), and says "It's running! Ease off and let it take line."
- **Line stress and heavy fish.** Pulling too tight fills the danger bar
  faster when the drag is heavier than the line, and faster again when the
  fish outweighs it. A fish up to 2x the line's strength
  (`fight.heavy_fish_line_multiple`) is no longer an automatic snap -
  `findGearFailure` lets it through to be fought, and a careful hand on a
  light drag lands it. More than 2x still snaps. Simplified Fights, with no
  fight to win it in, keeps the strict rule (any fish heavier than the line).
- **A perfect hook set** now gives a 10% wider band on top of a tired fish,
  and the tired fish is gentler than before (85% of its stamina, was 70%).
- **The fish spent** plays a soft falling chime (`fish_exhausted`) and hands
  over to bringing it in, which is still the old landing until Phase 59.

**Measured with bot players** before the numbers were fixed: a player who
aims for the middle of the band and eases off during runs lands a 5lb
legendary 100% of the time on a 3lb drag (about 18s), but only about 70% on a
15lb drag (about 10s) - exactly the trade the drag is meant to be.

**Verified** with 688/688 in `tools/self-test.mjs`, stable across five
back-to-back runs. The old fight groups were rewritten rather than deleted:
the direction-pull checks became one-button ones, the reel drag multiplier
checks became "The drag setting and Wear it out" (18 checks), and the
skilled test player now eases off during runs. Every new check was confirmed
load-bearing by breaking what it guards; three breaks slipped through at
first (the band not actually narrowing in the fight, the line stress not
actually applied, and the Simplified Fights strict line - whose check threw
instead of failing), and each got a check that now catches it.
`check-content.mjs` clean (0 errors, 0 warnings). A real Playwright check
from `file://` at 360px and 1200px: the drag slider saved to the reel copy
and warned only when set heavier than the line; a whole catch was played on
the keyboard - hook set, Rod pull, then Wear it out held on Space to the
"spent" chime, the landing and the catch; a forced run showed the note, the
glow and the sound; Controls showed only the main action. No console errors,
no horizontal overflow. Both new sounds sit out of the harsh 2-5kHz band.

## Phase 59 — built

**Stage 7: Reel it in.** It replaces the old "Bring it in" landing.

- **The stage.** Once Wear it out has spent the fish (`advanceFight` now
  stops at a `"spent"` stage instead of landing it), the game plays the
  `fish_exhausted` chime, says "It's spent!", and moves on to Reel it in
  (`js/game/reel-in.js`, drawn by `js/ui/minigame-reel-in.js`).
  - Every tap of the action button pushes a marker along the Line bar.
  - The fish keeps pulling it back: `reel_in.drift_per_second` × (0.6 +
    0.6 × its aggression).
  - With the marker inside the green range, the Distance bar fills: fastest
    at the bright centre, 40% of that at the range's edge, and nothing
    outside it (`computeReelInFillRate`).
  - The time comes from the reel: `reel_in.base_seconds` (4s) divided by
    `computeRetrieveSpeed`. That's the reel's `retrieve_speed` × the mismatch
    penalty, which used to be worked out inside `createFightSession`.
  - `landProgress`, `landSeconds`, `fight.land_seconds` and
    `MINIGAME_LAND_STAGE` are gone.
- **Jumps and dives.**
  - Every 3–7s, sooner for an aggressive fish (up to half the gap cut off),
    the fish JUMPS or DIVES.
  - First comes a 450ms warning: an amber pulse and "It's going to JUMP -
    stop tapping!". Then it lasts 0.8–1.6s; aggressive fish use more of that
    range.
  - Taps during one push nothing. Each rolls the hook pulling free: 5% for
    the first tap in that jump or dive, +3% for each extra
    (`computeReelInHookOutChance`). A tap during the warning is still safe.
  - A jump costs 3–8% of the progress, and the fish doesn't pull the marker
    while it's in the air. A dive drags the marker back twice as hard.
  - A perfect hook set spaces them out 1.33x and multiplies the hook-out
    chance by 0.6.
  - An escape reads "It threw the hook on the jump!" or "It dove, and the
    hook pulled free." on the "It got away" card (`finishCastEscaped`).
- **Junk and special items** that get past Rod pull now skip Wear it out and
  go straight to Reel it in, with no jumps or dives. `planFightStages` now
  returns `style: "reel"` for them, and the plan's `runLand` flag became
  `wearOut`.
- **Sounds.** Three new ones, all kept out of the harsh 2–5kHz band:
  - `reel_tap`: a soft rounded tick on every tap. The old square-wave
    `reel_click` would have grated at several a second.
  - `fish_jump`: a muffled splash out and back.
  - `fish_dive`: a deep falling whoomp.

**Tuned with bot players.** The first numbers were far too hard. A careful
player tapping 5 times a second couldn't hold a fish of aggression 0.6 or
above: the fish pulled back too hard, and every dive dragged the marker back
to the start.

The fix:
- The pull-back scales more gently with aggression.
- A tap pushes a little further.
- Jumps and dives are rarer and shorter.
- A dive pulls 2x rather than 3x.
- A jump no longer pulls at all.

Now a careful player lands at least 97% of fish, even the fiercest of every
rarity. Typical times at 6 taps a second run from about 6s (common) to about
10s (mythic). A player who taps straight through jumps and dives loses most
fish.

**Verified.**
- **Self-tests:** 707/707 in `tools/self-test.mjs`, stable across five
  back-to-back runs.
- **Old checks replaced, not deleted:**
  - The retrieve_speed and reel-mismatch checks now measure Reel it in's
    fill time.
  - The fight's "can land" checks became "can wear out" (the fight ends at
    `"spent"`).
  - A new "Reel it in" group has 18 checks, including the bot players.
- **Mutation testing:** every new check was confirmed load-bearing by
  breaking what it guards (25 breaks). 24 were caught. The one that slipped
  through turned out to be dead code (clearing a run on "spent", which can't
  happen mid-run), so it was removed.
- **Content check:** `check-content.mjs` clean.
- **Browser check:** a real Playwright check from `file://` at 360px and
  1200px:
  - A fish went from the "spent" chime into Reel it in, and a careful
    keyboard player landed it through a forced dive (warning, then the dive,
    with its sound).
  - Tapping straight through a jump or dive lost the fish with the right
    message.
  - Junk went straight to Reel it in with no jumps or dives and was landed.
  - No console errors, no horizontal overflow.

## Phase 60 — built

**Stage 8: Heads up!**, a surprise bonus.

- **When.** Rod pull, Wear it out and Reel it in are now entered through
  `enterStageWithHeadsUp` (`js/ui/minigame-heads-up.js`).
  - That gives a Heads up! a `heads_up.trigger_chance` (15%) chance to
    interrupt as the stage starts (`shouldTriggerHeadsUp`).
  - It never triggers with Simplified Fights on.
  - Nothing after Reel it in goes through that helper, so it can never pop
    up once the fish is caught.
- **How it plays.** A "HEADS UP!" alert (the bite's flash and shake, with a
  new `heads_up` call) interrupts the stage. Then the player taps for 5, 10
  or 15 seconds.
  - A half-circle dial shows the live tap rate, with no numbers. The rate is
    the taps in the last 2s, counted over at least 1s so two quick first
    taps can't spike it (`computeHeadsUpRate`).
  - The hidden target is marked green on the dial, and the needle turns
    green while it's inside the target.
  - While the rate is in the target, a bar fills. It needs 45% of the time
    (`required_share`), with a time bar running down underneath.
- **Targets** (taps a minute, `target_apm_by_rarity`):

  | Rarity | Target |
  |---|---|
  | common | 80–120 |
  | uncommon | 100–150 |
  | rare | 130–180 |
  | epic | 160–210 |
  | legendary | 190–240 |
  | mythic | 210–250 |

  Every earlier Heads up! in the same encounter raises both ends by 55
  (`castSession.headsUpCount`).
- **Win:** "Nailed it! It'll sell for N% more." The fish's sell value goes up
  by a random 2–6% (`awardHeadsUpWin`). The bonus is kept on the cast
  session, stacks with a second win, and is multiplied into the stored
  catch's `valueBonus` alongside the perfect-hook-set bonus when it's landed
  (`finishCastLanded`). A log line records it.
- **Loss:** a fresh random 3–15% chance the fish escapes
  (`rollHeadsUpLoseEscape`, "It slipped away."). Otherwise "Missed it... But
  it's still on!"
- **After either result,** the interrupted stage starts as if nothing
  happened.

**Verified.**
- **Self-tests:** 721/721 in `tools/self-test.mjs`, stable across repeated
  runs. The new "Heads up!" group has 13 checks, plus 1 for the landed
  bonus. They cover:
  - never with Simplified Fights, and about 15% otherwise
  - the per-rarity targets and the +55 repeats
  - the durations and the needed fill
  - the rate window and its 1s minimum
  - filling only in the target
  - a steady tapper at the target winning for every rarity, first time and
    on a third repeat, even in 5 seconds
  - tapping far too slow or as fast as possible losing
  - the win bonus range and stacking
  - the loss escape range and its real rate
- **Mutation testing:** 18 deliberate breaks, all caught.
- **Content check:** `check-content.mjs` clean.
- **Sound:** the new sound sits entirely under 2kHz.
- **Browser check:** a real Playwright check from `file://` at 360px and
  1200px, with the trigger forced:
  - A keyboard tapper at the target won, and the encounter carried on into
    Rod pull. The landed fish carried the bonus: ×1.219, exactly the perfect
    hook set's 1.15 × a 6% win.
  - A loss that kept the fish carried on.
  - A loss that didn't showed the "It slipped away." card.
  - No console errors, no horizontal overflow.

## Phase 61 — built

**Tuning and wrap-up.**

- **New `tools/simulate-encounter.mjs`.** It plays thousands of encounters
  from the bite onward.
  - It uses the game's real rules for Fish Happens, Rod pull, Wear it out,
    Reel it in and every Heads up!. Only the player is pretend.
  - There are three computer players:
    - **skilled:** quick and accurate, eases off runs, stops tapping the
      moment a jump or dive is announced
    - **average:** a little slower and less precise at everything
    - **sloppy:** late and wobbly, never eases off, keeps tapping into jumps
      and dives
  - Every catch is a 5lb fish on a sound setup (`--lb=` changes the weight),
    so gear failure never decides anything.
  - It prints caught / escaped / lost for every rarity, how often the hook
    set was perfect, Heads up! wins, average seconds of play, and which stage
    the escapes happened in.
- **The catch-rate table** (4,000 encounters per rarity per player):

  | Rarity | Skilled | Average | Sloppy |
  |---|---|---|---|
  | common | 97% | 86% | 68% |
  | uncommon | 95% | 79% | 58% |
  | rare | 91% | 64% | 35% |
  | epic | 90% | 57% | 26% |
  | legendary | 88% | 52% | 17% |
  | mythic | 86% | 48% | 15% |

  - A catch takes about 3s of play for a common and 20–40s for a mythic.
  - Most escapes happen at the hook set: an average player loses 9–37%
    there, rising with rarity.
  - Rod pull comes next: 3–17% for an average player, up to 34% for a
    sloppy one.
  - Heads up! and Reel it in cost about 1% each.
  - Wear it out almost never loses a fish in these runs: the bots read the
    tension meter exactly, just late.
  - No numbers were changed. These are the designer's to judge, and the
    simulator is there for when they do.
- **Retired fields removed:** the `fight_styles` vocabulary, from
  `game_config.json` and the checker's fallback list. Nothing had read it
  since phase 58. A fight-override test still checked the removed `erratic`
  field and passed without testing anything; it checks `aggression` now.
  `catch.junk_sells_at` is also unread, but it's older than this rework and
  set to 1 (no effect), so it was left alone and flagged.
- **Docs:**
  - Section 6 of `docs/design-spec.md` is rewritten for the eight stages,
    with a flow diagram, each stage's rules, escapes, Simplified Fights and
    the simulator.
  - Its difficulty-tier example (§4.5) now shows the real fields.
  - The spec section numbers quoted in code comments and self-test names
    follow the new numbering.
  - The README lists the new tool and describes the eight stages.

**Verified.**
- **Self-tests:** 721/721 in `tools/self-test.mjs`.
- **Content check:** `check-content.mjs` clean.
- **Browser check:** the game loaded from `file://` at 360px and 1200px with
  no content problems, no console errors or warnings, and no horizontal
  overflow, and a real cast went through to the wait.

