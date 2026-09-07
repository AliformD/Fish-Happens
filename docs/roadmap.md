# Roadmap: the next fourteen changes

The seven build phases from the design spec are finished. This document plans
what comes after, from your list of requested changes.

**How to read this.** Each item gets its own phase, in the order I recommend
building them. Every one says what it means, how I would build it, what it
touches, and anything I need you to decide first. Nothing here is built yet.

> **Your list had two items numbered 6**, so there are fourteen pieces of work
> across thirteen numbered requests. They are listed here as 6a and 6b.

---

## Two decisions — both now settled

### Decision A — fish art: **detailed, family-specific art drawn in code**

You said it right: *"I want to feel like I caught a catfish."* A single stretched
blob with a name under it does not do that, and you were correct to push back.

**What I got wrong in the first draft:** I offered "better procedural art" as
though it meant slightly nicer icons. It does not have to. The current
silhouette is one generic fish shape stretched by a number — that is the thing
you are unhappy with, and rightly.

**What is actually being built.** The *family* decides the anatomy:

- a **catfish** has a broad flat head, four barbels, an adipose fin, no scales
- a **gar** has a long needle beak and rear-set fins
- an **eel** is a ribbon with one continuous fin
- a **flounder** is an oval with **both eyes on the same side**
- a **carp** has heavy scales and two short barbels
- a **pike** has a duckbill snout and fins set far back
- a **bass** has a spiny front dorsal and a huge mouth

On top of the body plan, each species gets its own colouring — back, flank and
belly — plus a pattern where it has one: stripes, spots or mottling.

**There is a working prototype**, in `docs/prototypes/fish-art-preview.html`.
Open it and compare the two halves. That is a real render, not a mockup.

**Why drawn in code rather than image files:**

| | Drawn in code | Image files |
|---|---|---|
| A new fish you write | Looks right immediately | Cannot ship until art exists |
| 500 species | Free | 500 files to source and license |
| Size on disk | A few kilobytes total | Megabytes |
| Sharpness | Perfect at any size | Fixed resolution |
| Recolouring for rarity, night, trophy | Trivial | Needs new files |

**And you are not locked in.** Every fish gets an optional `artwork` field. Drop
in a hand-drawn SVG or a photo for any species and it overrides the generated
art for that one fish only. So the headline species can get bespoke treatment
whenever you want, without holding up the other 490.

### Decision B — sound: **real audio files, and yes it works**

**I explained this badly and I am sorry — I gave you the wrong impression.**
I was never saying the project is too simple for sound. The game is getting
full audio either way. My question was only about where the waveforms come
from, and I made it sound like a limitation. It is not.

**I tested it properly rather than guessing.** In a real browser, opened by
double-clicking a file:

| Approach | Works from `file://`? |
|---|---|
| `<audio>` playing a real `.wav` or `.mp3` | **Yes** |
| Sound synthesised by the browser | Yes |
| Web Audio loading a file via `fetch` | No — blocked |

**So real recorded sound works, and you still just double-click to play.** The
only blocked route is one specific loading technique, and it is not the one we
need.

**What is being built:** real audio files for everything organic — the splash,
the reel drag, water, the fish thrashing, the crate latch. Those are exactly
the sounds that synthesis does *worst*, and this is a fishing game, so they
matter most.

Synthesis stays available for small interface sounds — a tick, a soft chime —
where a file would be overkill. Every sound is named in a data file, so
swapping one for a better recording later never touches code.

**Sourcing.** Sound files need to come from somewhere with a licence that
allows it. That is a real task, and I will bring you a shortlist of
freely-licensed sources when Phase 12 comes up rather than guessing what you
are comfortable with.

## One thing already done

**Item 6a — "????? in place of the fish name if not yet caught"** is already in
the game, added in Phase 6. Uncaught entries show a silhouette, `?????`, and
whatever hints you have bought. Have a look at the Journal tab before I spend a
phase on it; if what is there is not what you pictured, tell me what is
different and I will fold it into Phase 15.

---

## The order I recommend, and why

Three of these are foundations that others sit on top of. Building them in the
wrong order means doing the same work twice.

```
Phase 8   The look                  <- DONE. Deep Water, chosen and built.
Phase 9   Feel and fairness          (four small wins, no dependencies)
Phase 10  No dead ends
Phase 11  More tackle boxes
Phase 12  The sound engine          <- both sound items depend on this
Phase 13  Fishing sounds
Phase 14  Time of day
Phase 15  The journal
Phase 16  The crate opening          <- needs the look AND the sound engine
Phase 17  The trophy wall
Phase 18  Settings and save files
```

Phases 9, 10, 11 have no dependencies at all, so they can be pulled forward if
you would rather have quick wins first.

---

# Phase 8 — The look (your item 1)

**What you asked for.** Move away from the blue-ish default. Modern, clean,
detailed, fun, with real animation and hover feeling.

**Why it goes first.** Items 2, 6b, 10 and 12 are all visual. If the design
system changes after they are built, they get built twice.

**How I would do it.**

A design system in `css/`, not scattered tweaks:

- **A real palette.** The current one is one accent blue doing every job. I
  would build a proper scale — a deep water base, a warm brass or copper for
  money and rewards, a separate alert red, and rarity colours that feel like a
  ladder rather than six unrelated hues.
- **Depth.** Layered surfaces, soft shadows, subtle gradients on the things
  that matter, so the screen has a foreground and a background instead of
  everything sitting flat.
