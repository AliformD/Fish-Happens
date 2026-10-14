// ---------------------------------------------------------------------------
// silhouette.js
// Draws a fish shape for every species, without a single image file.
//
// One of the design pillars is NO ART DEPENDENCY. There is no sprite pipeline
// and there never will be, so a silhouette has to be drawn by the code.
//
// The trick is that every shape is derived from the species id. The same fish
// always gets the same body, so "the long thin one" becomes a thing the player
// recognises across sessions - but nobody has to draw 500 fish.
// ---------------------------------------------------------------------------

/**
 * Turns a piece of text into a number, the same way every time.
 *
 * This is a plain hash. It does not need to be clever or secure - it only has
 * to spread similar names apart so "largemouth_bass" and "smallmouth_bass" do
 * not come out looking identical.
 */
function numberFromText(text) {
    let runningTotal = 0;

    for (let index = 0; index < text.length; index++) {
        // Multiplying by 31 and adding is a very old, very ordinary way of
        // mixing a string into a number.
        runningTotal = ((runningTotal * 31) + text.charCodeAt(index)) % 1000000007;
    }

    return runningTotal;
}

/**
 * Pulls a value between minimum and maximum out of a hash, using one "slice"
 * of it. Different slice numbers give different values from the same hash.
 */
function valueFromHash(hash, sliceNumber, minimum, maximum) {
    const shifted = Math.floor(hash / Math.pow(7, sliceNumber));
    const fraction = (shifted % 1000) / 1000;
    return minimum + (fraction * (maximum - minimum));
}

/**
 * Builds an SVG fish silhouette for a species.
 *
 * isRevealed false draws it as a flat dark shape - the "you have not caught
 * this yet" state. True draws it in its rarity colour.
 */
function makeSilhouette(catchable, isRevealed, sizeInPixels) {
    // Junk is not a fish, so once you have actually pulled one up it gets a
    // rubbish bin instead of a fish shape. Before that it stays a plain fish
    // outline like everything else, so the Journal does not give away which
    // unknowns are only junk.
    if (isRevealed && catchable.type === "junk") {
        return makeJunkIcon(catchable, sizeInPixels);
    }

    const hash = numberFromText(String(catchable.id));

    // The numbers that make one fish look different from another.
    const bodyLength = valueFromHash(hash, 1, 46, 70);
    const bodyDepth = valueFromHash(hash, 2, 13, 26);
    const tailSpread = valueFromHash(hash, 3, 8, 18);
    const tailLength = valueFromHash(hash, 4, 10, 20);
    const dorsalHeight = valueFromHash(hash, 5, 4, 12);
    const noseSharpness = valueFromHash(hash, 6, 0, 10);

    const centreY = 40;
    const noseX = 92;
    const tailX = noseX - bodyLength;

    // The body: a nose, curving out over the back, and back along the belly.
    const bodyPath = [
        "M", noseX, centreY,
        "C", noseX - noseSharpness, centreY - bodyDepth,
             tailX + 14, centreY - bodyDepth,
             tailX, centreY - (bodyDepth * 0.45),
        "L", tailX, centreY + (bodyDepth * 0.45),
        "C", tailX + 14, centreY + bodyDepth,
             noseX - noseSharpness, centreY + bodyDepth,
             noseX, centreY,
        "Z"
    ].join(" ");

    // The tail: a wedge behind the body.
    const tailPath = [
        "M", tailX + 2, centreY,
        "L", tailX - tailLength, centreY - tailSpread,
        "L", tailX - (tailLength * 0.55), centreY,
        "L", tailX - tailLength, centreY + tailSpread,
        "Z"
    ].join(" ");

    // The dorsal fin: a low triangle along the back.
    const finMiddleX = tailX + (bodyLength * 0.45);
    const dorsalPath = [
        "M", finMiddleX - 12, centreY - (bodyDepth * 0.8),
        "L", finMiddleX, centreY - (bodyDepth * 0.8) - dorsalHeight,
        "L", finMiddleX + 13, centreY - (bodyDepth * 0.72),
        "Z"
    ].join(" ");

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 80");
    svg.setAttribute("width", String(sizeInPixels));
    svg.setAttribute("height", String(Math.round(sizeInPixels * 0.8)));
    svg.setAttribute("class", "silhouette " + (isRevealed
        ? "silhouette-known silhouette-" + catchLookRarity(catchable)
        : "silhouette-unknown"));
    svg.setAttribute("aria-hidden", "true");

    for (const pathData of [tailPath, dorsalPath, bodyPath]) {
        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        path.setAttribute("d", pathData);
        svg.appendChild(path);
    }

    // A caught fish gets an eye. An uncaught one stays a shape.
    if (isRevealed) {
        const eye = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        eye.setAttribute("cx", String(noseX - 11));
        eye.setAttribute("cy", String(centreY - 3));
        eye.setAttribute("r", "2.2");
        eye.setAttribute("class", "silhouette-eye");
        svg.appendChild(eye);
    }

    return svg;
}

/**
 * A generic rubbish-bin icon for junk - an old boot and a rusty can both get
 * the same one. Same size, box and colouring rules as a fish silhouette, so
 * it drops into any spot a silhouette goes.
 */
function makeJunkIcon(catchable, sizeInPixels) {
    const svgNamespace = "http://www.w3.org/2000/svg";

    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 100 80");
    svg.setAttribute("width", String(sizeInPixels));
    svg.setAttribute("height", String(Math.round(sizeInPixels * 0.8)));
    svg.setAttribute("class", "silhouette silhouette-known silhouette-junk");
    svg.setAttribute("aria-hidden", "true");

    const shapes = [
        // The handle on the lid, the lid, then the bin itself - a little
        // narrower at the bottom than the top.
        "M 44 8 L 56 8 L 56 14 L 52 14 L 52 11 L 48 11 L 48 14 L 44 14 Z",
        "M 29 14 L 71 14 L 71 21 L 29 21 Z",
        "M 32 24 L 68 24 L 64 72 L 36 72 Z"
    ];
    for (const pathData of shapes) {
        const path = document.createElementNS(svgNamespace, "path");
        path.setAttribute("d", pathData);
        svg.appendChild(path);
    }

    // Three grooves down the front, in the panel colour so they read as cut in.
    for (const grooveX of [41, 49, 57]) {
        const groove = document.createElementNS(svgNamespace, "rect");
        groove.setAttribute("x", String(grooveX));
        groove.setAttribute("y", "30");
        groove.setAttribute("width", "2.5");
        groove.setAttribute("height", "36");
        groove.setAttribute("rx", "1.2");
        groove.setAttribute("class", "silhouette-eye");
        svg.appendChild(groove);
    }

    return svg;
}
