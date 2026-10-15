// ---------------------------------------------------------------------------
// icons.js
// The small line icons the facelift uses: one for each tab along the bottom,
// one for each kind of gear, and a coin for money. (Concept A, 2026-09-30.)
//
// Every icon is a few SVG shapes drawn in code, in the same spirit as
// time-icon.js and fishart.js - no image files, nothing to license, and they
// take their colour from whatever text colour they sit in ("currentColor"),
// so a tab that lights up lights its icon up with it.
//
// Each entry below is a list of shapes on a 24 x 24 grid. To add an icon,
// add an entry and ask for it by name with makeIcon("name", size).
// ---------------------------------------------------------------------------

const ICON_SHAPES = {
    // A fishing hook with its eye at the top.
    fish: [
        ["circle", { cx: 15, cy: 4, r: 1.8 }],
        ["path",   { d: "M15 5.8V15a5 5 0 0 1-10 0v-2.5" }],
        ["path",   { d: "M5 12.5l2.6 2.2" }]
    ],
    // A tackle box: a lid, a handle and a latch.
    gear: [
        ["rect",   { x: 3, y: 8, width: 18, height: 12, rx: 2.5 }],
        ["path",   { d: "M9 8V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2" }],
        ["path",   { d: "M3 13h18" }],
        ["path",   { d: "M11 13v2h2v-2" }]
    ],
    // A cooler with water inside.
    livewell: [
        ["path",   { d: "M4 7h16l-1.4 12a2 2 0 0 1-2 1.8H7.4a2 2 0 0 1-2-1.8z" }],
        ["path",   { d: "M7 12c1.2-1 2.3-1 3.5 0s2.3 1 3.5 0 2.3-1 3 0" }],
        ["path",   { d: "M8 4.5h8" }]
    ],
    // A shop awning over a counter.
    shop: [
        ["path",   { d: "M4 9l1.5-4.5h13L20 9" }],
        ["path",   { d: "M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" }],
        ["path",   { d: "M5.5 11.5V20h13v-8.5" }],
        ["path",   { d: "M10 20v-4.5h4V20" }]
    ],
    // An open book.
    journal: [
        ["path",   { d: "M12 6.5C10 5 7 4.6 4 5v13c3-.4 6 0 8 1.5 2-1.5 5-1.9 8-1.5V5c-3-.4-6 0-8 1.5z" }],
        ["path",   { d: "M12 6.5v13" }]
    ],
    // Three sliders - settings, saves and everything else.
    more: [
        ["path",   { d: "M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" }],
        ["circle", { cx: 15, cy: 7, r: 2 }],
        ["circle", { cx: 9, cy: 12, r: 2 }],
        ["circle", { cx: 17, cy: 17, r: 2 }]
    ],
    // A folded paper map - travel.
    map: [
        ["path",   { d: "M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z" }],
        ["path",   { d: "M9 4.5v13M15 6.5v13" }]
    ],
    // A padlock - a place you can't unlock yet.
    lock: [
        ["rect",   { x: 5, y: 11, width: 14, height: 10, rx: 2 }],
        ["path",   { d: "M8 11V8a4 4 0 0 1 8 0v3" }]
    ],
    // The four kinds of water, for the travel map's first stops.
    "water-creek": [
        ["path",   { d: "M4 18c3-2 5 2 8 0s5 2 8 0" }],
        ["path",   { d: "M8 13c2-6 6-6 8 0" }]
    ],
    "water-river": [
        ["path",   { d: "M3 9c3-2 6 2 9 0s6 2 9 0" }],
        ["path",   { d: "M3 15c3-2 6 2 9 0s6 2 9 0" }]
    ],
    "water-lake": [
        ["ellipse", { cx: 12, cy: 13, rx: 8, ry: 5 }],
        ["path",   { d: "M8 13c1.5-1 2.5 1 4 0s2.5 1 4 0" }]
    ],
    "water-ocean": [
        ["path",   { d: "M2 16c2.5 0 3-3 5-3s2.5 3 5 3 3-3 5-3 2.5 3 5 3" }],
        ["path",   { d: "M5 10c2-4 6-5 9-3" }]
    ]
};

// The kinds of gear, for the small tile at the front of a gear card. Keyed by
// the content store each kind lives in.
const GEAR_KIND_SHAPES = {
    // A rod: a long blank with a reel seat and a guide.
    rods: [
        ["path",   { d: "M4 20L20 4" }],
        ["path",   { d: "M6.5 15.5l2 2" }],
        ["circle", { cx: 15, cy: 9, r: 1.2 }]
    ],
    // A reel: a spool with a handle.
    reels: [
        ["circle", { cx: 11, cy: 12, r: 6 }],
        ["circle", { cx: 11, cy: 12, r: 2 }],
        ["path",   { d: "M17 12h3.5M20.5 10v4" }]
    ],
    // Line: a coil.
    lines: [
        ["path",   { d: "M5 12c0-3.9 3.1-7 7-7s7 3.1 7 7-3.1 7-7 7" }],
        ["path",   { d: "M8.5 12a3.5 3.5 0 1 1 3.5 3.5" }],
        ["path",   { d: "M12 19H5" }]
    ],
    // Bait: a worm.
    baits: [
        ["path",   { d: "M5 16c2-4 4 2 6-2s4 2 6-2 2-3 2-3" }]
    ],
    // A lure: a little minnow with a hook under it.
    lures: [
        ["path",   { d: "M4 11c3-4 9-4 12 0-3 4-9 4-12 0z" }],
        ["path",   { d: "M16 11l4-3v6z" }],
        ["path",   { d: "M9 14.5v3a2 2 0 0 0 4 0" }]
    ],
    // A rig: a weight on a line with a hook.
    rigs: [
        ["path",   { d: "M12 3v7" }],
        ["ellipse", { cx: 12, cy: 12.5, rx: 2.2, ry: 2.8 }],
        ["path",   { d: "M12 15.5v2.5a2.5 2.5 0 0 1-5 0" }]
    ]
};