- **Type.** A display face for headings and numbers with a readable body face
  under it. Bigger jumps between sizes so a screen has a clear hierarchy.
- **Motion as a system.** One set of timing and easing values everywhere, so
  a panel opening and a card arriving feel like the same game. Every
  interactive thing gets a hover, an active and a focus state.
- **The CAST button** should feel like the most important object on screen.
- **`prefers-reduced-motion` respected throughout**, so animation never
  becomes an accessibility problem.

**Touches:** all three CSS files, small markup tweaks. No game logic.

**Risk:** taste is subjective. I will build two or three distinct directions as
a preview page you can look at side by side and pick from, rather than
committing to one and hoping.

---

---

## Phase 8 - built: Deep Water

The designer picked **Deep Water** from the three previewed directions. It is
now the whole game's look, built into `css/base.css`, `css/layout.css` and
`css/components.css` - not a preview any more.

### What actually changed

**A real token system**, not a colour swap. `base.css` now separates two warm
colours that used to be one, doing two unrelated jobs:

- `--colour-warn` - a genuine caution (a line about to snap, a validation
  error, a decayed price)
- `--colour-gold` - a reward (money, a trophy, "new discovery", a pity slot
  finally paying out, a bonus multiplier)

Splitting them was a real correctness fix hiding inside a reskin: before this,
"your line is about to snap" and "you just found something legendary" were
the same colour.

**Depth.** Every panel and card now has a real shadow. Panels sit above the
page; cards lift further on hover, in the accent teal, with a soft glow.

**Type.** A serif (`Georgia`) for anything that should feel like a heading or
a big number - the CAST button, headlines, stat values, money - over a plain
system sans for everything read quickly. Both are already on every device;
nothing is downloaded.

**Motion as one system**, from three timing tokens (`--motion-fast/base/slow`)
and two easing curves, rather than each element inventing its own numbers:

- the CAST button lifts and a sheen sweeps across it on hover
- every card lifts and its border turns teal
- the fight minigame's tap-pips pop when hit
- pool bars, the completion bar and tackle-box odds bars grow in from the left
- a new catch card arrives with a spring, not a snap
- the whole screen settles into place on every tab switch

**All of it is gated by `@media (hover: hover) and (pointer: fine)`**, so a
phone never gets stuck showing a hover state after a tap - touch gets an
`:active` press instead, on every single interactive element.
`prefers-reduced-motion` is handled once, globally, and verified: animation
and transition durations measured at effectively zero under it.

### What did not change

No game logic, no HTML structure, no class names removed - checked
mechanically against the previous file, not just by eye. The tab bar still
fits a 360px phone with nothing to spare, re-verified after the change. The
save system was not touched; round-tripped a real save to confirm.

Two later roadmap items appeared in the original three-option preview for
context (the livewell count, the "ending soon" countdown) but were **not**
built now - they still belong to Phase 9 and Phase 13 respectively. Phase 8
is the look only.

# Phase 9 — Feel and fairness (your items 4, 5, 13, 7)

Four small changes that share no code but are each half a day at most. Worth
doing together as one phase.

### 4 — A pause between minigame stages

Right now the hookset window opens the instant the bite lands, which means the
first frames are gone before a hand can move.

Add a settling beat between every stage, 300ms as you suggested, in
`game_config.js` so you can tune it. It goes in as `stage_pause_ms` and applies
between all five stages, not just the bite.

**Worth knowing:** this makes the game slightly *easier*, because the hookset
window effectively starts when your eyes are ready. That is the point, but the
tier difficulty numbers may want a second look afterwards.

### 5 — A key instead of clicking

The minigame already responds to `Space`, `Enter` and the arrow keys — that
went in with the minigame in Phase 2 and is simply undocumented.

What is missing is your actual request: **making it changeable**. I would add a
Controls section to Settings where each action can be rebound by pressing the
key you want, stored in the save.

### 13 — Highlight market timers under five hours

A sale bonus with under five hours left gets a warning colour, a pulse, and
"ending soon". Threshold in config.

### 7 — Livewell occupancy at a glance

You asked for "3/10" on the tab. One constraint: the six tabs currently fit a
360px phone with **nothing to spare**, so adding text to the tab label would
push a tab off screen on small phones.

I would put the count in the header strip instead, next to money and the clock,
where it is visible from every screen rather than only when you look at the tab
bar. If you would rather have it on the tab itself I can do that, but the tab
bar will start scrolling on small phones.

---

## Phase 9 — built

All four shipped as planned, no scope changes.

- **The settling beat.** `stage_pause_ms` (300, in `game_config.js`) now holds
  every one of the five minigame stages (cast, wait, hookset, drive-it-home,
  fight/land) for a beat before it starts timing you or accepting an input.
  The stage's label and headline are already on screen during that beat, and
  the buttons dim and stop responding to a click or tap until it is over -
  Enter and a rebound key still cannot jump the gun either, since the elapsed
  time every stage checks reads as zero (never negative) until the beat ends.
  Verified with a scripted playthrough that pressed the action key the moment
  each stage appeared: nothing registered early, nothing hung, no fight or
  land stage froze once live.

- **Rebindable keys.** A new Controls panel under More lets you rebind the
  main action (cast lock / hookset / drive it home) and the two pull
  directions, one at a time: press the button, then press the key you want.
  Trying to bind a key already in use (including `Enter`, which always works
  as a fallback for the main action no matter what) is rejected with a
  message naming the conflict, and a "Reset to Space and arrow keys" button
  is there if a rebind goes wrong. Bindings live in
  `settings.keyBindings` and default in for any save from before this phase.
  Clicking or tapping is never affected either way.

