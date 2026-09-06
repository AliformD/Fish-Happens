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
Phase 8   The look                  <- everything visual depends on this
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

# Phase 13 — Fishing sounds (your item 3)

With the engine in place, this is content: cast whoosh, lure hitting water,
reel clicking under load, the hookset, the fight, the landing.

Your list also asks for **a distinct sound when a trophy is caught** and **when
you beat your own record for a species**. The second one is the better idea of
the two and the game already tracks `biggestLb` per species, so it knows.

I would layer it: every catch gets a base sound, and a personal best or a
first-ever discovery adds a flourish on top rather than replacing it.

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

# Phase 17 — The trophy wall (your item 12)

The display case is currently a list, which is a shame for the fish you chose
to keep and never sell.

**How I would do it.** A wall rather than a list — mounted fish, each on a
plaque with its weight, where and when it was caught. Placing one gets a real
moment: the fish going up, the plaque settling.

Room for an empty-slot treatment too, so the wall looks like something you are
filling rather than a short list.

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
