# Phase status

The build order is section 12 of [the design spec](design-spec.md).
The rule is that each phase must be playable before the next one starts.

| Phase | State |
|---|---|
| 1 — Prove the loop | Done. Gate passed. |
| 2 — The fishing minigame | **Done.** |
| 3 — World systems | **Done.** |
| 4 — The crate loop | **Done.** |
| 5 — Economy depth | **Done.** |
| 6 — Discovery polish | **Done.** |
| 7 — Content scale-out | **Underway. The engine is proven; the content is yours.** |

**The seven spec phases are done, and Phase 8 (the look) from the roadmap is built.** What comes next is planned in
[roadmap.md](roadmap.md) — fourteen requested changes across Phases 8 to 18,
with two decisions flagged that need your answer before their phases come up.

---

## Phase 1 — what was asked for, and what is there

| Asked for | State |
|---|---|
| JSON loading + validation reporting | Done, and then some — see below |
| The catch engine with a debug button that resolves a cast instantly | Done. All five steps of spec section 5 |
| Basic inventory and a single hardcoded starter setup | Done, plus simple gear swapping — see the scope note below |
| Sell with price decay | Done, with the full breakdown shown to the player |
| Minimal journal (caught / not caught) | Done, plus condition history — see the scope note below |

### Where I went past the brief, and why

**Gear swapping on the Gear screen.** The brief says "a single hardcoded
starter setup", and the full setup assembly UI is Phase 4. But the gate
question is whether the loop is fun, and the central design idea is that
*different setups reach different fish*. There is no way to judge that without
being able to change the setup. So the Gear screen lets you swap what you
already own, and nothing else. The Phase 4 pieces — tackle boxes, saved named
setups, capacity upgrades — are deliberately absent.

**The journal already records catch conditions.** Phase 1 only needs caught or
not caught. But if the condition history did not start recording now, then on
the day Phase 6 arrives every existing save would have an empty history and the
whole discovery system would start from zero. It costs nothing to record it
from the first cast, so it does.

**The "what's out there" panel on the Fish screen.** This is a development
tool, not a player feature. It shows every catchable the current setup can
reach with its exact odds, and behind a toggle, everything it cannot reach with
the reason why. Phase 6 replaces it with the journal's hint system, where the
player has to work these things out. Until then it is how you see what your
content is actually doing.

**The command line tools.** `check-content.mjs`, `simulate.mjs` and
`self-test.mjs`. See [START-HERE.md](../START-HERE.md).

### Where I deliberately stopped short

- **No minigame.** Casting resolves instantly, which is exactly what Phase 1
  asks for. Every stage of Phase 2 has a place to slot into already.
- **Time, weather and seasons do not move.** They sit at fixed values you set
  by hand in the Conditions panel. Phase 3 replaces that panel.
- **No tackle boxes.** `tackleboxes.json` is written and validated, but nothing
  opens one yet. That is Phase 4.
- **No sale bonuses.** The price formula multiplies by an "active bonus" that
  is always 1 for now. Phase 5 fills it in; the formula does not change.
- **Junk and special items are already in the pool.** Spec section 3 lists them
  under Phase 3, but the fallback rule in section 5.2 needs junk to exist from
  day one, and they use the identical schema, so holding them back would have
  meant writing code to exclude them and then deleting it.

---

---

---

## Phase 2 — the fishing minigame

| Asked for | State |
|---|---|
| All five stages with the scaling rules from spec 6 | Done |
| Line-snap and rod-limit failure messages | Done in Phase 1, now they break mid-fight instead of instantly |
| Simplified Fights toggle | Done, under **More → Settings** |

### The five stages

1. **Cast** — a power bar you tap to stop. Where it lands decides your depth,
   inside what the rod can reach. It shows you which depth you are about to hit
   while the bar moves, so it is a choice rather than a guess. Accuracy is never
   tested.
2. **Wait** — 2 to 15 seconds, divided by the bait's `bite_speed_mod`. The panel
   edge lights up just before the bite so the moment is readable. **The catch is
   decided at the start of this stage**, which is what lets every later stage be
   scaled to what is actually on the line.
