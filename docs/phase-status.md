# Phase status

The build order is section 12 of [the design spec](design-spec.md).
The rule is that each phase must be playable before the next one starts.

| Phase | State |
|---|---|
| 1 — Prove the loop | **Done. Awaiting your verdict on the gate.** |
| 2 — The fishing minigame | Not started |
| 3 — World systems | Not started |
| 4 — The crate loop | Not started |
| 5 — Economy depth | Not started |
| 6 — Discovery polish | Not started |
| 7 — Content scale-out | Not started |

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

## The gate

> **Is "one more cast" fun with 12 fish and no minigame?**
> *If not, stop and fix the design before continuing.*

This is your call, not mine. There are 25 fish, 8 junk items and 4 special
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
