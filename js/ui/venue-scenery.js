// ---------------------------------------------------------------------------
// venue-scenery.js
// What makes each place look like itself (Angel, 2026-10-12): the far shore,
// its landmarks, the colour of the water, something close to you at the edge
// of the picture, small things that move all the time, and the animals that
// live there. Concepts and sketches: https://claude.ai/artifact/HgVN2unM7sCLufiUHtbi5o
//
// What a place looks like is DATA, not code: the "scene" entry of each
// location in data/locations.json lists building blocks by name, with a few
// numbers and colours each. This file knows how to draw every block, so a
// new place can be put together without new code. A place with no scene
// keeps the plain look of its tier. js/game/venue-scene.js lists the block
// names (the content check uses it), and VENUE_SCENE_BLOCKS there must match
// the blocks drawn here.
//
// How it stays fast on phones (js/ui/water-scene.js does the copying):
//   - far blocks are painted once, into the same hidden background picture
//     the sky lives in, so after that they cost nothing per frame;
//   - near blocks are painted once into a second hidden picture, and only
//     the corners that have something in them are copied each frame;
//   - ambient bits (a sailboat, fireflies, floating sticks) and the animals
//     are a few small shapes, painted every frame, one animal at a time.
//
// Every painter works in page pixels. Sizes come from the bound geometry:
// W is the width, H the height the action is laid out in (the part not
// covered by the catch panel), horizonY where water meets sky, and B the
// very bottom of the picture. On the Fish tab B and H are the same; in a
// catch the panel covers the water below H, but the picture still runs on
// down to B around and under it, so the ground you stand on must too
// (Angel, 2026-10-14: open water under your feet looked funny).
//
// Any shape of screen (Angel, 2026-10-17: the picture looked right on a
// phone but stretched on a computer): the phone is the picture as drawn.
// On a wider or bigger screen, the far side still runs the whole width,
// but things close to you in a corner (a cactus, reeds, a branch) are
// painted as if on a phone and then scaled up evenly, so they keep their
// shape instead of stretching with the width. Small things drawn at a set
// number of pixels (a canoe, a boulder, the log) grow by the same amount.
// On any phone that amount is exactly 1, so phones look just as before.
// ---------------------------------------------------------------------------

// The widest a phone's picture is. Up to this, nothing is scaled; past it,
// everything near and everything drawn at a set size grows in step.
const SCENE_PHONE_WIDTH = 430;

// How much bigger than on a phone things are drawn, for a picture whose
// "frame" (the width the near things are laid out in, see frameWidth in
// water-scene.js) is this wide.
function sceneScaleFor(frame) {
    return Math.max(1, frame / SCENE_PHONE_WIDTH);
}

// How fast a river that runs across the picture from left to right (a
// scene whose water has "along") carries things, in phone pixels a second,
// at a share of the way from the horizon (0) to the bottom of the stage
// (1): slow far off, quicker close in. The ripples and streaks
// (water-scene.js) and the floating logs all use it, so they go together.
function sceneAlongSpeed(water, share) {
    const flow = water && typeof water.flow === "number" ? water.flow : 1;
    return 22 * flow * (0.25 + 0.75 * Math.max(0, Math.min(1, share)));
}

// Where the sun is in the sky at a time on the clock (minutes after
// midnight): up on the left at dawn, high at midday, down on the right at
// dusk. The sky (water-scene.js) draws it there, and the scenery lights
// trees and the water from the same place.
function sunAt(width, horizonY, clockMinutes) {
    const dayShare = Math.max(0, Math.min(1, (clockMinutes / 60 - 5) / 15));
    return {
        x: width * (0.14 + 0.72 * dayShare),
        y: horizonY - Math.sin(Math.PI * dayShare) * horizonY * 0.72 + 4
    };
}

