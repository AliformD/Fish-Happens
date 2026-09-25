# Roadmap 3 — Equipment, Data and the Wider World

Roadmap 2 (Phases 19–33) finished the catch engine, size bands, durability,
boats, tiers, the four mastery systems and the economy pass. Roadmap 3 is a
different kind of work: a **rebuild of the equipment layer** into a toolbox of
specialised real-world gear, plus a **data-format migration** so all of it can
be balanced from plain JSON.

The design document behind it runs to 54 numbered sections. Read against the
code, roughly a third of it already existed, about half fits the existing
framework additively, and a handful needs genuinely new subsystems.

## Already built before this roadmap began

Worth writing down, so none of it gets built twice:

- **§7 Fish value = species rarity + relative size.** Already the live model.
  Phase 22's size bands are fractions of each species' own `size_lb` span, so a
  4.7 lb fish of a 5 lb species already outranks a 5 lb fish of a 20 lb species.
- **§10 Hidden preferences and discovery.** `perfect_setup` (Phase 29) plus the
  Journal's one-fact-per-rank reveal ladder (Phase 30) is exactly the described
  loop. It needs widening, not building.
- **§12 Inventory as progression** — caps, upgrade chains, boats.
- **§37 Durability** — per-cast wear, probabilistic lure/tackle loss, already
  keyed to rarity.
- **§44 Tackle boxes** — pools, guaranteed slots, pity counters, per-box odds.
- **§8's "soft, not impossible" principle already has a working example**:
  `min_line_lb` deliberately does not filter a fish out — it bites and snaps
  you off instead.

## Decisions taken at the start

- **JSON + a generated bundle** (see Phase 34 below).
- **Six rarity tiers kept**, Epic included, rather than the document's five.
- **Equipment rewritten from scratch** rather than retrofitted.
- **Foundation first** — data format, then equipment, then content.

## The phases

**Group A — Data foundation.** 34: JSON, for real. 35: every tuning knob in
the open. 36: rarity moves to the copy, not the design — pulled forward from
Group C once the real rod/reel/line data showed neither has a rarity column
at all; see Phase 36 below for why.

**Group B — The equipment rewrite.** 37: rods (power, action, length,
sensitivity). 38: reels (families, baitcasting backlash, the electric-reel
gate). 39: lines (materials and the real strength ladders). 40: rigs — the
`tackle` slot becomes `rig`, holding pre-built terminal tackle. 41: baits and
lures.

**Group C — The fit model.** 42: setup fitness, not hard walls — wrong gear
becomes inefficient rather than impossible. (Rarity meaning durability and
nothing else is Phase 36 now, not a separate phase here.)

**Group D — The world.** *Revised during Phase 43 — see that phase's own
entry for why.* Originally: "more depth bands and the full tier ladder
(pond → deep sea), with the trophy walls decoupled from tier names first,
then the real venues and themed tackle boxes." In practice the user's own
real venue plan (11 locations, hundreds of named fish) turned out to fit
entirely inside the game's existing four location tiers (creek/river/lake/
ocean) and existing three depths (shallow/mid/deep) — no new tier, no new
depth band, no trophy-wall refactor was actually needed. Group D is now:
one real venue per phase, starting with 43 (Cypress Creek, Texas) and
continuing through the rest of the user's list.

**Group E — Fish and discovery.** 45: fish catalog waves, one venue at a time.
46: widen the discovery ladder to the richer preference space.

**Group F — Optional.** Fly fishing, trolling, secret endgame missions.

---

## Phase 34 — built

- **The content is now plain JSON.** All 17 `data/*.js` files became
  `data/*.json` with the `defineContent(...)` wrapper stripped — converted by
  running each old file and re-serialising what it produced, so the migration
  could not quietly reshape anything. Verified per file: every one round-trips
  to identical JSON.
- **The browser reads one generated file.** `tools/build-content.mjs` packs
  every `.json` into `data/content-bundle.js`, and `index.html`'s seventeen
  content `<script>` tags became one. This is not a preference — a browser
  refuses to read a `.json` file off your hard drive exactly as it refuses a
  module, so without the bundle "double-click index.html and play" would have
  stopped working, which is the game's oldest architectural rule.
  `--watch` rebuilds on save.
- **The tools read the JSON, not the bundle.** `tools/node-environment.mjs`
  now builds the content text from the `.json` files through the *same*
  `buildBundleText` the bundle itself is made with — one shared function, so
  the two can never drift. That means the tools always report on the source of
  truth, and a stale bundle can never make them describe content the files no
  longer say.
- **The one silent failure mode is guarded loudly.** Since the game only reads
  the bundle, content edited without rebuilding would pass every check and
  still not be what you play. `tools/check-content.mjs` now rebuilds in memory,
  byte-compares, and on a mismatch prints `THE GAME IS NOT PLAYING THIS
  CONTENT` with the command to fix it, and exits non-zero.
- **A real bug the migration surfaced.** `js/data/validator.js` looked content
  up by hardcoded filename in eight places (`rawFiles["game_config.js"]` and
  friends), so the vocabulary silently came back empty and 50 spurious errors
  appeared. Fixed across `js/` and `tools/`; the content check is clean again.
- **Two now-dead helpers removed** from `node-environment.mjs`
  (`describeSyntaxError`, `escapeForRegExp`) — the per-file JS syntax reporting
  they existed for is now JSON parse reporting inside `build-content.mjs`,
  which points at the offending line the same way.
- **Documentation kept up.** `docs/adding-content.md` gained the build-command
  workflow, lost the wrapper explanation, and picked up the one substantive
  fact that only lived in a deleted file header (locations must stay sorted by
  tier, because the travel screen and Journal read file order as the ladder).
  JSON has no comments, so the `_`-prefixed note field is documented instead —
  verified against the validator, which skips those on purpose.

**Verified** with 417/417 in `tools/self-test.mjs` (8 new checks: every content
file is `.json`, the manifest matches the folder exactly, every file parses,
the committed bundle is current, the bundle names every file, `index.html`
loads the bundle and no loose data scripts, `bundleIsUpToDate` correctly
refuses content that is not what is on disk, and a value read through the
loaded store matches the raw JSON on disk). Both new mechanisms confirmed
load-bearing: editing a `.json` without rebuilding makes the bundle check fail,
and a deliberate syntax error is reported by `check-content.mjs` with the exact
line number. `tools/simulate.mjs --days=30` runs unchanged.

In a real browser, **opened as `file:///…/index.html`, exactly like a
double-click**: all seventeen files registered under their `.json` names, and
every count matched the pre-migration game precisely — 54 fish, 12 junk, 36
gear, 6 locations, 10 tackle boxes, 21 upgrades, 22 sounds, 6 rarities. A real
cast through `performCast` landed a fish. No console errors. The full round
trip was demonstrated end to end: renaming a fish in `fish.json` changed
nothing in the game until `node tools/build-content.mjs` ran, and then the new
name appeared — the feature and its one caveat, both shown working.

**Known rough edge, pre-existing and left alone:** `tools/self-test.mjs`
crashes rather than reporting nicely when a content file is broken, because it
assumes valid content and indexes into empty lists. Confirmed identical at
HEAD before this phase, so it is not a regression. `check-content.mjs` is the
tool for broken content and handles it well.

---

## Phase 35 — built

The second and last foundation phase. It builds **the mechanism that turns a
category word into numbers**, so Phase 36 can write forty rods as
`"power": "medium_heavy"` rather than hand-typing weights on each — and then
retune all forty from one row of JSON afterwards, which is §54's actual ask.

- **Four category tables in `game_config.json`.** `rod_power_table` (7 rows,
  `max_fish_lb` / `min_fish_lb`), `rod_action_table` (5 rows,
  `hookset_window_mod`), `reel_family_table` (5 rows, `retrieve_speed` /
  `drag_lb` / `tension_forgiveness_mod`) and `line_material_table` (5 rows,
  `visibility` / `tension_forgiveness`), with four matching vocabulary lists.
  Every number is calibrated against what the game already ships: fish run
  0.4–260 lb, rods span `max_fish_lb` 5–300, `hookset_window_mod` −80 to +120,
  line `visibility` 1–5 where **1 is least visible**. Two identities are
  corrected to the design document on the way in: braid is now the *most*
  visible material (§21), and no reel family is simply the best one — baitcast
  is quick and punishing, conventional is slow with enormous drag, electric
  fights for you and has no speed at all.
- **One generic resolver, declared once.** `CATEGORY_TABLES`
  (`js/data/manifest.js`) is a four-line table sitting next to `CONTENT_FILES`
  and `SETUP_SLOTS`; `applyCategoryTables` (`js/data/validator.js`) walks it. A
  number written on the item itself always wins — the same "inherit from the
  tier, override per entry" rule `getFightSettings` already uses, and the
  override is **per field**, so a rod can state its own `max_fish_lb` and still
  take `min_fish_lb` from the table.
- **It runs BEFORE validation, not after.** That is the one real deviation
  from the plan, and it earns its keep: by the time the schema looks at a rod,
  the numbers are genuinely there, so `max_fish_lb` stays `required: true` and
  a rod written with nothing but a power word still satisfies it. Resolving
  afterwards would have meant relaxing the required fields and letting a rod
  with neither numbers nor a word through. It also means **no engine file
  changed at all** — `filter.js` and `fight.js` read `rod.max_fish_lb` exactly
  as they always have — and gear authored the old way keeps working untouched,
  which is what lets this land before Phase 36 rewrites the catalog.
- **`hook_table` / `hook_types` / `rig_families` deliberately deferred** to
  Phases 39–40, where rigs and lures actually gain hooks. The roadmap sketch
  listed them here; config for a field nothing reads cannot be tested, and
  would mean guessing at a shape twice.
