# Start here

## Double-click `index.html`

That's it. The game opens in your browser and runs.

No server. No command prompt. No localhost. Nothing listening on your network,
no ports opened, nothing reaching the internet. The whole game is just files in
this folder, and your saved game lives in your browser on this computer.

If it opens in a browser you don't want, right-click `index.html` →
**Open with** → pick the one you like. Chrome, Edge and Firefox all work.

> **Working in Visual Studio?** Right-click `index.html` in Solution Explorer →
> **Open With** → **Browse With...** and pick your browser. You do **not** need
> "View in Browser (Live Server)" or any server extension, and you should not
> press the green Run/IIS Express button — this is not that kind of project.

---

## Where things live

```
index.html          double-click this to play
guide.html          the player's game guide (also opens from the More tab)
data/               ALL your content. This is the folder you will live in.
js/                 the code. You should rarely need to touch this.
css/                the look
tools/              optional command line helpers (see below)
docs/               the design spec, and a guide to adding content
```

**Everything you add to the game goes in `data/`.** Adding a fish, a rod or a
whole new location never needs a code change. If it ever seems to, something
has been built wrong — say so.

There's a walkthrough of adding your first fish in
[`docs/adding-content.md`](docs/adding-content.md).

---

## When you change something

Edit a file in `data/`, save it, then **refresh the browser** (`F5`, or
`Ctrl` + `F5` if it seems stuck on the old version). That's the whole loop.

To rebuild the content and launch in one step, double-click `play.bat` on
Windows or `play.command` on a Mac.

**On a Mac, the first time:** macOS may say `play.command` "cannot be opened".
Right-click it → **Open**, then **Open** again (on newer macOS: System Settings
→ Privacy & Security → **Open Anyway**). If it says you don't have permission
instead (this happens when the folder was copied from Windows), open Terminal,
type `chmod +x ` (with the space), drag `play.command` into the window, and
press Return. Both are one-time fixes.

---

## If something looks wrong

The game is built never to fail silently.

1. Look at the **Data** tab in the game. Every content mistake is listed there
   with the file, the entry, the field, and usually a guess at what you meant.
2. If a whole file is missing from the list, press `F12` and look at the
   **Console** tab. A typo in a data file shows up there with its line number.

A mistake in one data file only costs you that one file. The rest of the game
still loads, so you can keep playing while you sort it out.

---

## Optional: the command line tools

**You never need these.** The game runs without them. They're time-savers once
you're adding a lot of content, and they need [Node.js](https://nodejs.org)
installed.

If you'd rather not install anything, skip this whole section — nothing is
lost.

```
node tools/check-content.mjs
```
Checks every file in `data/` and prints what's wrong, with line numbers. Same
check the game runs at startup, just in a terminal.

```
node tools/simulate.mjs
```
Casts 5,000 times and prints what came up. This is how you answer *"is that
legendary too rare?"* in seconds instead of an hour of tapping CAST. You can
aim it anywhere:

```
node tools/simulate.mjs --casts=20000 --time=night --weather=fog
node tools/simulate.mjs --bait=minnow_bucket --line=braid_20
```

Or let the world run — the clock, the weather and the seasons all move, exactly
as they do in the game:

```
node tools/simulate.mjs --days=360
```

That one answers the hardest question: *if somebody just fished for a year,
what would they actually see?* It is how the Pier Ghost was found to be
uncatchable.

```
node tools/coverage.mjs
```
Shows what your content is **missing** rather than what is broken — the time
band nothing bites in, the family with one fish, the location that is thin.
Run it after adding a batch of content.

```
node tools/self-test.mjs
```
223 checks that the code still obeys the design spec. Only matters after
someone edits the `js` folder.

These run from any folder, so you don't have to be in the right directory.
