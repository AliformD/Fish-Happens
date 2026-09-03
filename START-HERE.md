# Start here

This is the shortest path to seeing the game run.

---

## 1. You need a local web server

The game reads its fish, gear and locations out of the `data` folder while it
starts up. Browsers **block a page from reading files** when you open it by
double-clicking `index.html`, for security reasons. Nothing is wrong with the
game when that happens — the browser just will not let it read anything.

So you start a tiny web server instead. It only serves this folder, only to
your own computer, and it stops the moment you close the window.

### The easy way

**Windows:** double-click `serve.bat`

**Mac or Linux:** double-click `serve.sh`, or in a terminal run `./serve.sh`

### The manual way

Open a terminal in this folder and run **one** of these:

```
python3 -m http.server 8000
```

```
npx serve .
```

## 2. Open the game

Go to <http://localhost:8000> in your browser.

To stop the server later, click the terminal window and press `Ctrl` + `C`.

> If you use VS Code, the **Live Server** extension does the same job with a
> "Go Live" button in the corner. That works too.

---

## 3. The two commands worth knowing

You do not need these to play, but they save a lot of time once you start
adding content. Run them in a terminal in this folder. They need
[Node.js](https://nodejs.org) installed.

### Check your content for mistakes

```
node tools/check-content.mjs
```

This reads every JSON file and prints anything wrong — misspelled words,
missing fields, ids that point at nothing. It tells you the file, the entry and
the field, and where it can, it guesses the word you meant.

This is the same check the game runs at startup, so if this is happy, the game
will be too.

### See what a setup actually catches

```
node tools/simulate.mjs
```

This casts 5,000 times and prints what came up. It is how you answer questions
like *"is that legendary too rare?"* or *"does anything bite at night?"* in a
few seconds instead of an hour of tapping CAST.

You can change the conditions:

```
node tools/simulate.mjs --casts=20000 --time=night --weather=fog
node tools/simulate.mjs --bait=minnow_bucket --line=braid_20 --rod=heavy_surf_rod
node tools/simulate.mjs --location=river_bend --depth=deep
```

### Check the code still works

```
node tools/self-test.mjs
```

Run this after changing anything in the `js` folder. It checks the rules of the
game against the design spec — the filter, the price maths, the save loader.

---

## 4. Where things live

```
index.html          the page itself
data/               ALL your content. This is the folder you will live in.
js/                 the code. You should rarely need to touch this.
css/                the look
tools/              the three commands above
docs/               the design spec, and a guide to adding content
```

**Everything you add to the game goes in `data/`.** Adding a fish, a rod or a
whole new location never requires a code change. If it ever seems to, something
has been built wrong — say so.

There is a walkthrough of adding your first fish in
[`docs/adding-content.md`](docs/adding-content.md).

---

## 5. If the screen is blank

1. Check the terminal running the server is still open.
2. Press `F12` in the browser and look at the **Console** tab. Errors are printed there.
3. Run `node tools/check-content.mjs` — a broken JSON file is the usual cause.

The game is built to never fail silently. If something in your data is wrong it
will say so on the **Data** tab rather than showing you nothing.
