# Fishing Collect-a-Thon — Game Design Specification v1.0

> **Purpose of this document:** This is a complete build specification written to be handed to a coding agent. It defines every system, data format, and build phase. Content (fish, gear, items) lives in JSON files that the designer expands independently — the code must never require changes to add content.

---

## 1. Concept Summary

A fishing game with loot-crate progression. The player buys tackle boxes (loot crates) containing random gear, assembles rod setups from that gear, and fishes. Different setups reach different fish. Fish are sold for money, money buys more tackle boxes.

**The central design idea:** there are two nested random pulls. The tackle box is the first pull. Every cast is the second pull. The gear from the first pull determines *which table* the second pull rolls on. Gear is not a power number — it is a key that unlocks a different pool of possible catches.

### Core Loop

1. Buy a tackle box → get random gear
2. Assemble a rod setup from available gear
3. Fish with it → discover what that setup catches
4. Keep / display / sell / release the catch
5. Sell for money → buy more tackle boxes
6. Rotating sale bonuses push the player toward setups they wouldn't otherwise build

### Design Pillars

- **"One more cast."** Every cast must have a nonzero chance of something surprising.
- **Discovery over grinding.** The player is learning a system, not repeating an action.
- **Content scales without code.** 500+ catchable things, all data.
- **No art dependency.** UI-driven presentation — meters, cards, lists, silhouettes. No sprite or animation pipeline required.

---

## 2. Platform & Technical Decisions

| Decision | Choice | Reason |
|---|---|---|
| Platform | Web app (HTML/CSS/JavaScript) | One build covers Windows, Mac, Linux, tablet, phone |
| Input | Pointer events | Mouse and touch handled by the same code path |
| Rendering | DOM + CSS for UI, Canvas only for meters/bars | No art assets needed |
| Content | External JSON files, loaded at startup | Designer expands content without touching code |
| Save data | Browser local storage, JSON blob | No server, no accounts |
| Desktop packaging | Deferred — wrap the same build later if wanted | Not needed for v1 |

**Layout requirement:** design mobile-first, single-column, with tap targets no smaller than 44px. Desktop gets the same layout with more breathing room. Do not build two separate UIs.

---

## 3. Architecture: The Code/Content Split

This is the most important section of the spec. Get this boundary wrong and the project bottlenecks.

### Code owns (built once, rarely changed)
- The catch engine (filtering and weighted rolling)
- The fishing minigame state machine
- Time, weather, and season simulation
- Economy math (price decay, bonuses)
- Inventory, setup assembly, and validation
- Journal tracking and save/load
- All UI

### JSON owns (expanded forever by the designer)
- Every catchable thing (fish, junk, special items)
- Every piece of gear (rods, reels, lines, baits, lures, tackle)
- Tackle box definitions and drop tables
- Locations
- Weather profiles
- Progression/upgrade definitions
- The difficulty curve (`difficulty_tiers.json`)

### Rules the code must follow

1. **The code never hardcodes an ID.** No `if (fish.id === "largemouth_bass")` anywhere.
2. **The code never assumes a count.** It must work with 5 fish or 5,000.
3. **Unknown fields are ignored, not errors.** The designer can add fields ahead of features.
4. **Missing optional fields mean "no restriction."** This keeps data entries short.
5. **On startup, validate all JSON and report problems in a readable list** — bad IDs, missing references, malformed numbers. The designer is dyslexic and will make typos; the game must say *exactly* which file and which line is wrong instead of failing silently.

---

## 4. Data Schemas

### 4.1 Catchables (`fish_<location>.json`, `junk.json`, `special.json`)

All of them use the **same schema and the same engine**. The fish are split into one file per location purely to keep them easy to find; they all pour into one fish list. The `type` field is the only difference. This means one filter and one roll handles everything.

