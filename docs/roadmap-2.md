# Fish Happens — Roadmap 2: the backpack, the world, and the catch

## Context

The 18 phases in `docs/roadmap.md` are finished and merged. Playing the result
exposed two separate problems.

**The screens got clunky as the game grew.** The Gear screen is one flat list in
acquisition order — rods, reels, lines and lures all interleaved — so finding a
particular rod means scrolling past everything else. It does not feel like a
backpack. The Shop shows every upgrade tier at once, including ones already bought
and ones still locked, so you cannot tell at a glance what you have upgraded. The
Livewell shows fish as plain text while the Journal and Trophy wall both show real
fish art, so the same fish looks like two different things depending which screen
you are on.

**The game has no long arc.** Everything is available almost immediately, size is a
flat three-line formula that ignores which species it is, gear never wears out,
travel is free, and catching a fish for the 200th time plays exactly like the
first. There is nothing to master and nowhere to go.

This roadmap fixes the screens first, then builds the missing arc: a world of four
tiers you climb, gear that wears out and has to be re-earned, a size system where a
genuinely huge fish is a once-in-a-lifetime event, and a familiarity system that
rewards fishing the same water until you know it cold.

**Deliverable:** a new `docs/roadmap-2.md` written into the repo in Phase 19, then
the phases below built one at a time — each its own branch, PR and merge, exactly
as Phases 8–18 were.

## Decisions already settled

| Decision | Choice |
|---|---|
| Build order | Screens first, then mechanics, then world content |
| Saves | Fresh starts acceptable — **no migration steps needed** |
| Final world size | 300–500 fish eventually: ~4 per creek, ~9 per river, ~20 per lake, the bulk in the oceans |
| Durability | Rods/reels wear slowly, lines faster, scaled by gear rarity. Lures/tackle can be lost on a failed fight. A snapped line takes its terminal tackle with it |
| Size band names | Their own vocabulary — **never** the rarity words, not even in config |
| Hints | The paid hint system is **removed**. Everything is earned by catching |
| Trophy wall | Per tier: creek 1, river 2, lake 5 (→8), ocean 10 (→20). Each extra slot dearer than the last |
| Rod minimum | A fish whose maximum weight is under the rod's minimum simply does not bite |
| Tackle boxes | Sold at every venue. **Price is the only gate** — no hard tier lock |

---

## Two shared channels, built once

Four features want to push the size roll up (world record on the wall, familiarity,
venue mastery, mounted-fish bonuses) and four want to permanently raise one
species' sale price. Built as they arrive, that means editing `roll.js` and
`economy.js` four times each. Instead:

- **`rollModifiers`** — one argument threaded from `resolveCatch` into `rollSize`,
  added in Phase 22. Later features add a term, not a rewrite.
- **`computeSpeciesBonus(store, gameState, catchable)`** — one permanent
  `speciesBonusMultiplier` in `computeSellPrice` (one local, one product term, one
  returned field, one `makeStatRow`), added in Phase 30. Later features add a line
  inside that one function.

---

# Group A — the screens

No new mechanics. These land first so everything after is built on organized
screens rather than retrofitted onto messy ones.

### Phase 19 — The backpack

- Group owned gear by type using `entry._storeName` (already set on every entry in
  `js/data/content.js`), ordered by `SETUP_SLOTS` (`js/data/manifest.js`). Section
  header per type with a count — **counts, not caps**, because `inventory.gear` is
  one shared pool for rods/reels/lines/lures/tackle.
- Chip row to jump to a type, reusing the existing `.chip` / `.chip-on` CSS.
- "Equipped" tag on cards, reusing the existing `.tag-here` style.
- Bait grouped the same way, kept in its own block (it is stored as stacks with
  `usesRemaining`, not as instances).
- **Livewell cards get fish art** — copy the `catchable.type === "fish" ?
  makeFishArt(...) : makeSilhouette(...)` line the Journal and Trophy wall already
  use. Safe by construction: art is only ever drawn for caught fish.
- **Gear stats surfaced** on the setup summary and slot dropdowns. Everything
  needed is already printed by `describeGearStats`; this is presentation only.
- Add `makeChipRow` and a section-header helper to `js/ui/dom.js` — the chip
  pattern is currently copy-pasted across three screens.

Files: `js/ui/view-gear.js`, `js/ui/view-livewell.js`, `js/ui/view-fishing.js`
(`makeSetupSummary`), `js/ui/dom.js`, `css/components.css`, plus `docs/roadmap-2.md`.

## Phase 19 — built

- **The backpack.** The Gear screen sorts what you own into one labelled
  compartment per gear type — Rods, Reels, Lines, Bait, Lures, Tackle — each
  with a header and a count, and a chip row to jump straight to one. Within a
  compartment the order is deliberate: what is on the rod first, then the best
  of what is spare, then alphabetically, instead of the acquisition order it
  used before. A compartment you own nothing of says so rather than vanishing,
  because an empty pocket is still information.
- **Bait sits with everything else**, even though it is a different inventory
  store underneath, because to the player it is just another thing in the bag.
  The two capacities are shown together at the top instead of being buried in
  two separate panel titles.
- **"Equipped" on the card.** Which rod is actually on the rod was previously
  only visible in the dropdowns at the top of the screen; now the card carries
  a tag and an accent border, so you can see it without scrolling back up.
- **The dropdowns compare rather than just list.** Each option carries the one
  number you would actually choose on — `Medium Spinning Rod (holds 15 lb)`,
  `8lb Monofilament (8 lb, visibility 4)`, `Plastic Spincast Reel (drag 8 lb)`.
  Picking between two rods no longer means closing the dropdown to go and read
  their cards.
- **The livewell shows the fish.** Livewell cards now draw the same art the
  journal and trophy wall use, so one fish looks like one fish everywhere
  instead of being a picture in two places and a line of text in the third.
  Junk keeps its plain silhouette, matching what the trophy wall already did.
- **`makeChipRow` and `makeSectionHeader` moved into `js/ui/dom.js`**, and the
  Shop, Journal and Livewell were switched over to them. The chip-building
  pattern had been copy-pasted into three screens; it is now written once.

**A bug caught by the 360px check, not by reading the code:** putting stats
into the dropdown labels made the longest option wider than a phone screen, and
`.field-grid` was a bare `1fr` grid. A grid track's minimum is its content's
minimum by default, and a `<select>` is as wide as its widest option — so the
longer labels pushed the entire screen sideways by 8px. Fixed properly, at the
layout rather than by shortening the labels: `minmax(0, 1fr)` tracks,
`min-width: 0` on the field, and a real `width`/`max-width` on `.field-input`,
which also let a now-redundant duplicate width rule be deleted. The closed
dropdown truncates a long option; opening it still shows the whole thing.

**Verified** with 242/242 in `tools/self-test.mjs`, a clean
`tools/check-content.mjs`, and a real-browser pass: every compartment rendering
with the right count, duplicate gear still grouping as `x3`, the equipped item
sorted first and tagged in each compartment, chip filtering down to a single
compartment, an owned-nothing compartment showing its empty line, fish art and
junk silhouettes both drawing correctly in the livewell, the Shop and Journal
chips still switching after being moved onto the shared helper, and a 360px
sweep that enumerates every element crossing the viewport edge — zero.

### Phase 20 — The shop, tidied

**The problem, precisely.** The Storage tab rendered all ten upgrades at once,
with the four families interleaved in file order. Most of those cards were not
actionable: owned ones dimmed with no button, and locked ones just said "Needs
the Shoulder Gear Bag first." The four ladders in `data/upgrades.js` are:

| Family | Ladder |
|---|---|
| gear | tackle_tray 350 → gear_bag 1200 → rolling_gear_case 4000 |
| bait | bait_cooler 300 → aerated_bait_tank 1500 |
| livewell | bucket_and_stringer 450 → portable_livewell 1800 → insulated_hauler 5500 |
| display | wall_mounts 900 → glass_display_case 3200 |

- `describeUpgradeChain(store, gameState, storeName)` in `js/game/shop.js`
  returns `{ tiers, ownedCount, nextUpgrade }` by walking the family's
  `requires_upgrade` links from the root, so tier order is derived rather than
  authored a second time.
- The Storage tab becomes four sections, one per family, each a
  `makeSectionHeader` reading "Gear space — 2 of 3 bought", with a card for
  only the next unbought tier.
- The section switch becomes data-driven, so a Boats tab later is one array
  entry instead of a fourth branch.
- Boxes and bait get the same section-header treatment for visual consistency;
  their contents are untouched.

Files: `js/game/shop.js` (`describeUpgradeChain`), `js/ui/view-shop.js`,
`tools/node-environment.mjs`, `tools/self-test.mjs`.

## Phase 20 — built

- **`describeUpgradeChain`** walks a family's `requires_upgrade` links from its
  root rather than trusting file order. Two pieces of defensiveness went in
  because this reads straight from designer-facing content: a step limit so a
  `a → b → a` cycle cannot hang the walk (the validator's
  `upgradeCannotRequireItself` only catches direct self-reference, not a
  longer loop), and any upgrade the walk never reaches — an orphan, or the
  second half of a fork where two tiers both require the same one — gets
  appended at the end instead of silently vanishing from the shop.
- **The Storage tab is four sections now**, one per family (gear, bait,
  livewell, display — named "Gear space", "Bait stacks", "Livewell", "Trophy
  wall" to match the wording already used on the screens that spend those
  slots), each a header reading "N of M bought" with a card for only the next
  tier worth buying. A finished family shows "Fully upgraded. Nothing left to
  buy here." instead of nothing, so the tab still reads as a checklist of four
  things rather than three sections and a gap.
- **The section switch is data-driven.** `sections` now carries a `render`
  function per entry (`renderTackleBoxesSection`, `renderBaitSection`,
  `renderStorageSection`), replacing the `if / else if / else` chain — a
  future Boats tab is one array entry away.
- **Boxes and bait picked up the same section-header treatment** for visual
  consistency across all three tabs, matching the backpack compartments from
  Phase 19. Their cards, sorting and logic are untouched.
- Deliberately not touched: tackle box pricing (Phase 33 rebalances that
  properly), and no new validator check for broken upgrade chains — the UI's
  own defensiveness covers it without extending `buildValidationContext` to
  carry sibling entries.

**Verified** with 9 new tests in `tools/self-test.mjs` (251/251 passing
overall) — the chain walk against the real content, ownership progressing
tier by tier, an empty chain for a family that doesn't exist, and two
synthetic-content edge cases (a `requires_upgrade` cycle, and a fork where two
tiers require the same parent) proving the walk survives bad data rather than
hanging or dropping an upgrade. A clean `tools/check-content.mjs` and a 30-day
simulation. In a real browser: all three tabs screenshotted and reviewed;
buying a tier through the actual button moved its section's count and card to
the next tier; finishing a family via `buyUpgrade` in sequence showed the
"Fully upgraded" line with no card; `prefers-reduced-motion` collapses
correctly; no overflow at 360px on any of the three tabs.

### Phase 21 — The journal, by venue