/**
 * The small square tile at the front of a gear card: the kind of gear drawn
 * in its rarity colour. Null for a kind this file has no drawing for.
 */
function makeGearKindTile(storeName, rarity) {
    const shapes = GEAR_KIND_SHAPES[storeName];
    if (!shapes) {
        return null;
    }
    const tile = makeElement("span", "gear-kind-tile" + (rarity ? " rarity-text-" + rarity : ""));
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 24 24", width: 20, height: 20, fill: "none",
        stroke: "currentColor", "stroke-width": 1.8,
        "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true"
    });
    for (const shape of shapes) {
        svg.appendChild(makeSvgNode(shape[0], shape[1]));
    }
    tile.appendChild(svg);
    return tile;
}

/**
 * One line icon as an SVG element, or null for a name this file does not
 * know. Decorative only - the words next to it carry the meaning, so it is
 * hidden from screen readers.
 */
function makeIcon(iconName, sizeInPixels) {
    const shapes = ICON_SHAPES[iconName];
    if (!shapes) {
        return null;
    }

    const svg = makeSvgNode("svg", {
        viewBox: "0 0 24 24",
        width: sizeInPixels,
        height: sizeInPixels,
        fill: "none",
        stroke: "currentColor",
        "stroke-width": 1.8,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
        class: "icon icon-" + iconName,
        "aria-hidden": "true"
    });

    for (const shape of shapes) {
        svg.appendChild(makeSvgNode(shape[0], shape[1]));
    }
    return svg;
}

/**
 * A little gold coin, drawn in front of an amount of money.
 */
function makeCoinIcon(sizeInPixels) {
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 20 20",
        width: sizeInPixels,
        height: sizeInPixels,
        class: "coin-icon",
        "aria-hidden": "true"
    });
    svg.appendChild(makeSvgNode("circle", { cx: 10, cy: 10, r: 8.5, fill: "#d7a544" }));
    svg.appendChild(makeSvgNode("circle", { cx: 10, cy: 10, r: 5.6, fill: "none", stroke: "#8a6420", "stroke-width": 1.4 }));
    svg.appendChild(makeSvgNode("path", { d: "M6.5 6.2a5 5 0 0 1 5-1.2", fill: "none", stroke: "#f5d38a", "stroke-width": 1.4, "stroke-linecap": "round" }));
    return svg;
}

/**
 * A small ring that fills up clockwise as "done" approaches "total", with
 * the done count in the middle - the Journal's "how much of this place have
 * I found" at a glance. Turns gold when it is full.
 */
function makeProgressRing(done, total, sizeInPixels) {
    const fraction = total > 0 ? Math.max(0, Math.min(1, done / total)) : 0;
    const radius = 15;
    const circumference = 2 * Math.PI * radius;

    const wrap = makeElement("span", fraction >= 1 ? "progress-ring progress-ring-full" : "progress-ring");
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 36 36", width: sizeInPixels, height: sizeInPixels, "aria-hidden": "true"
    });
    svg.appendChild(makeSvgNode("circle", {
        cx: 18, cy: 18, r: radius, fill: "none", class: "progress-ring-track", "stroke-width": 3
    }));
    // Drawn as a dashed circle: one dash as long as the filled part, then a
    // gap for the rest. Rotated so it starts at twelve o'clock.
    svg.appendChild(makeSvgNode("circle", {
        cx: 18, cy: 18, r: radius, fill: "none", class: "progress-ring-fill", "stroke-width": 3,
        "stroke-linecap": "round",
        "stroke-dasharray": (circumference * fraction).toFixed(2) + " " + circumference.toFixed(2),
        transform: "rotate(-90 18 18)"
    }));
    wrap.appendChild(svg);
    wrap.appendChild(makeElement("span", "progress-ring-number", String(done)));
    return wrap;
}

/**
 * A little shower of coins that jumps up from a button and falls away - the
 * moment money comes in from a sale (facelift concept C). Purely for show:
 * it sits over the page for under a second and never blocks a click.
 */
function playCoinBurst(anchorElement) {
    try {
        if (!anchorElement || document.body.classList.contains("reduce-motion")) {
            return;
        }
        const box = anchorElement.getBoundingClientRect();
        const burst = makeElement("div", "coin-burst");
        burst.style.left = (box.left + box.width / 2) + "px";
        burst.style.top = (box.top + box.height / 2) + "px";

        for (let index = 0; index < 9; index++) {
            const coin = makeElement("span", "coin-burst-coin");
            coin.appendChild(makeCoinIcon(16));
            // Each coin gets its own direction and height, fanned out upward.
            const angle = -Math.PI / 2 + (index - 4) * 0.28 + (Math.random() - 0.5) * 0.2;
            const reach = 60 + Math.random() * 50;
            coin.style.setProperty("--coin-x", (Math.cos(angle) * reach).toFixed(1) + "px");
            coin.style.setProperty("--coin-y", (Math.sin(angle) * reach).toFixed(1) + "px");
            coin.style.animationDelay = (index * 18) + "ms";
            burst.appendChild(coin);
        }

        document.body.appendChild(burst);
        window.setTimeout(function () {
            if (burst.parentNode) {
                burst.parentNode.removeChild(burst);
            }
        }, 1100);
    } catch (burstError) {
        // Decoration only - never let it get in the way of the sale.
    }
}