const VenueScenery = (function () {
    "use strict";

    // The picture being painted right now. Set by bind() before every call,
    // so the painters below can be written plainly.
    let ctx = null;
    let W = 0;
    let H = 0;
    let horizonY = 0;
    let B = 0;
    let venue = null;
    let lookTime = "day";
    // The time on the clock, in minutes after midnight (for the shimmer).
    let lookClock = 12 * 60;
    let skyAtHorizon = "#9fc9c2";
    // How much bigger than on a phone set-size things are drawn (see the
    // top of this file). 1 on every phone.
    let K = 1;
    // The time of day of the picture being painted ("day", "dusk"...) and
    // the clock in minutes after midnight, for blocks that light their
    // sunny side and sit in the dark at night (the Nile's pyramids).
    let paintTime = "day";
    let paintClock = 12 * 60;
    // Light on the trees of a block with "shade": true (roundTreeShaded):
    // whether it is on for the block being painted, where across the
    // picture the light comes from, how strong it is and its colour. Set
    // in paintFar from the time on the clock.
    let shadeTrees = false;
    let lightX = 0;
    let lightStrength = 1;
    let lightColour = "#e8e0a0";

    function bind(context, geometry, scene) {
        ctx = context;
        W = geometry.width;
        H = geometry.height;
        horizonY = geometry.horizonY;
        B = Math.max(H, geometry.bottom || H);
        venue = scene;
        skyAtHorizon = geometry.skyAtHorizon || skyAtHorizon;
        paintTime = geometry.time || "day";
        paintClock = typeof geometry.clockMinutes === "number" ? geometry.clockMinutes : 12 * 60;
        K = sceneScaleFor(fw());
    }

    // Paints something that sits in a near corner as it would be on a
    // phone, scaled up evenly from the top left: inside, W, H, B and the
    // horizon are the phone-sized picture's. On a phone this is just paint.
    function inCorner(paint) {
        const frame = fw();
        if (K === 1 && frame === W) {
            return paint();
        }
        const saved = [W, H, B, horizonY];
        W = frame / K; H /= K; B /= K; horizonY /= K;
        if (ctx) { ctx.save(); ctx.scale(K, K); }
        try {
            return paint();
        } finally {
            if (ctx) ctx.restore();
            W = saved[0]; H = saved[1]; B = saved[2]; horizonY = saved[3];
        }
    }
    // A tap box worked out inside inCorner, back in page pixels.
    function cornerBox(found) {
        return found && { left: found.left * K, right: found.right * K, top: found.top * K, bottom: found.bottom * K };
    }
    // Scales what is painted next by K around one point (x, y), so a small
    // thing drawn there in phone pixels comes out the right size. Pair
    // every call with ctx.restore().
    function grow(x, y) {
        ctx.save();
        if (K !== 1) { ctx.translate(x, y); ctx.scale(K, K); ctx.translate(-x, -y); }
    }

    // The width near things are sized by (the same rule as frameWidth in
    // water-scene.js), and where a share of the water sits: 0 at the
    // horizon, 1 at the bottom of the stage.
    function fw() {
        return Math.min(W, H * 1.1);
    }
    // A point across the phone-shaped frame in the middle of the picture:
    // 0 at its left edge, 1 at its right (frameX in water-scene.js).
    function frameX(share) {
        return (W - fw()) / 2 + fw() * share;
    }
    function waterY(share) {
        return horizonY + (H - horizonY) * share;
    }

    // Far things fade toward the colour of the sky at the horizon (haze).
    function hazed(colour, amount) {
        return mix(colour, skyAtHorizon, amount);
    }

    function rnd(i) {
        const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
        return s - Math.floor(s);
    }

    function mix(hexA, hexB, t) {
        const a = parseInt(hexA.slice(1), 16), b = parseInt(hexB.slice(1), 16);
        const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
        const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
        const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
    }

    // One tapered blade of grass, base at (x, base), h tall, its tip leaning
    // lean to the side, w wide at the foot. Uses the current fill colour.
    function blade(c, x, base, h, lean, w) {
        c.beginPath(); c.moveTo(x - w, base);
        c.quadraticCurveTo(x - w * 0.2 + lean * 0.3, base - h * 0.6, x + lean, base - h);
        c.quadraticCurveTo(x + w * 0.4 + lean * 0.3, base - h * 0.6, x + w, base);
        c.fill();
    }
    // A grass colour from dark (level 0, at the back) to bright (2, in front).
    function grassShade(colour, level) {
        return level < 1 ? mix(colour, "#0e1a0e", 0.35 * (1 - level)) : mix(colour, "#8ea848", 0.17 * level);
    }

    // ---------------------------------------------------------------------------
    // The venues. This is the shape the plan proposes for a "scene" entry in
    // data/locations.json: building blocks picked by name, so a new venue can be
    // put together from existing pieces without new code.
    // ---------------------------------------------------------------------------
    // ---- Far-side building blocks (painted once, into the background) ----
    function tree(c, style, x, base, h, colour, i, emergent) {
        c.fillStyle = colour;
        if (style === "cypress") {
            // Bald cypress: a straight trunk flaring at the foot, a flat,
            // ragged crown.
            c.beginPath();
            c.moveTo(x - h * 0.09, base); c.lineTo(x - h * 0.025, base - h * 0.25); c.lineTo(x - h * 0.02, base - h * 0.8);
            c.lineTo(x + h * 0.02, base - h * 0.8); c.lineTo(x + h * 0.025, base - h * 0.25); c.lineTo(x + h * 0.09, base);
            c.fill();
            for (let k = 0; k < 5; k++) {
                c.beginPath();
                c.ellipse(x + (rnd(i * 7 + k) - 0.5) * h * 0.5, base - h * (0.62 + rnd(i * 3 + k) * 0.4), h * (0.14 + rnd(i + k) * 0.12), h * 0.07, 0, 0, 7);
                c.fill();
            }
        } else if (style === "round" && shadeTrees) {
            roundTreeShaded(c, x, base, h, colour, i);
        } else if (style === "round") {
            c.beginPath(); c.arc(x, base - h * 0.55, h * 0.45, 0, 7); c.arc(x + h * 0.3, base - h * 0.4, h * 0.35, 0, 7); c.fill();
            c.fillRect(x - 1, base - h * 0.3, 2, h * 0.3);
        } else if (style === "jungle") {
            // Rainforest canopy: lumpy crowns packed together, each with
            // its sunlit top picked out (the sky's colour mixed in, so it
            // dims by itself at night).
            const lit = mix(colour, skyAtHorizon, 0.14);
            if (emergent !== false && rnd(i + 40) > 0.82) {
                // An emergent giant (a kapok) standing well clear of the
                // canopy: a bare trunk forking into two limbs under a wide,
                // flat-topped crown of a few lumps.
                const top = base - h * 1.45, lean = (rnd(i + 41) - 0.5) * h * 0.2;
                c.strokeStyle = colour; c.lineCap = "round";
                c.lineWidth = Math.max(2, h * 0.07);
                c.beginPath(); c.moveTo(x, base - h * 0.4); c.lineTo(x + lean, top + h * 0.12); c.stroke();
                c.lineWidth = Math.max(1.2, h * 0.04);
                c.beginPath(); c.moveTo(x + lean, top + h * 0.14); c.lineTo(x + lean - h * 0.3, top + h * 0.02);
                c.moveTo(x + lean, top + h * 0.14); c.lineTo(x + lean + h * 0.32, top); c.stroke();
                c.beginPath();
                [[-0.38, 0.02, 0.3], [0, -0.06, 0.36], [0.4, 0, 0.3], [0.16, 0.05, 0.3]].forEach(function (l) {
                    c.ellipse(x + lean + h * l[0], top + h * l[1], h * l[2], h * 0.13, 0, 0, 7);
                });
                c.fill();
                c.fillStyle = lit; c.beginPath();
                c.ellipse(x + lean - h * 0.1, top - h * 0.1, h * 0.3, h * 0.04, 0, 0, 7); c.fill();
                c.fillStyle = colour;
            }
            // Each crown: the lit colour first, then the crown itself a
            // touch lower and to the right, leaving a thin sunlit rim.
            const rim = Math.max(0.8, h * 0.05);
            c.fillStyle = lit; c.beginPath();
            c.arc(x - rim * 0.5, base - h * 0.5 - rim, h * 0.5, 0, 7); c.arc(x + h * 0.4 - rim * 0.5, base - h * 0.35 - rim, h * 0.42, 0, 7); c.fill();
            c.fillStyle = colour; c.beginPath();
            c.arc(x, base - h * 0.5, h * 0.5, 0, 7); c.arc(x + h * 0.4, base - h * 0.35, h * 0.42, 0, 7); c.fill();
        } else if (style === "liveoak") {
            // Live oak: short, thick trunk and a wide, low, lumpy crown,
            // wider than it is tall.
            c.beginPath(); c.moveTo(x - h * 0.09, base); c.lineTo(x - h * 0.04, base - h * 0.3); c.lineTo(x - h * 0.22, base - h * 0.45);
            c.lineTo(x, base - h * 0.36); c.lineTo(x + h * 0.24, base - h * 0.47); c.lineTo(x + h * 0.05, base - h * 0.3); c.lineTo(x + h * 0.09, base); c.fill();
            c.beginPath();
            for (let k = 0; k < 6; k++) {
                c.ellipse(x + (k - 2.5) * h * 0.22, base - h * (0.48 + rnd(i * 4 + k) * 0.22), h * (0.26 + rnd(i + k * 7) * 0.12), h * 0.2, 0, 0, 7);
            }
            c.fill();
        } else if (style === "juniper") {
            // Ashe juniper ("cedar"): a dark, bushy, rounded cone.
            c.beginPath(); c.moveTo(x - h * 0.28, base); c.quadraticCurveTo(x - h * 0.3, base - h * 0.6, x, base - h);
            c.quadraticCurveTo(x + h * 0.3, base - h * 0.6, x + h * 0.28, base); c.fill();
        } else if (style === "palms") {
            palm(c, x, base, h, colour, i);
        } else if (style === "mangrove") {
            c.beginPath(); c.ellipse(x, base - h * 0.55, h * 0.9, h * 0.45, 0, 0, 7); c.fill();
            c.strokeStyle = colour; c.lineWidth = 1;
            c.beginPath();
            for (let k = -2; k <= 2; k++) { c.moveTo(x + k * h * 0.25, base - h * 0.3); c.lineTo(x + k * h * 0.35, base); }
            c.stroke();
        } else if (style === "dunes") {
            // A sand dune on the island across the inlet: lit on the left,
            // shaded on the right, with sea oats along its top.
            c.beginPath(); c.ellipse(x, base, h * 2.2, h * 0.7, 0, Math.PI, 0); c.fill();
            c.fillStyle = mix(colour, "#1a1e1a", 0.22);
            c.beginPath(); c.moveTo(x + h * 0.3, base - h * 0.68); c.quadraticCurveTo(x + h * 1.6, base - h * 0.55, x + h * 2.2, base);
            c.lineTo(x + h * 0.9, base); c.quadraticCurveTo(x + h * 0.9, base - h * 0.4, x + h * 0.3, base - h * 0.68); c.fill();
            c.strokeStyle = mix(colour, "#3a4a2a", 0.6); c.lineWidth = Math.max(0.8, h * 0.06);
            c.beginPath();
            for (let k = 0; k < 7; k++) {
                const gx = x + (rnd(i * 9 + k) - 0.5) * h * 2.4, top = base - h * 0.7 * Math.sqrt(Math.max(0, 1 - Math.pow((gx - x) / (h * 2.2), 2)));
                c.moveTo(gx, top + 1); c.lineTo(gx + (rnd(k + i) - 0.3) * h * 0.25, top - h * (0.25 + rnd(i + k * 5) * 0.2));
            }
            c.stroke();
        }
    }

    // A broadleaf tree with light on it (a block with "shade": true): a
    // dark underside, the crown in its own colour, and a brighter cap on
    // the side facing the sun or moon, so the trees look round and lit
    // rather than cut out of flat paper (Angel, 2026-10-30). Still the
    // same simple blobs as every other tree in the game.
    function roundTreeShaded(c, x, base, h, colour, i) {
        const side = lightX < x ? -1 : 1;
        const lobes = [];
        const count = 4 + Math.floor(rnd(i + 21) * 2);
        for (let k = 0; k < count; k++) {
            const across = (k / (count - 1) - 0.5) * h * 0.62 + (rnd(i * 5 + k) - 0.5) * h * 0.12;
            const up = h * (0.42 + rnd(i * 3 + k + 2) * 0.22) + (1 - Math.abs(across) / (h * 0.4)) * h * 0.12;
            lobes.push({ x: x + across, y: base - up, r: h * (0.2 + rnd(i + k * 9) * 0.1) });
        }
        // Trunk, peeking out under the crown.
        c.fillStyle = mix(colour, "#1a140c", 0.3);
        c.fillRect(x - Math.max(0.75, h * 0.022), base - h * 0.24, Math.max(1.5, h * 0.044), h * 0.24);
        // The crown in shadow, then in its own colour, then a brighter top:
        // each the same lobes, smaller and nudged toward the light, so what
        // is left of the shadow is a rim on the far side and underneath.
        // (Kept inside the crown by size alone: no clipping, which is slow.)
        [[0, mix(colour, "#06100a", 0.3 * lightStrength), 1], [0.14, colour, 0.8], [0.3, mix(colour, lightColour, 0.2 * lightStrength), 0.55]].forEach(function (layer) {
            c.fillStyle = layer[1];
            c.beginPath();
            lobes.forEach(function (b, k) {
                if (layer[0] > 0.2 && rnd(i * 11 + k) < 0.3) return;
                const r = b.r * layer[2], bx = b.x + side * b.r * layer[0], by = b.y - b.r * layer[0];
                c.moveTo(bx + r, by); c.arc(bx, by, r, 0, 7);
            });
            c.fill();
        });
    }

    function palm(c, x, base, h, colour, i) {
        const lean = (rnd(i + 3) - 0.5) * h * 0.5;
        c.strokeStyle = colour; c.lineWidth = Math.max(1.5, h * 0.05); c.lineCap = "round";
        c.beginPath(); c.moveTo(x, base); c.quadraticCurveTo(x + lean * 0.2, base - h * 0.6, x + lean, base - h); c.stroke();
        c.lineWidth = Math.max(1.2, h * 0.04);
        const tx = x + lean, ty = base - h;
        for (let k = 0; k < 6; k++) {
            const a = -Math.PI + k * (Math.PI / 5) + (rnd(i + k) - 0.5) * 0.3;
            const len = h * (0.35 + rnd(i * 2 + k) * 0.15);
            c.beginPath(); c.moveTo(tx, ty);
            c.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6 - len * 0.2, tx + Math.cos(a) * len, ty + Math.sin(a) * len * 0.5 + len * 0.25);
            c.stroke();
        }
    }

    // Where the light comes from, for things that show a sunny side and a
    // shady side: the sun follows the clock across the sky (left at dawn,
    // right at dusk, the same as the sky in water-scene.js), the moon sits
    // up on the right at night. x is in page pixels; strength is how much
    // brighter the sunny side is; colour is the light's own colour.
    function light() {
        if (paintTime === "night") return { x: W * 0.76, strength: 0.35, colour: "#c0d0e0" };
        return {
            x: sunAt(W, horizonY, paintClock).x,
            strength: paintTime === "day" ? 1 : 0.8,
            colour: paintTime === "day" ? "#fff0c8" : "#ffb070"
        };
    }
    // How far a colour fades toward the sky by the time of day, on top of
    // its distance haze: a lot at night, a little at dawn and dusk. Without
    // it, light-coloured things (sand, mud brick) glow in the dark.
    function dusky(colour, amount) {
        const dark = paintTime === "night" ? 0.55 : paintTime === "day" ? 0 : 0.15;
        return hazed(colour, Math.min(0.9, (amount || 0) + dark));
    }

    // A date palm drawn properly (a "palms" treeline with "full": true;
    // Angel, 2026-10-30: the Nile's background was too small and simple):
    // a tapered trunk with the rings of old leaf stumps, a full crown of
    // feathery fronds, the back ones darker than the front, and bunches of
    // dates under the crown.
    function fullPalm(c, x, base, h, colour, trunk, dates, i) {
        const lean = (rnd(i + 3) - 0.5) * h * 0.45;
        const cx = x + lean * 0.2, cy = base - h * 0.6, tx = x + lean, ty = base - h;
        const at = function (t) {
            const u = 1 - t;
            return { x: u * u * x + 2 * u * t * cx + t * t * tx, y: u * u * base + 2 * u * t * cy + t * t * ty };
        };
        // The trunk, wide at the foot, narrow at the top.
        const width = function (t) { return Math.max(1.2, h * (0.05 - t * 0.022)); };
        c.fillStyle = trunk;
        c.beginPath();
        for (let k = 0; k <= 10; k++) { const p = at(k / 10); c.lineTo(p.x - width(k / 10) / 2, p.y); }
        for (let k = 10; k >= 0; k--) { const p = at(k / 10); c.lineTo(p.x + width(k / 10) / 2, p.y); }
        c.closePath(); c.fill();
        if (h > 30) {
            c.strokeStyle = mix(trunk, "#000000", 0.35); c.lineWidth = Math.max(0.6, h * 0.008);
            c.beginPath();
            for (let t = 0.06; t < 0.95; t += 0.065) { const p = at(t), w = width(t) / 2; c.moveTo(p.x - w, p.y); c.lineTo(p.x + w, p.y - h * 0.008); }
            c.stroke();
        }
        // The fronds: back ones first, darker, then the front ones.
        const count = 10;
        const front = mix(colour, "#b8d070", paintTime === "night" ? 0.04 : 0.16), back = mix(colour, "#000000", 0.18);
        for (let pass = 0; pass < 2; pass++) {
            for (let k = 0; k < count; k++) {
                if ((k % 2) !== pass) continue;
                const a = -Math.PI * 1.08 + k * (Math.PI * 1.16 / (count - 1)) + (rnd(i * 3 + k) - 0.5) * 0.25;
                const len = h * (0.36 + rnd(i * 2 + k) * 0.16) * (pass ? 1 : 0.9);
                const droop = 0.25 + rnd(i + k * 5) * 0.2;
                const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.5 + len * droop;
                const qx = tx + Math.cos(a) * len * 0.55, qy = ty + Math.sin(a) * len * 0.6 - len * 0.15;
                const spine = [];
                for (let n = 0; n <= 8; n++) {
                    const t = n / 8, u = 1 - t;
                    spine.push({ x: u * u * tx + 2 * u * t * qx + t * t * ex, y: u * u * ty + 2 * u * t * qy + t * t * ey });
                }
                const leafColour = pass ? front : back;
                const half = function (n) { return len * 0.075 * Math.sin(Math.PI * Math.min(0.95, n / 8 + 0.08)); };
                c.fillStyle = leafColour;
                c.beginPath();
                for (let n = 0; n <= 8; n++) {
                    const p = spine[n], q = spine[Math.min(8, n + 1)], r = spine[Math.max(0, n - 1)];
                    const dx = q.x - r.x, dy = q.y - r.y, d = Math.hypot(dx, dy) || 1;
                    c.lineTo(p.x - dy / d * half(n), p.y + dx / d * half(n));
                }
                for (let n = 8; n >= 0; n--) {
                    const p = spine[n], q = spine[Math.min(8, n + 1)], r = spine[Math.max(0, n - 1)];
                    const dx = q.x - r.x, dy = q.y - r.y, d = Math.hypot(dx, dy) || 1;
                    c.lineTo(p.x + dy / d * half(n) * 0.6, p.y - dx / d * half(n) * 0.6);
                }
                c.closePath(); c.fill();
                // Feathery leaflets hanging off the underside of the frond.
                if (h > 24) {
                    c.strokeStyle = leafColour; c.lineWidth = Math.max(0.7, h * 0.01); c.lineCap = "round";
                    c.beginPath();
                    for (let n = 2; n < 8; n++) {
                        const p = spine[n], l = len * 0.12 * (1 - n / 10);
                        c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(a) * l * 0.6, p.y + l);
                    }
                    c.stroke();
                }
            }
            if (pass === 0 && dates) {
                // Bunches of dates, half hidden under the front fronds.
                c.fillStyle = dates;
                c.beginPath();
                c.ellipse(tx - h * 0.04, ty + h * 0.05, h * 0.028, h * 0.05, 0.2, 0, 7);
                c.ellipse(tx + h * 0.045, ty + h * 0.045, h * 0.025, h * 0.045, -0.2, 0, 7);
                c.fill();
            }
        }
        c.fillStyle = mix(colour, "#000000", 0.3);
        c.beginPath(); c.arc(tx, ty, Math.max(1, h * 0.03), 0, 7); c.fill();
    }

    // Where a river bank's "reach" runs: from the screen edge, curving away
    // to the bend at the horizon. Its painter and waterClip (which keeps
    // the ripples off it) both use this.
    function reachShape(o) {
        // The bank curves away just as it does across a phone, inside the
        // phone-shaped frame in the middle. On a wider screen it carries on
        // the way it was going, out past the frame's edge, coming nearer
        // as it goes (out: where it leaves the screen, or meets the bottom
        // first), so it still looks up a river to its bend rather than out
        // over a lake. On a phone out is the bank's own start.
        //
        // Where the bank comes in at the side is spread a little wider than
        // the frame on a wide screen (riverWidth), with the bend left where
        // it is, so the river opens out toward you as it does on a phone
        // rather than shrinking to a narrow canal between wide fields
        // (Angel, 2026-10-30: it looked zoomed in on a phone and wrong when
        // the window was stretched).
        const right = o.side === "right";
        const endX = frameX(o.end), edgeY = waterY(o.reach);
        const edgeX = (W - riverWidth()) / 2 + (right ? riverWidth() : 0), outerX = right ? W : 0;
        const cx = edgeX + (endX - edgeX) * 0.3, cy = horizonY + (edgeY - horizonY) * (o.bulge || 0.3);
        let out = { x: edgeX, y: edgeY };
        if (outerX !== edgeX && edgeX !== cx) {
            const slope = (edgeY - cy) / (edgeX - cx);
            out = { x: outerX, y: edgeY + (outerX - edgeX) * slope };
            if (out.y > B) out = { x: edgeX + (B - edgeY) / slope, y: B };
        }
        return {
            right: right, endX: endX, edgeX: edgeX, outerX: outerX, out: out, edgeY: edgeY, cx: cx, cy: cy, treeTop: H * 0.14,
            at: function (t) {
                const u = 1 - t;
                return { x: u * u * edgeX + 2 * u * t * cx + t * t * endX, y: u * u * edgeY + 2 * u * t * cy + t * t * horizonY };
            }
        };
    }
    // How wide the river's banks are laid out: the frame on a phone, and
    // wider on a wide screen, up to RIVER_WIDTH_FOR_HEIGHT times its height.
    const RIVER_WIDTH_FOR_HEIGHT = 1.7;
    function riverWidth() {
        return Math.min(W, Math.max(fw(), H * RIVER_WIDTH_FOR_HEIGHT));
    }
    function reachTreeHeight(shape, t, i) {
        return shape.treeTop * (1 - t * 0.8) * (0.75 + rnd(i + (shape.right ? 300 : 0)) * 0.5);
    }

    // The land of every "reach" in a scene, as one shape: the bank itself
    // and the trees leaning out over the water from it. The ripples and
    // the current are painted every frame on top of the background, so
    // without this they ran straight across the banks and their trees and
    // the river looked painted over the land (Angel, 2026-10-14).
    function reachLand(scene) {
        const land = new Path2D();
        let any = false;
        listOf(scene.far).forEach(function (block) {
            if (!Array.isArray(block) || block[0] !== "reach") return;
            any = true;
            const shape = reachShape(block[1] || {});
            const out = shape.right ? -1 : 1;
            land.moveTo(shape.outerX, B);
            land.lineTo(shape.out.x, shape.out.y + 6);
            land.lineTo(shape.edgeX, shape.edgeY + 6);
            // The bank's edge, pushed out over the water as far as the
            // tallest trees standing on it can lean.
            const STEPS = 40;
            for (let k = 0; k <= STEPS; k++) {
                const t = k / STEPS, p = shape.at(t);
                const lean = shape.treeTop * (1 - t * 0.8) * 1.25 * 0.45;
                land.lineTo(p.x + out * lean, Math.min(p.y + 3, shape.edgeY + 6));
            }
            land.lineTo(shape.endX + out * 4, horizonY - 2);
            land.lineTo(shape.outerX, horizonY - 2);
            land.closePath();
        });
        return any ? land : null;
    }

    // Where the open water is across the picture at one height, between
    // the reach banks (the same edges as reachLand, trees leaning out and
    // all), so the things floating down the river and the animals in it
    // stay on the water (Angel, 2026-10-30: the logs and the gator came in
    // over the land and crossed back onto it). Each bank's edge is a list
    // of points from the bend down toward you, worked out once per size.
    let riverEdgesKey = "";
    let riverEdgesList = [];
    function riverEdges() {
        const key = [W, H, B, horizonY].join(",");
        if (key === riverEdgesKey && riverEdgesList.venue === venue) return riverEdgesList;
        riverEdgesKey = key;
        riverEdgesList = [];
        riverEdgesList.venue = venue;
        listOf(venue && venue.far).forEach(function (block) {
            if (!Array.isArray(block) || block[0] !== "reach") return;
            const shape = reachShape(block[1] || {});
            const out = shape.right ? -1 : 1;
            const points = [{ x: shape.endX + out * 4, y: horizonY - 2 }];
            const STEPS = 40;
            for (let k = STEPS; k >= 0; k--) {
                const t = k / STEPS, p = shape.at(t);
                const lean = shape.treeTop * (1 - t * 0.8) * 1.25 * 0.45;
                points.push({ x: p.x + out * lean, y: Math.min(p.y + 3, shape.edgeY + 6) });
            }
            points.push({ x: shape.edgeX, y: shape.edgeY + 6 });
            if (shape.out.x !== shape.edgeX) points.push({ x: shape.out.x, y: shape.out.y + 6 });
            riverEdgesList.push({ right: shape.right, outerX: shape.outerX, points: points });
        });
        return riverEdgesList;
    }
    function edgeXAt(edge, y) {
        const p = edge.points;
        if (y <= p[0].y) return p[0].x;
        for (let k = 1; k < p.length; k++) {
            if (y <= p[k].y) {
                const f = (y - p[k - 1].y) / Math.max(0.001, p[k].y - p[k - 1].y);
                return lerp(p[k - 1].x, p[k].x, f);
            }
        }
        // Nearer than the bank comes: the land runs on along the edge of
        // the picture.
        return edge.outerX;
    }
    // { left, right } in page pixels, or null when this place has no banks.
    function riverSpan(y) {
        const edges = riverEdges();
        if (edges.length === 0) return null;
        let left = 0, right = W;
        edges.forEach(function (edge) {
            const x = edgeXAt(edge, y);
            if (edge.right) right = Math.min(right, x); else left = Math.max(left, x);
        });
        return { left: left, right: Math.max(left, right) };
    }
    // A river that flows toward you (a scene with "away"): things on it
    // follow the current down from the bend, so they come from the bend,
    // never from the land at the sides.
    function flowsTowardYou() {
        return !!(venue && venue.water && venue.water.flow && venue.water.away) && riverEdges().length > 0;
    }
    // How fast the current comes toward you: the same pace as the streaks
    // on the water (paintWaterLines in water-scene.js).
    function currentPace() {
        return 0.06 * (venue.water.flow === true ? 1 : venue.water.flow);
    }
    // Straight paths down the current. Something floating toward you on
    // a river comes straight at you out of the bend, so its path is a
    // straight line spreading from the bend (the vanishing point), the way
    // rails spread from where they meet in the distance. lane 0 to 1 picks
    // the line: 0 is the furthest left that stays on the water all the
    // way down, 1 the furthest right.
    //
    // (Angel, 2026-10-31: the logs and the streaks of the current jumped
    // sideways all of a sudden as they came closer. They used to keep the
    // same share of the way across between the banks, and where a bank
    // ends the open water suddenly gets wider, so everything on it was
    // thrown sideways in one frame. These lines never jump.)
    let laneKey = "";
    let laneRange = null;
    function riverLanes() {
        const key = [W, H, B, horizonY].join(",");
        if (key === laneKey && laneRange && laneRange.venue === venue) return laneRange;
        laneKey = key;
        const away = (venue && venue.water && venue.water.away) || {};
        const vanishX = frameX(typeof away.vanish === "number" ? away.vanish : 0.5);
        const depth = Math.max(1, H - horizonY);
        // How far out each line leans for each pixel it comes down. The
        // banks only allow so much lean at every height; the tightest
        // height sets the limit for the whole way down.
        let low = -Infinity, high = Infinity;
        for (let k = 0; k <= 40; k++) {
            const y = horizonY + depth * (0.1 + 0.9 * k / 40), span = riverSpan(y), down = y - horizonY;
            if (!span) continue;
            low = Math.max(low, (span.left - vanishX) / down);
            high = Math.min(high, (span.right - vanishX) / down);
        }
        if (!isFinite(low) || !isFinite(high) || high <= low) { low = -0.5; high = 0.5; }
        // A little way in from the banks.
        const inset = (high - low) * 0.06;
        laneRange = { venue: venue, vanishX: vanishX, low: low + inset, high: high - inset };
        return laneRange;
    }
    function laneX(lane, y) {
        const lanes = riverLanes();
        return lanes.vanishX + lerp(lanes.low, lanes.high, lane) * Math.max(0, y - horizonY);
    }
    // A spot on one of those paths: near 0 at the bend, 1 at the bottom
    // of the stage. size is how much bigger than at the old fixed distance
    // a thing there is drawn.
    function downTheRiver(lane, near) {
        const y = horizonY + (H - horizonY) * near * near;
        const spread = (y - horizonY) / Math.max(1, H - horizonY);
        return { x: laneX(lane, y), y: y, size: Math.min(1.7, 0.35 + spread * 3) };
    }

    // A spot on the water: lane runs 0 (left bank) to 1 (right bank), near
    // 0 (at the bend) to 1 (the bottom of the stage). size is how much
    // bigger than at the old fixed distance a thing there is drawn.
    function onTheRiver(lane, near) {
        const y = horizonY + (H - horizonY) * near * near;
        const span = riverSpan(y);
        const spread = (y - horizonY) / Math.max(1, H - horizonY);
        return { x: lerp(span.left, span.right, lane), y: y, size: Math.min(1.7, 0.35 + spread * 3) };
    }

    // The pale mud edge of one reach bank (see FAR.reach): bits of mud
    // and roots along the water's edge, bigger as they come closer, each
    // one placed a little under its own width past the last so they
    // always join up, and tilted with the bank.
    function mudEdge(c, shape) {
        const points = [];
        for (let k = 0; k <= 80; k++) {
            const p = shape.at(1 - k / 80);
            points.push({ x: p.x, y: p.y + 1 });
        }
        if (shape.out.x !== shape.edgeX) points.push({ x: shape.out.x, y: shape.out.y + 1 });
        const depth = Math.max(1, shape.edgeY - horizonY);
        c.fillStyle = "rgba(150,140,100,0.55)";
        let i = 0, k = 1, from = points[0], gap = 0;
        while (k < points.length) {
            const to = points[k], seg = Math.hypot(to.x - from.x, to.y - from.y);
            const near = Math.min(1.6, Math.max(0, (from.y - horizonY) / depth));
            const size = (near * 5 + 1) * K;
            const step = Math.max(1, size * 0.85);
            if (gap + seg < step) {
                gap += seg; from = to; k++;
                continue;
            }
            const f = (step - gap) / Math.max(0.001, seg);
            const x = lerp(from.x, to.x, f), y = lerp(from.y, to.y, f);
            // The bank's slope, folded to lie between flat and upright, and
            // eased toward flat so the bits still read as lumps of mud.
            let tilt = Math.atan2(to.y - from.y, to.x - from.x);
            if (tilt > Math.PI / 2) tilt -= Math.PI; else if (tilt < -Math.PI / 2) tilt += Math.PI;
            c.beginPath(); c.ellipse(x, y, size * (1 + rnd(i + 7)), size * 0.5, tilt * 0.2, 0, 7); c.fill();
            i++;
            from = { x: x, y: y }; gap = 0;
        }
    }

    // A broad glossy leaf from its stalk at (x, y), len long, pointing
    // along angle a, with a pale midrib.
    function leaf(c, x, y, len, a, colour) {
        c.save(); c.translate(x, y); c.rotate(a);
        c.fillStyle = colour; c.beginPath();
        c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -len * 0.32, len, 0); c.quadraticCurveTo(len * 0.45, len * 0.32, 0, 0); c.fill();
        c.strokeStyle = "rgba(160,190,120,0.35)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(len * 0.08, 0); c.lineTo(len * 0.9, 0); c.stroke();
        c.restore();
    }

    // A close-up colour darkened for the time of day (the near things are
    // painted in full colour, so they need it to sit in a night picture).
    function dimmed(colour) {
        const t = { night: 0.55, dusk: 0.3, dawn: 0.25 }[lookTime] || 0;
        return t ? mix(colour, "#060c0c", t) : colour;
    }

    // One giant water lily pad p ({ x, y, r }) lifted dy: seen from low
    // down, the near side of its upturned rim shows its red outside.
    function victoriaPad(c, p, dy) {
        const x = p.x, y = p.y + dy, r = p.r, ry = r * 0.3, lip = Math.max(1.5, r * 0.07);
        c.fillStyle = "rgba(14,10,4,0.35)"; c.beginPath(); c.ellipse(x + r * 0.04, p.y + lip + 1, r * 1.04, ry * 1.05, 0, 0, 7); c.fill();
        c.fillStyle = dimmed("#6a2a24"); c.beginPath(); c.ellipse(x, y + lip, r, ry, 0, 0, 7); c.fill();
        c.fillStyle = dimmed("#2c6228"); c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, 7); c.fill();
        c.fillStyle = dimmed("#3a7432"); c.beginPath(); c.ellipse(x, y + ry * 0.12, r * 0.88, ry * 0.8, 0, 0, 7); c.fill();
        // Veins running out from the middle.
        c.strokeStyle = "rgba(20,50,18,0.45)"; c.lineWidth = 0.8; c.beginPath();
        for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.moveTo(x, y + ry * 0.12); c.lineTo(x + Math.cos(a) * r * 0.86, y + ry * 0.12 + Math.sin(a) * ry * 0.78); }
        c.stroke();
        // The rim: lit along the back, a red line along the front.
        c.lineWidth = Math.max(1.2, lip * 0.6);
        c.strokeStyle = dimmed("#6a9a4a"); c.beginPath(); c.ellipse(x, y, r, ry, 0, Math.PI, Math.PI * 2); c.stroke();
        c.strokeStyle = dimmed("#8a3a30"); c.beginPath(); c.ellipse(x, y + lip * 0.5, r, ry, 0, Math.PI * 0.05, Math.PI * 0.95); c.stroke();
    }

    // The giant water lily's flower: a cup of white petals, pink at the
    // heart, about size across.
    function lilyFlower(c, x, y, size) {
        c.fillStyle = dimmed("#e8c8d0");
        for (let k = 0; k < 7; k++) { const a = Math.PI * (1.1 + k * 0.13); c.beginPath(); c.ellipse(x + Math.cos(a) * size * 0.45, y + Math.sin(a) * size * 0.35, size * 0.42, size * 0.16, a, 0, 7); c.fill(); }
        c.fillStyle = dimmed("#f6f0ec");
        for (let k = 0; k < 6; k++) { const a = Math.PI * (1.15 + k * 0.14); c.beginPath(); c.ellipse(x + Math.cos(a) * size * 0.3, y + Math.sin(a) * size * 0.4, size * 0.36, size * 0.13, a + 0.2, 0, 7); c.fill(); }
        c.fillStyle = dimmed("#d87a9a"); c.beginPath(); c.ellipse(x, y - size * 0.12, size * 0.22, size * 0.14, 0, 0, 7); c.fill();
    }

    // How a colour looks at this time of day: as it is in the day, darker
    // toward night.
    function afterDark(colour) {
        return mix(colour, "#06121a", { night: 0.7, dusk: 0.4, dawn: 0.3 }[lookTime] || 0);
    }

    // Where the far jetty runs ({ at, length }). at(t) is a point on its
    // waterline, t = 0 off the right edge to 1 at its tip, with s its share
    // of the way down the water (how near it is) and crest how high the
    // rocks stand there. The tip sits in the phone-shaped frame, so a wide
    // screen sees the same jetty, just running further in from the side.
    function jettyLine(o) {
        const nx = W * (o.from || 1.05), ny = waterY(o.near || 0.46);
        const tx = frameX(o.to || 0.32), ty = waterY(o.tip || 0.03);
        return {
            length: Math.hypot(nx - tx, ny - ty),
            at: function (t) {
                const x = nx + (tx - nx) * t, y = ny + (ty - ny) * t, share = (y - horizonY) / (H - horizonY);
                return { x: x, y: y, s: share, crest: H * 0.26 * share };
            }
        };
    }
    // The jetty's rocks, as land the ripples stay off, or null.
    function jettyLand(scene) {
        const block = listOf(scene.far).find(function (b) { return Array.isArray(b) && b[0] === "jetty"; });
        if (!block) return null;
        const line = jettyLine(block[1] || {}), land = new Path2D();
        for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); land.lineTo(p.x, p.y - p.crest * 0.7); }
        for (let k = 40; k >= 0; k--) { const p = line.at(k / 40); land.lineTo(p.x, p.y + 1.5); }
        land.closePath();
        return land;
    }

    // One granite block, about s across, sitting on (x, y): a rough
    // six-sided lump with a sunlit top and a shaded right side. Tiny far
    // ones are just a lump.
    function boulder(c, x, y, s, i, mid, lit, dark) {
        const j = function (k) { return (rnd(i * 13 + k) - 0.5) * 0.24; };
        const P = [[-1 + j(1), 0.3], [-0.85 + j(2), -0.42 + j(3)], [-0.3 + j(4), -0.72 + j(5)], [0.5 + j(6), -0.66 + j(7)], [1 + j(8), -0.18 + j(9)], [0.9 + j(10), 0.3]];
        const poly = function (pts) { c.beginPath(); pts.forEach(function (q) { c.lineTo(x + q[0] * s, y + q[1] * s); }); c.closePath(); c.fill(); };
        c.fillStyle = mid; poly(P);
        if (s < 3) return;
        const ridge = [0.55 + j(11), -0.22 + j(12)], back = [-0.62 + j(13), -0.16 + j(14)];
        c.fillStyle = lit; poly([P[1], P[2], P[3], ridge, back]);
        c.fillStyle = dark; poly([P[3], P[4], P[5], [0.4, 0.3], ridge]);
    }

    const FAR = {
        treeline(c, o) {
            const h = H * o.height, base = horizonY - H * (o.lift || 0);
            const from = (o.from || 0) * W, to = (o.to === undefined ? 1 : o.to) * W;
            const colour = hazed(o.style === "dunes" ? afterDark(o.colour) : o.colour, o.haze === undefined ? 0.08 : o.haze);
            // A solid band under the trees so there are never gaps of sky.
            if (o.style !== "palms" && o.style !== "dunes") {
                c.fillStyle = colour;
                // (Taller for lit trees, so it hides the foot of their trunks.)
                const band = shadeTrees ? 0.26 : 0.12;
                c.fillRect(from, base - h * band, to - from, h * band + 1);
            }
            const step = o.style === "liveoak" ? h * 0.9 : o.style === "juniper" ? h * 0.5 : o.style === "palms" ? h * (0.55 + (o.gap || 0)) : o.style === "cypress" ? h * 0.22 : o.style === "dunes" ? h * 2.5 : h * 0.5;
            let i = 0;
            for (let x = from - step * 0.5; x < to + step; x += step * (0.7 + rnd(i) * 0.6), i++) {
                const th = h * (0.7 + rnd(i + 99) * 0.45);
                if (o.style === "palms" && o.full) {
                    fullPalm(c, x, base, th, dusky(o.colour, 0.08), dusky(o.trunk || "#6a5434", 0.12), o.dates ? dusky(o.dates, 0.1) : null, i);
                    continue;
                }
                tree(c, o.style, x, base, th, colour, i, o.emergent);
                if (o.moss && o.style === "cypress") {
                    c.strokeStyle = "rgba(150,165,140,0.35)"; c.lineWidth = 1;
                    c.beginPath();
                    for (let k = 0; k < 4; k++) {
                        const mx = x + (rnd(i * 5 + k) - 0.5) * th * 0.5, my = base - th * (0.6 + rnd(i + k * 3) * 0.3);
                        c.moveTo(mx, my); c.lineTo(mx + 1, my + th * (0.12 + rnd(k + i) * 0.15));
                    }
                    c.stroke();
                }
            }
            if (o.reflect) {
                // The trees mirrored in still water at their feet, fading.
                const g = c.createLinearGradient(0, base, 0, base + H * o.reflect);
                g.addColorStop(0, colour + "b0"); g.addColorStop(1, colour + "00");
                c.fillStyle = g; c.fillRect(from, base, to - from, H * o.reflect);
            }
            if (o.style === "dunes") {
                // The beach in front of the dunes, and its wet edge.
                c.fillStyle = mix(colour, "#f4ecd8", 0.18); c.fillRect(from, base - h * 0.14, to - from, h * 0.14);
                c.fillStyle = mix(colour, "#2a3a3a", 0.35); c.fillRect(from, base - 1, to - from, 1.5);
            }
            if (o.style === "cypress") {
                // Reflections of the near bank darken the water under it.
                const g = c.createLinearGradient(0, base, 0, base + h * 0.5);
                g.addColorStop(0, "rgba(10,20,12,0.55)"); g.addColorStop(1, "rgba(10,20,12,0)");
                c.fillStyle = g; c.fillRect(from, base, to - from, h * 0.5);
            }
        },
        bank(c, o) {
            const from = (o.from || 0) * W, to = (o.to === undefined ? 1 : o.to) * W;
            c.fillStyle = o.colour;
            const top = horizonY - H * (o.lift || 0) - 1;
            c.beginPath(); c.moveTo(from, top);
            for (let x = from; x <= to; x += 8) c.lineTo(x, top + H * o.depth * (0.6 + 0.4 * Math.sin(x * 0.05)));
            c.lineTo(to, top); c.closePath(); c.fill();
        },
        hills(c, o) {
            const from = (o.from || 0) * W, to = (o.to === undefined ? 1 : o.to) * W;
            c.fillStyle = hazed(o.colour, 0.25); c.beginPath(); c.moveTo(from, horizonY);
            for (let x = from; x <= to + 5; x += 5) c.lineTo(x, horizonY - H * o.height * (0.6 + 0.4 * Math.sin(x * o.freq + 1)) - Math.sin(x * o.freq * 3.7) * H * o.height * 0.15);
            c.lineTo(to, horizonY); c.closePath(); c.fill();
        },
        mountains(c, o) {
            c.fillStyle = hazed(o.colour, o.haze || 0); c.beginPath(); c.moveTo(0, horizonY);
            const s = o.seed || 1;
            for (let x = 0; x <= W + 10; x += 10) {
                const n = Math.sin(x * 0.007 + s) * 0.5 + Math.sin(x * 0.019 + s * 2) * 0.3 + (rnd(Math.floor(x / 10) + s * 100) - 0.5) * 0.12;
                c.lineTo(x, horizonY - H * o.height * (0.55 + n * 0.6));
            }
            c.lineTo(W, horizonY); c.closePath(); c.fill();
        },
        reach(c, o) {
            // One bank of the river, from the screen edge curving away to
            // where the river bends out of sight at the horizon. Both banks
            // together show the water going somewhere, which is what makes
            // it read as a RIVER rather than a lake.
            const shape = reachShape(o), right = shape.right, at = shape.at;
            const edgeX = shape.edgeX, edgeY = shape.edgeY, endX = shape.endX, cx = shape.cx, cy = shape.cy;
            c.fillStyle = o.ground;
            c.beginPath(); c.moveTo(edgeX, edgeY + 6); c.quadraticCurveTo(cx, cy, endX, horizonY);
            c.lineTo(edgeX, horizonY); c.closePath(); c.fill();
            // An uneven pale edge of mud and roots where bank meets water,
            // from the bend all the way down (out past the frame too on a
            // wide screen). The bits are spaced by their own size and tilt
            // with the bank, so they always overlap into one ragged edge:
            // spaced evenly they drifted apart into a stack of flat plates
            // wherever the bank ran steeply down (Angel, 2026-10-30, wide
            // windows).
            const out = shape.out;
            if (out.x !== edgeX) {
                // The run on out past the frame (see reachShape).
                c.beginPath(); c.moveTo(edgeX, horizonY); c.lineTo(edgeX, edgeY + 6); c.lineTo(out.x, out.y + 6);
                c.lineTo(shape.outerX, out.y + 6); c.lineTo(shape.outerX, horizonY); c.closePath(); c.fill();
            }
            mudEdge(c, shape);
            if (out.x !== edgeX) {
                // Out past the frame, a row of the nearest, biggest trees
                // along the bank, and more dotted over the land behind.
                const along = Math.hypot(out.x - edgeX, out.y - edgeY);
                // Clumps of trees dotted over the land behind it, smaller
                // further off, painted far ones first.
                const from = Math.min(shape.outerX, edgeX), to = Math.max(shape.outerX, edgeX);
                const clumps = Math.round((to - from) / (shape.treeTop * 0.9));
                const spots = [];
                for (let i = 0; i < clumps; i++) {
                    const x = from + (to - from) * rnd(i + 900 + (right ? 300 : 0));
                    const f = Math.min(1, Math.abs(x - edgeX) / Math.max(1, Math.abs(out.x - edgeX)));
                    const share = 0.15 + rnd(i + 950) * 0.6;
                    spots.push({ x: x, y: horizonY + (lerp(edgeY, out.y, f) - horizonY) * share, share: share, i: i });
                }
                spots.sort(function (a, b) { return a.share - b.share; });
                spots.forEach(function (p) {
                    tree(c, o.style, p.x, p.y, shape.treeTop * (0.25 + p.share * 0.7), hazed(o.colour, (1 - p.share) * 0.3), p.i + 1000);
                });
                const step = shape.treeTop * 0.55;
                for (let d = along, i = 0; d > -step * 0.5; d -= step * (0.7 + rnd(i + 400) * 0.6), i++) {
                    const f = d / along;
                    tree(c, o.style, lerp(edgeX, out.x, f), lerp(edgeY, out.y, f) - 1, reachTreeHeight(shape, 0, i + 600), o.colour, i + 700 + (right ? 300 : 0));
                }
            }
            for (let i = 0; i < 22; i++) {
                const share = i / 21;
                const t = share * share * 0.25 + share * 0.75;
                const p = at(t);
                const h = reachTreeHeight(shape, t, i);
                const x = p.x + (right ? 1 : -1) * h * 0.25;
                const style = o.cypress && rnd(i + 11) > 0.6 ? "cypress" : o.style;
                tree(c, style, x, p.y - 1, h, hazed(o.colour, t * 0.35), i + 50 + (right ? 300 : 0));
            }
        },
        riverlight(c, o) {
            // Light on a river's water (Angel, 2026-10-30: River Bend should
            // look more polished). Goes before the banks ("reach"), which
            // are painted over its edges:
            //   - far off, the water mirrors the sky, so it is paler there;
            //   - under the sun (or moon) a soft path of its light;
            //   - along each bank, the dark reflection of its trees.
            const strength = lightStrength;
            const sky = c.createLinearGradient(0, horizonY, 0, waterY(0.55));
            sky.addColorStop(0, skyAtHorizon + "88");
            sky.addColorStop(1, skyAtHorizon + "00");
            c.fillStyle = sky;
            c.fillRect(0, horizonY, W, waterY(0.55) - horizonY);
            // The path of light: a tall, thin glow from the horizon down.
            const rgb = parseInt(lightColour.slice(1), 16);
            const tint = "rgba(" + ((rgb >> 16) & 255) + "," + ((rgb >> 8) & 255) + "," + (rgb & 255) + ",";
            const tall = B - horizonY, across = fw() * 0.22;
            c.save();
            c.translate(lightX, horizonY);
            c.scale(across / tall, 1);
            const glow = c.createRadialGradient(0, 0, 0, 0, 0, tall);
            glow.addColorStop(0, tint + (0.36 * strength).toFixed(3) + ")");
            glow.addColorStop(0.35, tint + (0.12 * strength).toFixed(3) + ")");
            glow.addColorStop(1, tint + "0)");
            c.fillStyle = glow;
            c.fillRect(-tall, 0, tall * 2, tall);
            c.restore();
            // Each bank's trees reflected on the water beside it: a dark
            // band, wider where the trees are big and close, in a few
            // layers so it fades out toward the middle of the river.
            const shadow = o.shadow || "#0a160e";
            listOf(venue && venue.far).forEach(function (block) {
                if (!Array.isArray(block) || block[0] !== "reach") return;
                const shape = reachShape(block[1] || {});
                const towardWater = shape.right ? -1 : 1;
                // Below where the bank comes in from the edge of the
                // picture, its trees are out of sight but still reflected:
                // the band runs on along the bank's way out and down to
                // the bottom.
                const tail = [];
                if (shape.out && (shape.out.x !== shape.edgeX || shape.out.y !== shape.edgeY)) tail.push(shape.out);
                const last = tail.length ? tail[tail.length - 1] : { x: shape.edgeX, y: shape.edgeY };
                if (last.y < B) tail.push({ x: last.x, y: B });
                const PASSES = 9;
                for (let pass = 0; pass < PASSES; pass++) {
                    const size = Math.pow(1 - pass / PASSES, 0.8);
                    c.fillStyle = shadow + "12";
                    c.beginPath();
                    const STEPS = 24;
                    for (let k = tail.length - 1; k >= 0; k--) c.lineTo(tail[k].x, tail[k].y);
                    for (let k = 0; k <= STEPS; k++) {
                        const p = shape.at(k / STEPS);
                        c.lineTo(p.x, p.y + (k === 0 ? 6 : 0));
                    }
                    for (let k = STEPS; k >= 0; k--) {
                        const t = k / STEPS, p = shape.at(t);
                        const reach = shape.treeTop * (1 - t * 0.85) * 0.95 * size;
                        c.lineTo(p.x + towardWater * reach, p.y + reach * 0.3 * (1 - t));
                    }
                    const nearReach = shape.treeTop * 0.95 * size;
                    tail.forEach(function (q) { c.lineTo(q.x + towardWater * nearReach, q.y + nearReach * 0.3); });
                    c.closePath(); c.fill();
                }
            });
            // A few faint streaks across the reflections, like the current
            // stirring them, drawn sharp on top.
            listOf(venue && venue.far).forEach(function (block) {
                if (!Array.isArray(block) || block[0] !== "reach") return;
                const shape = reachShape(block[1] || {});
                const towardWater = shape.right ? -1 : 1;
                c.strokeStyle = shadow + "26";
                c.lineWidth = Math.max(1, 1.5 * K);
                c.beginPath();
                for (let k = 0; k < 9; k++) {
                    const t = 0.05 + rnd(k + (shape.right ? 70 : 20)) * 0.7, p = shape.at(t);
                    const reach = shape.treeTop * (1 - t * 0.85) * (0.7 + rnd(k + 5) * 0.4);
                    const y = p.y + 3 + rnd(k + 33) * reach * 0.3 * (1 - t);
                    c.moveTo(p.x + towardWater * reach * 0.5, y);
                    c.lineTo(p.x + towardWater * reach * (1 + rnd(k + 8) * 0.3), y);
                }
                c.stroke();
            });
        },
        bluff(c, o) {
            // Pale limestone ledges along the far bank, in steps, like the
            // banks of Hill Country rivers. Seeing the rock layers this
            // clearly is what tells you the other side is close.
            const top = horizonY - H * o.height;
            c.fillStyle = o.colour; c.beginPath(); c.moveTo(0, horizonY);
            for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, top + Math.sin(x * 0.02) * H * 0.008 + rnd(Math.floor(x / 8)) * H * 0.006);
            c.lineTo(W, horizonY); c.closePath(); c.fill();
            c.strokeStyle = "rgba(90,80,60,0.45)"; c.lineWidth = 1.2; c.beginPath();
            for (let layer = 1; layer < 4; layer++) {
                const y = top + (horizonY - top) * layer / 4 + 1;
                for (let x = 0; x < W; x += 30) { const len = 10 + rnd(x + layer * 50) * 24; c.moveTo(x, y + rnd(x + layer) * 2); c.lineTo(x + len, y + rnd(x + layer + 9) * 2); }
            }
            c.stroke();
            // Shadowed undercut right at the waterline.
            c.fillStyle = "rgba(60,54,40,0.55)"; c.fillRect(0, horizonY - 3, W, 3);
            // Its pale reflection.
            const g = c.createLinearGradient(0, horizonY, 0, horizonY + H * o.height * 0.9);
            g.addColorStop(0, "rgba(210,198,162,0.35)"); g.addColorStop(1, "rgba(210,198,162,0)");
            c.fillStyle = g; c.fillRect(0, horizonY, W, H * o.height * 0.9);
        },
        sandbar(c, o) {
            const x = W * o.x, y = waterY(0.035), w = fw() * o.w;
            c.fillStyle = hazed(o.colour, 0.1); c.beginPath(); c.ellipse(x, y, w / 2, H * 0.008, 0, Math.PI, 0); c.fill();
            c.fillStyle = "rgba(20,30,20,0.5)";
            c.fillRect(x - w * 0.2, y - H * 0.006, w * 0.25, 1.5 * K);
        },
        knees(c, o) {
            c.fillStyle = o.colour;
            for (let i = 0; i < 18; i++) {
                const x = W * (o.from + (o.to - o.from) * rnd(i + 7));
                const y = waterY(0.015 + rnd(i + 20) * o.band);
                const h = (4 + rnd(i + 30) * 7 * (1 + (y - horizonY) / (H - horizonY))) * K;
                c.beginPath(); c.moveTo(x - h * 0.35, y); c.quadraticCurveTo(x, y - h * 1.3, x + h * 0.35, y); c.fill();
            }
        },
        log(c, o) {
            // A fallen log in the water near the far bank. The turtles on it
            // are painted every frame (paintTurtles) so they can slide off.
            const x = W * o.x, y = waterY(0.08), len = fw() * 0.36;
            c.save(); c.translate(x, y); c.rotate(-0.05);
            c.fillStyle = "#5a4630"; c.beginPath(); c.ellipse(0, 0, len / 2, 5 * K, 0, 0, 7); c.fill();
            c.fillStyle = "#7a6446"; c.beginPath(); c.ellipse(len / 2 - 2 * K, -0.5 * K, 3 * K, 4.5 * K, 0, 0, 7); c.fill();
            c.strokeStyle = "#5a4630"; c.lineWidth = 2.5 * K; c.beginPath(); c.moveTo(-len * 0.25, -3 * K); c.lineTo(-len * 0.32, -14 * K); c.stroke();
            c.restore();
        },
        pyramids(c, o) {
            // The three great pyramids of Giza across the river, the big
            // one nearest (Angel, 2026-10-30: the Nile's background details
            // were too small). Sized by the phone-shaped frame and placed in
            // it, so they look the same on a phone and a wide screen. Each
            // shows a sunny face and a shady face by where the sun is, rows
            // of stone, and the middle one keeps a cap of its old white
            // casing. Faint reflections of them lie on the water.
            const s = fw() * o.size, y = horizonY - H * (o.lift === undefined ? 0.006 : o.lift);
            const x0 = frameX(o.x), sun = light();
            const three = [
                // [across (in sizes), half-width, height, extra haze, cap]
                [2.5, 0.42, 0.42, 0.22, false],
                [1.45, 0.86, 0.9, 0.12, true],
                [0, 1, 0.98, 0, false]
            ];
            // Little queens' pyramids by the smallest one.
            [[3.05, 0.14], [3.3, 0.12], [3.52, 0.1]].forEach(function (q) {
                const px = x0 + q[0] * s, hw = q[1] * s;
                c.fillStyle = dusky(o.colour, 0.38);
                c.beginPath(); c.moveTo(px - hw, y); c.lineTo(px, y - hw); c.lineTo(px + hw, y); c.fill();
            });
            const shapes = [];
            three.forEach(function (p) {
                const px = x0 + p[0] * s, hw = p[1] * s, hh = p[2] * s, haze = p[3] + 0.18;
                const ridge = px + hw * 0.28, foot = y + hw * 0.05;
                const sunny = sun.x < ridge ? "left" : "right";
                const lit = dusky(mix(o.colour, sun.colour, 0.32 * sun.strength), haze);
                const shade = dusky(mix(o.colour, "#4a3018", 0.42), haze);
                const faces = [
                    { side: "left", pts: [[px - hw, y], [px, y - hh], [ridge, foot]] },
                    { side: "right", pts: [[ridge, foot], [px, y - hh], [px + hw, y]] }
                ];
                faces.forEach(function (f) {
                    c.fillStyle = f.side === sunny ? lit : shade;
                    c.beginPath(); f.pts.forEach(function (q) { c.lineTo(q[0], q[1]); }); c.closePath(); c.fill();
                });
                // Rows of stone: faint lines across each face.
                c.strokeStyle = "rgba(60,40,20," + (0.18 - p[3] * 0.4).toFixed(2) + ")";
                c.lineWidth = Math.max(0.5, s * 0.008);
                c.beginPath();
                for (let r = 1; r < 9; r++) {
                    const t = r / 9, ly = y - hh * t, ry = foot - (foot - (y - hh)) * t;
                    const lx = px - hw * (1 - t), rx = ridge + (px - ridge) * t, ex = px + hw * (1 - t);
                    c.moveTo(lx, ly); c.lineTo(rx, ry); c.lineTo(ex, ly);
                }
                c.stroke();
                if (p[4]) {
                    // The white casing left on top of Khafre's pyramid.
                    const t = 0.82;
                    c.fillStyle = dusky(mix(o.colour, "#f6eedc", 0.55), haze);
                    c.beginPath();
                    c.moveTo(px - hw * (1 - t), y - hh * t); c.lineTo(px, y - hh);
                    c.lineTo(px + hw * (1 - t), y - hh * t); c.lineTo(ridge + (px - ridge) * t, foot - (foot - (y - hh)) * t);
                    c.closePath(); c.fill();
                }
                // A drift of sand along the foot.
                c.fillStyle = dusky(mix(o.colour, "#e8d0a0", 0.25), haze + 0.05);
                c.beginPath(); c.ellipse(px, y + 1, hw * 1.15, hw * 0.06, 0, Math.PI, 0); c.fill();
                shapes.push({ px: px, hw: hw, hh: hh });
            });
            // Their reflections, very faint, upside down on the water.
            c.fillStyle = dusky(mix(o.colour, "#000000", 0.1), 0.2);
            c.globalAlpha = 0.08;
            c.beginPath();
            shapes.forEach(function (p) {
                c.moveTo(p.px - p.hw, horizonY + 1); c.lineTo(p.px, horizonY + 1 + p.hh * 0.5); c.lineTo(p.px + p.hw, horizonY + 1);
            });
            c.fill();
            c.globalAlpha = 1;
        },
        desert(c, o) {
            // Sand dunes rolling away behind the far bank, in two rows: the
            // back row paler and hazier, the front one with a sunlit crest
            // and its foot in shade. (The Nile.)
            const from = (o.from || 0) * W, to = (o.to === undefined ? 1 : o.to) * W;
            [[1, 0.35, 0.3], [0.62, 0.15, 1.7]].forEach(function (row, n) {
                const height = H * o.height * row[0], seed = row[2];
                const ridge = function (x) {
                    return horizonY - H * (o.lift || 0) - height * (0.55 + 0.3 * Math.sin(x * o.freq + seed) + 0.15 * Math.sin(x * o.freq * 2.7 + seed * 3));
                };
                const top = horizonY - height * 1.05;
                const g = c.createLinearGradient(0, top, 0, horizonY);
                g.addColorStop(0, dusky(mix(o.colour, "#f8e4b4", 0.3), row[1]));
                g.addColorStop(0.5, dusky(o.colour, row[1]));
                g.addColorStop(1, dusky(mix(o.colour, "#7a5a34", 0.3), row[1]));
                c.fillStyle = g;
                c.beginPath(); c.moveTo(from, horizonY);
                for (let x = from; x <= to + 5; x += 5) c.lineTo(x, ridge(x));
                c.lineTo(to, horizonY); c.closePath(); c.fill();
                // A bright edge along the crest of the front row.
                if (n === 1) {
                    c.strokeStyle = dusky(mix(o.colour, "#fff4d8", 0.22), row[1] + 0.1);
                    c.lineWidth = Math.max(0.8, 0.9 * K);
                    c.beginPath();
                    for (let x = from; x <= to + 5; x += 5) c.lineTo(x, ridge(x));
                    c.stroke();
                }
            });
        },
        nilebank(c, o) {
            // The green strip along the river (Angel, 2026-10-30): beyond it
            // the desert, along it fields of crops, bushes and a mud-brick
            // village with a minaret. Houses are sized like a phone's and
            // grow on a bigger screen (K). At night a few windows are lit.
            const h = H * o.height, top = horizonY - h, base = horizonY + 1;
            // The fields, with a bumpy top of bushes and crops.
            c.fillStyle = dusky(o.colour, 0.12);
            c.beginPath(); c.moveTo(0, base);
            for (let x = 0, i = 0; x <= W + 6; x += 4 * K, i++) c.lineTo(x, top + h * 0.35 * rnd(i + 40));
            c.lineTo(W, base); c.closePath(); c.fill();
            // Strips of different crops, lighter and yellower.
            const crops = [mix(o.colour, "#a8b850", 0.35), mix(o.colour, "#d0c070", 0.3), mix(o.colour, "#000000", 0.15)];
            for (let i = 0, x = 0; x < W; i++) {
                const w = (14 + rnd(i + 60) * 30) * K;
                c.fillStyle = dusky(crops[i % 3], 0.12);
                c.fillRect(x, top + h * (0.45 + rnd(i + 61) * 0.15), w, h * 0.25);
                x += w + rnd(i + 62) * 20 * K;
            }
            // The villages: clusters of flat-roofed mud-brick houses.
            const sun = light();
            listOf(o.villages).forEach(function (v, n) {
                const vx = frameX(v), wall = dusky(o.houses || "#c8a670", 0.15);
                const side = dusky(mix(o.houses || "#c8a670", "#5a3a20", 0.35), 0.15);
                for (let k = 0; k < 6; k++) {
                    const w = (8 + rnd(n * 20 + k) * 9) * K, hh = (6 + rnd(n * 20 + k + 5) * 6) * K;
                    const x = vx + (k - 2.5) * 9 * K + (rnd(n * 20 + k + 9) - 0.5) * 6 * K, y = base - h * 0.2;
                    c.fillStyle = wall; c.fillRect(x, y - hh, w, hh);
                    c.fillStyle = side; c.fillRect(sun.x < x ? x + w * 0.72 : x, y - hh, w * 0.28, hh);
                    // A little wall along the roof's edge, and a window.
                    c.fillStyle = side; c.fillRect(x - 0.5 * K, y - hh - 1.2 * K, w + K, 1.2 * K);
                    c.fillStyle = paintTime === "night" || paintTime === "dusk" ? (rnd(n + k * 3) > 0.4 ? "#f0c060" : "#20180e") : "rgba(40,28,16,0.7)";
                    c.fillRect(x + w * 0.35, y - hh * 0.62, Math.max(1, 1.6 * K), Math.max(1, 2 * K));
                }
                if (n === 0) {
                    // A mosque: a dome and a slim minaret beside it.
                    const mx = vx + 30 * K, my = base - h * 0.2;
                    c.fillStyle = wall;
                    c.fillRect(mx - 8 * K, my - 9 * K, 16 * K, 9 * K);
                    c.beginPath(); c.arc(mx, my - 9 * K, 6 * K, Math.PI, 0); c.fill();
                    c.fillRect(mx + 10 * K, my - 28 * K, 3.2 * K, 28 * K);
                    c.fillStyle = side;
                    c.fillRect(mx + 9 * K, my - 21 * K, 5.2 * K, 1.4 * K);
                    c.beginPath(); c.moveTo(mx + 9.6 * K, my - 28 * K); c.lineTo(mx + 11.6 * K, my - 33 * K); c.lineTo(mx + 13.6 * K, my - 28 * K); c.fill();
                }
            });
            // The bank's reflection: a soft green band on the water.
            const g = c.createLinearGradient(0, base, 0, base + h * 1.2);
            g.addColorStop(0, dusky(mix(o.colour, "#000000", 0.25), 0.1) + "");
            g.addColorStop(1, "rgba(0,0,0,0)");
            c.globalAlpha = 0.35;
            c.fillStyle = g; c.fillRect(0, base, W, h * 1.2);
            c.globalAlpha = 1;
        },
        stilthouse(c, o) {
            // A riverside house up on stilts against the flood: plank walls,
            // a deep palm-thatch roof, a deck, a ladder down to the water
            // and a dugout canoe tied below. Its stilts show in the water.
            const x = W * o.x, y = horizonY + 3, s = H * 0.03;
            const post = dimmed(hazed("#2e2216", 0.25)), wall = dimmed(hazed("#6a4a2c", 0.25)), thatch = dimmed(hazed("#9a7a44", 0.25)), dark = dimmed(hazed("#1e160e", 0.25));
            c.fillStyle = "rgba(20,14,8,0.35)";
            for (let k = 0; k < 5; k++) c.fillRect(x - s * 1.3 + k * s * 0.65, y, 1.2, s * 0.5);
            c.fillStyle = post;
            for (let k = 0; k < 5; k++) c.fillRect(x - s * 1.3 + k * s * 0.65, y - s * 0.75, 1.5, s * 0.8);
            // Ladder.
            c.fillRect(x + s * 1.45, y - s * 0.75, 0.8, s * 0.75); c.fillRect(x + s * 1.75, y - s * 0.75, 0.8, s * 0.75);
            for (let k = 1; k < 4; k++) c.fillRect(x + s * 1.45, y - s * 0.75 + k * s * 0.18, s * 0.33, 0.7);
            // Deck and walls, with the planks and a dark doorway.
            c.fillRect(x - s * 1.55, y - s * 0.85, s * 3.4, s * 0.12);
            c.fillStyle = wall; c.fillRect(x - s * 1.15, y - s * 1.65, s * 2.3, s * 0.82);
            c.fillStyle = dark;
            for (let k = 1; k < 3; k++) c.fillRect(x - s * 1.15, y - s * 1.65 + k * s * 0.27, s * 2.3, 0.6);
            c.fillRect(x - s * 0.2, y - s * 1.45, s * 0.42, s * 0.62);
            c.fillRect(x + s * 0.5, y - s * 1.45, s * 0.35, s * 0.25);
            if (lookTime === "night" || lookTime === "dusk" || lookTime === "dawn") {
                // A lamp lit inside, and its glow on the water below.
                c.fillStyle = "#f0b860"; c.fillRect(x + s * 0.5, y - s * 1.45, s * 0.35, s * 0.25);
                c.fillStyle = "rgba(240,184,96,0.25)"; c.fillRect(x + s * 0.55, y + 1, s * 0.25, s * 0.9);
            }
            // The thatch: wide and shaggy, hanging well past the walls.
            c.fillStyle = thatch; c.beginPath();
            c.moveTo(x - s * 1.7, y - s * 1.45); c.lineTo(x - s * 0.15, y - s * 2.55); c.lineTo(x + s * 0.15, y - s * 2.55); c.lineTo(x + s * 1.7, y - s * 1.45);
            c.closePath(); c.fill();
            c.strokeStyle = dark; c.lineWidth = 0.6; c.globalAlpha = 0.6; c.beginPath();
            for (let k = 0; k < 9; k++) { const t = k / 8, bx = x - s * 1.7 + t * s * 3.4; c.moveTo(bx, y - s * 1.45); c.lineTo(lerp(bx, x, 0.55), lerp(y - s * 1.45, y - s * 2.5, 0.55)); }
            c.moveTo(x - s * 1.1, y - s * 1.9); c.lineTo(x + s * 1.1, y - s * 1.9);
            c.stroke(); c.globalAlpha = 1;
            // The dugout, nosed in under the house.
            c.fillStyle = dark; c.beginPath(); c.ellipse(x + s * 2.6, y + s * 0.05, s * 0.9, s * 0.1, 0, 0, Math.PI); c.fill();
            c.fillRect(x + s * 1.7, y + s * 0.02, s * 1.8, 0.8);
        },
        mist(c, o) {
            const g = c.createLinearGradient(0, horizonY - H * 0.07, 0, horizonY + H * 0.02);
            g.addColorStop(0, "rgba(207,224,214,0)"); g.addColorStop(0.6, "rgba(207,224,214," + o.alpha + ")"); g.addColorStop(1, "rgba(207,224,214,0)");
            c.fillStyle = g; c.fillRect(0, horizonY - H * 0.07, W, H * 0.09);
        },
        lighthouse(c, o) {
            const x = W * o.x, base = horizonY - H * 0.006, h = H * 0.07;
            if (o.pier !== undefined) {
                // The stone breakwater it stands at the end of, running out
                // from the shore (Lake Erie, 2026-10-30), with a lit top edge.
                const from = W * o.pier, top = base - h * 0.08;
                c.fillStyle = hazed("#3a4444", 0.2);
                c.fillRect(from, top, x + h * 0.22 - from, horizonY + 1 - top);
                c.fillStyle = hazed("#7a8480", 0.2);
                c.fillRect(from, top, x + h * 0.22 - from, Math.max(1, h * 0.025));
                c.fillStyle = hazed("#2a3232", 0.2);
                for (let px = from + h * 0.12; px < x + h * 0.2; px += h * 0.18) c.fillRect(px, top + h * 0.03, 1, horizonY - top);
            }
            if (o.reflection) {
                // Its wobbly white reflection, broken up by the waves.
                for (let k = 0; k < 9; k++) {
                    const y = horizonY + 1 + k * h * 0.11, wob = (rnd(k + 51) - 0.5) * h * 0.08;
                    c.fillStyle = "rgba(232,228,218," + (0.32 - k * 0.03).toFixed(2) + ")";
                    c.fillRect(x - h * 0.07 + wob, y, h * 0.14 * (0.7 + rnd(k + 13) * 0.5), Math.max(1, h * 0.05));
                }
                c.fillStyle = "rgba(184,66,58,0.22)";
                c.fillRect(x - h * 0.05, horizonY + 1 + h * 0.98, h * 0.1, h * 0.06);
            }
            if (o.house) {
                // The keeper's little house at its foot.
                const hx = x - h * 0.42, hw = h * 0.3, hh = h * 0.16, hb = base - h * 0.06;
                c.fillStyle = hazed("#d8d2c4", 0.15); c.fillRect(hx, hb - hh, hw, hh);
                c.fillStyle = hazed(o.top, 0.15);
                c.beginPath(); c.moveTo(hx - hw * 0.08, hb - hh); c.lineTo(hx + hw / 2, hb - hh * 1.9); c.lineTo(hx + hw * 1.08, hb - hh); c.fill();
                c.fillStyle = lookTime === "day" ? hazed("#3a4648", 0.2) : "#f0c870";
                c.fillRect(hx + hw * 0.2, hb - hh * 0.7, hw * 0.18, hh * 0.35);
                c.fillRect(hx + hw * 0.6, hb - hh * 0.7, hw * 0.18, hh * 0.35);
            }
            c.fillStyle = hazed(o.body, 0.15);
            c.beginPath(); c.moveTo(x - h * 0.1, base); c.lineTo(x - h * 0.065, base - h); c.lineTo(x + h * 0.065, base - h); c.lineTo(x + h * 0.1, base); c.fill();
            // The shady side away from the light, a door and a little window.
            c.fillStyle = "rgba(60,70,80,0.18)";
            c.beginPath(); c.moveTo(x + h * 0.02, base); c.lineTo(x + h * 0.015, base - h); c.lineTo(x + h * 0.065, base - h); c.lineTo(x + h * 0.1, base); c.fill();
            c.fillStyle = "rgba(40,48,52,0.6)";
            c.fillRect(x - h * 0.025, base - h * 0.12, h * 0.05, h * 0.12);
            c.fillRect(x - h * 0.015, base - h * 0.6, h * 0.03, h * 0.06);
            // The gallery: a walkway with a railing round the top.
            c.fillStyle = hazed("#2a3032", 0.1);
            c.fillRect(x - h * 0.11, base - h * 1.01, h * 0.22, Math.max(1, h * 0.03));
            c.fillRect(x - h * 0.11, base - h * 1.07, h * 0.22, Math.max(1, h * 0.012));
            c.fillStyle = o.top; c.fillRect(x - h * 0.08, base - h * 1.18, h * 0.16, h * 0.18);
            c.beginPath(); c.moveTo(x - h * 0.1, base - h * 1.18); c.lineTo(x, base - h * 1.3); c.lineTo(x + h * 0.1, base - h * 1.18); c.fill();
            c.fillStyle = "#e6b454"; c.fillRect(x - h * 0.04, base - h * 1.14, h * 0.08, h * 0.1);
        },
        cottages(c, o) {
            // Little holiday cottages along the far shore, in among the
            // trees, their windows lit after sunset (Lake Erie, 2026-10-30).
            const from = W * o.from, to = W * o.to, base = horizonY - H * 0.004;
            const walls = o.walls || ["#e8e4da"], roofs = o.roofs || ["#6a3a34"];
            const lit = lookTime !== "day";
            let i = 0;
            for (let x = from; x < to; i++) {
                const w = H * (0.016 + rnd(i + 61) * 0.012), h = w * (0.6 + rnd(i + 62) * 0.25);
                c.fillStyle = hazed(walls[i % walls.length], 0.12); c.fillRect(x, base - h, w, h);
                c.fillStyle = hazed(roofs[i % roofs.length], 0.12);
                c.beginPath(); c.moveTo(x - w * 0.12, base - h); c.lineTo(x + w / 2, base - h - w * 0.45); c.lineTo(x + w * 1.12, base - h); c.fill();
                c.fillStyle = lit ? (rnd(i + 63) > 0.25 ? "#f2c66a" : hazed("#3a4648", 0.2)) : hazed("#3a4648", 0.25);
                const win = Math.max(1, w * 0.18);
                c.fillRect(x + w * 0.2, base - h * 0.65, win, win); c.fillRect(x + w * 0.62, base - h * 0.65, win, win);
                if (lit && lookTime === "night") {
                    // The lit windows shine on the water below.
                    c.fillStyle = "rgba(242,198,106,0.22)";
                    for (let k = 0; k < 4; k++) c.fillRect(x + w * 0.2 + (rnd(i + k) - 0.5) * 2, horizonY + 2 + k * 3, win * 2.4, 1);
                }
                x += w * (1.4 + rnd(i + 64) * 2.6);
            }
        },
        shimmer(c) {
            // A path of light on the lake under the sun, or the moon at night:
            // rows of short bright streaks, widening as they come toward you.
            const night = lookTime === "night";
            const sx = night ? W * 0.76 : sunAt(W, horizonY, lookClock).x;
            const warm = lookTime === "day" ? "255,240,200" : night ? "214,228,236" : "255,200,130";
            const depth = B - horizonY;
            // A soft glow first, then the streaks on top.
            const rx = fw() * 0.22, ry = depth * 0.6;
            c.save(); c.translate(sx, horizonY); c.scale(1, ry / rx);
            const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
            g.addColorStop(0, "rgba(" + warm + "," + (night ? 0.12 : 0.18) + ")"); g.addColorStop(1, "rgba(" + warm + ",0)");
            c.fillStyle = g; c.fillRect(-rx, 0, rx * 2, rx);
            c.restore();
            for (let k = 0; k < 90; k++) {
                const near = Math.pow(rnd(k + 80), 1.6), y = horizonY + 2 + depth * near * 0.72;
                const spread = fw() * (0.03 + near * 0.17);
                const dx = (rnd(k + 81) - 0.5) * 2 * spread * (0.4 + rnd(k + 83) * 0.6), len = (3 + near * 22) * (0.4 + rnd(k + 82)) * K;
                c.fillStyle = "rgba(" + warm + "," + ((night ? 0.28 : 0.4) * (1 - near * 0.6) * (1 - Math.abs(dx) / spread * 0.6)).toFixed(2) + ")";
                c.fillRect(sx + dx - len / 2, y, len, Math.max(1, (0.8 + near * 1.2) * K));
            }
        },
        pilings(c, o) {
            // What is left of an old wooden dock: a row of weathered posts
            // standing in the water, getting smaller toward the far shore,
            // with a gull resting on the tallest (Lake Erie, 2026-10-30).
            const n = o.count || 6;
            for (let k = n - 1; k >= 0; k--) {
                const t = k / Math.max(1, n - 1);
                const x = frameX(lerp(o.x, o.x + (o.run || 0.2), t)), y = waterY(lerp(o.y, o.y * 0.35, t));
                const s = (1 - t * 0.65) * K * (o.size || 1), ph = (26 + rnd(k + 91) * 14) * s, pw = 5.5 * s;
                const lean = (rnd(k + 92) - 0.5) * 0.12;
                c.save(); c.translate(x, y); c.rotate(lean);
                c.fillStyle = "#2c2620"; c.fillRect(-pw / 2, -ph, pw, ph);
                c.fillStyle = "#5a4a3a"; c.fillRect(-pw / 2, -ph, pw * 0.4, ph);
                c.fillStyle = "#7a6a58"; c.beginPath(); c.ellipse(0, -ph, pw / 2, pw * 0.2, 0, 0, 7); c.fill();
                c.restore();
                // A dark reflection and a ring where it meets the water.
                c.fillStyle = "rgba(10,24,26,0.45)"; c.fillRect(x - pw / 2, y, pw, ph * 0.45);
                c.strokeStyle = "rgba(220,236,232,0.35)"; c.lineWidth = Math.max(1, s);
                c.beginPath(); c.ellipse(x, y, pw * 1.3, pw * 0.3, 0, 0, 7); c.stroke();
                if (k === 0) gull(x + 1 * s, y - ph - 1 * s, 1.6 * s, 0, null);
            }
        },
        oilrigs(c, o) {
            c.strokeStyle = hazed("#2a3438", 0.35); c.fillStyle = c.strokeStyle; c.lineWidth = 1;
            o.xs.forEach(function (sx, i) {
                const x = W * sx, s = H * (0.018 + (i % 2) * 0.008), y = horizonY;
                c.beginPath();
                c.moveTo(x - s, y); c.lineTo(x - s * 0.8, y - s); c.moveTo(x + s, y); c.lineTo(x + s * 0.8, y - s);
                c.moveTo(x - s, y - s * 0.5); c.lineTo(x + s, y - s * 0.5); c.stroke();
                c.fillRect(x - s * 1.1, y - s * 1.3, s * 2.2, s * 0.35);
                c.fillRect(x + s * 0.5, y - s * 2.6, 1.5, s * 1.3);
                c.fillRect(x - s * 0.6, y - s * 1.8, s * 0.6, s * 0.5);
            });
        },
        boulders(c) {
            for (let i = 0; i < 14; i++) {
                const x = W * rnd(i + 3), y = waterY(0.005 + rnd(i + 8) * 0.03), s = (3 + rnd(i) * 8) * K;
                c.fillStyle = i % 3 ? "#4e504a" : "#646258";
                c.beginPath(); c.ellipse(x, y, s * 1.3, s * 0.8, 0, Math.PI, 0); c.fill();
            }
        },
        baobab(c, o) {
            const x = W * o.x, base = horizonY - 2, h = H * 0.07;
            c.fillStyle = "#2a2a22";
            c.beginPath(); c.moveTo(x - h * 0.22, base); c.lineTo(x - h * 0.15, base - h * 0.75); c.lineTo(x + h * 0.15, base - h * 0.75); c.lineTo(x + h * 0.22, base); c.fill();
            c.strokeStyle = "#2a2a22"; c.lineWidth = 2; c.beginPath();
            for (let k = 0; k < 6; k++) { const a = -Math.PI * (0.15 + k * 0.14); c.moveTo(x, base - h * 0.72); c.lineTo(x + Math.cos(a) * h * 0.45, base - h * 0.72 + Math.sin(a) * h * 0.35); }
            c.stroke();
        },
        skyline(c, o) {
            const from = o.from * W, to = o.to * W;
            c.fillStyle = hazed(o.colour, 0.3);
            let i = 0;
            for (let x = from; x < to; i++) {
                const w = (6 + rnd(i) * 14) * K, h = H * (0.012 + rnd(i + 30) * 0.045);
                c.fillRect(x, horizonY - h, w, h);
                if (rnd(i + 70) > 0.9) c.fillRect(x + w / 2 - K, horizonY - h - H * 0.03, 2 * K, H * 0.03);
                x += w + rnd(i + 5) * 3 * K;
            }
        },
        bridge(c, o) {
            const x0 = W * o.x0, x1 = W * o.x1, y = horizonY - H * 0.012, tower = H * 0.05;
            c.strokeStyle = hazed(o.colour, 0.35); c.lineWidth = 1.5;
            c.beginPath();
            c.moveTo(x0, y); c.lineTo(x1, y);
            const t1 = x0 + (x1 - x0) * 0.25, t2 = x0 + (x1 - x0) * 0.75;
            c.moveTo(t1, y + 4); c.lineTo(t1, y - tower); c.moveTo(t2, y + 4); c.lineTo(t2, y - tower);
            c.moveTo(x0, y - tower * 0.2); c.quadraticCurveTo((t1 + x0) / 2, y - tower * 0.3, t1, y - tower);
            c.quadraticCurveTo((t1 + t2) / 2, y + tower * 0.6, t2, y - tower);
            c.quadraticCurveTo((t2 + x1) / 2, y - tower * 0.3, x1, y - tower * 0.2);
            c.stroke();
        },
        cranes(c, o) {
            c.strokeStyle = hazed(o.colour, 0.3); c.lineWidth = 1.5;
            o.xs.forEach(function (sx) {
                const x = W * sx, y = horizonY - 2, h = H * 0.06;
                c.beginPath(); c.moveTo(x - h * 0.15, y); c.lineTo(x - h * 0.1, y - h); c.lineTo(x + h * 0.1, y - h); c.lineTo(x + h * 0.15, y);
                c.moveTo(x - h * 0.5, y - h); c.lineTo(x + h * 0.25, y - h); c.lineTo(x + h * 0.6, y - h * 0.75); c.stroke();
            });
        },
        breakwater(c, o) {
            const y = waterY(o.y), from = W * o.from, to = W * o.to;
            c.fillStyle = "#1a262a"; c.fillRect(from, y - 4 * K, to - from, 5 * K);
            c.fillStyle = "#2a3a3e";
            for (let x = from; x < to; x += 5 * K) c.fillRect(x, y - (5 + rnd(x) * 2) * K, 3 * K, 2 * K);
            // Red harbour light at the end.
            const lx = to - 3 * K, h = H * 0.035;
            c.fillStyle = o.light; c.fillRect(lx - 3 * K, y - 4 * K - h, 6 * K, h);
            c.fillStyle = "#eaf4f2"; c.fillRect(lx - 3 * K, y - 4 * K - h * 0.6, 6 * K, h * 0.15);
        },
        jetty(c, o) {
            // The far jetty across the inlet (Angel, 2026-10-30: the old one
            // was a row of bumps floating on the water). Big granite blocks
            // piled into a long wall, from off the right edge out to its tip,
            // their tops in the sun and their sides in shade, sitting on the
            // water: a shadow under it, a dark wet band where the waves
            // reach, foam along the bottom and a light on the end.
            const line = jettyLine(o), raw = o.colour || "#43403c", rock = afterDark(raw);
            const shade = function (colour, t) { return hazed(colour, (1 - line.at(t).s / line.at(0).s) * 0.5); };
            // Its shadow and reflection on the water.
            c.fillStyle = "rgba(4,14,18,0.35)";
            c.beginPath();
            for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); c.lineTo(p.x, p.y - 1); }
            for (let k = 40; k >= 0; k--) { const p = line.at(k / 40); c.lineTo(p.x + p.crest * 0.2, p.y + p.crest * 0.4); }
            c.fill();
            // The body, so there is never sky or sea between the blocks.
            c.fillStyle = shade(mix(rock, "#0a1012", 0.55), 0.5);
            c.beginPath();
            for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); c.lineTo(p.x, p.y - p.crest * 0.7); }
            for (let k = 40; k >= 0; k--) { const p = line.at(k / 40); c.lineTo(p.x, p.y + 0.5); }
            c.fill();
            // The blocks, far ones first so the near ones sit in front: rows
            // from the top down to the water, kept above the waterline.
            c.save();
            c.beginPath();
            for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); c.lineTo(p.x, p.y + 0.5); }
            c.lineTo(line.at(1).x, 0); c.lineTo(W + 50, 0); c.lineTo(W + 50, line.at(0).y);
            c.clip();
            const lit = afterDark(mix(raw, "#efe4d0", 0.32)), dark = mix(rock, "#0a1012", 0.55);
            [0.66, 0.4, 0.14].forEach(function (lift, row) {
                let t = 1, i = row * 500;
                while (t > 0 && i < row * 500 + 450) {
                    const p = line.at(t), size = p.crest * (0.5 - row * 0.06) * (0.75 + rnd(i) * 0.5);
                    boulder(c, p.x + (rnd(i + 2) - 0.5) * size * 0.4, p.y - p.crest * lift + rnd(i + 5) * size * 0.2, size, i,
                        shade(rock, t), shade(lit, t), shade(dark, t));
                    t -= Math.max(2.2, size * 1.25) / line.length;
                    i++;
                }
            });
            c.restore();
            // The wet band the waves keep dark, and the foam where they break.
            c.fillStyle = "rgba(16,26,24,0.55)";
            c.beginPath();
            for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); c.lineTo(p.x, p.y - p.crest * 0.2); }
            for (let k = 40; k >= 0; k--) { const p = line.at(k / 40); c.lineTo(p.x, p.y + 0.5); }
            c.fill();
            c.lineCap = "round";
            c.strokeStyle = "rgba(234,244,242,0.28)";
            c.beginPath();
            for (let k = 0; k <= 40; k++) { const p = line.at(k / 40); c.lineTo(p.x, p.y); }
            c.lineWidth = Math.max(1, line.at(0).crest * 0.1); c.stroke();
            for (let k = 0; k < 60; k++) {
                if (rnd(k + 70) < 0.3) continue;
                const a = line.at(k / 60), b = line.at((k + 0.5 + rnd(k) * 0.5) / 60);
                c.strokeStyle = "rgba(234,244,242," + (0.35 + 0.45 * rnd(k + 9)).toFixed(2) + ")";
                c.lineWidth = Math.max(0.8, a.crest * 0.12);
                c.beginPath(); c.moveTo(a.x, a.y - a.crest * 0.05); c.lineTo(b.x, b.y - b.crest * 0.05); c.stroke();
            }
            // The light on the end: a white post with a red lamp, glowing
            // after dark.
            const tip = line.at(0.985), post = Math.max(tip.crest * 2.6, 10 * K), top = tip.y - tip.crest * 0.6 - post;
            c.fillStyle = afterDark("#e8e6de"); c.fillRect(tip.x - 1.2 * K, top, 2.4 * K, post);
            c.fillStyle = o.light || "#c8343a"; c.fillRect(tip.x - 1.8 * K, top - 3 * K, 3.6 * K, 3.4 * K);
            if (lookTime !== "day") {
                const glow = c.createRadialGradient(tip.x, top - 1.5 * K, 0, tip.x, top - 1.5 * K, 9 * K);
                glow.addColorStop(0, "rgba(255,90,80,0.55)"); glow.addColorStop(1, "rgba(255,90,80,0)");
                c.fillStyle = glow; c.fillRect(tip.x - 9 * K, top - 10.5 * K, 18 * K, 18 * K);
            }
            c.lineCap = "butt";
        },
        marker(c, o) {
            // A green bell buoy at the edge of the channel: a round float, a
            // little open tower with the bell hanging in it, and a lamp on
            // top. Tapping it rings the bell (the "marker" toy below).
            const x = W * o.x, y = waterY(0.05), green = afterDark(o.colour), dark = mix(green, "#04100a", 0.5);
            c.save(); c.translate(x, y); c.scale(K, K);
            c.fillStyle = "rgba(4,14,18,0.35)"; c.beginPath(); c.ellipse(0.5, 1.2, 7, 1.6, 0, 0, 7); c.fill();
            c.fillStyle = dark; c.beginPath(); c.ellipse(0, 0, 5.5, 1.8, 0, 0, 7); c.fill();
            c.fillStyle = green; c.fillRect(-4.6, -3.4, 9.2, 3.4);
            c.fillStyle = mix(green, "#e0f4d8", 0.3); c.fillRect(-4.6, -3.4, 2.4, 3.4);
            c.fillStyle = "rgba(234,244,242,0.8)"; c.fillRect(-4.6, -0.6, 9.2, 0.8);
            c.strokeStyle = green; c.lineWidth = 1.1; c.lineJoin = "round";
            c.beginPath();
            c.moveTo(-3.6, -3.4); c.lineTo(-1.5, -13.5); c.lineTo(1.5, -13.5); c.lineTo(3.6, -3.4);
            c.moveTo(-3, -6.5); c.lineTo(3, -6.5); c.moveTo(-2.3, -10); c.lineTo(2.3, -10);
            c.stroke();
            c.fillStyle = "#a08a4a"; c.beginPath(); c.moveTo(-1.6, -6.6); c.quadraticCurveTo(-1.4, -9.6, 0, -9.6); c.quadraticCurveTo(1.4, -9.6, 1.6, -6.6); c.fill();
            c.fillStyle = lookTime === "day" ? "#d8e8d0" : "#9af0a0"; c.fillRect(-1, -15.5, 2, 2);
            c.restore();
            if (lookTime !== "day") {
                const glow = c.createRadialGradient(x, y - 14.5 * K, 0, x, y - 14.5 * K, 8 * K);
                glow.addColorStop(0, "rgba(120,255,140,0.5)"); glow.addColorStop(1, "rgba(120,255,140,0)");
                c.fillStyle = glow; c.fillRect(x - 8 * K, y - 22.5 * K, 16 * K, 16 * K);
            }
        },
        volcano(c, o) {
            // A wide, gentle, perfectly even volcano cone (like Rangitoto in
            // Auckland's harbour).
            const x = W * o.x, w = fw() * o.w, h = H * o.h, y = horizonY;
            c.fillStyle = hazed(o.colour, 0.3);
            c.beginPath(); c.moveTo(x - w / 2, y);
            c.quadraticCurveTo(x - w * 0.18, y - h * 0.4, x - w * 0.06, y - h);
            c.lineTo(x + w * 0.06, y - h);
            c.quadraticCurveTo(x + w * 0.18, y - h * 0.4, x + w / 2, y); c.fill();
        }
    };

    // ---- Near-side building blocks (painted once into the foreground) ---
    // The bit of shore a pile of rocks sits on, in the near corner, running
    // down to the very bottom - so the rocks are on land, not floating.
    // Below H (under the catch panel) the shoreline keeps sloping out, so
    // it never ends in a hard straight edge.
    function shore(c, share, colour) {
        c.fillStyle = colour;
        c.beginPath(); c.moveTo(0, H * 0.92); c.quadraticCurveTo(W * share * 0.6, H * 0.93, W * share, H);
        c.lineTo(W * share + (B - H) * 0.35, B); c.lineTo(0, B); c.closePath(); c.fill();
    }

    const NEAR = {
        branch(c) {
            // An overhanging branch from the top left, dripping with
            // Spanish moss: you are standing under the trees.
            c.strokeStyle = "#0e1a10"; c.lineCap = "round";
            c.lineWidth = 9; c.beginPath(); c.moveTo(-10, H * 0.05); c.quadraticCurveTo(W * 0.25, H * 0.02, W * 0.48, H * 0.1); c.stroke();
            c.lineWidth = 4; c.beginPath(); c.moveTo(W * 0.2, H * 0.04); c.quadraticCurveTo(W * 0.3, H * 0.1, W * 0.36, H * 0.16); c.stroke();
            c.fillStyle = "#0f2014";
            for (let i = 0; i < 26; i++) {
                const x = W * 0.48 * rnd(i + 1), y = H * (0.02 + 0.08 * rnd(i + 2));
                c.beginPath(); c.ellipse(x, y, 10 + rnd(i) * 14, 5 + rnd(i + 9) * 4, 0, 0, 7); c.fill();
            }
            c.strokeStyle = "rgba(140,155,130,0.55)"; c.lineWidth = 1.2; c.beginPath();
            for (let i = 0; i < 40; i++) {
                const x = W * 0.46 * rnd(i + 11), y = H * (0.04 + 0.06 * rnd(i + 12)), len = H * (0.04 + rnd(i + 13) * 0.08);
                c.moveTo(x, y); c.quadraticCurveTo(x + 3, y + len * 0.5, x + 1, y + len);
            }
            c.stroke();
        },
        oakbranch(c) {
            // A live oak limb reaching in from the top left: you are in the
            // shade at the water's edge.
            c.strokeStyle = "#1a2416"; c.lineCap = "round";
            c.lineWidth = 8; c.beginPath(); c.moveTo(-10, H * 0.06); c.quadraticCurveTo(W * 0.22, H * 0.0, W * 0.42, H * 0.07); c.stroke();
            c.lineWidth = 3; c.beginPath(); c.moveTo(W * 0.18, H * 0.03); c.quadraticCurveTo(W * 0.26, H * 0.08, W * 0.3, H * 0.12); c.stroke();
            for (let i = 0; i < 30; i++) {
                const x = W * 0.44 * rnd(i + 1), y = H * (0.01 + 0.09 * rnd(i + 2));
                c.fillStyle = i % 3 ? "#22381e" : "#2e4a26";
                c.beginPath(); c.ellipse(x, y, 8 + rnd(i) * 10, 4 + rnd(i + 9) * 3, 0, 0, 7); c.fill();
            }
        },
        ledge(c) {
            // A shelf of pale limestone right at your feet, across the whole
            // bottom of the picture, with grass on top. The water is just a
            // narrow strip between two banks: a SMALL creek.
            // It runs on down to the very bottom (B), under the catch panel.
            // The shelf runs the whole width; its bumps, cracks and grass
            // are phone-sized and grow with K, so a wide screen gets a
            // longer shelf, not a stretched one.
            const y0 = H * 0.9, y1 = H * 0.935;
            c.fillStyle = "#c9bc98"; c.beginPath(); c.moveTo(0, y0);
            for (let x = 0; x <= W + 10 * K; x += 10 * K) c.lineTo(x, y0 + (y1 - y0) * (x / W) + (Math.sin(x / K * 0.05) * 3 + rnd(x / K) * 3) * K);
            c.lineTo(W, B); c.lineTo(0, B); c.closePath(); c.fill();
            c.fillStyle = "#a89a78"; c.fillRect(0, H * 0.975, W, B - H * 0.975);
            c.strokeStyle = "rgba(90,80,60,0.5)"; c.lineWidth = 1.2 * K; c.beginPath();
            for (let x = 0; x < W; x += 26 * K) { c.moveTo(x, H * (0.955 + rnd(x / K) * 0.015)); c.lineTo(x + 14 * K, H * (0.957 + rnd(x / K + 3) * 0.015)); }
            c.stroke();
            c.strokeStyle = "rgba(234,244,242,0.45)"; c.lineWidth = 1.5 * K; c.beginPath(); c.moveTo(0, y0 - K);
            for (let x = 0; x <= W; x += 10 * K) c.lineTo(x, y0 + (y1 - y0) * (x / W) + (Math.sin(x / K * 0.05) * 3 - 1) * K);
            c.stroke();
            // The grass grows in the near corner.
            inCorner(function () {
                c.strokeStyle = "#4a6a32"; c.lineWidth = 1.4; c.beginPath();
                for (let i = 0; i < 30; i++) { const x = W * 0.3 * rnd(i + 4), b = H * (0.94 + rnd(i + 5) * 0.06); c.moveTo(x, b); c.lineTo(x + (rnd(i) - 0.5) * 8, b - H * (0.02 + rnd(i + 6) * 0.03)); }
                c.stroke();
            });
        },
        pricklypear(c, o) {
            // Prickly pear cactus: flat round pads stacked on each other,
            // with a few red-purple fruit on top. Very Central Texas.
            const x = W * o.x, b = H * 0.95, s = W * 0.045;
            const pads = [[0, 0, 1], [-0.9, -1.2, 0.85], [0.8, -1.3, 0.9], [-0.2, -2.4, 0.8], [1.5, -2.5, 0.7]];
            pads.forEach(function (p, i) {
                c.fillStyle = i % 2 ? "#4f7a3a" : "#5e8a42";
                c.beginPath(); c.ellipse(x + p[0] * s, b + p[1] * s, s * 0.62 * p[2], s * 0.85 * p[2], (p[0]) * 0.25, 0, 7); c.fill();
            });
            c.fillStyle = "rgba(240,236,200,0.8)";
            for (let i = 0; i < 18; i++) c.fillRect(x + (rnd(i) - 0.5) * s * 3, b - rnd(i + 3) * s * 3, 1.2, 1.2);
            c.fillStyle = "#a8325a";
            [[-0.3, -3.25], [0.1, -3.2], [1.6, -3.1]].forEach(function (f) { c.beginPath(); c.ellipse(x + f[0] * s, b + f[1] * s, s * 0.13, s * 0.18, 0, 0, 7); c.fill(); });
        },
        reeds(c, o) {
            c.strokeStyle = o.colour; c.lineWidth = 2; c.lineCap = "round"; c.beginPath();
            for (let i = 0; i < 34; i++) {
                const x = W * 0.2 * rnd(i + 3) - 5, base = B + 4, h = H * (0.12 + rnd(i + 4) * 0.14) + B - H;
                c.moveTo(x, base); c.quadraticCurveTo(x + 4, base - h * 0.6, x + (rnd(i) - 0.3) * 18, base - h);
            }
            c.stroke();
            c.fillStyle = "#3a2a18";
            for (let i = 0; i < 4; i++) { const x = W * 0.15 * rnd(i + 70), y = H * (0.8 + rnd(i + 71) * 0.06); c.beginPath(); c.ellipse(x, y, 2.5, 7, 0, 0, 7); c.fill(); }
        },
        grass(c, o) {
            // A thick clump of bank grass at your feet: dark blades at the
            // back, brighter ones in front, a few dry straw blades and seed
            // heads, on a muddy bank with a wet edge. Painted once.
            const edge = function (t) {
                return { x: 2 * t * (1 - t) * W * 0.12 + t * t * W * 0.22, y: (1 - t) * (1 - t) * H * 0.9 + 2 * t * (1 - t) * H * 0.92 + t * t * H };
            };
            c.fillStyle = "#1a2a16";
            c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.12, H * 0.92, W * 0.22, H); c.lineTo(W * 0.22 + (B - H) * 0.35, B); c.lineTo(0, B); c.fill();
            c.strokeStyle = "#3a3422"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.12, H * 0.92, W * 0.22, H); c.stroke();
            c.strokeStyle = "rgba(234,244,242,0.3)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, H * 0.898); c.quadraticCurveTo(W * 0.125, H * 0.918, W * 0.225, H); c.stroke();
            // A blade's foot: somewhere on the bank, mostly near the corner.
            const spot = function (i, back) {
                const t = Math.pow(rnd(i), 1.3) * 0.95, e = edge(t);
                const x = e.x - rnd(i + 1) * W * 0.03, y = e.y + 2 + rnd(i + 2) * (back ? H * 0.02 : H * 0.09);
                return { x: x, y: Math.min(y, B), tall: 1.2 - t * 0.6 };
            };
            // Three rows, back to front, each a shade brighter.
            [[70, 0, 1.4], [70, 1, 1.2], [50, 2, 1.0]].forEach(function (row, r) {
                for (let i = 0; i < row[0]; i++) {
                    const k = i * 7 + r * 1000, p = spot(k, r === 0);
                    const h = H * (0.035 + rnd(k + 3) * 0.055) * p.tall * (r === 0 ? 1.15 : 1);
                    const dry = rnd(k + 5) < 0.08;
                    c.fillStyle = dry ? (r === 2 ? "#a69a5c" : "#7a7244") : grassShade(o.colour, row[1] + (rnd(k + 6) < 0.3 ? 0.5 : 0));
                    blade(c, p.x, p.y, h, (rnd(k + 4) - 0.35) * H * 0.03, row[2]);
                }
            });
            // A few tall stems with seed heads.
            for (let i = 0; i < 6; i++) {
                const p = spot(i * 13 + 500, true), h = H * (0.08 + rnd(i + 520) * 0.04), lean = (rnd(i + 530) - 0.3) * 10;
                c.strokeStyle = "#7a7648"; c.lineWidth = 0.8; c.beginPath(); c.moveTo(p.x, p.y);
                c.quadraticCurveTo(p.x + lean * 0.3, p.y - h * 0.6, p.x + lean, p.y - h); c.stroke();
                c.fillStyle = "#a49a62";
                for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(p.x + lean + k * 0.3, p.y - h + k * 2.2, 0.9, 1.6, lean * 0.03, 0, 7); c.fill(); }
            }
        },
        papyrus(c, o) {
            // A stand of papyrus at the water's edge (Angel, 2026-10-30:
            // more polish): tall three-sided stems, thicker at the foot,
            // each topped by a big round burst of thin rays that droop at
            // the edges, with little brown flowers on the tips. Back stems
            // darker, front ones lighter, and a clump of leaves at the foot.
            // (Dimmer at night, so the lighter stems don't glow in the dark.)
            const dim = lookTime === "night" ? 0.5 : lookTime === "day" ? 0 : 0.15;
            const dark = mix(o.colour, "#06100a", 0.35 + dim * 0.5), light = mix(mix(o.colour, "#9ac85a", 0.3), "#06100a", dim);
            const stems = [];
            for (let i = 0; i < 18; i++) {
                const x = W * 0.2 * rnd(i + 3), h = H * (0.17 + rnd(i + 4) * 0.15) + B - H;
                stems.push({ x: x, base: B + 2, h: h, tip: x + (rnd(i) - 0.4) * 34, i: i, front: rnd(i + 70) });
            }
            stems.sort(function (a, b) { return a.front - b.front; });
            stems.forEach(function (st) {
                const colour = mix(dark, light, st.front);
                const tx = st.tip, ty = st.base - st.h, mx = st.x + 2, my = st.base - st.h * 0.5;
                // The stem, as a thin tapering wedge with a lit edge.
                c.fillStyle = colour;
                c.beginPath();
                c.moveTo(st.x - 2.2, st.base); c.quadraticCurveTo(mx - 1.2, my, tx - 0.6, ty);
                c.lineTo(tx + 0.6, ty); c.quadraticCurveTo(mx + 1.2, my, st.x + 2.2, st.base); c.closePath(); c.fill();
                c.strokeStyle = mix(colour, "#d8f0a0", 0.25); c.lineWidth = 0.7;
                c.beginPath(); c.moveTo(st.x - 1.4, st.base); c.quadraticCurveTo(mx - 0.8, my, tx - 0.4, ty); c.stroke();
                // The burst of rays (the umbel).
                const r = 15 + rnd(st.i + 80) * 8;
                c.strokeStyle = mix(colour, "#c8e080", 0.2); c.lineWidth = 0.9; c.lineCap = "round";
                c.beginPath();
                const ends = [];
                for (let k = 0; k < 26; k++) {
                    const a = -Math.PI * 1.1 + k * (Math.PI * 1.2 / 25) + (rnd(st.i * 30 + k) - 0.5) * 0.12;
                    const len = r * (0.75 + rnd(st.i + k * 7) * 0.35);
                    const edge = Math.abs(Math.cos(a));
                    const ex = tx + Math.cos(a) * len, ey = ty + Math.sin(a) * len * 0.8 + edge * edge * len * 0.45;
                    c.moveTo(tx, ty);
                    c.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6, ex, ey);
                    ends.push([ex, ey]);
                }
                c.stroke();
                // Tiny flowers on the tips of some rays.
                c.fillStyle = mix("#8a7a3a", "#06100a", dim);
                c.beginPath();
                ends.forEach(function (e, k) { if (rnd(st.i + k * 3) > 0.55) { c.moveTo(e[0] + 1.1, e[1]); c.arc(e[0], e[1], 1.1, 0, 7); } });
                c.fill();
                // The little bract cup the rays come out of.
                c.fillStyle = mix(colour, "#000000", 0.2);
                c.beginPath(); c.moveTo(tx - 2.5, ty - 1); c.lineTo(tx, ty + 4); c.lineTo(tx + 2.5, ty - 1); c.fill();
            });
            // Leaves bunched at the foot, in the water.
            c.fillStyle = dark;
            for (let i = 0; i < 9; i++) {
                const x = W * 0.21 * rnd(i + 50), lean = (rnd(i + 51) - 0.5) * 30, h = 28 + rnd(i + 52) * 26;
                c.beginPath(); c.moveTo(x - 4, B + 2); c.quadraticCurveTo(x + lean * 0.4, B - h * 0.6, x + lean, B - h); c.quadraticCurveTo(x + lean * 0.3 + 3, B - h * 0.5, x + 4, B + 2); c.fill();
            }
        },
        lilypads(c) {
            // Giant Amazon water lilies (Victoria): huge round pads with a
            // turned-up rim, red on the outside, and one big white flower.
            const pads = lilyPads().slice().sort(function (a, b) { return a.y - b.y; });
            pads.forEach(function (p) { victoriaPad(c, p, 0); });
            const f = pads[1];
            lilyFlower(c, f.x + f.r * 0.35, f.y - f.r * 0.08, Math.max(4, f.r * 0.32));
        },
        jungleleaves(c) {
            // The rainforest right over your head, top left: a dark limb
            // with big glossy leaves and a few vines hanging down.
            c.strokeStyle = "#141c0e"; c.lineCap = "round";
            c.lineWidth = 7; c.beginPath(); c.moveTo(-10, H * 0.035); c.quadraticCurveTo(W * 0.16, H * 0.0, W * 0.34, H * 0.05); c.stroke();
            c.lineWidth = 1.4; c.strokeStyle = "#1c2a14"; c.beginPath();
            [[0.05, 0.27], [0.11, 0.2], [0.22, 0.14]].forEach(function (v, k) {
                const vx = W * v[0], vy = H * 0.02 + k * 2;
                c.moveTo(vx, vy); c.quadraticCurveTo(vx + 6 + k * 3, vy + H * v[1] * 0.5, vx + 2, H * v[1]);
            });
            c.stroke();
            // Small leaves along the vines.
            [[0.05, 0.27], [0.11, 0.2], [0.22, 0.14]].forEach(function (v, k) {
                for (let j = 1; j < 5; j++) {
                    const t = j / 5, vy = H * 0.02 + (H * v[1] - H * 0.02) * t, vx = W * v[0] + Math.sin(Math.PI * t) * (4 + k * 2);
                    leaf(c, vx, vy, 5, (j % 2 ? 0.8 : -0.8) + Math.PI / 2, j % 2 ? "#2a4a20" : "#22401c");
                }
            });
            // The big leaves, back ones darker.
            for (let i = 0; i < 16; i++) {
                const x = W * (0.36 * rnd(i + 61)), y = H * (0.01 + 0.08 * rnd(i + 62)), len = 14 + rnd(i + 63) * 14;
                const a = Math.PI * (0.25 + rnd(i + 64) * 0.5) + (x > W * 0.2 ? -0.3 : 0.2);
                leaf(c, x, y, len, a, i < 8 ? "#172e14" : i % 3 ? "#24461c" : "#2e5624");
            }
        },
        rocks(c, o) {
            if (!o.slabs) {
                shore(c, 0.3, "#142222");
                for (let i = 0; i < 6; i++) {
                    const x = W * 0.25 * rnd(i + 1), y = H * (0.9 + rnd(i + 2) * 0.1), s = W * (0.05 + rnd(i) * 0.06);
                    c.fillStyle = i % 2 ? o.colour : "#243434"; c.beginPath(); c.ellipse(x, y, s, s * 0.6, 0, Math.PI, 0); c.fill();
                }
                return;
            }
            // Lake Erie's shore (2026-10-30): flat, layered slabs of pale
            // limestone stepping down into the water, each with a sunlit top
            // and a dark crack or two, a bleached driftwood log washed up on
            // them and tufts of beach grass in the gaps.
            shore(c, 0.36, o.colour);
            const slabs = [[0.0, 0.86, 0.3, 0.05], [0.12, 0.9, 0.26, 0.045], [-0.02, 0.93, 0.2, 0.05], [0.2, 0.95, 0.2, 0.04], [0.05, 0.98, 0.3, 0.05]];
            slabs.forEach(function (sl, i) {
                const x = W * sl[0], y = H * sl[1], w = W * sl[2], d = H * sl[3];
                c.fillStyle = mix(o.colour, "#000000", 0.25);
                c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + d * 0.15); c.lineTo(x + w * 0.97, y + d); c.lineTo(x + w * 0.02, y + d * 0.95); c.fill();
                c.fillStyle = mix(o.top || "#8a8c80", o.colour, i * 0.08);
                c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * 0.06, y - d * 0.35); c.lineTo(x + w * 0.95, y - d * 0.25); c.lineTo(x + w, y + d * 0.15); c.fill();
                c.strokeStyle = "rgba(20,28,28,0.5)"; c.lineWidth = 1;
                c.beginPath(); c.moveTo(x + w * (0.3 + rnd(i) * 0.3), y - d * 0.3); c.lineTo(x + w * (0.35 + rnd(i + 1) * 0.3), y + d * 0.9); c.stroke();
                c.strokeStyle = "rgba(230,232,220,0.35)";
                c.beginPath(); c.moveTo(x + w * 0.06, y - d * 0.35); c.lineTo(x + w * 0.95, y - d * 0.25); c.stroke();
            });
            // The driftwood log, grey and smooth, with a broken-off stub.
            const lx = W * 0.04, ly = H * 0.875;
            c.save(); c.translate(lx, ly); c.rotate(-0.08);
            c.fillStyle = "#8c8478"; c.beginPath(); c.ellipse(W * 0.1, 0, W * 0.11, H * 0.007, 0, 0, 7); c.fill();
            c.fillStyle = "#b4ac9c"; c.fillRect(0, -H * 0.006, W * 0.2, H * 0.003);
            c.fillStyle = "#8c8478"; c.fillRect(W * 0.13, -H * 0.018, W * 0.008, H * 0.014);
            c.fillStyle = "#6a6458"; c.beginPath(); c.ellipse(W * 0.205, 0, W * 0.01, H * 0.007, 0, 0, 7); c.fill();
            c.restore();
            // Beach grass growing up between the slabs.
            [[0.02, 0.862], [0.24, 0.885], [0.3, 0.948], [0.1, 0.93]].forEach(function (g, j) {
                for (let k = 0; k < 7; k++) {
                    c.fillStyle = grassShade(o.grass || "#6a7a3a", rnd(j * 3 + k) * 2);
                    blade(c, W * g[0] + k * W * 0.006, H * g[1], H * (0.025 + rnd(j * 9 + k) * 0.03), (rnd(j * 5 + k) - 0.4) * W * 0.02, W * 0.005);
                }
            });
        },
        sand(c, o) {
            c.fillStyle = o.colour;
            c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.14, H * 0.92, W * 0.26, H); c.lineTo(W * 0.26 + (B - H) * 0.35, B); c.lineTo(0, B); c.fill();
            c.strokeStyle = "rgba(234,244,242,0.4)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.14, H * 0.92, W * 0.26, H); c.stroke();
        },
        boulder(c, o) {
            shore(c, 0.3, "#34342e");
            c.fillStyle = o.colour; c.beginPath(); c.ellipse(W * 0.05, H * 0.98, W * 0.2, H * 0.1, 0, Math.PI, 0); c.fill();
            c.fillStyle = "#5c5c54"; c.beginPath(); c.ellipse(W * 0.2, H, W * 0.1, H * 0.05, 0, Math.PI, 0); c.fill();
        },
        tetrapods(c) {
            // The four-legged concrete blocks piled on Japanese breakwaters.
            shore(c, 0.32, "#46463f");
            c.lineCap = "round";
            for (let i = 0; i < 6; i++) {
                const x = W * 0.28 * rnd(i + 1), y = H * (0.9 + rnd(i + 2) * 0.1), s = W * 0.055;
                c.strokeStyle = i % 2 ? "#7a7a74" : "#5e5e5a"; c.lineWidth = s * 0.45;
                c.save(); c.translate(x, y); c.rotate(rnd(i) * 3); c.beginPath();
                for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; c.moveTo(0, 0); c.lineTo(Math.cos(a) * s, Math.sin(a) * s); }
                c.moveTo(0, 0); c.lineTo(s * 0.2, -s * 0.5);
                c.stroke(); c.restore();
            }
        },
        blackrocks(c) {
            // The end of the jetty you are standing on: big granite blocks
            // in the near corner, dark and wet low down, barnacles and weed
            // at the waterline, and foam where the swell washes in.
            shore(c, 0.4, afterDark("#14191a"));
            const rock = afterDark("#363431"), lit = afterDark(mix("#363431", "#efe4d0", 0.3)), dark = mix(rock, "#080c0e", 0.6);
            const spots = [[0.3, 0.9, 0.07], [0.04, 0.87, 0.09], [0.17, 0.89, 0.08], [0.36, 0.97, 0.08], [0.1, 0.96, 0.12],
                [0.26, 1.0, 0.11], [-0.02, 1.02, 0.11], [0.16, 1.08, 0.13], [0.33, 1.1, 0.12]];
            spots.forEach(function (sp, i) {
                const x = W * sp[0], y = H * sp[1], s = W * sp[2];
                // Foam washing round its foot, where the swell comes in.
                c.fillStyle = "rgba(234,244,242,0.22)"; c.beginPath(); c.ellipse(x + s * 0.1, y + s * 0.28, s * 1.25, s * 0.2, 0, 0, 7); c.fill();
                c.strokeStyle = "rgba(234,244,242,0.6)"; c.lineWidth = Math.max(1.2, s * 0.05);
                c.beginPath(); c.ellipse(x + s * 0.1, y + s * 0.28, s * 1.15, s * 0.16, 0, 0.15, Math.PI - 0.15); c.stroke();
                boulder(c, x, y, s, i + 40, rock, lit, dark);
                // Wet and weedy low down, with a few barnacles.
                c.fillStyle = "rgba(12,24,20,0.55)"; c.beginPath(); c.moveTo(x - s * 0.97, y + s * 0.04); c.lineTo(x + s * 0.92, y + s * 0.04); c.lineTo(x + s * 0.9, y + s * 0.3); c.lineTo(x - s, y + s * 0.3); c.fill();
                c.fillStyle = afterDark("#4a5a2e");
                for (let k = 0; k < 5; k++) c.fillRect(x - s * 0.9 + k * s * 0.38 + rnd(i + k) * s * 0.1, y - s * 0.04, s * 0.1, s * (0.08 + rnd(k + i * 3) * 0.1));
                c.fillStyle = afterDark("#b8b2a2");
                for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x - s * 0.5 + rnd(i * 4 + k) * s * 1.1, y - s * 0.12 - rnd(k + 20) * s * 0.18, Math.max(0.8, s * 0.035), 0, 7); c.fill(); }
            });
            c.lineCap = "butt";
        },
        boatrail(c) {
            // You are standing in a boat: its gunwale across the bottom.
            c.fillStyle = "#e6e2d8"; c.beginPath(); c.moveTo(0, H * 0.9); c.quadraticCurveTo(W * 0.5, H * 0.95, W, H * 0.97); c.lineTo(W, H); c.lineTo(0, H); c.fill();
            c.fillStyle = "#2a5a7a"; c.fillRect(0, H * 0.985, W, H * 0.015);
            // The deck you stand on, down to the bottom under the panel.
            c.fillStyle = "#b8b2a6"; c.fillRect(0, H, W, B - H);
            c.strokeStyle = "#a0a8aa"; c.lineWidth = 3 * K; c.beginPath(); c.moveTo(0, H * 0.87); c.quadraticCurveTo(W * 0.5, H * 0.92, W, H * 0.945); c.stroke();
            c.lineWidth = 2 * K; c.beginPath(); c.moveTo(W * 0.12, H * 0.875); c.lineTo(W * 0.12, H * 0.91); c.moveTo(W * 0.45, H * 0.905); c.lineTo(W * 0.45, H * 0.94); c.stroke();
        },
        boat(c, o) {
            // Your own boat, seen from inside (js/ui/boat-deck.js). Only
            // ever put here by sceneFromBoat (js/game/venue-scene.js).
            if (typeof BoatDeck !== "undefined") BoatDeck.paint(c, W, H, B, o.look, lookTime, o.view);
        },
        frond(c) {
            c.strokeStyle = "#163222"; c.lineWidth = 3; c.lineCap = "round";
            for (let f = 0; f < 3; f++) {
                const sx = -10, sy = H * (0.02 + f * 0.05), ex = W * (0.42 - f * 0.08), ey = H * (0.12 + f * 0.06);
                c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(ex * 0.5, sy - 10, ex, ey); c.stroke();
                c.lineWidth = 2; c.beginPath();
                for (let k = 1; k < 14; k++) {
                    const t = k / 14, x = sx + (ex - sx) * t, y = sy + (ey - sy) * t * t - 6 * Math.sin(Math.PI * t);
                    c.moveTo(x, y); c.lineTo(x + 6, y + 18 * (1 - t * 0.5));
                }
                c.stroke(); c.lineWidth = 3;
            }
        },
        wharf(c) {
            c.fillStyle = "#3a2e22";
            for (let i = 0; i < 4; i++) c.fillRect(W * (0.02 + i * 0.07), H * (0.78 + i * 0.015), W * 0.03, H);
            c.fillStyle = "#4a3a2a"; c.beginPath(); c.moveTo(-5, H * 0.76); c.lineTo(W * 0.3, H * 0.83); c.lineTo(W * 0.3, H * 0.85); c.lineTo(-5, H * 0.79); c.fill();
        },
        pohutukawa(c) {
            c.strokeStyle = "#1a1a12"; c.lineWidth = 6; c.lineCap = "round";
            c.beginPath(); c.moveTo(-10, H * 0.12); c.quadraticCurveTo(W * 0.2, H * 0.06, W * 0.4, H * 0.12); c.stroke();
            for (let i = 0; i < 24; i++) {
                const x = W * 0.42 * rnd(i + 1), y = H * (0.05 + 0.1 * rnd(i + 2));
                c.fillStyle = "#1c3a24"; c.beginPath(); c.ellipse(x, y, 12 + rnd(i) * 10, 6 + rnd(i + 3) * 4, 0, 0, 7); c.fill();
                // Bright red summer flowers: the "New Zealand Christmas tree".
                if (rnd(i + 40) > 0.4) { c.fillStyle = "#c8343a"; c.beginPath(); c.arc(x + 4, y - 2, 3, 0, 7); c.fill(); }
            }
        }
    };

    // ---- Turtles on the log ---------------------------------------------
    // Red-eared sliders basking in a row. Big enough to read as turtles: a
    // domed, patterned shell, legs, and the head stretched up with its
    // yellow stripes. When the "turtles" animal plays they slide off one by
    // one with a plop, and are back next time.
    function turtleSpots(sz) {
        const lh = venue.far.find(function (p) { return p[0] === "log"; });
        if (!lh) return null;
        const lx = W * lh[1].x, ly = waterY(0.08), len = fw() * 0.36;
        const n = venue.turtles.count || 3, spots = [];
        for (let k = 0; k < n; k++) {
            spots.push({ x: lx - len * 0.3 + k * len * 0.26, y: ly - 5 * K + k * len * 0.26 * 0.05 });
        }
        return { spots: spots, waterLine: ly + 3 * K };
    }
    function paintTurtles(sz, slideT, pose) {
        if (!venue.turtles) return;
        const log = turtleSpots(sz);
        if (!log) return;
        if (pose && pose.phase !== "rest") {
            paintTappedTurtles(log, sz, pose);
            return;
        }
        const ly = log.waterLine - 3 * K;
        log.spots.forEach(function (spot, k) {
            let x = spot.x, y = spot.y;
            let tilt = 0, gone = false;
            if (slideT !== null) {
                const start = 0.12 + k * 0.22, p = (slideT - start) / 0.12;
                if (p >= 1) gone = true;
                else if (p > 0) { tilt = p * 0.9; x += p * 10 * sz; y += p * p * 12 * sz; }
                const after = (slideT - start - 0.12) * 4;
                if (after > 0) rings(x + 10 * sz, ly + 2, after, sz, 0.5);
            }
            if (!gone) turtle(x, y, sz * 1.5, tilt);
        });
    }

    // ---- Tapping the turtles (Angel, 2026-10-14) --------------------------
    // js/game/scene-taps.js says what they are doing; this draws it. Each
    // turtle's share of a move is staggered so they go one after another.
    // The one nearest the end of the log (the right) always goes first.
    function stagger(share, k, n, step, length) {
        return Math.max(0, Math.min(1, (share - (n - 1 - k) * step) / length));
    }
    function paintTappedTurtles(log, sz, pose) {
        const n = log.spots.length, s = sz * 1.5, share = pose.share || 0;
        if (pose.phase === "away") return;
        log.spots.forEach(function (spot, k) {
            if (pose.phase === "wiggle") {
                // Rocking side to side, dying away. A second tap rocks them
                // harder and makes them hop a little on the log.
                const hard = pose.strength >= 2, fade = 1 - share;
                const tilt = Math.sin(share * Math.PI * (hard ? 10 : 7) + k * 1.7) * (hard ? 0.32 : 0.16) * fade;
                const hop = hard ? Math.abs(Math.sin(share * Math.PI * 5 + k * 0.9)) * 4 * sz * fade : 0;
                turtle(spot.x, spot.y - hop, s, tilt);
            } else if (pose.phase === "leave") {
                // A hop off the log into the water, a plop, then only head
                // and shell showing as they swim away off the right edge.
                const jump = stagger(share, k, n, 0.07, 0.11);
                const landX = spot.x + 16 * sz;
                if (jump < 1) {
                    const x = spot.x + jump * 16 * sz;
                    const y = spot.y - Math.sin(jump * Math.PI) * 9 * sz + jump * (log.waterLine - spot.y);
                    turtle(x, y, s, jump * 1.3);
                    return;
                }
                const inWater = share - (n - 1 - k) * 0.07 - 0.11;
                rings(landX, log.waterLine, inWater * 7, sz, 0.6);
                const swim = inWater / (1 - (n - 1) * 0.07 - 0.11);
                const x = landX + swim * swim * (W + 40 - landX);
                swimmingTurtle(x, log.waterLine + 2 + k * 2, s, share * 40 + k);
            } else if (pose.phase === "return") {
                // In from the left edge, under the log, then up onto it.
                const swim = stagger(share, k, n, 0.05, 0.6);
                const climb = stagger(share - 0.6, k, n, 0.08, 0.14);
                const below = { x: spot.x - 4 * sz, y: log.waterLine + 2 };
                if (climb <= 0) {
                    const ease = 1 - (1 - swim) * (1 - swim);
                    const x = -30 + ease * (below.x + 30);
                    if (swim > 0) swimmingTurtle(x, below.y + k * 2 * (1 - swim), s, share * 40 + k);
                    return;
                }
                const x = below.x + climb * (spot.x - below.x);
                const y = below.y + (spot.y - below.y) * Math.sin(climb * Math.PI / 2);
                turtle(x, y, s, -0.55 * Math.sin(climb * Math.PI));
            }
        });
    }
    // A turtle swimming: only the top of the shell and the head showing,
    // bobbing a little, with a V of ripples trailing behind it.
    function swimmingTurtle(x, y, s, bob) {
        if (x < -40 || x > W + 40) return;
        ctx.save(); ctx.translate(x, y + Math.sin(bob) * 0.4 * s); ctx.scale(s, s);
        ctx.strokeStyle = "rgba(234,244,242,0.35)"; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-16, -2); ctx.moveTo(-6, 0.6); ctx.lineTo(-16, 3); ctx.stroke();
        ctx.fillStyle = "#3e4a2a"; ctx.beginPath(); ctx.ellipse(0, 0, 6, 2.6, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = "#3a4426"; ctx.beginPath(); ctx.ellipse(7.5, -1.2, 2.2, 1.5, -0.2, 0, 7); ctx.fill();
        ctx.fillStyle = "#d8c048"; ctx.fillRect(6, -1.4, 2.4, 0.6);
        ctx.restore();
    }
    // Where to tap: a box around the turtles on the log, page pixels.
    function turtleTapBox(sz) {
        const log = turtleSpots(sz);
        if (!log) return null;
        const s = sz * 1.5, first = log.spots[0], last = log.spots[log.spots.length - 1];
        return { left: first.x - 11 * s, right: last.x + 15 * s, top: Math.min(first.y, last.y) - 8 * s, bottom: log.waterLine + 3 };
    }
    function turtle(x, y, s, tilt) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
        ctx.fillStyle = "#26301a";
        ctx.fillRect(-6, -1.5, 2.5, 3); ctx.fillRect(3, -1.5, 2.5, 3);
        ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(-11, 0.5); ctx.lineTo(-8, 0.5); ctx.fill();
        // Neck and head stretched up and forward.
        ctx.fillStyle = "#3a4426"; ctx.beginPath(); ctx.moveTo(6, -2); ctx.quadraticCurveTo(9, -5, 11, -6); ctx.lineTo(12, -4); ctx.quadraticCurveTo(9, -2.5, 7, 0); ctx.fill();
        ctx.beginPath(); ctx.ellipse(12, -5.6, 2.6, 1.7, -0.3, 0, 7); ctx.fill();
        ctx.fillStyle = "#d8c048"; ctx.fillRect(8, -4.6, 3, 0.7); ctx.fillStyle = "#c83a2a"; ctx.fillRect(10.6, -5.2, 1.2, 0.8);
        // The domed shell with its plate pattern and a pale rim.
        ctx.fillStyle = "#3e4a2a"; ctx.beginPath(); ctx.ellipse(0, -1, 8, 6, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#7a8450"; ctx.lineWidth = 0.8; ctx.beginPath();
        ctx.moveTo(-3, -1); ctx.lineTo(-2.5, -6.3); ctx.moveTo(3, -1); ctx.lineTo(2.5, -6.3); ctx.moveTo(-7, -3.5); ctx.lineTo(7, -3.5); ctx.stroke();
        ctx.strokeStyle = "#b8a860"; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(8, -1); ctx.stroke();
        ctx.restore();
    }

    // ---- Small things that move all the time (cheap) ----------------------
    const AMBIENT = {
        fireflies(s) {
            for (let i = 0; i < 14; i++) {
                const on = Math.sin(s * (1.3 + rnd(i) * 1.5) + i * 4);
                if (on < 0.3) continue;
                const x = W * rnd(i + 4) + Math.sin(s * 0.4 + i) * 12 * K, y = horizonY - H * 0.12 + rnd(i + 5) * H * 0.2 + Math.cos(s * 0.5 + i) * 8 * K;
                ctx.fillStyle = "rgba(220,240,120," + ((on - 0.3) * 1.2).toFixed(2) + ")";
                ctx.fillRect(x, y, 2.2 * K, 2.2 * K);
            }
        },
        dragonflies(s) {
            const x = W * 0.3 + Math.sin(s * 0.7) * W * 0.2 + Math.sin(s * 3.1) * 8 * K, y = waterY(0.1) + Math.sin(s * 1.9) * 12 * K;
            grow(x, y);
            ctx.strokeStyle = "rgba(40,80,90,0.9)"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.stroke();
            ctx.strokeStyle = "rgba(220,240,240,0.5)"; ctx.beginPath(); const f = Math.sin(s * 60) * 3; ctx.moveTo(x, y); ctx.lineTo(x - 2, y - 5 - f); ctx.moveTo(x, y); ctx.lineTo(x + 2, y - 5 + f); ctx.stroke();
            ctx.restore();
        },
        debris(s) {
            ctx.fillStyle = "rgba(60,46,26,0.9)";
            if (flowsTowardYou()) {
                riverDebris(s);
                return;
            }
            if (venue.water && venue.water.along) {
                // A river running past from left to right: each thing rides
                // the current at its own distance's pace, the same as the
                // ripples and streaks, and grows as it is nearer.
                const loop = W + 80 * K;
                for (let i = 0; i < 3; i++) {
                    const share = 0.1 + i * 0.13, size = 0.75 + share * 1.2;
                    const x = ((s * sceneAlongSpeed(venue.water, share) * K + i * W * 0.37) % loop) - 40 * K;
                    const y = waterY(share) + Math.sin(s * 1.6 + i) * 1.2 * K;
                    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(s * 0.4 + i) * 0.12); ctx.scale(K * size, K * size);
                    floater(i, s);
                    ctx.restore();
                }
                return;
            }
            for (let i = 0; i < 3; i++) {
                const x = ((s * (14 + i * 5) * K + i * W * 0.37) % (W + 60 * K)) - 30 * K, y = waterY(0.12 + i * 0.12) + Math.sin(s * 2 + i) * 1.5 * K;
                ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(s * 0.5 + i) * 0.2); ctx.scale(K, K);
                if (i === 1) { ctx.fillRect(-12, -1.5, 24, 3); ctx.fillRect(4, -5, 1.5, 4); } else { ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, 7); ctx.fill(); }
                ctx.restore();
            }
        },
        mistdrift(s) {
            ctx.fillStyle = "rgba(207,224,214,0.12)";
            for (let i = 0; i < 3; i++) { const x = ((s * 6 + i * W * 0.4) % (W + 200)) - 100; ctx.beginPath(); ctx.ellipse(x, waterY(0.04 + i * 0.03), W * 0.25, 8 * K, 0, 0, 7); ctx.fill(); }
        },
        felucca(s) { sailboat(s, "felucca"); },
        dhow(s) { sailboat(s, "dhow"); },
        canoe(s) {
            const x = ((s * 5 * K) % (W + 80 * K)) - 40 * K, y = waterY(0.08) + Math.sin(s * 1.5) * K;
            grow(x, y);
            ctx.fillStyle = "#2a1e14"; ctx.beginPath(); ctx.ellipse(x, y, 14, 2.4, 0, 0, Math.PI); ctx.fill();
            ctx.fillRect(x - 2, y - 7, 3, 7); ctx.beginPath(); ctx.arc(x - 0.5, y - 8.5, 2, 0, 7); ctx.fill();
            ctx.strokeStyle = "#2a1e14"; ctx.beginPath(); ctx.moveTo(x + 1, y - 5); ctx.lineTo(x + 8 + Math.sin(s * 2) * 2, y + 3); ctx.stroke();
            ctx.restore();
        },
        freighter(s) {
            // A Great Lakes freighter (a "laker"): long and low, with the
            // bridge right at the front and the engine house and funnel at
            // the back. It crosses only the open lake, past the lighthouse,
            // so it never sails through the trees on the far shore.
            const lh = (venue.far || []).find(function (p) { return p[0] === "lighthouse"; });
            const from = lh ? W * lh[1].x + 30 * K : W * 0.05, span = Math.max(W * 0.2, W - from);
            const x = from + ((s * 2.5 * K) % (span + 70 * K)) - 70 * K, y = horizonY - 1;
            ctx.save();
            ctx.beginPath(); ctx.rect(from - 4 * K, 0, W, B); ctx.clip();
            grow(x, y);
            ctx.fillStyle = hazed("#5a2a26", 0.35); ctx.fillRect(x, y - 4, 56, 4);
            ctx.fillStyle = hazed("#2a3436", 0.35); ctx.fillRect(x, y - 1.5, 56, 1.5);
            ctx.fillStyle = hazed("#e8e4da", 0.35);
            ctx.fillRect(x + 50, y - 10, 6, 6); ctx.fillRect(x + 1, y - 8, 9, 4);
            ctx.fillStyle = hazed("#2a3436", 0.35); ctx.fillRect(x + 4, y - 11, 2.5, 3);
            ctx.fillRect(x + 51, y - 8.5, 4, 1);
            ctx.restore();
            ctx.restore();
            // A small sailboat out on the lake too, tacking slowly to and fro.
            const bx = frameX(0.72) + Math.sin(s * 0.05) * fw() * 0.14, by = waterY(0.035) + Math.sin(s * 1.3) * 0.5 * K;
            grow(bx, by);
            ctx.fillStyle = "#e8eaea"; ctx.fillRect(bx - 6, by - 2, 12, 2);
            ctx.beginPath(); ctx.moveTo(bx - 1, by - 3); ctx.lineTo(bx - 1, by - 18); ctx.lineTo(bx - 8, by - 3); ctx.fill();
            ctx.beginPath(); ctx.moveTo(bx + 0.5, by - 3); ctx.lineTo(bx + 0.5, by - 16); ctx.lineTo(bx + 6, by - 3); ctx.fill();
            ctx.restore();
        },
        ferry(s) {
            const x = W - ((s * 4 * K) % (W + 80 * K)), y = waterY(0.06);
            grow(x, y);
            ctx.fillStyle = "#e8e6de"; ctx.fillRect(x, y - 6, 34, 6); ctx.fillRect(x + 6, y - 10, 20, 4);
            ctx.fillStyle = "#2a5a8a"; ctx.fillRect(x, y - 1.5, 34, 1.5);
            ctx.restore();
        },
        beam(s) {
            const lh = (venue.far || []).find(function (p) { return p[0] === "lighthouse"; });
            if (!lh) return;
            const x = W * lh[1].x, y = horizonY - H * 0.006 - H * 0.07 * 1.09, a = Math.sin(s * 0.8);
            ctx.fillStyle = "rgba(230,200,120," + (0.1 + Math.abs(a) * 0.12).toFixed(2) + ")";
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + a * W * 0.5, y - 8 * K); ctx.lineTo(x + a * W * 0.5, y + 8 * K); ctx.fill();
        },
        citylights(s) {
            for (let i = 0; i < 30; i++) {
                if (Math.sin(s * 0.3 + i * 7) < -0.6) continue;
                ctx.fillStyle = i % 5 ? "rgba(240,210,140,0.8)" : "rgba(200,60,60,0.9)";
                ctx.fillRect(W * (0.3 + rnd(i) * 0.7), horizonY - H * 0.04 * rnd(i + 3) - 2 * K, 1.5 * K, 1.5 * K);
            }
        },
        spray(s) {
            // A wave bursting white against the far jetty every few seconds,
            // somewhere new along it each time.
            const o = block("far", "jetty");
            const cycle = s % 3.4;
            if (!o || cycle > 1.6) return;
            const t = cycle / 1.6, where = [0.14, 0.42, 0.26, 0.58, 0.34][Math.floor(s / 3.4) % 5];
            const line = jettyLine(o), p = line.at(where), h = p.crest * 1.8, rise = Math.sin(Math.PI * Math.min(1, t * 1.4));
            // A soft white cloud of spray, spreading as it falls (puffs that
            // overlap, so it is thicker in the middle), and drops thrown out
            // of it in a fan.
            const base = p.y - p.crest * 0.3, puff = "rgba(234,244,242," + (0.22 * (1 - t)).toFixed(2) + ")";
            ctx.fillStyle = puff;
            for (let k = 0; k < 10; k++) {
                const a = -Math.PI * (0.25 + 0.5 * rnd(k + 30)), up = rise * h * (0.2 + 0.55 * rnd(k + 31));
                const r = p.crest * (0.16 + 0.14 * rnd(k + 32)) * (0.8 + t * 0.6);
                ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * up * 0.7, base + Math.sin(a) * up, r, 0, 7); ctx.fill();
            }
            ctx.fillStyle = "rgba(234,244,242," + (0.8 * (1 - t)).toFixed(2) + ")";
            ctx.beginPath();
            for (let k = 0; k < 16; k++) {
                const a = -Math.PI * (0.15 + 0.7 * rnd(k + 3)), reach = h * (0.5 + rnd(k) * 0.7) * rise;
                const px = p.x + Math.cos(a) * reach * 0.7 * (0.5 + t), py = p.y - p.crest * 0.4 + Math.sin(a) * reach, r = Math.max(0.7, p.crest * (0.025 + rnd(k + 8) * 0.05));
                ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, 7);
            }
            ctx.fill();
            // The wash spreading out along the foot of the rocks.
            ctx.strokeStyle = "rgba(234,244,242," + (0.5 * (1 - t)).toFixed(2) + ")"; ctx.lineWidth = Math.max(1, p.crest * 0.1);
            const tip = line.at(1), along = Math.atan2(p.y - tip.y, p.x - tip.x);
            ctx.beginPath(); ctx.ellipse(p.x, p.y + 0.5, p.crest * (0.4 + t * 0.9), p.crest * 0.1, along, 0, Math.PI); ctx.stroke();
        },
        buoy(s) {
            const x = W * 0.3, y = waterY(0.1) + Math.sin(s * 1.6) * 2.5 * K, tilt = Math.sin(s * 1.2) * 0.15;
            ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(K, K);
            ctx.fillStyle = "#d8862a"; ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI); ctx.fill(); ctx.fillRect(-4, -8, 8, 8);
            ctx.fillStyle = "#1a1a1a"; ctx.fillRect(-0.6, -20, 1.2, 12);
            // The red-and-white "diver down" flag that marks the wreck.
            ctx.fillStyle = "#c8343a"; ctx.fillRect(0.6, -20, 8, 6); ctx.strokeStyle = "#eaf4f2"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0.6, -20); ctx.lineTo(8.6, -14); ctx.stroke();
            ctx.restore();
        }
    };

    // Things floating down a river that comes toward you, out of the bend.
    // (Angel, 2026-10-31: three things came down one after another, always
    // the same ones in the same places, every few seconds, like a loop.)
    // Now there are a few "slots", each on its own long cycle; in each
    // cycle a slot sends one thing down at a random moment, or nothing at
    // all some of the time, and what it is, which line it takes and how
    // big it is are rolled fresh each time. All of that comes from the
    // clock, so nothing is stored and every frame agrees with the last.
    const DEBRIS_SLOTS = 3;
    const DEBRIS_SKIP = 0.3;
    function riverDebris(s) {
        const trip = 1 / currentPace();
        const cycle = trip * 1.6;
        for (let slot = 0; slot < DEBRIS_SLOTS; slot++) {
            const clock = s + cycle * slot / DEBRIS_SLOTS + slot * 7.3;
            const round = Math.floor(clock / cycle);
            const seed = slot * 977 + round * 31;
            if (rnd(seed) < DEBRIS_SKIP) continue;
            const startsAt = rnd(seed + 1) * (cycle - trip);
            const into = (clock - round * cycle - startsAt) / trip;
            if (into <= 0 || into >= 1) continue;
            const near = into;
            const kind = rnd(seed + 2);
            const lane = 0.1 + rnd(seed + 3) * 0.8 + Math.sin(s * 0.13 + seed) * 0.015;
            const p = downTheRiver(lane, near), big = (0.8 + rnd(seed + 4) * 0.4) * p.size;
            const spin = (rnd(seed + 5) - 0.5) * 0.6;
            ctx.save(); ctx.globalAlpha = Math.min(1, near / 0.15);
            ctx.translate(p.x, p.y + Math.sin(s * 1.3 + seed) * 1.2 * K * p.size);
            ctx.rotate(spin + Math.sin(s * 0.35 + seed) * 0.1);
            ctx.scale(K * big, K * big);
            if (kind < 0.45) floater(1, s);
            else if (kind < 0.8) floater(2, s);
            else { ctx.fillStyle = "rgba(60,46,26,0.9)"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 2, 0, 0, 7); ctx.ellipse(5, 0.6, 2.6, 1.4, 0.3, 0, 7); ctx.fill(); }
            ctx.restore();
        }
    }

    // One thing floating down a river that runs past (the "debris" above):
    // 0 a clump of water hyacinth torn off the bank, 1 a log with a stub of
    // branch, 2 a palm frond. At 0,0, lying on the water, about 26 across.
    function floater(i, s) {
        // A darker patch of water around it, so it sits IN the water.
        ctx.fillStyle = "rgba(20,14,6,0.25)"; ctx.beginPath(); ctx.ellipse(0, 0.6, 15, 2.6, 0, 0, 7); ctx.fill();
        if (i === 0) {
            ctx.fillStyle = "#2e4a22";
            ctx.beginPath(); ctx.ellipse(0, 0, 11, 2.4, 0, 0, 7); ctx.fill();
            [[-6, -1.6, 3.4], [-1.5, -2.6, 4], [3.5, -2, 3.6], [7.5, -1, 2.6]].forEach(function (l, k) {
                ctx.fillStyle = k % 2 ? "#4a7a32" : "#3c6a2a";
                ctx.beginPath(); ctx.ellipse(l[0], l[1], l[2], l[2] * 0.6, -0.3 + k * 0.25, 0, 7); ctx.fill();
            });
            // Its pale lilac flower.
            ctx.fillStyle = "#b8a0d8"; ctx.beginPath(); ctx.arc(1.5, -5.2, 1.5, 0, 7); ctx.arc(0, -4.6, 1.2, 0, 7); ctx.fill();
        } else if (i === 1) {
            ctx.fillStyle = "#3a2a18"; ctx.beginPath(); ctx.ellipse(0, 0, 13, 1.9, 0, 0, 7); ctx.fill();
            ctx.fillStyle = "#5a4228"; ctx.fillRect(-12, -1.6, 22, 1);
            ctx.fillStyle = "#6a5032"; ctx.beginPath(); ctx.ellipse(12.6, 0, 1, 1.8, 0, 0, 7); ctx.fill();
            ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 1.2; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(4, -1); ctx.lineTo(7, -5.5); ctx.lineTo(9, -6.5); ctx.stroke();
        } else {
            // A leafy branch, snapped off upstream.
            ctx.strokeStyle = "#3a2a18"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(-10, 0.5); ctx.quadraticCurveTo(0, -1, 10, -0.5); ctx.moveTo(-2, -0.5); ctx.lineTo(3, -4); ctx.stroke();
            [[-6, -1, -0.5], [1, -1.5, 0.3], [3, -4.5, -0.8], [8, -1, 0.6]].forEach(function (l, k) {
                leaf(ctx, l[0], l[1], 8, l[2] - Math.PI / 2 * (k % 2 ? -0.3 : 0.3), k % 2 ? "#3a6a2a" : "#2e5422");
            });
        }
    }

    function sailboat(s, kind) {
        const x = ((s * 6 * K) % (W + 120 * K)) - 60 * K, y = waterY(0.05) + Math.sin(s * 1.2) * 0.8 * K;
        grow(x, y);
        if (kind === "felucca") {
            ctx.translate(x, y);
            feluccaBoat(0, 0);
            ctx.restore();
            return;
        }
        ctx.fillStyle = "#3a2a1c"; ctx.beginPath(); ctx.moveTo(x - 14, y - 4); ctx.lineTo(x + 14, y - 4); ctx.lineTo(x + 10, y); ctx.lineTo(x - 11, y); ctx.fill();
        // The slanted triangle (lateen) sail of a felucca or a dhow.
        ctx.fillStyle = kind === "dhow" ? "#e6dcc4" : "#f0ece2";
        ctx.beginPath();
        if (kind === "felucca") { ctx.moveTo(x - 16, y - 6); ctx.lineTo(x + 10, y - 40); ctx.lineTo(x + 6, y - 6); }
        else { ctx.moveTo(x - 10, y - 8); ctx.lineTo(x + 14, y - 30); ctx.quadraticCurveTo(x + 8, y - 16, x + 8, y - 6); }
        ctx.fill();
        ctx.restore();
    }

    // ---- Tap toys (Angel, 2026-10-14) -----------------------------------
    // One thing at each place you can tap, just for fun. The scene's "tap"
    // entry names it; js/game/scene-taps.js keeps count of the taps and
    // says what it is doing (the pose); this draws it. Every toy has:
    //   box(s)          where to tap, in page pixels, or null when it isn't
    //                   in the picture right now (the felucca at night);
    //   paint(pose, s)  drawn every frame - most draw nothing at rest;
    //   hides           a block left out of the saved pictures while the
    //                   toy is busy, because the toy draws it moving;
    //   replacesAmbient the toy draws the place's moving thing itself;
    //   corner          it lives in a near corner, so it is worked out and
    //                   drawn as on a phone (inCorner), like its block;
    //   sounds          what to play: per tap ("1", "2") and for the payoff
    //                   ("leave"), as [sound id, pitch steps, when] - when
    //                   is a share of the payoff's time.
    // s is the scene's clock in seconds. Close-up things are sized by nz().

    function nz() {
        return Math.max(1.5, fw() / 190);
    }
    function lerp(a, b, t) {
        return a + (b - a) * t;
    }
    function clamp01(t) {
        return Math.max(0, Math.min(1, t));
    }
    function easeOut(t) {
        return 1 - (1 - t) * (1 - t);
    }
    // How far out something that pops up on a tap is: up quickly, and
    // back down at the end of the 10 seconds a next tap would count.
    function popped(pose, from) {
        from = from || 1;
        if (pose.phase !== "wiggle" || pose.strength < from) return 0;
        // Already out from an earlier tap: stays out.
        const out = pose.strength > from ? 1 : clamp01(pose.share * 4);
        return Math.min(out, clamp01((1 - (pose.windowShare || 0)) / 0.08));
    }
    function block(layer, name) {
        const found = listOf(venue && venue[layer]).find(function (b) { return Array.isArray(b) && b[0] === name; });
        return found ? (found[1] || {}) : null;
    }
    function box(cx, cy, w, h) {
        return { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 };
    }
    function splash(x, y, age, size) {
        rings(x, y, age, size, 0.6);
        if (age < 0.5) {
            ctx.fillStyle = "rgba(234,244,242," + (0.8 * (1 - age * 2)).toFixed(2) + ")";
            for (let k = 0; k < 5; k++) {
                const a = -Math.PI * (0.2 + k * 0.15), r = age * 30 * size;
                ctx.fillRect(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8 + age * age * 40 * size, 1.6 * size, 1.6 * size);
            }
        }
    }

    // -- A frog: the bullfrog in River Bend's grass, the little poison dart
    //    frog on the Amazon lily pads. Side-on, nose to the right (a
    //    negative s turns it to face left). leap 0 sits, 1 is stretched
    //    out mid-jump. spots: the poison dart frog's spot colour, or null
    //    for a bullfrog (cream belly, ear drum, dark mottling). puff 0..1
    //    blows the throat out in a croak.
    function frog(x, y, s, leap, colour, spots, puff) {
        const dark = mix(colour, "#0c1408", 0.45), light = mix(colour, "#c8dc88", 0.35);
        const belly = spots ? mix(colour, "#0c1408", 0.3) : "#d6cc8c";
        // A blue poison dart frog's legs are a deeper blue than its back.
        const limb = spots ? mix(colour, "#101c60", 0.45) : colour;
        ctx.save(); ctx.translate(x, y); ctx.scale(s, Math.abs(s)); ctx.rotate(-leap * 0.22);
        // A webbed back foot: three long toes with skin between, from the
        // heel (0, 0) out along angle a.
        function foot(fx, fy, a, len) {
            ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
            if (spots) {
                // A poison dart frog's toes: thin, no webbing, each ending
                // in a round sticky pad.
                ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.45; ctx.beginPath();
                [-0.9, 0, 0.9].forEach(function (d) { ctx.moveTo(0, 0); ctx.lineTo(len * 0.9, d); });
                ctx.stroke(); ctx.beginPath();
                [-0.9, 0, 0.9].forEach(function (d) { ctx.moveTo(len * 0.9 + 0.5, d); ctx.arc(len * 0.9, d, 0.5, 0, 7); });
                ctx.fill(); ctx.restore();
                return;
            }
            ctx.beginPath();
            ctx.moveTo(0, -0.45); ctx.lineTo(len, -1.15); ctx.lineTo(len * 0.82, -0.3); ctx.lineTo(len * 1.08, 0.15);
            ctx.lineTo(len * 0.82, 0.55); ctx.lineTo(len, 1.25); ctx.lineTo(0, 0.45); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        // The far back leg, just peeking out behind, in shadow.
        ctx.fillStyle = dark;
        if (leap > 0) {
            ctx.beginPath(); ctx.ellipse(-6.5 - leap * 2, 0.4 + leap * 0.6, 3.4 + leap, 0.9, 0.12, 0, 7); ctx.fill();
            foot(-9.5 - leap * 4, 1.0 + leap * 0.9, Math.PI + 0.1, 3.4);
        } else {
            foot(-3.4, 2.1, -0.1, 4.6);
        }
        // Body: a hump over the hips, sloping down to a broad flat head.
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(6.7, -2.3);
        ctx.quadraticCurveTo(6.3, -0.8, 4.2, -0.5);
        ctx.quadraticCurveTo(1, 1.6, -3, 1.1);
        ctx.quadraticCurveTo(-6.1, 0.3, -5.7, -1.8);
        ctx.quadraticCurveTo(-4.9, -4.7, -1, -4.5);
        ctx.quadraticCurveTo(2.5, -4.7, 4.4, -3.9);
        ctx.quadraticCurveTo(6.5, -3.3, 6.7, -2.3);
        ctx.closePath(); ctx.fill();
        ctx.save(); ctx.clip();
        // Pale belly and lip, a sunlit back, and the bullfrog's blotches.
        ctx.fillStyle = belly; ctx.beginPath(); ctx.ellipse(0.8, 1.3, 6.2, 2.1, -0.08, 0, 7); ctx.fill();
        ctx.fillStyle = light; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.ellipse(-0.6, -4.1, 4.6, 1.1, 0.02, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(5.2, -2.6, 1.8, 0.9, -0.2, 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
        if (!spots) {
            ctx.fillStyle = dark; ctx.globalAlpha = 0.5;
            [[-3.6, -2.6, 1.0, 0.7], [-1.4, -3.3, 0.8, 0.55], [-2.2, -1.2, 0.7, 0.5], [0.4, -2.0, 0.6, 0.45], [-4.4, -0.8, 0.6, 0.45]].forEach(function (b) {
                ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0.3, 0, 7); ctx.fill();
            });
            ctx.globalAlpha = 1;
        }
        ctx.restore();
        if (spots) {
            ctx.fillStyle = spots;
            [[-3.4, -2.4, 0.9], [-1, -3.4, 0.75], [1.2, -2.3, 0.6], [-1.8, -0.9, 0.7], [-4.6, -0.4, 0.55], [3.3, -3.9, 0.45]].forEach(function (p) {
                ctx.beginPath(); ctx.arc(p[0], p[1], p[2], 0, 7); ctx.fill();
            });
        }
        // The throat blowing out in a croak.
        if (puff > 0) {
            ctx.fillStyle = mix(belly, "#fff8d8", 0.25);
            ctx.beginPath(); ctx.ellipse(4.3, -0.2 + puff * 0.5, 1.4 + puff * 1.4, 0.8 + puff * 1.2, 0, 0, 7); ctx.fill();
        }
        ctx.strokeStyle = dark; ctx.lineCap = "round"; ctx.lineWidth = 0.3;
        // Mouth line, and the ridge that curls round behind the ear drum.
        ctx.beginPath(); ctx.moveTo(6.6, -2.2); ctx.quadraticCurveTo(5.2, -1.6, 3.4, -1.9); ctx.stroke();
        if (!spots) {
            ctx.beginPath(); ctx.moveTo(3.6, -4.1); ctx.quadraticCurveTo(1.2, -3.8, 1.4, -1.6); ctx.stroke();
            // The big round ear drum behind the eye.
            ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(2.6, -2.6, 0.95, 0, 7); ctx.fill();
            ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(2.6, -2.6, 0.5, 0, 7); ctx.fill();
        }
        ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(6.1, -3.0, 0.22, 0, 7); ctx.fill();
        // The near back leg: thigh, shin folded back under it and a long
        // webbed foot when sitting; kicked straight out behind in a leap.
        ctx.fillStyle = limb; ctx.strokeStyle = dark; ctx.lineWidth = 0.25;
        if (leap > 0) {
            ctx.beginPath(); ctx.ellipse(-5.6 - leap, -0.4 + leap * 0.4, 3.0, 1.5, 0.15, 0, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(-9.2 - leap * 2.6, 0.4 + leap * 0.9, 2.8 + leap * 0.6, 0.8, 0.1, 0, 7); ctx.fill();
            ctx.fillStyle = dark; foot(-11.6 - leap * 3.6, 0.8 + leap * 1.1, Math.PI + 0.2, 3.8);
        } else {
            ctx.fillStyle = limb;
            foot(-4.6, 2.3, -0.06, 5.6);
            ctx.beginPath(); ctx.ellipse(-2.8, 1.5, 2.6, 0.8, 0.18, 0, 7); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.ellipse(-2.9, 0, 3.1, 2.0, 0.22, 0, 7); ctx.fill(); ctx.stroke();
        }
        if (!spots && leap === 0) {
            // Dark bands across the thigh.
            ctx.save(); ctx.beginPath(); ctx.ellipse(-2.9, 0, 3.1, 2.0, 0.22, 0, 7); ctx.clip();
            ctx.fillStyle = dark; ctx.globalAlpha = 0.4;
            [-4.2, -2.4, -0.6].forEach(function (bx) { ctx.beginPath(); ctx.ellipse(bx, 0, 0.35, 2.4, 0.5, 0, 7); ctx.fill(); });
            ctx.restore();
        }
        // Front leg: down from the shoulder to splayed fingers (reaching
        // forward in a leap).
        ctx.strokeStyle = limb; ctx.lineWidth = 1.0; ctx.beginPath();
        const hand = leap > 0 ? [6.4 + leap, 0.9] : [4.4, 2.2];
        ctx.moveTo(2.8, -0.9); ctx.quadraticCurveTo(3.0 + leap * 2, 1.2, hand[0], hand[1]); ctx.stroke();
        ctx.lineWidth = 0.4; ctx.beginPath();
        [-0.5, 0, 0.5].forEach(function (a) { ctx.moveTo(hand[0], hand[1]); ctx.lineTo(hand[0] + Math.cos(a) * 1.1, hand[1] + Math.sin(a) * 0.5 + 0.15); });
        ctx.stroke();
        if (spots) {
            ctx.fillStyle = limb; ctx.beginPath();
            [-0.5, 0, 0.5].forEach(function (a) { const px = hand[0] + Math.cos(a) * 1.2, py = hand[1] + Math.sin(a) * 0.5 + 0.15; ctx.moveTo(px + 0.4, py); ctx.arc(px, py, 0.4, 0, 7); });
            ctx.fill();
        }
        // A bulging eye on top of the head: gold with a sideways pupil (all
        // dark for the poison dart frog), and a glint.
        ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(4.1, -4.0, 1.45, 0, 7); ctx.fill();
        ctx.fillStyle = spots ? "#0c0c10" : "#c8a032"; ctx.beginPath(); ctx.arc(4.25, -4.2, 1.05, 0, 7); ctx.fill();
        if (!spots) { ctx.fillStyle = "#101408"; ctx.beginPath(); ctx.ellipse(4.3, -4.2, 0.72, 0.36, 0, 0, 7); ctx.fill(); }
        ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.beginPath(); ctx.arc(4.65, -4.6, 0.28, 0, 7); ctx.fill();
        ctx.restore();
    }

    // -- A crab: eyes on stalks, a wide body, legs either side, one big claw.
    function crab(x, y, s, out, wave, walk, colour) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineWidth = 0.9; ctx.lineCap = "round";
        const rise = (1 - out) * 6;
        // Eye stalks.
        const base = Math.min(-3 + rise, 0.5), tip = -6 + rise * 0.6;
        ctx.beginPath(); ctx.moveTo(-1.4, base); ctx.lineTo(-1.8, tip); ctx.moveTo(1.4, base); ctx.lineTo(1.8, tip); ctx.stroke();
        ctx.fillStyle = "#101010"; ctx.beginPath(); ctx.arc(-1.8, tip - 0.4, 0.9, 0, 7); ctx.arc(1.8, tip - 0.4, 0.9, 0, 7); ctx.fill();
        if (out > 0.3) {
            ctx.fillStyle = colour;
            ctx.beginPath(); ctx.ellipse(0, -1.5 + rise, 4.6, 2.6, 0, 0, 7); ctx.fill();
            ctx.beginPath();
            for (let k = 0; k < 3; k++) {
                const step = Math.sin(walk * 20 + k * 2) * 0.8;
                ctx.moveTo(-3.6, -1 + rise + k * 0.8); ctx.lineTo(-6.4, 1 + rise + k * 0.6 + step);
                ctx.moveTo(3.6, -1 + rise + k * 0.8); ctx.lineTo(6.4, 1 + rise + k * 0.6 - step);
            }
            ctx.stroke();
            // The big claw, waving.
            const a = -0.6 - Math.abs(Math.sin(wave * Math.PI * 4)) * 0.9 * (wave > 0 ? 1 : 0);
            ctx.save(); ctx.translate(4, -2.4 + rise); ctx.rotate(a);
            ctx.beginPath(); ctx.ellipse(2.6, 0, 2.6, 1.6, 0, 0, 7); ctx.fill(); ctx.restore();
        }
        ctx.restore();
    }

    // -- A cat, side-on, nose to the left. stretch pulls it long and low.
    function cat(x, y, s, stretch, walk, blink) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.fillStyle = "#c8844a"; ctx.strokeStyle = "#c8844a"; ctx.lineCap = "round";
        const len = 7 + stretch * 3, low = stretch * 1.5;
        ctx.lineWidth = 1.4; ctx.beginPath();
        for (let k = 0; k < 2; k++) {
            const sw = Math.sin(walk * 14 + k * Math.PI) * 1.4;
            ctx.moveTo(-len * 0.6 + k * 1.2, -1); ctx.lineTo(-len * 0.6 + k * 1.2 + sw, 3);
            ctx.moveTo(len * 0.5 - k * 1.2, -1); ctx.lineTo(len * 0.5 - k * 1.2 - sw, 3);
        }
        ctx.stroke();
        ctx.beginPath(); ctx.ellipse(0, -2 + low, len, 3, 0, 0, 7); ctx.fill();
        ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(len - 1, -3 + low); ctx.quadraticCurveTo(len + 4, -6, len + 2, -10 + Math.sin(walk * 6) * 1.5); ctx.stroke();
        catHead(-len - 1, -5 + low * 1.5, blink);
        ctx.restore();
    }
    function catHead(x, y, blink) {
        ctx.fillStyle = "#c8844a";
        ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 3, y - 1.6); ctx.lineTo(x - 2.4, y - 5.4); ctx.lineTo(x - 0.6, y - 3); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + 0.6, y - 3); ctx.lineTo(x + 2.4, y - 5.4); ctx.lineTo(x + 3, y - 1.6); ctx.fill();
        ctx.fillStyle = "#2a3a1a";
        const eye = blink ? 0.25 : 1;
        ctx.beginPath(); ctx.ellipse(x - 1.3, y - 0.4, 0.6, 0.9 * eye, 0, 0, 7); ctx.ellipse(x + 1.3, y - 0.4, 0.6, 0.9 * eye, 0, 0, 7); ctx.fill();
    }

    // -- A brown pelican: big bill, short legs. Nose to the left.
    function pelican(x, y, s, flap, tilt) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt || 0); ctx.scale(s, s);
        ctx.fillStyle = "#6a5a4a";
        ctx.beginPath(); ctx.ellipse(0, 0, 6, 3.4, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-5, -4, 1.4, 3, 0.3, 0, 7); ctx.fill();
        ctx.fillStyle = "#e8e2d0"; ctx.beginPath(); ctx.arc(-5.6, -6.6, 2, 0, 7); ctx.fill();
        ctx.fillStyle = "#c8a050"; ctx.beginPath(); ctx.moveTo(-7, -7); ctx.lineTo(-15, -4.4); ctx.lineTo(-7, -5.4); ctx.fill();
        if (flap !== null) {
            ctx.fillStyle = "#5a4a3c";
            ctx.beginPath(); ctx.moveTo(-2, -1); ctx.quadraticCurveTo(2, -8 - flap * 8, 9, -6 - flap * 10); ctx.lineTo(4, 0); ctx.fill();
        }
        ctx.restore();
    }

    // -- A gull standing on the boat rail. Nose to the left.
    function gull(x, y, s, beakOpen, flap) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.strokeStyle = "#d8a040"; ctx.lineWidth = 0.8;
        if (flap === null) { ctx.beginPath(); ctx.moveTo(-0.5, 0); ctx.lineTo(-0.5, 3); ctx.moveTo(1.5, 0); ctx.lineTo(1.5, 3); ctx.stroke(); }
        ctx.fillStyle = "#f0f0ea"; ctx.beginPath(); ctx.ellipse(0, -1.5, 5, 2.6, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(-4.4, -4, 2, 0, 7); ctx.fill();
        ctx.fillStyle = "#8a96a0";
        if (flap === null) { ctx.beginPath(); ctx.ellipse(1.4, -2.2, 4, 1.6, -0.1, 0, 7); ctx.fill(); }
        else { ctx.beginPath(); ctx.moveTo(-1, -2); ctx.quadraticCurveTo(2, -8 - flap * 6, 8, -6 - flap * 8); ctx.lineTo(3, -1); ctx.fill(); }
        ctx.fillStyle = "#101010"; ctx.beginPath(); ctx.arc(-4.9, -4.4, 0.5, 0, 7); ctx.fill();
        ctx.fillStyle = "#e0b040"; ctx.beginPath();
        ctx.moveTo(-6, -4.2); ctx.lineTo(-9, -4.4 - beakOpen * 1.4); ctx.lineTo(-6, -3.6); ctx.lineTo(-9, -3.4 + beakOpen * 1.4); ctx.lineTo(-6, -3.2); ctx.fill();
        ctx.restore();
    }

    // -- A New Zealand fur seal. Nose to the right.
    function seal(x, y, s, lying, breathe) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(lying ? 0 : -0.25); ctx.scale(s, s);
        ctx.fillStyle = "#4a4038";
        ctx.beginPath(); ctx.ellipse(0, -2.4 - breathe * 0.4, 9, 3 + breathe * 0.4, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(8.4, lying ? -3 : -5, 2.6, 2.2, 0, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(-12, -0.4); ctx.lineTo(-8, -0.4); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(4.5, 0.6); ctx.lineTo(1, 0.6); ctx.fill();
        ctx.fillStyle = "#101010"; ctx.beginPath(); ctx.arc(9.4, lying ? -3.6 : -5.6, 0.5, 0, 7); ctx.fill();
        ctx.restore();
    }

    // How much bigger the felucca is drawn than the other little boats
    // (Angel, 2026-10-30: the Nile's background details were too small).
    const FELUCCA_SIZE = 1.35;

    // A felucca, the Nile's sailing boat, at (0, 0) where its keel meets
    // the water: a wooden hull with a painted stripe, a short mast, and the
    // big slanted (lateen) sail hung from a long yard, with seams. flutter
    // makes the sail ripple; sailor (a clock in seconds, or 0 for none)
    // puts a waving sailor at the back.
    function feluccaBoat(flutter, sailor) {
        ctx.save();
        ctx.scale(FELUCCA_SIZE, FELUCCA_SIZE);
        const night = lookTime === "night";
        // Its shadow on the water.
        ctx.fillStyle = "rgba(10,14,8,0.3)";
        ctx.beginPath(); ctx.ellipse(0, 1, 16, 2, 0, 0, 7); ctx.fill();
        // The hull, its bow curving up at the front (right).
        ctx.fillStyle = night ? "#2a2018" : "#5a3a22";
        ctx.beginPath(); ctx.moveTo(-15, -5); ctx.lineTo(13, -5); ctx.quadraticCurveTo(17, -6, 18, -9);
        ctx.quadraticCurveTo(15, 0, 9, 0); ctx.lineTo(-11, 0); ctx.quadraticCurveTo(-14, -1, -15, -5); ctx.fill();
        ctx.fillStyle = night ? "#2a3a48" : "#2a6a9a";
        ctx.fillRect(-14, -4.4, 28, 1.4);
        // The mast and the long yard the sail hangs from.
        ctx.strokeStyle = night ? "#1a140e" : "#3a2a1c"; ctx.lineCap = "round";
        ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(3, -5); ctx.lineTo(3, -28); ctx.stroke();
        ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-18, -5); ctx.lineTo(12 + flutter, -45 + Math.abs(flutter) * 0.5); ctx.stroke();
        // The sail, bellied out a little.
        ctx.fillStyle = night ? "#8a8c88" : "#f2ede0";
        ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(11 + flutter, -43 + Math.abs(flutter) * 0.5);
        ctx.quadraticCurveTo(10 + flutter * 1.5, -22, 6, -6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(120,100,70,0.18)";
        ctx.beginPath(); ctx.moveTo(6, -6); ctx.quadraticCurveTo(10 + flutter * 1.5, -22, 11 + flutter, -43); ctx.lineTo(4, -12); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(120,100,70,0.35)"; ctx.lineWidth = 0.5;
        ctx.beginPath();
        for (let k = 1; k < 4; k++) { ctx.moveTo(-16 + k * 5.5, -6); ctx.lineTo(-16 + k * 6.8 + flutter * k * 0.2, -6 - k * 9.5); }
        ctx.stroke();
        if (sailor) {
            // The sailor at the back of the boat, waving.
            ctx.fillStyle = "#3a2a1c";
            ctx.fillRect(9, -10, 2.4, 6); ctx.beginPath(); ctx.arc(10.2, -11.6, 1.8, 0, 7); ctx.fill();
            ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 1.2; ctx.lineCap = "round"; ctx.beginPath();
            ctx.moveTo(11, -9); ctx.lineTo(14 + Math.sin(sailor * 18) * 2.5, -15); ctx.stroke();
        }
        ctx.restore();
    }

    // The boat for the felucca toy: the same shape the ambient one has.
    function sailboatAt(x, y, kind, flutter, facing, sailor) {
        ctx.save(); ctx.translate(x, y); ctx.scale(facing * K, K);
        if (kind === "felucca") {
            feluccaBoat(flutter, sailor);
            ctx.restore();
            return;
        }
        ctx.fillStyle = "#3a2a1c"; ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(14, -4); ctx.lineTo(10, 0); ctx.lineTo(-11, 0); ctx.fill();
        ctx.fillStyle = kind === "dhow" ? "#e6dcc4" : "#f0ece2";
        ctx.beginPath(); ctx.moveTo(-16, -6); ctx.lineTo(10 + flutter, -40 + Math.abs(flutter) * 0.5); ctx.quadraticCurveTo(8 + flutter * 1.5, -22, 6, -6); ctx.fill();
        if (sailor) {
            // The sailor at the back of the boat, waving.
            ctx.fillStyle = "#3a2a1c";
            ctx.fillRect(9, -10, 2.4, 6); ctx.beginPath(); ctx.arc(10.2, -11.6, 1.8, 0, 7); ctx.fill();
            ctx.strokeStyle = "#3a2a1c"; ctx.lineWidth = 1.2; ctx.lineCap = "round"; ctx.beginPath();
            ctx.moveTo(11, -9); ctx.lineTo(14 + Math.sin(sailor * 18) * 2.5, -15); ctx.stroke();
        }
        ctx.restore();
    }
    function feluccaX(s) {
        return ((s * 6 * K) % (W + 120 * K)) - 60 * K;
    }

    // Where the Amazon lily pads are (the same numbers lilypads() uses).
    // The first is the big one the frog lives on.
    function lilyPads() {
        return [[0.2, 0.9, 0.11], [0.06, 0.96, 0.09], [0.04, 0.82, 0.055], [0.13, 0.8, 0.04], [0.33, 0.96, 0.05]].map(function (p) {
            return { x: W * p[0], y: H * p[1], r: W * p[2] };
        });
    }
    function lilyPad(p, dy) {
        victoriaPad(ctx, p, dy);
    }

    // A soft shadow on the pad under the frog, so it sits ON it.
    function frogShadow(x, y, s) {
        ctx.fillStyle = "rgba(10,24,8,0.35)"; ctx.beginPath(); ctx.ellipse(x, y + 1.5, 7 * s, 1.6 * s, 0, 0, 7); ctx.fill();
    }

    // Petals falling from the pohutukawa: n of them, through share t.
    function petals(n, t, seed) {
        ctx.fillStyle = "#c8343a";
        for (let i = 0; i < n; i++) {
            const start = rnd(i + seed) * 0.4, p = (t - start) / 0.6;
            if (p <= 0 || p >= 1) continue;
            const x = W * 0.42 * rnd(i + seed + 7) + Math.sin(p * 9 + i) * 8, y = H * (0.08 + rnd(i + seed + 3) * 0.06) + p * H * 0.35;
            ctx.globalAlpha = 1 - p * 0.8;
            ctx.beginPath(); ctx.ellipse(x, y, 2.2, 1.2, p * 6 + i, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    const TOYS = {
        turtles: {
            // The turtles on the log (Cypress Creek). Sitting still they are
            // part of the saved background picture.
            hides: "turtles",
            box(s, sz) { return venue.turtles ? turtleTapBox(sz) : null; },
            paint(pose, s, sz) {
                const log = venue.turtles && turtleSpots(sz);
                if (log && pose.phase !== "rest") paintTappedTurtles(log, sz, pose);
            },
            sounds: { leave: [["bait_splash", 5, 0.11], ["bait_splash", 7, 0.18], ["bait_splash", 9, 0.25]] }
        },

        frog: {
            corner: true,
            // River Bend: a bullfrog in the grass at your feet. Tap the grass:
            // it rustles, then the frog pokes up and croaks, then it leaps
            // into the river. It swims back to the grass a minute later.
            box() { return block("near", "grass") ? box(W * 0.12, H * 0.92, W * 0.24, H * 0.16) : null; },
            paint(pose, s) {
                const n = nz(), fx = W * 0.1, fy = H * 0.95, land = { x: W * 0.34, y: H * 0.86 };
                const grass = (block("near", "grass") || {}).colour || "#2a4a2a", green = "#56762e";
                if (pose.phase === "wiggle") {
                    const up = popped(pose, 2), fade = 1 - pose.share;
                    if (up > 0) {
                        // The croak: the throat puffing out.
                        const puff = Math.max(0, Math.sin(pose.share * Math.PI * 4)) * (pose.share < 1 ? 1 : 0);
                        frog(fx, fy - 3 * n + (1 - up) * 12 * n, 1.8 * n, 0, green, null, puff);
                    }
                    // The grass rustling, in front of the frog so it pokes
                    // up out of it.
                    for (let i = 0; i < 11; i++) {
                        const x = fx - 16 * n + i * 3.4 * n, b = fy + (5 + rnd(i + 30) * 3) * n;
                        const h = (6 + rnd(i) * 6) * n, lean = (rnd(i + 11) - 0.5) * 4 * n + Math.sin(s * 40 + i) * 5 * n * fade;
                        ctx.fillStyle = i % 3 ? grassShade(grass, 2) : grassShade(grass, 1);
                        blade(ctx, x, b, h, lean, 0.9 * n);
                    }
                } else if (pose.phase === "leave") {
                    const jump = clamp01(pose.share / 0.4);
                    if (jump < 1) {
                        frog(lerp(fx, land.x, jump), lerp(fy - 3 * n, land.y, jump) - Math.sin(jump * Math.PI) * H * 0.08, 1.8 * n, 1, green, null);
                    } else {
                        splash(land.x, land.y, (pose.share - 0.4) * 5, n);
                    }
                } else if (pose.phase === "return") {
                    const swim = clamp01(pose.share / 0.7), hop = clamp01((pose.share - 0.7) / 0.3);
                    if (hop <= 0) {
                        // Swimming home: just the head and two eyes above water.
                        const x = lerp(land.x, fx + 8 * n, easeOut(swim)), y = lerp(land.y, fy - 2 * n, swim);
                        ctx.fillStyle = green; ctx.beginPath(); ctx.ellipse(x, y, 3.4 * n, 1.5 * n, 0, Math.PI, 0); ctx.fill();
                        ctx.beginPath(); ctx.arc(x - 1.3 * n, y - 1.3 * n, 0.9 * n, 0, 7); ctx.arc(x + 0.9 * n, y - 1.3 * n, 0.9 * n, 0, 7); ctx.fill();
                        ctx.fillStyle = "#c8a032"; ctx.beginPath(); ctx.arc(x - 1.5 * n, y - 1.5 * n, 0.5 * n, 0, 7); ctx.fill();
                        rings(x + 4 * n, y, (s * 1.5) % 1.5, n * 0.7, 0.3);
                    } else if (hop < 1) {
                        frog(lerp(fx + 8 * n, fx, hop), fy - Math.sin(hop * Math.PI) * 10 * n + hop * 4 * n, -1.8 * n, 1 - hop, green, null);
                    }
                }
            },
            // The grass rustles at each tap; the second brings two deep
            // bullfrog croaks, one with each puff of its throat; the leap
            // ends in a proper splash (Angel, 2026-10-31: the old croak
            // was the nibble played low and sounded thin).
            sounds: {
                "1": [["grass_rustle", 0, 0]],
                "2": [["grass_rustle", 1, 0], ["frog_croak", 0, 0.05], ["frog_croak", -1, 0.55]],
                leave: [["grass_rustle", 2, 0], ["frog_splash", 0, 0.4]]
            }
        },

        felucca: {
            // The Nile: the felucca sailing past. Tap it: the sail ripples,
            // then the sailor waves, then the boat turns about and sails
            // off the other way. It comes back round a minute later.
            replacesAmbient: true,
            box(s) {
                if (!venue.ambient || venue.ambient[lookTime] !== "felucca") return null;
                const x = feluccaX(s), y = waterY(0.05);
                const k = K * FELUCCA_SIZE;
                return { left: x - 18 * k, right: x + 18 * k, top: y - 45 * k, bottom: y + 2 * k };
            },
            paint(pose, s) {
                if (!venue.ambient || venue.ambient[lookTime] !== "felucca" || pose.phase === "rest") return;
                const y = waterY(0.05) + Math.sin(s * 1.2) * 0.8;
                if (pose.phase === "wiggle") {
                    const fade = 1 - pose.share;
                    sailboatAt(feluccaX(s), y, "felucca", Math.sin(s * 30) * 3 * fade, 1, popped(pose, 2) > 0.5 ? s : 0);
                } else if (pose.phase === "leave") {
                    // Where it was when the payoff started, then turn and go.
                    const x0 = feluccaX(s - (pose.ms || 0) / 1000), turn = clamp01(pose.share / 0.25);
                    const go = clamp01((pose.share - 0.25) / 0.75);
                    sailboatAt(x0 - go * go * (x0 + 80 * K), y, "felucca", 0, Math.cos(turn * Math.PI), go > 0 ? s : 0);
                } else if (pose.phase === "return") {
                    sailboatAt(lerp(-60 * K, feluccaX(s), easeOut(pose.share)), y, "felucca", 0, 1, 0);
                }
            }
        },

        lilyfrog: {
            corner: true,
            // The Amazon: a little poison dart frog on the giant lily pads.
            // Tap the pads: one bobs, then the frog climbs onto it, then it
            // hops pad to pad and off the edge. A minute later it hops back.
            // The frog sits on the big pad all the time, bright blue with
            // black spots so it stands out, its throat pulsing now and then.
            // First tap: the pad bobs and it hops in place. Second: it
            // turns to face you and croaks.
            box() {
                if (!block("near", "lilypads")) return null;
                const home = lilyPads()[0];
                return box(home.x, home.y - home.r * 0.2, home.r * 2, home.r * 0.9);
            },
            paint(pose, s) {
                if (pose.phase === "away") return;
                const pads = lilyPads(), n = nz(), size = 1.25 * n;
                const home = pads[0], seat = { x: home.x + home.r * 0.1, y: home.y };
                const path = pads.slice().sort(function (a, b) { return b.x - a.x; }).filter(function (p) { return p.x <= home.x && p !== home; });
                const stops = [seat].concat(path).concat([{ x: -20, y: home.y, r: 0 }]);
                const blue = dimmed("#2f86e8"), spot = "#0c1018";
                if (pose.phase === "rest") {
                    const puff = Math.max(0, Math.sin(s * 1.3) - 0.85) / 0.15;
                    frogShadow(seat.x, seat.y, size);
                    frog(seat.x, seat.y - 1, size, 0, blue, spot, puff);
                    return;
                }
                if (pose.phase === "wiggle") {
                    const bob = Math.sin(pose.share * Math.PI * 6) * 2.5 * (1 - pose.share);
                    lilyPad(home, bob);
                    if (pose.share < 1) rings(home.x, home.y + 2, pose.share * 3, n, 0.4);
                    const turned = pose.strength >= 2;
                    const hop = turned ? 0 : Math.sin(Math.PI * clamp01(pose.share * 2.5));
                    const puff = turned ? Math.max(0, Math.sin(pose.share * Math.PI * 5)) : 0;
                    frogShadow(seat.x, seat.y + bob, size * (1 - hop * 0.3));
                    frog(seat.x, seat.y - 1 + bob - hop * 9 * n, (turned ? -1 : 1) * size, hop * 0.6, blue, spot, puff);
                } else {
                    // Hop along the stops (back the other way to come home).
                    const list = pose.phase === "leave" ? stops : stops.slice().reverse();
                    const hops = list.length - 1, at = Math.min(hops - 0.0001, pose.share * hops);
                    const k = Math.floor(at), t = at - k, a = list[k], b = list[k + 1];
                    const x = lerp(a.x, b.x, t), y = lerp(a.y, b.y, t) - 2 - Math.sin(t * Math.PI) * 14 * n;
                    // Facing the way it hops.
                    frog(x, y, (b.x < a.x ? -1 : 1) * size, Math.sin(t * Math.PI), blue, spot);
                }
            },
            sounds: { leave: [["nibble", 10, 0.1], ["nibble", 11, 0.4], ["nibble", 12, 0.7]] }
        },

        crab: {
            corner: true,
            // The Caspian: a crab under the sand. Tap its hole: eyes pop up,
            // then it climbs out and waves a claw, then it scuttles off the
            // edge. It comes back to its hole a minute later.
            box() { return block("near", "sand") ? box(W * 0.11, H * 0.94, Math.max(44, W * 0.16), H * 0.12) : null; },
            paint(pose, s) { crabToy(pose, s, "#8a5236", false); },
            sounds: { "1": [["ui_tick", -12, 0]] }
        },
        ghostcrab: {
            corner: true,
            // Mozambique: a pale ghost crab. Same as the Caspian crab, but it
            // races across the sand into another hole instead of leaving.
            box() { return block("near", "sand") ? box(W * 0.11, H * 0.94, Math.max(44, W * 0.16), H * 0.12) : null; },
            paint(pose, s) { crabToy(pose, s, "#e8dcc0", true); },
            sounds: { "1": [["ui_tick", -10, 0]] }
        },

        lighthouse: {
            // Lake Erie: tap the lighthouse. The lamp blinks, then blinks
            // twice with a foghorn, then the beam sweeps right across the
            // water, even in daytime.
            box() {
                const o = block("far", "lighthouse");
                if (!o) return null;
                const x = W * o.x, base = horizonY - H * 0.006, h = H * 0.07;
                return { left: x - h * 0.2, right: x + h * 0.2, top: base - h * 1.35, bottom: base };
            },
            paint(pose) {
                const o = block("far", "lighthouse");
                if (!o || pose.phase === "rest" || pose.phase === "away" || pose.phase === "return") return;
                const x = W * o.x, h = H * 0.07, ly = horizonY - H * 0.006 - h * 1.09;
                let glow = 0;
                if (pose.phase === "wiggle") {
                    const t = pose.share;
                    glow = pose.strength >= 2 ? Math.max(0, Math.sin(t * Math.PI * 2)) * (t < 1 ? 1 : 0) : Math.sin(t * Math.PI) * (t < 1 ? 1 : 0);
                } else {
                    // The sweep: a wedge of light from the lamp, swinging from
                    // the left of the picture to the right.
                    const t = pose.share, fade = Math.min(1, t * 6, (1 - t) * 6);
                    const aim = lerp(-0.3, 1.3, t) * W, far = waterY(0.95), half = W * 0.12;
                    const g = ctx.createLinearGradient(x, ly, aim, far);
                    g.addColorStop(0, "rgba(255,236,170," + (0.55 * fade).toFixed(2) + ")"); g.addColorStop(1, "rgba(255,236,170,0)");
                    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, ly); ctx.lineTo(aim - half, far); ctx.lineTo(aim + half, far); ctx.fill();
                    glow = fade;
                }
                if (glow > 0) {
                    const g = ctx.createRadialGradient(x, ly, 0, x, ly, h * 0.5);
                    g.addColorStop(0, "rgba(255,240,180," + glow.toFixed(2) + ")"); g.addColorStop(1, "rgba(255,240,180,0)");
                    ctx.fillStyle = g; ctx.fillRect(x - h * 0.5, ly - h * 0.5, h, h);
                }
            },
            sounds: { "2": [["tap_foghorn", 0, 0]], leave: [["tap_foghorn", -3, 0]] }
        },

        baobab: {
            // Lake Malawi: tap the baobab. Its branches shake, then a vervet
            // monkey peeks out, then the monkey drops a fruit into the water
            // with a plop and scampers off.
            hides: "baobab",
            box() {
                const o = block("far", "baobab");
                if (!o) return null;
                const x = W * o.x, base = horizonY - 2, h = H * 0.07;
                return { left: x - h * 0.5, right: x + h * 0.5, top: base - h * 1.15, bottom: base + 2 };
            },
            paint(pose, s) {
                const o = block("far", "baobab");
                if (!o || pose.phase === "rest") return;
                const x = W * o.x, base = horizonY - 2, h = H * 0.07;
                let shake = 0;
                if (pose.phase === "wiggle") shake = Math.sin(pose.share * Math.PI * 12) * (pose.strength >= 2 ? 0.06 : 0.035) * (1 - pose.share);
                if (pose.phase === "leave") shake = Math.sin(pose.share * Math.PI * 16) * 0.05 * clamp01(1 - pose.share * 4);
                ctx.save(); ctx.translate(x, base); ctx.rotate(shake); ctx.translate(-x, -base);
                FAR.baobab(ctx, o);
                ctx.restore();
                const monkey = function (mx, my) {
                    ctx.fillStyle = "#6a6a5a"; ctx.beginPath(); ctx.arc(mx, my, h * 0.11, 0, 7); ctx.fill();
                    ctx.fillStyle = "#1a1a14"; ctx.beginPath(); ctx.arc(mx - h * 0.04, my + h * 0.015, h * 0.055, 0, 7); ctx.fill();
                };
                if (pose.phase === "wiggle") {
                    const up = popped(pose, 2);
                    if (up > 0) monkey(x + h * 0.16 + up * h * 0.06, base - h * 0.62);
                } else if (pose.phase === "leave") {
                    // The fruit falls from the branch into the water.
                    const fall = clamp01(pose.share / 0.3), fx = x - h * 0.3, fy0 = base - h * 0.95, fy1 = waterY(0.02);
                    if (fall < 1) { ctx.fillStyle = "#c8b888"; ctx.beginPath(); ctx.ellipse(fx, lerp(fy0, fy1, fall * fall), 1.6, 2.4, 0, 0, 7); ctx.fill(); }
                    else rings(fx, fy1, (pose.share - 0.3) * 6, sz0(), 0.5);
                    // The monkey runs down the trunk and off along the shore.
                    const run = clamp01((pose.share - 0.15) / 0.85);
                    monkey(x + h * 0.22 + run * h * 2, lerp(base - h * 0.62, base - h * 0.05, clamp01(run * 3)) - Math.abs(Math.sin(run * 30)) * 1.5);
                }
            },
            sounds: { leave: [["bait_splash", 10, 0.3]] }
        },

        cat: {
            corner: true,
            // Osaka Bay: a harbour cat in the tetrapods. Tap the blocks: a
            // tail flicks up, then the cat peeks out and blinks, then it hops
            // up, stretches and strolls off. It strolls back a minute later.
            box() { return block("near", "tetrapods") ? box(W * 0.15, H * 0.9, W * 0.3, H * 0.18) : null; },
            paint(pose, s) {
                if (pose.phase === "rest" || pose.phase === "away") return;
                const n = nz(), cx = W * 0.15, cy = H * 0.9;
                if (pose.phase === "wiggle") {
                    const tail = popped(pose, 1);
                    ctx.strokeStyle = "#c8844a"; ctx.lineWidth = 2 * n; ctx.lineCap = "round";
                    ctx.beginPath(); ctx.moveTo(cx + 8 * n, cy + 6 * n);
                    ctx.quadraticCurveTo(cx + 12 * n, cy + (6 - tail * 8) * n, cx + (9 + Math.sin(s * 5) * 3) * n, cy + (6 - tail * 14) * n); ctx.stroke();
                    const up = popped(pose, 2);
                    if (up > 0) {
                        ctx.save(); ctx.translate(cx, cy + (1 - up) * 8 * n); ctx.scale(n * 1.2, n * 1.2);
                        catHead(0, 0, Math.sin(s * 2.2) > 0.9); ctx.restore();
                    }
                } else if (pose.phase === "leave") {
                    // Up on top (0-0.2), a long stretch (0.2-0.45), then off to
                    // the left.
                    const up = clamp01(pose.share / 0.2), stretch = Math.sin(clamp01((pose.share - 0.2) / 0.25) * Math.PI);
                    const walk = clamp01((pose.share - 0.45) / 0.55);
                    const x = lerp(cx, -30 * n, walk), y = cy - up * 2 * n;
                    cat(x, y, n * 1.2, stretch, walk > 0 ? s : 0, false);
                } else if (pose.phase === "return") {
                    const walk = clamp01(pose.share / 0.75), duck = clamp01((pose.share - 0.75) / 0.25);
                    if (duck >= 1) return;
                    cat(lerp(-30 * n, cx, walk), cy - 2 * n + duck * 10 * n, n * 1.2, 0, walk < 1 ? s : 0, false);
                }
            }
        },

        marker: {
            // Salt Jetty: tap the channel marker. Its bell clangs, then a
            // pelican lands on top, then the pelican wobbles and dives in
            // after a fish.
            hides: "marker",
            box() {
                const o = block("far", "marker");
                return o ? { left: W * o.x - 5 * K, right: W * o.x + 5 * K, top: waterY(0.05) - 16 * K, bottom: waterY(0.05) + 2 * K } : null;
            },
            paint(pose, s) {
                const o = block("far", "marker");
                if (!o || pose.phase === "rest") return;
                const x = W * o.x, y = waterY(0.05), z = sz0();
                let rock = 0;
                if (pose.phase === "wiggle") rock = Math.sin(pose.share * Math.PI * 6) * 0.15 * (1 - pose.share);
                if (pose.phase === "leave") rock = Math.sin(pose.share * Math.PI * 14) * 0.12 * clamp01(1 - pose.share * 3);
                ctx.save(); ctx.translate(x, y); ctx.rotate(rock); ctx.translate(-x, -y);
                FAR.marker(ctx, o);
                ctx.restore();
                if (pose.phase === "wiggle") {
                    // The clang: two little arcs either side of the bell.
                    if (pose.share < 1) {
                        ctx.strokeStyle = "rgba(240,240,230," + (1 - pose.share).toFixed(2) + ")"; ctx.lineWidth = 1;
                        const r = (6 + pose.share * 8) * K, bell = y - 10 * K;
                        ctx.beginPath(); ctx.arc(x, bell, r, -0.5, 0.5); ctx.moveTo(x - r * Math.cos(0.5), bell - r * Math.sin(0.5)); ctx.arc(x, bell, r, Math.PI - 0.5, Math.PI + 0.5); ctx.stroke();
                    }
                    const land = popped(pose, 2);
                    if (land > 0) {
                        const glide = clamp01(pose.share * 1.6);
                        pelican(lerp(x + W * 0.25, x, easeOut(glide)), lerp(y - H * 0.12, y - 15 * K, easeOut(glide)), z * land, glide < 1 ? Math.sin(s * 12) : null, 0);
                    }
                } else if (pose.phase === "leave") {
                    const t = pose.share;
                    if (t < 0.3) pelican(x, y - 15 * K, z, null, Math.sin(t * 40) * 0.25);
                    else if (t < 0.55) { const u = (t - 0.3) / 0.25; pelican(x - u * 10 * K, y - (15 + Math.sin(u * Math.PI) * 18) * K, z, Math.sin(s * 14), -u * 0.4); }
                    else if (t < 0.65) { const u = (t - 0.55) / 0.1; pelican(x - (10 + u * 6) * K, lerp(y - 15 * K, y + 2 * K, u), z, null, -1.2); }
                    else splash(x - 16 * K, y + 2 * K, (t - 0.65) * 5, z);
                }
            },
            sounds: { "1": [["tap_bell", 0, 0]], "2": [["tap_bell", 0, 0]], leave: [["tap_bell", 0, 0], ["bait_splash", 4, 0.63]] }
        },

        gull: {
            // The Offshore Wreck: a scrap of bait on your boat rail. Tap it:
            // a gull lands next to it, then squawks at you, then grabs the
            // scrap and flies off with it.
            box() { const spot = gullRailSpot(); return spot ? box(spot.x, spot.y - 6, Math.max(56, W * 0.2), 44) : null; },
            paint(pose, s) {
                const spot = gullRailSpot();
                if (!spot) return;
                const n = nz(), x = spot.x, y = spot.y;
                const scrap = function (sx, sy) { ctx.fillStyle = "#b8a8a0"; ctx.beginPath(); ctx.ellipse(sx, sy - 1.5 * n, 3 * n, 1.5 * n, 0.2, 0, 7); ctx.fill(); ctx.fillStyle = "#d84a4a"; ctx.fillRect(sx + 1.5 * n, sy - 2.2 * n, 1.2 * n, 1.2 * n); };
                if (pose.phase === "rest") { scrap(x, y); return; }
                if (pose.phase === "wiggle") {
                    scrap(x, y);
                    const land = popped(pose, 1), glide = clamp01(pose.share * (pose.strength >= 2 ? 99 : 1.6));
                    if (land <= 0) return;
                    const gx = x + 9 * n, gy = y - 2 * n;
                    if (glide < 1) gull(lerp(gx + W * 0.3, gx, easeOut(glide)), lerp(gy - H * 0.2, gy, easeOut(glide)), n * 1.3, 0, Math.sin(s * 14));
                    else if (land < 1) gull(gx + (1 - land) * W * 0.3, gy - (1 - land) * H * 0.2, n * 1.3, 0, Math.sin(s * 14));
                    else gull(gx, gy, n * 1.3, pose.strength >= 2 ? Math.max(0, Math.sin(pose.share * Math.PI * 6)) * (pose.share < 1 ? 1 : 0) : 0, null);
                } else if (pose.phase === "leave") {
                    const t = pose.share, gx = x + 9 * n, gy = y - 2 * n;
                    if (t < 0.15) { gull(lerp(gx, x + 4 * n, t / 0.15), gy, n * 1.3, 0, null); scrap(x, y); return; }
                    const u = (t - 0.15) / 0.85, fx = lerp(x, -W * 0.1, u), fy = lerp(gy, H * 0.1, u);
                    gull(fx, fy, n * 1.3, 0, Math.sin(s * 14));
                    scrap(fx - 6 * n, fy - 2 * n);
                } else if (pose.phase === "return") {
                    ctx.globalAlpha = pose.share; scrap(x, y); ctx.globalAlpha = 1;
                }
            },
            sounds: { "2": [["ui_tick", 9, 0], ["ui_tick", 11, 0.12]] }
        },

        frond: {
            corner: true,
            // Key West: tap the palm frond. It sways, then sways harder as a
            // gecko runs along it, then a coconut drops into the water with
            // a big plop and floats away.
            hides: "frond",
            box() { return block("near", "frond") ? { left: 0, right: W * 0.44, top: 0, bottom: H * 0.2 } : null; },
            paint(pose, s) {
                if (!block("near", "frond") || pose.phase === "rest") return;
                const n = nz();
                let a = 0;
                if (pose.phase === "wiggle") a = Math.sin(pose.share * Math.PI * 5) * (pose.strength >= 2 ? 0.07 : 0.035) * (1 - pose.share);
                if (pose.phase === "leave") a = Math.sin(pose.share * Math.PI * 14) * 0.08 * clamp01(1 - pose.share * 3);
                ctx.save(); ctx.translate(-10, H * 0.05); ctx.rotate(a); ctx.translate(10, -H * 0.05);
                NEAR.frond(ctx, {});
                if (pose.phase === "wiggle" && pose.strength >= 2 && pose.share < 1) {
                    // The gecko, running out along the top frond.
                    const t = pose.share, ex = W * 0.42, ey = H * 0.12, gx = lerp(-10, ex, t), gy = lerp(H * 0.02, ey, t * t) - 6 * Math.sin(Math.PI * t) - 2;
                    ctx.fillStyle = "#7ab83a"; ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.atan2(ey - H * 0.02, ex + 10) * t * 1.4); ctx.scale(n, n);
                    ctx.beginPath(); ctx.ellipse(0, 0, 4, 1.4, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-9, Math.sin(s * 30)); ctx.lineTo(-3, 0.8); ctx.fill();
                    ctx.fillRect(-1.5, -2 + Math.sin(s * 40), 0.8, 4); ctx.fillRect(1.5, -2 - Math.sin(s * 40), 0.8, 4); ctx.restore();
                }
                ctx.restore();
                if (pose.phase === "leave") {
                    // The coconut drops from under the frond and floats off.
                    const t = pose.share, cx0 = W * 0.16, cy0 = H * 0.1, wy = H * 0.66;
                    const nut = function (x, y) { ctx.fillStyle = "#5a3e22"; ctx.beginPath(); ctx.arc(x, y, 4.5 * n, 0, 7); ctx.fill(); ctx.fillStyle = "#7a5a32"; ctx.beginPath(); ctx.arc(x - 1.4 * n, y - 1.4 * n, 1.6 * n, 0, 7); ctx.fill(); };
                    if (t < 0.18) nut(cx0, cy0);
                    else if (t < 0.32) { const u = (t - 0.18) / 0.14; nut(cx0, lerp(cy0, wy, u * u)); }
                    else {
                        const u = (t - 0.32) / 0.68, x = cx0 + u * W * 0.5, y = wy + Math.sin(s * 2) * 1.5;
                        splash(cx0, wy, u * 4, n * 1.2);
                        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 1); ctx.clip(); ctx.globalAlpha = clamp01((1 - u) * 4); nut(x, y + 2 * n); ctx.restore(); ctx.globalAlpha = 1;
                    }
                }
            },
            sounds: { leave: [["bait_splash", -3, 0.31]] }
        },

        pohutukawa: {
            corner: true,
            // New Zealand: tap the pohutukawa. A few red blossoms drift down,
            // then more as a tui calls from the branches, then a fur seal
            // flops up onto the wharf for a nap, and slides back in later.
            box() { return block("near", "pohutukawa") ? { left: 0, right: W * 0.44, top: 0, bottom: H * 0.2 } : null; },
            paint(pose, s) {
                if (!block("near", "pohutukawa") || pose.phase === "rest") return;
                const n = nz(), deckY = function (x) { return H * 0.76 + (x + 5) / (W * 0.3 + 5) * H * 0.07; };
                const nap = { x: W * 0.12, y: deckY(W * 0.12) }, sea = { x: W * 0.38, y: H * 0.88 };
                if (pose.phase === "wiggle") {
                    petals(pose.strength >= 2 ? 16 : 6, pose.share, pose.strength * 11);
                    const up = popped(pose, 2);
                    if (up > 0) {
                        // A tui: dark, with its white throat tuft, calling.
                        const tx = W * 0.3, ty = H * 0.105 - up * 3;
                        ctx.fillStyle = "#1a2430"; ctx.beginPath(); ctx.ellipse(tx, ty, 4 * n, 2.6 * n, -0.3, 0, 7); ctx.fill();
                        ctx.beginPath(); ctx.arc(tx + 3.4 * n, ty - 2.4 * n, 1.9 * n, 0, 7); ctx.fill();
                        ctx.fillStyle = "#f0f0ea"; ctx.beginPath(); ctx.arc(tx + 3.6 * n, ty - 0.6 * n, 0.8 * n, 0, 7); ctx.fill();
                        const open = Math.max(0, Math.sin(s * 14)) * (pose.share < 1 ? 1 : 0);
                        ctx.strokeStyle = "#101010"; ctx.lineWidth = 0.8; ctx.beginPath();
                        ctx.moveTo(tx + 5 * n, ty - 2.6 * n); ctx.lineTo(tx + 7.6 * n, ty - 2.8 * n - open * n);
                        ctx.moveTo(tx + 5 * n, ty - 2.2 * n); ctx.lineTo(tx + 7.4 * n, ty - 2 * n + open * n); ctx.stroke();
                    }
                } else if (pose.phase === "leave") {
                    const t = clamp01(pose.share / 0.6);
                    if (t < 1) {
                        seal(lerp(sea.x, nap.x, t), lerp(sea.y, nap.y, t) - Math.sin(t * Math.PI) * H * 0.05, n * 1.3, false, 0);
                        rings(sea.x, sea.y, pose.share * 4, n, 0.5);
                    } else {
                        seal(nap.x, nap.y, n * 1.3, true, 0);
                    }
                } else if (pose.phase === "away") {
                    // Fast asleep in the sun.
                    const breathe = Math.sin(s * 1.6);
                    seal(nap.x, nap.y, n * 1.3, true, breathe);
                    ctx.fillStyle = "rgba(234,244,242,0.8)"; ctx.font = (8 * n).toFixed(1) + "px sans-serif";
                    for (let k = 0; k < 2; k++) {
                        const p = (s * 0.4 + k * 0.5) % 1;
                        ctx.globalAlpha = 1 - p; ctx.fillText("z", nap.x + 10 * n + p * 8 * n, nap.y - 10 * n - p * 14 * n);
                    }
                    ctx.globalAlpha = 1;
                } else if (pose.phase === "return") {
                    const t = clamp01(pose.share / 0.6);
                    if (t < 1) seal(lerp(nap.x, sea.x, t * t), lerp(nap.y, sea.y, t * t), n * 1.3, t > 0.2, 0);
                    else splash(sea.x, sea.y, (pose.share - 0.6) * 4, n);
                }
            },
            sounds: { "2": [["tap_chirp", 0, 0], ["tap_chirp", 4, 0.15], ["tap_chirp", 2, 0.3]], leave: [["bait_splash", -2, 0.05]] }
        }
    };

    // The far-off size things are drawn at (as the animals are).
    function sz0() {
        return Math.max(0.9, Math.min(1.6, H / K / 300)) * K * 0.75;
    }
    // Where on the boat rail the gull's scrap sits ({ x, y }, on the rail's own curve):
    // your own boat's when you're out in one, else the charter boat's rail,
    // else null (no rail here).
    function gullRailSpot() {
        if (venue && venue.boat && typeof BoatDeck !== "undefined") return BoatDeck.railSpot(W, H, B, venue.boat, venue.boatView);
        if (!block("near", "boatrail")) return null;
        const t = 0.84;
        return { x: W * t, y: (1 - t) * (1 - t) * H * 0.87 + 2 * t * (1 - t) * H * 0.92 + t * t * H * 0.945 };
    }
    // Both crabs: a hole in the sand you can tap, eyes, a wave, then off.
    function crabToy(pose, s, colour, ghost) {
        if (!block("near", "sand")) return;
        const n = nz(), hx = W * 0.1, hy = H * 0.955, hole2 = { x: W * 0.2, y: H * 0.99 };
        const hole = function (x, y) { ctx.fillStyle = "rgba(30,24,14,0.55)"; ctx.beginPath(); ctx.ellipse(x, y, 3.2 * n, 1.3 * n, 0, 0, 7); ctx.fill(); };
        hole(hx, hy);
        if (ghost) hole(hole2.x, hole2.y);
        const size = n * 1.2;
        if (pose.phase === "wiggle") {
            const eyes = popped(pose, 1), out = popped(pose, 2);
            if (out > 0) crab(hx, hy, size, out, pose.share < 1 ? pose.share : 0, 0, colour);
            else if (eyes > 0) crab(hx, hy + (1 - eyes) * 3 * n, size, 0, 0, 0, colour);
        } else if (pose.phase === "leave") {
            const t = pose.share;
            if (ghost) {
                const run = clamp01(t / 0.7), dive = clamp01((t - 0.7) / 0.3);
                if (dive < 1) crab(lerp(hx, hole2.x, easeOut(run)), lerp(hy, hole2.y, run), size, 1 - dive, 0, s, colour);
            } else {
                crab(lerp(hx, -20 * n, t), hy, size, 1, 0, s, colour);
            }
        } else if (pose.phase === "return") {
            const t = pose.share, run = clamp01(t / 0.75), dig = clamp01((t - 0.75) / 0.25);
            if (dig >= 1) return;
            const from = ghost ? hole2 : { x: -20 * n, y: hy };
            crab(lerp(from.x, hx, run), lerp(from.y, hy, run), size, 1 - dig, 0, run < 1 ? s : 0, colour);
        }
    }

    // ---- Animals (one at a time, like now) -------------------------------
    function bird(x, y, size, flap, colour, span) {
        const lift = flap * 5 * size, sp = (span || 9) * size;
        ctx.strokeStyle = colour; ctx.lineWidth = 1.6 * size; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(x - sp, y - lift); ctx.quadraticCurveTo(x - sp * 0.45, y - 4 * size - lift * 0.3, x, y);
        ctx.quadraticCurveTo(x + sp * 0.45, y - 4 * size - lift * 0.3, x + sp, y - lift); ctx.stroke(); ctx.lineWidth = 1;
    }
    function rings(x, y, age, size, strength) {
        const fade = Math.max(0, (strength || 0.35) - age * 0.22);
        if (fade <= 0) return;
        ctx.strokeStyle = "rgba(234,244,242," + fade + ")"; ctx.beginPath();
        for (let r = 0; r < 2; r++) { const gr = age * 10 + r * 4; ctx.moveTo(x + (3 + gr) * size, y); ctx.ellipse(x, y, (3 + gr) * size, (1 + gr * 0.22) * size, 0, 0, 7); }
        ctx.stroke();
    }
    const DUR = { heron: 9, turtles: 6, gator: 14, crocodile: 10, egret: 8, boto: 5, macaws: 6, loon: 12, caspian_seal: 7, flamingos: 9, fish_eagle: 5, otter: 8,
        black_kite: 10, cormorant: 6, pelican: 4, shark_fin: 9, whale_spout: 6, frigatebird: 10, sea_turtle: 7, humpback: 5, gannets: 4, fur_seal: 7,
        bird: 7, seagulls: 9, dolphins: 5, orca: 6, jumping_fish: 3 };
    const ANIMALS = {
        heron(t, a, sz) {
            // A great blue heron flapping slowly low over the water, neck
            // tucked, legs trailing.
            const x = -40 + t * (W + 80), y = waterY(0.0) - H * 0.12 + Math.sin(t * 9) * 4;
            const flap = Math.sin(t * 24);
            ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz);
            ctx.fillStyle = ctx.strokeStyle = "rgba(70,86,100,0.95)";
            ctx.beginPath(); ctx.ellipse(0, 0, 12, 4, 0, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.arc(11, -3, 3.4, 0, 7); ctx.fill();
            ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(13, -3); ctx.lineTo(22, -2); ctx.stroke();
            ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(-10, 1); ctx.lineTo(-26, 3); ctx.stroke();
            ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-4, -16 * flap - 4, 4, -26 * flap); ctx.stroke();
            ctx.restore();
        },
        turtles() {
            // Drawn by paintTurtles; nothing extra here.
        },
        gator(t, a, sz) { reptile(t, sz, 7); },
        crocodile(t, a, sz) { reptile(t, sz, 9); },
        egret(t, a, sz) {
            // A white egret standing in the shallows, then lifting off.
            const x = W * 0.68, y0 = waterY(0.1);
            const fly = Math.max(0, (t - 0.55) / 0.45);
            const x2 = x + fly * W * 0.5, y = y0 - fly * H * 0.15;
            ctx.save(); ctx.translate(x2, y); ctx.scale(sz, sz);
            ctx.fillStyle = ctx.strokeStyle = "#f2f0ea";
            if (fly === 0) {
                ctx.lineWidth = 1; ctx.strokeStyle = "#2a2a22"; ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(-1, -9); ctx.moveTo(2, 0); ctx.lineTo(1, -9); ctx.stroke();
                ctx.fillStyle = "#f2f0ea"; ctx.beginPath(); ctx.ellipse(0, -12, 6, 3.4, -0.3, 0, 7); ctx.fill();
                ctx.strokeStyle = "#f2f0ea"; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(9, -18, 5, -24); ctx.stroke();
                ctx.fillStyle = "#e0b040"; ctx.fillRect(5, -25, 6, 1.4);
                ctx.restore(); rings(x, y0, (t * DUR.egret) % 3, sz, 0.25); return;
            }
            ctx.restore(); bird(x2, y, sz * 1.3, Math.sin(t * 60), "#f2f0ea", 12);
        },
        boto(t, a, sz) {
            // The Amazon's PINK river dolphin rolling up, slow: its long
            // beak and round forehead break the water first, then its pink
            // back with the low ridge it has instead of a fin.
            const x = W * 0.3 + t * W * 0.1, y = waterY(0.16);
            const up = Math.sin(Math.PI * Math.min(1, t * 1.25));
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y); ctx.clip();
            ctx.translate(x, y + (1 - up) * 14 * sz); ctx.scale(sz, sz); ctx.rotate(0.22 - t * 0.44);
            // One outline: tail end under the water, the arched back with a
            // low ridge, the round melon of a forehead and the long beak.
            ctx.fillStyle = "#c98490"; ctx.beginPath();
            ctx.moveTo(-28, 12); ctx.quadraticCurveTo(-20, -2, -6, -6);
            ctx.quadraticCurveTo(-2, -9.5, 3, -7.2);
            ctx.quadraticCurveTo(12, -7.5, 17, -4.5);
            ctx.quadraticCurveTo(21, -9, 25, -3.5);
            ctx.quadraticCurveTo(31, -2.2, 37, -0.6); ctx.lineTo(37, 0.6); ctx.lineTo(25, 1.6);
            ctx.lineTo(24, 12); ctx.closePath(); ctx.fill();
            // Sunlit pink along the top, a small dark eye.
            ctx.strokeStyle = "#f0b6be"; ctx.lineWidth = 1.6; ctx.lineCap = "round"; ctx.beginPath();
            ctx.moveTo(-18, -1.5); ctx.quadraticCurveTo(-8, -5.6, -4, -6); ctx.moveTo(5, -6.6); ctx.quadraticCurveTo(12, -6.6, 16, -4.4); ctx.stroke();
            ctx.fillStyle = "#3a1e22"; ctx.beginPath(); ctx.arc(23.5, -1.6, 0.9, 0, 7); ctx.fill();
            ctx.restore();
            // Water sliding off it, and the rings it leaves.
            if (up > 0.3) {
                ctx.fillStyle = "rgba(234,244,242," + (0.5 * up).toFixed(2) + ")";
                ctx.beginPath(); ctx.ellipse(x - 2 * sz, y, 24 * sz, 1.6 * sz, 0, 0, 7); ctx.fill();
            }
            rings(x, y, (t * DUR.boto) % 2.5, sz, 0.35);
        },
        macaws(t, a, sz) {
            for (let k = 0; k < 2; k++) {
                const x = W + 30 - t * (W + 80) + k * 26 * sz, y = horizonY * (0.45 + k * 0.06) + Math.sin(t * 10 + k) * 4;
                const flap = Math.sin(t * 50 + k * 2);
                bird(x, y, sz * 1.1, flap, "#d0343a", 10);
                ctx.strokeStyle = "#d0343a"; ctx.lineWidth = 1.6 * sz; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16 * sz, y + 3 * sz); ctx.stroke();
                ctx.fillStyle = "#e6c040"; ctx.fillRect(x - 3, y - 1, 3, 2); ctx.fillStyle = "#2a6ac0"; ctx.fillRect(x + 6 * sz, y, 4 * sz, 1.5 * sz);
            }
        },
        caspian_seal(t, a, sz) {
            // The Caspian seal lives nowhere else on Earth: a round head pops
            // up, looks around and slips under.
            const x = W * 0.58, y = waterY(0.12), up = Math.max(0, Math.min(1, t * 5, (1 - t) * 5));
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 1); ctx.clip();
            ctx.translate(x, y + (1 - up) * 12 * sz); ctx.scale(sz, sz);
            ctx.fillStyle = "#6a6a64"; ctx.beginPath(); ctx.ellipse(0, -2, 5.5, 6, 0, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.ellipse(4, -2, 3.4, 2.4, 0, 0, 7); ctx.fill();
            ctx.fillStyle = "#101010"; ctx.fillRect(1.5, -5, 1.6, 1.6);
            ctx.restore(); rings(x, y, (t * 7) % 2.5, sz, 0.35);
        },
        flamingos(t, a, sz) {
            for (let k = 0; k < 5; k++) {
                const x = -60 + t * (W + 140) - k * 22 * sz, y = horizonY * (0.4 + k * 0.035) + Math.sin(t * 6 + k) * 2;
                bird(x, y, sz, Math.sin(t * 40 + k), "#e88a9a", 9);
                ctx.strokeStyle = "#e88a9a"; ctx.lineWidth = 1.2 * sz; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 13 * sz, y + 1); ctx.moveTo(x, y); ctx.lineTo(x - 13 * sz, y + 1.5); ctx.stroke();
            }
        },
        fish_eagle(t, a, sz) {
            // An African fish eagle: white head, dark wings, swoops down and
            // snatches a fish.
            const dive = t < 0.5 ? t / 0.5 : 1 - (t - 0.5) / 0.5;
            const x = W * (0.15 + t * 0.7), y = horizonY * 0.35 + dive * (waterY(0.08) - horizonY * 0.35);
            const span = 18 * sz, flap = t > 0.45 && t < 0.6 ? 1 : Math.sin(t * 30) * 0.4;
            ctx.save(); ctx.translate(x, y);
            ctx.fillStyle = "#3a2418";
            ctx.beginPath(); ctx.moveTo(-span, -flap * 6 * sz); ctx.quadraticCurveTo(-span * 0.4, -5 * sz, 0, 0); ctx.quadraticCurveTo(span * 0.4, -5 * sz, span, -flap * 6 * sz); ctx.lineTo(span * 0.6, 2 * sz); ctx.lineTo(0, 4 * sz); ctx.lineTo(-span * 0.6, 2 * sz); ctx.fill();
            ctx.fillStyle = "#f0ece2"; ctx.beginPath(); ctx.arc(4 * sz, -1 * sz, 3.4 * sz, 0, 7); ctx.fill();
            ctx.beginPath(); ctx.moveTo(-3 * sz, 2 * sz); ctx.lineTo(-9 * sz, 4 * sz); ctx.lineTo(-3 * sz, 4.5 * sz); ctx.fill();
            if (t > 0.5) { ctx.fillStyle = "#b8c0b8"; ctx.beginPath(); ctx.ellipse(0, 7 * sz, 5 * sz, 1.8 * sz, 0, 0, 7); ctx.fill(); }
            ctx.restore();
            if (t > 0.45 && t < 0.8) rings(W * (0.15 + 0.5 * 0.7), waterY(0.08), (t - 0.45) * 5, sz, 0.5);
        },
        otter(t, a, sz) {
            const x = W * 0.2 + t * W * 0.4, y = waterY(0.1);
            ctx.fillStyle = "#3a2a1e"; ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz);
            ctx.beginPath(); ctx.ellipse(0, 0, 7, 3, 0, Math.PI, 0); ctx.fill(); ctx.beginPath(); ctx.arc(7, -2, 3, 0, 7); ctx.fill();
            ctx.strokeStyle = "rgba(234,244,242,0.3)"; ctx.beginPath(); ctx.moveTo(-7, 0.5); ctx.lineTo(-24, -2); ctx.moveTo(-7, 1.5); ctx.lineTo(-24, 4); ctx.stroke();
            ctx.restore();
        },
        black_kite(t, a, sz) {
            // A black kite circling high over the harbour (they are
            // everywhere in Japanese harbours).
            const ang = t * Math.PI * 2.4, x = W * 0.55 + Math.cos(ang) * W * 0.18, y = horizonY * 0.35 + Math.sin(ang) * horizonY * 0.08;
            bird(x, y, sz * 1.2, 0.3 + Math.sin(t * 8) * 0.1, "rgba(30,24,20,0.9)", 15);
            ctx.fillStyle = "rgba(30,24,20,0.9)"; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + 2, y); ctx.lineTo(x + 4, y + 9 * sz); ctx.lineTo(x, y + 7 * sz); ctx.lineTo(x - 4, y + 9 * sz); ctx.fill();
        },
        cormorant(t, a, sz) {
            const x = W * 0.6, y = waterY(0.1);
            if (t < 0.6) { ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz); ctx.fillStyle = "#121414"; ctx.beginPath(); ctx.ellipse(0, 1, 9, 4, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(5, -9, 2.4, 8); ctx.beginPath(); ctx.ellipse(7, -9.5, 3, 2, 0, 0, 7); ctx.fill(); ctx.restore(); }
            else rings(x, y, (t - 0.6) * 6, sz, 0.45);
        },
        pelican(t, a, sz) {
            // A brown pelican's plunge dive: glide, fold, SPLASH.
            const x = W * (0.2 + t * 0.45), dive = Math.max(0, (t - 0.45) / 0.25);
            const y = horizonY * 0.4 + Math.min(1, dive) * (waterY(0.12) - horizonY * 0.4);
            if (dive < 1) {
                ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz); ctx.rotate(dive * 1.3);
                ctx.fillStyle = "#6a5a4a"; ctx.beginPath(); ctx.ellipse(0, 0, 11, 4, 0, 0, 7); ctx.fill();
                ctx.fillStyle = "#e8dcc0"; ctx.beginPath(); ctx.arc(10, -2, 3, 0, 7); ctx.fill();
                ctx.fillStyle = "#c89a4a"; ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, 1); ctx.lineTo(12, 1.5); ctx.fill();
                ctx.restore();
                if (dive === 0) bird(x, y - 1, sz * 1.4, Math.sin(t * 20) * 0.5, "#6a5a4a", 20);
            } else {
                const age = (t - 0.7) * DUR.pelican, sx = W * (0.2 + 0.7 * 0.45), sy = waterY(0.12);
                ctx.fillStyle = "rgba(234,244,242," + Math.max(0, 0.8 - age * 0.6).toFixed(2) + ")"; ctx.beginPath();
                for (let k = 0; k < 6; k++) { const px = sx + (k - 2.5) * 4, py = sy - Math.sin(Math.min(1, age * 1.5) * Math.PI) * (10 + rnd(k) * 10); ctx.moveTo(px + 2, py); ctx.arc(px, py, 2.2, 0, 7); }
                ctx.fill(); rings(sx, sy, age, sz, 0.5);
            }
        },
        shark_fin(t, a, sz) {
            const x = W * 0.15 + t * W * 0.6, y = waterY(0.14) + Math.sin(t * 20) * 0.6;
            ctx.save(); ctx.translate(x, y); ctx.scale(sz, sz);
            ctx.fillStyle = "#3a4a52"; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(-1, -6, 2, -14); ctx.quadraticCurveTo(3, -6, 7, 0); ctx.fill();
            ctx.strokeStyle = "rgba(234,244,242,0.35)"; ctx.beginPath(); ctx.moveTo(-6, 0.5); ctx.lineTo(-30, -1); ctx.moveTo(-6, 1.5); ctx.lineTo(-30, 4); ctx.stroke();
            ctx.restore();
        },
        whale_spout(t, a, sz) {
            const x = W * 0.7, y = horizonY + 3, age = t * DUR.whale_spout;
            if (age < 2.5) {
                ctx.fillStyle = "rgba(234,244,242," + Math.max(0, 0.6 - age * 0.24).toFixed(2) + ")"; ctx.beginPath();
                for (let k = 0; k < 5; k++) { const px = x + (k - 2) * 2.5 * (1 + age), py = y - 4 - age * 8 - (k % 2) * 3; ctx.moveTo(px + 2, py); ctx.arc(px, py, 1.5 + age, 0, 7); }
                ctx.fill();
            }
            ctx.fillStyle = "#1a2a32"; ctx.beginPath(); ctx.ellipse(x, y, 14 * sz * Math.sin(Math.PI * t), 2.2, 0, Math.PI, 0); ctx.fill();
        },
        frigatebird(t, a, sz) {
            const x = -40 + t * (W + 80), y = horizonY * 0.3 + Math.sin(t * 4) * 6;
            ctx.strokeStyle = "#141414"; ctx.lineWidth = 1.8 * sz; ctx.beginPath();
            ctx.moveTo(x - 20 * sz, y + 2); ctx.lineTo(x - 8 * sz, y - 4 * sz); ctx.lineTo(x, y); ctx.lineTo(x + 8 * sz, y - 4 * sz); ctx.lineTo(x + 20 * sz, y + 2);
            ctx.moveTo(x, y); ctx.lineTo(x - 7 * sz, y + 6 * sz); ctx.moveTo(x, y); ctx.lineTo(x - 3 * sz, y + 7 * sz); ctx.stroke();
        },
        sea_turtle(t, a, sz) {
            const x = W * 0.5 + t * W * 0.05, y = waterY(0.16), up = Math.max(0, Math.min(1, t * 4, (1 - t) * 4));
            ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 1); ctx.clip();
            ctx.translate(x, y + (1 - up) * 10 * sz); ctx.scale(sz, sz);
            ctx.fillStyle = "#4a5a3a"; ctx.beginPath(); ctx.ellipse(-6, 1, 9, 3, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = "#6a7a52"; ctx.beginPath(); ctx.ellipse(6, -3, 3.4, 3, 0, 0, 7); ctx.fill();
            ctx.restore(); rings(x, y, (t * 7) % 2, sz, 0.3);
            // Shallow flats: you can see its shell under the water.
            ctx.fillStyle = "rgba(40,60,40,0.35)"; ctx.beginPath(); ctx.ellipse(x - 4 * sz, y + 6 * sz, 12 * sz, 5 * sz, 0, 0, 7); ctx.fill();
        },
        humpback(t, a, sz) {
            // A humpback whale BREACHING: rises nearly clear of the water,
            // twists and crashes down. (Southern Mozambique is famous for them
            // from June to November.)
            const x = W * 0.66, y = waterY(0.05), up = Math.sin(Math.PI * Math.min(1, t / 0.7));
            const s = sz * 1.3;
            if (t < 0.7) {
                ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, y + 1); ctx.clip();
                ctx.translate(x, y + (1 - up) * 40 * s); ctx.rotate(-1.2 + t * 1.6); ctx.scale(s, s);
                ctx.fillStyle = "#1e2a32"; ctx.beginPath(); ctx.ellipse(0, 0, 9, 30, 0, 0, 7); ctx.fill();
                ctx.fillStyle = "#c8d0d0"; ctx.beginPath(); ctx.ellipse(-8, 4, 3, 16, 0.4, 0, 7); ctx.fill();
                ctx.fillStyle = "#3a4a52"; ctx.beginPath(); ctx.ellipse(3, -6, 4, 18, 0, 0, 7); ctx.fill();
                ctx.restore();
            }
            const age = Math.max(0, t - 0.6) * DUR.humpback;
            if (t > 0.6) {
                ctx.fillStyle = "rgba(234,244,242," + Math.max(0, 0.85 - age * 0.35).toFixed(2) + ")"; ctx.beginPath();
                for (let k = 0; k < 12; k++) { const px = x + (k - 6) * 5 * s, py = y - Math.sin(Math.min(1, age) * Math.PI) * (16 + rnd(k) * 24) * s; ctx.moveTo(px + 3, py); ctx.arc(px, py, 3 * s, 0, 7); }
                ctx.fill();
            }
            rings(x, y, (t * 5) % 2.5, s, 0.4);
        },
        gannets(t, a, sz) {
            // Australasian gannets folding their wings and diving like darts.
            for (let k = 0; k < 3; k++) {
                const lt = t * 1.4 - k * 0.2;
                if (lt < 0 || lt > 1) continue;
                const x = W * (0.3 + k * 0.17), y = horizonY * 0.25 + lt * (waterY(0.1 + k * 0.03) - horizonY * 0.25);
                if (lt < 0.85) {
                    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2 - 0.15); ctx.scale(sz, sz);
                    ctx.fillStyle = "#f2f0ea"; ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-8, -3); ctx.lineTo(-12, 0); ctx.lineTo(-8, 3); ctx.fill();
                    ctx.fillStyle = "#e6c87a"; ctx.beginPath(); ctx.arc(6, 0, 2, 0, 7); ctx.fill();
                    ctx.fillStyle = "#1a1a1a"; ctx.fillRect(-12, -1, 3, 2);
                    ctx.restore();
                } else rings(x, waterY(0.1 + k * 0.03), (lt - 0.85) * 8, sz, 0.55);
            }
        },
        fur_seal(t, a, sz) { ANIMALS.caspian_seal(t, a, sz); }
    };
    // A side-on fish about 30 across, nose to the right.
    function fishShape() {
        ctx.fillStyle = "#7d9a86";
        // Fan tail: two lobes with a notch.
        ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-17, -7); ctx.quadraticCurveTo(-14, 0, -17, 7); ctx.closePath(); ctx.fill();
        // Back fin and belly fin.
        ctx.beginPath(); ctx.moveTo(-3, -4.5); ctx.quadraticCurveTo(0, -10, 4, -4.5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(1, 7.5); ctx.lineTo(3, 4); ctx.fill();
        // Body: deeper at the front, narrowing to the tail.
        ctx.beginPath(); ctx.moveTo(13, 0);
        ctx.quadraticCurveTo(8, -6.5, -2, -5); ctx.quadraticCurveTo(-8, -3.5, -10, 0);
        ctx.quadraticCurveTo(-8, 3.5, -2, 5); ctx.quadraticCurveTo(8, 6, 13, 0); ctx.fill();
        ctx.fillStyle = "#c8d6c8"; ctx.beginPath(); ctx.moveTo(11, 1); ctx.quadraticCurveTo(4, 5.2, -6, 2.4); ctx.quadraticCurveTo(2, 2.6, 11, 1); ctx.fill();
        ctx.strokeStyle = "rgba(20,40,30,0.5)"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(6, -4); ctx.quadraticCurveTo(4, 0, 6, 4); ctx.stroke();
        ctx.fillStyle = "#0a1a1e"; ctx.beginPath(); ctx.arc(9.5, -1.4, 1.2, 0, 7); ctx.fill();
    }
    function reptile(t, sz, snout) {
        // Just the eyes, nostrils and a bumpy back showing, gliding along
        // with a V of ripples behind: how gators and crocs really look.
        let x = W * 0.2 + t * W * 0.5, y = waterY(0.13), turn = 0;
        ctx.save();
        if (flowsTowardYou()) {
            // On a river coming toward you: it rises in the water near the
            // left bank, angles across and a little downstream, and sinks
            // again before the right bank, never touching the land.
            // (Angel, 2026-10-31: it was so small and far off it was easy
            // to miss, so it now swims a little nearer and is drawn bigger.)
            const lane = function (u) { return 0.2 + u * 0.6; }, near = function (u) { return 0.42 + u * 0.14; };
            const p = onTheRiver(lane(t), near(t)), ahead = onTheRiver(lane(t + 0.02), near(t + 0.02));
            x = p.x; y = p.y; sz *= p.size * 1.45;
            turn = Math.max(-0.35, Math.min(0.35, Math.atan2(ahead.y - p.y, ahead.x - p.x)));
            ctx.globalAlpha = clamp01(Math.min(t, 1 - t) / 0.12);
        }
        ctx.translate(x, y); ctx.rotate(turn); ctx.scale(sz, sz);
        // The V of ripples spreading out behind its head.
        ctx.strokeStyle = "rgba(234,244,242,0.22)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(1, 0); ctx.lineTo(-44, -7); ctx.moveTo(1, 1.4); ctx.lineTo(-44, 10); ctx.stroke();
        ctx.fillStyle = "#1c2214";
        // The head: one low, flat shape from the bumps of the eyes to the
        // nostrils on the tip of the snout, only its top above the water.
        ctx.beginPath();
        ctx.moveTo(-5, 0.6);
        ctx.quadraticCurveTo(-4.5, -2.4, 0.2, -2.4);
        ctx.quadraticCurveTo(2.4, -2.4, 3, -1.2);
        ctx.lineTo(snout, -0.9);
        ctx.quadraticCurveTo(snout + 2.2, -1.6, snout + 2.6, 0.6);
        ctx.closePath(); ctx.fill();
        // The bumpy back: a row of ridged scutes, smaller toward the tail.
        for (let k = 1; k < 7; k++) {
            const r = 1.9 - k * 0.18;
            ctx.beginPath(); ctx.ellipse(-5.5 - k * 4.2, 0.6, r * 1.2, r * 0.9, 0, Math.PI, 0); ctx.fill();
        }
        // Where the water meets it, a thin bright line.
        ctx.strokeStyle = "rgba(234,244,242,0.4)"; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(-6, 0.9); ctx.lineTo(snout + 3, 0.9); ctx.stroke();
        // Its yellow eyes with their slit, shining on top of the head.
        ctx.fillStyle = "#d8c048";
        ctx.beginPath(); ctx.ellipse(-0.6, -1.9, 0.9, 0.6, 0, 0, 7); ctx.ellipse(1.6, -1.8, 0.8, 0.55, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#101408"; ctx.fillRect(-0.75, -2.4, 0.3, 1); ctx.fillRect(1.45, -2.3, 0.3, 0.9);
        ctx.restore();
    }

    // Where the light comes from at this time of day: the sun, or the
    // moon at night (fainter and cooler), for shaded trees and riverlight.
    function setLight(look) {
        const time = (look && look.time) || "day";
        if (time === "night") {
            lightX = W * 0.76; lightStrength = 0.45; lightColour = "#b8c8d8";
        } else {
            lightX = sunAt(W, horizonY, look && typeof look.clockMinutes === "number" ? look.clockMinutes : 12 * 60).x;
            lightStrength = time === "day" ? 1 : 0.8;
            lightColour = time === "day" ? "#e8e0a0" : "#f0b070";
        }
        if (look && (look.weather === "rain" || look.weather === "storm")) lightStrength *= 0.4;
    }

    function listOf(blocks) {
        return Array.isArray(blocks) ? blocks : [];
    }

    // Near blocks that run the whole width of the picture (they size
    // their own details by K); every other near block sits in a corner and
    // is painted as on a phone (inCorner).
    const NEAR_FULL_WIDTH = ["ledge", "boatrail", "boat"];

    function paintBlocks(table, context, blocks, skip) {
        listOf(blocks).forEach(function (block) {
            const painter = Array.isArray(block) && block[0] !== skip ? table[block[0]] : null;
            if (!painter) {
                return;
            }
            shadeTrees = table === FAR && (block[1] || {}).shade === true;
            if (table === NEAR && !NEAR_FULL_WIDTH.includes(block[0])) {
                inCorner(function () { painter(context, block[1] || {}); });
            } else {
                painter(context, block[1] || {});
            }
        });
    }

    return {
        // The far side: painted once into the hidden background picture.
        // skip names a block to leave out (one a tap toy is moving).
        paintFar: function (context, geometry, scene, look, skip) {
            bind(context, geometry, scene);
            lookTime = (look && look.time) || "day";
            lookClock = look && typeof look.clockMinutes === "number" ? look.clockMinutes : 12 * 60;
            setLight(look);
            paintBlocks(FAR, context, scene.far, skip);
            shadeTrees = false;
        },
        // Things close to you: painted once into the hidden near picture.
        paintNear: function (context, geometry, scene, look, skip) {
            bind(context, geometry, scene);
            lookTime = (look && look.time) || "day";
            paintBlocks(NEAR, context, scene.near, skip);
        },
        // Where the open water is (a Path2D in page pixels), for clipping
        // the ripples, or null when the whole width below the horizon is
        // water. Painted once with the background, not every frame.
        waterClip: function (geometry, scene) {
            bind(null, geometry, scene);
            const land = reachLand(scene), jetty = jettyLand(scene);
            if (!land && !jetty) return null;
            const water = new Path2D();
            water.rect(0, horizonY - 2, W, B - horizonY + 2);
            if (land) water.addPath(land);
            if (jetty) water.addPath(jetty);
            return water;
        },
        // The open water's { left, right } edges at height y (page pixels),
        // between a river's banks, or null for a place without them.
        riverSpan: function (geometry, scene, y) {
            bind(null, geometry, scene || {});
            return riverSpan(y);
        },
        // Where one of the straight paths down a river coming toward you
        // (downTheRiver) is across the picture at height y. lane 0 to 1.
        riverLaneX: function (geometry, scene, lane, y) {
            bind(null, geometry, scene || {});
            return laneX(lane, y);
        },
        hasNear: function (scene) {
            return listOf(scene && scene.near).length > 0;
        },
        // The one small thing that moves all the time here, for this time
        // of day (scene.ambient), if any.
        // toyPose: what the place's tap toy is doing; a toy that draws the
        // moving thing itself (the felucca) takes over while it is busy.
        paintAmbient: function (context, geometry, scene, look, seconds, toyPose) {
            const kind = scene.ambient && scene.ambient[look.time];
            const toy = TOYS[scene.tap];
            if (toy && toy.replacesAmbient && toyPose && toyPose.phase !== "rest") {
                return;
            }
            if (kind && AMBIENT[kind]) {
                bind(context, geometry, scene);
                AMBIENT[kind](seconds);
            }
        },
        // Turtles basking on the log, if this place has them. slideShare is
        // how far through the "turtles" animal we are (0 to 1), or null.
        // pose, when given, is what tapping them has them doing
        // (turtlePoseAt in js/game/scene-taps.js).
        paintTurtles: function (context, geometry, scene, look, size, slideShare, pose) {
            if (scene.turtles) {
                bind(context, geometry, scene);
                paintTurtles(size, slideShare, pose || null);
            }
        },
        // The place's tap toy (the "tap" in its scene), or null.
        toyAt: function (scene) {
            return scene && TOYS[scene.tap] ? scene.tap : null;
        },
        // Where to tap the toy right now (page pixels), or null when it
        // isn't in the picture.
        toyBox: function (geometry, scene, look, seconds, size) {
            const toy = scene && TOYS[scene.tap];
            if (!toy) {
                return null;
            }
            bind(null, geometry, scene);
            lookTime = look.time;
            if (toy.corner) {
                return cornerBox(inCorner(function () { return toy.box(seconds, size); }));
            }
            return toy.box(seconds, size);
        },
        // The toy, as it is right now. Called every frame.
        paintToy: function (context, geometry, scene, look, seconds, size, pose) {
            const toy = scene && TOYS[scene.tap];
            if (toy) {
                bind(context, geometry, scene);
                lookTime = look.time;
                if (toy.corner) {
                    inCorner(function () { toy.paint(pose, seconds, size); });
                } else {
                    toy.paint(pose, seconds, size);
                }
                context.lineWidth = 1;
                context.globalAlpha = 1;
            }
        },
        // The block the toy draws itself while busy, so the saved pictures
        // leave it out ("turtles" for the turtles on the log), or null.
        toyHides: function (scene) {
            const toy = scene && TOYS[scene.tap];
            return (toy && toy.hides) || null;
        },
        // The sounds for one tap ("1", "2"...) or the payoff ("leave"), as
        // [sound id, pitch steps, when (a share of the payoff's time)].
        toySounds: function (scene, which) {
            const toy = scene && TOYS[scene.tap];
            return (toy && toy.sounds && toy.sounds[which]) || [];
        },
        toyNames: function () {
            return Object.keys(TOYS);
        },
        // One of the animals drawn here. share runs 0 to 1 over its time.
        // False for an animal this file doesn't draw.
        paintAnimal: function (context, geometry, scene, look, kind, share, size) {
            if (!ANIMALS[kind]) {
                return false;
            }
            bind(context, geometry, scene || {});
            ANIMALS[kind](share, null, size);
            context.lineWidth = 1;
            return true;
        },
        animalSeconds: function (kind) {
            return DUR[kind] || null;
        },
        // A side-on fish about 30 across, nose to the right, at 0,0 of
        // context's current transform. The far jumping fish uses it.
        paintFishShape: function (context) {
            ctx = context;
            fishShape();
        }
    };
})();