- **Two new validator checks.** A word in the vocabulary with no row in its
  table is an error naming both (mirroring the existing "every rarity needs a
  `difficulty_tiers` block" check), and the four category fields are now
  schema-checked words, so a typo gets a *"Did you mean `medium_heavy`?"*. The
  four lists also went into `FALLBACK_VOCABULARY` — a direct lesson from Phase
  34, where a vocabulary that came back empty produced 50 spurious errors.
- **The audit behind §54: the game was already ~95% externally tunable.**
  Spawn chances, rarity effects and trophy bonuses are all JSON already, and
  nearly every literal left in code is a config lookup's own fallback, a
  constant of arithmetic, or a save-format version. Only **four** real knobs
  were still trapped, and all four moved: `catch.max_escalation_links` (the
  ceiling on world-record escalation — `roll.js` called it "a safety bound,
  not a gameplay one", which stopped being true once escalation could reach
  it), `world_defaults.start_clock_minutes`, `ui.event_log_length` and
  `ui.rare_catch_mention_below`.
- **`recordEvent` now takes the store first**, like every other function that
  needs content (`computeSellPrice`, `recordCatch`). Twenty call sites across
  nine files, plus `breakGearInstance` alongside it.

**Verified** with 432/432 in `tools/self-test.mjs` — 15 new checks across two
groups. Every one was confirmed load-bearing by reverting the mechanism and
watching exactly the right tests go red: commenting out the
`applyCategoryTables` call fails 6; removing only the "explicit value wins"
guard fails exactly 1; hardcoding `maxLinks` again fails 2; putting the clock
and log length back in code fails 2. `check-content.mjs` is clean, and both new
content errors were provoked and read back — a missing table row, and a
misspelt `power` with its suggestion.

`simulate.mjs --days=30` is unchanged, and that was checked properly rather
than eyeballed: the simulation is unseeded, so three runs of *identical* code
swing the giant band between 0.37% and 0.85% on their own. The stronger proof
is deterministic — **no shipped rod, reel or line carries a category word yet**,
so the resolver provably cannot be firing on real content.

In a **real browser opened from `file://`**, the whole round trip was shown end
to end: the starter rod, rewritten to nothing but `"power": "medium_heavy"` and
rebuilt, came back as 60 lb / 3 lb straight from the table, cast fine, and
restored cleanly. Both relocated gameplay knobs were driven from JSON too —
`start_clock_minutes` 480 → 300 moved the opening clock from 08:00 to 05:00,
and `max_escalation_links` → 0 made 400 forced top-band rolls produce no world
record at all, then both restored. All six screens are free of horizontal
overflow at 360px, and every one of the five UI paths touched by the
`recordEvent` change was exercised live — per-fish sell, release, sell-all,
selling gear out of a full tackle box, and a deliberately blown hookset. No
console errors anywhere.

---

## Phase 36 — built

Pulled forward from Group C, out of order, on real evidence rather than a
guess: the rod/reel/line/rig/bait-lure design (five spreadsheets, 265
hand-named entries) has **no rarity or price column anywhere**. "Muskie
Hunter" is always Muskie Hunter — the copy a box hands over decides whether
it is a common that wears out in a week or a mythic that lasts. Building the
Rods phase's catalog on the old model would have meant baking one fixed
rarity into every design, or writing six near-duplicate entries per rod. This
phase builds the mechanism first, on today's content, so Phase 37 lands the
catalog on solid ground instead of debugging new engine code and new content
in the same pass — the same order Phase 35 used for `CATEGORY_TABLES`.

- **One resolver, `effectiveGearRarity(contentEntry, instance)`**
  (`js/game/durability.js`) — an instance's own rolled rarity when it has
  one, otherwise the content entry's, exactly as every gear type has always
  worked. Every rarity-reading function in the file (`computeMaxDurability`,
  `startingConditionFor`, `getGearCondition`, `describeConditionFraction`,
  `rollLureTackleLossOnFailure`) now goes through it. A gear file that still
  writes `"rarity"` on every entry — all of today's content — behaves
  byte-for-byte identically, because nothing is ever stamped onto an
  instance and the fallback always wins.
- **The rarity is stamped at the moment a copy is created.** `addGear`
  (`js/game/inventory.js`) gained one optional parameter and stamps
  `instance.rarity` when handed one — no save-version bump, exactly as
  optional as `instance.condition` already was.
- **`findGearOfRarity` (`js/game/crates.js`) treats a rarity-less entry as a
  candidate at every rank**, not just one — that is what lets a box's
  existing `rollRarity` → `pickGearOfRarity` pipeline keep working
  completely unmodified; a rarity-less entry never runs out of a rank to be
  found at, so the ladder never has to step down past it. `rarityGiven` was
  already exactly the right value to stamp onto a new instance for both
  models, so `pickGearOfRarity` itself needed no changes at all.
- **One real bug the change surfaced**: `rollSpecialGrants` built its
  candidate list by walking the ladder and concatenating — a rarity-less
  item would have been pushed once per rank and picked far more often than
  intended. Fixed with a de-duplication pass, plus a rarity rolled uniformly
  across the same range the candidates came from (there is no single target
  rank the way a box's own roll has one).
- **`rarity` is now optional on every gear schema**, not just rods
  (`SHARED_GEAR_FIELDS`, `js/data/schemas.js`) — one shared field, so the
  mechanism is available to reels and lines the moment their own phases need
  it, not rebuilt per gear type.
- **Starter and emergency gear still needs its own rarity.** There is no box
  roll behind `starter_setup`, `emergency_gear` or `starter_gear` — a new
  validator check (`js/data/validator.js`) warns if any of them ever names a
  rarity-less entry, since durability's existing "unrecognised rarity reads
  as indestructible" fallback would otherwise apply silently.
- **Display reads the resolved rarity, not the content entry's.**
  `view-reveal.js`'s pull card already had the right value sitting in
  `rarityGiven`; `view-gear.js`'s `makeGearCard` now resolves the *owned
  instance's* rarity (it already receives the exact instance id, which is
  what already lets two identical rods show different condition bars), and
  `makeWearableCompartment`'s sort does the same per instance.

**Verified** with 448/448 in `tools/self-test.mjs` — 16 new checks, every one
confirmed load-bearing by reverting its mechanism and watching exactly the
right tests go red: `effectiveGearRarity` ignoring the instance fails 8;
`addGear` never stamping fails 2; `findGearOfRarity` back to exact-match-only
fails 3; `rollSpecialGrants`'s de-dupe removed fails 1. `check-content.mjs`
is clean. `simulate.mjs --days=30` was checked properly rather than
eyeballed — the simulation is unseeded, so three runs of identical code swing
the giant band between 0.50% and 1.08% on their own; the deterministic proof
is that **no shipped rod, reel, line, bait, lure or tackle item is missing
its own rarity**, so the new resolver provably cannot be firing on real
content yet.

In a **real browser opened from `file://`**: one real rod
(`carbon_finesse_rod`) had its `rarity` field stripped and the bundle
rebuilt. Pulled repeatedly from a rods-pool tackle box, the *same* content
entry came back with different rolled rarities across pulls — common, epic,
legendary, mythic — each stowed instance's starting condition matching
exactly its own rolled rarity's row in `max_by_rarity`. Two owned copies of
that rod, deliberately given `"common"` and `"mythic"`, showed up on the real
Gear screen as two visibly different rarity tags and two different condition
bars, with no horizontal overflow at 360px and no console errors. The content
was then restored byte-for-byte and reconfirmed clean.

---

## Phase 37 — built

The rod catalog: five spreadsheets' worth of real design became **55
hand-named rods**, replacing the 7 placeholder rods that had carried the game
since Phase 1. None of them carries a rarity — the whole point of Phase 36.

- **A new axis, and a dead field's real job.** `length` joins `power` and
  `action` as a third category word (`rod_lengths`/`rod_length_table`,
  bucketed from the sheet's 21 literal lengths into five rungs). It fills in
  `cast_reach_bonus`, which `depthFromCastPower` (`js/game/fight.js`) now
  adds to the player's own cast-bar result before it picks a depth band — a
  long rod turns a mediocre cast into one that still reaches deep water, a
  short one makes even a good cast fall short. `cast_power` — required on
  every rod since Phase 1, read by nothing — is gone; `length` is the
  mechanic its name always promised.
- **Two new power rungs, `big_game` and `monster`**, named for the sheet's
  own description of that group ("your dramatic endgame rods"). Verified
  against the real fish roster, not just the table's own numbers: today's
  `extra_heavy` already dominates both completely — same reach, and more,
  since its floor sits below theirs and its ceiling already covers the
  biggest fish in the game. Pulling a `big_game` or `monster` rod today is a
  worse rod, never a better one, on purpose — they exist for fish this
  roadmap has not added yet.
- **`type` is stored, not enforced** — a rod's reel family (`spinning`,
  `baitcast`, `conventional`, `electric`), shown on the Gear screen with no
  table behind it. A mismatched reel works exactly as well as a matched one
  until setup fitness (a later phase) makes that a real, soft penalty.
- **Value is a formula, not 55 typed-in guesses.** The sheet has no price
  column, so value is a pure function of power tier, roughly doubling per
  rung. `gearSellPrice` only ever reads `value`, never rarity, so this is
  exactly as stable as it has always been.
- **`depth_reach` stays hand-authored**, same as before `length` existed —
  *which* water a rod is built for (a surf rod reaches shore and mid, an
  offshore rod reaches deep only) is a different question from *how far* a
  given cast lands within that, which is `length`'s new job. Derived per rod
  from its power tier, with `type` overriding it where the tier alone would
  be wrong (an electric reel rod is always deep, whatever its power).
- **Five references repointed.** `starter_setup.rod` (Creek Finesse, the
  sheet's own beginner rod), `starter_gear`'s spare and `largemouth_bass`'s
  `perfect_setup.rod` (Finesse Bass), `tarpon`'s `perfect_setup.rod`
  (Offshore Stand-Up), and `emergency_gear.rod` (a rewritten loaner, kept
  outside the 55 as always). The two gear that get an instance with no box
  roll behind them — the starter rod and its spare — keep an explicit
  `rarity`, per Phase 36's rule; a new validator warning would have caught
  it if they did not.
- **The card finally shows the words, not just the numbers.** `power`,
  `action`, `length`, `type` (and `family`/`material` on reels and lines)
  now get their own rows on the Gear screen — a `type` field with no table
  behind it had nothing else to stand in for it at all.

**Verified** with 460/460 in `tools/self-test.mjs` — 12 new checks. The
length mechanism confirmed load-bearing by reverting it (2 tests fail); the
power-tier dominance claim confirmed load-bearing by breaking it directly
against the real fish roster (1 test fails), not just against the table's
own numbers, so a future fish that breaks the claim cannot pass silently.
`check-content.mjs` clean on the full rewritten catalog. `tools/coverage.mjs`
unchanged — a new game still reaches 9 of 72 catchables, because
`sawmill_creek` itself only ever offers shallow water, and the new starter
rod (`ultralight`, shallow only) loses nothing there. `simulate.mjs --days=30`
moved, as expected this time — real content changed, not just engine
plumbing — and landed in the same sane band Phase 31/33 checked for (~175
money/day, worst-case multiplier unchanged at ×10.78, since durability and
selling math were untouched).

In a **real browser opened from `file://`**: two owned copies of the same
rarity-less rod (Muskie Hunter), deliberately given `"common"` and
`"mythic"`, showed up on the real Gear screen with different rarity tags,
different condition bars, and the same Power/Action/Length/Type rows,
proving Phase 36's mechanism and this phase's catalog working together on
real content for the first time. Thirty tackle-box pulls from a rods-only
box turned up 35 distinct rod names across the full rarity spread — a
genuine lottery across all 55, exactly as intended since none of them
carries its own rarity. The cast-reach mechanic was shown moving the same
50%-power cast to a different depth band depending on which rod's `length`
was equipped. No horizontal overflow at 360px, no console errors.

## Phase 38 — built

The reel catalog: the Reels sheet became **55 hand-named reels**, replacing
the 6 placeholders (5 real + the loaner) that had carried the game since
Phase 1. Unlike rods, the mechanism barely had to change — Phase 35 had
already built `reel_family_table` with exactly the three fields the sheet's
own gameplay-effect column called for. This phase was mostly about giving
two of those three fields a real job.

- **Two dead fields' real jobs.** `retrieve_speed` — on every reel since
  Phase 35, read by nothing — now scales `landSeconds`
  (`createFightSession`, `js/game/fight.js`): a fast reel brings a beaten
  fish in noticeably sooner, a slow troller noticeably later. `drag_lb` —
  previously shown on the Gear screen and nothing else — now sets a single
  `dragMultiplier` per fight (the reel's own drag compared against
  `drag_reference_lb`, clamped to `[drag_multiplier_min, drag_multiplier_max]`),
  applied to **both** `tension_rise_per_second` and
  `stamina_drain_per_second` (`advanceFight`). A high-drag reel is a
  quicker, more aggressive fight either way: the fish tires faster, but
  tension also climbs faster, so it is easier to overshoot into a snap.
  This stays entirely inside the fight's existing tension/danger loop —
  `fight.js`'s own "two independent axes" rule holds: gear still only
  decides *whether* the rod or line breaks; drag only ever changes the
  *pace* of a fight that was always winnable.
- **These two are written per item, not per family** — unlike a rod's
  `power`/`action`/`length`, the sheet gives 55 distinct gear ratios and
  drag ratings, not five. `family` is still the one field that stays
  table-driven, exactly as Phase 35 built it, so this phase needed no
  schema or manifest changes at all — only new rows and vocabulary words.
- **Two new families.** `conventional_trolling` (6 real rows in the sheet,
  slower gear ratios with a bit more forgiveness for sustained pressure)
  and `fly` (all 6 ship as flavor only — the sheet gives no real
  `retrieve_speed`/`drag_lb` for that family, so rather than guess at data
  that doesn't exist, every fly reel leans on `fly`'s own
  `reel_family_table` row, the same fallback any reel gets when it writes
  nothing of its own).
- **Value is a formula, not 55 typed-in guesses** — rate per pound of drag,
  varying by family (an electric reel costs far more per pound of drag than
  a spincast does). Verified against a full preview build: spincast 12–36,
  spinning 20–180, baitcast 48–168, conventional 75–175, trolling 108–300,
  fly a flat rate by weight class (40/80/150), electric 700–1600.
- **Two references repointed.** `starter_setup.reel` → Creek Button 50 (the
  sheet's own tiniest beginner reel, spincast, with an explicit
  `rarity: "common"` since no box roll sits behind it), and
  `emergency_gear.reel` → a rewritten loaner, kept outside the 55 as always.
- **The Gear screen gained a "Retrieve speed" row**, next to the "Drag" row
  that has shown `drag_lb` since Phase 1 — both reel numbers a player can
  compare are now visible, and both now mean something real.

**Verified** with 478/478 in `tools/self-test.mjs` — 18 new checks. Both
revived mechanisms confirmed load-bearing by reverting them one piece at a
time: breaking `dragMultiplier`'s computation fails the 3 checks that test
it directly; breaking its use in the tension-rise line fails exactly the
one test built to catch that; breaking its use in the stamina-drain line
fails exactly that one; breaking `retrieve_speed`'s effect on `landSeconds`
fails the 3 checks that test the computation. `check-content.mjs` clean on
the full rewritten catalog (135 gear across 56 rods, 56 reels, 9 lines, 6
baits, 4 lures, 4 tackle). `tools/coverage.mjs` unchanged. `simulate.mjs
--days=30` on the starter setup (now the Creek Button 50) landed in the
same sane band as before — 100% landed, ~170 money/day, worst-case
multiplier unchanged at ×10.78 — expected, since these are all small
commons that barely fight regardless of reel.

In a **real browser opened from `file://`**: the Gear screen showed
"Family / Retrieve speed / Drag" rows rendering correctly for real reels
from every family, including the two new ones — "Conventional Trolling"
and "Fly" read cleanly through `readableId`. A fast reel (Fast Caster 150,
1.62x) landed a beaten fish in 1.85s against a slow troller's (Big Water
70, 0.76x) 3.95s — exactly the inverse ratio the formula promises.
`dragMultiplier` resolved correctly from real catalog numbers: Monster
Electric 2000's 80lb drag clamped to the ×1.4 ceiling, Feather 500's 5lb
clamped to the ×0.85 floor. The risk side showed up cleanly under careless
play — holding on for dear life snapped the line faster on the high-drag
reel than the low-drag one (1.22s vs 1.28s, averaged over repeated trials)
— while under careful, skilled play the two reels' fights came out close
in length rather than the high-drag one strictly winning a race to land,
because the same faster tension climb that tires the fish out quicker also
overshoots harder under any fixed-rate control loop. That is the honest
shape of "more pressure, more risk," not a bug: the per-tick rates are
exactly what the numbers say, and the emergent whole-fight timing is noisier
than either number alone, precisely because both axes are pulling at once.
No horizontal overflow at 360px on Gear or Shop, no console errors.

## Phase 39 — built

The line catalog: the Line sheet became **40 hand-named lines**, replacing
the 9 placeholders that had carried the game since Phase 1. Unlike rods and
reels, nothing was dead to revive — `strength_lb`, `visibility` and
`tension_forgiveness` have all been mechanically live since Phase 1 or
Phase 35, and `material` has resolved through `line_material_table` since
Phase 35 too. This was the smallest phase in the equipment rewrite: pure
content, no schema, manifest or engine changes at all.

- **`strength_lb` is the real, per-item number the sheet promised** — 40
  distinct pound ratings across four materials (10 each of monofilament,
  copolymer, fluorocarbon, braid), replacing the old catalog's 2 mono / 1
  fluoro / 2 braid spread. `wire` keeps its vocabulary word and its
  `line_material_table` row with no catalog entries behind it yet, the same
  headroom pattern as rods' `big_game`/`monster` tiers.
- **`visibility` and `tension_forgiveness` mostly still come from the
  table** — the sheet's own per-item Visibility/Stretch columns are flat
  within fluorocarbon and braid, and only mildly graded within monofilament
  and copolymer, so only 7 of the 40 lines write an explicit
  `tension_forgiveness` of their own (the lightest and heaviest few rungs of
  those two materials); everything else inherits the family default.
- **A real bug, caught by the content checker mid-phase, not hypothetically.**
  `check-content.mjs` flagged that swordfish's requirement — a line at least
  80lb strong *and* visibility 3 or lower — was unbuildable: every braid
  line was inheriting the family table's flat visibility of 5. The old
  placeholder catalog had quietly solved this with a hand-tuned "coated
  stealth" braid; the real catalog needed the same fix for real, from the
  sheet's own data. All 10 real braid lines now write their own lower
  visibility (2 for the three lightest, 3 for the rest) instead of
  inheriting the family default — proof that "shares" is a simplification,
  not a law, even for a field that is normally table-driven. See
  `docs/adding-content.md`'s expanded note on this.
- **Value is a formula, not 40 typed-in guesses** — rate per pound of
  strength, `k * strength_lb^1.35`, with `k` scaled by material to match
  real relative cost (fluorocarbon and braid pricier per pound than mono or
  copolymer). Verified ranges: monofilament 6–320, copolymer 19–436,
  fluorocarbon 36–800, braid 45–2005.
- **Four references repointed.** `starter_setup.line` → Finesse Mono (8lb,
  matching the sheet's own beginner tier and the "Creek Finesse" starter
  rod's naming). The `starter_gear` spare → Bass Mono (12lb). Both keep an
  explicit `rarity: "common"`, per Phase 36's rule, since neither has a box
  roll behind it. `emergency_gear.line` needed no change — `loaner_line`'s
  id carried over unchanged. `tarpon`'s `perfect_setup.line` (previously
  the retired `hollow_core_130`) → Extreme Braid, the sheet's own heaviest
  real braid at 100lb.

**Verified** with 484/484 in `tools/self-test.mjs` — 6 new checks, including
one that directly encodes the swordfish bug: it asserts a braid line at
80lb+ with visibility 3 or lower actually exists in the catalog, confirmed
load-bearing by reverting the two heaviest braid lines' overrides (the
check fails exactly as expected). `check-content.mjs` clean on the full
rewritten catalog (167 gear across 56 rods, 56 reels, 41 lines, 6 baits, 4
lures, 4 tackle) — and was the tool that caught the real bug in the first
place. `tools/coverage.mjs` unchanged. `simulate.mjs --days=30` landed in
the same sane band as before (100% landed, ~150 money/day, worst-case
multiplier unchanged at ×10.78) — expected, since the starter setup is
still small commons that don't stress line strength at all.

In a **real browser opened from `file://`**: the Gear screen showed
"Material / Strength / Visibility / Forgiveness" rows rendering correctly
for real lines across all four materials, with both table-inherited values
(Finesse Mono's visibility and forgiveness, neither written on the item
itself, resolved to the monofilament family's 4 and 1.25) and per-item
overrides (Extreme Braid's visibility read 3, not the family's flat 5)
showing up correctly side by side on the same screen. The new starter line
(Finesse Mono) resolved cleanly through a fresh game state. No horizontal
overflow at 360px on Gear or Shop, no console errors.

## Phase 40 — built

Rigs: the sixth setup slot, called `tackle` since Phase 1, is now `rig`
everywhere — `equippedSetup.rig`, `data/rigs.json`, the `rig` schema,
`store.lists.rigs`, `GEAR_STORE_FOR_SLOT`, `GEAR_POOL_NAMES`, every place
the engine reads `gear.rig`. *Not* Group B's last equipment phase, it turns
out — see the correction at the end of this section. "Tackle **boxes**" —
the unrelated loot-crate mechanic in `crates.js`/`data/tackleboxes.json` —
was never touched; the two words just happened to share a name since Phase
1.

- **A systematic rename, not a new mechanism.** Every field a rig can carry
  (`tags`, `depth_bonus`, `depth_lock`, `line_strength_bonus_lb`,
  `family_weight_mods`, `type_weight_mods`) already existed on the old
  `tackle` schema — this phase renamed the slot everywhere it appeared
  (schema, manifest, state, the engine's `gear.tackle` reads, the
  durability loss mechanic and its config key, every UI label) without
  touching how any of those fields actually work.
- **The Terminal Slot sheet gave no numbers at all** — unlike rods, reels
  and lines, just a name, a "Best For" species list, and a one-line
  "Typical Effect." The 44-item catalog (replacing the 4 placeholders that
  had carried the game since Phase 1) was built by a consistent rule
  applied to that text, not a formula on a numeric column: `family_weight_mods`
  where "Best For" names a real fish family, `depth_bonus`/`depth_lock`
  from bottom/suspended/deep keywords in "Typical Effect",
  `line_strength_bonus_lb` on the four steel-leader-family rigs, `tags`
  only where a rig's own nature matches a real `bait_tags` word (a Spinner
  Rig carries `spinner`, most bare-hook presentations carry nothing), and a
  three-tier value scale (Basic/Standard/Specialty) from the same keywords.
  No rig needs its own `rarity` — unlike every prior phase's starter item,
  nothing hands a rig out with no box roll behind it.
- **The real risk this phase was the rename, not the numbers.** Unlike
  Phase 39's swordfish bug, nothing in the new catalog's own data turned
  out to be silently wrong — the sheet's qualitative text doesn't have the
  kind of table-vs-real-data mismatch a numeric column can. What could
  still break quietly was the rename itself: a stray `.tackle` left on one
  code path, unnoticed until a player equipped a rig and a failed cast
  didn't lose it. So this phase's self-tests deliberately lean on real
  catalog content (a real steel-leader rig, the real "Sinker Satchel"
  tackle box) rather than only synthetic fixtures, the same way Phase
  37-39's catalog-integrity groups did.
- **No content references needed repointing.** `starter_setup.tackle` was
  `null` and stays `null` as `rig: null`; `emergency_gear` never had a
  tackle field at all; no fish's `perfect_setup` named one. The simplest
  reference situation of any equipment phase so far.

**Verified** with 489/489 in `tools/self-test.mjs` — 5 new checks in "The
rig catalog" group, all built against real catalog content rather than
synthetic gear: the catalog spans more than a handful (45, including the
loaner), `GEAR_STORE_FOR_SLOT.rig` resolves to `"rigs"` with no leftover
`.tackle` key, a real steel-leader-family rig's `line_strength_bonus_lb` is
picked up by `computeEffectiveLineStrength`, a real rig from the catalog
can actually be lost through `rollLureRigLossOnFailure`, and the real
"Sinker Satchel" tackle box's `"pool": "rigs"` guarantee only ever pulls
real rigs. Both the plumbing (`GEAR_STORE_FOR_SLOT.rig`) and the mechanism
(`LOSABLE_SLOTS`) were confirmed load-bearing by breaking them one at a
time — each break failed exactly the checks built to catch it. A full-repo
grep for `tackle` afterward turned up nothing outside the tackle-box
mechanic, which was never in scope. `check-content.mjs` clean on the full
rewritten catalog (208 gear across 56 rods, 56 reels, 41 lines, 6 baits, 4
lures, 45 rigs). `tools/coverage.mjs` unchanged. `simulate.mjs --days=30`
landed in the same sane band as before, expected since the starter setup
carries no rig by default; a `--rig=` run and the renamed loss-reporting
(`lossOpportunities.rig`/`lossEvents.rig`) both worked cleanly.

In a **real browser opened from `file://`**: the "On the rod" panel showed
a "RIG" dropdown (not "TACKLE") offering real catalog rigs, and the
Backpack's chip row and compartment showed "RIGS" as a real plural, not the
old single-letter-different "Tackle" label. Equipping the real Steel
Predator Rig showed its stat card correctly — "Adds line strength 14 lb",
"Attracts pike 1.7x", "Attracts gar 1.7x." Separately, equipping the Steel
Leader Rig and reading `computeEffectiveLineStrength` measured 18 with it
on against 8 without — exactly its own 10lb bonus. A forced line-snap
actually took a real equipped Plain Hook rig, with the outcome message
correctly naming it by its real name rather than a generic "tackle." No
horizontal overflow at 360px on Gear or Shop with four different real rigs
equipped in turn, no console errors.

*Correction, written during Phase 41*: Group B was not actually fully built
at this point. The line above called Phase 40 Group B's last equipment
phase; that was wrong — baits and lures still carried the six placeholder
items (six baits, four lures) Phase 1 shipped with, unchanged through every
other equipment phase since. Phase 41 is Group B's real last piece; see
below.

## Phase 41 — built

Baits and lures: the `BaitLure` sheet became **20 hand-named baits and 50
hand-named lures**, replacing the six placeholder baits and four placeholder
lures that had carried the game, untouched, since Phase 1. Group B's real
last equipment phase (see the correction above on Phase 40). Unlike every
prior equipment phase, no schema field turned out to be dead - `tags`,
`bite_speed_mod` (on bait), `consumable`/`uses`, `depth_bonus`/`depth_lock`
and both weight-modifier maps were all already mechanically live. What this
phase found instead was one real schema gap and three real, pre-existing
bugs the new catalog made impossible to miss.

- **The schema gap: `bite_speed_mod` on lures.** `js/game/fight.js`'s
  `rollWaitMilliseconds` has always read a lure's `bite_speed_mod` as a
  fallback when the bait has none - but the `lure` schema never defined the
  field, so the validator flagged any lure that tried to set one as an
  unrecognised field, silently ignored rather than applied. The sheet's own
  "Typical Effect" column gave a real per-lure signal (flash/vibration/
  erratic reads faster, subtle/slow-fall reads slower), so this phase adds
  the field to the schema for real and uses it across all 50 lures - the
  same "give the field its promised job" pattern as `cast_reach_bonus`/
  `retrieve_speed`/`drag_lb` before it. Proven load-bearing by reverting the
  schema rule and confirming the one self-test check built to catch exactly
  this fails, and no other.
