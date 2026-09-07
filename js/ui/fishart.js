// ---------------------------------------------------------------------------
// fishart.js
// Family-specific fish art for the Journal, drawn in SVG. A catfish has
// whiskers and a flat head. A gar has a beak. An eel is a ribbon. The shape
// says what KIND of fish it is before you read the name. (Design spec 14,
// item 6b, "Decision A".)
//
// ONLY EVER SHOWN FOR A CAUGHT FISH. This is deliberate, not an oversight:
// the journal's hint system sells "family" as its very first, cheapest
// hint (see HINT_ORDER in journal.js). Drawing the real family anatomy for
// an UNCAUGHT species would hand that hint out for free to anyone looking
// at the screen. An uncaught entry keeps the old family-blind silhouette
// from silhouette.js - only a caught one gets real fish art.
//
// Body plans came from a design prototype (docs/prototypes/fishart.js),
// picked in "Decision A" after the designer felt a single generic shape
// did not feel like catching anything in particular. Colour and pattern
// there were hand-picked per demo fish; here they are derived from the
// fish's own id the same way silhouette.js derives body proportions, so
// every one of however many species end up in fish.js gets a stable,
// distinct look with nobody drawing them by hand.
//
// catchable.artwork is the escape hatch: set it to an image path and that
// image is used instead of anything below, with no other code to change.
// ---------------------------------------------------------------------------

// Each family describes its own anatomy: body outline, fins, and extras
// like barbels. Everything is drawn on a 200 x 100 canvas facing right.
const FISH_BODY_PLANS = {
    catfish: {
        body: "M172,50 C168,34 140,26 108,27 C74,28 44,34 30,44 C24,47 24,53 30,56 C44,66 74,72 108,73 C140,74 168,66 172,50 Z",
        head: "M172,50 C170,40 160,33 146,30 C150,40 150,60 146,70 C160,67 170,60 172,50 Z",
        dorsal: "M96,28 L100,10 L128,26 Z",
        adipose: "M52,32 L60,22 L70,32 Z",
        anal: "M86,73 L92,88 L120,74 Z",
        tail: "M30,50 L6,26 L16,50 L6,74 Z",
        pectoral: "M138,62 L140,84 L162,66 Z",
        barbels: ["M170,42 C182,34 190,28 196,20", "M172,46 C184,42 192,38 198,32",
                  "M170,58 C182,66 190,72 196,80", "M172,54 C184,58 192,62 198,68"],
        eyeAt: [156, 42]
    },
    bass: {
        body: "M176,50 C170,30 142,18 106,18 C68,18 38,30 26,50 C38,70 68,82 106,82 C142,82 170,70 176,50 Z",
        dorsalSpiny: "M118,20 L114,2 L104,16 L96,2 L90,16 L82,4 L78,22 Z",
        dorsalSoft: "M78,22 L66,8 L48,26 Z",
        anal: "M78,80 L74,96 L104,82 Z",
        tail: "M26,50 L2,24 L12,50 L2,76 Z",
        pectoral: "M140,60 L142,82 L164,64 Z",
        mouth: "M176,50 L158,60",
        eyeAt: [160, 40]
    },
    gar: {
        body: "M150,50 C146,40 120,34 88,35 C56,36 34,42 26,48 C22,50 22,50 26,52 C34,58 56,64 88,65 C120,66 146,60 150,50 Z",
        beak: "M150,46 L198,48 L198,52 L150,54 Z",
        dorsal: "M46,36 L50,18 L74,34 Z",
        anal: "M46,64 L50,82 L74,66 Z",
        tail: "M26,50 L4,30 L12,50 L4,70 Z",
        eyeAt: [142, 44]
    },
    eel: {
        body: "M180,50 C176,42 160,38 130,40 C96,42 64,48 38,52 C26,54 20,52 14,50 C20,48 26,46 38,48 C64,52 96,58 130,60 C160,62 176,58 180,50 Z",
        ribbonFin: "M150,40 C120,30 80,36 40,44 C70,42 110,38 150,44 Z",
        eyeAt: [170, 46]
    },
    flatfish: {
        body: "M170,50 C160,20 120,10 86,14 C48,18 24,34 20,50 C24,66 48,82 86,86 C120,90 160,80 170,50 Z",
        frill: "M170,50 C150,16 100,8 60,16 C96,18 140,26 166,46 Z",
        frill2: "M170,50 C150,84 100,92 60,84 C96,82 140,74 166,54 Z",
        tail: "M20,50 L4,34 L10,50 L4,66 Z",
        eyeAt: [150, 34], secondEyeAt: [134, 44]
    },
    carp: {
        body: "M172,50 C166,28 138,16 102,16 C64,16 34,28 24,50 C34,72 64,84 102,84 C138,84 166,72 172,50 Z",
        dorsal: "M120,18 L114,2 L54,18 L60,30 Z",
        anal: "M70,82 L66,96 L92,84 Z",
        tail: "M24,50 L2,22 L12,50 L2,78 Z",
        pectoral: "M138,62 L140,84 L162,66 Z",
        barbels: ["M170,44 C180,38 186,34 192,30", "M170,56 C180,62 186,66 192,70"],
        eyeAt: [156, 40]
    },
    pike: {
        body: "M164,50 C158,38 130,30 96,31 C62,32 34,40 24,50 C34,60 62,68 96,69 C130,70 158,62 164,50 Z",
        snout: "M164,50 C172,44 186,44 196,47 L196,53 C186,56 172,56 164,50 Z",
        dorsal: "M44,34 L40,16 L20,36 Z",
        anal: "M44,66 L40,84 L20,64 Z",
        tail: "M24,50 L2,28 L10,50 L2,72 Z",
        eyeAt: [156, 44]
    },
    panfish: {
        body: "M166,50 C160,24 132,10 100,12 C64,14 36,30 30,50 C36,70 64,86 100,88 C132,90 160,76 166,50 Z",
        dorsalSpiny: "M118,14 L112,0 L102,12 L94,0 L86,14 L74,4 L70,24 Z",
        dorsalSoft: "M70,24 L56,12 L44,32 Z",
        anal: "M74,84 L70,98 L98,86 Z",
        tail: "M30,50 L8,26 L18,50 L8,74 Z",
        pectoral: "M132,60 L134,84 L156,64 Z",
        eyeAt: [150, 38]
    }
};