```json
{
  "id": "largemouth_bass",
  "name": "Largemouth Bass",
  "type": "fish",
  "family": "bass",
  "rarity": "common",
  "weight": 100,
  "base_value": 12,
  "size_lb": { "min": 1.0, "max": 8.0 },
  "fight_override": null,
  "description": "A broad-mouthed ambush predator common to warm freshwater.",
  "requires": {
    "locations": ["lake_pier", "river_bend"],
    "depth": ["shallow", "mid"],
    "time": ["dawn", "day", "dusk"],
    "weather": ["clear", "cloudy", "rain"],
    "seasons": ["spring", "summer", "fall"],
    "bait_tags": ["worm", "minnow"],
    "min_line_lb": 8
  }
}
```

**Field notes:**

- `type` — `fish` | `junk` | `special`. Junk = old boots, cans. Special = message bottles, sunken chests, gear crates.
- `weight` — relative frequency, not a real-world weight. A `1` is far rarer than a `100`. Weights only compete against other entries that survived the same filter.
- `rarity` — cosmetic tier for UI framing and pack reveal drama. Suggested tiers: `common`, `uncommon`, `rare`, `epic`, `legendary`, `mythic`.
- `fight_override` — **normally `null`.** Fight difficulty is inherited from the fish's `rarity` via `difficulty_tiers.json` (§4.5). Only fill this in for the rare fish you deliberately want to break the pattern — a scrappy common fish that fights above its tier, or a lazy legendary that doesn't. Any field placed here replaces the inherited tier value; unlisted fields still inherit.
- `size_lb` — rolled per catch; skews toward the low end unless a "trophy" roll triggers (see §7.3).
- **`requires` — every field is optional. An absent field means no restriction.** A fish with an empty `requires` can be caught anywhere, anytime, on anything. This is what keeps 500 entries writable by hand.
- `min_line_lb` — if the equipped line is weaker, the fish still bites but the line **snaps** during the fight. This is intentional and a major discovery moment.

### 4.2 Gear (`rods.json`, `reels.json`, `lines.json`, `baits.json`, `lures.json`, `tackle.json`)

```json
// rods.json
{
  "id": "medium_spinning_rod",
  "name": "Medium Spinning Rod",
  "rarity": "common",
  "cast_power": { "min": 20, "max": 65 },
  "depth_reach": ["shallow", "mid"],
  "hookset_window_mod": 0,
  "max_fish_lb": 15,
  "value": 40
}

// lines.json
{
  "id": "braid_20",
  "name": "20lb Braided Line",
  "rarity": "uncommon",
  "strength_lb": 20,
  "visibility": 3,
  "tension_forgiveness": 0.8,
  "value": 60
}

// baits.json
{
  "id": "live_shrimp",
  "name": "Live Shrimp",
  "rarity": "uncommon",
  "tags": ["shrimp", "crustacean", "saltwater"],
  "bite_speed_mod": 1.3,
  "type_weight_mods": { "fish": 1.2, "junk": 0.7, "special": 1.0 },
  "consumable": true,
  "uses": 15,
  "value": 25
}

// lures.json
{
  "id": "deep_diving_crank",
  "name": "Deep Diving Crankbait",
  "rarity": "rare",
  "tags": ["crankbait", "flash", "deep"],
  "depth_bonus": ["deep"],
  "family_weight_mods": { "bass": 2.0, "pike": 1.5 },
  "consumable": false,
  "value": 120
}
```

**Line `visibility`** (1–5) matters for `max_line_visibility` on skittish fish — clear-water species reject heavy visible line.

**`tension_forgiveness`** widens the safe band in the fight minigame. Higher = more forgiving.

### 4.3 Locations (`locations.json`)

```json
{
  "id": "lake_pier",
  "name": "Municipal Lake Pier",
  "water_type": "freshwater",
  "available_depths": ["shallow", "mid"],
  "weather_profile": "inland_humid",
  "unlock_cost": 0,
  "description": "A worn public pier. Where everyone starts."
}
```

Ship v1 with **three locations**. The system supports unlimited.

### 4.4 Tackle Boxes (`tackleboxes.json`)

```json
{
  "id": "standard_box",
  "name": "Standard Tackle Box",
  "cost": 250,
  "slots": 4,
  "guaranteed": [
    { "slot": 1, "pool": "any_gear", "min_rarity": "common" },
    { "slot": 4, "pool": "any_gear", "min_rarity": "uncommon" }
  ],
  "rarity_odds": {
    "common": 60, "uncommon": 27, "rare": 10, "epic": 2.5, "legendary": 0.5
  },
  "pity": { "rarity": "rare", "after_boxes": 8 }
}
```