- **Bug 1: bait pulled from a box or grant silently vanished.**
  `openTackleBox` and `cast.js`'s special-grant loop both called `addGear`
  unconditionally on every pull, which always pushed a durability-tracked
  row into `inventory.gear` - but bait has never lived there, only in
  `inventory.bait` as `{contentId, usesRemaining}` stacks. So every real
  tackle box drawing from the `"baits"` pool (Bait Bucket, from Phase 1
  onward) has been quietly handing the player gear they could never see,
  equip or sell. Predates this phase, but shipping a real 20-bait catalog on
  top of a box that structurally could not deliver it needed the same "fix
  what you find" treatment Phase 39 gave the swordfish bug. Fixed with one
  shared dispatcher, `stowGrantedGear` (`js/game/inventory.js`), which
  routes a bait id to the existing restock-or-create bait logic
  (`stowGrantedBait`, mirroring `buyBait`) and everything else to `addGear`
  exactly as before; both call sites now go through it. Proven load-bearing
  by reverting the dispatcher to plain `addGear` and confirming exactly the
  three self-test checks built around it fail, nothing else.
- **Bug 2: a real content bug, caught by `check-content.mjs`, not
  hypothetically.** Rebuilding the catalog dropped four tags
  (`dough`/`corn`/`bread`/`glow`) that no real bait or lure still supplied.
  Checking each affected fish's full `bait_tags` list by hand (the same
  discipline Phase 39 used) found most still had another working tag - but
  `common_carp` and `golden_koi` had `["dough", "corn", "bread"]` as their
  *entire* list, meaning both would have shipped completely uncatchable. The
  first fix considered - adding those tags to `chicken_liver_bait` - was
  rejected on sight: it is the single rarest, priciest bait in the whole
  20-item catalog, and gating a `common`-rarity, early-accessible fish
  behind it would have been a real progression mismatch (this game's fish
  are meant to be gated by location/weather/weight, never by rare gear).
  Landed on `nightcrawler_bait` instead - `common` rarity, and its own
  sheet-sourced "Best For" text already names carp directly. `glow` was left
  alone: every fish still naming it keeps at least one other real tag, so
  nothing is actually broken by its absence, the same "not every warning
  needs a fix" call Phase 39 made.
- **Bug 3: the Gear screen's rarity tag and "Loss risk" row were broken for
  every rarity-less lure or rig, found in the real-browser verification
  pass below, not by inspection.** `js/ui/view-gear.js`'s `makeGearCard`
  only ever resolved a card's *rolled* instance (`effectiveGearRarity`) for
  the three durability-tracked stores (`WEARABLE_STORES` - rods, reels,
  lines), because the same `isWearable` check gated both "does this need a
  condition bar" (correctly rods/reels/lines-only) and "does this need its
  rolled rarity resolved" (wrongly the same three, when rigs have rolled a
  rarity per copy since Phase 40 and lures now do too). The result: every
  rarity-less lure or rig showed a blank rarity tag and no "Loss risk" row
  at all, regardless of what actually rolled onto the copy in hand - a bug
  that predates this phase, but one Phase 40's small rig catalog barely
  exposed and this phase's ~49 rarity-less lures made impossible to miss.
  Fixed by resolving the instance for rarity display off `sellableInstanceId`
  alone, independent of `isWearable`, while `wearableInstance` (the
  condition-bar gate) stays exactly as narrow as before. Confirmed in a real
  browser both before and after: a rarity-rolled Topwater Popper and a
  rarity-rolled Plain Hook rig each went from a blank tag and no loss-risk
  line to "Epic"/"Rare" and a correct percentage, with no change to any
  rod/reel/line condition bar.
- **Bait stays rarity-explicit; lures go rarity-less, like every other gear
  catalog since Phase 36.** A lure is an ordinary tracked instance in
  `inventory.gear`, already fully wired through `effectiveGearRarity`
  exactly like a rod or rig, and the sheet has no rarity column - the same
  "no rarity data, so no rarity in the design" reasoning Phase 36 used
  originally. Bait is different in kind: a bait stack has no per-copy
  identity to roll a rarity onto at all (`usesRemaining` merges into one
  pool the moment a second stack of the same bait arrives), which is the
  same reason bait was already exempt from durability and the lure/rig
  loss-chance mechanic. So all 20 real baits keep an explicit `rarity`,
  unlike every other gear file. The one lure named in `starter_gear`
  (Inline Spinner) is the sole exception among the 50 - it carries an
  explicit `rarity: "uncommon"`, matching the retired placeholder it
  replaces, per Phase 36's starter-gear rule.
- **Five references repointed**, all in `game_config.json` and `fish.json`:
  `starter_setup.bait` and `free_bait` → Worm (the sheet's own closest
  equivalent to the retired `garden_worm`), `starter_bait`'s spare → Crickets
  (a real, common, `insect`-tagged bait distinct from the starter bait's own
  `worm` tag, so a new game opens with two different tag families rather
  than two copies of one), `starter_gear`'s lure slot and every fish naming
  the retired `inline_spinner` → Inline Spinner, and `channel_catfish`'s
  `perfect_setup.bait` → Chicken/Liver Bait over `check-content.mjs`'s own
  naive spelling-distance suggestion (Shiner) - Shiner does not even share a
  tag with channel_catfish's own `bait_tags`, while Chicken/Liver Bait
  matches `stinkbait` directly and its sheet text ("Catfish and scavengers")
  is a literal, explicit match.

**Verified** with 506/506 in `tools/self-test.mjs` - 17 new checks across
"The bait catalog", "The lure catalog", and "A rolled bait routes to the
bait stack it belongs in" groups: every real bait keeps its own rarity,
every real reference resolves, a real bait's and a real lure's
`bite_speed_mod` measurably shortens the average wait over 300 samples, bait
still wins over a lure when both are equipped, a real depth-locked lure
(Topwater Popper) actually pins reachable depths to the surface, and a real
bait-only tackle box now delivers stackable bait with the gear array
untouched. The schema gap and the bait-routing bug were both confirmed
load-bearing by reverting them one at a time - each break failed exactly the
checks built to catch it, nothing else. `check-content.mjs` clean (0
errors; 3 warnings, all the `glow` tag, all non-fatal) on the full
rewritten catalog (268 gear across 56 rods, 56 reels, 41 lines, 20 baits, 50
lures, 45 rigs; 54 fish, 72 catchables total, both back to their full real
count now that every reference resolves). `tools/coverage.mjs` showed every
`bait_tags` word with at least one real bait or lure behind it except
`glow`, and a brand new player reaching 9 of 72 catchables - the same
reasonable-first-session band as before. `simulate.mjs --days=30` landed
clean, and for the first time named the real starter bait ("Worm") by name
in its setup summary rather than a placeholder.

In a **real browser opened from `file://`**: opening a real Bait Bucket
tackle box handed over two real bait stacks (Shiner and Minnow, on one run)
with the gear inventory count unchanged before and after, confirmed by
reading `gameState.inventory.bait`/`.gear` directly, not just trusting a
green test. Equipping a real Topwater Popper showed a "Depth lock: Shallow"
row on the Gear screen. Comparing a fast lure (Spoon, `bite_speed_mod`
1.25) against a slow one (Glide Bait, 0.8) over 200 real
`rollWaitMilliseconds` calls averaged 7.1s versus 10.3-11.1s across several
runs - visibly, measurably faster, not just directionally so. This same
pass is what surfaced Bug 3 above: a rolled-rarity Topwater Popper and Plain
Hook rig each showed a blank rarity tag and no "Loss risk" line before the
fix, and the correct tag and percentage after. No horizontal overflow at
360px on Gear, Shop, or the Shop's own Bait tab; no console errors at any
point in the pass.

Group B - the equipment rewrite - really is now fully built: rods, reels,
lines, rigs, baits and lures are all real, hand-built catalogs, and every
field every one of them carries is mechanically live.

## Phase 42 — built

Setup fitness: Group C's one phase, and the fulfillment of a promise three
separate breadcrumb comments have carried since phase 37 - a rod's `type`
word (spinning/baitcast/conventional/electric) and a reel's `family` word
(those four plus spincast/conventional_trolling/fly) are compared for real
now, and a mismatched pair runs a real fight, just a less efficient one.
Not a hard wall - the roadmap's own framing for this phase, and the
opposite of `findGearFailure`'s existing rod/line size gate, which this
phase does not touch at all.

- **The one open design call this phase needed, asked and answered
  directly:** rods only have 4 `type` words but reels have 7 `family`
  words, so a strict word-for-word match would leave every spincast (7 of
  56 real reels) and fly (6 of 56) reel permanently unable to fit any rod
  in the game. Real-world cousins count as a fit instead: a spincast reel
  fits a spinning rod, `conventional_trolling` fits `conventional`. `fly`
  stays in no row at all on purpose - there is no fly-style rod in the
  catalog yet, and Fly Fishing is already its own future, optional phase
  (Group F), so a fly reel reading as a soft mismatch everywhere today is
  the intended state, not a gap to paper over.
- **`rod_type_fit_table` (`game_config.json`) is a new kind of table for
  this game** - every other category table (`rod_power_table`,
  `reel_family_table`, and friends) fills numbers onto the *same* entry
  that names the word; this one relates a word on a rod to words on a
  *different*, separately-equipped reel, and only means anything once both
  are on the setup together at runtime. It sits outside `CATEGORY_TABLES`
  entirely - `computeSetupFitness` (`js/engine/conditions.js`) is a small,
  dedicated resolver instead, and `validateRodTypeFitTable`
  (`js/data/validator.js`) is its own completeness check, run alongside
  `applyCategoryTables` rather than inside it.
- **One shared number, not several.** `fight.mismatched_reel_penalty`
  (0.85) scales a mismatched reel's own `retrieve_speed` and `drag_lb`
  down together - the two numbers that already control a fight's *pace*
  (`js/game/fight.js`'s `createFightSession`, unchanged since phase 38),
  left deliberately apart from `hookset_window_mod`/`tension_forgiveness`,
  which control whether a fight is *executable* at all. Touching those
  would read as "harder," not "inefficient" - the wrong axis for what this
  phase promised. A fitting pair - including a rod or reel with no
  `type`/`family` at all, nothing to compare - is multiplied by exactly 1,
  so nothing about today's fights changes for a setup that already fits.
- **`fits_reel_families` is the same escape hatch every other category
  field in this game already has** - written on a rod, it replaces the
  table's own row entirely for that one item. None of the 56 real rods
  need it today; it exists for whatever genuine crossover design shows up
  later.
- **Two now-stale breadcrumb comments got corrected**, not just replaced -
  `game_config.json`'s `_comment_rod_types` and `_comment_gear_categories`,
  and the matching paragraph in `docs/adding-content.md`, all said `type`
  had no table and nothing enforced it. All three now point at
  `rod_type_fit_table`/`computeSetupFitness` instead.

**Verified** with 520/520 in `tools/self-test.mjs` - 14 new checks in "Setup
fitness: rod type vs reel family": every cousin equivalence the design call
above settled on (spincast-on-spinning, conventional_trolling-on-
conventional), a fly reel confirmed mismatched against every real rod type
in one loop, both "nothing to compare" cases (rod with no `type`, reel with
no `family`) read as a fit, and `fits_reel_families` overriding the table.
The numeric proof that the penalty is real - a mismatched pair's
`landSeconds` measurably longer and `dragMultiplier` measurably lower than
a fitting one, by exactly the configured factor - is built from synthetic,
controlled gear rather than two arbitrary real reels, deliberately: checked
this phase, the obvious real pairing (Bass All-Rounder rod against Power
3000 vs. Finesse Caster 70 reels) has a big enough gap in the reels' own
baseline `drag_lb` that the unpenalized difference alone swamps and even
inverts the direction of the penalty's own effect, which would have made a
genuinely misleading test. Confirmed load-bearing by reverting the
penalty's application in `fight.js` and watching exactly that one check
fail, nothing else. `validateRodTypeFitTable` confirmed load-bearing the same way against
real `check-content.mjs` output: a missing row and a typo'd family name
each produced exactly the intended error, with a correct "Did you mean"
suggestion on the typo. `check-content.mjs` clean (0 errors; the same 3
pre-existing, non-fatal `glow`-tag warnings from phase 41, untouched).
`tools/coverage.mjs` unchanged (9 of 72 catchables on the starter setup - a
fight-pace mechanic touches nothing about what bites). `simulate.mjs
--days=30` landed 100% of casts with 0 lost to gear and the same x10.78
worst-case multiplier as before - both the starter setup (`creek_finesse_rod`
spinning + `creek_button_50_reel` spincast) and the emergency/loaner setup
(`loaner_rod` spinning + `loaner_reel` spincast) are cousin-fits, so this
was a real regression check, not a formality.

In a **real browser opened from `file://`**: the starter setup's Gear
screen showed "Reel fit: Matched" with no hint line. Equipping a real
mismatched pair (Bass All-Rounder, a baitcast rod, with Feather 500, a
spinning reel) showed "Reel fit: Mismatched (Spinning reel on a Baitcast
rod)" plus "This reel is working less efficiently on this rod - retrieve
speed and drag both run at 85% in a fight"; swapping to Finesse Caster 70
(a real baitcast reel) flipped it straight back to "Matched" with the hint
gone. The effect was real, not just displayed: the same Bass All-Rounder
rod's land stage measured 3.53 real seconds with the mismatched reel
against 2.11 seconds with the matched one - a fight that visibly drags on
longer, never one that refuses to happen. No horizontal overflow at 360px
on the Gear screen with the "Reel fit" row and its hint both showing, no
console errors.

## Phase 43 — built

Cypress Creek, Texas: Group D's real first step, and a genuine change in
direction from what this document originally planned for it (see the
correction on Group D's own line above). The roadmap's own draft framed
Phase 43 as infrastructure - new depth bands, a longer tier ladder, a
trophy-wall refactor. The user instead handed over a real, concrete venue
plan this phase - 11 locations, roughly 400 named fish - whose own tier
scheme (Creeks/Rivers/Lakes/Ocean, ocean split into Shore/Off Shore/Deep)
turned out to map exactly onto the game's existing four tiers and three
depths. None of the planned infrastructure work was actually needed. This
phase builds only the first location from that list, at the user's own
choice to ship one venue per phase rather than several at once.

- **9 of the 15 Cypress Creek fish already existed.** Checked every one
  against the real 54-fish catalog before writing anything new - Bluegill,
  Redear Sunfish, Smallmouth Bass, Channel Catfish, Black Crappie,
  Largemouth Bass, Freshwater Drum, Warmouth and Bowfin were all already
  shared, global content used by `lake_pier`/`river_bend`. Reused rather
  than duplicated - each just gained `"cypress_creek_texas"` in its own
  `requires.locations` - matching this game's standing "reuse before
  inventing" rule for bait tags, families and gear categories alike.
- **A real conflict, surfaced rather than silently resolved.** The user's
  own Cypress Creek notes gave several of those 9 fish a different rarity
  than they already have live (Largemouth Bass/Freshwater Drum/Warmouth as
  "Rare," all three actually `common`; Bowfin as "Rare," actually
  `uncommon`; Smallmouth Bass as "Common," actually `uncommon`; Channel
  Catfish as "Uncommon," actually `common`). `rarity` isn't a per-venue
  field - it's one shared number that also sets how these fish fight and
  sell everywhere they already appear, and Largemouth Bass in particular
  is one of only a handful of fish reachable on the starter setup, tuned
  since early in this project. Kept every one of the 9 at its real,
  already-balanced global rarity; a genuine per-venue rarity system, or a
  deliberate global rebalance, is a bigger decision left for later, not
  something to fold into a content phase unannounced.
- **6 real new fish** (White Crappie, Longear Sunfish, Spotted Bass, Rio
  Grande Cichlid, Alligator Gar, Paddlefish), built the same way every
  content phase before it built numbers with no spreadsheet behind them -
  real weight/record data gathered this session, mapped onto this
  codebase's own established rarity → `weight`/`base_value` bands (read
  directly off the real 54-fish table: uncommon sits at roughly
  weight 22-45 / value 14-75, legendary at weight 0.6-0.9 / value
  750-1100), `bait_tags` reused from the closest sibling species already
  in the game rather than invented fresh.
- **Alligator Gar's `size_lb.max` is capped at 280, not its real ~300-327lb
  potential**, deliberately kept under `rod_power_table.extra_heavy`'s
  300lb ceiling. Going higher would have made it the first fish in the
  game ever to need the `big_game`/`monster` rod tiers that have sat as
  pure headroom since Phase 37 - a real, separate design moment, not
  something to trigger as a side effect of one venue's content. A new
  regression check protects both the existing Phase 37 ceiling test and
  this specific fish's number from drifting apart later.
- **One new family word**: `cichlid`, for Rio Grande Cichlid - genuinely
  distinct from every existing fish family, so it earns its own word
  rather than being folded into `panfish`. No gear reacts to it yet,
  exactly the same starting position `drum` was already in.
- **Cypress Creek reaches all three depths and gates its deep water behind
  a small boat rental**, a real departure from the two existing creek-tier
  locations (`sawmill_creek`/`cattail_creek`, both shallow-only, no boat).
  Needed to make the real fish list work at all - six of the fifteen
  species (including both new legendaries) need `mid`/`deep` water, and
  tier has never implied a depth ceiling in this game (`river_bend`, tier
  "river," already reaches all three today). The boat fee, not the
  location's own `unlock_cost` (kept at 0, matching every real location
  shipped so far), is what gates the hard part - the same shallow/mid
  "walk up and fish" vs. "rent a boat for the good stuff" split
  `lake_pier` and the ocean locations already use.