- **The bonus countdown, highlighted.** A rotating sale bonus with under
  `urgent_below_hours` (5, in config) left gets a warm warning colour and a
  slow pulse on its countdown, plus a matching border on the row. This uses
  `--colour-warn`, not `--colour-gold`, on purpose - the bonus itself is good
  news, but "about to disappear" is the caution, and Phase 8 built the whole
  palette around keeping those two apart. The pulse collapses to a still
  colour under reduced motion, same as everything else in the game.

- **Livewell occupancy in the header.** "Livewell 7/10" now sits in the
  status strip next to Money, Day, Clock, Where and Sky, and turns the same
  warning colour once it is full - a real, at-a-glance nudge to sell or
  release something before your next catch has nowhere to go. It did not go
  on the tab, for the 360px-width reason already written up above.

---

# Phase 10 — No dead ends (your item 8)

**You were right, and I checked.** Sell every piece of gear, spend the proceeds
on storage upgrades, and the game is unwinnable: no rod, no reel, no line, no
money, and the cheapest tackle box costs 100. There is no way back.

The free bait added in Phase 4 stops you running out of *bait*, but nothing
protects the rod.

**How I would fix it.** A "Loaner Gear" section in the shop offering a rod, a
reel and a line at zero cost, which appears **only when you cannot make a legal
setup**. Deliberately poor — worse than the starter gear — so it is a rescue
rather than a reason to sell everything.

Defined in `game_config.js` as `emergency_gear`, so which items get loaned is
yours to choose.

**Also worth adding:** a confirmation when selling your last usable rod, reel
or line, since the cheapest fix is not needing rescue in the first place.

---

## Phase 10 — built

Built as planned, with the trigger read a little more carefully than "you
have zero money": it is **ownership**, not what happens to be equipped right
now. Selling every rod and leaving a spare unequipped in the Gear screen is
not the dead end this exists for - the player can just re-equip it - so the
rescue only appears once you own *none* of a slot at all.

- **Three new items** - Borrowed Rod, Borrowed Reel, Borrowed Line - added to
  `rods.js`, `reels.js` and `lines.js`, each deliberately worse than the
  cheapest starter gear on every stat, and worth `0` to sell so claiming one
  and immediately selling it back cannot be turned into free money. Marked
  `excluded_from_boxes: true` (a new, generally useful flag on every gear
  schema) so none of the three can ever be pulled from a tackle box or a
  special item's grant - they are reachable only through the rescue itself.

- **`emergency_gear`** in `game_config.js` names which item covers which
  slot, validated the same way `starter_setup` already is: a typo'd id is
  caught with a "did you mean" suggestion, tested by deliberately breaking
  the reference and confirming the validator names it.

- **The Shop.** A "Out of gear?" panel appears above the usual tabs the
  moment `listMissingEssentialGear` finds a slot with nothing owned in it,
  with one "Claim a free \_\_\_" button per missing slot - never all three
  unless all three are actually gone. Claiming equips it immediately and
  bypasses the gear cap, the same reasoning the free bait already uses for
  the bait cap: the whole point is that it is always reachable.

- **The Fish screen.** Trying to cast with nothing to fish with now tells
  the two situations apart - "you own nothing, the Shop has a loaner" versus
  "you own it, go equip it" - and links straight to the right screen instead
  of always pointing at Gear, which has nothing to offer in the first case.

- **The sell confirmation.** Selling your last rod, reel or line (counted
  across every kind you own, not just the one on this card - two different
  rods is still two rods) now warns before the sale, names the free loaner,
  and still lets you go through with it.

Verified end to end with Playwright: sold every piece of starter gear,
confirmed the Fish screen's dead-end message and Shop button, confirmed the
rescue panel offers only the slot(s) actually missing, claimed all three and
confirmed casting works again, and confirmed selling a claimed loaner nets
exactly $0.

---

# Phase 11 — More tackle boxes (your item 9)

Three boxes today: 100, 250, 900. All roll from the same pool of everything.

**How I would do it.** Two changes, both data:

1. **Specialist boxes.** A box can already name a `pool` per guaranteed slot —
   the plumbing exists but only `any_gear` is used. I would make a pool mean
   something, so a "Line Spool Box" rolls only lines, a "Lure Box" only lures.
   That gives you boxes that solve a *specific* problem, which is far more
   interesting than another tier of the same thing.
2. **More price points.** Somewhere around eight to ten boxes spread from
   cheap impulse buys to serious purchases, so there is always something just
   out of reach.

**No code change for new boxes** — only for the pool filtering, which is a
small addition to `crates.js`. After that you can write as many as you like.

---

## Phase 11 — built

`pool` was already plumbed through every box's roll, right down to
`crates.js`, and simply never filtered anything - every slot rolled from
every piece of gear regardless of what it said. Making it real was one
change (`findGearOfRarity` now reads the named store list instead of always
`allGear`), but it exposed a second spot the pool was being silently
ignored: a pity payout always redrew from `any_gear`, so a specialist box's
*forced* hit could hand back gear from a completely different slot than the
one it was replacing. Fixed the same way - each rolled slot now remembers
which pool it came from, and a pity replacement draws from that slot's own
pool rather than everything.

**Ten boxes now, cheapest to most expensive:**