**Pity counter is required.** After N boxes without a `rare` or better, force one. Without this, unlucky players stall and quit.

### 4.5 Difficulty Tiers (`difficulty_tiers.json`)

Fight difficulty is **inherited from rarity**, not written per fish. Each fish declares its rarity and picks up this whole curve automatically.

```json
{
  "common": {
    "aggression": 0.15,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.2,
    "catch_after_hookset": 0.85,
    "rod_pull_beats": 3,
    "catch_after_rod_pull": 0.95,
    "stamina": 3,
    "tension_band_width": 0.45,
    "min_tension_floor": 0.1,
    "stamina_recovery_rate": 0.5
  },
  "rare": {
    "aggression": 0.4,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.45,
    "catch_after_hookset": 0,
    "rod_pull_beats": 5,
    "catch_after_rod_pull": 0.14,
    "stamina": 7,
    "tension_band_width": 0.24,
    "min_tension_floor": 0.3,
    "stamina_recovery_rate": 1.2
  },
  "legendary": {
    "aggression": 0.7,
    "hookset_bar_ms": 1200,
    "hookset_miss_escape": 0.65,
    "catch_after_hookset": 0,
    "rod_pull_beats": 7,
    "catch_after_rod_pull": 0,
    "stamina": 14,
    "tension_band_width": 0.12,
    "min_tension_floor": 0.48,
    "stamina_recovery_rate": 2
  }
}
```

Define an entry for every rarity tier. The curve above shows three of them; fill in `uncommon`, `epic`, and `mythic` between these points.

**Why this lives in its own file:** it lets you retune the entire game's difficulty by editing one small file instead of hunting through hundreds of fish entries. It also keeps a typical fish entry down to four or five lines.

**Field notes:**
- `aggression` — 0 to 1. How often the fish runs in Wear it out and jumps or dives in Reel it in. Each fish's own is this, plus a little for size and luck.
- `hookset_bar_ms`, `hookset_miss_escape`, `catch_after_hookset` — how fast the hook-set bar fills, the chance a missed hook set loses the fish, and the chance a clean one simply lands it (§6.3).
- `rod_pull_beats`, `catch_after_rod_pull` — how many circles the Rod pull rhythm has, and the chance the fish is caught once it is played (§6.4).
- `tension_band_width` — the size of the safe zone, as a fraction of the meter. Narrower = harder.
- `min_tension_floor` — where the bottom of the safe band sits. Higher = you must actively keep pressure on or lose the hook.
- `stamina_recovery_rate` — how fast the fish recovers when you ease off. High values punish passive play, which is what makes legendary fights tense rather than just long.

---

## 5. The Catch Engine

The heart of the game. It is deliberately small.

### 5.1 Resolution order

**Step 1 — Build the condition set.** Combine the equipped setup and current world state into a flat object:

```
{
  location: "lake_pier",
  depth: "mid",              // from cast power + rod depth_reach + lure depth_bonus
  time: "dusk",
  weather: "rain",
  season: "summer",
  tags: ["shrimp","crustacean","saltwater"],   // from bait + lure
  line_lb: 20,
  line_visibility: 3
}
```

**Step 2 — Filter.** Walk every catchable in the merged pool. Keep it only if **every** field present in its `requires` is satisfied. Absent fields auto-pass.

**Step 3 — Apply weight modifiers.** For each surviving entry, start from its base `weight`, then multiply by any matching `type_weight_mods` and `family_weight_mods` from the equipped bait, lure, and tackle.

**Step 4 — Weighted roll.** Sum all final weights, roll a random number in that range, walk the list until the running total passes the roll. That entry is the catch.

**Step 5 — Roll size.** For fish, roll `size_lb` skewed low, with a small trophy chance for a near-max roll.

That is the entire engine. Everything else in the game is presentation, economy, or content.