- **Two new, universal junk items** (Chip Bag, Someone Else's Lure) - the
  other 6 of the user's 8 proposed trash items were already live, already
  universal junk (Plastic Bag, Boot, Used Line, Tire, and a Can), so
  nothing needed to change for them to already show up at Cypress Creek.

**Verified** with 527/527 in `tools/self-test.mjs` - 7 new checks in
"Cypress Creek, Texas": the location itself and all three depths, all 15
fish naming it in their own `requires.locations`, the 6 new fish's own
depth requirements checked directly against what the location actually
offers (the same class of bug Phase 39's swordfish regression caught),
the Alligator Gar size-vs-ceiling guard, the deep-water boat gate proven
both in isolation (`listFishableDepths`) and end to end (a real
`rentBoat` call against this real location), and the new `cichlid` family
loading cleanly. Both the fish-reachability check and the Alligator Gar
ceiling guard confirmed load-bearing by reverting them one at a time -
removing Cypress Creek from Bluegill's `requires.locations` and pushing
Alligator Gar's `size_lb.max` to 350 each failed exactly the checks built
to catch them, and the ceiling break also failed Phase 37's own
pre-existing "extra_heavy already covers every fish" test, confirming the
new guard is protecting a real, already-live invariant, not a redundant
one. `check-content.mjs` clean (0 errors; the same 3 pre-existing,
non-fatal `glow`-tag warnings, untouched) on the widened catalog (60
fish, 14 junk, 80 catchable total, 7 locations). `tools/coverage.mjs`
showed a brand new player's reach widen from 9 to 11 of the (now larger)
catchable total. `simulate.mjs` at Sawmill Creek (unchanged default
opening) landed in the same band as before, with the two new universal
junk items showing up correctly alongside the old ones; `simulate.mjs
--location=cypress_creek_texas` on the starter setup showed a clean,
sane rarity spread (Bluegill and the other commons dominating, Longear
Sunfish/Rio Grande Cichlid at real uncommon rates, no legendary without a
rod that reaches deep water and a rented boat).

In a **real browser opened from `file://`**: traveled to Cypress Creek,
then ran two passes through the actual "what bites here" preview rather
than a synthetic one. First pass, a Crappie Light rod (its real
`depth_reach`) with the starter worm bait, no boat: Bluegill, Largemouth
Bass, Warmouth, Redear Sunfish, Freshwater Drum, White Crappie, Rio Grande
Cichlid and Bowfin all showed up live, alongside the existing bait-fish
catchables and junk (old boot, plastic bag, rusty can, the two new items
among them). Second pass, after a real `rentBoat` call widened the
location's own reachable depths from `["shallow","mid"]` to
`["shallow","mid","deep"]`, switching to a Frog Heavy Caster rod and a
minnow-tagged lure brought in Spotted Bass and Paddlefish, the latter
appearing only once a minnow tag was actually on the equipped gear -
exactly the bait-gating the fish's own data says it should have. Both new
junk items (Chip Bag, Someone Else's Lure) confirmed present in the pool,
no console errors either pass, and a 360px viewport sweep of the Fish
screen showed no horizontal overflow.

Ten of the fifteen species were caught live this way; the other five
(Black Crappie, Channel Catfish, Smallmouth Bass, Longear Sunfish,
Alligator Gar) need a time-of-day, depth or bait combination neither pass
happened to hit - Channel Catfish and Alligator Gar both want dusk/night,
Black Crappie wants dawn/dusk, and the engine's own `chooseDepth` settles
on one best-reachable depth band per setup rather than showing every band
at once, the same way it already behaves at every other location. None of
that is a gap in the content: a direct `filterCatchables` check built
against each of the 15 fish's own listed depth/time/bait requirements
(bypassing the rod-constrained depth picker entirely) confirmed all
fifteen genuinely catchable under their own conditions before this browser
pass ever ran.

## Phase 44 — built

Nile River, Egypt: the second real venue, and the first of the two Tier 2
"river" locations from the user's own list. Unlike Cypress Creek, the user
gave no rarity words and no trash list for this venue - all 25 species were
researched and assigned from scratch this phase, using the same
abundance-based judgment the user explicitly delegated ("look through the
venues and come up with rarities as you go, based on what you find online").

- **25 real African fish, zero overlap with the existing catalog.** Every
  species researched individually (weight records, typical adult size,
  regional abundance/conservation status) via web search before any number
  was written down. Unlike Cypress Creek, nothing here was reused from the
  existing 60-fish catalog - this is a genuinely distinct regional roster.
- **Four rarity tiers this phase, not three.** Cypress Creek's 15-fish
  roster only needed common/uncommon/legendary; this 25-fish roster spans
  enough of the real abundance spectrum to use `rare` too (10 common / 7
  uncommon / 6 rare / 2 legendary) - an existing, already-live tier
  (`walleye`, `longnose_gar`, `muskellunge` already use it), not a new one.
- **Nile Perch stays `uncommon` despite being the biggest fish in the
  roster (230lb, IGFA record).** It's genuinely one of the most abundant
  large predators in the Nile system - dominant enough to be a notorious
  invasive elsewhere - so its rarity tracks its real regional abundance,
  not its size. Three fish (Nile Perch, African Catfish at 130lb/common,
  Bagrus Catfish at 77lb/uncommon) keep their true record weight even
  though it sits above their tier's usual size range - confirmed directly
  against this game's own documented rule
  (`docs/adding-content.md:105-107`: "`weight` is frequency. `size_lb` is
  pounds. They have nothing to do with each other") rather than trimmed to
  fit an unwritten pattern.
- **Eight new family words used, four of them brand new this phase**
  (`characin` for Tigerfish/African Pike, `mormyrid` for
  Elephantfish/Nile Mormyrid, `knifefish` for African Knifefish, `perch`
  for Nile Perch), alongside four reused ones (`catfish` grows from 5 to
  14 members, `cichlid` from 1 to 4, `carp` from 2 to 4, `primitive` from
  2 to 7).
- **No boat gate, a real departure from Cypress Creek.** 10 of the 25
  species need mid/deep water - a substantial share of the roster, not
  the small minority (2 of 15) Cypress Creek boat-gated - so gating that
  much of the venue behind a rental would suppress most of what makes it
  interesting. Matches the tier's only existing sibling, `river_bend`,
  which already offers all three depths for free; rarity, `bait_tags`,
  `time`, and `min_line_lb` (Vundu Catfish needs deep water *and*
  dusk/night *and* cutbait/stinkbait/minnow *and* 50lb line) already
  provide real access friction without an economic gate on top.
- **No new junk.** The user gave no trash list for this venue; all 9
  location-unrestricted junk items already apply here with zero edits.
- **A regression check generalized rather than duplicated.** Phase 43
  added a single named check protecting Alligator Gar's `size_lb.max`
  against `extra_heavy`'s 300lb ceiling. Nile Perch's 230lb is a second
  real fish independently landing close to that same ceiling - two real
  occurrences of the same shape, not a guess about the future - so this
  phase replaced the fish-specific check with a general one
  (`store.lists.fish.every(fish => fish.size_lb.max <= ...)`) and moved it
  into the catalog-wide `"The real content still loads clean"` group,
  where it belongs alongside the other whole-catalog invariants.

**Verified** with 532/532 in `tools/self-test.mjs` - 5 new checks in
"Nile River, Egypt": the location itself and all three depths, all 25 fish
naming it in their own `requires.locations`, every fish's own depth
requirement checked directly against what the location actually offers,
the no-boat-gate confirmed directly via `listFishableDepths`, and the four
brand-new family words loading cleanly. Plus the relocated, generalized
ceiling check in the tail group. Both the "all 25 fish" check and the
generalized ceiling check confirmed load-bearing by breaking them one at a
time - removing Nile River from African Barb's `requires.locations` failed
exactly that check and named `african_barb`; pushing Nile Perch's
`size_lb.max` to 350 failed both the new generalized check *and* Phase 37's
own pre-existing "extra_heavy already covers every fish" test, confirming
the new guard protects a real, already-live invariant. Restored via `cp` +
diff verification both times. `check-content.mjs` clean (0 errors; the same
3 pre-existing, non-fatal `glow`-tag warnings, untouched) on the widened
catalog (85 fish, 14 junk, 105 catchable total, 8 locations).
`tools/coverage.mjs` showed a new player's reach unchanged at 11 (expected
- Nile River fish aren't reachable from the unrelated starter setup at
Sawmill Creek). `simulate.mjs` at Sawmill Creek (unchanged default opening)
landed in the same ~190/day band as before; `simulate.mjs
--location=nile_river_egypt` on the starter setup showed a clean, sane
rarity spread - the ten commons dominating, the uncommons (Squeaker
Catfish, African Lungfish, African Knifefish, Senegal Bichir) at a real but
lower rate, and no rare or legendary without gear the starter setup simply
doesn't have. A direct `filterCatchables` check built against each of the
25 fish's own listed depth/time/bait/season requirements (bypassing the
rod-constrained depth picker entirely) confirmed all twenty-five genuinely
catchable under their own conditions.

In a **real browser opened from `file://`**: traveled to Nile River, Egypt,
then ran two passes through the actual "what bites here" preview. First
pass, a Crappie Light rod (shallow/mid) with the starter worm bait, day:
eleven species came up live, including one rare fish (Giant Nile Barb,
whose own season requirement happened to match the default game-opening
season). Second pass, a Big Catfish rod (mid/deep) with Cut Bait and Heavy
Braid, night: ten more species came up, including both legendaries'
sibling predators and Electric Catfish itself (whose own `time: ["night"]`
requirement this pass was built specifically to satisfy). Eighteen of the
twenty-five species were caught live across the two passes; the remaining
seven were absent for real, explicable reasons rather than a content gap -
Nile Tilapia and Redbelly Tilapia both want `dough`/`bread`/`corn`/`insect`
bait neither pass equipped; Elephantfish and African Knifefish both want
`worm`/`crustacean`/`shrimp`-family tags the cutbait-only night pass didn't
supply; Bichir and Senegal Bichir were rejected outright by the Big
Catfish rod's own `min_fish_lb` floor (8lb) since both fish top out under
that at 6lb and 4lb respectively - a correct, working equipment mismatch,
not a bug; and Vundu Catfish's `deep`-only requirement lost out to the
engine's own single-depth-per-cast picker settling on "mid" this pass,
exactly the same `chooseDepth` behavior documented during Cypress Creek's
own verification last phase. No console errors either pass, the Travel
screen correctly showed "Nile River, Egypt," and a 360px viewport sweep of
both the Fish and Travel screens showed no horizontal overflow.

## Phase 45 — built

Amazon River, Brazil: the third real venue, and the second of the two
Tier 2 "river" locations from the user's list. Same no-rarity-words,
no-trash-list starting point as Nile River - every rarity/family/weight
decision below is researched judgment, not a transcription.

- **A real design fork, put to the user rather than decided silently.**
  Two of the 25 species - Arapaima and Piraiba - both reach ~200kg/440lb
  in real life, past the 300lb ceiling every fish in the game had stayed
  under so far (Alligator Gar, Phase 43, was deliberately capped *below*
  its own true record specifically to stay under it). Investigating found
  `data/rods.json` already contains real, unused content at the
  `big_game` (300-600lb) and `monster` (600-1200lb) power tiers - 4 and 2
  rods respectively, all deep-water/offshore, sitting idle only because no
  fish had ever needed them. Asked the user whether to keep capping big
  fish under 300 or finally open these tiers with real numbers: they chose
  to open big_game/monster. Since both fish's true records fit inside
  `big_game`'s range without needing `monster` at all, and this project
  has never inflated a number past its real record to force a mechanic's
  use, this phase opens `big_game` specifically (Arapaima 400lb, Piraiba
  440lb) - `monster` stays genuine headroom for a future venue's true
  giant (Caspian Sea's Beluga Sturgeon, or an ocean venue's shark/tuna/
  marlin).
- **Opening big_game meant fixing three self-test checks, not writing
  one.** Two pre-existing checks (Phase 37, the rod-catalog group) asserted
  the exact opposite of what this phase makes true - one directly claimed
  `extra_heavy`'s 300lb ceiling already covered every fish in the game,
  which stopped being true the moment Piraiba shipped. Caught by direct
  verification before finalizing the plan, not discovered by a failing
  CI run. Both were rewritten to assert what's actually true now, and the
  Phase 44 tail-group ceiling check was widened from `extra_heavy` to
  `monster` (the real ceiling with actual rod content behind it), plus one
  new check proving Arapaima and Piraiba are precisely the only two fish
  that needed `big_game` - not one, not three.
- **Neither big fish's weight was inflated or trimmed** - both use their
  best-attested real record, landing them as the only two fish in the
  110-fish catalog whose `size_lb.max` exceeds 300. Their `bait_tags`
  deliberately mirror the two closest existing "giant deep predator"
  precedents (Goliath Grouper's tags for Arapaima, Blue Catfish's for
  Piraiba) rather than inventing a new pattern - both are catchable purely
  on bait that already exists for other giants, no new gear content
  needed. `min_line_lb` (90/95) are new highs but stay reachable on
  existing gear - Extreme Braid tops out at exactly 100lb, confirmed
  directly.
- **A near-total family reuse** - Characiformes and Gymnotiformes are both
  New-World-dominant orders, so the `characin`/`knifefish` families Nile
  River opened last phase fit an unusually large share of this roster
  naturally (7 and 3 more members respectively). Only two genuinely new
  family words this phase: `stingray` (Freshwater Stingray, genuinely
  distinct) and `leaffish` (Amazon Leaf Fish) - the latter a correction
  against the first design pass, which had grouped it under `characin`;
  Amazon Leaf Fish (Polycentridae) isn't actually a Characiform despite
  sharing the river with piranhas and tambaqui, so it got its own
  singleton rather than being quietly misclassified, the same taxonomic
  care applied to Electric Eel (Gymnotiformes, not a true eel) both this
  phase and last.
- **Two rarity corrections against an initial lean**, both because the
  sourced abundance text was more specific than the first pass used: Tiger
  Shovelnose Catfish moved from rare to uncommon ("moderately common
  target species" is an abundance signal, not an impressiveness one);
  Pictus Catfish moved from uncommon to common ("very common
  aquarium/wild species").
- **No boat gate**, matching both existing river-tier siblings - an even
  stronger case than Nile River's own: 11 of the 25 species need `deep`,
  including both legendaries, so gating deep water would suppress the
  entire point of the phase rather than a genuine minority of it.
- **No new junk** - no trash list given for this venue, and the 10
  universal junk items already apply everywhere with zero edits.

**Verified** with 538/538 in `tools/self-test.mjs` - 5 new checks in
"Amazon River, Brazil" (the location and its three depths, all 25 fish
naming it, every fish's own depth checked directly against what the
location offers, the no-boat-gate confirmed via `listFishableDepths`, and
the two new family words loading cleanly), plus a net +1 in the tail
group (the widened monster-ceiling check and the new big_game-milestone
check replacing the old extra_heavy one), plus two rod-catalog checks
rewritten in place. Every changed or added check confirmed load-bearing by
breaking it and watching it fail for exactly the right reason: reverting
the tail check to its old `extra_heavy` wording failed at 300 &lt; 440;
reverting the rod-catalog check to its old assertion failed the same way;
setting Piraiba's `size_lb.max` to 700 failed both the monster-ceiling
check and the "only two fish need big_game" check (Piraiba would then need
`monster`); setting it back to 280 failed the milestone check differently
(count drops to 1, Arapaima only); removing Amazon River from one fish's
`requires.locations` failed the "all 25 fish" check naming exactly that
fish. Every experiment restored via `cp` + diff verification.
`check-content.mjs` clean (0 errors, same 3 pre-existing `glow` warnings)
on the widened catalog (110 fish, 14 junk, 130 catchable total, 9
locations). `coverage.mjs` showed the new-player-reach number correctly
unchanged at 11 (Amazon River fish aren't reachable from the unrelated
Sawmill Creek starter setup). `simulate.mjs` at the unchanged default
opening landed in the same band as before; `simulate.mjs
--location=amazon_river_brazil` on the starter setup showed a clean,
common-dominated spread; a dedicated 50,000-cast run using a real
`big_game` rod (Offshore Stand-Up Heavy), Extreme Braid, Cut Bait, deep
water and night specifically exercised the new gear path end to end and
caught both legendaries live - Piraiba 42 times (1 in 1190), Arapaima 31
times (1 in 1613) - direct proof the `big_game` tier opening actually
works through the full engine, not just the content-checker's static
view. A direct `filterCatchables` check against each of the 25 fish's own
listed requirements confirmed all twenty-five genuinely catchable.

In a **real browser opened from `file://`**: traveled to Amazon River,
then ran two passes. First, a Crappie Light rod (shallow/mid) with the
starter worm bait, day: seven species came up live (Corydoras Catfish,
Pictus Catfish, Red-Bellied Piranha, Oscar, Walking Catfish, Banded
Knifefish, Freshwater Stingray), alongside junk and the existing
bait-fish catchables. Second, the same `big_game` setup used in the
50,000-cast simulation above (Offshore Stand-Up Heavy + Extreme Braid +
Cut Bait, deep, night): five more species came up live, including **both
legendaries** - Piraiba and Arapaima genuinely appeared in the real Fish
screen preview pool, not just in a batch simulation, the single most
important thing this phase's browser pass needed to prove. Tiger
Shovelnose Catfish, Redtail Catfish and Electric Eel came up alongside
them. Twelve of the twenty-five species were caught live across the two
passes; the rest were absent for the same explicable reasons documented
in both prior phases' verification (bait tag mismatches under the
equipped gear, and the engine's own single-depth-per-cast picker), not a
content gap - already proven individually reachable by the direct
`filterCatchables` check above. No console errors either pass, the Travel
screen correctly showed "Amazon River, Brazil," and a 360px viewport
sweep of both the Fish and Travel screens showed no horizontal overflow.

## Phase 46 — built

Caspian Sea: the fourth real venue, and the first of the three Tier 3
"lake" venues from the user's list (Caspian Sea, Lake Erie, Lake Malawi).
Same no-rarity-words, no-trash-list starting point as the two river
venues - every rarity/family/weight decision below is researched
judgment, not a transcription.

- **This phase was already forecast, not a fresh escalation.** Phase 45's
  own `_comment_endgame_tiers` explicitly named Caspian Sea's Beluga
  Sturgeon as the anticipated fish to finally need `monster` (600-1200lb),
  the one rod tier still sitting unused after `big_game` opened last
  phase. Its best-attested historical record (3,463lb, Volga estuary,
  1827, itself flagged as disputed above this figure) is nearly 3x
  `monster`'s own ceiling - the first legendary giant in the game whose
  number needed a genuine **design cap below a real record** rather than
  a clean transcription, applying the exact discipline Alligator Gar
  (Phase 43) set: capped at 1100lb, 100lb of headroom under the ceiling,
  flagged directly on the entry via a `_note_size` field, never inflated
  and never trimmed further than the ceiling itself required. Russian
  Sturgeon, by contrast, needed no cap at all - its real record (507lb)
  clears `extra_heavy`'s 300lb ceiling but fits cleanly inside `big_game`,
  joining Arapaima and Piraiba there.
- **Opening `monster` meant fixing the same two rod-catalog checks Phase
  45 had just fixed for `big_game`, plus extending the tail-group
  milestone pattern by one rung.** The rod-catalog check asserting
  `big_game`'s ceiling covered every fish stopped being true the moment
  Beluga Sturgeon shipped; rewritten to assert `monster`'s ceiling does
  instead. The tail-group "first fish requiring big_game" check grew from
  two names to three (Russian Sturgeon joins Arapaima/Piraiba); a new
  sibling check asserts Beluga Sturgeon is genuinely the first and only
  fish requiring `monster`. Both existing `monster`-power rods
  (`monster_electric_rod`, `big_game_chair_rod`) already had
  `depth_reach: ["deep"]` from when the rod catalog was first built -
  **no new gear content was needed this phase**, the same "tier opens
  with zero new gear" precedent Phase 45 set for `big_game`.
- **Three new family words, one a deliberate non-reuse.** `sturgeon`
  (1→7) and `carp` (4→5, Caspian Barbel joins the existing true-barb
  precedent Nile River set) both simply grew. `percid` is new for
  European Perch and Caspian Pike-perch/Zander - deliberately **not**
  filed under the existing `walleye` singleton despite Zander being the
  same genus as Walleye (*Sander lucioperca* vs. *Sander vitreus*), the
  closest taxonomic relationship of any family decision so far, because
  reusing a name that evokes one specific known species would read
  confusingly for a different one. `goby` is new for four true Gobiidae
  species, a genuinely distinct bottom-dwelling body plan from the
  existing `baitfish` bucket - matching how Nile River earned
  `mormyrid`/`knifefish` rather than folding small fish into something
  existing just because they're small. `cyprinid` is new for four
  slender "true minnow" Cyprinidae (Kutum, Roach, Bream, Shemaya) kept
  separate from the chunkier `carp`-family fish on genuine body-plan
  grounds. `baitfish` itself simply grew (3→9) - it was never a strict
  clade even before this phase, and the six additions fit its established
  ecological definition (small schooling filter/plankton feeders)
  cleanly.
- **`water_type: "brackish"` used by a real location for the first time.**
  The word already existed in the vocabulary but had only ever appeared
  in a fictional doc example before now - genuinely accurate for the real
  Caspian.
- **`boat_only_depths` gates both `mid` and `deep`, a new pattern,
  computed against the real roster rather than asserted.** Every prior
  boat-gated location gates exactly one depth. Caspian Sea's real 25-fish
  roster splits 15 shore-reachable (every goby, most baitfish/cyprinid,
  European Perch, Common Carp) to 10 boat-needed (every sturgeon but
  Sterlet, both shads, Pike-perch, Northern Pike, Caspian Barbel) - a
  genuine 60/40 split that reads as a proportionate escalation of
  `lake_pier`'s existing one-depth gate for a venue that is a genuine
  inland sea rather than a pier's casting range, not a suppression of the
  venue's point.
- **Two reused species, zero new ones invented for the reuse.**
  Common Carp and Northern Pike both already existed from earlier venues;
  each simply gained `caspian_sea` in its own `requires.locations` array,
  the same reuse pattern both river venues already used for their own
  overlapping species.
- **No new junk** - no trash list given for this venue, and the 10
  universal junk items already apply everywhere with zero edits.

**Verified** with 545/545 in `tools/self-test.mjs` - 6 new checks in
"Caspian Sea" (the location and its three depths, all 25 fish naming it
including both reused species, every fish's own depth checked directly
against what the location offers, the dual mid+deep boat gate confirmed
via `listFishableDepths` - the first venue to gate two depths at once - a
real `rentBoat()` call proving the mechanism works end to end at this new
location, and the three new family words loading cleanly), plus a net +1
in the tail group (the new monster-milestone check, alongside the
three-name rewrite of the big_game-milestone check), plus one rod-catalog
check rewritten in place. Every changed or added check confirmed
load-bearing by breaking it and watching it fail for exactly the right
reason: setting Beluga Sturgeon's `size_lb.max` to 600 (at `big_game`'s
own ceiling) failed both the new monster-milestone check and the
rod-catalog ceiling check; setting it to 1300 (over `monster`'s ceiling)
failed the "every fish stays under monster's ceiling" check; removing
Caspian Sea from Russian Sturgeon's `requires.locations` failed the
big_game-milestone check (drops to two names) and the "all 25 fish" check
by name; setting Russian Sturgeon's `size_lb.max` to 250 (under
`extra_heavy`) failed the milestone check differently (still drops to
two, wrong reason); removing Caspian Sea from Round Goby's
`requires.locations` failed the "all 25 fish" check naming exactly that
fish; narrowing `boat_only_depths` to `["deep"]` only failed the new
dual-gate check. Every experiment restored via direct edit + diff
verification. `check-content.mjs` clean (0 errors, same 3 pre-existing
`glow` warnings) on the widened catalog (133 fish, 14 junk, 153 catchable
total, 10 locations). `coverage.mjs` showed the new-player-reach number
correctly unchanged at 11. `simulate.mjs` at the unchanged default
opening landed in the same band as before; `simulate.mjs
--location=caspian_sea` on the starter setup showed a clean,
common-dominated spread matching the real Caspian's biomass (gobies,
kilka, sprat, anchovy, silverside and roach dominating). A direct
`filterCatchables` check against each of the 25 fish's own listed
requirements confirmed all twenty-five genuinely catchable, Beluga and
Russian Sturgeon included.

In a **real browser opened from `file://`**: traveled to Caspian Sea
through the actual `travelToLocation` function behind the Travel button
(the Travel list correctly showed "Caspian Sea" before traveling). A
shore pass with no boat rented and a shallow cast showed exactly the 15
shore-reachable species and correctly excluded all 10 boat-gated ones -
zero leakage either direction, confirmed directly against the location's
own roster split. A second pass rented a real boat through the actual
`rentBoat` function, equipped a genuine `monster`-tier setup (Big Game
Chair Rod, Extreme Braid Line, Creek Button 50 reel, Cut Bait - the setup
panel resolved with zero problems, line strength read 100lb, "Can reach"
read Deep), and switched to dusk (boat rentals explicitly exclude literal
night, confirmed directly in `isBoatRentalActive`, so dusk is the only
time band that keeps both the boat active and satisfies the sturgeons'
own `["dusk","night"]` window). With the boat panel reading "Boat rented
- reaches Mid, Deep until nightfall," expanding the live "What's out
there" pool list showed **both Beluga Sturgeon and Russian Sturgeon
genuinely present** - the single most important thing this phase's
browser pass needed to prove, mirroring Phase 45's Arapaima/Piraiba
proof. No console errors either pass, and a 360px viewport showed no
horizontal overflow on the Fish screen with the travel list, gear panel,
boat panel and pool list all open at once.

## Phase 47 — built

Lake Erie: the fifth real venue, and the second of the three Tier 3 "lake"
venues from the user's list (Caspian Sea done, Lake Erie, Lake Malawi
still to come).

- **This phase had a fundamentally different shape than every prior real
  venue, discovered before any content was written, not assumed.** Direct
  queries against the live content store found that **19 fish already in
  `data/fish.json` are genuine real Lake Erie species** - Walleye, Yellow
  Perch, Northern Pike, Common Carp, Lake Sturgeon, Gizzard Shad, Bluegill,
  Pumpkinseed, Black Crappie, Channel Catfish, Smallmouth Bass, Largemouth
  Bass, Freshwater Drum, White Bass, Rainbow Trout, Muskellunge, Brown
  Bullhead, Round Goby, and Bowfin. All of these were added generically in
  early phases (Sawmill Creek/Cattail Creek/River Bend/Lake Pier), long
  before the "real venue" research project even began, simply because
  they're common North American freshwater gamefish - and Lake Erie
  happens to share exactly that fish community. None of their
  `size_lb`/`rarity`/`bait_tags`/`depth` were touched; each just gained
  `"lake_erie"` in its existing `requires.locations` array, the same reuse
  pattern already used for Common Carp/Northern Pike (Caspian Sea) and 9
  fish at Cypress Creek - just at a much larger scale this time.
- **Round Goby (added for Caspian Sea, Phase 46) is also a real,
  well-documented Lake Erie resident** - a second, genuine reuse of the
  same fish that tells an honest invasion-biology story rather than a
  coincidence: it's native to the Ponto-Caspian region and was introduced
  to the Great Lakes via ship ballast water in the early 1990s (first
  found near Detroit, 1990), and is now hugely abundant in Lake Erie
  specifically.
- **Seven genuinely new fish** filled out the rest of the real roster:
  Lake Trout, Lake Whitefish, Burbot, Rock Bass, White Perch, Rainbow
  Smelt, Emerald Shiner. Total roster: 26 fish, not an artificially padded
  25 - this is what the venue's real, non-overlapping-with-existing-content
  roster actually is. Weight records were verified directly rather than
  trusted from an initial pass: Burbot's real IGFA all-tackle record is
  25.1lb, not the ~40lb figure an early search turned up (which turned out
  to be spurious); Rock Bass's real record is 3lb, not "1lb 3oz" from a
  bad source - and one of the two tied world records for the species was
  caught in Lake Erie itself, a detail worth putting in the fish's own
  description; Lake Whitefish's real record is 14.4lb, not a
  non-representative 7.5lb state record.
- **No new rod tier opens this phase** - the biggest new fish (Lake Trout,
  72lb) stays far under `extra_heavy`'s 300lb ceiling. Not every phase
  needs a gear escalation.
- **Two new family words, not three or more, again a direct consequence of
  how much was reused**: `whitefish` (Lake Whitefish - Coregoninae is a
  more distant relationship to `trout`'s Salmoninae than the already-
  rejected Zander/Walleye genus-level reuse from Phase 46, so a new word
  was the right call by the same logic applied more conservatively) and
  `burbot` (the only Gadidae - true cod family - in the game, an
  unavoidable new word, named after the fish itself rather than `cod` to
  avoid a future collision with a real saltwater cod at an ocean venue).
  White Perch reused `bass` instead of getting its own word - a judgment
  call flagged explicitly, the same class of decision as Phase 46's
  Zander/Walleye call: White Perch (*Morone americana*) is literally
  congeneric with the already-existing White Bass (*Morone chrysops*,
  family `bass`), and unlike the Zander case, `bass` is already a diverse
  6-member bucket spanning two real families rather than a narrow
  singleton, so reuse doesn't evoke one specific known species the way
  reusing `walleye` would have. The naming tension is real and worth
  naming plainly: a fish called "Perch" sits under family "bass" - the
  same category of tension as Zander under `percid` instead of `walleye`,
  resolved the same direction, taxonomy over surface-level name-matching.
- **`boat_only_depths: ["deep"]` only - a third gating pattern, computed
  against the real 26-fish roster, not asserted.** Gating both `mid` and
  `deep` (the Caspian Sea pattern) would have caught 13 of 26 fish - half
  the roster, more suppressive than the split Nile River's own design
  explicitly rejected. Gating `deep` only catches exactly 4 of 26 (Lake
  Sturgeon, Muskellunge, Lake Trout, Burbot) - a genuine minority, and
  biologically honest: these are precisely the cold/deep-water specialists
  (Lake Trout and Burbot both live in Erie's cold eastern-basin
  thermocline), while most of the venue's real biomass (panfish, gobies,
  baitfish, bass) is genuinely shore-reachable, matching how real Lake
  Erie pier/bank fishing actually works. `boat_rental_cost: 35`, between
  `lake_pier`'s 25 (gates one depth, a municipal pond) and `caspian_sea`'s
  40 (gates two depths).
- **No country/region suffix on the name** - matching `caspian_sea`'s
  precedent. Erie is genuinely cross-border (Ontario plus four US states)
  with no single accurate qualifier.
- **Flagging, not fixing**: the existing `walleye` entry's `rarity: "rare"`
  sits oddly against Lake Erie's real walleye population (~57.6 million
  fish, "Walleye Capital of the World") - but `walleye` is shared across
  `lake_pier`/`river_bend` too, and changing its rarity would be an
  undocumented, out-of-scope edit to already-shipped, already-tested
  content. Noted honestly here rather than silently ignored or quietly
  "fixed" as a scope-creeping side effect.