| Box | Cost | Pool |
|---|---|---|
| Bait Bucket | 40 | Bait only |
| Lure Tin | 60 | Lures only |
| Sinker Satchel | 70 | Tackle only |
| Line Spool Box | 90 | Lines only |
| Starter Tackle Box | 100 | Everything |
| Standard Tackle Box | 250 | Everything |
| Reel Case | 320 | Reels only |
| Rod Rack | 380 | Rods only |
| Pro Series Tackle Box | 900 | Everything |
| Deep Sea Crate | 2,200 | Everything, better odds throughout |

Each specialist box's odds only ever name rarities that actually exist in
that pool right now - baits and tackle don't go past rare, lures don't go
below uncommon, and so on - so the number on the odds bar is always one it
can actually pay out, never a rarity that would silently step down.

The Shop screen now sorts boxes by cost rather than however they happen to
be ordered in `tackleboxes.js`, so the ladder from impulse buy to serious
purchase reads at a glance. Each box's card also spells out any pool
restriction on the affected slots ("Lines only") alongside the existing
rarity floor.

The validator now checks a box's `guaranteed.pool` and `guaranteed.min_rarity`
the same way it already checked `pity.rarity` - a typo'd pool name or rarity
gets a "did you mean" suggestion instead of silently promising nothing.

Verified by rolling every specialist box 1,000 times each and confirming
every single item came from the right pool, including forcing a pity hit on
a Reel Case and confirming the forced item was still a reel. Verified the
validator catches both a bad pool name and a bad `min_rarity`, and that the
three original general-purpose boxes are completely unaffected (still pull
from every store, same odds, same pity behaviour). `tools/self-test.mjs`:
223/223 passing.

---

# Phase 12 — The sound engine (foundation for your items 3, 10, 11)

Both sound requests need the same machinery, so it gets built once, properly.

**What goes in:**

- A small audio engine playing real sound files, with synthesis available
  for tiny interface sounds (Decision B above).
- A **sound registry in data** — each sound described by name, so you can
  retune the splash without touching code.
- Master, effects and music volume, each saved.
- **Nothing plays until the first tap.** Browsers block audio before a user
  interacts, and a game that throws console errors on load looks broken.
- Every sound fails silently. Audio must never be able to break the game.

**Touches:** new files only, plus one hook in the settings screen.

---

## Phase 12 — built

Every piece of the engine landed exactly as scoped above, and nothing about
it depends on the sourcing question below - Phase 13 can start the moment
you have picked where the real recordings come from.

- **`js/ui/sound-engine.js`** - one `playSound(app, soundId)` call for
  anything else in the game to use. Looks the sound up in the registry,
  works out its volume (master × its category × its own base volume), then
  either plays a real `<audio>` file or generates a tiny synthesized tone,
  depending on what that sound is. Every failure path - a missing file, a
  blocked autoplay, no Web Audio support at all - is caught and swallowed;
  none of it can ever throw, log something the player would see, or
  interrupt anything else on screen.
- **`data/sounds.js`** - the registry, in the same `defineContent(...)`
  format as everything else. Two entries ship with this phase, both proving
  the plumbing rather than fishing content: `ui_confirm` (a real two-note
  `.wav` chime) and `ui_tick` (a synthesized square-wave tick). Phase 13
  adds the actual fishing sound set here with no engine change at all.
- **Settings.** A new Sound panel: Master, Effects and Music sliders (Music
  has nothing to control yet - the slider exists so adding music later
  needs no Settings-screen change), each saved to `settings.sound`, plus two
  test buttons that prove both code paths actually work.
- **The validator** now checks a sound's `category`/`kind` against the
  vocabulary and confirms a `"file"` sound has a file path and a `"synth"`
  sound has a synth block, the same "did you mean" treatment as everywhere
  else in the content pipeline.

**On the sourcing question I put off until now.** You need real recordings
for anything organic (splash, reel, water, the crate latch) - synthesis is
only ever going to sound right for a UI tick. I looked into where those
could come from without a licensing problem down the line, and put the
actual choice to you rather than picking for you, exactly as promised.