### 5.2 Fallback rule

If the filter returns an empty list, the cast returns a **guaranteed junk item** with a message like "Nothing's biting here." Never crash, never return null. This will happen when players build nonsense setups, and it should feel like feedback, not a bug.

### 5.3 Why "unique spawn conditions" are free

A fish that only appears at night, in rain, in summer, on deep tackle with shrimp bait is not new code. It is one entry with five fields filled in. The engine does not change. This is what lets content scale to 500+ without touching the build.

---

## 6. Fishing Minigame

Eight stages, rebuilt in roadmap 4 (see `docs/roadmap-4.md` for how each was built and measured). **Most catches never see all of them** — common fish are usually caught at the hook set, and only the rarer ones are fought all the way in. That is what keeps the game free of a learning curve while still giving big catches real depth. Every number below lives in `data/difficulty_tiers.json` (per rarity) or `data/game_config.json` (everything else).

**Between every stage** there is a random 350–550ms settling pause: the next stage is visible but ignores presses until it goes live. Every stage uses **one action button** (tap or hold; Space or Enter on a keyboard).

```
1 Power -> 2 Waiting -> 3 Will it bite?
                          |- nobody bites -> "Nothing bit" + hints          (end)
                          '- BITE! -> 4 Fish Happens (set the hook)
                                        |- missed -> maybe it escapes        (end)
                                        |- common/uncommon/junk: 85% caught  (end)
                                        '- 5 Rod pull
                                              |- misses -> maybe it escapes  (end)
                                              |- caught: common/uncommon/junk 95%,
                                              |          rare 14%, epic 7%   (end)
                                              '- 6 Wear it out (fish only) -> 7 Reel it in -> CAUGHT
   8 Heads up!: a 15% chance as stages 5, 6 and 7 start - never once the fish is caught
```

### 6.1 Stage 1 — Power (the cast)

A bar fills and empties; the player taps to stop it. Where it stops decides how far the cast goes, and that decides the depth. The depth zones (Shallow | Mid | Deep) are drawn on the bar so the player can aim. The **rod's rarity** sets how fast the bar sweeps and how much it wobbles (a common rod is quick and unsteady, an epic one slow and smooth); rod length stretches the cast, thin line casts further and heavy line shorter.

### 6.2 Stages 2 and 3 — Waiting, and Will it bite?

Up to **three fish swim by** during the wait, at random moments 2–25 seconds in, sooner with better bait. Which can be there depends on the venue, the depth reached and the season, weighted by rarity, bait/lure/rig attraction, perfect-setup matches, and up to +15% for a mounted trophy or high familiarity. Each is given its size and its **aggression** the moment it appears.

Each fish checks, in turn: its feeding time, the weather, what is on the hook, how visible the line is, whether the rod can even feel it, and whether the bait is a sensible size for it. The first one that is happy bites. One that is not swims off and leaves a hint that never names it ("Something big circled, but it isn't feeding at this hour"). If none bite, the cast ends with **"Nothing bit"** and the hints. A **Reel in** button gives up on a quiet cast. Junk and special items are simply snagged.

### 6.3 Stage 4 — Fish Happens (setting the hook)

The bite hits with the signature sound, a flash and a shake. The hook-set bar fills once, 0 to 100%; a target zone sits somewhere between 40% and 100%, with a brighter **perfect** strip in its middle third. Stop the bar inside the zone to set the hook; letting it run out is a miss.

- The zone's size comes from the **tackle's rarity**: the rarer of bait and lure (10% of the bar for common up to 20% for mythic), plus the rig (+1% to +6%). A sensitive rod slows the bar a little.
- A **perfect** set sells the fish for 15% more and makes Wear it out and Reel it in a little easier.
- A **miss** may lose the fish: 20% for common up to 75% for mythic, plus up to +20% for a fish near its species' maximum size. One that stays on is "Still on — barely!" and always goes on to Rod pull.
- After a clean set, common and uncommon fish, junk and special items are **caught right there 85% of the time**.

### 6.4 Stage 5 — Rod pull

