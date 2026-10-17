# Adding content

This is the guide to the thing you will do most: adding fish, gear and places
to the game without touching any code.

Everything here lives in the `data` folder.

---

## Saving your changes: one command

The game does not read the `.json` files directly. A browser refuses to read
files off your hard drive, so the content is packed into one generated script,
`data/content-bundle.js`, and that is what `index.html` loads.

**After editing any file in `data/`, run:**

```
node tools/build-content.mjs
```

Or start it once and forget about it — this rebuilds every time you save:

```
node tools/build-content.mjs --watch
```

If you forget, nothing breaks quietly. `node tools/check-content.mjs` compares
the two and says so in capital letters:

```
THE GAME IS NOT PLAYING THIS CONTENT
  data/content-bundle.js is out of date ...
  Fix it with:  node tools/build-content.mjs
```

Never edit `data/content-bundle.js` by hand — it is overwritten every build.

---

## The easy way: the content editor

You don't have to type JSON at all. Double-click **`edit.bat`** (or
**`edit.command`** on a Mac). It rebuilds the bundle and opens `editor.html`,
a page that shows every fish, piece of gear, place, boat, box and setting as
tables and forms.

- **Connect game folder** (top right) lets the editor read the real files and
  save straight back into them, bundle included. This works in Chrome and
  Edge. Other browsers can still read the folder, and give you a zip to unzip
  into the game folder instead.
- **Every field the game knows about can be added**, even when that fish or
  item doesn't have it yet. The "Add:" buttons under each block come from
  `js/data/schemas.js`, and the word choices come from `game_config.json`, so
  new fields and words show up in the editor without changing it.
- **+ Add new**, **Copy** and **Delete** work for every list: fish, gear,
  places, boats, storage upgrades and boxes. Delete warns you about anything
  that still mentions the entry.
