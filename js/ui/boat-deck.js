// ---------------------------------------------------------------------------
// boat-deck.js
// Your own boat, seen from inside it, at the bottom of the fishing water
// (Angel, 2026-10-14: out on a boat the game still showed you standing on
// the shore). The far side of the place stays as it is; the shore pieces at
// your feet are left behind (sceneFromBoat in js/game/venue-scene.js) and
// this draws the boat you're standing in instead.
//
// Round two (Angel, 2026-10-14): the small boats felt as big as the big ones,
// and the yacht looked the worst when it should look the best. Now:
//   - the bow is straight ahead, in the middle;
//   - a small boat is short and narrow, low on the water, with its nose close
//     to you and lots of water either side; each size up, the bow reaches
//     further out, the sides spread wider and stand taller;
//   - each size up has more on it, and nicer things: a raft has a rope and
//     an oar, the yacht has a teak deck, glass rails, sun pads and a gold
//     anchor, and you look down at it all from up on its flybridge;
//   - the bow is shaped like the boat's: round on the raft, square on the
//     jon boat, pointed on the rest, flaring out wide on the big ones.
// The yacht can also be fished from its back and both sides (boats.json
// "views"; the arrows on the Fish tab), each drawn here.
//
// One drawing per boat look (boats.json "look": raft, jon, bass, bay, sport,
// yacht), in the same colours as its picture in the Shop (js/ui/boat-art.js),
// so it works at every place that boat can be launched. A look this file
// doesn't know gets a plain white boat.
//
// It is a "near" piece: js/ui/venue-scenery.js calls paint() once into the
// hidden near picture and js/ui/water-scene.js copies it each frame, rocking
// it gently up and down, so it costs no more than the reeds on the shore.
// ---------------------------------------------------------------------------