A row of circles (3 for common up to 7 for legendary and mythic) flashes once in a rhythm; then a ring closes on each one in the same rhythm, and the player presses as it lands (120ms grace either side). The first miss in an encounter loses the fish 25% of the time, and each miss after that adds 28%. Once the rhythm is played, common, uncommon and junk are caught 95% of the time, rare 14%, epic 7%, legendary and mythic never.

### 6.5 Stage 6 — Wear it out (fish only)

Hold to pull, let go to ease off, and keep the tension marker in the green band until the fish's energy is gone. Below the band the hook works loose; above it the line parts.

- **The drag setting.** A slider on the Fish screen, set before casting and remembered per reel. Against this fish's weight, heavier drag tires it faster but narrows the band; lighter drag widens the band but lets the fish **run** more — taking line and some of its energy back. Aggressive fish run more.
- **Line strength.** Pulling too tight stresses the line faster when the drag is heavy for it, and faster again when the fish outweighs it. That is how a fish up to **2x the line's strength** can still be landed — with a light drag and a careful hand.
- The band from the tier is widened by the line's `tension_forgiveness`, and a perfect hook set gives back a little more.

#### Two independent difficulty axes

This is still the core rule. **Rarity and size are separate, and must never be merged.**

| Axis | Driven by | Controls |
|---|---|---|
| **Skill** | `rarity` → difficulty tier | Hook-set speed and escape, Rod pull beats, stamina, band width, aggression |
| **Gear** | `size_lb` → gear check | Whether the line snaps or the rod fails |

A small legendary can be brutal to land on perfectly adequate tackle, while a fat common catfish just needs a strong enough rod.

#### Gear failure (the size axis)

A fish heavier than the rod's `max_fish_lb` breaks the rod; a species that needs heavier line than the player has, or a fish more than 2x the line's strength, snaps it. **The break is a designed lesson, not a random one:** it happens a moment into Rod pull, so the fish is felt first, and the message names what failed — *"Your 8lb line snapped — that fish was over 12lb."*

### 6.6 Stage 7 — Reel it in

Every tap pushes a marker along a bar; the fish keeps pulling it back (harder if it is aggressive). With the marker in the green range the fish comes in — fastest at the centre, slower at the edges, not at all outside — at the reel's `retrieve_speed`. Every few seconds the fish **JUMPS** or **DIVES**, after a short warning: stop tapping until it settles. Each tap during one has a 5% chance the hook pulls free, +3% for every extra tap. A jump also costs a little progress; a dive drags the marker back hard. A perfect hook set makes them rarer and the hook less likely to pull. Junk and special items skip Wear it out and come straight here, with no jumps or dives.

### 6.7 Stage 8 — Heads up!

A surprise with a 15% chance as Rod pull, Wear it out or Reel it in starts. Tap at the right speed for 5, 10 or 15 seconds: a dial shows the live taps per minute, with the hidden target in green and no numbers, and a bar fills while the needle is in the green. The target comes from the fish's rarity (80–120 for common up to 210–250 for mythic) and rises by 55 each time it comes up again in the same encounter. **Win:** the fish sells for 2–6% more. **Lose:** a random 3–15% chance it gets away.

### 6.8 Escapes

Each way of losing a fish has its own message ("It spat the hook.", "It threw the hook on the jump!", "It slipped away."). A fish that gets away is never written in the journal — the player never saw it — and the lure or rig can be lost, as with any failed cast.

### 6.9 Accessibility requirement

A settings toggle for **"Simplified Fights"** reduces every catch to cast, wait and hook set: no Rod pull, Wear it out, Reel it in or Heads up!. Because there is no fight to win it in, any fish heavier than the line snaps it. Some players want the collection, not the reflex test — and this protects the "no learning curve" pillar.

### 6.10 Checking the balance

`node tools/simulate-encounter.mjs` plays thousands of encounters with a skilled, an average and a sloppy computer player and prints the catch rate for every rarity, and where the escapes happen. Run it after any change to the numbers above.

---

## 7. Time, Weather & Seasons

### 7.1 Time

Each cast advances the clock by a **random 12–25 minutes**. This makes days feel consistent in length without being countable. A day runs 24 in-game hours; fishing is allowed at all hours, and night has its own catch pool.