const FISH_ART_PATTERNS = {
    stripes: function (colour) {
        return [
            { d: "M120,22 L112,80", w: 7 }, { d: "M100,18 L92,84", w: 7 },
            { d: "M80,20 L72,82", w: 7 }, { d: "M60,26 L54,76", w: 6 }
        ].map(function (s) { return Object.assign({}, s, { colour: colour }); });
    },
    spots: function (colour) {
        return [[130, 38], [112, 60], [92, 34], [74, 58], [56, 42], [118, 72], [96, 74], [140, 56]]
            .map(function (p) { return { cx: p[0], cy: p[1], r: 4.5, colour: colour }; });
    },
    mottle: function (colour) {
        return [[126, 44], [104, 62], [84, 40], [64, 56], [46, 46], [110, 34], [88, 66]]
            .map(function (p) { return { cx: p[0], cy: p[1], r: 8, colour: colour }; });
    }
};

/**
 * A stable, pleasant colour scheme derived purely from the fish's own id -
 * the same fish always looks the same, and nobody has to pick colours for
 * however many species end up in fish.js. Reuses the hash helpers from
 * silhouette.js, which already do exactly this job for body proportions.
 *
 * A separate hash seed ("_colour" appended) from the one silhouette.js uses
 * for shape, so a fish's colour and its body proportions vary independently
 * instead of two similarly-shaped fish also always sharing a palette.
 */
function deriveFishColours(catchable) {
    const hash = numberFromText(String(catchable.id) + "_colour");

    const hue = valueFromHash(hash, 1, 0, 360);
    const saturation = valueFromHash(hash, 2, 34, 62);
    const markHue = (hue + 40 + valueFromHash(hash, 3, 0, 90)) % 360;

    const patternNames = Object.keys(FISH_ART_PATTERNS);
    const patternRoll = Math.floor(valueFromHash(hash, 4, 0, patternNames.length + 1));
    const pattern = patternRoll < patternNames.length ? patternNames[patternRoll] : null;

    return {
        back:  "hsl(" + hue + ", " + saturation + "%, 22%)",
        side:  "hsl(" + hue + ", " + (saturation * 0.85) + "%, 42%)",
        belly: "hsl(" + ((hue + 20) % 360) + ", " + (saturation * 0.3) + "%, 80%)",
        fin:   "hsl(" + hue + ", " + saturation + "%, 15%)",
        mark:  "hsl(" + markHue + ", " + (saturation * 0.9) + "%, 26%)",
        pattern: pattern
    };
}

// Every gradient and clip path needs its own id, and more than one fish can
// be drawn on screen at once.
let nextFishArtId = 0;

/**
 * Builds the SVG art for one caught fish. Falls back to the panfish body
 * plan for a family this file has never heard of, rather than drawing
 * nothing - same fallback silhouette.js effectively gets by having only one
 * shape at all.
 */