**A genuine mechanical bug was caught and fixed during verification, not
before it - exactly what the two-method verification process exists to
catch.** Burbot originally shipped with `time: ["night"]` only. Since
`deep` water is boat-gated, and boat rentals explicitly exclude literal
"night" (confirmed directly in `isBoatRentalActive` - the same trap Phase
46 had to route around for Beluga Sturgeon, which is why that fish uses
`["dusk","night"]` rather than `["night"]` alone), Burbot as originally
written was completely unreachable in the live game: the one time window
it would bite never overlaps with the one time window its water is
actually reachable. The real browser pass caught this directly (Burbot
never appeared in a live "What's out there" pool no matter what gear was
equipped) - the direct `filterCatchables` diagnostic did **not** catch it,
because that diagnostic checks a fish's own requirements for internal
consistency without modeling the boat-rental/time interaction at all, a
real gap in that method worth naming rather than glossing over. Fixed by
widening Burbot's `time` to `["dusk","night"]`, the same fix shape as
Beluga Sturgeon's.

**A second, unrelated reachability lesson surfaced in the same browser
pass**: `min_fish_lb` (the rod-power floor - a rod won't bother with
anything under its tier's minimum) is a **hard pool filter**, not a
reduced chance, checked directly in `js/engine/filter.js`. Testing Lake
Trout and Burbot with the same `monster`-tier rod used for Lake Sturgeon
(mirroring Phase 46's Beluga Sturgeon proof script) silently excluded both
- Burbot's 25.1lb max sits under even `big_game`'s 30lb floor, and while
Lake Trout's 72lb max should clear a `monster` rod's 60lb floor, its
`bait_tags` (`minnow`/`spoon`/`crankbait`) don't match `monster`-tier
gear's usual cutbait/stinkbait presentation either. This was never a
content bug - `deep` water is also reachable by far lighter `heavy`- and
`extra_heavy`-tier rods (`heavy_lake_trolling_rod`, literally described in
`data/rods.json` as "Lake trout, salmon"; `big_lake_rod`, described as
"Caspian/Lake Erie monsters" - pre-existing rod content that, like the 19
reused fish, was clearly built with exactly this kind of venue in mind
long before the venue existed) - it was a verification-script error,
mirroring Phase 44's precedent, from reusing Phase 46's giant-sturgeon
test rig for fish that were never designed to need it. Re-run with
`heavy_lake_trolling_rod` and `minnow_bait` (an existing bait, tagged
exactly `["minnow"]`, which happens to satisfy both Lake Trout's and
Burbot's own bait_tags at once), both fish appeared live immediately.

**Verified** with 551/551 in `tools/self-test.mjs` - one new group,
"Lake Erie" (the location and its three depths; all 26 fish naming it,
including the 19 reused species and Round Goby's second reuse; every
fish's own required depth actually offered there; the single-depth boat
gate confirmed via `listFishableDepths`; a real `rentBoat()` call proving
the mechanism works at this new location; the two new family words
loading cleanly) - no existing check needed editing, since the
milestone/ceiling checks key off `size_lb.max` against the
`extra_heavy`/`big_game`/`monster` ceilings (300/600/1200lb) and Lake
Trout's 72lb never approaches any of them. Every new check confirmed
load-bearing by breaking it and watching it fail for exactly the right
reason: removing Lake Erie from Lake Trout's `requires.locations` failed
the "all 26 fish" check naming exactly that fish; doing the same to Round
Goby failed it naming `round_goby` (proving the *second* reuse is actually
wired, not just its original Caspian Sea location); widening
`boat_only_depths` to `["mid","deep"]` broke the "gates only deep" check;
dropping Lake Trout's `size_lb.max` under `extra_heavy`'s floor changed
the rod-catalog floor-monotonicity counts but the check still passed,
confirming it only depends on the inequality holding, not the specific
counts - a sanity check on the "no edit needed" claim rather than a bug.
Every experiment restored via direct edit + diff verification.
`check-content.mjs` clean (0 errors, same 3 pre-existing `glow` warnings)
on the widened catalog (140 fish, 14 junk, 160 catchable total, 11
locations). `coverage.mjs` showed the new-player-reach number correctly
unchanged at 11. `simulate.mjs` at the unchanged default opening landed in
the same band as before; `simulate.mjs --location=lake_erie` on the
starter setup showed a clean, common-dominated spread matching real Lake
Erie biomass - Bluegill, Emerald Shiner, Yellow Perch, Rock Bass, Round
Goby, Pumpkinseed, White Perch and Golden Shiner all among the top
catches. A direct `filterCatchables` check against each of the 26 fish's
own listed requirements confirmed all twenty-six genuinely catchable.

In a **real browser opened from `file://`**: traveled to Lake Erie through
the actual `travelToLocation` function behind the Travel button (the
Travel list correctly showed "Lake Erie" before traveling). A shore pass
with no boat rented and a shallow cast showed real shore species (Bluegill,
Pumpkinseed, Yellow Perch, Largemouth Bass, Common Carp, Gizzard Shad,
Round Goby, Rock Bass, White Perch, Emerald Shiner) and correctly excluded
all four deep-only species - zero leakage. A second pass rented a real
boat through the actual `rentBoat` function; with `heavy_lake_trolling_rod`
+ Minnow Bait (light rig), **Lake Trout and Burbot both appeared live** in
the Fish screen's actual pool list (3.5% and 3.1% respectively, alongside
Walleye and Bowfin); with `big_game_chair_rod` + Cut Bait (the monster rig
already proven for Beluga Sturgeon in Phase 46), **Lake Sturgeon appeared
live** too - all three of this phase's boat-gated new/extended fish
confirmed reachable through the real engine, not just the content
checker's static view. No console errors on any pass, and a 360px viewport
showed no horizontal overflow with the gear panel, boat panel and pool
list all open at once.

## Phase 48 — built

Lake Malawi: the sixth real venue, and the third and **last** of the three
Tier 3 "lake" venues from the user's list (Caspian Sea, Lake Erie, Lake
Malawi - all now built). Future phases move on to ocean-tier venues.

- **Almost entirely new content, the opposite surprise from Lake Erie.**
  Lake Malawi hosts more fish species than any other lake on Earth
  (850-1,000+, 90%+ endemic), overwhelmingly small, spectacularly colored
  cichlids - genuinely unlike anything already in the game. Only **two**
  existing fish turned out to already be real Lake Malawi residents, both
  added generically in the Nile River phase (44) long before this
  venue-specific research began: **Nile Tilapia**, a real, documented
  invasive species now competing with and hybridizing into Lake Malawi's
  native Chambo populations - a genuine ecological story, not a
  coincidence, the same "invasive species reuse" pattern Round Goby set
  between Caspian Sea and Lake Erie; and **African Catfish**, unmistakably
  *Clarias gariepinus* ("whiskered, air-gulping, willing to eat almost
  anything - including, on a bad day, each other"), locally called Mlamba
  and confirmed present in Lake Malawi's own SE-arm commercial fishery.
- **14 new fish round out a real 16-species roster** - no padding to hit a
  round number. Every weight was checked directly against FishBase/IUCN/
  academic sources rather than aquarium-trade folklore, correcting several
  numbers from an initial draft along the way: mbuna sizes use FishBase's
  own wild-record lengths (often much smaller than aquarium-trade claims -
  Bumblebee Cichlid's real wild record is 9.4cm, not the 15-20cm the
  aquarium trade repeats); Mpasa resolves a real, documented FishBase
  data-quality problem for African cyprinids by using the field-consistent
  spawning-run figure instead of an under-documented shorter max; a third
  Chambo species, *Oreochromis karongae*, was left out entirely rather
  than assigned a guessed weight, since no independent record for it was
  found.
- **Cornish Jack uses its Lake-Malawi-specific record (10lb), not the
  species' wider-Africa record (33lb, reached elsewhere) - the same
  "venue record over species record" discipline every prior giant-fish
  decision in this project has followed**, caught and corrected during
  this phase's own review after an initial draft cited the larger,
  less-relevant figure.
- **One new family word - `mbuna`** - the smallest addition of any real
  venue phase yet (Nile River added 4, Amazon River 2, Caspian Sea 3, Lake
  Erie 2). Chambo, Utaka and Malawi Tigerfish all reuse the already-diverse
  `cichlid` bucket (7 members before this phase, spanning three
  continents) - the same reasoning that let Phase 47 reuse `bass` for
  White Perch. But the four small, vividly-colored, territorial,
  algae-grazing rock-dwellers (Bumblebee Cichlid, Blue Mbuna, Auratus
  Cichlid, Red Zebra Cichlid) got their own word instead of folding into
  that same bucket - a deliberate call, not a default. Mbuna adaptive
  radiation is a textbook evolutionary-biology example (on par with
  Darwin's finches) and the single most iconic, visually and ecologically
  distinct thing about this lake; lumping them into a generic `cichlid`
  bucket alongside commercial/generalist species would have lost exactly
  the kind of real distinction that earned `goby` its own word instead of
  folding into `baitfish` (Caspian Sea), and `mormyrid`/`knifefish` their
  own words instead of a generic "electric fish" bucket (Nile/Amazon
  River). Chambo/*Oreochromis* is the same genus as the already-existing
  `nile_tilapia` - a genus-level reuse question exactly like Phase 46's
  Zander/Walleye and Phase 47's White Perch/White Bass, resolved the same
  direction since `cichlid` is a diverse bucket, not a narrow singleton.
- **No new rod tier** - the biggest fish (Cornish Jack, 10lb) stays far
  under even `extra_heavy`'s 300lb ceiling.
- **The smallest boat-gate minority yet, computed against the real
  roster, not asserted.** Of 16 fish: 11 are shallow/mid only, 3 more
  reach `deep` via `mid` without a boat, and only **2 - Kampango and
  Cornish Jack - are gated behind `deep`** (12.5% of the roster, smaller
  than Lake Erie's own 15.4%). An honest consequence of how genuinely
  shallow-water almost all of Lake Malawi's famous fauna is - mbuna and
  shoreline grazers don't need a boat in real life either; boats are for
  the pelagic/night bite, matching how real Malawi angling actually works.
- **This phase applied Phase 47's two hard-learned lessons proactively
  instead of re-discovering them.** `min_fish_lb` on a rod is a hard pool
  filter, and `heavy` is the lowest rod tier that reaches `deep` water at
  all (floor: 8lb) - both Kampango (21lb) and Cornish Jack (10lb) were
  checked against that floor with real margin *before* being written, not
  after a bug was caught. Both also list `time: ["dusk","night"]` rather
  than `["night"]` alone, since boat rentals never cover literal night -
  the exact Burbot fix, applied up front. Both lessons are now also
  encoded directly as self-test checks, not just design notes, so a
  future phase reusing this pattern gets caught immediately if it slips.
- **Flagging, not fixing**: `african_catfish`'s existing `size_lb.max` of
  130lb already carries a looser, elsewhere-in-Africa historical figure
  than the well-attested modern Lake Malawi SE-arm fishery record
  (8.5kg/18.7lb). Per the Phase 47 Walleye-rarity precedent, this is
  **not** touched - just flagged honestly here, the same as Walleye's own
  rarity tension was.
- **No new junk** - no trash list given for this venue, and the 10
  universal junk items already apply everywhere.

**Verified** with 559/559 in `tools/self-test.mjs` - one new group,
"Lake Malawi" (the location and its three depths; all 16 fish naming it,
including both reused species; every fish's own required depth actually
offered there; the single-depth boat gate confirmed via
`listFishableDepths`; a real `rentBoat()` call proving the mechanism
works at this new location; the `mbuna` family word loading cleanly and
staying distinct from `cichlid`; and - new this phase - two checks
encoding the Phase 47 lessons directly: both deep-gated fish clearing the
8lb floor, and both carrying `dusk` alongside `night`) - no existing
check needed editing. Every new check confirmed load-bearing by breaking
it and watching it fail for exactly the right reason: removing Lake
Malawi from Kampango's `requires.locations` failed the "all 16 fish"
check naming exactly that fish; doing the same to Nile Tilapia failed it
naming `nile_tilapia` (proving the reuse is actually wired); dropping
Cornish Jack's `size_lb.max` to 6 (under the 8lb floor) failed the
floor-margin check; removing `dusk` from Kampango's `requires.time`
failed the dusk-fix check; reverting Bumblebee Cichlid's family to
`cichlid` failed the mbuna-family check; widening `boat_only_depths` to
`["mid","deep"]` failed the "gates only deep" check. Every experiment
restored via direct edit + diff verification. `check-content.mjs` clean
(0 errors, same 3 pre-existing `glow` warnings) on the widened catalog
(154 fish, 14 junk, 174 catchable total, 12 locations). `coverage.mjs`
showed the new-player-reach number correctly unchanged at 11.
`simulate.mjs` at the unchanged default opening landed in the same band
as before; `simulate.mjs --location=lake_malawi` on the starter setup
(Worm bait) showed only Malawi Labeo among the new roster - correctly,
since most of this venue's fish eat dough/bread/insect, not worms, real
diet-matching rather than a gap - and a second pass with a dough-tagged
bait showed the intended clean, common-dominated spread (Usipa, Auratus
Cichlid, Red Zebra Cichlid, Nile Tilapia, Blue Mbuna, Bumblebee Cichlid,
Malawi Labeo). A direct `filterCatchables` check against each of the 16
fish's own listed requirements confirmed all reachable.

In a **real browser opened from `file://`**: traveled to Lake Malawi
through the actual `travelToLocation` function behind the Travel button
(the Travel list correctly showed "Lake Malawi" before traveling). A
shore pass with no boat rented showed all 10 real shallow-reachable
species (Nile Tilapia, Usipa, both Chambo species, all four mbuna,
Sanjika, Malawi Labeo) and correctly excluded Kampango and Cornish Jack -
zero leakage. A second pass rented a real boat through the actual
`rentBoat` function; with `big_catfish_rod` + Minnow Bait - a rod picked
specifically because its `min_fish_lb` floor was checked against both
target fish's own `size_lb.max` before choosing it, learning directly
from Phase 47's own gear-mismatch mistake rather than repeating it -
**both Kampango and Cornish Jack appeared live** in the Fish screen's
actual pool list (3.4% and 3.0% respectively) on the very first attempt,
no debugging needed. No console errors, and a 360px viewport showed no
horizontal overflow with the gear panel, boat panel and pool list all
open at once.

## Phase 49 — built

Osaka Bay, Japan: the seventh real venue, and the **first ocean-tier**
one - the lake tier (Caspian Sea, Lake Erie, Lake Malawi) is now closed
out. Also the largest single-phase content addition this project has
done: 34 new fish + 2 reuses (36 total), by far the widest taxonomic
spread of any single venue.

- **Several real species-identification errors caught and corrected
  against the user's original list, each independently verified rather
  than assumed.** "Black Scabbardfish (*Aphanopus carbo*)" was dropped
  entirely - confirmed Atlantic-only, no Japan/Pacific record anywhere.
  "Japanese Scabbardfish (*Lepidopus japonicus*)" isn't a real species in
  any catalog - replaced with the real **Silver Scabbardfish
  (*Lepidopus caudatus*)**, same genus, FishBase-documented reaching
  Japan. "Pacific Armorhead (*Pseudopentaceros richardsoni*)" was the
  wrong species entirely - that one is Southern Hemisphere only -
  replaced with ***Pentaceros wheeleri***, genuinely centered on the
  Emperor Seamounts south of Japan. "Blackbelly Rosefish / *Sebastes
  spp.*" named the wrong species and the wrong genus at once - Blackbelly
  Rosefish is actually *Helicolenus dactylopterus*, Atlantic-only -
  replaced with ***Sebastes baramenuke***, a real northern-Japan
  rockfish. "Longspine Sablefish" isn't a real species or qualifier -
  kept as plain **Sablefish / Gindara** (*Anoplopoma fimbria*), whose
  real range does reach southern Japan. Genus-only "*Sebastolobus spp.*"
  resolved to ***Sebastolobus macrochir***, the one species of that genus
  actually documented off Japan.
- **Two real reuses found, not invented for convenience.** **Swordfish**
  (mythic, already at `offshore_wreck`) and **Greater Amberjack**
  (uncommon, "Kanpachi" on the user's list) are both exact species
  matches for real Osaka Bay residents - each simply gained `osaka_bay`
  in its `requires.locations`, stats untouched. Amberjack's existing
  70lb cap sits well under the real Japan-specific 156lb IGFA record (Iki
  Island) - flagged, not touched, the same "don't retroactively edit
  shipped content" discipline as Walleye's rarity tension (Lake Erie) and
  African Catfish's size gap (Lake Malawi).
- **A real "Burbot-trap" catch, deliberately checked for up front.**
  Anglerfish/Monkfish's real max weight (7.7lb) sits *under* the `heavy`
  rod tier's 8lb `min_fish_lb` floor - left `deep`-only as its list
  position implied, it would have been mechanically uncatchable, exactly
  Phase 47's Burbot bug. Fixed by widening to `mid, deep` (also
  biologically accurate - *Lophius litulon* occurs across a wide shelf
  depth, not just the abyssal floor). The same floor-check forced `mid,
  deep` instead of `deep`-only on five more small deep-tier fish
  (Akamutsu, Pacific Armorhead, Deep-sea Smelt, Broadbanded Thornyhead,
  Baramenuke); only three deep-tier fish stay honestly `deep`-only with
  real margin: Sablefish (55lb), Silver Scabbardfish (17.6lb), Japanese
  Butterfish (22.5lb).
- **A genuine refinement of the "dusk alongside night" rule, found by
  checking the existing Swordfish entry directly instead of applying the
  Burbot lesson as a blanket rule.** `listFishableDepths`
  (`js/game/world.js`) shows boat *ownership* (`ownsBoat === true`)
  bypasses the night exclusion entirely - only a same-day *rental*
  excludes literal night. Swordfish's existing `time: ["night"]`-only
  requirement at `offshore_wreck` (100% boat-gated) isn't a bug - it's a
  deliberate, already-shipped exclusivity gate on the single highest-value
  fish in the game (mythic, base_value 4200), reserved for players who
  actually *own* a boat rather than rent one for a day. Left untouched
  when Osaka Bay was added to its locations. This phase's own new
  night-biting boat-gated fish, **Tachiuo** (common, meant to be broadly
  catchable), correctly still gets `dusk` alongside `night` - the two
  patterns coexist deliberately: `night`-only reserves exclusive content
  behind ownership, `dusk`+`night` keeps common content reachable by a
  cheap day rental.
- **`monster` tier gets its second and third fish.** Pacific Blue
  Marlin's real IGFA all-tackle record (1,376lb, Hawaii, 1982) exceeds
  `monster`'s 1200lb ceiling - capped at **1150lb** with a `_note_size`
  disclosure, the same treatment Beluga Sturgeon's real record got in
  Phase 46. Bluefin Tuna's own record (907lb, Three Kings, NZ) stays
  comfortably under the ceiling. Both, plus Yellowfin Tuna joining
  `big_game`, are **legendary** rather than **mythic** - confirmed
  directly against the live catalog that every existing `big_game`/
  `monster`-tier fish is legendary, and only Swordfish and the joke "Pier
  Ghost" special are mythic in the whole game. Migratory pelagics (tuna,
  marlin) use their best-attested *global* IGFA record rather than
  hunting for a Japan-specific one - a deliberate, one-time departure
  from the usual "venue record over species record" rule (Cornish Jack,
  Lake Malawi), justified because these are single, genuinely
  interconnected Pacific-wide populations, not species with real
  region-to-region growth differences.
- **17 new family words - by far the largest single-phase count yet**
  (previous high: Nile River's 4), computed directly against the data
  rather than trusted from the design draft, which had undercounted by
  one. An honest consequence of one ocean venue spanning far more
  taxonomic orders than any single freshwater lake did - the alternative
  (a catch-all "deepsea" bucket) would have been the actually dishonest
  choice. `rockfish`, `cod` and `hairtail` each cover two genuinely
  related fish (Mebaru/Baramenuke; Pacific Cod/Walleye Pollock;
  Tachiuo/Silver Scabbardfish); `tuna` covers all four Thunnini; the
  other 12 are real singletons, each with its own distinct family or
  order.
- **Osaka Bay gates `mid` and `deep` both behind a boat rental** - a dual
  gate like Caspian Sea's, not the single-depth gate every lake-tier
  venue used. Computed against the real 36-fish roster: only 10 of 36
  (28%) are shore-reachable, a majority need `mid`, and just over half
  need `deep` - structurally much closer to Caspian Sea's roster than any
  lake venue. `boat_rental_cost: 120` sits between `salt_jetty`'s 80
  (single-gate) and `offshore_wreck`'s 150 (100% boat-gated).
- **Osaka Bay is the first real location with a nonzero `unlock_cost`
  (45)** - every other real location shipped free. This is not a new
  mechanic; the cost-gating path (`unlock_cost > 0`, pay to open it) has
  existed since roadmap 2 phase 26 and was kept alive the whole time by a
  synthetic-location test, waiting for exactly one real venue to actually
  need it. Discovered mid-verification when the long-standing "every real
  location is open from the start" self-test check correctly failed the
  moment Osaka Bay's real `unlock_cost` made it genuinely locked - not a
  bug, but that check's own assumption going stale, the same class of
  thing `_comment_endgame_tiers` needed fixing for in phases 45 and here
  again. Fixed by narrowing that check to free locations only and adding
  two new ones: Osaka Bay genuinely starts locked, and a real
  `unlockLocation` + `travelToLocation` call (not the mechanism's
  synthetic stand-in) succeeds against it end to end.
- **No new junk** - the 10 universal junk items already apply everywhere.

**Verified** with 570/570 in `tools/self-test.mjs` - one new group,
"Osaka Bay" (the location and its three depths; all 36 fish naming it,
including both reuses; every fish's own required depth actually offered
there; the dual mid+deep boat gate confirmed via `listFishableDepths`; a
real `rentBoat()` call; a real `unlockLocation`/`travelToLocation` call
proving the location's own real unlock cost works end to end; the 17 new
family words loading correctly; the three genuinely deep-only fish
clearing the 8lb floor; Tachiuo carrying `dusk` alongside `night`; and
Anglerfish/Monkfish confirmed deliberately `mid,deep` because its real
weight sits under that floor) - plus two edits to existing checks
(`_comment_endgame_tiers` and the big_game/monster milestone checks, both
widened to name Yellowfin Tuna and Bluefin Tuna/Blue Marlin respectively)
and one fix to a check whose own assumption this phase broke for real
(narrowed to free locations, with Osaka Bay's real gating tested
separately, as above). Every new or changed check confirmed load-bearing
by breaking it and watching it fail for exactly the right reason:
removing Osaka Bay from Bluefin Tuna's or Swordfish's `requires.locations`
each failed the "all 36 fish" check naming exactly that fish (proving the
reuse is actually wired); narrowing Anglerfish's depth to `["deep"]`
failed its dedicated check; dropping Sablefish's `size_lb.max` to 5
failed the floor check; removing `dusk` from Tachiuo failed the dusk-fix
check; narrowing `boat_only_depths` to `["deep"]` failed the dual-gate
check; zeroing Osaka Bay's `unlock_cost` failed both the "starts locked"
check and the real unlock/travel check; reverting either milestone check
to its old, narrower form failed at the new fish it was widened to cover.
Every experiment restored via direct edit + diff verification.
`check-content.mjs` clean (0 errors, same 3 pre-existing `glow`
warnings) on the widened catalog (188 fish, 14 junk, 208 catchable
total, 13 locations). `coverage.mjs` showed the new-player-reach number
correctly unchanged at 11. `simulate.mjs` at the unchanged default
opening landed in the same band as before; `simulate.mjs
--location=osaka_bay` on the starter setup (Worm bait) showed a genuinely
healthy 16-species spread straight off, since several of the shallow-tier
fish (Kisu, Mebaru, Ainame, Kurodai, Japanese Halfbeak) happen to share
worm/shrimp/crustacean tags with the starter bait - no second pass
needed. A direct `filterCatchables` check against each of the 36 fish's
own listed requirements confirmed all genuinely catchable (one early
false alarm on Swordfish turned out to be the diagnostic script itself
not respecting its own `max_line_visibility` requirement, not a real
bug). A real Playwright browser check from `file://` confirmed the whole
loop live: the actual Travel UI showed "Osaka Bay" locked with "Unlock
for 45", and clicking it genuinely unlocked and travelled there through
the real button; a shore pass with the starter setup and no boat showed
exactly the five shallow-only species and nothing boat-gated; a boat
pass with a `heavy`-tier deep-reaching rod showed the smaller deep-tier
fish (Sablefish, Pacific Cod, Silver Scabbardfish, Kinmedai, Japanese
Butterfish) alongside the giants; and swapping to a `monster`-tier rod
on the same boat pass correctly *dropped* every fish under its 60lb
`min_fish_lb` floor, leaving only Amberjack and the three giants - a live
demonstration that the monster rod is genuinely a trade-off, not strictly
better gear, matching the design intent exactly. No console errors, no
360px overflow.

## Phase 50 — built

Key West, Florida: the eighth real venue, and the second ocean-tier one
(Osaka Bay, phase 49, was the first). The user's raw list was unusually
large - 75 entries across Shore/Off Shore/Deep before cleanup - so this
phase's final roster, 54 new fish + 19 reuses = 73 total, is bigger than
any prior single venue, Osaka Bay's own 36 included. Confirmed with the
user up front that this size was worth building as one phase rather than
splitting the venue across two.

- **A Plan agent did the exhaustive research pass, and its draft needed
  one substantial correction before implementation: rarity inflation.**
  It assigned `legendary` to 11 new fish (six sharks, five more giants).
  Checked directly against the live catalog: only 14 legendary fish exist
  across all 188 fish that existed before this phase (7.4%), each a
  genuine one-per-venue signature giant, and no prior phase had ever
  added more than 3 new legendaries at once (Osaka Bay: Bluefin Tuna,
  Yellowfin Tuna, Blue Marlin). Shipping 11 more from a single phase
  would have nearly doubled the game's entire legendary count and erased
  what makes the tier feel exclusive. Confirmed directly that rarity and
  rod-tier requirement are independently-tracked axes in this game, not
  coupled - `electric_catfish` (51lb max) is legendary while
  `ship_sturgeon` (264lb max) is only epic - so a fish can legitimately
  need `big_game`/`monster` gear to land (a pure function of
  `size_lb.max`) while spawning at a much lower rarity. Re-tiered using
  that distinction: 4 fish stayed legendary (the three whose real records
  needed capping against even `monster`'s 1200lb ceiling - Great
  Hammerhead, Tiger Shark, Sixgill Shark - plus Warsaw Grouper, "a
  grouper the size of a door," this venue's answer to the already-
  legendary Goliath Grouper); 3 dropped to epic (Oceanic Whitetip Shark,
  Bigeye Tuna, Roughtail Stingray); 5 dropped to rare (Silky Shark, Bull
  Shark, Bigeye Thresher Shark, Blue Shark, Lemon Shark - several of
  these are, in real life, among the *most commonly encountered* large
  sharks in Florida despite their size, which their own descriptions now
  say plainly). base_value and pool weight were rebanded to match each
  fish's corrected rarity throughout.
- **A second real bug, caught only during the live Playwright pass, not
  by any static check: every `big_game`/`monster`-tier rod in the game
  is deep-only** (`depth_reach: ["deep"]`, no exceptions - checked
  directly against all six such rods). Six new sharks needing that much
  power (Great Hammerhead, Tiger Shark, Bull Shark, Silky Shark, Oceanic
  Whitetip Shark, Lemon Shark) were originally placed at `mid` only,
  matching the user's "Off Shore" list tier - which meant they could be
  *hooked* with a weak rod but never reliably *landed* with a rod strong
  enough to hold them, since no rod combines that much power with `mid`
  reach. Confirmed the established pattern first: every existing
  `big_game`/`monster` fish (Arapaima, Piraiba, Russian Sturgeon,
  Yellowfin Tuna, Beluga Sturgeon, Blue Marlin, Bluefin Tuna) already
  includes `deep` in its own depth list, either alone or alongside `mid`
  - never `mid`-only. Fixed by widening all six sharks to `[mid, deep]`,
  which is also more biologically accurate (large coastal/pelagic sharks
  genuinely range across both depths, not just the surface). Now encoded
  as a permanent, catalog-wide self-test guard - not scoped to Key West -
  so a future phase's big fish can't reintroduce the same gap.
- **19 reuses, four of which needed real design decisions.** Swordfish
  turned out to have no depth restriction at all already (the Plan
  agent's draft wrongly assumed it was deep-only) - simply gained
  `key_west_florida`, nothing else touched. Blue Marlin was reused on the
  same "migratory pelagic, one global population" reasoning Osaka Bay's
  own tuna already established, and renamed from "Pacific Blue Marlin" to
  plain "Blue Marlin," since the name is now a factual claim the fish no
  longer satisfies - confirmed by grep that nothing in game logic keys
  off a fish's display name, so the edit is a pure string correction with
  zero mechanical footprint, unlike the "flag, don't touch" precedent for
  already-tuned balance numbers (Walleye's rarity, African Catfish's
  size). Tarpon, Permit, Red Drum and Gray Snapper were each widened to
  include `shallow` water - all four have carried `[mid, deep]` since
  they were built for `salt_jetty`, which has no shallow water at all, so
  the restriction never mattered before. But real Tarpon/Permit/Bonefish
  are literally the Florida Keys' "flats grand slam," and Mangrove
  Snapper (confirmed via the fish's own existing shipped description,
  "Also called the mangrove snapper") is named for the shallow mangrove
  shoreline it lives along - leaving the restriction in place would have
  made the one venue these species are most identity-defining at the one
  place their identity-defining habitat is unreachable. Verified safe by
  reading `js/data/validator.js`'s depth-reachability rule directly: it
  only requires *some* location to offer *some* listed depth, so adding
  `shallow` cannot break anything at the fish's other location.
- **A real ocean-mismatch error, the mirror image of Osaka Bay's Black
  Scabbardfish mistake.** "Deepwater Stingray - *Plesiobatis daviesi*" is
  confirmed Indo-Pacific only - dropped and replaced with the real
  **Roughtail Stingray** (*Bathytoshia centroura*), whose 405lb IGFA
  all-tackle record was landed in Islamorada, Florida - literally the
  Keys. Black Scabbardfish, by contrast, is correctly kept here (unlike
  at Osaka Bay) - *Aphanopus carbo* is genuinely North Atlantic, and this
  is an Atlantic/Gulf venue.
- **Two vague genus-only entries each resolved to two real species**,
  matching Osaka Bay's own "bucket of two" precedent (`rockfish`, `cod`,
  `hairtail`): "Deepwater Grouper" became Warsaw Grouper and Snowy
  Grouper - both real, both actually fished together on the same Gulf
  deep-drop trips; "Deepwater Snapper" became Blackfin Snapper and Silk
  Snapper, the same real deep-reef pairing. "Hammerhead Shark - *Sphyrna
  spp.*" resolved to Great Hammerhead over Scalloped Hammerhead - the
  better-documented, more locally iconic choice, since the current IGFA
  all-tackle record (1,280lb) was caught at Boca Grande, Florida, and
  Keys hammerhead season (following the spring tarpon run into the
  shallows) is a real, well-known regional fishery.
- **`big_game` grows from 4 fish to 10; `monster` grows from 3 fish to
  9** - real sharks and billfish are enormous. Three of the six new
  monster-tier fish (Sixgill Shark, Great Hammerhead, Tiger Shark) have
  real records that clear even `monster`'s 1200lb ceiling and needed the
  same capping-with-`_note_size`-disclosure treatment Beluga Sturgeon's
  and Blue Marlin's records got.
- **13 new family words - fewer than Osaka Bay's 17, despite this phase
  adding far more new fish (54 vs. 34)** - a direct, honest consequence
  of how much more Atlantic/Gulf reef taxonomy overlaps with this game's
  existing buckets: `jack` grows from 5 to 11, `snapper` from 2 to 9,
  `grouper` from 2 to 8, `tuna` from 4 to 6, `billfish` from 2 to 4.
  Independently recomputed against the live data before trusting it, the
  same discipline that caught Osaka Bay's own 16-vs-17 miscount - this
  time the Plan agent's count was exactly right. New words: `shark` (a
  9-member coastal/pelagic bucket), `deepsea_shark` (a genuinely
  different 5-member abyssal/bathyal guild across four distinct real
  families - the same split logic that separated `mbuna` from `cichlid`
  at Lake Malawi), `snake_mackerel` (Oilfish + Escolar, real Gempylidae
  family-mates), `triggerfish`, and six genuine singletons (`bonefish`,
  `snook`, `ladyfish`, `needlefish`, `tripletail`, `barracuda`, `wrasse`,
  `lancetfish`). `wahoo` is a flagged judgment call - technically the
  same family as `mackerel`, but a monotypic genus with a build and fight
  character distinct enough to earn its own word, the same class of call
  as Zander/Walleye.
- **`boat_only_depths` gates both `mid` and `deep`, computed against the
  real 73-fish roster**: 23 fish (31.5%) shore-reachable, 50 (68.5%) need
  a boat - close to Osaka Bay's own dual-gate math (28% shore-reachable).
  `boat_rental_cost: 120` copied from Osaka Bay directly on that basis.
- **Key West is the second real location with a genuine paid
  `unlock_cost`** (75, the user's own figure), after Osaka Bay - the
  cost-gating mechanism (roadmap 2, phase 26) now has two real venues
  actually exercising it.
- **No new junk** - no trash list was given for this venue, and the 10
  universal junk items already apply everywhere.

**Verified** with 583/583 in `tools/self-test.mjs` - one new group, "Key
West, Florida" (the location and its three depths; all 73 fish naming
it, including all 19 reuses; every fish's own required depth actually
offered there; the dual mid+deep boat gate; a real `rentBoat()` call; a
real `unlockLocation`/`travelToLocation` call against Key West's own
genuine 75 unlock_cost; the 13 new family words; all 16 new Deep-tier
fish clearing the 8lb floor with no Burbot-trap fish this phase; a
blanket dusk-alongside-night safety guard across the whole new roster;
the depth-widen on Tarpon/Permit/Red Drum/Gray Snapper; the Blue Marlin
rename; Swordfish confirmed untouched) - plus two milestone checks
widened from small named lists to the real, much larger big_game (4 to
10) and monster (3 to 9) rosters, and one new catalog-wide guard (not
scoped to Key West) asserting every big_game/monster-tier fish lists
`deep` among its own depths, since every rod at that power tier only
reaches `deep` - the exact gap the live browser pass caught. Every new
or changed check confirmed load-bearing by breaking it and watching it
fail for exactly the right reason, including the new depth-reach guard
(narrowing Tiger Shark back to `mid`-only correctly failed it) and every
rarity/depth/rename decision above. `check-content.mjs` clean (0 errors,
same 3 pre-existing `glow` warnings; also caught and fixed a genuinely
unreachable `min_line_lb: 120` on Tiger Shark - no line-plus-rig
combination in the game clears 114lb - lowered to 110) on the widened
catalog (242 fish, 14 junk, 262 catchable total, 14 locations).
`coverage.mjs` showed the new-player-reach number correctly unchanged at
11. `simulate.mjs` at the unchanged default opening landed in the same
band as before; `simulate.mjs --location=key_west_florida` on the
starter setup (Worm bait) showed no real species at all, correctly -
none of the new shallow-tier fish use the worm tag - and a second pass
with Shrimp bait showed the intended spread (Lane Snapper, Lookdown,
Florida Pompano, Tripletail, Bonefish, plus the newly-shallow-reachable
Gray Snapper, Black Drum and Sheepshead). A direct `filterCatchables`
check against each of the 73 fish's own listed requirements confirmed
all genuinely catchable. A real Playwright browser check from `file://`
confirmed the whole loop live and is what surfaced the depth-reach bug
above: the actual Travel UI showed "Key West, Florida" locked with
"Unlock for 75" and unlocked/travelled correctly through the real
button; a shore pass with Shrimp bait showed exactly the right species
with nothing boat-gated leaking through; a boat pass with a `heavy`-tier
rod showed a wide, correct mix of mid- and deep-tier fish including every
giant (pool inclusion only checks a rod's *minimum* floor, not its
maximum); and swapping to a `monster`-tier rod correctly dropped
everything under its 60lb floor *and*, after the depth-reach fix, showed
all six giant sharks that need it. No console errors, no 360px overflow.

## Phase 51 — built

Mozambique: the ninth real venue, and the third ocean-tier one (Osaka
Bay, phase 49; Key West, Florida, phase 50). The raw 85-entry list
cleaned up to **51 new fish + 26 reuses = 77 total**, with 2 raw entries
(Cutthroat Eel, King Mackerel) dropped outright as unfixable
species-identification errors - the most reuse-heavy phase yet (Osaka:
2, Key West: 19), the natural consequence of being the third ocean
venue: most pantropical/circumglobal families (tuna, billfish, requiem
sharks, deepsea sharks, the snake-mackerel family) already had a home to
plug into.

- **Research ran twice** - the first attempt hit a session rate limit
  mid-run and had to be relaunched once the limit reset. Its own
  summary then falsely claimed it had "written the plan to the plan
  file," which it has no tool access to do - caught directly by checking
  the file itself (unchanged), asked the agent to output the plan as
  plain text instead, and it complied correctly on retry. A reminder
  that an agent's account of its own actions isn't proof of them.
- **Two of the user's own pre-flagged reuse candidates turned out to be
  real species mismatches**, the same class of error already caught at
  Osaka Bay and Key West: `king_mackerel` (*Scomberomorus cavalla*, the
  fish already shipped elsewhere) is confirmed Western Atlantic/Gulf-only
  and does not occur off Mozambique - dropped, since Narrow-barred
  Spanish Mackerel already fills the "big prized mackerel" niche for this
  coast. The proposed `black_scabbardfish` reuse (*Aphanopus carbo*) is
  confirmed North Atlantic-only - the exact species Osaka Bay's own
  review already excluded - replaced instead with a genuine reuse of
  `silver_scabbardfish` (*Lepidopus caudatus*, already shipped at Osaka
  Bay, FishBase-confirmed reaching South Africa's Agulhas Bank).
- **A mirror-image ocean-mismatch confirmation, not a correction.**
  "Deepwater Stingray" (*Plesiobatis daviesi*) was wrongly placed at Key
  West's Atlantic venue and had to be replaced there. Here, FishBase
  explicitly documents its range as "South Africa and Mozambique east to
  the Philippines" - Mozambique named directly. First time this
  species/genus has landed in the right location on the first try.
- **Five more real species-identification errors caught and corrected**:
  "Hapuku / Groper" (a southern-hemisphere-temperate species without a
  confirmed Mozambique range) replaced with the real **Wreckfish**
  (*Polyprion americanus*, confirmed reaching both South Africa and the
  Indian Ocean); "Deepwater Catshark" resolved to **African Spotted
  Catshark** rather than the superficially similar but South
  Africa/Namibia-only Izak Catshark; "Deep-sea Anglerfish" resolved to
  **Cape Monkfish** (*Lophius vomerinus*, confirmed off Durban) rather
  than the West African Atlantic-only *Lophius vaillanti* - conveniently
  the same genus as Osaka Bay's own Anglerfish/Monkfish, so it reuses
  that family cleanly; "Yellowfin Bream" (the real species is an
  Australian endemic) replaced with the genuine Western Indian Ocean
  member of the same genus, **Goldsilk Seabream**; "Yellowfin Grouper"
  (that name is already taken by an Atlantic-only species) corrected to
  its real common name, **Blue-and-Yellow Grouper**. One more, smaller
  correction: "Conger Eel" resolved to the real, Mozambique-confirmed
  *Conger cinereus*, but its real depth range (documented only to 80m)
  contradicted the source list's own "Deep" tier placement - moved to
  shallow/mid, a depth-side echo of the Burbot-trap lesson rather than a
  species-identity one.
- **Two more reuses found independently, not on the user's own
  candidate list**, both renamed on the Blue Marlin precedent from Key
  West (pure string edits, zero mechanical footprint): `kinmedai`
  (Osaka Bay's Alfonsino, FishBase-confirmed reaching East Africa)
  renamed from "Splendid Alfonsino / Kinmedai" to plain **"Alfonsino"**;
  `atlantic_sailfish` renamed to plain **"Sailfish"** - resolving the
  source list's own internal duplicate ("Indo-Pacific Sailfish"/
  "Sailfish") and backed by modern genetics (Da Silva Ferrette et al.
  2023), which treats Atlantic and Indo-Pacific sailfish as one
  cosmopolitan species rather than two.
- **A real "Burbot-trap" catch, built in from the start this time
  rather than caught after the fact.** Five small deep-water fish
  (Deepwater Cardinalfish, Softhead Grenadier, Snake Mackerel, Cape
  Monkfish, African Spotted Catshark) sit under the `heavy` rod tier's
  8lb `min_fish_lb` floor - all five widened to `mid, deep` before
  implementation. Not every one of these has a confirmed biological
  justification the way Cape Monkfish's does (same genus as an
  already-shipped fish) or Snake Mackerel's does (documented
  family-wide diel vertical migration) - the catshark and grenadier
  widens are disclosed plainly as catchability compromises rather than
  dressed up as certain biology.
- **A second real bug this time avoided by design, not caught live.**
  Key West's own review found that every `big_game`/`monster`-tier rod
  in the game is deep-only, so a fish needing that much power but left
  at `mid`-only could be hooked but never landed - a gap only a live
  browser test caught there. This phase's five fish crossing 300lb
  (Black Marlin, Giant Grouper, Napoleon Wrasse, Striped Marlin, Great
  White Shark) all correctly included `deep` in their depth lists from
  the first draft, verified programmatically before implementation
  rather than discovered afterward. Confirmed live anyway: a real
  monster-tier-rod pass showed both Black Marlin and Great White Shark
  in the pool.
- **Rarity review caught 4 minor inconsistencies, far smaller than Key
  West's systemic 11-fish rarity inflation.** Checked every one of the
  51 new fish's rarity/base_value/weight against the live catalog's own
  bands (computed directly, not assumed) and found `goldsilk_seabream`,
  `malabar_snapper` and `indo_pacific_conger` each slightly outside their
  tier's band - fixed before implementation. Only 3 new legendary fish
  (Black Marlin, Great White Shark, Giant Grouper) - fewer than Key
  West's 4. Giant Grouper's legendary tier is a deliberate "signature
  giant" call, the same as Warsaw Grouper's at Key West - its real 395lb
  record sits comfortably under even `big_game`'s 600lb ceiling, it
  doesn't need capping, it just earns the tier. Napoleon Wrasse (421lb,
  IUCN Endangered) and Potato Grouper (242lb, IUCN Vulnerable) both stay
  at `epic` despite real scarcity - the gear-tier-vs-rarity independence
  established at Key West held here without needing correction.
- **Great White Shark handled thoughtfully, not mechanically.** IUCN
  Vulnerable, and totally protected in South African waters since 1991 -
  this coast is one of its most famous strongholds. Its real 2,664lb
  record (Alfred Dean, 1959) is still the largest fish ever landed on
  rod and reel and clears even `monster`'s 1200lb ceiling, capped at
  1190lb with the same `_note_size` disclosure treatment as this game's
  other largest sharks. Its description names the protection directly
  rather than treating the catch as an unqualified trophy. Black
  Marlin's own real 1,560lb record also needed the same capping
  treatment.
- **`big_game` grows from 10 fish to 13; `monster` grows from 9 fish to
  11.**
- **10 new family words - fewer than Key West's 13, despite Mozambique
  adding nearly as many new fish (51 vs. 54)** - a direct, honest
  consequence of being the third ocean venue whose existing buckets
  (`jack`, `snapper`, `grouper`, `shark`, `deepsea_shark`, `tuna`,
  `billfish`, `mackerel`, `snake_mackerel`, `wrasse`, `anglerfish`,
  `porgy`, `drum`, `ladyfish`, `needlefish`, `barracuda`, `stingray`,
  `eel`) absorbed most of this reef and pelagic fauna's diversity.
  Independently recomputed against the live data before trusting it -
  matched the plan's own count exactly this time. New words: `grunter`,
  `milkfish`, `mullet`, `emperor` (real Lethrinidae, distinct from the
  Lutjanidae `snapper` bucket despite Red Emperor's own confusingly
  overlapping name), `hake` (2 members, real Merlucciidae, distinct
  from `cod`'s Gadidae the same way `wahoo` earned its own word),
  `kingklip`, `wreckfish` (real Polyprionidae, distinct from `grouper`'s
  Serranidae), `roughy`, `cardinalfish`, `grenadier`.
- **Mozambique gates `mid` and `deep` both behind a boat rental**,
  computed against the real 77-fish roster: 25 of 77 (32.5%)
  shore-reachable, sitting almost exactly between Osaka Bay's 28% and
  Key West's 31.5% - the dual-gate pattern confirmed a third time.
  `boat_rental_cost: 120` and `travel_fee_same_tier`/
  `travel_fee_up_tier` (60/220) copied directly from both existing
  ocean venues.
- **Mozambique is the third real location with a genuine paid
  `unlock_cost`** (85, the user's own figure), after Osaka Bay (45) and
  Key West (75).
- **No new junk** - the 10 universal junk items already apply
  everywhere.

**Verified** with 596/596 in `tools/self-test.mjs` - one new group,
"Mozambique" (the location and its three depths; all 77 fish naming it,
including all 26 reuses; every fish's own required depth actually
offered there; the dual mid+deep boat gate; a real `rentBoat()` call; a
real `unlockLocation`/`travelToLocation` call against Mozambique's own
genuine 85 unlock_cost, the third real venue this mechanism applies to;
the 10 new family words; the six genuinely deep-only fish clearing the
8lb floor; a dedicated check confirming all five Burbot-trap-widened
fish actually needed widening; a blanket dusk-alongside-night guard,
specifically confirmed on Dusky Kob; the Sailfish and Alfonsino
renames; confirmation that the rejected King Mackerel and Black
Scabbardfish reuses were actually rejected, not just described as
rejected, and that Silver Scabbardfish was reused in Black
Scabbardfish's place; confirmation that Deepwater Stingray and
Indo-Pacific Conger landed in their researched-correct locations and
depths) - plus two milestone checks widened from Key West's 10/9
rosters to the real, larger big_game (13) and monster (11) rosters. The
existing catalog-wide "every big_game/monster fish lists deep" guard
needed no code change, since it already reads the live catalog rather
than a fixed list - and this time passed on the first run, since every
new big_game/monster fish was built with `deep` in its depth list from
the start rather than needing a fix afterward. Every new or changed
check confirmed load-bearing by breaking it and watching it fail for
the right reason. `check-content.mjs` clean (0 errors, same 3
pre-existing `glow` warnings; no repeat of Key West's unreachable
`min_line_lb` bug, since every proposed value was checked against the
achievable 114lb maximum before implementation) on the widened catalog
(293 fish, 14 junk, 313 catchable total, 15 locations). `coverage.mjs`
showed the new-player-reach number correctly unchanged at 11.
`simulate.mjs` at the unchanged default opening landed in the same band
as before; `simulate.mjs --location=mozambique` on the starter setup
(Worm bait) showed a genuinely healthy spread immediately - Grey
Mullet, Blacktail, Cape Stumpnose, Hottentot and more - no second pass
needed. A direct `filterCatchables` check against each of the 77 fish's
own listed requirements confirmed all genuinely catchable. A real
Playwright browser check from `file://` confirmed the whole loop live:
the actual Travel UI showed "Mozambique" locked with "Unlock for 85"
and unlocked/travelled correctly through the real button; a shore pass
with the starter setup showed the right shallow species including the
newly-corrected Indo-Pacific Conger; a boat pass with a `heavy`-tier
rod showed a wide, correct mix of mid- and deep-tier fish including
every giant (pool inclusion only checks a rod's *minimum* floor, not
its maximum); and swapping to a `monster`-tier rod correctly dropped
everything under its 60lb floor while showing both Black Marlin and
Great White Shark - confirmation, not discovery, that the depth-reach
rule held this time. No console errors, no 360px overflow.

## Phase 52 — built

New Zealand: the tenth real venue, and the fourth of six planned
ocean-tier ones (Osaka Bay, phase 49; Key West, Florida, phase 50;
Mozambique, phase 51). The raw 45-entry list cleaned up to **33 new
fish + 9 reuses = 42 total**, after resolving three internal
duplicates in the user's own list: Swordfish/Broadbill (the same fish
under two names, resolved to a single clean reuse) and Bluenose and
Gemfish (each listed once under Off Shore and once again under Deep,
merged into one multi-depth fish apiece rather than shipped twice).
This is the cleanest phase yet by a wide margin - every load-bearing
claim in the research held up under direct verification with **zero
corrections needed**, a first among the four ocean venues (Key West
needed an 11-fish rarity-inflation fix; Mozambique needed 4 minor
rarity-band fixes), and the full verification suite - self-test,
check-content, coverage, simulate, the direct `filterCatchables`
diagnostic, and a real Playwright browser pass - found nothing to fix
either.

- **Three of the user's own pre-flagged "verify before reusing"
  candidates turned out to be real species mismatches**, the same
  class of error this catalog has now caught at every prior ocean
  venue. All three already-shipped fish are real, correctly-identified
  species - just not for this coast. `deepwater_cardinalfish`
  (*Epigonus idai*) is documented endemic to Mozambique, "known from
  nowhere else" - resolved instead to the genuinely New Zealand-wide
  **Black Cardinalfish** (*Epigonus telescopus*, confirmed EEZ-wide at
  300-1100m, living past 100 years). `softhead_grenadier`
  (*Malacocephalus laevis*) is a different genus entirely from the
  *Coryphaenoides* the source list actually asked for - resolved to
  **Serrulate Grenadier** (*Coryphaenoides serrulatus*), the
  shallowest-occurring and best dual-range-documented (New Zealand plus
  southern Australia) of three real candidates researched.
  `gulper_shark` (*Centrophorus granulosus*) has only a broad,
  non-New-Zealand-specific circumglobal range on FishBase - resolved
  instead to **Leafscale Gulper Shark** (*Centrophorus squamosus*),
  New Zealand's own QMS-managed deepwater shark, specifically confirmed
  at 600-1000m in New Zealand waters. None of the three replacements
  reuse the existing fish; all three do reuse its family word, since
  the bucket-level taxonomy still holds.
- **A fourth, mirror-image confirmation rather than a correction.** The
  source list separately named "Hapuku/Groper (*Polyprion
  oxygeneios*)" and "Bass (*Polyprion americanus*)" as two distinct
  entries. Both are real, distinct, well-documented species. The
  already-shipped `wreckfish` is *P. americanus* - and its own existing
  `_note_size`, written at Mozambique, already cites an IGFA record
  from Ranfurly Bank, New Zealand, which turned out to make this
  phase's own reuse case for us. Reused cleanly for "Bass," no rename
  needed. True Hapuku (*P. oxygeneios*) is a genuinely new fish, New
  Zealand being its real, well-documented core range (New Zealand
  all-tackle record 68.0kg/149.9lb, species documented to
  100kg/220.5lb).
- **All nine reuses were clean appends - no renames, no depth-widens
  needed, the simplest reuse set of any ocean venue yet.** Yellowtail
  Kingfish, Blue Shark, Skipjack Tuna, Albacore Tuna, Orange Roughy
  (New Zealand is arguably this species' single best-documented real
  range, ahead of even Mozambique's), Grey Mullet and Alfonsino
  (`kinmedai`, already renamed away from a Japan-specific name at the
  Mozambique phase specifically because it also occurs off Mozambique -
  New Zealand is its third home with zero further edit) all simply
  gained `new_zealand`. Swordfish gained only `new_zealand`, per its
  established no-depth/night-only ownership-exclusivity gate - confirmed
  untouched.
- **A real "Burbot-trap" catch, checked before implementation rather
  than discovered after.** Four small deepwater fish - Black Oreo,
  Spiky Oreo, Serrulate Grenadier, Black Cardinalfish - sit under the
  `heavy` rod tier's 8lb `min_fish_lb` floor; all four widened to
  `mid, deep` before implementation, disclosed plainly as catchability
  compromises rather than certain biology, the same treatment
  Mozambique's own catshark and grenadier widens got. Red Cod's real
  weight (up to 3kg/6.6lb) also sits under the floor, but this was
  never actually at risk - it was placed at `mid, deep` on real biology
  grounds from the start (a genuine inshore-to-shelf species), not
  deep-only, so the floor never applied. Three genuinely deep-only new
  fish (Smooth Oreo, Leafscale Gulper Shark, Basketwork Eel) all clear
  the floor with real margin.
- **Two new fish cross 300lb, both correctly built with `deep` in their
  own depth list from the first draft, verified programmatically
  before implementation.** Southern Bluefin Tuna's real IGFA
  all-tackle world record - 382lb 12oz, caught off White Island, New
  Zealand, in 2022 - clears `extra_heavy`'s 300lb ceiling and needs
  `big_game`; it is IUCN Critically Endangered, one of the most
  overfished tuna species alive. Shortfin Mako Shark's real record
  (1,221lb, Chatham, Massachusetts, 2001) clears even `monster`'s
  1200lb ceiling, capped at 1190lb with the same disclosure treatment
  as Sixgill Shark's, Black Marlin's and Great White Shark's records.
  `big_game` grows from 13 fish to 14; `monster` grows from 11 to 12.
- **10 new family words**, more than Mozambique's 10 for a smaller
  new-fish count (33 vs. 51) - a direct, honest consequence of New
  Zealand's cold-temperate fauna sharing almost nothing with this
  catalog's existing tropical-reef and warm-pelagic buckets. Three
  genuine "cod"-shaped common-name traps caught along the way, the same
  class Hake was split out from at Mozambique: Blue Cod (real family
  Pinguipedidae, not Gadidae) earns `grubfish`; Red Cod (real family
  Moridae) earns `morid`; Ling (real family Ophidiidae, wholly
  unrelated to the Northern Hemisphere's *Molva*-genus Ling) earns
  `cusk_eel`. Two real modern-taxonomy family matches let several
  species share one word apiece rather than mint separate ones:
  Tarakihi, Blue Moki and Trumpeter (genera *Nemadactylus*,
  *Latridopsis*, *Latris*, all reclassified into family Latridae by a
  2019 taxonomic revision) share `trumpeter`; Bluenose and Blue Warehou
  (both Centrolophidae) share `warehou`; the three Oreo dories (Smooth,
  Black, Spiky - distinct genera, one real family, Oreosomatidae) share
  `oreo`; John Dory and Lookdown Dory (both true dories, order
  Zeiformes) share `dory`; Rig and School Shark (both Triakidae
  houndsharks, ecologically and taxonomically distinct from the game's
  existing apex-shark bucket) share `houndshark`. Kahawai gets its own
  singleton word for the real, New Zealand/Australia-only family
  Arripidae, the same class of call as `wahoo` and `kingklip`.
  Independently recomputed against the live data before trusting it:
  10 exactly.
- **New Zealand gates both `mid` and `deep` behind a boat rental**,
  computed against the real 42-fish roster: 11 of 42 (26.2%)
  shore-reachable (the 10 Shore-tier fish plus Swordfish, which carries
  no depth restriction at all) - noticeably lower than Osaka Bay's 28%,
  Key West's 31.5% and Mozambique's 32.5%, a direct, honest consequence
  of the user's own raw list having a smaller Shore-tier share (10 of
  45, ~22%) than any prior ocean venue's, not a design correction.
  `boat_rental_cost: 120` and `travel_fee_same_tier`/
  `travel_fee_up_tier` (60/220) copied directly from all three existing
  ocean venues.
- **New Zealand is the fourth real location with a genuine paid
  `unlock_cost`** (45, the user's own figure, matching Osaka Bay's),
  after Osaka Bay, Key West (75) and Mozambique (85).
- **No new junk** - the 10 universal junk items already apply
  everywhere.

**Verified** with 610/610 in `tools/self-test.mjs` - one new group,
"New Zealand" (the location and its three depths; all 42 fish naming
it, including all 9 reuses; every fish's own required depth actually
offered there; the dual mid+deep boat gate; a real `rentBoat()` call;
a real `unlockLocation`/`travelToLocation` call against New Zealand's
own genuine 45 unlock_cost, the fourth real venue this mechanism
applies to; the 10 new family words; the three genuinely deep-only
fish clearing the 8lb floor; the four Burbot-trap-widened fish
confirmed as actually needing it; a blanket dusk-alongside-night
guard; confirmation that Cardinalfish, Grenadier and Deepwater Shark
resolved to New Zealand-specific species rather than reusing the
Mozambique/Key West originals; confirmation that Hapuku is genuinely
distinct from the reused Wreckfish; confirmation that Bluenose and
Gemfish were merged rather than duplicated; Swordfish confirmed
untouched) - plus two milestone checks widened from Mozambique's 13/11
rosters to the real, larger big_game (14) and monster (12) rosters.
The existing catalog-wide "every big_game/monster fish lists deep"
guard needed no code change and passed on the first run, since both
new fish crossing 300lb were built with `deep` in their depth list
from the start. Nine new and changed checks were each confirmed
load-bearing by breaking them one at a time and watching them fail for
the right reason, then restoring. `check-content.mjs` clean (0 errors,
same 3 pre-existing `glow` warnings) on the widened catalog (326 fish,
14 junk, 346 catchable total, 16 locations). `coverage.mjs` showed the
new-player-reach number correctly unchanged at 11. `simulate.mjs` at
the unchanged default opening landed in the same band as before;
`simulate.mjs --location=new_zealand` showed a healthy shore spread
across three different starter-appropriate baits (Worm, Shrimp, Cut
Bait), each surfacing a different, correct slice of the shallow
roster. A direct `filterCatchables` diagnostic against all 42 fish's
own listed requirements confirmed every one genuinely catchable under
its own listed depth, time and bait tags. A real Playwright browser
check from `file://` confirmed the whole loop live: the actual Travel
UI showed "New Zealand" locked with "Unlock for 45" and unlocked and
travelled correctly through the real button; a shore pass with Shrimp
bait showed Sand Flounder, Red Gurnard, Snapper and School Shark; a
boat pass with a `heavy`-tier rod and Cut Bait showed Bluenose and
Hapuku / Groper both reachable in deep water; a `monster`-tier rod
with Minnow bait showed Southern Bluefin Tuna, and the same rod with
Cut Bait showed Shortfin Mako Shark - both of this phase's new
endgame-tier fish confirmed live on the first try. No console errors,
no 360px overflow.

## Phase 53 — built

**Journal and Fish-screen readability pass, plus the `glow` warnings.**
Asked for directly after play-testing: the Journal opened on a wall of
"0 of 2" family rows, repeated itself in a "By venue" panel, and made
you scroll through every venue's "?????" cards; the Fish screen's "What's
out there" gave away the true odds of things never caught, and its "Show
what you're missing" listed what was missing everywhere.

- **`glow` removed from Walleye, Moonlit Gar and Swordfish.** No bait,
  lure or rig ever supplied it, and every one of the three kept other
  working tags, so bait tags being any-match (`js/engine/filter.js`)
  means no catch odds changed. `check-content.mjs` now reports 0
  warnings, and a new self-test keeps an unsupplied bait tag from
  creeping back in unnoticed.
- **Journal has two tabs, Venues (first) and Collection**, using the
  same `makeChipRow` the Shop and Livewell use. Collection only lists a
  family once something in it has been caught; an empty save gets one
  friendly line instead. The "By venue" panel is gone.
- **Venues are folders.** Each is a tappable header (arrow, name, "You
  are here", "X of Y fish found — Mastered") with Open all / Close all.
  Only the venue you are standing at starts open, and travelling opens
  the new one. Open state is screen state, never saved.
- **Venue order: visited first, A to Z, then a "Places you haven't
  fished yet" divider, then the rest A to Z.** "Visited" is
  `hasVisitedLocation` - here now, cast here (`castsAtLocation`), or a
  journal catch recorded here for older saves. A fish caught at one
  venue that also lives at another never marks that other one visited.
- **A real gap found while building it:** Sawmill Creek (the starting
  venue) and Cattail Creek have no fish of their own - everything there
  is an everywhere item - so `groupCatchablesByLocation` never gave them
  a section at all. It now takes an optional `everywhereInEachVenue`
  flag; the Journal passes it, so every venue folder holds everything
  that can turn up there and the separate "Anywhere" group is dropped
  from this screen. The default behaviour (and its existing tests) is
  unchanged.
- **"What's out there" is now the player's own history at this venue**
  (`computeCatchHistoryAtLocation`, built from the `conditionsSeen`
  every catch already records - no save change, old saves show their
  whole history). Percent is each thing's share of your catches here,
  so rows add to 100%; misses and lost fish never reach the journal.
  "Unique catches: X of Y" sits in the corner, Y being everything
  (fish, junk, special) that can turn up here
  (`listCatchablesAtLocation`). "Show what you're missing" and the
  per-depth preview chips are gone; the gear-only warnings (rod can't
  reach, boat needed, nothing matches this setup) stay.

**Verified** with 620/620 in `tools/self-test.mjs` - ten new checks,
each confirmed load-bearing by breaking the code it guards and watching
it fail. `check-content.mjs` clean with 0 errors and 0 warnings. A real
Playwright check from `file://` at 360px and 1200px: a new save opens
the Journal on Venues with Sawmill Creek on top and open and every other
venue shut; open/close, Open all/Close all and filters all work;
Collection shows only the empty line, then exactly the caught families;
the Fish screen shows "Unique catches: 0 of 16" with an empty list, then
"Stray Minnow ×3 75%, Old Boot ×1 25%, 2 of 16" after four catches. No
console errors, no horizontal overflow.