**Decision C — settled.** [Freesound](https://freesound.org) (CC0-filtered)
first, for anything that needs to sound organic - the splash, the reel, the
water. [Kenney](https://kenney.nl/assets/impact-sounds) (already fully CC0,
no filtering needed) as the fallback for generic mechanical or interface
sounds - the crate latch, that kind of thing - where "organic" is not really
the point. Both are public domain, so nothing here ever needs an attribution
line in the game. This is what Phase 13 sources against.

**Verified** by patching `Audio.prototype.play` and
`AudioContext.prototype.createOscillator` in a real browser and confirming
both test buttons actually invoke them with the right volume; confirming a
0% Effects slider suppresses playback entirely; confirming a broken file
path produces no page error, only the browser's own unavoidable
network-log line; confirming Master volume round-trips through a save and
reload; and confirming an old save missing `settings.sound` entirely
backfills to full volume on load. `tools/self-test.mjs`: 223/223 passing.

---

# Phase 13 — Fishing sounds (your item 3)

With the engine in place, this is content: cast whoosh, lure hitting water,
reel clicking under load, the hookset, the fight, the landing.

Your list also asks for **a distinct sound when a trophy is caught** and **when
you beat your own record for a species**. The second one is the better idea of
the two and the game already tracks `biggestLb` per species, so it knows.

I would layer it: every catch gets a base sound, and a personal best or a
first-ever discovery adds a flourish on top rather than replacing it.

---

## Phase 13 — built

**A real blocker, worth knowing about.** This sandbox's network access is
locked to a small allowlist that does not include Freesound or Kenney, and
that is enforced at the proxy level - not something I can route around from
in here. I cannot actually download the real recordings Decision C called
for. I put the choice to you rather than quietly shipping something worse:
build this phase now with clearly-labelled placeholder sounds (swappable
later with zero code changes), or pause until you can hand me real files
yourself. You chose to keep moving, so that is what shipped.

Every sound named in Phase 12's roadmap entry now exists and is wired up,
generated by a small DSP toolkit (`tools/generate-placeholder-sounds.mjs` -
tone sweeps, filtered noise bursts, layered notes, each with its own
envelope) rather than recorded. `data/sounds.js` names every one of them, so
dropping a real recording in later is a one-line content change:

- `cast_whoosh` - the moment the cast locks in.
- `bait_splash` - the moment the wait for a bite begins.
- `hookset_snap` / `hookset_miss` - a successful or missed hookset.
- `reel_click` - one click per ~180ms while holding to reel in a fight,
  never on every animation frame.
- `fight_strain` - the moment the tension marker leaves the safe band,
  once per crossing rather than continuously while it stays out.
- `catch_lost` - a snapped line, a failed rod, or a fight lost outright -
  all three routes into this were the same "lost" state already, so one
  sound call covers all of them.
- `catch_landed` - the base sound every landed or released catch gets.
- `personal_best` / `trophy` - layered ON TOP of `catch_landed`, never
  instead of it, and both can play together on the same catch.

**The personal-best flourish needed the game to actually know when it
happened**, which it did not before this phase: `recordCatch` used to hand
back a plain "was this the first ever" boolean and nothing else, having
already overwritten the old `biggestLb` by the time it returned. It now
returns `{ isFirstEver, isPersonalBest }` - `isPersonalBest` true only when
a species already had a recorded size and this catch beat it, so a
first-ever catch (no record existed yet to beat) correctly does not double
up with its own "new discovery" moment.

**Verified** with Playwright across a real full cast: whoosh, splash, snap,
landed for an ordinary catch with no fight; forced a fight by temporarily
zeroing a rod's `max_fish_lb` in a live page and confirmed `reel_click`
throttles to roughly one every 180ms while held rather than firing every
frame, `fight_strain` fires exactly once per band-exit rather than
continuously, and losing a fight plays `catch_lost`; confirmed a genuinely
timed-out hookset plays `hookset_miss`; confirmed the personal-best/trophy
layering logic directly - an ordinary catch gets only its base sound, a
personal best adds one flourish, a personal best that is also a trophy
adds both, and a non-landed outcome triggers nothing. Confirmed the
underlying `isFirstEver`/`isPersonalBest` computation directly in Node
across four catches of increasing and decreasing size. Ran a 30-day,
2,305-cast simulation with no errors, confirming `recordCatch`'s new
return shape does not break anything under load. `tools/self-test.mjs`:
223/223 passing.

---

# Phase 14 — Time of day (your item 2)

**What you asked for.** Icons for each time band, and making the change from
one to the next unmistakable.

**How I would do it.** An icon per band drawn in code, matching the silhouette
approach. When the band changes, the header does a real transition — the icon
crossfades, the sky colour shifts, and a banner announces it.

The bigger idea: **let the whole page carry the time of day.** A subtle warm
tint at dawn, cool blue at night. It makes the world feel like it is running
rather than like a label that changed.

The game already reports time changes after a cast; this makes it felt rather
than read.

---

## Phase 14 — built

- **Four icons, drawn in code** (`js/ui/time-icon.js`) - a rising sun on the
  horizon for dawn, a full sun for day, a setting sun for dusk, a crescent
  moon with stars for night. Same philosophy as `silhouette.js`: geometry in
  JS, colour in CSS, nothing to fail to load. Sits in the header next to the
  title, always showing the current band.

- **The page-wide tint.** A fixed, full-viewport `#time-tint` div washes
  everything in a soft colour keyed to `world.time` - warm peach at dawn,
  barely-there at day, deep orange at dusk, cool blue at night - transitioning
  smoothly whenever the band changes. `pointer-events: none` and a negative
  z-index keep it out of the way of every click and every panel.

- **The "unmistakable" transition.** The moment `advanceTimeAfterCast`
  reports a "time" world change - the same signal that already drove the
  small inline note on the outcome card - now also does two more things: the
  header's icon gets a one-shot spring-in entrance the next time it redraws,
  and a banner (the new icon plus the same text) appears near the top of the
  screen for a few seconds before clearing itself.

  The banner's visible time is a plain `setTimeout`, deliberately not tied to
  a CSS animation's duration - `prefers-reduced-motion` turns off the motion,
  not the reading time, so a reduced-motion player still gets the full few
  seconds to read it before it goes, confirmed by checking the text is still
  on screen at 350ms while every animation-duration on the page collapses to
  near zero.

**A bug caught before it shipped:** the first crescent-moon draft used a
hand-derived SVG arc path and came out as a near-full circle with a stray
dark gash through it, with the "stars" partly swallowed by the shape - easy
to miss without actually looking at a rendered image. Rebuilt using an SVG
`<mask>` (a plain circle punched out of a plain circle) instead of guessing
arc-command flags, verified by rendering all four icons at a large size and
reviewing them directly.

**Verified** with Playwright: rendered and visually reviewed all four icons;
forced a real time-band crossing during an actual cast (parking the clock
one bite away from the dusk boundary) and confirmed the tint, the banner
text, and the header's one-shot entrance class all fire together, with the
banner present the instant the overlay closes; confirmed no banner and no
entrance class appear on a fresh page load or on ordinary tab switches, only
on a genuine band change; confirmed the 360px header still fits with the new
icon; confirmed reduced motion collapses every new animation to near-zero
while the banner text stays readable for its full visible window.
`tools/self-test.mjs`: 223/223 passing.

---

# Phase 15 — The journal (your item 6b)

**Item 6a is already done** — see above.

**What is left.**

- **Better cards.** More room, clearer hierarchy, the fish as the hero.
- **Fish artwork.** Family-specific anatomy per Decision A, with the
  optional `artwork` override for anything you want hand-drawn.
- **Emphasise the biggest one you have caught.** Currently one line among
  several. I would make it the headline number on the card, with the date and
  place you caught it — and mark it when it is a record you have just beaten.

I would also add a **size bar** showing your best against the species maximum,
so "6.2 lb" becomes "6.2 lb, and they get to 8" — which tells you there is a
bigger one out there. That is the journal doing its actual job.

---

## Phase 15 — built

- **`js/ui/fishart.js`.** The design prototype's body plans, ported as-is -
  a catfish still has whiskers and a flat head, a gar still has a beak, an
  eel is still a ribbon. Colour and pattern, which the prototype hand-picked
  per demo fish, are now derived from each fish's own id the same way
  `silhouette.js` already derives body proportions - a different hash seed,
  so a species' colour and its shape vary independently - which is what
  makes it work for every fish in `fish.js` rather than only the eight the
  prototype happened to name. `catchable.artwork` is the escape hatch for
  hand-drawn art later, checked before anything procedural runs.

  **Only shown for a caught fish, and only for the "fish" type.** Both are
  deliberate: the journal's hint system sells "family" as its cheapest hint
  (see `HINT_ORDER` in `journal.js`), so drawing real anatomy for an
  uncaught species would hand that out for free - an uncaught entry keeps
  the old family-blind silhouette. And junk keeps the old silhouette too,
  always - an "Old Boot" has no anatomy to draw, confirmed by actually
  catching one and checking its card still shows the plain shape.

- **The journal card, rebuilt.** The fish now sits large and centred at the
  top of its own card, with the name, rarity and family below it rather
  than squeezed in beside a thumbnail. The biggest one you have landed is
  now the headline stat - a large gold number, the day and place it
  happened (when known), and a size bar against the species' known maximum.
  A repeat catch that beats the old number, the same day, gets a "New
  record today" flag.

- **`recordCatch` now tracks *when* and *where* the biggest catch
  happened**, not just the number - `biggestCaughtDay` and
  `biggestCaughtLocation`, alongside the existing `biggestLb`. Both stay
  `null` until a size is actually recorded, same as `biggestLb` always has.

**A real bug caught by testing an old save, not by reading the code:**
`biggestCaughtDay` on a save that already had a journal entry before this
phase is `undefined`, not `null` - `fillInMissingFields` only patches
top-level and one-level-deep fields, never into a journal entry that
already exists. The first draft checked `!== null`, which is true for
`undefined` too, and rendered the literal line "Day undefined" on any
already-caught species from an old save. Fixed by checking
`typeof ... === "number"` instead, the same defensive pattern used
everywhere else in this codebase, and caught specifically by simulating an
old-shaped journal entry and reading what actually rendered - not
something a code read alone would have caught, since the healthy path
never string-interpolates the missing value at all.

**Verified** by forcing a catch in every family the content actually has
(25 families; only 8 have a dedicated body plan, so this also confirms the
panfish fallback draws cleanly for the other 17) with zero errors;
confirming a junk item still renders the plain silhouette; confirming the
"new record today" flag appears only for a repeat catch that beats its old
best on the current day, not for a first-ever catch or a catch from an
earlier day; confirming the old-save bug and its fix directly; confirming
`catchable.artwork` renders a real `<img>` in place of the procedural
SVG; the 360px card still fits; and a 20-day, 1,540-cast simulation with
no errors. `tools/self-test.mjs`: 223/223 passing.

---

# Phase 16 — The crate opening (your item 10, marked VERY IMPORTANT)

Today: cards appear one at a time with a pause. Functional, not exciting.

**How I would do it.**

- **A real build-up.** The box on screen, a shake, latches, a beat of nothing
  before it opens. Anticipation is most of what makes a reveal land.
- **The rarity is felt before it is read.** Light bleeding from the box,
  colour-matched to what is inside, escalating for the good ones.
- **A held breath on rare items.** The animation slows and lingers where a
  common one snaps past.
- **Sound doing the heavy lifting.** Latch, hinge, and a rising tone that
  resolves differently for each rarity — the moment people actually remember.
- **Never punish the fortieth box.** Skip stays available and instant.
- **The pity slot gets its own treatment.** It is already flagged; it should
  feel owed rather than lucky.

Needs Phase 8 (the look) and Phase 12 (sound) first.

---

## Phase 16 — built

Every bullet above shipped. In order:

- **A real build-up.** `js/ui/crate-icon.js` draws the box in code - body,
  a domed lid, two latch clasps, all their own SVG groups - the same "no
  art dependency" approach as every other icon in the game. Opening a box
  now shakes it, the latches pop off, a held beat of nothing while the glow
  builds, then the lid swings open and fades - all before a single card
  appears.
- **The rarity is felt before it is read.** The glow behind the box is
  colour-matched to the best rarity anywhere in that specific box's actual
  roll - not a fixed colour per box, since a Starter Box can still roll
  something good - and both its opacity and the length of the held beat
  scale up for a better box.
- **A held breath on rare items**, now on both ends: the existing per-card
  pause (rarer means longer) is joined by a pulsing glow on epic, legendary
  and mythic cards - one shared keyframe, coloured per rarity through a CSS
  custom property, escalating from a steady glow on epic to a faster pulse
  on legendary and mythic.
- **Sound doing the heavy lifting.** Ten new placeholder sounds
  (`tools/generate-placeholder-sounds.mjs`, same DSP toolkit as Phase 13):
  a shake, a latch, a hinge-plus-rising-tone for the open, one reveal chime
  per rarity tier (richer and longer for the better ones, the biggest
  reusing `trophy`'s ascending-run-into-a-held-chord trick), and a separate
  steadier chord for the pity slot.
- **Never punish the fortieth box.** The "Show me everything" skip button
  is on screen from the very first frame - shake, latch, glow, it does not
  matter which - and every stage of the build-up runs through the same
  `pendingTimer` the skip already knew how to cancel, so skipping mid-shake
  cancels cleanly with no extra code path to keep in sync. Skipping also
  deliberately does not fire the per-card reveal sounds - dumping five
  overlapping chimes at once on a skip would be a worse experience than
  the ceremony it is replacing, not a faster one.
- **The pity slot gets its own treatment.** It keeps its rarity's glow (it
  is still whatever rarity it actually is) but trades the bouncy spring
  entrance every other card gets for a plain, steady settle - no surprise,
  because there was not supposed to be one. `crate_pity` plays instead of
  the rarity chime: two notes together with a slow attack rather than an
  ascending run, so it *sounds* settled too.

**Verified** in a real browser with `Audio.prototype.play` patched to log
every sound: confirmed the full build-up sequence in order (shake, latch,
open, then one reveal chime per card, matching each card's actual rarity)
with the DOM state checked at each stage (shaking class, latches-open
class, glow-lit class, lid gone, stage removed); confirmed skipping barely
20ms into the shake - long before any card would normally appear - clears
everything instantly and shows every card with no error; confirmed the
pity slot correctly does *not* fire when a box's natural roll already met
its own promise (crates.js already got this right; forcing an all-common
roll via a stubbed `Math.random` was needed to actually make pity kick in,
which then confirmed both the `reveal-settle` animation and the
`crate_pity` sound land on the right card); confirmed the escalating glow
by forcing an all-mythic roll and reviewing the result directly; confirmed
`prefers-reduced-motion` collapses every new animation while the ceremony
still completes correctly; confirmed the 360px overlay still fits with no
overflow during the build-up. `tools/self-test.mjs`: 223/223 passing.

---

# Phase 17 — The trophy wall (your item 12)

The display case is currently a list, which is a shame for the fish you chose
to keep and never sell.

**How I would do it.** A wall rather than a list — mounted fish, each on a
plaque with its weight, where and when it was caught. Placing one gets a real
moment: the fish going up, the plaque settling.

Room for an empty-slot treatment too, so the wall looks like something you are
filling rather than a short list.

---

## Phase 17 — built

Every bullet above shipped.

- **A wall rather than a list.** `renderDisplaySection` in
  `js/ui/view-livewell.js` now builds a CSS grid (`.trophy-wall`, 2 columns,
  3 at 560px and up) instead of the old single-column `.catch-card` list.
- **Mounted fish, each on a plaque.** `makeTrophySlot` draws the fish itself
  (real fish art via `js/ui/fishart.js`, or the plain silhouette for
  non-fish types, same rule Phase 15's journal cards already use) above a
  gold-topped plaque carrying its name, rarity, an optional Trophy tag, its
  weight where one was recorded, and the day and location it was caught -
  plus a "Take it down" link that calls the same `takeOffDisplay` the old
  list already used.
- **Room to fill.** Every empty slot up to the case's capacity renders too,
  as a dashed-border mount with a small drawn wall-peg icon
  (`makeTrophyHookIcon`, the same "no art dependency" SVG-in-code approach
  as every other icon in the game) and an "Empty" label, so a half-full wall
  reads as something being filled in rather than a short list that happens
  to have room left.
- **Placing one is a real moment.** "Keep it for the display case" now
  jumps straight to the wall (rather than leaving the fish to just vanish
  from the livewell list) and flags the slot it landed in via a one-shot
  `app.justMountedInstanceId`, set right before the redraw and cleared the
  moment the wall reads it. That one slot gets a staggered entrance - the
  fish rises into place first (`trophy-fish-rise`), the plaque settles in
  280ms behind it (`trophy-plaque-settle`) - while every other slot on the
  same wall renders with no animation at all.

**A mistake caught before it was ever tested:** an early draft of the
"unknown catchable" branch in `makeTrophySlot` (a save referring to content
that has since been removed or renamed) left in nonsensical leftover code
from an edit - a `makeElement` call misusing its own signature and a dead
ternary that could never run either branch. Caught on a re-read of the file
right after writing it, before any test touched it; fixed to a plain
"Unknown catch" line with no "Take it down" button, matching what the old
list already did for the same case.

**Verified** with 223/223 passing in `tools/self-test.mjs`, a clean
`tools/check-content.mjs`, and a 2,323-cast/30-day `tools/simulate.mjs` run
with no errors; in a real browser, force-populating the case with three fish
and one junk item plus two open slots confirmed the panel title
("Trophy wall (4 of 6)"), all 6 slots rendering (4 filled, 2 empty), and the
junk item correctly drawing a plain silhouette with a working "Take it down"
button; clicking the real "Keep it for the display case" button confirmed
the auto-switch to the wall, exactly one slot carrying the "just placed"
entrance class, and that class being gone again on a later, unrelated visit
to the same screen - the one-shot flag not replaying; a 360px width check
found no overflow; and `prefers-reduced-motion` was confirmed to collapse
both new animations to effectively nothing while the wall still renders
correctly.

---

# Phase 18 — Settings and save files (your item 11)

Two parts. The second is the larger.

### Sound options

Master, effects and music, each a slider, each saved. Straightforward once
Phase 12 exists.

### Multiple save files

Today there is one save in one browser slot.

**How I would do it.** A save-slot layer: three or more named slots, a menu on
first load, and the ability to copy or delete one. Each slot keeps its own
version number and migrates independently.

**Two things worth knowing:**

- The existing single save must migrate into slot one automatically. Nobody
  should lose a game to this feature. The migration system built in Phase 5
  handles exactly this, and I would test it against a real current save.
- Browser storage is per-browser and per-machine. Saves do not follow you to
  another computer. If you want that, it is a much larger piece of work and
  worth a separate conversation.

I would also add **export and import**, so a save can be copied to a file and
kept. That is the honest answer to "what if I lose my saves", and it is small.

---

## Phase 18 — built

Both parts shipped.

- **Sound options** were already finished as part of Phase 12 - Master,
  Effects and Music sliders under More, each saved to
  `gameState.settings.sound`, each read by `js/ui/sound-engine.js`. Nothing
  further was needed here.

- **A save-slot layer.** `js/game/save-slots.js` keeps a small index of named
  slots, each its own independent save at its own storage key -
  `save.js`'s existing version number and migration steps (Phase 5) run
  per slot exactly as they always have, since a slot is just a key. Create,
  copy, rename and delete are all there, plus **export and import**: export
  downloads a slot's save as a real `.json` file; import reads one back in,
  checked first for actually looking like a Fish Happens save
  (`saveVersion`, `world` and `inventory` all present) so a garbled or
  unrelated file is rejected with a clear reason instead of doing something
  strange with it.
- **The existing single save migrates into Slot 1 automatically**, the
  moment anything first asks the slot layer what exists. The old save is
  never deleted in the process - only a copy of it moves into the new
  layer - so a failure partway through the copy still leaves the original
  sitting exactly where it was.
- **A menu on first load, but only when there is an actual choice to make.**
  With zero slots (a brand new browser) or exactly one (everyone who has
  only ever had the one save, migrated or not), the game boots straight
  into it - no menu, no click, exactly how it has always worked. The picker
  only appears once a second save genuinely exists, which is the same
  "no added friction until there is a real decision" rule the rest of the
  game already follows (Phase 10's rescue gear, Phase 16's instant skip).
  A **"Switch to another save"** button under More reaches the picker on
  demand even in the common one-slot case, via a one-shot flag consumed by
  the very next load.
- **Multiple save files under More.** Beyond the picker, the Save panel
  under More names the save currently being played and can rename or
  export it, switch to another one, or wipe just this save and start it
  over - all without touching any other slot.

**Verified** with 19 new logic tests in `tools/self-test.mjs` covering
legacy migration, create, copy (and that a copy is independent of its
original), rename (including a blank name being rejected), delete, the
picker-vs-play decision at zero/one/two slots, the forced-picker flag being
used up on read, and import validation both rejecting a bad file and
accepting a real one - 242/242 passing overall. In a real browser: a brand
new profile boots straight to Day 1 with no menu; planting a save shaped
exactly like one from before this phase migrates it into Slot 1 with its
day and money intact and the original key left untouched; forcing the
picker, creating a second save, and reloading showed the picker appearing
on its own once two saves existed; rename, copy, export (a real file
download, checked to be valid save JSON with the right filename), delete
and import were each exercised through the real UI buttons and file input,
not just the underlying functions; "Start this save completely over" reset
only the active slot, in place, while leaving its name and slot id alone;
and deleting a slot down to zero while sitting on the picker showed the
"No saves yet" message rather than an empty gap, with "+ New save" still
working correctly from there. `tools/check-content.mjs` clean; a 30-day
simulation with no errors; no overflow at 360px on either the picker or the
More screen's Save panel.

---

## Rough sizes

| Phase | Item | Size |
|---|---|---|
| 8 | The look | **Large** |
| 9 | Feel and fairness | Small |
| 10 | No dead ends | Small |
| 11 | More tackle boxes | Small–medium |
| 12 | Sound engine | Medium |
| 13 | Fishing sounds | Small–medium |
| 14 | Time of day | Medium |
| 15 | The journal | Medium |
| 16 | The crate opening | **Large** |
| 17 | The trophy wall | Medium |
| 18 | Settings and save files | Medium–large |

## Things I will hold to throughout

- **No content ids in code.** Every one of these stays data-driven. New sounds,
  new boxes, new icons are content, not code.
- **It still runs by double-clicking `index.html`.** No server, no build step,
  no downloads.
- **The test suite keeps passing** and grows with each phase.
- **Nothing gets slower.** The engine resolves a cast in 0.083ms at 512
  catchables and it stays that way.
- **Accessibility is not optional.** Reduced motion respected, sound
  switchable off, keys rebindable, tap targets at 44px.