function drawProceduralFishArt(catchable, sizeInPixels) {
    const plan = FISH_BODY_PLANS[catchable.family] || FISH_BODY_PLANS.panfish;
    const colours = deriveFishColours(catchable);

    nextFishArtId += 1;
    const uid = "fishart-" + nextFishArtId;

    const svg = makeSvgNode("svg", {
        viewBox: "0 0 200 100",
        width: sizeInPixels,
        height: Math.round(sizeInPixels / 2),
        class: "fish-art",
        "aria-hidden": "true"
    });

    const defs = makeSvgNode("defs", {});

    const gradient = makeSvgNode("linearGradient", { id: uid + "-grad", x1: 0, y1: 0, x2: 0, y2: 1 });
    gradient.appendChild(makeSvgNode("stop", { offset: 0, "stop-color": colours.back }));
    gradient.appendChild(makeSvgNode("stop", { offset: 0.55, "stop-color": colours.side }));
    gradient.appendChild(makeSvgNode("stop", { offset: 1, "stop-color": colours.belly }));
    defs.appendChild(gradient);

    const clip = makeSvgNode("clipPath", { id: uid + "-clip" });
    clip.appendChild(makeSvgNode("path", { d: plan.body }));
    defs.appendChild(clip);

    svg.appendChild(defs);

    // Fins go behind the body.
    const finKeys = ["tail", "dorsal", "dorsalSpiny", "dorsalSoft", "anal",
        "adipose", "ribbonFin", "frill", "frill2", "beak", "snout"];
    for (const key of finKeys) {
        if (plan[key]) {
            svg.appendChild(makeSvgNode("path", { d: plan[key], fill: colours.fin, opacity: 0.92 }));
        }
    }

    svg.appendChild(makeSvgNode("path", { d: plan.body, fill: "url(#" + uid + "-grad)" }));

    // The pattern, clipped to the body so it never draws outside it.
    if (colours.pattern && FISH_ART_PATTERNS[colours.pattern]) {
        const group = makeSvgNode("g", {
            "clip-path": "url(#" + uid + "-clip)",
            opacity: colours.pattern === "mottle" ? 0.35 : 0.55
        });
        for (const bit of FISH_ART_PATTERNS[colours.pattern](colours.mark)) {
            if (bit.d) {
                group.appendChild(makeSvgNode("path",
                    { d: bit.d, stroke: bit.colour, "stroke-width": bit.w, fill: "none", "stroke-linecap": "round" }));
            } else {
                group.appendChild(makeSvgNode("circle", { cx: bit.cx, cy: bit.cy, r: bit.r, fill: bit.colour }));
            }
        }
        svg.appendChild(group);
    }

    if (plan.head) {
        svg.appendChild(makeSvgNode("path", { d: plan.head, fill: colours.back, opacity: 0.35 }));
    }
    if (plan.pectoral) {
        svg.appendChild(makeSvgNode("path", { d: plan.pectoral, fill: colours.fin, opacity: 0.95 }));
    }
    for (const d of (plan.barbels || [])) {
        svg.appendChild(makeSvgNode("path",
            { d: d, stroke: colours.back, "stroke-width": 2.4, fill: "none", "stroke-linecap": "round" }));
    }
    if (plan.mouth) {
        svg.appendChild(makeSvgNode("path",
            { d: plan.mouth, stroke: colours.back, "stroke-width": 2.5, fill: "none", "stroke-linecap": "round" }));
    }

    for (const eyeAt of [plan.eyeAt, plan.secondEyeAt]) {
        if (!eyeAt) {
            continue;
        }
        svg.appendChild(makeSvgNode("circle", { cx: eyeAt[0], cy: eyeAt[1], r: 5, class: "fish-art-eye-white" }));
        svg.appendChild(makeSvgNode("circle",
            { cx: eyeAt[0] + 1, cy: eyeAt[1], r: 2.6, class: "fish-art-eye-pupil" }));
    }

    return svg;
}

/**
 * The art for one caught fish - a real image if the content supplies one
 * via catchable.artwork, otherwise the procedural family art above. This is
 * the only function anything outside this file should call.
 */
function makeFishArt(catchable, sizeInPixels) {
    if (catchable.artwork) {
        const image = document.createElement("img");
        image.src = catchable.artwork;
        image.width = sizeInPixels;
        image.height = Math.round(sizeInPixels / 2);
        image.alt = catchable.name;
        image.className = "fish-art fish-art-image";
        return image;
    }

    return drawProceduralFishArt(catchable, sizeInPixels);
}
