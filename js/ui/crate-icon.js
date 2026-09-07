// ---------------------------------------------------------------------------
// crate-icon.js
// Draws the tackle box shown while a crate is opening, the same way
// silhouette.js draws a fish and time-icon.js draws the sun and moon:
// geometry in code, colour in CSS, nothing to load. (Design spec 14, item
// 10 - the build-up before a reveal.)
//
// The lid and the latches are their own groups on purpose, not because the
// drawing needs them split apart - view-reveal.js animates them separately
// (the latches pop off, then the lid swings open), so the caller needs a
// handle on each rather than having to search the SVG for them afterwards.
// ---------------------------------------------------------------------------

/**
 * Builds the crate. Returns { svg, lidGroup, latchesGroup } rather than
 * just the root element, so the caller can animate the lid and the latches
 * independently without a DOM query.
 */
function makeCrateIcon(sizeInPixels) {
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 100 80",
        width: sizeInPixels,
        height: Math.round(sizeInPixels * 0.8),
        class: "crate-icon",
        "aria-hidden": "true"
    });

    // The body - the part that never moves.
    svg.appendChild(makeSvgNode("path", {
        d: "M14,42 L86,42 L86,72 Q86,76 82,76 L18,76 Q14,76 14,72 Z",
        class: "crate-body"
    }));

    for (const x of [14, 82]) {
        svg.appendChild(makeSvgNode("rect", { x: x, y: 42, width: 4, height: 34, class: "crate-band" }));
    }
    svg.appendChild(makeSvgNode("rect", { x: 46, y: 42, width: 8, height: 34, class: "crate-band" }));

    // The lid - swings open on its own group, hinged at the back seam.
    const lidGroup = makeSvgNode("g", { class: "crate-lid" });
    lidGroup.appendChild(makeSvgNode("path",
        { d: "M12,42 Q12,20 50,18 Q88,20 88,42 Z", class: "crate-lid-shape" }));
    lidGroup.appendChild(makeSvgNode("rect", { x: 46, y: 18, width: 8, height: 24, class: "crate-band" }));
    svg.appendChild(lidGroup);

    // The latches - drawn last so they sit on top, and pop off as their
    // own group before the lid ever moves.
    const latchesGroup = makeSvgNode("g", { class: "crate-latches" });
    for (const x of [32, 68]) {
        latchesGroup.appendChild(makeSvgNode("rect",
            { x: x - 6, y: 38, width: 12, height: 9, rx: 2, class: "crate-latch" }));
    }
    svg.appendChild(latchesGroup);

    return { svg: svg, lidGroup: lidGroup, latchesGroup: latchesGroup };
}
