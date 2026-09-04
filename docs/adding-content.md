# Adding content

This is the guide to the thing you will do most: adding fish, gear and places
to the game without touching any code.

Everything here lives in the `data` folder.

---

## The one rule that makes this work

**A missing field means "no restriction".**

You only write down what matters. A fish that can be caught anywhere, at any
time, on anything, is four lines long. A fish that only appears on foggy summer
nights in deep water on cut bait is the same four lines plus five more.

That is why 500 fish is a realistic goal by hand.

---

## Your first fish

Open `data/fish.js`.

The very first line and the very last line are wrappers that hand the list to
the game — leave those two alone:

```js
defineContent("fish.js", [      <-- leave this line alone

    ... your fish go here ...

]);                              <-- and this one
```

Between them it is an ordinary list: it starts with `[`, ends with `]`, and
every fish sits inside `{ }` with a comma between them. That part is written in
plain JSON exactly as you would expect.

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
| `base_value` | What it sells for before size and market effects. |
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
    "locations": ["lake_pier"],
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
| `locations` | Only at these places. Ids from `locations.js`. |
| `depth` | `shallow`, `mid`, `deep`. |
| `time` | `dawn`, `day`, `dusk`, `night`. |
| `weather` | `clear`, `cloudy`, `rain`, `storm`, `fog`. |
| `seasons` | `spring`, `summer`, `fall`, `winter`. |
| `bait_tags` | Needs **at least one** of these tags on the hook. Tags come from baits, lures and tackle. |
| `max_line_visibility` | Refuses line more visible than this. `1` is nearly invisible line, `5` is very visible. |
| `min_line_lb` | **The odd one out — read below.** |

### `min_line_lb` is not a filter

Every other requirement stops the fish biting. `min_line_lb` does not.

The fish **bites anyway**, and then snaps your line during the fight. The
player loses it and gets told *"your 8lb line snapped"*.

That is deliberate. It is how a player finds out that something bigger lives
here, and it is the strongest reason they have to go looking for better gear.

---

## How hard a fish is to fight

You do not write that per fish. It comes from `rarity`, through
`data/difficulty_tiers.js`.

A `rare` fish automatically gets rare-tier hookset windows, stamina, and a
narrow tension band. Change `difficulty_tiers.js` once and you have retuned
every fish in the game.

If you want **one** fish to break the pattern — a common that fights like a
demon — add a `fight_override`. Only the fields you list change; the rest still
come from the tier.

```json
"fight_override": { "stamina": 12, "erratic": 5 }
```

Leave it out entirely (or write `null`) for the normal case.

### What each tier field does

| Field | What it changes |
|---|---|
| `hookset_window_ms` | How long you get to react to the bite |
| `perfect_window_ms` | The bright band in the middle of that window |
| `stamina` | How long the fight lasts |
| `tension_band_width` | How wide the safe band is. Narrower is harder |
| `min_tension_floor` | Where the bottom of the band sits. Higher means you must keep real pressure on |
| `stamina_recovery_rate` | How fast the fish recovers when the line goes slack |
| `erratic` | How unpredictable the direction changes are |
| `direction_change_ms` | How often it changes direction |
| `fight_style` | `none`, `tension` or `full` — see below |
| `skip_fight_under_rod_fraction` | Skip the fight for a fish this small relative to the rod |

`fight_style` decides which stages a fish of that rarity actually runs:

- **`none`** — it just comes in once the hook is set
- **`tension`** — short fight, tension meter only
- **`full`** — tension meter plus pulling against the fish's direction

This is the dial that decides how much of the game is a reflex test. If you
wanted every fish to fight, set every tier to `full`. If you wanted the game to
be pure collecting, set them all to `none`. Neither needs a code change.

### If fights feel wrong

The feel numbers are all in `game_config.js` under `"fight"`, and each one is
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

---

## Adding gear

Same idea, different files. `rods.js`, `reels.js`, `lines.js`,
`baits.js`, `lures.js`, `tackle.js`.

Gear is **a key, not a power number.** A rod does not make you better at
fishing — it changes which fish are on the table at all.

The most useful fields:

- **Baits and lures** carry `tags`. Those tags are what `bait_tags` on a fish
  is matched against. A lure tagged `minnow` satisfies a fish that wants
  `minnow`, exactly like real minnow bait would.
- **`family_weight_mods`** makes a lure favour a family:
  `{ "bass": 2.0 }` means bass are twice as likely on it.
- **`type_weight_mods`** shifts fish against junk against special:
  `{ "junk": 0.5 }` halves how much rubbish you drag up.
- **Lines** have `strength_lb` (what it can hold) and `visibility` (1 to 5).
  Strong and invisible should not usually be the same line — that tension is
  where interesting choices come from.
- **Rods** have `depth_reach` and `max_fish_lb`.

---

## Checking your work

After every batch of new content, run:

```
node tools/check-content.mjs
```

It will tell you the file, the entry, the field, and what is wrong — and if it
looks like a spelling slip, it suggests what you probably meant:

```
x  fish.js > midnight_eel > requires.bait_tags[0]
     No bait, lure or tackle currently has the tag "cutbat",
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
- **Add a new rarity.** Add it to `vocabulary.rarities` in `game_config.js`,
  add a matching block to `difficulty_tiers.js`, and add a colour in
  `css/base.css`. Then it works everywhere.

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