- **Fish plot** plots any two things about the fish at a place (for example "time
  of day" against "bait") to spot patterns.
- **Cast simulator** fishes a few thousand casts at a place with the game's
  own code, before and after your changes, and shows money per game day.
  It skips the fight mini-games and uses a "fish landed" slider instead.
- **Check and export** runs the same checks as `check-content.mjs`, lists
  what you changed, and only then lets you save.

Files are saved in the same layout they were written in, so GitHub only
shows the lines you actually changed. Your unsaved work is kept in the
browser, so closing the tab by accident doesn't lose it.

A fish for a brand new place has to live in one of the existing fish files
until that place gets its own file in `js/data/manifest.js`. Which file a
fish is kept in changes nothing in the game.

---

## The one rule that makes this work

**A missing field means "no restriction".**

You only write down what matters. A fish that can be caught anywhere, at any
time, on anything, is four lines long. A fish that only appears on foggy summer
nights in deep water on cut bait is the same four lines plus five more.

That is why 500 fish is a realistic goal by hand.

---

## Your first fish

The fish are split up with **one file per location**, named after the
location's id in `locations.json`. For example:

| File | What goes in it |
|---|---|
| `data/fish_cypress_creek_texas.json` | fish at Cypress Creek, Texas |
| `data/fish_osaka_bay.json`           | fish at Osaka Bay |
| `data/fish_key_west_florida.json`    | fish at Key West, Florida |

A fish that lives at more than one location goes in the file for whichever
of its locations comes **first** in `locations.json`. A Bluegill lives at
Cypress Creek, River Bend and Lake Erie, so it sits in
`fish_cypress_creek_texas.json`. A fish with no `requires.locations` at all
lives everywhere, so it goes in the file for the first location. Which file a fish is in changes nothing in
the game - where it can be caught is still decided by its own
`requires.locations` - but the self-test checks the rule so every fish stays
easy to find.

**Adding a new location?** Add a matching `fish_<location id>.json` file
(it can start as just `[]`) and one line for it in `CONTENT_FILES` in
`js/data/manifest.js`, in the same order as `locations.json`.

Open the file your new fish belongs in.

Each one is an ordinary JSON list: it starts with `[`, ends with `]`, and every fish
sits inside `{ }` with a comma between them.

```json
[
    ... your fish go here ...
]
```

One thing JSON will not let you do is write a comment. If you want to leave
yourself a note, add a field whose name starts with an underscore — the game
skips those on purpose:

```json
{ "_note": "this one is deliberately rare", "id": "moon_carp", ... }
```

Here is the smallest fish that will work:

```json
{
  "id": "mud_sucker",
  "name": "Mud Sucker",
  "type": "fish",
  "family": "panfish",
  "rarity": "common",
  "weight": 60,
  "base_value": 5,
  "size_lb": { "min": 0.2, "max": 2.0 }
}
```

Paste it in before the final `]`, remember the comma after the entry above it,
save, and refresh the browser. That fish is now in the game everywhere.

### What each field does

| Field | What it means |
|---|---|
| `id` | The internal name. Lower case, underscores, never changes. Nothing else in the game may share it. |
| `name` | What the player reads. |
| `type` | `fish`, `junk` or `special`. |
| `family` | Your own grouping, e.g. `bass`, `catfish`. Lures can favour a family, and the journal groups by it. Invent whatever families you like. |
| `rarity` | `common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`. This also decides how hard the fish is to fight — see below. |
| `weight` | How **often** it comes up, not how heavy it is. `100` is common, `1` is very rare. |
| `base_value` | What it sells for **at a creek**, before size and market effects. Where it is caught multiplies this — see "What a fish sells for" under Tuning the market. |
| `size_lb` | How heavy it can be. Most catches land near the bottom of this range. |

> **`weight` versus `size_lb` catches everyone out once.**
> `weight` is frequency. `size_lb` is pounds. They have nothing to do with
> each other.

### Weight is relative, not a percentage

Weights only compete against the other things that survived the same filter.
A weight of `1` next to five commons at `100` is genuinely rare. That same `1`
in a night-fog-deep pool where only three things qualify is not rare at all.

That is the whole trick of the game: **narrowing the pool is how a player makes
rare things findable.**

---

## Making a fish hard to find

Add a `requires` block. Every field inside it is optional.

```json
{
  "id": "midnight_eel",
  "name": "Midnight Eel",
  "type": "fish",
  "family": "eel",
  "rarity": "rare",
  "weight": 8,
  "base_value": 70,
  "size_lb": { "min": 1.0, "max": 9.0 },
  "requires": {
    "locations": ["lake_erie"],
    "depth": ["deep"],
    "time": ["night"],
    "weather": ["rain", "storm"],
    "seasons": ["summer"],
    "bait_tags": ["cutbait", "worm"],
    "min_line_lb": 12,
    "max_line_visibility": 2
  }
}
```

| Requirement | Meaning |
|---|---|
| `locations` | Only at these places. Ids from `locations.json`. |
| `depth` | `shallow`, `mid`, `deep`. |
| `time` | `dawn`, `day`, `dusk`, `night`. |
| `weather` | `clear`, `cloudy`, `rain`, `storm`, `fog`. |
| `seasons` | `spring`, `summer`, `fall`, `winter`. |
| `bait_tags` | Needs **at least one** of these tags on the hook. Tags come from baits, lures and rigs. |
| `rig_tags` | Needs a **rig** carrying at least one of these tags: `bottom`, `float`, `drift`, `finesse`, `weedless`. Only the rig's own tags count, never the bait's or lure's. Checked on top of `bait_tags`, so the fish needs both. |
| `max_line_visibility` | Refuses line more visible than this. `1` is nearly invisible line, `5` is very visible. |
| `min_line_lb` | **The odd one out — read below.** |

### `min_line_lb` is not a filter

Every other requirement stops the fish biting. `min_line_lb` does not.

The fish **bites anyway**, and then snaps your line during the fight. The
player loses it and gets told *"your 8lb line snapped"*.

That is deliberate. It is how a player finds out that something bigger lives
here, and it is the strongest reason they have to go looking for better gear.

### Fishing a fish differently in one place: `requires_at`

A fish that lives in several places can need different things in one of
them. Add a `requires_at` block keyed by location id, and list only the
fields that are different there. Everything else comes from `requires`.

```json
"requires": {
  "locations": ["cypress_creek_texas", "river_bend", "lake_erie"],
  "depth": ["mid", "deep"],
  "bait_tags": ["worm", "stinkbait", "cutbait"]
},
"requires_at": {
  "river_bend": { "rig_tags": ["bottom"] }
}
```

Channel catfish bite a worm on a bare hook at the creek and at Lake Erie,
but at Cypress River Bend they also want a bottom rig. The journal shows
each place's version in that place's section.

- `locations` can't go in a `requires_at` block. Where a fish lives is only
  ever set in `requires.locations`; the checker warns you if you try.
- A `requires_at` key has to be one of the fish's own `locations`, or the
  block never comes into play. The checker warns about that too.

---

## Making a fish reward the right setup

Add a `perfect_setup` block. Every field inside it is optional, same rule as
`requires` — a field you leave out just means that species has no preference
there.

```json
{
  "id": "midnight_eel",
  "perfect_setup": {
    "rod": "carbon_finesse_rod",
    "line": "fluoro_15",
    "bait": "cut_mullet",
    "lure": "glow_jig",
    "rig": "steel_leader_rig",
    "depth": "deep"
  }
}
```

Fishing with the exact gear a species prefers raises its odds of biting —
each field that matches multiplies the chance a little further, so matching
two or three fields already helps, not just matching all of them. A field
that is present but does not match never hurts; there is no penalty here,
only a bonus. `perfect_setup.depth` has to be one of the depths the fish's
own `requires.depth` already allows, or the checker will tell you the
perfect setup could never actually apply.

There is deliberately no `reel` field — a reel changes how a fight feels,
never what bites in the first place, so it has nothing to be "preferred"
about.

This is the foundation a later system builds on: catching a species enough
times gradually reveals what it prefers, one fact at a time, rather than
handing you the whole `perfect_setup` block up front.

---

## How hard a fish is to fight

You do not write that per fish. It comes from `rarity`, through
`data/difficulty_tiers.json`.

A `rare` fish automatically gets rare-tier hookset windows, stamina, and a
narrow tension band. Change `difficulty_tiers.json` once and you have retuned
every fish in the game.

If you want **one** fish to break the pattern — a common that fights like a
demon — add a `fight_override`. Only the fields you list change; the rest still
come from the tier.

```json
"fight_override": { "stamina": 12, "aggression": 0.8 }
```

Leave it out entirely (or write `null`) for the normal case.

### What each tier field does

| Field | What it changes |
|---|---|
| `hookset_bar_ms` | How long the hook-set bar takes to fill once the fish bites |
| `hookset_miss_escape` | The chance a missed hook set loses the fish (0 to 1) |
| `min_fight_steps` | The fewest minigames a fish of this rarity plays after the hook set, whatever its size: 0 none, 1 Rod pull, 2 Rod pull and Reel it in, 3 the whole fight |
| `rod_pull_beats` | How many circles the Rod pull rhythm has |
| `stamina` | How long the fight lasts |
| `tension_band_width` | How wide the safe band is. Narrower is harder |
| `min_tension_floor` | Where the bottom of the band sits. Higher means you must keep real pressure on |
| `stamina_recovery_rate` | How fast the fish recovers when the line goes slack |
| `aggression` | How fierce the fish is, 0 to 1 - how often it runs, jumps and dives. Each fish rolls its own around this |

Since 2026-10-11 a fish does not simply play its own rarity's row. How hard it
fights comes mostly from **how big it is for its species**, with rarity setting
where that starts and ends - see `fight_difficulty` in `game_config.json`, which
explains every number. In short:

- Each fish gets a fight difficulty from 0 to 1. `range_by_rarity` gives each
  rarity a range; the smallest of its kind gets the start of it, one at its
  species' maximum the end.
- The fields in `blended_fields` (stamina, band width and so on) are blended
  between these rows by that number: 0 is the common row, 1 the mythic row.
- `steps_at_difficulty` decides how many minigames a fish plays: each number its
  difficulty reaches adds one. `min_fight_steps` above is the fewest it ever
  plays. Together they decide how much of the game is a reflex test. None of it
  needs a code change.

### If fights feel wrong

The feel numbers are all in `game_config.json` under `"fight"`, and each one is
commented. The two that matter most:

- `stamina_drain_per_second` — how quickly fights end
- `tension_speed_reference_band` and `tension_speed_band_exponent` — how twitchy
  the meter is on rare fish. Raising the exponent toward 1 makes every tier feel
  about the same; lowering it toward 0 makes rare fish frantic.

---

## Two independent ways to lose a fish

Keep these separate in your head, because keeping them separate is what makes
the gear interesting:

| Axis | Comes from | Controls |
|---|---|---|
| **Skill** | `rarity` | How hard the fight is |
| **Gear** | `size_lb` | Whether the line snaps or the rod breaks |

A small legendary is brutal to land on perfectly good tackle. A fat common
catfish just needs a strong enough rod and is otherwise easy. If you merge
these two ideas, half the design space disappears.

There is one more gear rule, and it is about the **water**, not the fish. At
a lake or ocean venue, a rod, reel or line from a **lower tier** than the
venue can lose the fish: "Your reel couldn't keep up." Each piece adds
`outclassed_gear.chance_per_piece_per_tier_below` in `game_config.json` (25%
today), once for every tier it is below the venue. So a whole river kit at a
lake loses 75% of fish, and one river reel with a lake rod and line loses 25%.
Gear from the venue's tier or higher loses nothing, and bait, lures and rigs
never count. Creek and river venues have it set to 0, so it does nothing
there. This is what makes each tier's own boxes worth opening. The "Your
setup" panel on the fishing screen warns when it applies.

---

## Adding gear

Same idea, different files. `rods.json`, `reels.json`, `lines.json`,
`baits.json`, `lures.json`, `rigs.json`.

Gear is **a key, not a power number.** A rod does not make you better at
fishing — it changes which fish are on the table at all.

**Every piece of gear names a `tier`**: `creek`, `river`, `lake` or `ocean`.
That is the tier's tackle boxes it mostly comes out of. A creek box is almost
all creek gear, with only a tiny chance of something bigger. Pick the lowest
tier where the gear is the right tool: a light spinning rod is creek gear, a
catfish rod is river gear, a trolling rod is lake gear, a stand-up offshore rod
is ocean gear. Gear with no `tier` can come out of any box.

The tier matters twice: it decides which box the gear comes from, and at lake
and ocean venues gear from a lower tier loses fish (see "Two independent ways
to lose a fish" above). So each of those tiers needs rods, reels and lines
that can catch **everything** at its venues, including the tiny fish. That is
why the lake has the light Ice Jigging and Kokanee Trolling rods, and the
ocean has Saltwater Fluoro for line-shy fish like permit.

After adding gear or fish, run `node tools/check-gear-tiers.mjs`. It lists any
fish a player can't land with their own tier's gear, and any rare fish at a
river venue that creek gear can land.

The most useful fields:

- **Baits and lures** carry `tags`. Those tags are what `bait_tags` on a fish
  is matched against. A lure tagged `minnow` satisfies a fish that wants
  `minnow`, exactly like real minnow bait would.
- **`bite_speed_mod`** shortens or lengthens the wait before something bites
  (`rollWaitMilliseconds`, `js/game/fight.js`) — above 1 is faster, below 1
  is slower. Both baits and lures can write one; when a setup carries both, a
  bait's own value always wins over the lure's, and the lure's is only ever
  read as a fallback when the bait has none. This has always been true of
  bait; lures only got the legal right to set one in roadmap 3 phase 41 —
  before that the schema had no rule for it at all, so a lure's
  `bite_speed_mod` was silently ignored as an unrecognised field, not
  applied. Leave it off and that piece of gear has no opinion on bite speed.
- **`depth_bonus`/`depth_lock`** open up or pin down which depths a setup can
  fish. `depth_bonus` (an array of depths, like a rod's own `depth_reach`)
  adds a depth the rod alone could not reach. `depth_lock` overrides
  everything else and restricts fishing to only the depths it names — for
  gear that is physically incapable of anything else, the way a topwater
  popper or a dry fly can only ever work the surface. Shown on the Gear
  screen as "Also reaches" and "Depth lock" respectively
  (`describeGearStats`, `js/ui/view-gear.js`).
- **`family_weight_mods`** makes a lure favour a family:
  `{ "bass": 2.0 }` means bass are twice as likely on it.
- **`type_weight_mods`** shifts fish against junk against special:
  `{ "junk": 0.5 }` halves how much rubbish you drag up.
- **Lines** have `strength_lb` (what it can hold) and `visibility` (1 to 5).
  Strong and invisible should not usually be the same line — that tension is
  where interesting choices come from.
- **Rods** have `depth_reach` and `max_fish_lb`. An optional `min_fish_lb`
  keeps a rod from ever biting on anything whose known maximum size can't
  clear that bar — small fry just never show up in the pool, so only give a
  rod one when "won't bother with small fish" fits its theme (a big-game rod,
  say). Unlike `max_fish_lb`, this is a hard filter on what can bite at all,
  not a fight-outcome check.
- **Rigs** (`rigs.json` — the optional sixth setup slot, renamed from
  `tackle` in roadmap 3 phase 40) are the most flexible gear type: the same
  `tags`/`depth_bonus`/`depth_lock`/`family_weight_mods`/`type_weight_mods`
  a bait or lure can use, plus `line_strength_bonus_lb` (what a steel leader
  adds to the line's own `strength_lb` — see `computeEffectiveLineStrength`,
  `js/engine/conditions.js`). Like lures, a rig never wears down gradually;
  instead a failed cast risks losing it outright, same mechanic, same
  `durability.lure_rig_loss_chance_by_rarity` table. The slot is optional,
  but a fish can ask for one: its `rig_tags` requirement is matched against
  the rig's `tags` only. The five rig-only tags are `bottom` (on the bottom),
  `float` (under a bobber), `drift` (rolled along by the current), `finesse`
  (small and slow) and `weedless` (slides through cover).

### Category words: writing a rod without typing its numbers

Rods, reels and lines can describe themselves with **one word** instead of a
handful of numbers. These five are set up:

| File | Field | Words it accepts |
|---|---|---|
| `rods.json` | `power` | `ultralight` … `monster` (9 rungs, `big_game` genuinely used starting phase 45 - Amazon River's Arapaima/Piraiba, joined by Caspian Sea's Russian Sturgeon in phase 46; `monster` genuinely used starting phase 46 - Caspian Sea's Beluga Sturgeon) |
| `rods.json` | `action` | `slow` … `extra_fast` |
| `rods.json` | `length` | `short` … `extra_long` |
| `reels.json` | `family` | `spincast`, `spinning`, `baitcast`, `conventional`, `conventional_trolling`, `electric`, `fly` |
| `lines.json` | `material` | `monofilament`, `copolymer`, `fluorocarbon`, `braid`, `wire` |

So this rod:

```json
{
  "id": "river_stick",
  "name": "River Stick",
  "value": 120,
  "power": "medium_heavy",
  "action": "fast",
  "length": "medium",
  "type": "spinning",
  "depth_reach": ["shallow", "mid"]
}
```

gets `max_fish_lb`/`min_fish_lb` from `rod_power_table`, `hookset_window_mod`
from `rod_action_table`, and `cast_reach_bonus` from `rod_length_table` — all
in `game_config.json`. Edit one row there and **every** rod of that power (or
action, or length) moves with it. `cast_reach_bonus` is added to the player's
own cast-bar result before it decides which depth band a cast lands in — see
`depthFromCastPower`, `js/game/fight.js` — so a long rod turns a mediocre cast
into one that still reaches deep water, and a short one makes even a good
cast fall short.

`type` is different again: it names the family of reel a rod is built
around (`spinning`, `baitcast`, `conventional`, `electric`), and since
roadmap 3 phase 42 it is genuinely enforced — just not through the
CATEGORY_TABLES mechanism above, because the table it needs
(`rod_type_fit_table`) doesn't fill numbers onto the rod itself; it
relates a word on the rod to words on a *different* piece of gear (the
equipped reel), and is only meaningful once both are equipped together at
runtime. `computeSetupFitness` (`js/engine/conditions.js`) does that
comparison, `rod_type_fit_table` says which reel `family` words count as a
fit for each rod `type` — real-world cousins included, not just an exact
word match (a `spincast` reel fits a `spinning` rod; `conventional_trolling`
fits `conventional`). `fly` is deliberately in no row at all, since there
is no fly-style rod in the game yet — every fly reel is a soft mismatch
everywhere until Fly Fishing (a later, optional phase) gives it something
to actually fit. A rod can override the table entirely for itself with its
own `fits_reel_families`. A mismatch is never a wall: `fight.
mismatched_reel_penalty` (`js/game/fight.js`) scales the reel's own
`retrieve_speed` and `drag_lb` down — the fight runs, just less
efficiently. A fitting pair (including a rod or reel with no `type`/
`family` at all — nothing to compare, so nothing is penalized) is
completely unaffected.

A reel's own `retrieve_speed` and `drag_lb` are different again — unlike a
rod's `power`/`action`/`length`, these are written **per item**, not derived
from `reel_family_table`, because the real reel catalog has 55 distinct
gear ratios and drag ratings, not five. `family` still comes from the table
(it's the one thing a whole family really does share), and a reel that
writes nothing of its own for `retrieve_speed`/`drag_lb` still falls back to
its family's row — that's exactly what the six `fly` reels do: the sheet
gives no real numbers for that family, so they lean on `fly`'s row in
`reel_family_table` rather than guessing at data that doesn't exist. Both
fields have a real, live effect on a fight (`js/game/fight.js`):
`retrieve_speed` scales how long Reel it in takes once the fish is
worn down (see the `reel_in` block in `game_config.json`), and `drag_lb` is the top of the **drag setting** the player
chooses on the Fish screen before casting. The fight compares that setting
with the fish's own weight: heavier drag tires the fish faster but narrows
the green band, lighter drag is forgiving but the fish runs more often - see
the `fight` block in `game_config.json` for every number.

Four things worth knowing:

- **A number you write yourself always wins.** Put `"max_fish_lb": 42` on the
  rod above and it keeps 42, while `min_fish_lb` still comes from the table.
  The override is per field, not all-or-nothing — so one odd rod can break the
  pattern without giving up the shorthand for everything else.
- **The words are not optional decoration.** A word that is not in the
  vocabulary at the bottom of `game_config.json` is an error, and a word in the
  vocabulary with no row in its table is an error too — `type` included,
  just checked by its own rule (`validateRodTypeFitTable`,
  `js/data/validator.js`) rather than the generic per-word check every
  other category field shares. `check-content.mjs` names both either way.
- **Not every number belongs in a table — and even a table field can need a
  per-item exception.** A line's `strength_lb` stays on the line itself,
  because that is exactly what separates one spool of braid from the next.
  Tables are for what a whole category shares — but "shares" is a
  simplification, not a law. The real 40-line catalog (`lines.json`,
  roadmap 3 phase 39) leans on `line_material_table` for `visibility` and
  `tension_forgiveness` almost everywhere, *except* every real braid line
  writes its own lower `visibility` than the family default. Braid is
  visible in general, but a genuinely heavy braid needed to be less visible
  than that default allowed, or no line in the game could ever satisfy an
  `80lb-and-invisible` fish requirement — `check-content.mjs` caught this
  for real, not hypothetically, mid-phase. The fix was a handful of
  per-item overrides, not a rewrite of the table: the family default still
  describes the ordinary case, it just isn't a promise that nothing can
  differ from it.
- **There is no `cast_power` field any more.** It used to be required on
  every rod and read by nothing — `length` is the real mechanic that field's
  name always promised.

You never have to use a category word. A rod with its numbers typed out and no
`power` at all works exactly as it always did.

### `rarity` is optional on gear — leave it off for a box-only design

Every fish and junk item still needs `rarity` — it decides how hard the fight
is. Gear is different: `rarity` on a rod, reel or line is now **optional**.

Leave it off and something changes about what the item means. "Muskie
Hunter" isn't a common rod or a mythic rod — it's just Muskie Hunter. The
*copy* a tackle box hands over gets its own rarity rolled on the spot, so two
players who both pull a Muskie Hunter can end up with a common that wears
out in a week and a mythic that lasts for months. Durability, loss chance and
the rarity shown on the Gear screen all follow that rolled rarity, not
anything written on the rod itself.

Write `rarity` on a rod the way you always did and nothing changes — that
rod always is that rarity, exactly as before.

This is not the same thing as *wearing down*. Only rods, reels and lines
have a condition bar (`WEARABLE_STORES`, `js/game/durability.js`) — lures
and rigs never wear gradually, they risk being lost outright on a failed
cast instead (`lure_rig_loss_chance_by_rarity`). But **rolled rarity applies
to all five** — a lure or a rig rolls one exactly like a rod does, it just
has no condition bar to show alongside it. The Gear screen conflated the
two for a while: until roadmap 3 phase 41 fixed it, a rarity-less lure or
rig showed a blank rarity tag and no "Loss risk" line at all, because
`view-gear.js` only ever resolved a card's rolled instance for the three
wearable stores. Worth knowing if you are ever reading that code rather
than just writing content against it.

**One thing this does NOT cover**: `starter_setup`, `emergency_gear` and
`starter_gear` in `game_config.json` hand a rod straight to the player, with
no box roll in between — so if one of them names a rarity-less rod, there is
never a moment a rarity gets rolled, and it would be treated as
indestructible. `check-content.mjs` warns if you do this. Give that rod an
explicit `rarity` instead.

**Bait is the one exception to all of this — it keeps writing `rarity`
directly, on every item, always.** Rods, reels, lines, rigs and lures are
all tracked as individual *instances* in `inventory.gear`: each copy a
tackle box hands over gets its own `instanceId` and can have its own rolled
rarity, independent of every other copy of the same item. Bait is not — it
lives as a plain
`{ contentId, usesRemaining }` stack, and a second pull of a bait you
already carry just tops the same stack up (`stowGrantedBait`,
`js/game/inventory.js`). There is no separate copy to roll a rarity onto in
the first place, which is the same reason bait was already exempt from
durability and from the lure/rig loss-on-failure mechanic. So on
`baits.json`, `rarity` still means exactly what it always meant: how hard a
box is to pull, and what colour tag the shop card shows. Leaving it off a
bait is a mistake, not a design choice — `check-content.mjs` will not catch
it the way it catches a rarity-less starter rod, so double check by eye.

---

## Adding a location

`data/locations.json`. Each one names a weather profile, which is what gives the
place its own sky.

**Keep the file sorted by tier, low to high** — creek, then river, then lake,
then ocean. Several screens read the file's own order as the progression
ladder: the travel list and the Journal's venue grouping both show places in
the order they appear here. A new venue dropped in the wrong place will still
work, it will just show up in an odd spot on those screens.

```json
{
  "id": "mangrove_flats",
  "name": "Mangrove Flats",
  "water_type": "brackish",
  "available_depths": ["shallow", "mid"],
  "weather_profile": "coastal_storm",
  "unlock_cost": 3500,
  "tier": "ocean",
  "travel_fee_same_tier": 60,
  "travel_fee_up_tier": 150,
  "description": "Tangled roots and tannin water. Everything in here has teeth."
}
```

`unlock_cost` of `0` means it is open from the start. Anything higher has to be
bought before the player can fish there.

**`gateway`** (optional, `true`) marks the one place in each tier the player has
to unlock first. A gateway needs the gateway of the tier below it, and every
other place in a tier needs that tier's own gateway. Give each tier exactly one
gateway, and make it the expensive unlock — it is the big step up. The other
places in the tier should be cheaper, because once you're in a tier, moving
around it is about collecting different fish.

**`sell_price_multiplier`** (optional) nudges what fish caught here sell for, on
top of the tier's own multiplier. It is how every place in one tier is tuned to
earn about the same. Leave it off for x1.

**`tier`** is one word from `vocabulary.location_tiers` (creek, river, lake,
ocean, low to high) — the ladder the player climbs. **`travel_fee_same_tier`**
and **`travel_fee_up_tier`** are what this place charges to travel to, per
trip, depending on whether you're coming from the same tier or a lower one;
moving to an equal-or-lower tier than the one you're already in is always
free. Order entries in this file by tier, low to high — the travel screen and
the journal's venue grouping both read the file order as the ladder.

**`available_depths` matters more than it looks.** A rod can only reach depths
the location actually has, so a place with only `shallow` quietly locks out
every deep-water fish. The content checker warns you when a fish requires a
depth that none of its allowed locations offer.

**`boat_only_depths`** and **`boat_rental_cost`** (both optional) wall off some
of a location's `available_depths` behind a rented boat. List the gated depths
in `boat_only_depths` — they must already appear in `available_depths`, or the
checker will catch it — and set `boat_rental_cost` to what a day's rental
costs. A location can be entirely boat-gated (every one of its
`available_depths` also in `boat_only_depths`), which makes it unreachable on
foot at all — that's deliberate for somewhere like a wreck offshore. Leave
both fields out for a place that is fully reachable on foot.

## Adding weather

`data/weather_profiles.json`. Weather works in two layers:

1. At the start of each day, one **day type** is rolled — `clear_day`,
   `scattered` or `stormy`.
2. The day is cut into blocks of a few hours, and each block rolls its own
   **state** from that day type's odds.

```json
{
  "id": "mountain_lake",
  "name": "Mountain Lake",
  "block_hours": 3,
  "day_type_odds": { "clear_day": 55, "scattered": 30, "stormy": 15 },
  "day_types": {
    "clear_day": { "states": { "clear": 80, "cloudy": 20 } },
    "scattered": { "states": { "clear": 30, "cloudy": 45, "rain": 25 }, "afternoon_rain_boost": 2.5 },
    "stormy":    { "states": { "cloudy": 25, "rain": 50, "storm": 25 } }
  },
  "afternoon_hours": { "from": 14, "to": 18 },
  "night_fog": { "chance": 0.3, "from": 22, "to": 9 },
  "intensity": {
    "clear":  { "min": 0, "max": 0 },
    "cloudy": { "min": 0, "max": 1 },
    "rain":   { "min": 1, "max": 2 },
    "storm":  { "min": 2, "max": 3 },
    "fog":    { "min": 1, "max": 3 }
  }
}
```

- **`afternoon_rain_boost`** multiplies rain and storm odds during
  `afternoon_hours`. That is the Florida pattern: showers on a timetable.
- **`night_fog`** is checked before anything else, so fog overrides the day
  type. Its window may **wrap past midnight** — `from: 22, to: 9` means 22:00
  through 09:00.
- **`intensity`** is flavour only. Fish filter on the state, never the number.

### The trap worth knowing about

**A rare sky makes a rare fish, and two rare things multiply.**

If a fish needs night *and* fog, what matters is not how often it is foggy —
it is how much of your fog window overlaps the night band. Get that wrong and
the fish is not rare, it is impossible, and nothing will tell you. That exact
mistake made The Pier Ghost a once-every-seven-years fish.

The way to check is to let the world run:

```
node tools/simulate.mjs --days=360
```

That prints what share of casts happened under each sky and in each time band,
along with everything that was caught. If your rare fish never shows up over a
few of those, it is not rare — it is unreachable.

To test a specific sky without waiting for it, use **More → Content testing**
in the game, or hold it on the command line:

```
node tools/simulate.mjs --casts=50000 --time=night --weather=fog
```

---

## Adding a tackle box

`data/tackleboxes.json`. Each tier has two boxes that give **one item each**:
a Tackle Box (rods, reels or lines) and a Bait Box (baits, lures or rigs).

```json
{
  "id": "night_box",
  "name": "Night Fisher's Box",
  "cost": 400,
  "tier": "lake",
  "slots": 1,
  "guaranteed": [
    { "slot": 1, "pool": "baits_lures_rigs" }
  ],
  "rarity_odds": {
    "common": 40, "uncommon": 35, "rare": 20, "epic": 4.5, "legendary": 0.5
  },
  "pity": { "rarity": "rare", "after_boxes": 6 },
  "description": "Everything in it glows, rattles, or smells."
}
```

- **`tier`** says which tier's gear the box mostly holds. How often it hands out
  gear from other tiers is set once for every box, in `game_config.json` under
  `gear_tier_odds`.
- **`pool`** can be `any_gear`, one gear file (`rods`, `lures`...), or one of the
  two groups `rods_reels_lines` and `baits_lures_rigs`.
- **Price a box by what a player at that tier earns**, not by what is inside.
  Selling what comes out should get back less than the box cost, or opening
  boxes becomes a way to make money.

- **`rarity_odds`** are the real odds, and the shop prints them on the card.
  They are relative weights, so they do not have to total 100 — but the checker
  warns you if they do not, because if they say 40 you probably meant 40%.
- **`guaranteed`** puts a floor under a numbered slot. `min_rarity` means "at
  least this", so a guaranteed rare slot can still roll an epic.
- **`pity` is required.** After N boxes with nothing at or above that rarity,
  the next box is forced to contain one. Without it, unlucky players stall and
  quit. The counter is per box type and is shown to the player.

If you write a rarity into the odds that no gear actually has, the box steps
**down** the ladder rather than handing out nothing — so the slot is never
wasted, and you get an item one tier lower instead of a broken box.

## Adding an upgrade

`data/upgrades.json`. These grow the four inventories.

```json
{
  "id": "second_rod_tube",
  "name": "Second Rod Tube",
  "description": "Room for the rod you keep meaning to try.",
  "cost": 800,
  "grows_store": "gear",
  "extra_slots": 4,
  "requires_upgrade": "tackle_tray"
}
```

`grows_store` is one of `gear`, `bait`, `livewell`, `display`.
`requires_upgrade` makes it a later tier — leave it out for a first tier.

## Adding a boat

`data/boats.json`. Not an upgrade, on purpose: an upgrade only ever grows one
inventory and cannot say "removes the boat rental fee", and a boat needs both.

```json
{
  "id": "flats_skiff",
  "name": "Flats Skiff",
  "description": "Draws almost nothing. Goes almost anywhere.",
  "cost": 12000,
  "grows": { "gear": 8, "livewell": 8 },
  "requires_boat": "jon_boat"
}
```

`grows` is a small map from inventory name to extra slots — any subset of
`gear`, `bait`, `livewell`, `display`, not just gear and livewell, though those
two are what a boat usually carries. `requires_boat` makes it a later tier —
leave it out for a first tier. Boats form one chain across the whole file
(not four separate families the way upgrades do), walked the same way.

Owning **any** boat, whichever tier, permanently waives the boat rental fee
at every location — there is no separate field for this, it is simply what
owning a boat means. The Boats tab itself only appears in the Shop once the
player has fished at an ocean-tier location at least once.

**Keep these tighter than feels comfortable.** Scarcity is the point: a full
gear inventory is what forces the player to decide what a setup is actually
*for*, which is the real decision in this game.

## Making a special item hand over gear

Give it a `grants` block. It rolls like one pull from the tackle box of the
tier it was caught in — the same rarity and gear tier odds — with `min_rarity`
as a floor. So a cache pulled up at a creek holds creek gear.

```json
{
  "id": "smugglers_crate",
  "name": "Smuggler's Crate",
  "type": "special",
  "rarity": "legendary",
  "weight": 0.3,
  "base_value": 900,
  "grants": { "pool": "any_gear", "count": 1, "min_rarity": "epic" },
  "requires": { "depth": ["deep"], "min_line_lb": 30 }
}
```

A special with **no** `grants` block just sells for its `base_value` like
anything else, so both kinds are fine to write.

---

## Tuning the market

### What a fish sells for

A fish's `base_value` is what it is worth at a creek. The tier of the place it
was **caught** multiplies that, from `economy.tier_price_multipliers` in
`game_config.json`, and a place can nudge its own prices with
`sell_price_multiplier`. The sell screen shows it as a "Caught at ..." line.
Junk and special items are not multiplied — they keep their own prices.

The targets these are tuned to, in money per game day (about 73 casts) with
that tier's own gear: creek about 200, river about 700, lake about 2,500,
ocean about 8,000. Lower-tier gear earns much less at lakes and oceans, because
it loses fish there: a river kit earns about river money at a lake, and a lake
kit about lake money at an ocean. To check a place, run the simulator with a
real setup and look at "per day". The numbers jump around by 10-20% from run
to run, because a few rare fish are worth a lot, so run it a few times:

```
node tools/simulate.mjs --location=lake_erie --days=30 --boat --depth=deep --rod=big_lake_rod --reel=big_water_70_reel --line=sturgeon_mono_line --bait=large_baitfish_bait
```

`--boat` pretends you own a boat, so boat-only depths are open.

### Sale bonuses

There is no content file for sale bonuses — they build themselves from what is
already in your fish and location files. What a bonus can *be about* is set in
`game_config.json` under `"bonuses"`:

```json
"bonuses": {
  "roll_every_hours": { "min": 6, "max": 10 },
  "how_many_at_once": { "min": 1, "max": 3 },
  "multiplier":       { "min": 1.5, "max": 3.0 },
  "duration_hours":   { "min": 8, "max": 24 },
  "kinds": ["family", "rarity", "water_type", "trophy"],
  "trophy_min_fraction": 0.75
}
```

Every kind reads the content rather than a written list:

- **family** — every `family` you have used on a fish
- **rarity** — every rarity at least one fish actually is
- **water_type** — every `water_type` in `locations.json`
- **trophy** — anything caught at or above `trophy_min_fraction` of its own
  size range

So **writing a new family into one of the fish files makes bonuses start appearing for it**
with no other change. Remove a kind from `kinds` and that sort of bonus stops
being rolled.

### Why this matters more than it looks

A bonus on a fish the player can already catch is a nice afternoon. A bonus on
one they **cannot currently reach** is the strongest reason your game has to
send them back to the tackle boxes.

That means the interesting families to write are the ones that need a
particular setup — a rig they do not own yet. If every family is catchable on
the starter gear, the bonus board has nothing to push against.

### Price decay

```json
"economy": {
  "decay_step_per_sale": 0.05,
  "decay_floor": 0.25,
  "decay_recovery_days": 3
}
```

Each sale of a species knocks 5% off its price, down to a 25% floor. Every
three in-game days without selling one, it wins a step back. Raise
`decay_recovery_days` to punish farming harder; lower it to be kinder.

---

## Seeing what is missing

`check-content.mjs` finds what is **broken**. This finds what is **thin**:

```
node tools/coverage.mjs
```

It counts your fish by rarity, by family, and by every condition they can
require, and draws each as a bar so gaps stand out by shape rather than by
comparing numbers. The questions it answers:

- **Is there anything to catch at each time of day, in each sky, each season?**
  A band with nothing in it means an hour of the game where the water is dead.
- **Does every location have enough?** A place the player pays to unlock and
  then finds nearly empty is a bad trade.
- **Does every bait tag have fish that want it?** A tag no fish wants is a bait
  nobody has a reason to buy — the gear is there and does nothing.
- **Is a family thin?** Families are what the sale bonuses target, so a family
  with one fish makes a thin afternoon when the market asks for it.
- **Can a brand new player reach enough?** They need variety in the first
  twenty casts to believe the game has depth.

Nothing it prints is an error. Every line is a question worth asking.

---

## Checking your work

After every batch of new content, run:

```
node tools/check-content.mjs
```

It will tell you the file, the entry, the field, and what is wrong — and if it
looks like a spelling slip, it suggests what you probably meant:

```
x  fish_lake_erie.json > midnight_eel > requires.bait_tags[0]
     No bait, lure or rig currently has the tag "cutbat",
     so nothing you own can catch this yet.
     Did you mean "cutbait"?
```

It also catches the mistakes that are otherwise completely invisible, like a
fish that wants both 40lb line **and** invisible line when no line in the game
is both. That fish would look perfect in the file and never be catchable.

Then check it feels right:

```
node tools/simulate.mjs --time=night --weather=rain --depth=deep
```

---

## Things you are allowed to do

- **Add a field the game does not use yet.** It is ignored, and listed as a
  note in case it was a typo. Write data ahead of features freely.
- **Write a note to yourself.** Any field starting with `_` is skipped
  entirely, e.g. `"_note": "make this rarer once the jetty opens"`.
- **Add a new family.** No list to update. The journal picks it up.
- **Add a new rarity.** Add it to `vocabulary.rarities` in `game_config.json`,
  add a matching block to `difficulty_tiers.json`, and add a colour in
  `css/base.css`. Then it works everywhere.
- **Fold or remove a piece of gear.** Add the old id to `retired_content` in
  `game_config.json`, pointing at what replaced it:
  `"ned_rig": "finesse_rig"`. A save that still holds the old item gets the
  new one instead, equipped and in saved setups too. Without that line the
  item just disappears from the save, with a warning.

## Things that will bite you

- A **missing comma** between two entries, or **one comma too many** before the
  final `]`. This is the most common mistake by a wide margin. Press `F12` in
  the browser and the Console tab gives you the line number, or run
  `node tools/check-content.mjs` which prints it for you.
- **Curly quotes** from a word processor. You need straight `"` quotes.
  Use a code editor, not Word.
- A **number in quotes**: `"weight": "60"` is text, not a number. The checker
  catches this and says so.
- **Reusing an id.** The second entry quietly hides the first. The checker
  catches this too.