Time bands: `dawn` (5–8), `day` (8–17), `dusk` (17–20), `night` (20–5).

### 7.2 Weather

Modeled loosely on a Florida-peninsula pattern, as requested. Two layers:

**Layer 1 — Day type.** Rolled at the start of each day from the location's `weather_profile`:
- `clear_day` — no precipitation
- `scattered` — one or two short shower blocks, afternoon-biased
- `stormy` — extended rain, possible storm intensity

**Layer 2 — Blocks within the day.** Each block has a state (`clear`, `cloudy`, `rain`, `storm`, `fog`) and an intensity 0–3. On `scattered` and `stormy` days, shower probability spikes sharply between 14:00 and 18:00.

Weather is a `requires` field, so rare weather creates rare fish naturally. **Do not overbuild this** — it is a filter input, not a simulation.

### 7.3 Seasons

Days advance a season counter. Suggested: 15 days per season, 4 seasons. Seasons are a `requires` field, which means seasonal fish create a long-term collection goal that a player cannot rush.

---

## 8. Economy

### 8.1 Sell price with decay

```
final_price = base_value
            × size_multiplier
            × decay_multiplier
            × active_bonus_multiplier
```

- **`size_multiplier`** — scales from 0.7 at minimum size to 2.5 at max size.
- **`decay_multiplier`** — `max(0.25, 1 - (0.05 × times_sold))`. Floors at 25% after 15 sales of that species. This is what forces variety instead of farming one fish.
- **Decay recovery:** each species regains one "sold" step every 3 in-game days, so old fish become worth selling again. Without this, the player eventually runs out of profitable options.

### 8.2 Rotating sale bonuses

Every **6–10 in-game hours** (randomized), roll 1–3 active bonuses. Each targets one of:
- a `family` ("Bass are in demand")
- a `rarity` ("Collectors want rare fish")
- a `water_type` or location origin
- a size bracket ("Trophy catches only")

Multiplier 1.5×–3.0×, duration 8–24 in-game hours. Show them prominently with a countdown. **This is the system that makes gear variety matter** — a bonus on a fish the player can't currently reach is the strongest possible motivation to open another tackle box.

### 8.3 Money sinks

Tackle boxes, inventory upgrades, location unlocks, bait restocking, and display case slots.

---

## 9. Inventory & Progression

### 9.1 Inventory types (separate caps)

| Store | Starting cap | Purpose |
|---|---|---|
| Gear inventory | 20 slots | Rods, reels, lines, lures, tackle |
| Bait inventory | 8 stacks | Consumables |
| Livewell | 10 fish | Unsold catches |
| Display case | 6 fish | Permanently kept, removed from selling |

Caps are purchasable upgrades. **Scarcity is the point** — a full gear inventory forces the player to decide what a setup is *for*, which is the actual strategic decision in this game.

### 9.2 Setup assembly

A setup requires: **1 rod + 1 reel + 1 line + (1 bait OR 1 lure)**, with an optional tackle slot. The player can save named setups (e.g. "Deep Night Rig") and swap freely between casts at no cost. Show a live preview of what conditions the current setup produces.

### 9.3 Progression ladder

1. Livewell and gear capacity upgrades
2. Second and third locations
3. Higher tackle box tiers (better rarity odds)
4. Display case expansion
5. Journal hint purchases (see §10)

---

## 10. The Journal (Discovery System)

**This system is not optional.** Without it, the random rolls read as noise and the loop collapses into a slot machine.

### For each caught entry, record and display:
- Name, type, family, rarity, artwork placeholder
- Times caught, biggest recorded size, first-caught date
- **The conditions of every successful catch**: location, depth, time band, weather, season, and the bait/lure tags used

That last line is the whole system. After three catches of the same fish, the player can *see* the pattern themselves.

### For uncaught entries:
- Show a silhouette with a locked name
- Show **one** revealed condition hint (e.g. "Prefers deep water") after the player has fished that location a few times
- Allow purchasing further hints with money — a meaningful money sink that directly serves the collection goal

