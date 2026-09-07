// ---------------------------------------------------------------------------
// time-icon.js
// Draws the four time-of-day icons - dawn, day, dusk, night - the same way
// silhouette.js draws a fish: geometry here, colour in CSS. No image files,
// nothing to fail to load. (Design spec section 14, item 2.)
// ---------------------------------------------------------------------------

function makeSvgNode(tagName, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tagName);
    for (const attributeName of Object.keys(attributes)) {
        node.setAttribute(attributeName, String(attributes[attributeName]));
    }
    return node;
}

/**
 * A ring of short rays around a centre point, from radius to a bit further
 * out. Shared by the day sun and the dawn/dusk half-sun.
 *
 * onlyUpperHalf skips any ray pointing downward, for a sun still low on
 * the horizon.
 */
function makeSunRays(centreX, centreY, innerRadius, outerRadius, rayCount, onlyUpperHalf) {
    const group = makeSvgNode("g", { class: "time-icon-rays" });

    for (let index = 0; index < rayCount; index++) {
        const angle = (index / rayCount) * Math.PI * 2;

        // "Upward" here means toward smaller y, since SVG y grows downward.
        const pointsUp = Math.sin(angle) < 0.15;
        if (onlyUpperHalf && !pointsUp) {
            continue;
        }

        const x1 = centreX + Math.cos(angle) * innerRadius;
        const y1 = centreY + Math.sin(angle) * innerRadius;
        const x2 = centreX + Math.cos(angle) * outerRadius;
        const y2 = centreY + Math.sin(angle) * outerRadius;

        group.appendChild(makeSvgNode("line", { x1: x1, y1: y1, x2: x2, y2: y2 }));
    }

    return group;
}

// Every <mask> needs its own id, and more than one time icon can be on
// screen at once (the header and a banner, say) - so each moon gets a
// fresh one rather than a fixed name every instance would collide on.
let nextMoonMaskId = 0;

const TIME_ICON_BUILDERS = {

    day: function (svg) {
        svg.appendChild(makeSunRays(20, 20, 10, 17, 8, false));
        svg.appendChild(makeSvgNode("circle", { cx: 20, cy: 20, r: 8, class: "time-icon-body" }));
    },

    night: function (svg) {
        // A crescent, the reliable way: a full circle disc, with a second
        // circle punched out of it by an SVG mask. Simpler and far less
        // error-prone than hand-deriving the arc flags for a crescent path.
        nextMoonMaskId += 1;
        const maskId = "time-icon-moon-mask-" + nextMoonMaskId;

        const mask = makeSvgNode("mask", { id: maskId });
        mask.appendChild(makeSvgNode("rect", { x: 0, y: 0, width: 40, height: 40, fill: "white" }));
        mask.appendChild(makeSvgNode("circle", { cx: 26, cy: 15, r: 10.5, fill: "black" }));

        const defs = makeSvgNode("defs", {});
        defs.appendChild(mask);
        svg.appendChild(defs);

        svg.appendChild(makeSvgNode("circle",
            { cx: 20, cy: 20, r: 12, class: "time-icon-body", mask: "url(#" + maskId + ")" }));

        for (const star of [[8, 14, 1.3], [32, 10, 1], [33, 24, 0.9]]) {
            svg.appendChild(makeSvgNode("circle",
                { cx: star[0], cy: star[1], r: star[2], class: "time-icon-star" }));
        }
    },

    dawn: function (svg) {
        svg.appendChild(makeSvgNode("line",
            { x1: 4, y1: 27, x2: 36, y2: 27, class: "time-icon-horizon" }));
        svg.appendChild(makeSunRays(20, 27, 9, 15, 8, true));

        const halfSun = makeSvgNode("path", {
            d: "M11,27 a9,9 0 0 1 18,0 Z",
            class: "time-icon-body"
        });
        svg.appendChild(halfSun);

        // A small upward chevron - the sun is on its way up.
        svg.appendChild(makeSvgNode("path", {
            d: "M17,33 L20,30 L23,33", class: "time-icon-chevron", fill: "none"
        }));
    },

    dusk: function (svg) {
        svg.appendChild(makeSvgNode("line",
            { x1: 4, y1: 27, x2: 36, y2: 27, class: "time-icon-horizon" }));
        svg.appendChild(makeSunRays(20, 27, 9, 14, 6, true));

        const halfSun = makeSvgNode("path", {
            d: "M11,27 a9,9 0 0 1 18,0 Z",
            class: "time-icon-body"
        });
        svg.appendChild(halfSun);

        // A small downward chevron - the sun is on its way down.
        svg.appendChild(makeSvgNode("path", {
            d: "M17,30 L20,33 L23,30", class: "time-icon-chevron", fill: "none"
        }));
    }
};

/**
 * Builds the icon for one time band. Falls back to the day sun for a band
 * this file has never heard of, rather than drawing nothing.
 */
function makeTimeIcon(bandName, sizeInPixels) {
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 40 40",
        width: sizeInPixels,
        height: sizeInPixels,
        class: "time-icon time-icon-" + (TIME_ICON_BUILDERS[bandName] ? bandName : "day"),
        "aria-hidden": "true"
    });

    const builder = TIME_ICON_BUILDERS[bandName] || TIME_ICON_BUILDERS.day;
    builder(svg);

    return svg;
}
