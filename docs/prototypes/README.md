# Prototypes

Working sketches, not part of the game. Open the HTML files directly by
double-clicking them, same as the game itself.

## fish-art-preview.html

The proposal for Phase 15's fish artwork, next to what the game draws today.

The top half is the current silhouette: one generic fish shape stretched by a
number derived from the species id. The bottom half is the proposal, where the
**family decides the anatomy** - a catfish has barbels and a flat head, a gar
has a beak, an eel is a ribbon, a flounder has both eyes on one side.

Everything on the page is drawn by code. There are no image files.

`fishart.js` holds the body plans. Adding a family means adding one entry to
`BODY_PLANS`; every fish in that family picks it up automatically.