### Also include:
- Completion percentage, overall and per-family
- A filter for "catchable with my current setup" — this closes the loop between the journal and the gear screen

---

## 11. Save Data

One JSON blob in local storage, versioned:

```json
{
  "save_version": 1,
  "money": 1250,
  "day": 34,
  "season": "summer",
  "clock_minutes": 870,
  "weather_state": { "type": "rain", "intensity": 2, "block_ends_at": 1020 },
  "current_location": "lake_pier",
  "inventory": { "gear": [], "bait": [], "livewell": [], "display": [] },
  "saved_setups": [],
  "journal": { "largemouth_bass": { "count": 7, "biggest_lb": 6.2, "conditions_seen": [] } },
  "sold_counts": { "largemouth_bass": 4 },
  "active_bonuses": [],
  "pity_counters": { "standard_box": 3 },
  "upgrades": [],
  "settings": { "simplified_fights": false }
}
```

**Include `save_version` from day one** and write the loader to migrate old saves rather than discard them. Content will change constantly; saves should survive it.

**Missing-content rule:** if a save references an ID that no longer exists in the JSON, skip that entry with a console warning. Never crash on load.

---

## 12. Build Order

Build in this order. Do not skip ahead — each phase should be playable.

### Phase 1 — Prove the loop (target: ~12 fish, 1 location)
- JSON loading + validation reporting
- The catch engine (§5) with a debug button that just resolves a cast instantly
- Basic inventory and a single hardcoded starter setup
- Sell with price decay
- Minimal journal (caught / not caught)

**Gate: is "one more cast" fun with 12 fish and no minigame?** If not, stop and fix the design before continuing.

### Phase 2 — The fishing minigame
- The minigame stages with the scaling rules from §6 (rebuilt as eight stages in roadmap 4)
- Line-snap and rod-limit failure messages
- Simplified Fights toggle

### Phase 3 — World systems
- Time advancement, weather blocks, seasons
- Multiple locations with unlocks
- Junk and special item types in the pool

### Phase 4 — The crate loop
- Tackle boxes with reveal animation, rarity odds, and pity counters
- Full setup assembly UI with condition preview
- Inventory caps and upgrades

### Phase 5 — Economy depth
- Rotating sale bonuses with countdown UI
- Decay recovery over time
- Display case

### Phase 6 — Discovery polish
- Full journal with condition history
- Silhouettes, hints, purchasable reveals
- Completion tracking and "catchable now" filter

### Phase 7 — Content scale-out
- Designer expands JSON toward 500+ entries
- Code should require **zero** changes during this phase. If it does, something in §3 was built wrong.

---

## 13. Deliberately Deferred

Not in v1. Listed so they aren't accidentally designed in:

- Multiplayer, trading, leaderboards
- Fish breeding or aquarium simulation
- Boats and open-water navigation
- Crafting or gear upgrading (gear is found, not built)
- Story or NPC quest lines
- Achievements (add after the journal proves itself)

---

## 14. Open Questions for the Designer

Decide these before or during Phase 4:

1. Should gear be sellable, or only fish? (Recommendation: yes, at low value — it solves inventory pressure.)
2. Should bait be purchasable directly, or only from tackle boxes? (Recommendation: purchasable, or running out becomes a dead end.)
3. Should there be a soft failure state — can the player go broke with no bait and no sellable fish? (Recommendation: a free basic bait always available.)
4. How many tackle box tiers at launch? (Recommendation: three.)
5. Do special items grant gear directly, or currency? (Recommendation: gear — it's a better reveal moment.)

---

## 15. Handoff Notes for the Coding Agent

- The designer is a beginner programmer, dyslexic, and most familiar with C# syntax. **Comment generously, name variables in full words, and avoid clever one-liners and dense chained expressions.**
- Keep files small and single-purpose. Prefer many short files over a few long ones.
- The designer will primarily edit JSON, not code. **Validation error messages are a core feature, not a nicety** — they must name the file, the entry ID, and the specific problem in plain language.
- Never hardcode content IDs in logic (§3, rule 1). This is the single most important constraint in this document.
