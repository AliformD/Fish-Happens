// ---------------------------------------------------------------------------
// travel-map.js
//
// The travel map on the Fish tab (Angel picked "B with the painted
// backgrounds of A", 2026-10-15): one painted strip per kind of water, creek
// at the top down to the ocean. Each strip starts with its first stop - the
// place that unlocks the rest of that water - as a big round button, with the
// other places beside it as name tags. A gold dotted line links one first
// stop to the next. Tapping a place shows its card (what it is, and one
// button to travel there or unlock it) right under the map.
//
// Everything is read from locations.json at runtime: tiers, gateways, names.
// ---------------------------------------------------------------------------

// The place whose card shows under the map. Null means "pick a sensible one".
let travelPickedId = null;

/**
 * "here", "open", "next" (can be unlocked right now) or "locked".
 */
function describeTravelState(store, gameState, place) {
    if (place.id === gameState.world.location) {
        return "here";
    }
    if (isLocationUnlocked(store, gameState, place.id)) {
        return "open";
    }
    return findUnlockBlocker(store, gameState, place) ? "locked" : "next";
}

/**
 * The card to show before the player has tapped anything: the next place
 * they could unlock (their goal), or where they are now.
 */
function pickDefaultTravelPlace(store, gameState, tiers) {
    for (const row of tiers) {
        for (const place of row.places) {
            if (describeTravelState(store, gameState, place) === "next") {
                return place;
            }
        }
    }
    return findById(store, gameState.world.location);
}