3. **Hookset** — a reaction window from the fish's difficulty tier, adjusted by
   the rod's `hookset_window_mod`. Hit the bright band in the middle for a
   perfect set (less stamina on the fish, and a better price). Hit it anywhere
   else and you get a short tap-to-set sequence. Miss it and the catch is gone,
   bait included.
4. **Fight** — often skipped. Junk just comes up. So does a common fish under
   30% of what the rod can hold. Common and uncommon get a tension meter only.
   Rare and above get the tension meter plus the directional pull.
5. **Land** — a short bar that only fills while the tension is in the band.

### Where the rules live

Almost all of it is data:

- `difficulty_tiers.js` gained `fight_style` (`none`, `tension` or `full`) and
  `skip_fight_under_rod_fraction`. Those two decide which stages a rarity runs,
  so you can change the whole shape of the game without touching code.
- `game_config.js` gained a `fight` block holding every number that controls
  how it feels — tension speed, stamina drain, how long you can sit outside the
  band before losing the fish.

The rules themselves are in `js/game/fight.js`, which draws nothing. The screen
is `js/ui/view-minigame.js`, which decides nothing. That split is why the whole
fight can be tested without a browser — `tools/self-test.mjs` plays a fight
well, then badly, and checks the right thing happens each time.

### Two design bugs found by testing, before you ever saw them

Both were in my own numbers, and both were only visible once the maths was
written out:

**Epic, legendary and mythic fish were literally unwinnable.** Stamina
recovered whenever you were not actively pulling. But holding a steady tension
means constantly easing on and off, so on the high tiers the fish recovered
faster than anyone could possibly drain it. Fixed by letting stamina recover
only when the line has actually gone **slack** — below `min_tension_floor`.
That also gives that field a real job, exactly as the spec describes it.

**The legendary safe band took 0.09 seconds to cross.** About five frames. Not
hard — impossible. Fixed by slowing the tension meter as the band narrows, but
by less than the band shrank. Crossing the band now takes about 0.58s on a
common and 0.23s on a mythic: real precision, humanly possible. The two numbers
that control this are in `game_config.js` and commented.

### Deliberately not done

- Time, weather and seasons still do not move. That is Phase 3, and the
  Conditions panel is still standing in for it.
- Depth is no longer set by hand in that panel, because the cast bar owns it
  now. The "what's out there" panel gained a depth selector instead, so you can
  still see what each depth holds.

---

## Phase 3 — world systems

| Asked for | State |
|---|---|
| Time advancement | Done. Every cast moves the clock 12–25 minutes |
| Weather blocks | Done. Two layers, per location, from `weather_profiles.js` |
| Seasons | Done. 15 days each, derived from the day number |
| Multiple locations with unlocks | Done. Travel and unlock from the Fish screen |
| Junk and special items in the pool | Already done in Phase 1 |

### What actually runs now

The clock moves 12–25 minutes per cast, so a day is roughly 78 casts and never
feels countable. Days roll into seasons at 15 days each. The sky rolls in two
layers exactly as the spec describes: a **day type** at the start of each day
(clear, scattered or stormy), then a **state per block of hours** drawn from
that day type. Showers spike through the afternoon; fog forms overnight and
burns off after sunrise.

The three locations are travelled between from the Fish screen, and the two
paid ones unlock with money. Each location names its own weather profile, so
the coast genuinely has different weather from the lake.

**The catch engine did not change by a single line.** It still reads
`world.time` and `world.weather` as plain words and compares them to a fish's
`requires` block. Weather became a real system and the thing that consumes
weather never noticed — which is the code/content split doing its job.

### Content testing

The world running itself is right for playing and awkward for writing content:
waiting for a foggy summer night to check one fish is not a workflow. So
**More → Content testing** can hold the time, the sky or the season still while
the clock keeps running underneath. `tools/simulate.mjs` uses the same holds.

### The mythic fish was unreachable, and the simulator proved it

`tools/simulate.mjs --days=360` runs the world exactly as the game does.
Running it turned up something no amount of reading would have:

