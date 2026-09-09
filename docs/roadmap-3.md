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
the open.

**Group B — The equipment rewrite.** 36: rods (power, action, length,
sensitivity). 37: reels (families, baitcasting backlash, the electric-reel
gate). 38: lines (materials and the real strength ladders). 39: rigs — the
`tackle` slot becomes `rig`, holding pre-built terminal tackle. 40: baits and
lures.

**Group C — The fit model.** 41: setup fitness, not hard walls — wrong gear
becomes inefficient rather than impossible. 42: rarity means durability and
nothing else.

**Group D — The world.** 43: more depth bands and the full tier ladder
(pond → deep sea), with the trophy walls decoupled from tier names first.
44: the real venues and themed tackle boxes.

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
