// ---------------------------------------------------------------------------
// boat-deck.js
// Your own boat, seen from inside it, at the bottom of the fishing water
// (Angel, 2026-10-14: out on a boat the game still showed you standing on
// the shore). The far side of the place stays as it is; the shore pieces at
// your feet are left behind (sceneFromBoat in js/game/venue-scene.js) and
// this draws the boat you're standing in instead: the bow out ahead to the
// left, the side of the boat running across the bottom, and the floor under
// your feet down to the very bottom of the picture.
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

    // How each boat looks from inside. floor: what you stand on; wall: the
    // inside of the boat's side; cap: the top edge of the side (the gunwale).
    const LOOKS = {
        raft:  { floor: "#3a4148", lines: "rgba(0,0,0,0.28)", wall: "#59626b", cap: "#8a949d", capWidth: 15, shine: "#c3cad0" },
        jon:   { floor: "#8e98a1", lines: "rgba(40,48,56,0.35)", wall: "#566b3e", cap: "#d3d9de", capWidth: 6, shine: "#f2f5f7", blunt: 0.08 },
        bass:  { floor: "#41454f", lines: "rgba(0,0,0,0.18)", wall: "#232327", cap: "#c8102e", capWidth: 8, shine: "#ff6b78" },
        bay:   { floor: "#d4d9dd", lines: "rgba(120,130,140,0.25)", wall: "#e9edf0", cap: "#ffffff", capWidth: 8, shine: "#ffffff", stripe: "#5fa8d3" },
        sport: { floor: "#e6e9ec", lines: "rgba(120,130,140,0.22)", wall: "#fbfbfc", cap: "#a8743e", capWidth: 8, shine: "#d39a5c", stripe: "#0f3d33" },
        yacht: { floor: "#b07a44", lines: "rgba(70,40,18,0.55)", wall: "#1c2228", cap: "#7a4a24", capWidth: 9, shine: "#b5784a", stripe: "#d4af37" }
    };
    const PLAIN = { floor: "#d4d9dd", lines: "rgba(120,130,140,0.25)", wall: "#eef1f4", cap: "#ffffff", capWidth: 7, shine: "#ffffff" };

    function rnd(i) {
        const s = Math.sin(i * 91.7 + 47.3) * 43758.5453;
        return s - Math.floor(s);
    }

    // Where the boat sits for a picture W wide, with the action laid out
    // H tall and the picture running on down to B. n is one sketch pixel
    // (1 on a phone, a little more on a big window), like the rod's.
    function shapeFor(W, H, B, lookName) {
        const style = LOOKS[lookName] || PLAIN;
        const n = Math.max(0.8, Math.min(1.8, Math.min(W, H * 1.1) / 390));
        const blunt = W * (style.blunt || 0);
        const tip = { x: W * 0.3, y: H * 0.815 };
        return {
            W: W, H: H, B: B, n: n, style: style,
            tipLeft: { x: tip.x - blunt / 2, y: tip.y + blunt * 0.08 },
            tipRight: { x: tip.x + blunt / 2, y: tip.y },
            tip: tip,
            leftStart: { x: -W * 0.05, y: H * 0.975 },
            leftBend: { x: W * 0.08, y: H * 0.87 },
            rightBend: { x: W * 0.62, y: H * 0.85 },
            rightEnd: { x: W * 1.05, y: H * 0.93 }
        };
    }

    // The top edge of the boat's sides, bow and all.
    function gunwale(c, sh, dy) {
        const d = dy || 0;
        c.beginPath();
        c.moveTo(sh.leftStart.x, sh.leftStart.y + d);
        c.quadraticCurveTo(sh.leftBend.x, sh.leftBend.y + d, sh.tipLeft.x, sh.tipLeft.y + d);
        c.lineTo(sh.tipRight.x, sh.tipRight.y + d);
        c.quadraticCurveTo(sh.rightBend.x, sh.rightBend.y + d, sh.rightEnd.x, sh.rightEnd.y + d);
    }
    // Everything inside the boat, down to the bottom of the picture.
    function insideShape(c, sh) {
        gunwale(c, sh);
        c.lineTo(sh.rightEnd.x, sh.B + 12);
        c.lineTo(sh.leftStart.x, sh.B + 12);
        c.closePath();
    }
    function quad(a, k, b, t) {
        const u = 1 - t;
        return { x: u * u * a.x + 2 * u * t * k.x + t * t * b.x, y: u * u * a.y + 2 * u * t * k.y + t * t * b.y };
    }
    // A point on the right-hand side of the boat at share t (0 at the bow,
    // 1 off the right edge), and on the left (0 at the back, 1 at the bow).
    function rightAt(sh, t) {
        return quad(sh.tipRight, sh.rightBend, sh.rightEnd, t);
    }
    function leftAt(sh, t) {
        return quad(sh.leftStart, sh.leftBend, sh.tipLeft, t);
    }
    // How high the top of the right-hand side is at x.
    function railYAt(sh, x) {
        let low = 0, high = 1;
        for (let k = 0; k < 18; k++) {
            const mid = (low + high) / 2;
            if (rightAt(sh, mid).x < x) low = mid; else high = mid;
        }
        return rightAt(sh, (low + high) / 2).y;
    }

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
    // Floor lines running back from the bow (planks, ribs, seams).
    function floorLines(c, sh, count, colour, width) {
        c.beginPath();
        for (let i = 0; i <= count; i++) {
            const x = -sh.W * 0.4 + sh.W * 1.8 * i / count;
            c.moveTo(sh.tip.x, sh.tip.y); c.lineTo(x, sh.B + 12);
        }
        stroke(c, colour, width);
    }
    // A fishing rod standing up in a holder at (x, y), leaning by lean.
    function standingRod(c, x, y, len, lean, reel, n) {
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + lean, y - len);
        stroke(c, "#1d1d1d", 1.6 * n);
        c.beginPath(); c.moveTo(x + lean * 0.12, y - len * 0.12); c.lineTo(x + lean, y - len);
        stroke(c, "rgba(255,255,255,0.3)", 0.5 * n);
        c.fillStyle = reel; c.beginPath(); c.arc(x + lean * 0.1, y - len * 0.1, 2.6 * n, 0, 7); c.fill();
    }
    function holder(c, x, y, n) {
        c.fillStyle = "#2b3036"; c.beginPath(); c.ellipse(x, y, 3.4 * n, 1.6 * n, 0, 0, 7); c.fill();
        c.strokeStyle = "#cfd4d9"; c.lineWidth = 0.9 * n; c.stroke();
    }
    // The red and green running lights on the bow, glowing after dark.
    function bowLights(c, sh, time) {
        const n = sh.n, dark = time === "night" || time === "dusk";
        [[sh.tipLeft.x - 4 * n, sh.tipLeft.y + 1 * n, "#e0303a"], [sh.tipRight.x + 4 * n, sh.tipRight.y, "#3ad06a"]].forEach(function (light) {
            if (dark) {
                const glow = c.createRadialGradient(light[0], light[1], 0, light[0], light[1], 14 * n);
                glow.addColorStop(0, light[2]); glow.addColorStop(1, "rgba(0,0,0,0)");
                c.globalAlpha = 0.55; c.fillStyle = glow;
                c.beginPath(); c.arc(light[0], light[1], 14 * n, 0, 7); c.fill(); c.globalAlpha = 1;
            }
            c.fillStyle = light[2]; c.beginPath(); c.arc(light[0], light[1], 2 * n, 0, 7); c.fill();
        });
    }
    // A rail on short posts just above the side of the boat.
    function rail(c, sh, lift, colour, posts) {
        const n = sh.n;
        gunwale(c, sh, -lift);
        stroke(c, colour, 1.8 * n);
        c.beginPath();
        for (let i = 1; i < posts; i++) {
            const p = rightAt(sh, i / posts * 0.95);
            c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - lift);
            const q = leftAt(sh, 0.15 + i / posts * 0.85);
            c.moveTo(q.x, q.y); c.lineTo(q.x, q.y - lift);
        }
        stroke(c, colour, 1.2 * n);
    }

    // ---- Each boat's own bits ---------------------------------------------
    const DETAILS = {
        raft(c, sh) {
            // "Bobber": a fat grey tube all round, an orange stripe, a rope
            // looped along it, a plank seat and an oar.
            const n = sh.n, W = sh.W, H = sh.H;
            gunwale(c, sh, 4 * n); stroke(c, "#e3702e", 2.2 * n);
            gunwale(c, sh, -4 * n); stroke(c, sh.style.shine, 3.5 * n);
            // The grab rope, sagging between its loops.
            c.beginPath();
            for (let i = 0; i < 9; i++) {
                const a = rightAt(sh, i / 9), b = rightAt(sh, (i + 1) / 9);
                c.moveTo(a.x, a.y + 1 * n); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + 5 * n, b.x, b.y + 1 * n);
            }
            stroke(c, "#ece6d2", 1.3 * n);
            // The seat, a plank across the floor.
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "#c69a5c"; c.fillRect(0, H * 0.955, W, H * 0.03);
            c.fillStyle = "#8e6a3a"; c.fillRect(0, H * 0.982, W, H * 0.006);
            c.restore();
            // The oar, lying along the left tube with its blade at the bow.
            c.beginPath(); c.moveTo(W * 0.02, H * 1.02); c.lineTo(W * 0.24, H * 0.865);
            stroke(c, "#8e6a3a", 3 * n);
            c.fillStyle = "#c69a5c"; c.save(); c.translate(W * 0.25, H * 0.855); c.rotate(-0.62);
            c.beginPath(); c.ellipse(0, 0, 12 * n, 4 * n, 0, 0, 7); c.fill(); c.restore();
            // Its name on the tube.
            const p = rightAt(sh, 0.58);
            c.save(); c.translate(p.x, p.y + 1.5 * n); c.rotate(0.12);
            c.fillStyle = "rgba(255,255,255,0.85)"; c.font = "bold " + Math.round(8 * n) + "px sans-serif";
            c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("BOBBER", 0, 0); c.restore();
        },
        jon(c, sh) {
            // Aluminium jon boat: a square bow, olive sides with rivets, ribs
            // across the floor, a bench seat and a dent or two.
            const n = sh.n, W = sh.W, H = sh.H;
            c.save(); insideShape(c, sh); c.clip();
            c.beginPath();
            for (let i = 1; i < 7; i++) {
                const y = sh.tip.y + (sh.B - sh.tip.y) * Math.pow(i / 7, 1.6);
                c.moveTo(0, y); c.lineTo(W, y);
            }
            stroke(c, "rgba(60,70,78,0.35)", 1.5 * n);
            c.fillStyle = "#b8bfc6"; c.fillRect(0, H * 0.95, W, H * 0.032);
            c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(0, H * 0.95, W, H * 0.005);
            // A blue cooler, like the one in its Shop picture.
            c.fillStyle = "#e4e8ea"; roundRect(c, W * 0.1, H * 0.905, 30 * n, 16 * n, 2 * n); c.fill();
            c.fillStyle = "#2f7fb5"; c.fillRect(W * 0.1, H * 0.905, 30 * n, 5 * n);
            c.restore();
            // Rivets along the inside of the right-hand side.
            c.fillStyle = "rgba(225,232,236,0.75)";
            for (let i = 1; i < 16; i++) {
                const p = rightAt(sh, i / 16);
                c.beginPath(); c.arc(p.x, p.y + 6 * n, 0.9 * n, 0, 7); c.fill();
            }
            // The flat front plate of the square bow.
            c.fillStyle = "#b8bfc6"; c.fillRect(sh.tipLeft.x, sh.tip.y - 1 * n, sh.tipRight.x - sh.tipLeft.x, 4 * n);
            // A dent in the side.
            const d = rightAt(sh, 0.7);
            c.beginPath(); c.ellipse(d.x, d.y + 1 * n, 7 * n, 1.6 * n, 0.1, 0, 7);
            c.fillStyle = "rgba(70,80,88,0.45)"; c.fill();
        },
        bass(c, sh, time) {
            // Glitter-red bass boat: metal-flake sides, grey carpet, a
            // trolling motor on the bow, a fish finder and a padded seat.
            const n = sh.n, W = sh.W, H = sh.H;
            gunwale(c, sh, -4 * n); stroke(c, "#e9ecef", 1.4 * n);
            gunwale(c, sh, -1.5 * n); stroke(c, sh.style.shine, 1.6 * n);
            // The glitter.
            for (let i = 0; i < 70; i++) {
                const t = rnd(i), p = i % 3 === 0 ? leftAt(sh, 0.2 + t * 0.8) : rightAt(sh, t);
                c.fillStyle = i % 4 === 0 ? "rgba(255,240,200,0.95)" : "rgba(255,170,180,0.7)";
                c.fillRect(p.x + (rnd(i + 3) - 0.5) * 4 * n, p.y + (rnd(i + 7) - 0.5) * 5 * n, 1.1 * n, 1.1 * n);
            }
            c.save(); insideShape(c, sh); c.clip();
            // Carpet fuzz.
            c.fillStyle = "rgba(255,255,255,0.06)";
            for (let i = 0; i < 160; i++) c.fillRect(rnd(i + 20) * W, sh.tip.y + rnd(i + 40) * (sh.B - sh.tip.y), 1.2 * n, 1.2 * n);
            // The foot pedal for the trolling motor.
            c.fillStyle = "#1b1b1f"; roundRect(c, sh.tip.x - 9 * n, H * 0.865, 18 * n, 9 * n, 3 * n); c.fill();
            // The seat: white with a red stripe.
            c.fillStyle = "#e8e3d8"; roundRect(c, W * 0.1, H * 0.915, 26 * n, 22 * n, 5 * n); c.fill();
            c.fillStyle = "#c8102e"; c.fillRect(W * 0.1, H * 0.915 + 9 * n, 26 * n, 3 * n);
            c.restore();
            // The trolling motor: head on the bow, shaft down into the water.
            c.beginPath(); c.moveTo(sh.tip.x + 1 * n, sh.tip.y + 2 * n); c.lineTo(sh.tip.x + 4 * n, sh.tip.y - 16 * n);
            stroke(c, "#2a2a2e", 2.6 * n);
            c.fillStyle = "#2a2a2e"; roundRect(c, sh.tip.x - 7 * n, sh.tip.y - 1 * n, 14 * n, 7 * n, 2.5 * n); c.fill();
            c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(sh.tip.x + 4 * n, sh.tip.y - 16 * n, 4 * n, 1.2 * n, 0, 0, 7); c.fill();
            // The fish finder on the left side.
            const f = leftAt(sh, 0.62);
            c.fillStyle = "#1b1e22"; roundRect(c, f.x - 10 * n, f.y - 15 * n, 20 * n, 14 * n, 2 * n); c.fill();
            c.fillStyle = "#2f8fd0"; c.fillRect(f.x - 8 * n, f.y - 13 * n, 16 * n, 10 * n);
            c.beginPath(); c.moveTo(f.x - 8 * n, f.y - 6 * n); c.lineTo(f.x - 3 * n, f.y - 8 * n); c.lineTo(f.x + 2 * n, f.y - 5 * n); c.lineTo(f.x + 8 * n, f.y - 7 * n);
            stroke(c, "#f0c040", 0.8 * n);
            bowLights(c, sh, time);
        },
        bay(c, sh, time) {
            // White centre-console bay boat: a pale blue stripe, rod
            // holders with two rods in, non-skid floor, and the T-top's
            // pole and navy roof over your head.
            const n = sh.n, W = sh.W, H = sh.H;
            gunwale(c, sh, -3.5 * n); stroke(c, sh.style.stripe, 2.2 * n);
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "rgba(110,120,130,0.18)";
            for (let i = 0; i < 220; i++) c.fillRect(rnd(i + 5) * W, sh.tip.y + rnd(i + 9) * (sh.B - sh.tip.y), 1 * n, 1 * n);
            c.restore();
            [0.42, 0.56].forEach(function (t, k) {
                const p = rightAt(sh, t);
                holder(c, p.x, p.y, n);
                standingRod(c, p.x, p.y, H * 0.26, W * (0.05 + k * 0.03), "#cfd4d9", n);
            });
            holder(c, rightAt(sh, 0.72).x, rightAt(sh, 0.72).y, n);
            // The edge of the T-top's roof over your head.
            c.fillStyle = "#1d4e89"; c.beginPath();
            c.moveTo(-4, -4); c.lineTo(W * 0.3, -4); c.quadraticCurveTo(W * 0.22, H * 0.035, W * 0.04, H * 0.06); c.lineTo(-4, H * 0.065); c.closePath(); c.fill();
            c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(-4, H * 0.045, W * 0.12, 1.5 * n);
            bowLights(c, sh, time);
        },
        sport(c, sh, time) {
            // "Reel Time": white with a dark green stripe, a varnished teak
            // edge, a chrome bow rail and a row of rods in their holders.
            const n = sh.n, W = sh.W, H = sh.H;
            gunwale(c, sh, -4.5 * n); stroke(c, sh.style.stripe, 2.4 * n);
            gunwale(c, sh, -1 * n); stroke(c, sh.style.shine, 1.2 * n);
            rail(c, sh, H * 0.03, "#d0d6dc", 8);
            c.save(); insideShape(c, sh); c.clip();
            c.fillStyle = "rgba(110,120,130,0.16)";
            for (let i = 0; i < 220; i++) c.fillRect(rnd(i + 5) * W, sh.tip.y + rnd(i + 9) * (sh.B - sh.tip.y), 1 * n, 1 * n);
            c.fillStyle = sh.style.stripe; c.font = "bold " + Math.round(8 * n) + "px Georgia, serif";
            c.textAlign = "center"; c.textBaseline = "top";
            const name = rightAt(sh, 0.55);
            c.save(); c.translate(name.x, name.y + 6 * n); c.rotate(0.13); c.fillText("REEL TIME", 0, 0); c.restore();
            c.restore();
            [0.3, 0.5, 0.7].forEach(function (t, k) {
                const p = leftAt(sh, t);
                holder(c, p.x, p.y, n);
                standingRod(c, p.x, p.y, H * (0.24 + k * 0.02), -W * (0.05 - k * 0.012), "#d4af37", n);
            });
            bowLights(c, sh, time);
        },
        yacht(c, sh, time) {
            // "Leviathan": a teak deck, black sides with a gold line, a
            // chrome and gold rail, and the fighting chair.
            const n = sh.n, W = sh.W, H = sh.H;
            gunwale(c, sh, -4.5 * n); stroke(c, sh.style.stripe, 1.6 * n);
            rail(c, sh, H * 0.035, "#e2e6ea", 9);
            gunwale(c, sh, -H * 0.035); stroke(c, "#d4af37", 0.9 * n);
            c.save(); insideShape(c, sh); c.clip();
            const wallTop = function (t) { const p = rightAt(sh, t); return p; };
            c.fillStyle = "#d4af37"; c.font = "italic " + Math.round(9 * n) + "px Georgia, serif";
            c.textAlign = "center"; c.textBaseline = "top";
            const name = wallTop(0.52);
            c.save(); c.translate(name.x, name.y + 5 * n); c.rotate(0.13); c.fillText("Leviathan", 0, 0); c.restore();
            // Little deck lights along the inside of the side after dark.
            if (time === "night" || time === "dusk") {
                for (let i = 1; i < 8; i++) {
                    const p = rightAt(sh, i / 8);
                    c.fillStyle = "rgba(255,224,138,0.9)"; c.beginPath(); c.arc(p.x, p.y + 10 * n, 1.4 * n, 0, 7); c.fill();
                }
            }
            c.restore();
            // The fighting chair, bottom left.
            const cx = W * 0.14, cy = H * 0.93;
            c.fillStyle = "#c9a227"; c.fillRect(cx - 3 * n, cy, 6 * n, sh.B - cy + 4);
            c.fillStyle = "#f1ebde"; roundRect(c, cx - 18 * n, cy - 22 * n, 36 * n, 24 * n, 6 * n); c.fill();
            c.fillStyle = "#d4af37"; c.fillRect(cx - 18 * n, cy - 4 * n, 36 * n, 3 * n);
            c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(cx - 14 * n, cy - 18 * n, 28 * n, 2 * n);
            bowLights(c, sh, time);
        }
    };

    return {
        /**
         * The boat with this look (boats.json "look"), seen from inside,
         * painted into c. W, H and B are the picture's width, the height the
         * action is laid out in, and its very bottom (see venue-scenery.js).
         */
        paint: function (c, W, H, B, lookName, time) {
            const sh = shapeFor(W, H, B, lookName);
            const style = sh.style, n = sh.n;
            c.save();
            // The floor.
            insideShape(c, sh);
            c.fillStyle = style.floor; c.fill();
            c.save(); insideShape(c, sh); c.clip();
            floorLines(c, sh, lookName === "yacht" ? 26 : 12, style.lines, (lookName === "yacht" ? 1 : 0.8) * n);
            // The inside of the boat's side: a band just under its top edge.
            gunwale(c, sh, 0); stroke(c, style.wall, 22 * n);
            gunwale(c, sh, 11 * n); stroke(c, "rgba(0,0,0,0.12)", 2 * n);
            c.restore();
            // The top edge itself.
            gunwale(c, sh, 0); stroke(c, style.cap, style.capWidth * n);
            if (DETAILS[lookName]) {
                DETAILS[lookName](c, sh, time);
            } else {
                gunwale(c, sh, -2 * n); stroke(c, style.shine, 1.4 * n);
            }
            c.restore();
            c.lineWidth = 1; c.globalAlpha = 1;
        },
        // How high the top of the boat's right-hand side is at x (where the
        // gull lands).
        railY: function (W, H, B, lookName, x) {
            return railYAt(shapeFor(W, H, B, lookName), x);
        }
    };
})();