**Current facts.** 4 locations exist (`lake_pier`, `river_bend`, `salt_jetty`,
`offshore_wreck`), in `store.lists.locations` in ascending `unlock_cost` order —
already a natural ladder, kept as the grouping order rather than alphabetised.
Of the 54 fish, exactly 2 (`stray_minnow`, `golden_shiner`) have no
`requires.locations` at all. Junk and special items can be location-bound too —
4 of 12 junk and 2 of 6 special entries have a `locations` list, so venue-binding
is not a fish-only concept in the data even though venue *completion* only
counts fish.

- `computeCompletionByLocation(store, gameState)` (`js/game/journal.js`) — one
  row per venue: `{ locationId, locationName, total, caught }`. Walks
  `store.lists.fish` only — junk and special never count toward a venue's total,
  or "have you cleared this venue" stops meaning anything. A fish with no
  `requires.locations` counts toward *every* venue's total, the same rule the
  old free-hint gate used to earn its hint from any location.
- `groupCatchablesByLocation(store, catchables)` — for the journal *list*, so it
  includes every type. A catchable listing 2+ locations appears in each of those
  sections; a catchable with no location requirement goes into one trailing
  "Anywhere" section instead of being repeated into every venue.
- `renderJournalScreen` groups by venue for every filter except "Catchable now",
  which stays flat — it is already scoped to one venue, so a venue header on a
  single-venue list would be noise. A new "By venue" panel under "Collection"
  gives the same numbers up front, before scrolling into any section.
- **Remove the paid hint system entirely** — `HINT_ORDER`, `describeHint`,
  `listHintsFor`, `hintsRevealedFor`, `freeHintIsEarned`, `nextHintCost`,
  `revealNextHint`, `revealedHintsFor`, the `journalHints` state, and the
  `journal` block in `data/game_config.js`. `makeUnknownCard` shrinks to a
  silhouette, "?????", and "Not caught yet" — venue grouping is the replacement
  for "where does it live". The unknown card stays family-blind, now simply
  because catching is what earns identification everywhere else in the game.
- `castsAtLocation` / `recordCastAtLocation` are kept exactly as they are —
  Phase 30/32 will read this history for familiarity and venue mastery.

Files: `js/game/journal.js`, `js/game/state.js`, `data/game_config.js`,
`js/ui/view-journal.js`, `js/ui/fishart.js` (comment only), `css/components.css`,
`tools/node-environment.mjs`, `tools/self-test.mjs`.
**Unblocks Phase 32.**

## Phase 21 — built

- **The journal groups by venue.** `computeCompletionByLocation` and
  `groupCatchablesByLocation` are the two new functions, both plain data
  transforms with no DOM, so both are directly reachable from
  `tools/self-test.mjs`. Every filter except "Catchable now" now renders one
  `makeSectionHeader` per venue ("Municipal Lake Pier — 1 of 24 found") followed
  by that venue's cards, instead of one flat list. The header's count always
  comes from `computeCompletionByLocation` regardless of which filter narrowed
  the visible cards, so it means the same thing whether you're looking at All or
  just Junk. "Catchable now" is left exactly as it was — it's already scoped to
  wherever you're currently standing, so a venue header on a single-venue list
  would just be noise.
- **A new "By venue" panel** sits under the existing "Collection" panel, giving
  the total fish count at every venue at a glance, before scrolling into any
  section - matching the plain family breakdown "Collection" already gave.
- **A catchable good for more than one venue shows up in each of those
  sections** - the same fish really can turn up in both places. A catchable
  with no location requirement (2 fish, 8 junk, 4 special) goes into one
  trailing "Anywhere" section instead of being repeated into every venue.
- **The paid hint system is gone.** `HINT_ORDER`, `describeHint`,
  `listHintsFor`, `hintsRevealedFor`, `freeHintIsEarned`, `nextHintCost`,
  `revealNextHint`, `revealedHintsFor`, the `journalHints` save field, and the
  entire dead `journal` config block in `data/game_config.js` are all deleted.
  `makeUnknownCard` is now four lines of content: a silhouette, "?????", and
  "Not caught yet" - venue grouping replaced "where does it live", and
  everything else was earned by money, which no longer exists as a mechanic
  here. The card stays family-blind exactly as before; `js/ui/fishart.js`'s
  comment explaining why was updated to stop citing the hint system that no
  longer exists.
- `castsAtLocation` / `recordCastAtLocation` were left untouched - `cast.js`
  still records a cast at the player's location every time - since a later
  phase's familiarity and venue-mastery systems will read this history. Only
  its one consumer, the free-hint gate, went away.
- The now-orphaned `.hint-row` CSS rule was deleted along with its only caller.

**Verified** with 11 new tests in `tools/self-test.mjs` (246/246 passing overall
- 251 minus the 16 hint-specific checks removed, plus these 11) covering the
venue-order and fish-only-total rules for `computeCompletionByLocation`, and for
`groupCatchablesByLocation`: a multi-venue fish landing in each of its sections,
a no-venue fish landing in one trailing "Anywhere" group, empty sections being
left out, and section order matching `store.lists.locations`. A clean
`tools/check-content.mjs`, a 30-day simulation, and a repo-wide grep confirming
zero remaining references to any removed hint function. In a real browser: the
"By venue" panel and per-venue section headers screenshotted and reviewed, the
unknown card confirmed to show no hint row and no "Ask around" button anywhere,
the "Still missing" filter confirmed to keep the same venue grouping and the
same header counts as "All", "Catchable now" confirmed to render its old flat
single list with zero section headers, no overflow at 360px, and
`prefers-reduced-motion` rendering correctly (nothing new animates this phase).

---

# Group B — the catch foundation

### Phase 22 — How big is it

The heart of the redesign, and the riskiest phase in this plan.

- `size_lb.max` becomes the **reference maximum**, and bands are **fractions of the
  min..max span**. Your 12 lb example is exactly a fish with `min: 5, max: 12`:
  ordinary 0–0.43, then progressively rarer bands, top normal band 0.97–1.0, world
  record above 1.0. **This needs zero changes to any of the 54 existing fish.**
- **Roll band-first**: pick the band from weighted odds, then roll uniformly inside
  it. Do not try to hit five band targets by tuning one exponent — it cannot be done
  reliably, and band-first makes the escalation rule trivial and testable.
- Bands are named **by fraction in config**, translated to display words only in the
  UI. If the config literally says `"legendary"`, someone will eventually index
  `difficultyTiers` with it — that field already carries six live meanings.
- A top-band roll triggers a second dice; chaining pushes higher; chaining again
  goes past the reference maximum. **The streak is per species**, stored on that
  fish's journal entry and reset by any non-top roll of that species — a global
  streak would let you farm minnows and cash it on a marlin.
- **Delete the flat 3% trophy roll** (`catch.trophy_chance` /
  `catch.trophy_min_fraction`) in the same commit. It currently decides "trophy"
  *before* the size is known and has **zero economic effect** — it only prints a tag.
  Keep `bonuses.trophy_min_fraction`, which is a real market threshold.
- **Uncap `computeSizeMultiplier`**, which clamps at fraction 1 today. Without this,
  a 12.3 lb world record sells for exactly what a 12.0 lb fish does and the headline
  feature pays nothing. Also handle >100% in the journal size bar.
- Add the `rollModifiers` channel.
- **Extend `tools/simulate.mjs`** to print the realised band distribution. It
  already tracks trophy rate and biggest catch. Tune against ~100k measured casts,
  not intuition — this is the one phase where passing tests means nothing.

Files: `js/engine/roll.js`, `js/engine/catch-engine.js`, `js/game/economy.js`,
`data/game_config.js`, `js/ui/view-journal.js`, `js/ui/view-fishing.js`,
`js/ui/view-livewell.js`, `tools/simulate.mjs`, `tools/self-test.mjs`.

## Phase 22 — built

- **Bands, exactly as sketched.** `size_lb.max` is the reference maximum;
  `catch.size_bands` in `game_config.js` lists five bands (`typical`, `solid`,
  `big`, `huge`, `giant`), each a `max_fraction` of the species' own min..max
  span plus an `odds_weight` for the band-first roll. Zero changes to any of
  the 54 fish - the same bands apply to every species, only the pounds they
  translate to differ.
- **A real correction from the plan sketch, caught while implementing rather
  than after:** the plan described the escalation streak as "stored on that
  fish's journal entry, reset by any non-top roll" - persistent, cross-catch
  state. Re-reading the original request against that design, the escalation
  is actually one chain of dice flips deciding how big *this one fish* is,
  entirely within a single `rollSize()` call - not something tracked between
  catches. Building it that way needed no new journal or save-file state at
  all, which is why `js/game/journal.js` and `js/game/state.js` never
  appear in the file list above despite being in the original plan. Simpler,
  and one whole category of bug (stale streak state surviving between
  sessions, a streak desyncing from what actually happened) never existed to
  begin with.