**The Pier Ghost worked out at one sighting every 7.3 in-game years.** Not a
chase — a rumour. It needs night *and* fog, but fog only formed between 01:00
and 08:00, and the night band ends at 05:00. Only four of those seven hours
overlapped, and the fish's weight was 0.08 on top of that.

Two fixes, both data:

- Fog windows can now **wrap past midnight**, and inland fog runs 23:00–08:00.
  That is also more truthful — fog forms over warm water in the late evening.
- The Pier Ghost's `weight` went from 0.08 to **0.4**, which is the lever the
  spec designed for exactly this.

Now: about one sighting per in-game year fishing normally, and 1 in 1,163 casts
for somebody who deliberately hunts foggy nights. Measured over three separate
720-day runs. There is a note on the entry in `fish.js` if you want it rarer.

### A tooling bug this phase caused

`--time` and `--weather` on the simulator silently stopped working the moment
the world started running, because every cast now calls `refreshWorld()` and
recomputes them from the clock. They set the content-testing holds instead now,
which is the supported way to pin a condition. `--depth` became a fixed cast
power, since depth is chosen by the cast bar rather than by the world.

### Deliberately not done

- No tackle boxes yet. That is Phase 4.
- Travel costs no time and no money beyond the unlock price. The spec does not
  ask for either, so neither was invented.

---

## Phase 4 — the crate loop

| Asked for | State |
|---|---|
| Tackle boxes with reveal, rarity odds and pity counters | Done |
| Full setup assembly UI with condition preview | Done |
| Inventory caps and upgrades | Done |

### The Shop

A new tab, with three sections.

**Tackle boxes.** Three tiers, and each card prints its **real odds** as a bar
drawn to scale. A crate that hides its odds asks the player to trust it; one
that prints them lets the player make a decision.

**The pity counter is shown openly too** — *"4 more boxes without an Uncommon
and the next one is guaranteed."* A counter you can see is fair. A counter you
cannot see is just a rumour about the game being nice to you.

Opening a box reveals the slots one at a time, and rarer items get a longer
pause before they land. There is a **Show me everything** button, because
nobody wants the animation on their fortieth box.

**Bait.** Buyable directly. Buying a bait you already carry tops that stack up
rather than taking a second slot.

**Storage.** Ten upgrades across the four inventories, in tiers — a bag before
a case. All of it lives in the new `data/upgrades.js`.

### The open questions from spec section 14

All five are now answered, and every one follows the spec's own
recommendation. Each is a data change if you want it the other way:

| # | Question | Answered | How to change it |
|---|---|---|---|
| 1 | Should gear be sellable? | **Yes**, at 40% of value | `shop.gear_sells_for_fraction` in `game_config.js`. Set it to 0 to turn selling off entirely |
| 2 | Should bait be purchasable? | **Yes**, at its listed value | `shop.bait_price_multiplier` |
| 3 | Soft failure state? | **No** — the free bait can never run out | `free_bait` in `game_config.js` |
| 4 | How many box tiers? | **Three** | Add or remove entries in `tackleboxes.js` |
| 5 | Do specials grant gear or money? | **Gear** | Remove a special's `grants` block and it just sells for its `base_value` |

### The Gear screen

The setup slots now sit above a live **condition preview** showing exactly what
the setup presents to the water: which tags, how strong and how visible the
line is, what depths it reaches, and how many different things bite at each of
those depths right now. Everything on it is a direct input to the catch
engine's filter, so a player who reads it can work out *why* a fish is not
biting.

Setups can be saved under a name and put back on in one tap. Loading a setup
that names gear you have since sold leaves that slot empty and says which piece
is missing, rather than silently equipping something you do not own.

### Nothing is ever lost

Two places could have quietly eaten something, and neither does:

- Gear from a box that will not fit comes back as **overflow**, and the reveal
  screen offers to sell each piece rather than dropping it.
- Selling the last copy of something that is on the rod **takes it off the
  rod**, so you can never be fishing with gear you no longer own.

Both have tests.

### One small thing

