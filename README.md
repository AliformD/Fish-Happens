# Fish Happens

A fishing game with loot-crate progression, built as a web app.

You buy tackle boxes, get random gear, assemble a rod setup, and fish with it.
Different setups reach completely different fish. Fish are sold for money,
money buys more tackle boxes.

The idea underneath it: **there are two nested random pulls.** The tackle box
is the first. Every cast is the second. The gear from the first pull decides
*which table* the second pull rolls on. Gear is not a power number — it is a
key that opens a different pool of possible catches.

---

## Running it

**Double-click `index.html`.** That's the whole thing.

No server, no command prompt, no localhost, no ports opened, nothing touching
your network. The game is plain files in this folder and your save lives in
your browser.

[START-HERE.md](START-HERE.md) has the detail, including how to open it from
Visual Studio.

---

## The important idea

**All the content is data. None of it is code.**

Every fish, every rod, every location lives in a file in `data/`. The code
never mentions a single one of them by name. That means the game works the same
with 12 fish or 5,000, and adding content never requires a programmer.

If you ever find yourself needing a code change to add a fish, something has
been built wrong.

- [How to add content](docs/adding-content.md)
- [The full design spec](docs/design-spec.md)
- [What is built so far](docs/phase-status.md)
- [What is planned next](docs/roadmap.md)
- [The fishing encounter rework](docs/roadmap-4.md)

---

## Layout

```
index.html            double-click this to play
data/                 all content: fish, gear, locations, tuning
js/
  data/               loading, validating and storing content
  engine/             the catch engine: filter, weights, roll
  game/               state, inventory, economy, journal, saving
  ui/                 the screens
  util/               small shared helpers
css/                  the look
tools/                command line helpers (see below)
docs/                 spec, content guide, phase status
```

## Tools

**Optional.** The game does not need these. They need [Node.js](https://nodejs.org).

```
node tools/check-content.mjs     check your content for mistakes
node tools/simulate.mjs          cast 5,000 times and see what comes up
node tools/simulate-encounter.mjs  play thousands of catches with computer players
                                   and print the catch rate for every rarity
node tools/self-test.mjs         check the code still obeys the design spec
```

`check-content.mjs` runs the exact same loader and validator the game does, so
if it is happy, the game will be too.

---

## Status

**Phases 1 to 5 of 7 are complete.** The whole loop is closed: buy a tackle
box, open it for random gear, build a setup out of what you got, cast, fight
what is on the line, sell it, and buy another box.

The world runs itself — the clock moves with every cast, the sky changes
through the day, seasons turn every 15 days, and there are three locations to
unlock and travel between. The market moves too: rotating bonuses want a
different family, rarity or water type every few hours, and prices you have
flooded recover over the following days.

The journal tracks every catch and the exact conditions it happened in, draws
a silhouette for everything you have not found yet, and sells hints about them.

**All seven phases are complete.** The engine has been tested at 512 catchables
— it validates in 90ms and resolves a cast in 0.083ms — so what is left is
writing content, which needs no code changes at all.

**Catching a fish has eight stages** (roadmap 4): Power (the cast), Waiting,
Will it bite?, Fish Happens (setting the hook), Rod pull, Wear it out and
Reel it in, plus Heads up!, a surprise that can pop up along the way. Most
common fish are caught at the hook set; rarer ones are fought all the way in.
Section 6 of the [design spec](docs/design-spec.md) describes them all, and
[docs/roadmap-4.md](docs/roadmap-4.md) how each was built and tuned.

There is a **Simplified Fights** setting under **More → Settings** for anyone
who wants the collection without the reflex test.

See [docs/phase-status.md](docs/phase-status.md) for the detail, and for the
Phase 1 gate question that needs answering before Phase 2 starts.