- **The escalation mechanic** (`rollEscalation` in `roll.js`): a `giant` roll
  gets one more roll of the dice at `catch.size_escalation_chance` (12%).
  Usually nothing - the size stands as rolled, somewhere in the giant band.
  On a success, that same-width window slides one step further out and the
  dice rolls again. Each extra link is exactly as unlikely as the last, so a
  chain long enough to beat the reference maximum - a **world record** - is
  possible but genuinely rare, and a *deep* chain (what makes a record "far
  above" the max, not just barely over it) is rarer again by the same
  compounding.
- **`isTrophy` is redefined, not replaced.** It used to be a flat 3% coin
  flip decided *before* the size was known, with zero economic effect - it
  only printed a tag. It's now true whenever the band reached is `giant` or
  the roll escalated past it, so the existing Trophy tag, the existing
  `trophy` sound, and every place that already read `isTrophy` kept working
  with no changes. A new `isWorldRecord` flag rides alongside it (a world
  record is always also a trophy) and gets its own "World Record" tag next
  to Trophy wherever a catch is shown - the outcome card, the livewell, the
  trophy wall.
- **`computeSizeMultiplier`'s upper clamp is gone.** A world record now
  genuinely sells for more than a fish that merely reached the old ceiling,
  instead of both pricing identically.
- **The journal's biggest-catch bar** still maxes out its width at 100% -
  there's no sensible way to draw more than a full bar - but a catch that
  beat the species' known maximum gets a gold fill instead of the usual
  teal, and the caption changes from "They get up to X" (which would now be
  a lie) to naming it a world record.
- **No band label is shown to the player yet.** A band only carries `id`,
  `max_fraction` and `odds_weight` in config - not a display `label` - since
  nothing in this phase actually prints a band name anywhere; the Trophy and
  World Record tags already communicate "this was big" without it. Adding a
  `describeSizeBand()` translation is one line whenever a later phase
  actually wants to show "Giant Bluegill!" on screen - no reason to write it
  before it has a caller.
- **The `rollModifiers` channel** exists in `rollSize`/`resolveCatch` now
  (`{ sizeBandBoost: <number above 1> }`, scaling every band's odds except
  the first) but nothing calls it with a real value yet - familiarity, venue
  mastery and a mounted trophy wall are later phases. Adding one of them
  later is a number to compute and hand in, not a rewrite.

**Verified** with 258/258 in `tools/self-test.mjs` (17 new checks: band
config sanity, the real tuning's statistical shape over 40,000 rolls, and
deterministic mechanical correctness against small synthetic band tables -
escalation always/never firing, the safety cap against a degenerate
zero-width band, `sizeBandBoost` measurably shifting the odds, and the
uncapped price multiplier). One test was flaky on first pass - "the top band
is still a trophy with no escalation" used a giant band rare enough that 300
trials sometimes rolled it zero times, which is a sampling problem in the
test, not the game - fixed with a dedicated higher-odds table for that one
check, confirmed clean over 20 consecutive runs afterward.

`tools/simulate.mjs` now reports the realised band distribution and world
record rate. At 200,000 casts (157,967 sized catches) the measured shares -
typical 60.93%, solid 25.59%, big 9.79%, huge 3.06%, giant 0.62% - matched
the configured odds almost to the decimal, and 105 world records appeared
(0.05% of sized catches, roughly 1 per 24 days of continuous daily play at
this tuning), with a deep multi-link chain roughly 100x rarer again - the
"extraordinary once in a lifetime" case the request specifically asked for,
confirmed against real numbers rather than intuition.

In a real browser: `Math.random` and `rollSize` called directly to force a
`giant` band and an escalation past the reference maximum, confirmed
`isTrophy`/`isWorldRecord` both true, and the whole pipeline (recordCatch,
addToLivewell, the journal, the livewell card, the outcome card) checked
end to end - both tags present, correct gold bar and caption on the journal
card. No overflow at 360px on Journal, Livewell or Fish; `prefers-reduced-
motion` collapses correctly.

### Phase 23 — Gear instances (no visible change)

**The problem, precisely.** `gameState.equippedSetup[slotName]` stores a
**content id** (e.g. `"medium_spinning_rod"`) for all 6 slots, while
`gameState.inventory.gear` holds **instances** (`{instanceId, contentId}`). If you
own two identical rods, one nearly broken and one fresh, nothing can tell which one
is equipped — durability has nowhere to live. Keying wear on contentId instead would
mean selling the worn rod and buying a fresh one resets nothing, which players
notice immediately.

Ships with **no player-visible change** — the dropdown lists, sell buttons and
setup summary all look and behave exactly as before. That is what makes this phase
safe to verify: any observable difference is a bug.

- A new `contentIdForEquippedSlot(gameState, slotName)` in `js/engine/conditions.js`
  resolves an equipped slot to what it actually is. Bait passes straight through
  (it stays a content id); the other 5 slots resolve an instance id against
  `gameState.inventory.gear`. `resolveSetupGear` now takes `gameState` instead of
  the raw setup object and uses this resolver internally.
- Every place that equips a slot — `createNewGameState`, `claimEmergencyGear`, the
  Gear screen's dropdown — now stores the instance id it was given, not the content
  id. Every place that checks equip state — `isEquippedGear`, `sellGear` — compares
  instance ids.
- The one paired change needed to keep this invisible: which instance a "Sell one"
  card targets. A new `isEquippedInstance` helper lets the Gear screen prefer a
  spare over the equipped copy when both exist, so selling a duplicate never
  disturbs what's actually on the rod.
- Saved setups still store content ids (a saved rig should apply to *any* matching
  gear you own later, not one specific physical copy) — `loadSavedSetup` now
  resolves the saved content id to an owned instance at load time.
- `removeMissingContent` had to be reordered: the gear-pruning pass now runs
  *before* the equipped-setup check, so "instance sold" and "instance's content
  deleted" are both caught by one check reading the already-pruned inventory.

Files: `js/engine/conditions.js` (`resolveSetupGear`, new
`contentIdForEquippedSlot`), `js/game/state.js`, `js/game/shop.js`
(`saveCurrentSetup`, `loadSavedSetup`, `sellGear`, `claimEmergencyGear`),
`js/ui/view-gear.js` (`makeSlotDropdown`, `isEquippedGear`, `makeCompartment`, new
`isEquippedInstance`), `js/game/save.js` (`removeMissingContent`, reordered), plus
mechanical call-site updates in `js/game/cast.js`, `js/ui/view-minigame.js`,
`js/ui/view-fishing.js`, `js/ui/view-journal.js`.

## Phase 23 — built

- **Exactly as sketched, with one bug found and fixed along the way.**
  `loadSavedSetup` already *checked* ownership by content id before this phase, but
  it was writing that content id straight back into `equippedSetup[slotName]` —
  meaning loading a saved setup was quietly re-introducing the very shape this
  phase exists to remove. Fixed as part of the same edit: it now finds a matching
  owned instance and stores that instance's id.
- **`createNewGameState`'s local `addGear` closure** (distinct from the global
  `addGear(store, gameState, contentId)` in `inventory.js` — the closure exists
  because the game state object doesn't exist yet for `takeNextInstanceId` to
  number against) already returned the new instance's id; the only change needed
  was to stop discarding that return value.
- **`makeSlotDropdown`** still lists one option per owned *content* id (so the
  dropdown itself is pixel-identical), but on change it now resolves the chosen
  content id to any one owned instance of it and stores that instance's id — which
  specific physical copy doesn't matter for a dropdown pick, only for durability
  later.
- **`makeCompartment`'s sell-target logic**: previously picked whichever instance
  it met first while iterating inventory, arbitrary relative to what was equipped.
  Now it explicitly prefers a non-equipped instance, falling back to the equipped
  one only when it's the sole copy — verified by hand against "2 identical, sell
  one" (spare survives being sold, equipped one untouched) and "1 owned, sell it"
  (behaves exactly as before, including the "this is your only rod" warning).

**Verified** with 266/266 in `tools/self-test.mjs` (8 new/rewritten checks: a
fresh game equips instance ids rather than content ids, `contentIdForEquippedSlot`
resolves correctly and returns null once an instance is gone, bait still resolves
as a plain content id, `claimEmergencyGear` equips the instance it just created,
saving/loading survives owning several identical rods, selling a spare leaves the
equipped instance alone, and both halves of `removeMissingContent`'s dangling-slot
check — an instance whose content was deleted, and an instance that was simply
sold — are caught now that gear-pruning runs first).

`tools/check-content.mjs` loads clean. `tools/simulate.mjs --days=30` ran 2,305
casts with no errors, and its own CLI gear-override flags (`--rod=`, `--reel=`,
etc.) were restructured the same way — each override now finds-or-creates an
owned instance and equips that, rather than writing a content id into the slot —
and re-verified directly, including the `--rod=X --lure=none --bait=none` "setup
is invalid" path and a full valid override producing a real cast distribution.

In a real browser: confirmed a fresh game's `equippedSetup.rod` is an instance id
that resolves back to real gear; added a second identical rod directly via
`page.evaluate`, confirmed the Gear screen shows it as one card ("x2") rather than
two, sold one via the actual button, and confirmed the equipped instance survived
while the owned count dropped to 1; sold the last remaining rod through the same
button and confirmed the slot emptied; swapped rods via the dropdown and confirmed
`equippedSetup.rod` came out as an instance id, not the selected content id; and
ran a full `localStorage` save → page reload → confirmed the exact same instance
id and gear inventory came back. No console errors in any of these. No overflow
at 360px on Gear, Shop, Fishing, Journal, Livewell or More — expected, since this
phase adds no new UI text or elements.

### Phase 24 — Rod minimums

**The problem, precisely.** `min_fish_lb` on rods means "a fish whose known
maximum (`size_lb.max`) can't clear this bar never bites at all" — a hard pre-bite
pool filter, not a reduced chance. `filterCatchables` early-continues a catchable
straight to `possible` whenever its `requires` block is absent or empty
(`stray_minnow` ships exactly `"requires": {}`), so `min_fish_lb` **cannot** be a
`REQUIREMENT_CHECKS` entry — that mechanism only ever inspects keys physically
present in the *fish's own* `requires` block, and this constraint originates on
the rod, not the fish. It needs an unconditional top-level check in
`filterCatchables`, independent of the `requires` handling.

**A three-way asymmetry, not a two-way one:**
- **`min_line_lb`** (a `requires`-block field): the fish stays in the pool, bites,
  and the line snaps *during the fight* — a species property unknowable until you
  try, so hiding it up front would rob the game of one of its main discovery
  moments.
- **`max_fish_lb`** (an existing rod field): also does not filter the pool. It's a
  fight-outcome check - `findGearFailure` breaks the rod when the hooked fish
  turned out bigger than the rod is rated for, and `planFightStages` uses the same
  field to auto-land a fish well *under* the rod's rating. Both post-bite.
- **`min_fish_lb`** is the only one of the three that's a pre-bite filter -
  deliberate, since it's printed on the rod already in your hand, so hiding it
  would be arbitrary punishment rather than discovery.

Files: `js/data/schemas.js`, `js/engine/conditions.js`, `js/engine/filter.js`,
`data/rods.js`, `js/ui/view-gear.js`, `docs/adding-content.md`.

## Phase 24 — built

- **Exactly as sketched.** `buildConditionSet` gained one more gear-derived field
  (`min_fish_lb`, defaulting to 0 for no rod or a rod with nothing set), and
  `filterCatchables` gained a new top-level check right before the `requires`-block
  early return, so it runs for every catchable regardless of whether `requires` is
  present, empty, or missing.
- **A dedicated `describeRodTooSmall(sizeCeiling, minFishLb)` helper**, kept next
  to `describeFailure` but deliberately not routed through its `requirementName`
  switch, since this rejection isn't a `requires`-block key at all.