Six tabs did not fit on a narrow phone — "More" was cut off at 420px wide. The
tab padding is now tighter below 520px, and all six fit down to 360px, which
covers every phone in common use.

---

## Phase 5 — economy depth

| Asked for | State |
|---|---|
| Rotating sale bonuses with countdown UI | Done |
| Decay recovery over time | Done |
| Display case | Done |

### The market moves

Every six to ten in-game hours, one to three bonuses roll. Each wants a
**family**, a **rarity**, a **water type**, or **trophies**, and pays 1.5× to
3× for the next eight to twenty-four hours. The board shows what it wants, the
multiplier, and a live countdown.

It appears in two places on purpose: the **Fish** screen, where you decide what
to go after, and the **Livewell** screen, where you decide what to sell. The
spec calls this the system that makes gear variety matter — a bonus on a fish
you *cannot currently reach* is the strongest reason the game has to send you
back to the tackle boxes, but only if you can see it.

Bonuses stack. Two at once on the same fish multiply together:

```
Base value                     12
Size                        x1.99
Bass are in demand           x2.5
Collectors want common fish  x1.5
Sells for                      89
```

**No target is ever invented.** Families are read out of `fish.js`, water types
out of `locations.js`, rarities out of whatever fish actually use them. A bonus
for something that does not exist could never pay out, and there is a test that
this cannot happen.

### The market also forgets

Selling the same species repeatedly still drops its price 5% a time down to a
25% floor. Now each species wins **one step back every three in-game days**,
and the livewell card says when: *"The market forgets one sale of these in 3
days."*

It is worked out from the day a species was last sold rather than ticked down
on a timer, so it stays correct however long the game was closed for. Selling
again keeps whatever had already been won back, instead of the old number
springing back the moment you sell one more.

### The display case

Six slots, upgradeable. A fish moved there is kept permanently and **can never
be sold** — keeping one costs you exactly what it was worth, which is the whole
point of the decision. It remembers where and when it was caught. The Livewell
screen is now two halves with a chip between them.

### The first real save migration

`save.js` has had a migration system since Phase 1 with nothing in it. This
phase needed one, because sold counts changed shape:

```
version 1:  soldCounts: { "largemouth_bass": 4 }
version 2:  soldCounts: { "largemouth_bass": { count: 4, lastSoldDay: 12 } }
```

Old counts are kept and dated to the current day, so nobody loses their sales
history — the recovery clock simply starts from when they load. **Tested
against a real version 1 save in a browser**, not just in theory: money,
journal and sale history all came through and the game priced things correctly
straight away.

If you ever change the save shape yourself, that step in `save.js` is now a
worked example to copy.

---

## Phase 6 — discovery polish

| Asked for | State |
|---|---|
| Full journal with condition history | Done |
| Silhouettes | Done, drawn by code |
| Hints, purchasable reveals | Done |
| Completion tracking and "catchable now" filter | Done |

### Silhouettes with no art pipeline

One of the pillars is **no art dependency**, so every silhouette is drawn by
`js/ui/silhouette.js` from the species id. A plain hash of the id decides the
body length, depth, tail spread, dorsal height and nose shape, so the same fish
always looks the same and "the long thin one" becomes something the player
recognises — without anybody drawing 500 fish.

An uncaught fish is a flat dark shape. A caught one takes its rarity colour and
gains an eye.

### Hints

An unknown entry shows `?????`, a silhouette, and whatever has been worked out.

**The first hint is free, but has to be earned** — fifteen casts somewhere the
fish actually lives. That way it arrives as a reward for persistence, not as a
menu option on day one. Fishing somewhere it *doesn't* live earns nothing.

Each hint after that costs more than the last: 60, then 108, then 194, and so
on. They come in a deliberate order — family, then **where**, then what it
wants on the hook, then time, depth, weather, season, and the fiddly gear
requirements last. Knowing where narrows everything else down, so it is worth
the most.

```
Some kind of catfish.
Lives at Municipal Lake Pier or Cypress River Bend.
Wants stinkbait or cutbait on the hook.
Bites at night.
```