const BoatDeck = (function () {
    "use strict";

    // The shape of each boat's bow from inside. tip: how far up the picture
    // the nose reaches (a share of H, smaller is further out); half: how far
    // either side of the middle the sides are at the bottom of the action
    // (a share of the frame width); nose: half the width of the nose itself;
    // kind: round, square or point; wall: how tall the inside of the side is.
    const SHAPES = {
        raft:  { tip: 0.86, half: 0.33, nose: 0.12, kind: "round", wall: 0 },
        jon:   { tip: 0.835, half: 0.39, nose: 0.1, kind: "square", wall: 9 },
        bass:  { tip: 0.79, half: 0.47, nose: 0.018, kind: "point", wall: 11 },
        bay:   { tip: 0.75, half: 0.57, nose: 0.01, kind: "point", wall: 17 },
        sport: { tip: 0.71, half: 0.68, nose: 0, kind: "point", wall: 22 },
        yacht: { tip: 0.665, half: 0.86, nose: 0, kind: "point", wall: 26 }
    };
    // How each boat looks from inside. floor: what you stand on; wall: the
    // inside of the boat's side; cap: the top edge of the side (the gunwale).
    const LOOKS = {
        raft:  { floor: "#3a4148", lines: "rgba(0,0,0,0.3)", wall: "#59626b", cap: "#8a949d", capWidth: 0, shine: "#c3cad0" },
        jon:   { floor: "#8e98a1", lines: "rgba(40,48,56,0.35)", wall: "#566b3e", cap: "#d3d9de", capWidth: 5, shine: "#f2f5f7" },
        bass:  { floor: "#41454f", lines: "rgba(0,0,0,0.18)", wall: "#232327", cap: "#c8102e", capWidth: 7, shine: "#ff6b78" },
        bay:   { floor: "#d6dade", lines: "rgba(120,130,140,0.22)", wall: "#e9edf0", cap: "#ffffff", capWidth: 8, shine: "#ffffff" },
        sport: { floor: "#eceef0", lines: "rgba(120,130,140,0.2)", wall: "#fbfbfc", cap: "#a8743e", capWidth: 9, shine: "#d39a5c" },
        yacht: { floor: "#b9824a", lines: "rgba(70,40,18,0.5)", wall: "#f4f1ea", cap: "#7a4a24", capWidth: 10, shine: "#c08a55" }
    };
    const PLAIN_LOOK = { floor: "#d4d9dd", lines: "rgba(120,130,140,0.25)", wall: "#eef1f4", cap: "#ffffff", capWidth: 7, shine: "#ffffff" };
    const PLAIN_SHAPE = SHAPES.bay;

    const GOLD = "#d4af37";
    const CHROME = "#e2e6ea";

    function rnd(i) {
        const s = Math.sin(i * 91.7 + 47.3) * 43758.5453;
        return s - Math.floor(s);
    }

    // ---- Shared drawing bits ----------------------------------------------
    function stroke(c, colour, width) {
        c.strokeStyle = colour; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
    }
    function roundRect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
    }
    function lin(c, x0, y0, x1, y1, stops) {
        const g = c.createLinearGradient(x0, y0, x1, y1);
        stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
        return g;
    }
    function dot(c, x, y, r, colour) {
        c.fillStyle = colour; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    // A light with a soft glow round it after dark.
    function light(c, x, y, colour, n, dark) {
        if (dark) {
            const glow = c.createRadialGradient(x, y, 0, x, y, 16 * n);
            glow.addColorStop(0, colour); glow.addColorStop(1, "rgba(0,0,0,0)");
            c.globalAlpha = 0.6; c.fillStyle = glow; c.beginPath(); c.arc(x, y, 16 * n, 0, 7); c.fill(); c.globalAlpha = 1;
        }
        dot(c, x, y, 2.2 * n, colour);
        dot(c, x - 0.6 * n, y - 0.6 * n, 0.8 * n, "rgba(255,255,255,0.7)");
    }
    // A fishing rod standing in a holder at (x, y), leaning by lean.
    function standingRod(c, x, y, len, lean, reel, n) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + lean, y - len);
        stroke(c, "#1d1d1d", 1.6 * n);
        c.beginPath(); c.moveTo(x + lean * 0.12, y - len * 0.12); c.lineTo(x + lean, y - len);
        stroke(c, "rgba(255,255,255,0.3)", 0.5 * n);
        dot(c, x + lean * 0.1, y - len * 0.1, 2.8 * n, reel);
    }
    function holder(c, x, y, n) {
        c.fillStyle = "#2b3036"; c.beginPath(); c.ellipse(x, y, 3.4 * n, 1.6 * n, 0, 0, 7); c.fill();
        c.strokeStyle = "#cfd4d9"; c.lineWidth = 0.9 * n; c.stroke();
    }
    // A stainless cleat lying along the deck.
    function cleat(c, x, y, n, angle, colour) {
        c.save(); c.translate(x, y); c.rotate(angle || 0);
        c.fillStyle = colour || "#cfd4d9";
        roundRect(c, -7 * n, -1.4 * n, 14 * n, 2.8 * n, 1.4 * n); c.fill();
        c.fillRect(-2 * n, -1 * n, 4 * n, 3 * n);
        c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(-6 * n, -1.2 * n, 12 * n, 0.8 * n);
        c.restore();
    }
    // A life ring hanging off a rail, with the boat's name on it.
    function lifeRing(c, x, y, r, name, n) {
        c.lineWidth = r * 0.45;
        for (let k = 0; k < 4; k++) {
            c.strokeStyle = k % 2 ? "#e8442e" : "#f6f3ec";
            c.beginPath(); c.arc(x, y, r, k * Math.PI / 2 - 0.4, (k + 1) * Math.PI / 2 - 0.4); c.stroke();
        }
        if (name) {
            c.fillStyle = "#0f3d33"; c.font = "bold " + Math.max(5, Math.round(4.2 * n)) + "px Georgia, serif";
            c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(name, x, y + r * 1.75);
        }
    }

    // ---- The bow, seen from inside ------------------------------------------
    // Where the boat sits for a picture W wide, with the action laid out H
    // tall and the picture running on down to B. n is one sketch pixel (1 on
    // a phone, a little more on a big window), like the rod's.
    function shapeFor(W, H, B, lookName) {
        const shape = SHAPES[lookName] || PLAIN_SHAPE;
        const frame = Math.min(W, H * 1.1);
        const n = Math.max(0.8, Math.min(1.8, frame / 390));
        const cx = W / 2, tipY = H * shape.tip;
        const half = frame * shape.half, nose = frame * shape.nose;
        function side(sign) {
            return {
                start: { x: cx + sign * half, y: H },
                bend: { x: cx + sign * half * 0.94, y: tipY + (H - tipY) * 0.22 },
                end: { x: cx + sign * nose, y: tipY + (shape.kind === "round" ? (H - tipY) * 0.1 : 0) },
                foot: { x: cx + sign * (half + (B - H) * 0.7), y: B + 14 }
            };
        }
        return {
            W: W, H: H, B: B, n: n, cx: cx, tipY: tipY, frame: frame,
            shape: shape, style: LOOKS[lookName] || PLAIN_LOOK,
            left: side(-1), right: side(1)
        };
    }
    function quad(a, k, b, t) {
        const u = 1 - t;
        return { x: u * u * a.x + 2 * u * t * k.x + t * t * b.x, y: u * u * a.y + 2 * u * t * k.y + t * t * b.y };
    }
    // A point along one side at share t (0 at the back, 1 at the nose).
    function along(side, t) {
        return quad(side.start, side.bend, side.end, t);
    }
    // The nose between the two sides, following on from the left side.
    function noseTo(c, sh, dy) {
        const d = dy || 0, k = sh.shape.kind;
        if (k === "round") {
            c.quadraticCurveTo(sh.cx, sh.tipY - (sh.H - sh.tipY) * 0.12 + d, sh.right.end.x, sh.right.end.y + d);
        } else {
            c.lineTo(sh.right.end.x, sh.right.end.y + d);
        }
    }
    // The top edge of the boat's sides, from the back left round the nose to
    // the back right.
    function gunwale(c, sh, dy) {
        const d = dy || 0, L = sh.left, R = sh.right;
        c.beginPath();
        c.moveTo(L.foot.x, L.foot.y + d);
        c.lineTo(L.start.x, L.start.y + d);
        c.quadraticCurveTo(L.bend.x, L.bend.y + d, L.end.x, L.end.y + d);
        noseTo(c, sh, d);
        c.quadraticCurveTo(R.bend.x, R.bend.y + d, R.start.x, R.start.y + d);
        c.lineTo(R.foot.x, R.foot.y + d);
    }
    // Everything inside the boat, down past the bottom of the picture.
    function insideShape(c, sh) {
        gunwale(c, sh);
        c.lineTo(sh.left.foot.x, sh.left.foot.y);
        c.closePath();
    }
    // One side's top edge only, at share t0 to t1, for rails and stripes.
    function sideLine(c, side, t0, t1, dy) {
        c.beginPath();
        for (let k = 0; k <= 16; k++) {
            const p = along(side, t0 + (t1 - t0) * k / 16);
            if (k === 0) c.moveTo(p.x, p.y + (dy || 0)); else c.lineTo(p.x, p.y + (dy || 0));
        }
    }
    // Floor lines running back from the nose (planks, seams).
    function floorLines(c, sh, count, colour, width) {
        c.beginPath();
        for (let i = 0; i <= count; i++) {
            const x = sh.cx - sh.frame * 1.2 + sh.frame * 2.4 * i / count;
            c.moveTo(sh.cx, sh.tipY); c.lineTo(x, sh.B + 14);
        }
        stroke(c, colour, width);
    }
    // A rail on posts, a lift above the top of both sides, meeting at a
    // pulpit out past the nose (reach: how far past, a share of H).
    function bowRail(c, sh, lift, reach, colour, posts, glass) {
        const n = sh.n, tipOut = { x: sh.cx, y: sh.tipY - sh.H * reach - lift };
        [sh.left, sh.right].forEach(function (side) {
            const pts = [];
            for (let k = 0; k <= posts; k++) {
                const p = along(side, 0.05 + 0.95 * k / posts);
                pts.push({ x: p.x, y: p.y, top: p.y - lift * (0.85 + 0.15 * k / posts) });
            }
            if (glass) {
                // Glass panels between the posts, tinted blue.
                c.fillStyle = "rgba(170,210,230,0.28)";
                c.beginPath(); c.moveTo(pts[0].x, pts[0].y);
                pts.forEach(function (p) { c.lineTo(p.x, p.top); });
                for (let k = pts.length - 1; k >= 0; k--) c.lineTo(pts[k].x, pts[k].y);
                c.fill();
            }
            c.beginPath();
            pts.forEach(function (p) { c.moveTo(p.x, p.y); c.lineTo(p.x, p.top); });
            stroke(c, colour, 1.2 * n);
            c.beginPath(); c.moveTo(pts[0].x, pts[0].top);
            pts.forEach(function (p) { c.lineTo(p.x, p.top); });
            c.lineTo(tipOut.x, tipOut.y);
            stroke(c, colour, 1.9 * n);
        });
        // The pulpit's own legs down to the nose.
        c.beginPath(); c.moveTo(sh.cx, sh.tipY); c.lineTo(tipOut.x, tipOut.y + lift * 0.2);
        stroke(c, colour, 1.4 * n);
        return tipOut;
    }
    // An anchor hanging off the nose.
    function anchor(c, x, y, s, colour) {
        c.strokeStyle = colour; c.lineWidth = s * 0.16; c.lineCap = "round";
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + s);
        c.moveTo(x - s * 0.35, y + s * 0.22); c.lineTo(x + s * 0.35, y + s * 0.22);
        c.moveTo(x - s * 0.5, y + s * 0.62); c.quadraticCurveTo(x, y + s * 1.25, x + s * 0.5, y + s * 0.62);
        c.stroke();
        c.beginPath(); c.arc(x, y - s * 0.1, s * 0.13, 0, 7); c.stroke();
    }

    function bowLights(c, sh, dark) {
        const n = sh.n;
        light(c, sh.left.end.x - 5 * n, sh.left.end.y + 2 * n, "#e0303a", n, dark);
        light(c, sh.right.end.x + 5 * n, sh.right.end.y + 2 * n, "#3ad06a", n, dark);
    }

    // ---- Each boat's own bits, at the bow --------------------------------
    const BOW = {
        raft(c, sh) {
            // "Bobber": a small fat grey tube all round with a round nose,
            // an orange stripe, a grab rope, a plank seat, an oar and a dry
            // bag. Low on the water, with plenty of water either side.
            const n = sh.n, W = sh.W, H = sh.H, tube = sh.frame * 0.085;
            c.save(); insideShape(c, sh); c.clip();
            // The seat, a plank across.
            c.fillStyle = "#c69a5c"; c.fillRect(0, H * 0.965, W, H * 0.028);
            c.fillStyle = "#8e6a3a"; c.fillRect(0, H * 0.99, W, H * 0.006);
            c.strokeStyle = "rgba(90,60,30,0.45)"; c.lineWidth = 0.8 * n; c.beginPath();
            for (let i = 0; i < 6; i++) { const x = W * rnd(i + 4); c.moveTo(x, H * 0.972); c.lineTo(x + 30 * n, H * 0.975); }
            c.stroke();
            // A yellow dry bag.
            c.fillStyle = "#e8b72e"; roundRect(c, sh.cx + sh.frame * 0.05, H * 0.9, 20 * n, 16 * n, 6 * n); c.fill();
            c.fillStyle = "#1d1d1d"; c.fillRect(sh.cx + sh.frame * 0.05 + 3 * n, H * 0.9 + 2 * n, 14 * n, 2 * n);
            c.restore();
            // The tube: dark underside, grey body, a shine along the top.
            gunwale(c, sh, tube * 0.18); stroke(c, "#4a535b", tube);
            gunwale(c, sh, 0); stroke(c, "#8a949d", tube * 0.82);
            gunwale(c, sh, -tube * 0.22); stroke(c, sh.style.shine, tube * 0.2);
            gunwale(c, sh, tube * 0.28); stroke(c, "#e3702e", 2.2 * n);
            // The grab rope, sagging between its loops along the outside.
            [sh.left, sh.right].forEach(function (side) {
                c.beginPath();
                for (let i = 0; i < 5; i++) {
                    const a = along(side, i / 5), b = along(side, (i + 1) / 5);
                    c.moveTo(a.x, a.y - tube * 0.35); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - tube * 0.05, b.x, b.y - tube * 0.35);
                }
                stroke(c, "#ece6d2", 1.2 * n);
            });
            // The oar, lying along the left tube with its blade at the nose.
            const back = along(sh.left, 0.05), front = along(sh.left, 0.85);
            c.beginPath(); c.moveTo(back.x + tube * 0.6, back.y + tube * 0.4); c.lineTo(front.x + tube * 0.5, front.y + tube * 0.5);
            stroke(c, "#8e6a3a", 3 * n);
            c.save(); c.translate(front.x + tube * 0.5, front.y + tube * 0.5);
            c.rotate(Math.atan2(front.y - back.y, front.x - back.x));
            c.fillStyle = "#c69a5c"; c.beginPath(); c.ellipse(8 * n, 0, 11 * n, 3.6 * n, 0, 0, 7); c.fill(); c.restore();
            // Its name on the right tube.
            const p = along(sh.right, 0.45);
            c.save(); c.translate(p.x, p.y + tube * 0.05); c.rotate(Math.atan2(sh.right.start.y - sh.right.end.y, sh.right.start.x - sh.right.end.x) - Math.PI);
            c.fillStyle = "rgba(255,255,255,0.88)"; c.font = "bold " + Math.round(7.5 * n) + "px sans-serif";
            c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BOBBER", 0, 0); c.restore();
        },
        jon(c, sh) {
            // Aluminium jon boat: a flat square nose, olive sides with
            // rivets, ribs across the floor, a bench seat, a cooler and a
            // dent or two. Plain and honest.
            const n = sh.n, W = sh.W, H = sh.H;
            c.save(); insideShape(c, sh); c.clip();
            c.beginPath();
            for (let i = 1; i < 6; i++) {
                const y = sh.tipY + (sh.B - sh.tipY) * Math.pow(i / 6, 1.5);
                c.moveTo(0, y); c.lineTo(W, y);
            }
            stroke(c, "rgba(60,70,78,0.35)", 1.5 * n);
            c.fillStyle = "#b8bfc6"; c.fillRect(0, H * 0.955, W, H * 0.03);
            c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(0, H * 0.955, W, H * 0.005);
            // A blue-lidded cooler.
            const kx = sh.cx - sh.frame * 0.2;
            c.fillStyle = "#e4e8ea"; roundRect(c, kx, H * 0.9, 28 * n, 15 * n, 2 * n); c.fill();
            c.fillStyle = "#2f7fb5"; c.fillRect(kx, H * 0.9, 28 * n, 5 * n);
            c.restore();
            // Rivets along the inside of both sides.
            [sh.left, sh.right].forEach(function (side) {
                for (let i = 1; i < 10; i++) {
                    const p = along(side, i / 10);
                    dot(c, p.x + (side === sh.left ? 4 : -4) * n, p.y + 5 * n, 0.9 * n, "rgba(225,232,236,0.75)");
                }
            });
            // The flat plate across the square nose.
            c.fillStyle = "#b8bfc6"; c.fillRect(sh.left.end.x, sh.tipY - 1 * n, sh.right.end.x - sh.left.end.x, 5 * n);
            c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(sh.left.end.x, sh.tipY - 1 * n, sh.right.end.x - sh.left.end.x, 1 * n);
            // A dent.
            const d = along(sh.right, 0.55);
            c.beginPath(); c.ellipse(d.x, d.y + 1 * n, 6 * n, 1.5 * n, -0.6, 0, 7);
            c.fillStyle = "rgba(70,80,88,0.45)"; c.fill();
        },
        bass(c, sh, dark) {
            // Glitter-red bass boat: a long flat casting deck in grey carpet,
            // metal-flake sides with a chrome rub rail, a trolling motor on
            // the nose, a fish finder, a padded seat and the livewell lid.
            const n = sh.n, W = sh.W, H = sh.H;
            sideLine(c, sh.left, 0, 1, -4 * n); stroke(c, "#e9ecef", 1.4 * n);
            sideLine(c, sh.right, 0, 1, -4 * n); stroke(c, "#e9ecef", 1.4 * n);
            for (let i = 0; i < 90; i++) {
                const p = along(i % 2 ? sh.left : sh.right, rnd(i));
                c.fillStyle = i % 4 === 0 ? "rgba(255,240,200,0.95)" : "rgba(255,170,180,0.7)";
                c.fillRect(p.x + (rnd(i + 3) - 0.5) * 4 * n, p.y + (rnd(i + 7) - 0.5) * 5 * n, 1.1 * n, 1.1 * n);
            }
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "rgba(255,255,255,0.05)";
            for (let i = 0; i < 200; i++) c.fillRect(rnd(i + 20) * W, sh.tipY + rnd(i + 40) * (sh.B - sh.tipY), 1.2 * n, 1.2 * n);
            // Hatch lids in the deck.
            c.strokeStyle = "rgba(0,0,0,0.35)"; c.lineWidth = 1.2 * n;
            roundRect(c, sh.cx - 22 * n, H * 0.86, 44 * n, 14 * n, 4 * n); c.stroke();
            roundRect(c, sh.cx - 30 * n, H * 0.925, 60 * n, 18 * n, 5 * n); c.stroke();
            dot(c, sh.cx, H * 0.934 + 9 * n, 1.6 * n, "#9aa1a8");
            // The foot pedal for the trolling motor.
            c.fillStyle = "#1b1b1f"; roundRect(c, sh.cx + sh.frame * 0.12, H * 0.885, 18 * n, 9 * n, 3 * n); c.fill();
            // The seat: white with a red stripe.
            const sx = sh.cx - sh.frame * 0.24;
            c.fillStyle = "#e8e3d8"; roundRect(c, sx, H * 0.915, 28 * n, 22 * n, 6 * n); c.fill();
            c.fillStyle = "#c8102e"; c.fillRect(sx, H * 0.915 + 9 * n, 28 * n, 3 * n);
            c.restore();
            // The trolling motor: head on the nose, shaft down into the water.
            c.beginPath(); c.moveTo(sh.cx + 2 * n, sh.tipY + 2 * n); c.lineTo(sh.cx + 5 * n, sh.tipY - 16 * n);
            stroke(c, "#2a2a2e", 2.6 * n);
            c.fillStyle = "#2a2a2e"; roundRect(c, sh.cx - 7 * n, sh.tipY - 2 * n, 14 * n, 8 * n, 2.5 * n); c.fill();
            c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(sh.cx + 5 * n, sh.tipY - 16 * n, 4 * n, 1.2 * n, 0, 0, 7); c.fill();
            // The fish finder on the left side.
            const f = along(sh.left, 0.55);
            c.fillStyle = "#1b1e22"; roundRect(c, f.x + 2 * n, f.y - 14 * n, 22 * n, 15 * n, 2 * n); c.fill();
            c.fillStyle = "#2f8fd0"; c.fillRect(f.x + 4 * n, f.y - 12 * n, 18 * n, 11 * n);
            c.beginPath(); c.moveTo(f.x + 4 * n, f.y - 5 * n); c.lineTo(f.x + 9 * n, f.y - 7 * n); c.lineTo(f.x + 14 * n, f.y - 4 * n); c.lineTo(f.x + 22 * n, f.y - 6 * n);
            stroke(c, "#f0c040", 0.8 * n);
            bowLights(c, sh, dark);
        },
        bay(c, sh, dark) {
            // White centre-console bay boat: a pale blue stripe, a padded
            // seat round the front, an anchor hatch, cleats, two rods up, the
            // console's windscreen in front of you and the T-top's roof over
            // your head.
            const n = sh.n, W = sh.W, H = sh.H;
            sideLine(c, sh.left, 0, 1, -4 * n); stroke(c, "#5fa8d3", 2.4 * n);
            sideLine(c, sh.right, 0, 1, -4 * n); stroke(c, "#5fa8d3", 2.4 * n);
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "rgba(110,120,130,0.16)";
            for (let i = 0; i < 260; i++) c.fillRect(rnd(i + 5) * W, sh.tipY + rnd(i + 9) * (sh.B - sh.tipY), 1 * n, 1 * n);
            // The padded bow seat, following the inside of the hull.
            gunwale(c, sh, 16 * n); stroke(c, "#2f6f9f", 9 * n);
            gunwale(c, sh, 14 * n); stroke(c, "rgba(255,255,255,0.25)", 1.2 * n);
            // The anchor hatch.
            c.strokeStyle = "rgba(90,100,110,0.55)"; c.lineWidth = 1.2 * n;
            roundRect(c, sh.cx - 14 * n, sh.tipY + 12 * n, 28 * n, 13 * n, 3 * n); c.stroke();
            // The top of the console with its windscreen, in front of you.
            const top = H * 0.965;
            c.fillStyle = "#f4f6f8"; roundRect(c, sh.cx - sh.frame * 0.2, top, sh.frame * 0.4, sh.B, 10 * n); c.fill();
            c.fillStyle = "rgba(40,70,90,0.55)";
            c.beginPath(); c.moveTo(sh.cx - sh.frame * 0.18, top + 2 * n); c.lineTo(sh.cx - sh.frame * 0.15, top - H * 0.04);
            c.lineTo(sh.cx + sh.frame * 0.15, top - H * 0.04); c.lineTo(sh.cx + sh.frame * 0.18, top + 2 * n); c.fill();
            c.strokeStyle = "#cfd4d9"; c.lineWidth = 1.6 * n; c.stroke();
            c.restore();
            [0.3, 0.7].forEach(function (t) {
                [sh.left, sh.right].forEach(function (side) {
                    const p = along(side, t);
                    cleat(c, p.x + (side === sh.left ? 7 : -7) * n, p.y + 3 * n, n, Math.atan2(side.end.y - side.start.y, side.end.x - side.start.x));
                });
            });
            const r1 = along(sh.right, 0.25), r2 = along(sh.right, 0.38);
            holder(c, r1.x, r1.y, n); standingRod(c, r1.x, r1.y, H * 0.3, sh.frame * 0.06, "#cfd4d9", n);
            holder(c, r2.x, r2.y, n); standingRod(c, r2.x, r2.y, H * 0.27, sh.frame * 0.09, "#cfd4d9", n);
            // The edge of the T-top's navy roof over your head.
            c.fillStyle = "#1d4e89"; c.beginPath();
            c.moveTo(-4, -4); c.lineTo(W + 4, -4); c.lineTo(W + 4, H * 0.035);
            c.quadraticCurveTo(W / 2, H * 0.07, -4, H * 0.035); c.closePath(); c.fill();
            c.beginPath(); c.moveTo(-4, H * 0.035); c.quadraticCurveTo(W / 2, H * 0.07, W + 4, H * 0.035);
            stroke(c, "rgba(255,255,255,0.3)", 1.2 * n);
            bowLights(c, sh, dark);
        },
        sport(c, sh, dark) {
            // "Reel Time": a big flared bow, white with a dark green stripe
            // and a varnished teak edge, a chrome bow rail out to a pulpit
            // with the anchor, a deck hatch, cleats, the outriggers up both
            // sides and the life ring with her name.
            const n = sh.n, W = sh.W, H = sh.H;
            sideLine(c, sh.left, 0, 1, -5 * n); stroke(c, "#0f3d33", 3 * n);
            sideLine(c, sh.right, 0, 1, -5 * n); stroke(c, "#0f3d33", 3 * n);
            sideLine(c, sh.left, 0, 1, -1 * n); stroke(c, sh.style.shine, 1.2 * n);
            sideLine(c, sh.right, 0, 1, -1 * n); stroke(c, sh.style.shine, 1.2 * n);
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "rgba(110,120,130,0.15)";
            for (let i = 0; i < 260; i++) c.fillRect(rnd(i + 5) * W, sh.tipY + rnd(i + 9) * (sh.B - sh.tipY), 1 * n, 1 * n);
            // The foredeck hatch: a square of smoked glass in a frame.
            const hy = sh.tipY + (H - sh.tipY) * 0.42;
            c.fillStyle = "#c9ced3"; roundRect(c, sh.cx - 20 * n, hy, 40 * n, 26 * n, 4 * n); c.fill();
            c.fillStyle = "rgba(30,50,60,0.7)"; roundRect(c, sh.cx - 16 * n, hy + 3 * n, 32 * n, 20 * n, 3 * n); c.fill();
            c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(sh.cx - 14 * n, hy + 5 * n, 12 * n, 2 * n);
            // The windscreen of the bridge you're standing behind.
            const top = H * 0.975;
            c.fillStyle = "rgba(20,40,55,0.75)";
            c.beginPath(); c.moveTo(-4, top + H * 0.01); c.quadraticCurveTo(W / 2, top - H * 0.035, W + 4, top + H * 0.01);
            c.lineTo(W + 4, sh.B + 4); c.lineTo(-4, sh.B + 4); c.fill();
            c.beginPath(); c.moveTo(-4, top + H * 0.01); c.quadraticCurveTo(W / 2, top - H * 0.035, W + 4, top + H * 0.01);
            stroke(c, CHROME, 1.8 * n);
            c.restore();
            [0.45, 0.85].forEach(function (t) {
                [sh.left, sh.right].forEach(function (side) {
                    const p = along(side, t);
                    cleat(c, p.x + (side === sh.left ? 9 : -9) * n, p.y + 4 * n, n, Math.atan2(side.end.y - side.start.y, side.end.x - side.start.x));
                });
            });
            const pulpit = bowRail(c, sh, H * 0.03, 0.02, "#d0d6dc", 7, false);
            anchor(c, pulpit.x, pulpit.y + H * 0.012, 9 * n, "#9aa1a8");
            // The outriggers, up both sides out of the picture.
            [-1, 1].forEach(function (sign) {
                const foot = along(sign < 0 ? sh.left : sh.right, 0.12);
                c.beginPath(); c.moveTo(foot.x, foot.y); c.lineTo(sh.cx + sign * W * 0.62, -10);
                stroke(c, "#c9cfd5", 2.2 * n);
                c.beginPath(); c.moveTo(foot.x, foot.y); c.lineTo(sh.cx + sign * W * 0.62, -10);
                stroke(c, "rgba(255,255,255,0.5)", 0.6 * n);
            });
            const ring = along(sh.left, 0.3);
            lifeRing(c, ring.x + 4 * n, ring.y - H * 0.012, 7 * n, "REEL TIME", n);
            bowLights(c, sh, dark);
        },
        yacht(c, sh, dark) {
            // "Leviathan", seen from up on her flybridge: a long teak foredeck
            // spreading wide, cream sun pads with cushions, glass rails on
            // chrome posts with a gold top, a gold anchor at the pulpit, a
            // pennant on its staff, and the curved bridge glass at your feet.
            const n = sh.n, W = sh.W, H = sh.H;
            // Her black topsides show past the white bulwark, with gold.
            sideLine(c, sh.left, 0, 1, -6 * n); stroke(c, "#20262c", 4 * n);
            sideLine(c, sh.right, 0, 1, -6 * n); stroke(c, "#20262c", 4 * n);
            sideLine(c, sh.left, 0, 1, -3.6 * n); stroke(c, GOLD, 1.2 * n);
            sideLine(c, sh.right, 0, 1, -3.6 * n); stroke(c, GOLD, 1.2 * n);
            c.save(); insideShape(c, sh); c.clip();
            // The king plank down the middle, with gold-leaf inlay.
            c.beginPath(); c.moveTo(sh.cx, sh.tipY); c.lineTo(sh.cx - 7 * n, sh.B); c.lineTo(sh.cx + 7 * n, sh.B); c.closePath();
            c.fillStyle = "#a06a38"; c.fill();
            c.beginPath(); c.moveTo(sh.cx, sh.tipY); c.lineTo(sh.cx, sh.B); stroke(c, "rgba(212,175,55,0.7)", 0.9 * n);
            // The windlass and chain, gold.
            c.fillStyle = "#3a3f45"; roundRect(c, sh.cx - 8 * n, sh.tipY + 10 * n, 16 * n, 10 * n, 3 * n); c.fill();
            dot(c, sh.cx, sh.tipY + 15 * n, 3.4 * n, GOLD);
            c.beginPath(); c.moveTo(sh.cx, sh.tipY + 10 * n); c.lineTo(sh.cx, sh.tipY + 1 * n);
            c.setLineDash([1.5 * n, 1.2 * n]); stroke(c, "#8a8f95", 1.6 * n); c.setLineDash([]);
            // Sun pads: two big cream cushions with pillows and gold piping.
            const py = sh.tipY + (H - sh.tipY) * 0.42;
            [-1, 1].forEach(function (sign) {
                const x0 = sh.cx + (sign < 0 ? -sh.frame * 0.26 : sh.frame * 0.02);
                c.fillStyle = "rgba(0,0,0,0.18)"; roundRect(c, x0 + 2 * n, py + 3 * n, sh.frame * 0.24, H * 0.085, 7 * n); c.fill();
                c.fillStyle = "#f3ede0"; roundRect(c, x0, py, sh.frame * 0.24, H * 0.085, 7 * n); c.fill();
                c.strokeStyle = GOLD; c.lineWidth = 1 * n; c.stroke();
                c.fillStyle = "#fbf8f1"; roundRect(c, x0 + 5 * n, py + 3 * n, sh.frame * 0.24 - 10 * n, H * 0.022, 5 * n); c.fill();
                c.fillStyle = "#0f3d33"; roundRect(c, x0 + sh.frame * 0.09, py + 3.5 * n, sh.frame * 0.06, H * 0.018, 4 * n); c.fill();
            });
            // The curved glass of the bridge below you, catching the sky.
            const top = H * 0.955;
            c.fillStyle = lin(c, 0, top - H * 0.04, 0, sh.B, [[0, "rgba(40,70,95,0.92)"], [0.4, "rgba(12,28,40,0.95)"], [1, "#0b1820"]]);
            c.beginPath(); c.moveTo(-4, top + H * 0.02); c.quadraticCurveTo(W / 2, top - H * 0.05, W + 4, top + H * 0.02);
            c.lineTo(W + 4, sh.B + 4); c.lineTo(-4, sh.B + 4); c.fill();
            c.fillStyle = "rgba(255,255,255,0.12)";
            c.beginPath(); c.moveTo(W * 0.2, top + H * 0.005); c.lineTo(W * 0.32, top - H * 0.008); c.lineTo(W * 0.3, sh.B); c.lineTo(W * 0.16, sh.B); c.fill();
            c.beginPath(); c.moveTo(-4, top + H * 0.02); c.quadraticCurveTo(W / 2, top - H * 0.05, W + 4, top + H * 0.02);
            stroke(c, GOLD, 1.6 * n);
            // Little deck lights along the inside of the bulwark after dark.
            if (dark) {
                [sh.left, sh.right].forEach(function (side) {
                    for (let i = 1; i < 8; i++) {
                        const p = along(side, i / 8);
                        const g = c.createRadialGradient(p.x, p.y + 12 * n, 0, p.x, p.y + 12 * n, 9 * n);
                        g.addColorStop(0, "rgba(255,224,138,0.6)"); g.addColorStop(1, "rgba(255,224,138,0)");
                        c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y + 12 * n, 9 * n, 0, 7); c.fill();
                        dot(c, p.x, p.y + 12 * n, 1.3 * n, "#ffe08a");
                    }
                });
            }
            c.restore();
            [0.3, 0.6, 0.88].forEach(function (t) {
                [sh.left, sh.right].forEach(function (side) {
                    const p = along(side, t);
                    cleat(c, p.x + (side === sh.left ? 10 : -10) * n, p.y + 5 * n, n, Math.atan2(side.end.y - side.start.y, side.end.x - side.start.x), "#e8d48a");
                });
            });
            const pulpit = bowRail(c, sh, H * 0.034, 0.025, CHROME, 9, true);
            // Gold along the top of the rail.
            [sh.left, sh.right].forEach(function (side) {
                sideLine(c, side, 0.05, 1, -H * 0.034); stroke(c, GOLD, 0.8 * n);
            });
            anchor(c, pulpit.x, pulpit.y + H * 0.014, 10 * n, GOLD);
            // The pennant on its staff at the nose.
            c.beginPath(); c.moveTo(sh.cx, sh.tipY); c.lineTo(sh.cx, sh.tipY - H * 0.1); stroke(c, "#e8e3d8", 1.4 * n);
            c.fillStyle = "#0f3d33"; c.beginPath(); c.moveTo(sh.cx, sh.tipY - H * 0.1);
            c.lineTo(sh.cx + 18 * n, sh.tipY - H * 0.09); c.lineTo(sh.cx, sh.tipY - H * 0.08); c.fill();
            c.fillStyle = GOLD; c.beginPath(); c.moveTo(sh.cx, sh.tipY - H * 0.1); c.lineTo(sh.cx + 10 * n, sh.tipY - H * 0.0945); c.lineTo(sh.cx, sh.tipY - H * 0.091); c.fill();
            dot(c, sh.cx, sh.tipY - H * 0.1, 1.6 * n, GOLD);
            bowLights(c, sh, dark);
        }
    };

    function paintBow(c, W, H, B, lookName, dark) {
        const sh = shapeFor(W, H, B, lookName);
        const style = sh.style, n = sh.n;
        // The floor.
        insideShape(c, sh);
        c.fillStyle = style.floor; c.fill();
        c.save(); insideShape(c, sh); c.clip();
        floorLines(c, sh, lookName === "yacht" ? 34 : lookName === "raft" ? 0 : 14, style.lines, (lookName === "yacht" ? 0.9 : 0.8) * n);
        // The inside of the boat's side: a band just under its top edge,
        // taller on a bigger boat.
        if (sh.shape.wall > 0) {
            gunwale(c, sh, 0); stroke(c, style.wall, sh.shape.wall * 2 * n);
            gunwale(c, sh, sh.shape.wall * n); stroke(c, "rgba(0,0,0,0.13)", 2 * n);
        }
        c.restore();
        // The top edge itself.
        if (style.capWidth > 0) {
            gunwale(c, sh, 0); stroke(c, style.cap, style.capWidth * n);
            gunwale(c, sh, -style.capWidth * 0.3 * n); stroke(c, style.shine, 1.1 * n);
        }
        if (BOW[lookName]) {
            BOW[lookName](c, sh, dark);
        }
    }

    // ---- The yacht's back and sides -----------------------------------------
    // The frame width and sketch pixel for the other views.
    function unitFor(W, H) {
        const frame = Math.min(W, H * 1.1);
        return { frame: frame, n: Math.max(0.8, Math.min(1.8, frame / 390)) };
    }

    // Where the top of the back of the boat (the transom) is at x.
    function sternY(W, H, x) {
        const t = x / W;
        return H * (0.83 - 0.025 * Math.sin(Math.PI * Math.min(1, Math.max(0, t))));
    }

    function paintStern(c, W, H, B, dark) {
        // Looking back over the cockpit: the wake spreading out behind on
        // the water, the swim platform, the transom with its teak cap and
        // gold line, rods out of the corner holders, and the fighting chair.
        const u = unitFor(W, H), n = u.n, cx = W / 2;
        // The wake: churned white water fanning out from the back.
        const horizonGuess = H * 0.42;
        c.fillStyle = lin(c, 0, H * 0.81, 0, horizonGuess + H * 0.05, [[0, "rgba(235,245,248,0.22)"], [1, "rgba(235,245,248,0)"]]);
        c.beginPath(); c.moveTo(cx - u.frame * 0.2, H * 0.81); c.quadraticCurveTo(cx - u.frame * 0.06, H * 0.6, cx, horizonGuess + H * 0.05);
        c.quadraticCurveTo(cx + u.frame * 0.06, H * 0.6, cx + u.frame * 0.2, H * 0.81); c.fill();
        c.strokeStyle = "rgba(240,248,250,0.5)"; c.lineCap = "round";
        for (let i = 0; i < 70; i++) {
            const t = Math.pow(rnd(i + 1), 1.4), y = H * 0.81 - (H * 0.81 - horizonGuess - H * 0.05) * t;
            const spread = u.frame * 0.2 * Math.pow(1 - t, 1.6) + u.frame * 0.005;
            c.strokeStyle = "rgba(240,248,250," + (0.55 * (1 - t)).toFixed(2) + ")";
            const x = cx + (rnd(i + 2) - 0.5) * 2 * spread;
            c.lineWidth = (2.2 - t * 1.6) * n;
            c.beginPath(); c.moveTo(x, y); c.lineTo(x + (6 - t * 4) * n, y); c.stroke();
        }
        // The two arms of the wake, out to each side.
        [-1, 1].forEach(function (sign) {
            c.beginPath(); c.moveTo(cx + sign * u.frame * 0.25, H * 0.8);
            c.quadraticCurveTo(cx + sign * u.frame * 0.45, H * 0.62, cx + sign * u.frame * 0.75, horizonGuess + H * 0.08);
            stroke(c, "rgba(240,248,250,0.35)", 2 * n);
        });
        // The swim platform, a teak step just past the transom.
        c.fillStyle = "#b9824a";
        roundRect(c, cx - u.frame * 0.36, H * 0.795, u.frame * 0.72, H * 0.03, 4 * n); c.fill();
        c.strokeStyle = "rgba(70,40,18,0.5)"; c.lineWidth = 0.7 * n; c.beginPath();
        for (let i = 1; i < 10; i++) { const x = cx - u.frame * 0.36 + u.frame * 0.072 * i; c.moveTo(x, H * 0.797); c.lineTo(x, H * 0.823); }
        c.stroke();
        // The cockpit floor, teak, with seams running back to the transom.
        c.beginPath(); c.moveTo(-4, sternY(W, H, 0));
        for (let x = 0; x <= W; x += 8) c.lineTo(x, sternY(W, H, x));
        c.lineTo(W + 4, B + 4); c.lineTo(-4, B + 4); c.closePath();
        c.fillStyle = "#b9824a"; c.fill();
        c.save(); c.clip();
        c.beginPath();
        for (let i = 0; i <= 30; i++) { const x = -W * 0.5 + W * 2 * i / 30; c.moveTo(cx + (x - cx) * 0.35, H * 0.8); c.lineTo(x, B + 4); }
        stroke(c, "rgba(70,40,18,0.5)", 0.9 * n);
        // The inside of the transom: white, with a gold line.
        c.beginPath(); c.moveTo(-4, sternY(W, H, 0));
        for (let x = 0; x <= W; x += 8) c.lineTo(x, sternY(W, H, x));
        stroke(c, "#f4f1ea", 30 * n);
        c.beginPath();
        for (let x = 0; x <= W; x += 8) { if (x === 0) c.moveTo(x, sternY(W, H, x) + 12 * n); else c.lineTo(x, sternY(W, H, x) + 12 * n); }
        stroke(c, GOLD, 1.2 * n);
        c.restore();
        // The teak cap along the top of the transom.
        c.beginPath();
        for (let x = -4; x <= W + 8; x += 8) { if (x === -4) c.moveTo(x, sternY(W, H, x)); else c.lineTo(x, sternY(W, H, x)); }
        stroke(c, "#7a4a24", 9 * n);
        c.beginPath();
        for (let x = -4; x <= W + 8; x += 8) { if (x === -4) c.moveTo(x, sternY(W, H, x) - 3 * n); else c.lineTo(x, sternY(W, H, x) - 3 * n); }
        stroke(c, "#c08a55", 1.2 * n);
        // Gold cleats and rods out of the corner holders.
        [0.16, 0.84].forEach(function (t) {
            const x = W * t, y = sternY(W, H, x);
            cleat(c, x, y + 2 * n, n, 0, "#e8d48a");
        });
        [[0.08, -0.05], [0.13, -0.02], [0.87, 0.02], [0.92, 0.05]].forEach(function (r) {
            const x = W * r[0], y = sternY(W, H, x);
            holder(c, x, y, n);
            standingRod(c, x, y, H * 0.3, u.frame * r[1] * 2.2, GOLD, n);
        });
        // The fighting chair: gold pedestal and footrest, cream seat, a
        // gimbal for the rod, its back to you.
        const fx = cx - u.frame * 0.04, fy = H * 0.9;
        c.fillStyle = "#b8922a"; c.fillRect(fx - 4 * n, fy, 8 * n, B - fy + 4);
        c.fillStyle = GOLD; roundRect(c, fx - 20 * n, fy + H * 0.035, 40 * n, 4 * n, 2 * n); c.fill();
        c.fillStyle = "rgba(0,0,0,0.2)"; roundRect(c, fx - 21 * n, fy - 26 * n, 44 * n, 34 * n, 9 * n); c.fill();
        c.fillStyle = "#f1ebde"; roundRect(c, fx - 22 * n, fy - 28 * n, 44 * n, 34 * n, 9 * n); c.fill();
        c.strokeStyle = GOLD; c.lineWidth = 1.2 * n; c.stroke();
        c.strokeStyle = "rgba(160,140,110,0.5)"; c.lineWidth = 0.9 * n; c.beginPath();
        for (let k = 1; k < 4; k++) { c.moveTo(fx - 22 * n + 11 * n * k, fy - 26 * n); c.lineTo(fx - 22 * n + 11 * n * k, fy + 4 * n); }
        c.stroke();
        c.fillStyle = "#20262c"; roundRect(c, fx - 3 * n, fy + 6 * n, 6 * n, 9 * n, 2 * n); c.fill();
        // Lights along the transom after dark.
        if (dark) {
            for (let i = 1; i < 9; i++) {
                const x = W * i / 9;
                light(c, x, sternY(W, H, x) + 14 * n, "#ffe08a", n * 0.7, true);
            }
            light(c, cx, sternY(W, H, cx) - 2 * n, "#ffffff", n, true);
        }
    }

    // The top of the side rail across the picture, looking out over the
    // left side (port), with the bow off to the right where it curves down.
    function sideY(W, H, x) {
        const t = x / W;
        return H * (0.84 + 0.005 * Math.sin(t * 3)) + (t > 0.8 ? Math.pow((t - 0.8) / 0.2, 2) * H * 0.06 : 0);
    }

    function paintSide(c, W, H, B, dark, mirrored) {
        // Looking out over the side: a white bulwark with a teak cap and a
        // gold line, glass panels on chrome posts above it, a long cream sun
        // pad along the side deck, an outrigger going up, and the life ring.
        // The bow is off to one side, where the rail curves away.
        const u = unitFor(W, H), n = u.n;
        function railPath(dy) {
            c.beginPath();
            for (let x = -4; x <= W + 8; x += 6) { const y = sideY(W, H, x) + dy; if (x === -4) c.moveTo(x, y); else c.lineTo(x, y); }
        }
        // The glass and posts above the rail.
        const lift = H * 0.05;
        c.fillStyle = "rgba(170,210,230,0.24)";
        railPath(0); c.lineTo(W + 8, sideY(W, H, W) - lift); c.lineTo(-4, sideY(W, H, 0) - lift); c.closePath();
        c.save(); c.clip();
        c.fillRect(-4, 0, W + 12, H);
        c.restore();
        c.beginPath();
        for (let i = 0; i <= 9; i++) { const x = W * i / 9, y = sideY(W, H, x); c.moveTo(x, y); c.lineTo(x, y - lift); }
        stroke(c, CHROME, 1.4 * n);
        railPath(-lift); stroke(c, CHROME, 2.2 * n);
        railPath(-lift - 1.5 * n); stroke(c, GOLD, 0.8 * n);
        // The deck and the inside of the bulwark, down to the bottom.
        railPath(0); c.lineTo(W + 8, B + 4); c.lineTo(-4, B + 4); c.closePath();
        c.fillStyle = "#b9824a"; c.fill();
        c.save(); c.clip();
        railPath(14 * n); stroke(c, "#f4f1ea", 28 * n);
        railPath(26 * n); stroke(c, GOLD, 1.1 * n);
        c.strokeStyle = "rgba(70,40,18,0.45)"; c.lineWidth = 0.9 * n; c.beginPath();
        for (let i = 0; i < 6; i++) { const y = H * 0.9 + i * H * 0.02 + (B - H) * i / 6; c.moveTo(-4, y); c.lineTo(W + 4, y + H * 0.005); }
        c.stroke();
        // The long sun pad along the side deck.
        const py = H * 0.93;
        c.fillStyle = "rgba(0,0,0,0.18)"; roundRect(c, W * 0.06, py + 3 * n, W * 0.62, H * 0.06, 8 * n); c.fill();
        c.fillStyle = "#f3ede0"; roundRect(c, W * 0.05, py, W * 0.62, H * 0.06, 8 * n); c.fill();
        c.strokeStyle = GOLD; c.lineWidth = 1 * n; c.stroke();
        [0.12, 0.3, 0.48].forEach(function (t) {
            c.fillStyle = t === 0.3 ? "#0f3d33" : "#fbf8f1"; roundRect(c, W * t, py + 3 * n, W * 0.12, H * 0.025, 6 * n); c.fill();
        });
        c.restore();
        // The teak cap.
        railPath(0); stroke(c, "#7a4a24", 9 * n);
        railPath(-3 * n); stroke(c, "#c08a55", 1.2 * n);
        // Gold cleats.
        [0.22, 0.6].forEach(function (t) { cleat(c, W * t, sideY(W, H, W * t) + 2 * n, n, 0, "#e8d48a"); });
        // The outrigger, up out of the picture.
        const ox = W * 0.12, oy = sideY(W, H, ox);
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(-W * 0.1, -10); stroke(c, "#c9cfd5", 2.4 * n);
        c.beginPath(); c.moveTo(ox, oy); c.lineTo(-W * 0.1, -10); stroke(c, "rgba(255,255,255,0.5)", 0.7 * n);
        c.beginPath(); c.moveTo(-W * 0.02, H * 0.2); c.lineTo(W * 0.45, H * 0.6); stroke(c, "rgba(255,255,255,0.25)", 0.6 * n);
        // The running light up at the bow end: red on the left side, green
        // on the right.
        const lx = W * 0.95;
        light(c, lx, sideY(W, H, lx) - 4 * n, mirrored ? "#3ad06a" : "#e0303a", n, dark);
        // Little deck lights after dark.
        if (dark) {
            for (let i = 1; i < 9; i++) {
                const x = W * i / 9;
                light(c, x, sideY(W, H, x) + 18 * n, "#ffe08a", n * 0.7, true);
            }
        }
    }

    // The life ring on the side rail, painted unmirrored so its name reads.
    function sideRing(c, W, H, mirrored) {
        const u = unitFor(W, H), n = u.n;
        const x0 = W * 0.36, x = mirrored ? W - x0 : x0;
        lifeRing(c, x, sideY(W, H, x0) - H * 0.025, 8 * n, "LEVIATHAN", n);
    }

    return {
        /**
         * The boat with this look (boats.json "look"), seen from inside,
         * from one side of it (view: bow, stern, port or starboard - only
         * the yacht is drawn from more than its bow), painted into c. W, H
         * and B are the picture's width, the height the action is laid out
         * in, and its very bottom (see venue-scenery.js).
         */
        paint: function (c, W, H, B, lookName, time, view) {
            const dark = time === "night" || time === "dusk";
            c.save();
            if (lookName === "yacht" && view === "stern") {
                paintStern(c, W, H, B, dark);
            } else if (lookName === "yacht" && (view === "port" || view === "starboard")) {
                const mirrored = view === "starboard";
                c.save();
                if (mirrored) { c.translate(W, 0); c.scale(-1, 1); }
                paintSide(c, W, H, B, dark, mirrored);
                c.restore();
                sideRing(c, W, H, mirrored);
            } else {
                paintBow(c, W, H, B, lookName, dark);
            }
            c.restore();
            c.lineWidth = 1; c.globalAlpha = 1; c.setLineDash([]);
        },
        // Where the gull lands on the boat's rail: { x, y } in page pixels.
        railSpot: function (W, H, B, lookName, view) {
            if (lookName === "yacht" && view === "stern") {
                return { x: W * 0.72, y: sternY(W, H, W * 0.72) - 2 };
            }
            if (lookName === "yacht" && (view === "port" || view === "starboard")) {
                const x = W * 0.72;
                return { x: view === "starboard" ? W - x : x, y: sideY(W, H, x) - 2 };
            }
            const sh = shapeFor(W, H, B, lookName);
            const p = along(sh.right, 0.42);
            const lift = lookName === "raft" ? sh.frame * 0.04 : 0;
            return { x: p.x, y: p.y - lift };
        }
    };
})();