- **Three rods got a real `min_fish_lb`**, chosen to match their own flavour text
  rather than an arbitrary number: `heavy_surf_rod` ("Built to throw lead over
  breakers") at 3 lb excludes the panfish/baitfish tier; `deep_channel_broomstick`
  ("Rated for things that are not supposed to be in a lake") at 8 lb also excludes
  chain pickerel, black crappie and trout; `offshore_standup_rod` ("you do not
  cast this so much as deploy it") at 15 lb excludes only the smallest saltwater
  species. The two starter rods and the finesse rod stay unset - general-purpose
  and light-bite rods have no business turning away small fish. Every location
  stays reachable by a min-less rod, so nothing became uncatchable.
- **UI**: the rod's stat card gained a "Needs at least" row next to the existing
  "Holds up to" one, and the setup dropdown's headline collapses both numbers into
  a compact range (`"3-45 lb"`) instead of just the max, since that's exactly
  where a player compares rods before equipping one. No change was needed in the
  "what's out there" panel - it already renders whatever `.reason` string
  `filterCatchables` produces verbatim, so the new rejection sentence appears
  there automatically.

**Verified** with 274/274 in `tools/self-test.mjs` (8 new checks: a fish under the
bar is rejected even with an empty `requires` block - the exact scenario that
rules out a `REQUIREMENT_CHECKS` entry - a fish at/above the bar still passes, a
catchable with no `size_lb` at all is never touched, the rejection reason names
the actual pounds, `min_fish_lb` defaults to no restriction when a condition set
omits it, and a real-content check that at least one authored rod's `min_fish_lb`
genuinely excludes a real, dynamically-found smaller fish - no hardcoded ids).
`tools/check-content.mjs` loads clean.

`tools/simulate.mjs` confirmed the filter end to end against real content: the
default starter rod at `lake_pier` reaches 22 things; switching to
`heavy_surf_rod` (`min_fish_lb: 3`) with everything else held constant drops that
to 16, with every panfish/baitfish species (stray minnow, bluegill, pumpkinseed,
warmouth, yellow perch, redear sunfish, golden shiner, gizzard shad, redfin
pickerel) gone from the catch list and nothing else changed.

In a real browser: equipped `heavy_surf_rod` directly, confirmed the Gear
screen's stat card shows "Needs at least: 3 lb" and the dropdown option reads
"Heavy Surf Rod (3-45 lb)"; on the Fish screen, expanded "what you're missing"
and confirmed Stray Minnow appears with the reason "your rod won't bother with
anything under 3lb, and this tops out around 0.4lb". No console errors. No
overflow at 360px on Gear, Fish, Shop, Journal, Livewell or More, including with
the missing-list expanded (the longest new text on the page).

### Phase 25 — Durability and break-offs

**Two separate mechanics, not one** — matching the original request's own words:

1. **Gradual wear** (rods, reels, lines): a `condition` number on the instance,
   ticks down every cast, and the piece is destroyed outright at zero — no
   repair, matching "gear that wears out and has to be re-earned."
2. **Binary loss on a failed encounter** (lures, tackle): not gradual — each
   failed cast rolls a per-rarity chance to lose the equipped one outright. A
   **line-snap specifically** is deterministic, not a roll — "the lure and bait
   or tackle are gone with the line" is definite in the original request. Bait
   needs no special handling — `consumeOneBaitUse` already spends it
   unconditionally every cast, so "bait gone with the line" is already true.

**On `consumable`/`uses`: confirmed dead code, deliberately NOT reused.** The
only runtime reader anywhere was `consumeOneBaitUse`, which only ever operates
on bait; no code read `.consumable`/`.uses` off a lure or tackle entry, and no
lure/tackle entry set `uses` at all. They describe a flat N-uses countdown
regardless of outcome (like bait) — a different mechanic than "a chance of loss
on failure." Deleted from the `lure`/`tackle` schemas and from all 8 content
entries rather than repurposed to mean something their name doesn't suggest.

New config block in `data/game_config.js` (`durability`): `max_by_rarity`
(60/90/130/190/260/350 across the six rarities), `wear_per_cast`
(`{rods: 1, reels: 1, lines: 3}` — lines wear 3x faster), `warning_fraction`
(0.2), `lure_tackle_loss_chance_by_rarity` (0.35 down to 0.05, rarer survives
more often). New file `js/game/durability.js`: `computeMaxDurability`,
`startingConditionFor`, `getGearCondition`, `describeConditionFraction`,
`tickWearForCast`, `rollLureTackleLossOnFailure`.

Wiring: `beginCast` ticks wear unconditionally, the same way bait is consumed
unconditionally, into a new `gearMessages` array threaded alongside
`baitMessage` all the way to the outcome card. `finishCastLost` rolls
lure/tackle loss, deterministic when `failure.failureKind === "line_snapped"`.
`missTheHookset` in `view-minigame.js` — the one loss route that bypasses
`cast.js` entirely — gets its own call, or the most common failure never costs
anything. Every gear-instance creation site (the closure in `state.js`,
`addGear` in `inventory.js`, `claimEmergencyGear` in `shop.js`) gets a real
starting condition via the shared `startingConditionFor` helper.

UI in `js/ui/view-gear.js`: once two identical rods can be worn differently,
"one card per content id, any matching instance will do" (Phase 23's deliberate
design) stops being enough for rods/reels/lines specifically. `makeCompartment`
and `makeSlotDropdown` both go instance-keyed for those three stores only — one
card and one dropdown option per physical copy, sorted equipped-first then
worst-condition-first, each with its own condition bar (reusing the journal's
`pool-bar-track`/`pool-bar-fill` pattern) and its own unambiguous sell button.
Lures/tackle keep today's content-id grouping (nothing to differentiate between
two identical ones) and gain a "Loss risk" stat row reading the real config.

Files: `js/game/cast.js`, `js/game/state.js`, `js/game/inventory.js`,
`js/game/shop.js`, new `js/game/durability.js`, `js/ui/view-minigame.js`,
`js/ui/view-fishing.js`, `js/ui/view-gear.js`, `js/data/schemas.js`,
`data/lures.js`, `data/tackle.js`, `data/game_config.js`, `css/components.css`,
`index.html`, `tools/node-environment.mjs`, `tools/self-test.mjs`,
`tools/simulate.mjs`. **Depends on Phase 23.**

## Phase 25 — built

- **Exactly as sketched**, with one real design refinement made while
  implementing: `claimEmergencyGear` (the free-loaner rescue) duplicated the
  inline `{instanceId, contentId}` object rather than calling the shared
  `addGear` — but `addGear` enforces the gear cap, which this rescue must
  deliberately bypass (its whole job is to work when the pack is full). Rather
  than either keep the duplication or introduce a regression, the durability
  DEFAULT logic was pulled into its own `startingConditionFor(store,
  contentEntry)` helper, called from all three creation sites, while each site
  keeps building its own instance object exactly as it did before.
- **`tools/simulate.mjs` needed real work to survive the feature it now
  measures.** Once a rod can wear out mid-run, a `--days=60` simulation would
  hit "the setup is not valid" the moment the starter line broke and exit(1) —
  correct behaviour before this phase (an invalid setup was always a
  misconfiguration), wrong after it (a worn-out line is now a normal outcome).
  The tool now auto-replenishes a broken wearable slot with a fresh copy of
  whatever it started with — the same "buy another one" move a real player
  makes — and does the same for a lost lure/tackle specifically so the
  probabilistic loss chance can be measured over many events instead of at
  most one per run. A new "Gear wear" report section prints the measured
  average against what the config predicts.
- **The measured numbers matched the config almost exactly.** At the default
  common-rarity starter setup: rod and reel broke every 60.0 casts (config
  predicts 60.0), line every 20.0 casts (predicts 20.0) — both deterministic,
  as expected for a fixed wear-per-cast against a fixed max. Isolating the
  probabilistic lure/tackle path (a strong line that never snaps, so every
  loss roll comes from a rod failure instead) over 328 samples: 27.4% measured
  against a 28% configured chance, and 31.7% against 35% — both within normal
  sampling noise. The deterministic line-snap path was confirmed separately:
  with a lure and tackle equipped, the very first line-snap took both, every
  time, regardless of a zeroed-out chance table in the test.

**Verified** with 291/291 in `tools/self-test.mjs` (17 new checks covering
`computeMaxDurability`/`startingConditionFor`/`getGearCondition`/
`describeConditionFraction` in isolation, `tickWearForCast` wearing gear down
and breaking it at zero, the deterministic-vs-probabilistic split in
`rollLureTackleLossOnFailure` — including a zeroed-out chance table proving a
line-snap loss never depends on the roll at all — a fresh game's rod/reel/line
instances starting with a real condition while lure/tackle instances start
with none, and `beginCast`/`finishCastLost` correctly threading `gearMessages`
through). `tools/check-content.mjs` loads clean.

In a real browser: wore the starter rod down to a low condition, added a
full-health spare of the same rod, and equipped a lure — confirmed the Gear
screen shows two separate cards (no more "x2" collapsing for rods/reels/lines)
each with its own condition bar, the worn one in the warning colour; confirmed
the rod dropdown lists both copies separately by condition percentage,
letting the fresh one be chosen explicitly; confirmed selling the spare's own
card leaves the equipped one untouched, while selling the equipped card's own
button removes it and empties the slot — both now unambiguous since each card
represents exactly one physical instance. No console errors. No overflow at
360px on Gear, Fish, Shop, Journal, Livewell or More, including with the new
elements populated. The reused bar animation correctly collapses under
`prefers-reduced-motion` (inherited automatically - it is the same CSS rule
`.pool-bar-fill` already used).

---

# Group C — the world

### Phase 26 — Tiers and travel fees

**Current facts, re-verified.** `unlockLocation` already returned `{ok,
message}` and already charged money; only `travelToLocation` was still a bare
boolean with zero fee logic. Both real call sites already discarded that
return value, so the type change was mechanically safe — the point of this
phase was to start actually checking it.

**`data/fish.js` turned out to be unnecessary**, despite the original rough
sketch listing it. `stray_minnow` and `golden_shiner` already have no
`requires.locations` at all — catchable everywhere, including a brand-new
location, with zero content edits. The same is true for 8 of 12 junk and 4 of
6 special entries. That was already enough that the two new creeks aren't
empty on day one; redistributing the rest of the world's content across the
tier ladder is explicitly Phase 34+'s job, not this one's.

New vocabulary entry `location_tiers: ["creek", "river", "lake", "ocean"]` in
`data/game_config.js`; three new required fields on the location schema
(`tier`, `travel_fee_same_tier`, `travel_fee_up_tier`). `data/locations.js`
restructured into creek → creek → river → lake → ocean → ocean file order
(two new creeks, `sawmill_creek` and `cattail_creek`; the 4 existing locations
keep their ids and fish-bindings, `unlock_cost` zeroed on the 3 that still
charged one). `salt_jetty`/`offshore_wreck` both became tier `ocean` — the
tier the 6 named venues from Phase 34+ join later, so "ocean" was already a
multi-venue tier the moment two locations landed in it. `starting_location`
moved from `lake_pier` to `sawmill_creek`.

New `computeTravelFee(store, gameState, destination)` in `js/game/world.js`:
free for your own location or a tier at or below your current one (no "down"
fee field exists because none is needed), the destination's own
`travel_fee_same_tier` for an equal tier, its `travel_fee_up_tier` for a
strictly higher one — regardless of how many tiers the jump spans, since one
field can't express a compounding formula and none was asked for.
`travelToLocation` now refuses with a message on an unaffordable fee (same
wording style as `unlockLocation`) and deducts it on success.

`js/ui/view-fishing.js`'s travel list now groups by tier with a
`makeSectionHeader` per tier, extracted the per-location card into
`makeTravelCard`, and both the "Fish here" and "Unlock then travel" click
handlers now check `travelToLocation`'s result and alert on failure instead of
silently discarding it.

Files: `js/data/schemas.js`, `data/locations.js`, `data/game_config.js`,
`js/game/world.js` (`travelToLocation`, new `computeTravelFee`),
`js/ui/view-fishing.js` (`makeTravelList`, new `makeTravelCard`),
`docs/adding-content.md`, `tools/self-test.mjs`, `tools/node-environment.mjs`.

## Phase 26 — built

- **Exactly as sketched**, with `data/fish.js` dropped from the file list for
  the reason above — confirmed by simulation, not just by reading the data:
  a fresh game at the new starting creek reaches exactly 9 things (2 fish, 7
  junk/special), all with zero content authored for the creeks themselves.
- **The self-test "Locations and unlocking" group needed real surgery, not
  just an update.** Its `paidLocations` fixture went empty the moment every
  real location's `unlock_cost` hit 0 — `targetLocation = paidLocations[0]`
  became `undefined` and the group crashed outright. The cost-gating
  *mechanism* still needed testing (it stays alive for "exactly one gated
  venue later"), so it now runs against a synthetic location injected into
  the real store's `byId` map for the duration of the block and removed
  afterward — the same "mutate the store, restore it after" pattern used for
  synthetic config elsewhere in this suite — while the real-content
  assertions became "every real location starts unlocked" and "the starting
  location's tier is the first tier in the ladder." A new, separate "Tiers
  and travel fees" group tests `computeTravelFee` and the money-charging path
  against real content instead.

**Verified** with 303/303 in `tools/self-test.mjs` (22 new/rewritten checks:
the synthetic-location cost-gating mechanism end to end, every real
location's tier being a real vocabulary word, the starting tier being the
ladder's first rung, `computeTravelFee` for the current location/a same-tier
neighbour/a higher tier/a multi-tier jump/moving back down, and
`travelToLocation` refusing then succeeding on affordability with the exact
fee deducted). `tools/check-content.mjs` loads clean.

`tools/simulate.mjs` confirmed the new starting point and the tier structure
against the real engine: `sawmill_creek` (default, no `--location`) reaches
Stray Minnow, Golden Shiner and 7 junk/special items with nothing else
catchable there; `cattail_creek` mirrors it; `offshore_wreck` reaches its
normal 12-item ocean pool unaffected by any of this.

In a real browser: confirmed the travel panel groups into Creek/River/Lake/
Ocean section headers in that order; confirmed Cattail Creek (same tier, no
fee configured) shows "Free" and hopping to it costs nothing; confirmed the
river card shows "Travel here for 40" and that clicking it with $5 in hand is
refused with "You need 35 more to travel there" while staying put, then
succeeds and deducts exactly $40 once affordable; confirmed travelling
ocean-to-ocean (The Offshore Wreck → Inlet Rock Jetty) charges the configured
same-tier fee of 60. No console errors in any of it. No overflow at 360px on
Gear, Fish, Shop, Journal, Livewell or More with the travel panel expanded.

### Phase 27 — Shore versus boat

- Locations split depths into shore-reachable and boat-only. Lake shores are
  limited; ocean shores very limited.
- Rental costs money up front, is only available while the time band is `dawn` or
  `day`, and lasts until night. Held as `{locationId, day}` in world state.
  **Travelling ends the rental** — a boat hired at one lake should not work at
  another.
- The awkward bit: `findReachableDepths` takes no game state and has six callers.
  Cleanest fix is a `listFishableDepths(store, gameState, location)` in `world.js`,
  with `findReachableDepths` taking a depth **list** rather than a location.

Files: `js/data/schemas.js`, `data/locations.js`, `js/game/world.js`,
`js/engine/conditions.js`, `js/game/state.js`, `js/game/save.js`,
`js/ui/view-fishing.js`.

## Phase 27 — built

- **`findReachableDepths` turned out to have 8 real callers, not 6** — the
  rough sketch above only tallied production `js/` sites and missed the two
  tooling scripts (`tools/coverage.mjs`, `tools/simulate.mjs`). All 8 got the
  same mechanical fix.
- **`listFishableDepths` ended up taking `(worldState, location)`, not
  `(store, gameState, location)`** as the sketch guessed — `store` was never
  actually needed (no content lookups happen inside it, only field reads), and
  `buildConditionSet` — the most important caller — only ever has `worldState`
  in scope, never a full `gameState`. Confirmed by reading the exact call site
  before finalising the signature.
- **`findReachableDepths`, `chooseDepth` and `depthFromCastPower` now take a
  plain depth array**, not a location, and stay entirely unaware that boats or
  rentals exist. `listFishableDepths` in `js/game/world.js` is the one
  function in the whole game that knows about boats — it decides which of a
  location's `available_depths` are actually fishable right now and hands
  back a plain array, so every downstream function keeps working exactly as
  it did before Phase 26.
- **Travelling ends a rental with zero new code in `travelToLocation`.** That
  function already reassigns `world.location` before calling `refreshWorld`,
  and `refreshBoatRental` (called as the last line of `refreshWorld`, after
  `applyContentTestingOverrides`) clears any rental whose location no longer
  matches — so the location-mismatch check does the work travelling would
  otherwise have needed a special case for.
- **Content**: `lake_pier` gates `mid` behind a $25 rental (its `shallow` stays
  free), `salt_jetty` gates `deep` behind $80 (its `mid` stays free), and
  `offshore_wreck` — whose only depth is `deep` — is entirely boat-gated,
  making it the one location in the game genuinely unreachable on foot. New
  `boatDepthsMustBeOffered` validator check catches a `boat_only_depths` entry
  that was never actually offered in `available_depths` to begin with.
- **UI**: a new "Boat" panel next to "Where and when" on the Fish screen,
  shown only at a location with `boat_only_depths` at all, in exactly one of
  three states — rented (names which depth, "until nightfall"), rentable (a
  priced button), or closed for the hour (an explanation, no button). The pool
  panel gained two new messages: "Nothing here is reachable without a boat"
  when every depth a location offers is boat-gated and none is currently
  reachable (today, only at `offshore_wreck`), and a hint naming which depths
  are gone without a boat when only some are.
- One addition beyond the sketch's own file list: `advanceTimeAfterCast`
  (`js/game/world.js`) now pushes a `{kind: "boat", text: "Your boat rental
  ran out with the light."}` change when a cast's clock advance crosses into
  night while a rental was active going in — the same "tell the player what
  happened" treatment a season or weather change already gets on the same
  line.

**Verified** with 319/319 in `tools/self-test.mjs` (16 new checks: shore
depths always present regardless of rental state, a boat-only depth excluded
with no rental and included with a matching one, correctly excluded when the
rental is for a different location/an earlier day/after night has fallen,
`isBoatRentalActive` agreeing with `listFishableDepths`'s own read of the same
state, `rentBoat` refusing on each of its four failure modes — nothing to
rent here, the dock closed for the hour, already rented today, unaffordable —
then succeeding and deducting the exact cost and refusing a second rental the
same day, and a real-content check that `offshore_wreck` is genuinely
unreachable with no rental and genuinely reachable with one). The three
existing `depthFromCastPower` tests were fixed to pass a plain depth array
(`testLocation.available_depths`) instead of the location object itself, per
its new signature. `tools/check-content.mjs` loads clean.

`tools/simulate.mjs --location=offshore_wreck --depth=deep` with no rental
confirms the mechanic bites for real, not just in a unit test: "This setup
cannot reach deep water at offshore_wreck. It can reach: ." A plain
`--days=20` run (no `--depth`, sawmill_creek) and a `--days=10
--location=offshore_wreck` run both complete with no crash and normal outcome
distributions — species with no depth requirement (junk, the two anywhere-fish)
keep landing even when the location's own depths are entirely gated, exactly
as they already did whenever a rod alone couldn't reach anywhere before this
phase.

In a real browser, at Municipal Lake Pier: confirmed the Boat panel reads
"Rent a boat to reach Mid here, until nightfall." with a "Rent for 25" button;
clicking it (a real click, not direct state manipulation) charges exactly $25
and flips the panel to "Boat rented - reaches Mid until nightfall."; forcing
the clock into night confirms the rental is cleared automatically
(`world.boatRental` back to `null`) and the panel switches to "The boat dock
is closed right now. It opens during Dawn or Day."; the same closed message
shows correctly at dusk, a rentable time band gap the mechanic needed to get
right on its own (dusk is time-band-closed despite not being night). At The
Offshore Wreck with no rental, the pool panel correctly reads "Nothing here is
reachable without a boat. Rent one below to fish this water." instead of the
generic "try another rod" message. Driving `advanceTimeAfterCast` directly
across a dusk-to-night boundary with an active rental confirmed the "Your boat
rental ran out with the light." notice fires on exactly the cast that crosses
into night, alongside that cast's own time-change and bonus notices. No
console errors in any of it. No horizontal overflow at 360px on the Fish
screen with the Boat panel expanded.

### Phase 28 — Boats you own

- A **Boats** tab that appears once you have reached an ocean venue — one array
  entry, thanks to Phase 20.
- Several boats, each with its own livewell and storage capacity. Owning one removes
  the rental fee: the long-run payoff and the main end-game purchase.
- **A new `data/boats.js` content type, not an upgrade.** `upgrade.extra_slots` is
  required with a minimum of 1 and cannot express "grants boat access", and the
  upgrade card unconditionally prints a slot count.

Files: new `data/boats.js`, `js/data/manifest.js`, `js/data/schemas.js`,
`js/data/content.js`, `index.html`, `js/game/inventory.js`, `js/game/shop.js`,
`js/game/state.js`, `js/ui/view-shop.js`, `tools/node-environment.mjs`.

## Phase 28 — built

- **Boats form one chain across the whole file, not per-store families the
  way upgrades do.** A single boat can grow more than one inventory at once
  (its own gear and livewell capacity), so there is no clean way to bucket
  boats by a single `grows_store` name. Solved with a `grows` field
  (`kind: "numberMap", vocabulary: "inventory_stores"`, e.g. `{"gear": 5,
  "livewell": 6}`) instead of the upgrade schema's one name/one number pair
  — this is also the concrete reason the roadmap sketch was right that a
  boat needs its own content type rather than reusing `upgrade`.
  `describeBoatChain` walks `store.lists.boats` with the same cycle/orphan
  defensiveness `describeUpgradeChain` already has, kept as a separate
  function rather than a shared abstraction — the two differ enough in
  field names and grouping that touching Phase 20's already-shipped,
  tested code for a ~25-line DRY win felt like more risk than it was worth.
- **Owning any boat grants boat access everywhere, permanently, with no
  per-boat flag.** A new `world.ownsBoat` boolean, kept current by
  `refreshBoatOwnership` (called from `refreshWorld`, right after
  `refreshBoatRental`), is checked by `listFishableDepths` alongside the
  existing rental check. Because it lives directly on `world`, it rides
  along for free everywhere `Object.assign({}, gameState.world, {...})` is
  already used to build a catch-resolution worldState — the exact pattern
  PR #29 made universal while fixing the Phase 27 rental bug. That fix is
  what let this feature need zero per-call-site plumbing of its own.
- **A staleness bug found and fixed during this phase's own verification,
  not by a subagent or a prior PR.** `buyBoat` originally only pushed the
  new boat id onto `gameState.boats` - `world.ownsBoat` stayed stale
  (`false`) until the next `refreshWorld` call (the next cast or travel),
  so the pool preview panel would still show boat-gated water as
  unreachable immediately after a purchase, even though the new Boat panel
  (which checks `gameState.boats` directly, not `world.ownsBoat`) correctly
  said "You own a boat." Caught by a real-browser check that bought a boat
  and read the pool panel with no cast or travel in between. Fixed by
  having `buyBoat` call `refreshBoatOwnership` itself, right after pushing
  the new boat id - the same "the function that changes the fact keeps the
  cache current" principle `refreshBoatRental` already follows for
  rentals. A regression test for this exact gap
  ("world.ownsBoat is true immediately after buying...") was added
  alongside the fix.
- **Content**: three boats forming one ladder - Aluminum Jon Boat ($6,000,
  +5 gear / +6 livewell), Center Console Bay Boat ($18,000, +10 / +10,
  requires the jon boat), Offshore Sport Fisher ($45,000, +20 / +16,
  requires the bay boat). Starting numbers, not final, same as every other
  phase's first content pass - Phase 33 is explicitly where the whole
  economy gets simulated and rebalanced together.
- **`hasReachedOceanTier`** reads `gameState.castsAtLocation` (already
  written on every real cast since Phase 21, never pruned) rather than
  adding new state - "reached" means a real cast landed at an ocean-tier
  location, not merely opening the travel screen.

**Verified** with 342/342 in `tools/self-test.mjs` (21 new checks: the boat
chain's tier order/ownership/next-tier-null progression mirroring the
existing upgrade-chain tests almost line for line, a requires_boat cycle and
fork surviving the walk against synthetic content, `getCapacity` growing
every store a boat's `grows` map names - not just one - after a purchase,
`buyBoat` refusing on each of its four failure modes then succeeding and
deducting the exact cost, `hasReachedOceanTier` false on a fresh game and
true after a real cast at a real ocean-tier location, `listFishableDepths`
opening a boat-only depth from `ownsBoat: true` alone with no rental object
at all, `rentBoat` refusing once a boat is owned, the `world.ownsBoat`
staleness regression above, and - mirroring PR #29's own regression style -
a real `beginCast` call with an owned boat at a real, dynamically-found
fully-boat-gated location confirming `conditions.depth` actually resolves to
the gated depth). `tools/check-content.mjs` loads clean. `tools/simulate.mjs
--days=30` completes with no crash.

In a real browser: confirmed the Boats chip is absent from the Shop before
any ocean-tier cast and appears immediately after one is forced; confirmed
the tab shows only the next unbought tier with the right stat rows (+5 Gear
space, +6 Livewell for the first boat); confirmed buying deducts the exact
cost, immediately raises both the Gear and Livewell capacity numbers, and
reveals the second tier; confirmed the Fish screen's Boat panel switches
straight to "You own a boat - reaches Mid here, any time." with no button at
a boat-gated location; confirmed the pool panel shows the previously
boat-gated depth as reachable immediately after the purchase, with no
intervening cast (the staleness fix above, checked directly against the
regression it fixes). No console errors in any of it. No horizontal overflow
at 360px on either the Shop's Boats tab or the Fish screen's owned Boat
panel.

---

# Group D — mastery

### Phase 29 — The perfect setup

**Must land before familiarity** — the familiarity gates reveal perfect-setup facts,
and you cannot reveal data that does not exist yet.

- A `perfect_setup` block on catchables: preferred rod, line, bait, lure, tackle,
  depth.
- Matching it **multiplies the hook chance above 1; not matching does nothing.** A
  bonus and a penalty are the same curve with the baseline moved — one code path
  keeps `previewPool` working unchanged for the "what's out there" panel.
- This is the first weight modifier driven by the *fish* rather than the gear, so
  `applyWeightModifiers` needs a third argument.

Files: `js/data/schemas.js`, `js/engine/weights.js`, `js/engine/catch-engine.js`,
`data/fish.js`, `tools/node-environment.mjs`, `tools/self-test.mjs`.

## Phase 29 — built

- **One multiplier per matched field, never a penalty.** For every field
  present in a catchable's `perfect_setup`, a match multiplies `finalWeight`
  by a configurable `perfect_setup_bonus_per_field` (starting at `1.15`); a
  field that is absent is never evaluated, and a field that is present but
  does not match simply contributes nothing. This reads "matching multiplies
  above 1; not matching does nothing" literally — a total mismatch leaves the
  multiplier at exactly 1 — while also rewarding a *partial* match on its
  own, which Phase 30 needs: it reveals `perfect_setup` facts one field at a
  time, and each newly-matched field has to visibly help by itself.
- **`applyWeightModifiers` took a third, optional argument** rather than a
  parallel function, exactly as the rough sketch predicted — a
  `perfectSetupContext` built once in `previewPool` from the current gear's
  ids and the resolved depth. `resolveCatch` needed zero changes: it already
  calls `previewPool` and picks from `pool.weighted`, so the bonus is baked
  in before anything is rolled. The two existing 2-argument calls in
  `tools/self-test.mjs` kept working unchanged.
- **A new whole-entry validator check, `perfectSetupDepthMustBeReachable`**,
  mirroring Phase 27's `boatDepthsMustBeOffered`: a `perfect_setup.depth`
  outside the fish's own `requires.depth` would name a preference that could
  never actually apply, which is exactly the kind of typo worth catching at
  authoring time rather than finding out by simulating.
- **Content**: four fish across rarity and water type got a `perfect_setup`
  block — `bluegill` (bait + depth), `largemouth_bass` (rod + lure + depth),
  `channel_catfish` (bait + depth), `tarpon` (rod + line + depth). Full
  authoring across all 54 fish stays Phase 34+'s job.
- **A test-isolation bug found and fixed while writing this phase's own
  verification, not shipped.** The first version of the real-content check
  built full gear/worldState setups and compared a fish's *share* of the
  whole pool between a "matching" and a "mismatched" rod. That failed
  silently in the wrong direction twice: first, a big-game "perfect" rod
  (Phase 24's `min_fish_lb`) filtered smaller fish out of the mismatched
  comparison's pool by a different amount than the matching one, shrinking
  or growing the total pool independently of `perfect_setup` entirely and
  moving every *share* regardless; second, swapping a lure to create a
  "mismatch" also swapped that lure's own pre-existing
  `family_weight_mods` (the Phase-1 bait/lure/tackle bonus), a completely
  different mechanism that happened to point the same direction. Both
  confounds were caught only because the test was deliberately run against
  the mechanism *reverted* (via `git stash`) and kept passing when it should
  have failed. Fixed by calling `applyWeightModifiers` directly with an
  empty `modifierSources` list and comparing one fish's own `finalWeight`
  (never affected by what else is in the pool, and with no other gear-driven
  bonus in play at all) against the exact expected `bonusPerField ^
  fieldCount` — confirmed to fail without the mechanism and pass with it,
  the same discipline PR #29's regression test used.

**Verified** with 357/357 in `tools/self-test.mjs` (15 new checks: matching
every named field on a synthetic fish compounds the bonus once per field,
a total mismatch leaves weight exactly unchanged, a partial match lands
strictly between the two, a catchable with no `perfect_setup` and a call
with no context are both fully unaffected, a missing `bonusPerField`
defaults to no bonus, the new validator check catches an unreachable
`perfect_setup.depth` and passes a consistent one, and the real-content
group above - proven to fail without the mechanism and pass with it).
`tools/check-content.mjs` loads clean. `tools/simulate.mjs --days=30`
completes with no crash.

A targeted `tools/simulate.mjs` comparison at `river_bend, mid` over 50,000
casts each: Largemouth Bass's rod and lure matched (`medium_spinning_rod` +
`inline_spinner`, both also matching its `depth: "mid"` preference) landed
**6.37%** of casts, against **4.12%** with a mismatched rod and lure at the
same depth - a real, materially higher share measured against the actual
engine, not just the unit-level multiplier math.

No `js/ui/*` files changed, confirmed against the roadmap's own file list -
genuinely no player-visible screen changes this phase. The one real
user-facing signal, the "What's out there" pool panel's existing percentage
column, is exactly what the simulate.mjs comparison above measures.

### Phase 30 — Catch familiarity

- Gates at 10, 25, 50, 75, 125, 200, 250, with ranks from Rookie to Mastery — one
  config-driven ladder, reading the `count` that `recordCatch` already stores.
- Each gate reveals one perfect-setup field. A fish only ever gives away facts it
  actually has (the same rule the old hint order used); a fish with four facts runs
  out at gate four but still earns the remaining ranks and multipliers.
- Landing one with the full perfect setup by luck is a **perfect catch** and unlocks
  everything at once.
- Familiarity raises the size roll (via Phase 22's `rollModifiers`) up to +25%, and
  raises sale price via the new `speciesBonusMultiplier`. Stacks on the rotating
  bonuses.

Files: `js/game/journal.js`, `js/game/economy.js`, `js/game/cast.js`,
`js/ui/view-journal.js`, `js/ui/view-livewell.js`, `data/game_config.js`.
**Depends on Phases 22 and 29.**

## Phase 30 — built

- **A real timing problem, found before writing any code.** Size is rolled
  *inside* `resolveCatch`, which only learns which species was hooked partway
  through its own body - after `pickWeightedEntry`, before `rollSize`.
  Familiarity is inherently per-species, so no caller of `resolveCatch`
  could ever have computed the right `rollModifiers` object in advance to
  hand in, the way Phase 22's original sketch assumed. Fixed by changing
  `resolveCatch`'s 4th parameter from a flat `rollModifiers` object to
  `gameState` itself - `resolveCatch` now builds `rollModifiers` internally,
  right after the hooked species is known, via a new
  `computeSizeRollModifiers(store, gameState, catchable)` in `journal.js`.
  `rollSize` itself did not change at all - only *where* its modifiers get
  built moved, keeping faith with "later features add a term, not a
  rewrite": Phase 31/32 add another factor inside
  `computeSizeRollModifiers`, not another parameter to `resolveCatch`.
- **8 ranks, Rookie through Mastery, exactly the gates named** (0, 10, 25,
  50, 75, 125, 200, 250). Both the size and sell bonuses scale linearly with
  rank progress rather than unlocking all at once at Mastery - `0.25` for
  each, taken directly from the master roadmap's own Phase 33 risk note
  ("familiarity ×1.25 ... compounds to roughly ×10 base") rather than
  guessed independently.
- **One field revealed per rank-up, in a fixed order**
  (`rod, line, bait, lure, tackle, depth`), capped by how many facts the
  species actually has - `bluegill` (2 fields) stops revealing after its
  second rank-up but keeps climbing every rank after that, exactly as
  specified. A **perfect catch** (every named field matched) reveals
  everything at once regardless of current rank - confirmed with a single
  forced catch at the very first rank ("Rookie") revealing both of
  `bluegill`'s fields immediately.
- **`js/engine/weights.js` gained two small extracted functions**,
  `countMatchingPerfectSetupFields` and `perfectSetupFullyMatches` - the
  per-field match loop Phase 29 wrote inline inside `applyWeightModifiers`
  is now shared with `resolveCatch`'s own "was this a perfect catch" check,
  since there are now genuinely two real callers. `applyWeightModifiers`'s
  own behaviour is unchanged - the extraction was confirmed to keep every
  Phase 29 test green with zero edits to those tests.
- **`computeSpeciesBonus(store, gameState, catchable)` landed in
  `economy.js`** exactly where the master roadmap named it - one new local
  in `computeSellPrice`, one product term, one returned field
  (`speciesBonusMultiplier`), one `makeStatRow` in the Livewell's sell
  breakdown. This phase gives it exactly one term (familiarity); Phase 31's
  mounted trophy and Phase 32's venue mastery each add one more line inside
  that same function.
- **No "you just learned a new fact" toast.** `view-journal.js`'s own header
  comment states the screen's whole premise - "the game never explains it
  to them" - so a revealed field is only ever found by opening the Journal.
  The one moment that does get called out through the existing event log is
  landing an actual perfect catch itself; `js/ui/view-fishing.js` (the
  outcome card) was deliberately left untouched, matching the roadmap's own
  file list for this phase exactly - the same discipline Phase 29 held to.

**Verified** with 380/380 in `tools/self-test.mjs` (23 new checks: the rank
ladder's threshold-walk and defensive empty-config case, the bonus
fraction's linear scaling, the extracted `weights.js` functions in
isolation, a synthetic multi-field species revealing one field per rank-up
in the fixed order and then correctly running dry while still climbing
ranks, a perfect catch revealing everything at once regardless of rank, a
species with no `perfect_setup` at all being fully unaffected,
`computeSpeciesBonus`/`computeSellPrice`'s new term, and a real-content
check against `bluegill` confirming its first real rank-up reveals `bait`
first, matching the fixed order). Confirmed with the same discipline PR #29
and PR #30 both used: the reveal-logic and perfect-catch checks were
verified to actually fail (cleanly, by disabling just the reveal call - and
separately, confirmed the whole mechanism is load-bearing by reverting the
full set of changed files, which crashes the old 2-argument `recordCatch`
against calls written for the new 3-argument signature) rather than passing
by coincidence. `tools/check-content.mjs` loads clean. `tools/simulate.mjs
--days=30` completes with no crash, and its own size-band printout shows
the mechanism's real effect without any test asserting for it directly:
"typical" catches dropped from the ~61% baseline earlier phases measured to
53.9% over the same 30-day, ~2,300-cast run, with "solid"/"big" both rising
correspondingly, as species caught repeatedly across the run earn a bigger
size roll.

In a real browser, all driven through the real `recordCatch` pipeline
rather than raw state writes: forcing `bluegill` through its first real
rank-up (10 catches) showed the "Angler" rank badge appear next to its
rarity tag and exactly one revealed fact ("Bait — Garden Worm") in the
expanded Journal card; a single forced perfect catch at "Rookie" revealed
both of its facts at once ("Bait — Garden Worm" and "Depth — Shallow
water"); setting a caught `bluegill`'s familiarity to Mastery and opening
its Livewell sell breakdown showed a "Familiarity x1.25" row and a final
price consistent with every other multiplier already in the formula. No
console errors in any of it. No horizontal overflow at 360px on the
Journal's expanded card or the Livewell's sell breakdown.

### Phase 31 — Trophy walls, one per tier

- Four walls: creek 1, river 2, lake 5, ocean 10. Lake upgrades to 8 and ocean to
  20, one slot at a time, each dearer than the last — a chain of +1 upgrades with
  rising prices, which the existing `requires_upgrade` machinery already expresses
  with no new code.
- Implemented as four inventory stores replacing today's single `display`.
  `getCapacity` and `grows_store` work purely from data, and `display` is referenced
  in only six places, so this is well bounded.
- Relax `extra_slots` to `minimum: 0` while here.
- A mounted fish pays a permanent bonus on its whole species, scaled by size band:
  ordinary fish pay nothing, rarer bands pay progressively more, and a mounted
  **world record** pays +15% on sales and +2% on the size roll. Both flow through
  the two shared channels.

Files: `data/game_config.js`, `data/upgrades.js`, `js/data/schemas.js`,
`js/game/state.js`, `js/game/inventory.js`, `js/game/economy.js`,
`js/game/save.js`, `js/data/validator.js`, `js/ui/view-livewell.js`.

## Phase 31 — built

- **Exactly as sketched, plus one real gap the forecast missed.** `display`
  really was referenced in exactly the six places predicted — split cleanly
  into `display_creek`/`display_river`/`display_lake`/`display_ocean`, base
  caps 1/2/5/10, `getCapacity`/`grows_store` untouched (already fully
  data-driven). The gap: `js/ui/view-shop.js`'s Storage tab labelled its
  capacity summary with `capitaliseFirstLetter(storeName)` instead of the
  nicer `describeUpgradeFamily` two lines below it — `"display_lake"` would
  have read "Display_lake" verbatim. Both that line and
  `UPGRADE_FAMILY_LABELS` needed the four new keys — a real deviation from
  the forecast file list, found only by reading the actual render code
  rather than trusting it, the same discipline Phase 27's "8 real callers,
  not 6" used.
- **Lake and ocean really are chains of plain +1 upgrades, exactly as
  written** — 3 tiers for lake (5→8), 10 for ocean (10→20), each its own
  content entry with its own price and flavour line (nautical-themed for
  the boat-based ocean chain). `describeUpgradeChain`/`renderStorageSection`
  turned out to already show only the next tier worth buying, never the
  whole chain — confirmed by reading the actual render code before writing
  any of the ten ocean entries, which is why a 10-long chain costs nothing
  extra on the Storage screen: it renders one card, identical to a 2-long
  chain. `extra_slots`'s schema minimum relaxed from 1 to 0 exactly as the
  roadmap asked, even though nothing in this phase's own content uses 0 —
  documented plainly rather than inventing a fake use for it.
- **A mounted fish's wall is auto-detected from where it was caught**
  (`findById(store, item.caughtAtLocation).tier`, falling back to `"creek"`
  for a location that no longer resolves), never chosen by the player.
  `takeOffDisplay` now searches all four walls since the caller only has an
  instance id, not a tier.
- **The mounted-trophy bonus uses the BEST currently-mounted specimen of a
  species, never a sum** — summing would have made mounting ten of the same
  giant fish an obvious way to multiply the bonus ten times over, which the
  roadmap's own "a mounted fish pays a bonus" (singular) wording does not
  intend. A mounted world record's two flat numbers (+15% sell, +2% size —
  the roadmap's own exact figures) replace the band lookup entirely rather
  than stacking with it. Taking a mount down drops its bonus immediately,
  confirmed in a real browser.
- **A real accuracy problem, found by re-reading Phase 30's own code before
  writing any of this phase's**: `computeSpeciesBonus` already folded every
  permanent per-species bonus into ONE multiplier, and the Livewell showed
  it under one hardcoded "Familiarity" label. The moment this phase added a
  second, independent source, that label would have been actively wrong
  the instant both were active on the same fish — directly contradicting
  this same screen's own stated design principle ("shown in full... because
  price decay only teaches the player anything if they can see it
  happening"). Fixed with a new `listSpeciesBonusesApplying` in
  `js/game/economy.js` returning one `{label, multiplier}` per active
  source; `computeSpeciesBonus` keeps its exact old signature and job as a
  two-line fold over that list, so every existing caller is untouched.
  `computeSellPrice` gained one more field, `speciesBonusesApplying`,
  mirroring the existing `bonusesApplying`/`listBonusesApplyingTo` pattern
  exactly rather than inventing a new shape. The Livewell's sell breakdown
  now loops that list instead of showing one hardcoded row — confirmed in a
  real browser with both "Familiarity x1.25" and "Mounted trophy x1.10"
  showing as two distinct, correctly-valued rows on the same fish.
- **`js/game/journal.js` needed touching after all — a real, documented
  deviation from the forecast file list.** The roadmap's own bullet says the
  mounted bonus must "flow through the two shared channels," and the
  size-roll channel (`computeSizeRollModifiers`, built in Phase 30) lives
  entirely in that file, not anywhere on this phase's forecast list. Its
  signature needed no change — one more term folded into the same
  `sizeBandBoost` number, `js/engine/catch-engine.js` and `rollSize` both
  completely untouched. Exactly "add a term, not a rewrite," the same
  discipline the `rollModifiers` channel was built for in Phase 22.
- **No boat needed touching.** A direct check of `data/boats.js` confirmed
  none of the three boats grow `"display"`, so the store rename touched no
  boat content at all.

**Verified** with 398/398 in `tools/self-test.mjs` (18 new checks: tier
routing including the missing-location fallback, each wall's independent
capacity, the mounted-trophy bonus in isolation against a synthetic
store — no mount, an ordinary typical-band mount, a giant-band mount, best-
of-several-not-summed, a world record overriding the band table, a world
record not stacking with a separate band-only mount, a different species
never counted, a defensive empty config — and real-content integration
checks proving familiarity and a mounted trophy show as two distinct,
correctly-multiplied rows at once, a world record's distinct label, the
`computeSellPrice`/`listSpeciesBonusesApplying` shapes matching,
`computeSizeRollModifiers`'s new term, and a mount's bonus disappearing the
moment it is taken down). Following this window's now-standing discipline,
confirmed twice: a full revert of every changed implementation file
crashed the tier-routing tests outright (a fresh save has no `display`
array left to read); a narrower, single-function disable of
`computeMountedTrophyBonus` alone left the tier-routing and "no mount"/
"different species" checks green while failing exactly the checks that
depend on real band/world-record numbers — proof the coverage tracks the
actual mechanism, not just the file set around it. `tools/check-content.mjs`
loads clean with the new 13-entry upgrade content and the unvalidated
`mounted_trophy` config block. `tools/simulate.mjs --days=30` completes with
no crash, needing no changes, exactly as forecast.

In a real browser: force-caught one fish at a creek, river, lake and ocean
location in turn and confirmed each mounted on its own wall and no other;
bought through the full lake (5→8) and ocean (10→20) chains with the
Storage tab showing one card at a time throughout, and watched both walls'
own capacity headers grow to match; mounted a giant-band fish at max
familiarity and saw the Livewell sell breakdown show "Familiarity x1.25"
and "Mounted trophy x1.10" as two separate rows; swapped it for a world
record and saw the flat "x1.15" override in its place; took the mount down
and watched the row disappear on the next redraw. No console errors in any
of it. No horizontal overflow at 360px on the four-wall Display case screen
or the two-row sell breakdown.

### Phase 32 — Venue mastery

The anti-rush mechanic, and the reason to stay and farm.

- Catch every fish species at a venue for a permanent bonus toward bigger fish there.
- More importantly: **gear stops wearing out at that venue.** Rushing to the ocean
  with creek gear means paying full durability costs on water you have not mastered
  — exactly the economic wall you described.

Files: `js/game/journal.js`, `js/game/cast.js`, `js/engine/roll.js`,
`js/ui/view-journal.js`, `js/ui/view-fishing.js`.
**Depends on Phases 21, 22 and 25.**

## Phase 32 — built

- **`js/engine/roll.js` needed no code change at all** — its own doc comment
  already named "venue mastery" by name before this phase existed
  ("Later phases (familiarity, venue mastery, a mounted trophy) hand in
  `{ sizeBandBoost }`"), confirmed by reading the file in full before writing
  anything. A real example of a forecasted file turning out to need nothing,
  the same kind of finding Phase 30 documented for `tools/simulate.mjs`.
- **No new persisted state, no schema change, no migration.** "Mastered" is
  computed entirely from `computeCompletionByLocation` (Phase 21) — `total >
  0 && caught >= total` — via a new `isVenueMastered(store, gameState,
  locationId)` in `js/game/journal.js`. `js/data/schemas.js`,
  `js/data/validator.js`, `js/game/state.js` and `js/game/economy.js` are
  all untouched; venue mastery carries no sell-price term of its own, unlike
  familiarity or a mounted trophy — its economic effect flows entirely
  through the *existing* size-multiplier ceiling by shifting the size roll
  toward the top of that range more often, exactly as scoped.
- **The durability exemption is a call-site gate in `beginCast`, not a
  change inside `tickWearForCast`.** `js/game/durability.js` — not in this
  phase's own file list — stays completely untouched: `beginCast` simply
  never calls `tickWearForCast` at a mastered venue, `gearMessages` becomes
  `[]` instead. Deliberately narrow in scope: only the gradual rod/reel/line
  wear is exempted — the separate probabilistic lure/tackle
  loss-on-a-failed-cast mechanic (`rollLureTackleLossOnFailure`) is
  untouched, since "gear stops wearing out" is specifically about the wear
  the roadmap's economic-wall framing means, not about bad luck on a failed
  cast.
- **The one catch that completes a venue gets a visible moment using two
  existing precedents together, not a new one.** `finishCastLanded` checks
  `isVenueMastered` immediately either side of `recordCatch` (which is what
  can tip it over) and threads `justMasteredVenue` onto the outcome object
  next to `isFirstEver`. `view-fishing.js`'s `makeOutcomeCard` — in this
  phase's file list, unlike Phase 30's "Perfect setup!", which had no
  outcome-card space to work with — gets a second `"outcome-flag"` div
  ("Venue mastered!") alongside the existing "New discovery" one, and the
  existing "Landed a X..." `recordEvent` line gains its own appended clause
  ("You've mastered this water!") and joins the existing tone-bump check,
  the same mechanism Phase 30 used for its own achievement callout.
- **A real content fact, found only by testing against it**: the starting
  venue's own two catchable species (Stray Minnow, Golden Shiner) both have
  an empty `requires.locations` — universal ("Anywhere") fish that count
  toward Sawmill Creek's completion total via Phase 21's own
  `livesEverywhere` rule, but never get their own per-venue section in
  `groupCatchablesByLocation` (which only sections a catchable that
  explicitly names a location) — pre-existing, already-documented Phase 21
  behaviour, not something this phase changes. This meant the Journal's
  "By venue" panel row for Sawmill Creek shows "Mastered" correctly (and
  did, confirmed in a real browser) while its own per-venue *section*
  header never renders at all for this specific starting venue — verifying
  the section-header wording needed a real venue with its own explicitly-
  tied fish (Cypress River Bend) instead.

**Verified** with 406/406 in `tools/self-test.mjs` (8 new checks:
`isVenueMastered` against a synthetic completion state — below full
completion, at full completion, an unrecognised location, one venue's
mastery not leaking into another's — and real-content checks proving
`computeSizeRollModifiers`'s new term appears only once every real fish at
the starting venue is caught and not with one short, `beginCast` skipping
`tickWearForCast` entirely at a mastered venue while still wearing gear
normally elsewhere in the same run, and `finishCastLanded` flagging
`justMasteredVenue` true on exactly the catch that completes a venue and
false on every catch after). Following this window's standing discipline,
confirmed twice: a full revert of every changed implementation file
crashed the isolated `isVenueMastered` checks outright; a narrower,
single-line disable of just the `beginCast` wear-gate (leaving
`isVenueMastered` and the size-roll term intact) failed exactly the one
check that depends on it and nothing else — proof the coverage tracks the
actual mechanism, not just the file set around it. `tools/check-content.mjs`
loads clean. `tools/simulate.mjs --days=30` completes with no crash, needing
no changes, exactly as forecast.

In a real browser: forced the starting venue one fish short of mastered,
confirmed gear still wore down normally on a cast there, then landed the
last species through the real `finishCastLanded` pipeline and saw, on that
exact catch: both "New discovery" and "Venue mastered!" flags on the
outcome card, the event log read "Landed a Golden Shiner (1.00 lb). You've
mastered this water!", the Fish screen's "Where" row highlighted with the
venue name and a hint line explaining both rewards, and a following cast at
that same venue produced zero gear-wear messages with the rod's condition
completely unchanged, while a control cast at an unmastered state wore the
rod down normally. The Journal's "By venue" panel showed "Sawmill Creek —
2 of 2 — Mastered" in the same highlighted colour Familiarity/Mounted
trophy rows already use; mastering a second, larger real venue (Cypress
River Bend, 30 real tied fish) confirmed its own per-venue section header
reads "Cypress River Bend — 30 of 30 found — Mastered". No console errors
in any of it. No horizontal overflow at 360px on the Journal screen or the
Fish screen with both outcome-card flags and the mastery hint all showing
at once.

---

# Group E — economy and content

### Phase 33 — Storage and prices

Storage upgrades made substantially more expensive so each is a real purchase, and a
pass over tackle box pricing so cost alone forms the tier ladder. Also the moment to
simulate the full multiplier stack — familiarity ×1.25, world record ×1.15, mounted
bonus, a rotating bonus up to ×3 and size up to ×2.5 compounds to roughly ×10 base,
which wants checking before content authoring locks base values in.

## Phase 33 — built

- **The multiplier stack was measured, not just guessed, and it matched the
  roadmap's own estimate almost exactly.** `tools/simulate.mjs` never sold
  anything before this phase — confirmed by reading it in full — so there
  was no tool anywhere that turned "familiarity ×1.25, world record ×1.15…
  compounds to roughly ×10" into a real number. It now does: computed live
  from the actual `game_config.js` values (size 2.5 × rotating bonus 3.0 ×
  familiarity 1.25 × mounted-record 1.15), the worst-case stack is
  **×10.78** — confirmed twice, once by a scratch calculation this session
  and again by `tools/simulate.mjs`'s own new "Money" section printing the
  identical figure independently. A perfect hookset (1.15, real, already
  stacking in `computeSellPrice`, but not named in the roadmap's own list)
  pushes the true ceiling further, to ×12.4 — worth knowing even though it
  needs a skill check on top of everything else to reach. Venue mastery
  (Phase 32) contributes nothing to this number by design: it has no
  sell-price term, only a size-roll term, so its only effect here is making
  the 2.5× size ceiling easier to reach, not a further multiplier.
- **This confirms the stack is exactly the shape Group D was built for, not
  a bug** — no change to `familiarity`, `mounted_trophy`, `bonuses`, or
  `economy`'s existing numbers was warranted or made. The real gap this
  phase closes is that storage/boat/tackle-box costs were written before
  this ceiling existed and had not tracked it since.
- **No genuine tackle-box pricing bug found**, despite `line_spool_box`
  (cost 90, before this phase) having a richer rarity ceiling than
  `starter_box` (cost 100) at first glance — explained by the existing,
  intentional split between narrow specialty-pool boxes (which trade
  breadth for depth at a lower price, a standard, deliberate pattern) and
  general any-gear boxes, each of which already formed a clean internal
  cost-vs-ceiling ladder on its own. Confirmed directly against every entry
  in `data/tackleboxes.js` before writing anything - no box was reordered
  or had its odds touched, only its cost scaled.
- **Every cost this phase touched was a plain content edit** — confirmed
  `js/game/shop.js`'s `buyUpgrade`/`buyBoat`/`openTackleBox` all read
  `.cost` straight off the content entry with zero hardcoded assumptions,
  so no `js/**` runtime file needed changing at all this phase, the first
  time that has been true since Phase 29.
- **Storage/boat costs scaled ×1.5–×3 depending on how early-game the tier
  is** (gear/bait/livewell/lake-wall chains and boats ×2.5–3, the
  already-steep ocean-wall chain only ×1.5), tackle boxes ×2 across the
  board to keep the whole shop's price ladder internally coherent once
  storage inflated well past them. Full before→after numbers are in the
  commit; the highest single figure in the game is now the Offshore Sport
  Fisher at 112,500 (from 45,000).

**Verified** with 409/409 in `tools/self-test.mjs` (3 new checks). Unlike
every phase since the PR #29 bugfix, these are not proofs that a new
mechanism works — this phase adds no mechanism, only numbers — so the usual
"revert and confirm it fails" discipline does not apply in its normal form
(the *old* costs were already internally monotonic too, so reverting this
phase's content edits would not fail the chain-cost checks; that is a
property of the checks being regression *guards* against future drift, not
proofs of this phase's own change). Verified the guards are real guards
anyway: deliberately broke one upgrade's cost out of order and confirmed
`tools/self-test.mjs` caught it immediately, then restored it and confirmed
green again. `tools/check-content.mjs` loads clean. `tools/simulate.mjs
--days=60` runs its new "Money" section with no crash, printing figures
consistent with this session's own measurement (≈150–200/day early-game
selling everything, ×10.78 worst-case) every run.

In a real browser: bought a gear-space upgrade and a boat at their new
prices and confirmed the exact new amounts were deducted; opened the Shop's
Tackle boxes, Storage and Boats tabs and confirmed every new price renders
correctly, including "Buy for 112,500" (the game's highest number) with no
truncation or wrapping at either desktop or 360px width. No console errors
in any of it.

### Phase 34+ — The world, filled in

Content authoring, paced by feel rather than a fish count. Creeks and rivers first
(largely redistributing the existing 54 fish), then the four lakes, then the six
ocean venues — Cabo San Lucas, New Zealand, the Florida Keys, Norway, Mozambique and
Japan — where the bulk of the 300–500 fish live. Expect one phase per venue or pair
of venues.

---

## How each phase gets verified

The same standard that kept Phases 8–18 working:

1. `node tools/self-test.mjs` — every phase adds tests; 242 passing today.
2. `node tools/check-content.mjs` — content must load clean.
3. `node tools/simulate.mjs --days=30` — thousands of casts, no errors.
4. Real-browser Playwright checks driving the actual UI, including forced edge cases
   (stubbing `Math.random` to force a world record, forcing gear to near-breaking).
5. A 360px width check and a `prefers-reduced-motion` check on anything new.

**Two checklist items for every single phase**, both of which fail confusingly when
forgotten:

- Any new global function must be added to `NAMES_THE_TOOLS_USE` in
  `tools/node-environment.mjs`, or the test harness reports
  `undefined is not a function` rather than anything useful.
- New **top-level** state fields are auto-backfilled, but new **nested** blocks must
  be added to the hardcoded `nestedBlocks` array in `js/game/save.js`. The symptom of
  forgetting is an `undefined` deep inside a render function.

## Risks worth naming now

- **Phase 22 is the riskiest, and it fails silently.** Durability touches more files
  but fails loudly — a broken setup means you cannot cast and you find out on the
  first click. The size roll changes the meaning of existing content, feeds four
  consumers that all currently clamp at the maximum, and produces output that is now
  unbounded. A curve that makes top-band rolls a hundred times too common will not
  fail a single assertion. The simulation extension is not optional.
- **Removing paid hints leaves an unfound fish with no help at all.** Grouping the
  journal by venue softens it — you can see something is missing and where. If it
  reads as guesswork once there are 300+ fish, the fix is a per-venue nudge rather
  than bringing the shop back.
- **Phase 31 changes the shape of saved inventory** by splitting one display store
  into four. Fresh saves are acceptable, so this is a rebuild, not a migration.
- **Group F is genuinely open-ended.** Everything in Groups A–E is bounded and
  finishable; the content should be paced by how the game feels.