**A hint never gives the name away.** That is what catching it buys. This
turned out to matter: a walleye's family *is* "walleye", so the family hint
would have printed the answer. Fish whose family matches their own name now
skip that hint, which is a rule rather than a patch on one entry.

### Catchable now

The filter §10 asks for, and the one that closes the loop between this screen
and the Gear screen. It shows everything the rod in your hands can reach here,
right now, at this time of day and in this weather — across every depth the rod
can manage.

Swapping from worm to dough bait moved it from 20 entries to 15. That is the
central design idea made visible in one tap.

### The condition history

Unchanged since Phase 1, because it has been recording since Phase 1 — that was
the point of doing it early. It now reads back plainly:

```
lake pier, mid water, at night, in clear, during summer - on cutbait (x2)
river bend, deep water, at dusk, in rain, during fall - on minnow
```

The game never summarises it or draws the conclusion. After three catches the
player sees the pattern themselves, which is the whole system.

---

## Phase 7 — content scale-out

This is your phase, not mine. §12 says the code should need **zero** changes
while content grows. So my job was to *prove* that rather than assume it, give
you the tools to expand well, and demonstrate the workflow.

### The 500-entry stress test

I built a throwaway copy of the game with **512 catchables** and measured it.

| | Result |
|---|---|
| Content validation | 90ms |
| Startup in the browser | 567ms |
| Journal with 512 silhouettes | 181ms |
| One cast resolving | **0.083ms** |
| Console errors | none |

**The engine holds.** No content change required a code change — which is the
claim §12 makes, now tested rather than asserted.

Three things the stress test *did* surface, none of which were "content needed
code":

**1. A latent crash.** `computeSellPrice` returned a shorter object for content
that no longer exists than for content that does. Any caller reading the extra
fields would work perfectly until the day you renamed a fish, then crash on a
save mentioning the old name. It now returns the same shape either way.

**2. The completion percentage read 0% at scale.** One catch out of 512 rounds
to zero, so a new player's first few fish showed `0%` and looked broken. The
percentage is now exact, and says "under 1%" rather than "0%" when something
has been caught.

**3. A real performance bug.** Filtering was 96% of the cost of a cast, and
most of *that* was `describeFailure` writing a full English sentence for every
rejected fish on every cast — then throwing it away, because the debug panel
was closed. At 512 entries that is ~450 discarded sentences per cast. It now
only writes the explanation when something is going to read it.

**Casts and tool runs both got roughly twice as fast.** A 360-day simulation at
512 entries went from 8.2s to 4.2s.

### The test suite no longer names content

The suite hardcoded 29 content ids. That meant renaming one fish during Phase 7
would break tests that had nothing to do with it — which rather defeats the
point of a phase about changing content freely.

The tests now *choose* their fixtures from whatever is loaded, holding
themselves to the same rule the code follows (§3, rule 1). **The suite passes
against both the real content and the 512-entry generated set.**

### A new tool: `node tools/coverage.mjs`

`check-content.mjs` tells you what is **broken**. This tells you what is
**missing** — the time band nothing bites in, the family with one fish, the
location with a quarter of the content of the others. Gaps like that are
invisible when you are looking at one entry at a time and glaring when counted.

Run against the existing content, it immediately found:

- **Inlet Rock Jetty had 4 fish** against 21 and 19 elsewhere. You paid 6,000
  to unlock a nearly empty place.
- **Five bait tags no fish wanted** — `baitfish`, `saltwater`, `flash`, `deep`,
  `jig`. Gear was carrying tags that did nothing at all.

### The content roughly doubled

| | Before | After |
|---|---|---|
| Catchables | 37 | **72** |
| Fish | 25 | **54** |
| Locations | 3 | **4** |
| Gear | 30 | **33** |

A fourth location — **The Offshore Wreck**, deep saltwater, 18,000 to unlock —
is the end of the road, holding amberjack, grouper, tarpon and a mythic
swordfish. The jetty went from 4 fish to 19. Every orphan bait tag now has fish
that want it, so every bait has a reason to be bought.