function makeTravelMap(app) {
    const store = app.store;
    const gameState = app.gameState;
    const tierLadder = store.vocabulary.location_tiers || [];

    const tiers = tierLadder
        .map(tier => ({ tier: tier, places: listTierPlacesGatewayFirst(store, tier) }))
        .filter(row => row.places.length > 0);
    if (tiers.length === 0) {
        return null;
    }

    let picked = travelPickedId ? findById(store, travelPickedId) : null;
    if (!picked) {
        picked = pickDefaultTravelPlace(store, gameState, tiers);
    }

    function pick(place) {
        travelPickedId = place.id;
        app.refresh();
        const again = document.querySelector('.travel-ladder [data-place="' + place.id + '"]');
        if (again) {
            again.focus({ preventScroll: true });
        }
        const card = byId("travel-" + place.id);
        if (card) {
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
    }

    const ladder = makeElement("div", "travel-ladder");
    tiers.forEach(function (row, rowIndex) {
        const reached = row.places.some(place => isLocationUnlocked(store, gameState, place.id));
        const openCount = row.places.filter(place => isLocationUnlocked(store, gameState, place.id)).length;

        const rung = makeElement("div", "travel-rung travel-rung-" + row.tier + (reached ? "" : " travel-rung-far"));
        rung.appendChild(makeTierPainting(row.tier));

        const head = makeElement("div", "travel-rung-head");
        head.appendChild(makeElement("span", "travel-rung-name", describeTierName(row.tier)));
        head.appendChild(makeElement("span", "travel-rung-count", openCount + " of " + row.places.length + " open"));
        rung.appendChild(head);

        // The first stop: big and round, on the left.
        const gateway = row.places[0];
        const gatewayState = describeTravelState(store, gameState, gateway);
        const gate = makeElement("button", "travel-gate travel-" + gatewayState
            + (picked && picked.id === gateway.id ? " travel-picked" : ""));
        gate.type = "button";
        gate.setAttribute("data-place", gateway.id);
        gate.setAttribute("aria-label", gateway.name + ", " + describeStateWords(gatewayState));
        const disc = makeElement("span", "travel-gate-disc");
        disc.appendChild(makeIcon(gatewayState === "locked" ? "lock" : "water-" + row.tier, 26)
            || makeIcon("map", 26));
        gate.appendChild(disc);
        gate.appendChild(makeElement("span", "travel-gate-name", shortPlaceName(gateway)));
        if (gatewayState === "here") {
            gate.appendChild(makeElement("span", "travel-gate-here", "You are here"));
        }
        gate.appendChild(makeElement("span", "travel-gate-tag", rowIndex === 0 ? "Start" : "First stop"));
        gate.addEventListener("click", () => pick(gateway));
        rung.appendChild(gate);

        // Everything else in this water, as name tags.
        const spots = makeElement("div", "travel-spots");
        if (row.places.length === 1) {
            spots.appendChild(makeElement("span", "travel-spots-note",
                rowIndex === 0 ? "Where every trip starts. Free, and always open." : "The only spot here."));
        }
        for (const place of row.places.slice(1)) {
            const state = describeTravelState(store, gameState, place);
            const tag = makeElement("button", "travel-spot travel-" + state
                + (picked && picked.id === place.id ? " travel-picked" : ""));
            tag.type = "button";
            tag.setAttribute("data-place", place.id);
            tag.setAttribute("aria-label", place.name + ", " + describeStateWords(state));
            if (state === "locked") {
                tag.appendChild(makeIcon("lock", 13));
            } else {
                tag.appendChild(makeElement("span", "travel-spot-dot"));
            }
            tag.appendChild(document.createTextNode(shortPlaceName(place)));
            tag.addEventListener("click", () => pick(place));
            spots.appendChild(tag);
        }
        rung.appendChild(spots);

        ladder.appendChild(rung);
        if (rowIndex < tiers.length - 1) {
            ladder.appendChild(makeElement("div", "travel-climb"));
        }
    });

    const legend = makeElement("div", "travel-map-legend");
    legend.appendChild(makeElement("span", "travel-map-key travel-map-key-here", "You are here"));
    legend.appendChild(makeElement("span", "travel-map-key travel-map-key-open", "Can go"));
    legend.appendChild(makeElement("span", "travel-map-key travel-map-key-next", "Can unlock"));
    legend.appendChild(makeElement("span", "travel-map-key travel-map-key-locked", "Later"));

    const children = [ladder, legend];
    if (picked) {
        children.push(makeTravelCard(app, picked));
    }
    return makeBox("div", "travel-map", children);
}

function describeTierName(tier) {
    const plural = { river: "Rivers", lake: "Lakes" };
    return plural[tier] || capitaliseFirstLetter(tier);
}

function describeStateWords(state) {
    return { here: "you are here", open: "you can go", next: "you can unlock it", locked: "later" }[state];
}

// "Cypress Creek, Texas" -> "Cypress Creek"; "The Offshore Wreck" -> "Offshore Wreck".
function shortPlaceName(place) {
    return place.name.split(",")[0].replace(/^The /, "");
}

// ---------------------------------------------------------------------------
// The painted backgrounds: hill country, river, lakes, sea. Plain shapes on a
// 360 x 170 board that is stretched to fill each strip.
// ---------------------------------------------------------------------------

function makeTierPainting(tier) {
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 360 170",
        preserveAspectRatio: "xMidYMid slice",
        class: "travel-painting",
        "aria-hidden": "true"
    });
    const add = (tag, attrs) => svg.appendChild(makeSvgNode(tag, attrs));
    const gradientId = "travel-paint-" + tier;
    const defs = makeSvgNode("defs", {});
    const gradient = makeSvgNode("linearGradient", { id: gradientId, x1: 0, y1: 0, x2: 0, y2: 1 });
    const colours = {
        creek: ["#5b6a3a", "#45592f"],
        river: ["#3a4a2a", "#2f4a2c"],
        lake: ["#1f4d3b", "#24553f"],
        ocean: ["#0b2f57", "#12507a"]
    }[tier] || ["#14313a", "#0e2027"];
    gradient.appendChild(makeSvgNode("stop", { offset: 0, "stop-color": colours[0] }));
    gradient.appendChild(makeSvgNode("stop", { offset: 1, "stop-color": colours[1] }));
    defs.appendChild(gradient);
    svg.appendChild(defs);
    add("rect", { x: 0, y: 0, width: 360, height: 170, fill: "url(#" + gradientId + ")" });

    function tree(x, y) {
        add("circle", { cx: x, cy: y, r: 9, fill: "#3d5a32" });
        add("rect", { x: x - 1.5, y: y + 6, width: 3, height: 9, fill: "#5a4630" });
    }
    function pine(x, y) {
        add("path", { d: "M" + x + " " + y + " l7 -16 l7 16 z", fill: "#2f6e4c" });
        add("path", { d: "M" + (x + 9) + " " + (y + 2) + " l6 -13 l6 13 z", fill: "#26603f" });
    }

    if (tier === "creek") {
        // Central Texas Hill Country: a rolling hill, limestone ledges, live
        // oaks and a clear creek.
        add("path", { d: "M0 40 C 80 16 150 50 220 28 S 320 20 360 36 L360 64 L0 64 Z", fill: "#7c8650", opacity: 0.7 });
        for (let i = 0; i < 6; i++) {
            add("rect", { x: 10 + i * 62, y: 112 + (i % 2) * 16, width: 40, height: 8, rx: 3, fill: "#d8d2b4", opacity: 0.5 });
        }
        const creek = "M150 170 C 180 140 240 150 210 112 S 230 66 262 44";
        add("path", { d: creek, fill: "none", stroke: "#7fd0d6", "stroke-width": 9, "stroke-linecap": "round" });
        add("path", { d: creek, fill: "none", stroke: "#cdf1f1", "stroke-width": 1.5, "stroke-dasharray": "5 10" });
        for (const spot of [[300, 90], [330, 140], [20, 150], [120, 60]]) {
            add("ellipse", { cx: spot[0], cy: spot[1], rx: 14, ry: 10, fill: "#4b6a35" });
            add("rect", { x: spot[0] - 1.5, y: spot[1] + 6, width: 3, height: 9, fill: "#5a4630" });
        }
    } else if (tier === "river") {
        const river = "M-10 70 C 70 40 120 130 200 102 S 300 50 370 90";
        add("path", { d: river, fill: "none", stroke: "#6f8a5a", "stroke-width": 40, "stroke-linecap": "round", opacity: 0.6 });
        add("path", { d: river, fill: "none", stroke: "#5e7f86", "stroke-width": 28, "stroke-linecap": "round" });
        add("path", { d: river, fill: "none", stroke: "#86aeb2", "stroke-width": 2, "stroke-dasharray": "8 14", opacity: 0.7 });
        for (const spot of [[30, 140], [130, 150], [260, 140], [330, 150], [190, 40], [80, 30]]) {
            tree(spot[0], spot[1]);
        }
    } else if (tier === "lake") {
        const shore = { fill: "#1d6f93", stroke: "#9cc9b8", "stroke-width": 2 };
        add("path", Object.assign({ d: "M150 40 C 200 16 262 28 252 74 S 180 110 158 90 S 128 58 150 40 Z" }, shore));
        add("path", Object.assign({ d: "M262 80 C 300 58 352 70 346 106 S 300 150 276 134 S 238 100 262 80 Z" }, shore));
        add("path", Object.assign({ d: "M110 120 C 140 100 210 106 214 134 S 150 172 120 160 S 90 136 110 120 Z" }, shore));
        for (const spot of [[24, 150], [60, 40], [300, 40], [236, 160], [340, 165]]) {
            pine(spot[0], spot[1]);
        }
    } else if (tier === "ocean") {
        for (let i = 0; i < 9; i++) {
            const y = 14 + i * 17;
            add("path", {
                d: "M0 " + y + " q 22 -6 45 0 t 45 0 t 45 0 t 45 0 t 45 0 t 45 0 t 45 0 t 45 0 t 45 0",
                fill: "none",
                stroke: "rgba(170, 220, 240, " + (0.08 + (i % 3) * 0.03) + ")",
                "stroke-width": 1.4,
                transform: "translate(" + ((i % 2) * -22) + " 0)"
            });
        }
        add("path", { d: "M0 150 C 60 140 110 160 170 148 S 290 136 360 152 L360 170 L0 170 Z", fill: "#cdb98a", opacity: 0.85 });
    }

    // A soft shade on top, so names stay easy to read on the painting.
    add("rect", { x: 0, y: 0, width: 360, height: 170, fill: "rgba(4, 16, 20, 0.28)" });
    return svg;
}