Writing that content exposed one more gap, which is exactly the loop working:

**The validator checked whether any *line* could meet a fish's demands, but not
whether any *rod* could hold it.** I wrote two fish heavier than every rod in
the game. There is now a check for it — and it deliberately only complains
about a fish whose *smallest* example breaks every rod, because a fish that
*can* outgrow your gear is the entire point of the gear axis.

### What is left for you

Everything after this is content, and none of it needs me:

1. Write entries. `node tools/check-content.mjs` after each batch.
2. `node tools/coverage.mjs` to see what is thin.
3. `node tools/simulate.mjs --days=360` to see what a year of it produces.

If you ever find yourself needing a code change to add content, that is worth
saying out loud — it means something in §3 was built wrong, and it is fixable.

## Change: the game no longer needs a web server

**What changed.** The game used to load its content with `fetch()` and use ES
modules. Browsers block both of those when a page is opened straight off your
hard drive, so it needed a little local web server running on a port, started
from a command prompt.

That was several points of failure for no benefit, and on at least one Windows
machine the server process was being killed on startup by local security
software, which made the game impossible to run at all.

**Now:** double-click `index.html`. Nothing else. No server, no port, no
terminal, nothing listening on the network.

**How.** Plain `<script>` tags are *not* blocked from `file://` — only
`fetch()` and modules are. So:

- Content files went from `fish.json` to `fish.js`. The content inside is
  identical JSON; it just has a `defineContent("fish.js", ` wrapper on the
  first line and a `);` on the last.
- The code went from ES modules to plain scripts, loaded in order by
  `index.html`. Every `import`/`export` line is gone.
- `js/boot.js` is new. It creates the one object the content files pour into.
- `serve.sh` and `serve.bat` are deleted.

**What did not change.** The engine, the validator, the economy, the save
system, the schemas and all the content are untouched. The code/content split
in spec section 3 still holds, and no content id appears in code.

**What got better.** A typo in one content file now costs you only that file
instead of the whole load, and the browser reports it with a real line number.
The command line tools now read the script list straight out of `index.html`,
so they load exactly what the browser loads and cannot drift out of step
with it.

**One trade-off worth knowing.** Editors give slightly less help with a `.js`
file than a `.json` one — you lose JSON-specific autocomplete. You still get
syntax checking, and `node tools/check-content.mjs` plus the in-game Data tab
do the real checking either way.

## The Phase 1 gate (passed)

> **Is "one more cast" fun with 12 fish and no minigame?**
> *If not, stop and fix the design before continuing.*

You called this one and we moved on. Kept below because the checks are still
the fastest way to sanity-test a content change. There are 25 fish, 8 junk items and 4 special
items in the data folder, and 20 of them are reachable from the starting setup
at the pier in daylight.

Some things worth doing before you answer:

1. **Just cast forty times** without changing anything and see if you get
   bored. That is the honest version of the test.
2. **Change the bait to Dough Ball** on the Gear screen. Carp and the Golden
   Koi become reachable and half the panfish do not. That swap is the whole
   design in one action — does it feel like a discovery or like admin?
3. **Set the time to Night** in the Conditions panel. A completely different
   set of fish appears.
4. **Cast until your line snaps.** With the starter gear it happens about one
   cast in thirteen. Does the message make you want better line, or does it
   just feel unfair?
5. **Sell the same fish six times** and watch the price fall.

If it is not fun yet, the most likely fixes are all in `data/`, not in the
code: the ratio of junk to fish, how fast the good stuff appears, or the size
of the jump between the starter gear and the next tier up.

---

## What Phase 2 will touch

For reference, so it is clear how little the engine has to change:

- `js/game/cast.js` — the minigame slots in between the roll and the gear
  checks. The gear check functions themselves do not change.
- New files under `js/ui/` for the cast bar, the hookset window and the fight
  meter.
- `difficulty_tiers.json` — already written, already validated, already read by
  `getFightSettings()`. Phase 2 is the first thing to actually use the numbers.
- The Simplified Fights setting is already in the save file, defaulted to off.
