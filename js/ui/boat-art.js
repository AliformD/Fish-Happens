// ---------------------------------------------------------------------------
// boat-art.js
// Pictures of the boats (Angel picked these on 2026-10-14 from the "Boat
// looks, take two" page; the raft was redrawn as the fishing inflatable
// "Bobber"). Each boat in data/boats.json names its picture with "look"
// (raft, jon, bass, bay, sport or yacht). A boat with no look, or one this
// file doesn't know, simply has no picture.
//
// Each painter draws a side view into a 360 x 200 box with the waterline at
// y = 150 and the bow on the right. The sky and water behind it follow the
// kind of place (creek, river, lake, ocean) and the time of day.
//
// Two ways to show one:
//   makeBoatPicture(app, boat, { animate: true })  - bobs on the water. Used
//       in the Shop, where the fishing water isn't painting. Every animated
//       picture shares one frame loop, which stops by itself once none are
//       on the page, when the game is hidden, or with Reduce motion on.
//   makeBoatPicture(app, boat)                      - one still picture. Used
//       in the Dock, next to the fishing water, so two canvases never
//       animate at once (PR #87, #98).
// ---------------------------------------------------------------------------

const BOAT_ART = (function () {
    "use strict";
    const W = 360, H = 200, WATER = 150;

    function lin(ctx, x0, y0, x1, y1, stops) {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        stops.forEach(([o, c]) => g.addColorStop(o, c));
        return g;
    }
    function rr(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    }
    function line(ctx, pts, color, width) {
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
    }
    // A fishing rod: butt at (x,y), leaning by angle, with a little line droop.
    function rod(ctx, x, y, len, angle, color) {
        const tx = x + Math.cos(angle) * len, ty = y - Math.sin(angle) * len;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(tx, ty);
        ctx.strokeStyle = color || "#2b2b2b"; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + Math.cos(angle) * 6, y - Math.sin(angle) * 6);
        ctx.lineTo(tx, ty); ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 0.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(x + Math.cos(angle) * 5, y - Math.sin(angle) * 5, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = "#c9c9c9"; ctx.fill();
    }
    // An outboard motor hanging off the stern at x, deck at y.
    function outboard(ctx, x, y, scale, cowl, trim) {
        const s = scale;
        ctx.save(); ctx.translate(x, y);
        // leg
        ctx.fillStyle = "#3a3d42"; ctx.fillRect(-4 * s, 12 * s, 7 * s, 26 * s);
        ctx.fillStyle = "#55595f"; ctx.fillRect(-6 * s, 34 * s, 11 * s, 5 * s);
        // cowling
        rr(ctx, -16 * s, -6 * s, 24 * s, 22 * s, 6 * s);
        ctx.fillStyle = lin(ctx, 0, -6 * s, 0, 16 * s, [[0, cowl[0]], [1, cowl[1]]]); ctx.fill();
        ctx.fillStyle = trim; ctx.fillRect(-15 * s, 4 * s, 22 * s, 2.5 * s);
        ctx.fillStyle = "rgba(255,255,255,0.35)"; rr(ctx, -13 * s, -4 * s, 10 * s, 4 * s, 2 * s); ctx.fill();
        ctx.restore();
    }
    function railing(ctx, x0, x1, y, h, posts) {
        line(ctx, [[x0, y - h], [x1, y - h]], "#d8dde3", 1.6);
        for (let i = 0; i <= posts; i++) {
            const x = x0 + (x1 - x0) * i / posts;
            line(ctx, [[x, y], [x, y - h]], "#c4cad1", 1.2);
        }
    }
    function windowRow(ctx, x, y, w, h, n, gap, tint) {
        const each = (w - gap * (n - 1)) / n;
        for (let i = 0; i < n; i++) {
            rr(ctx, x + i * (each + gap), y, each, h, Math.min(3, h / 2));
            ctx.fillStyle = tint; ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.28)";
            ctx.beginPath(); ctx.moveTo(x + i * (each + gap) + 2, y + h - 2);
            ctx.lineTo(x + i * (each + gap) + each * 0.45, y + 1.5);
            ctx.lineTo(x + i * (each + gap) + each * 0.6, y + 1.5);
            ctx.lineTo(x + i * (each + gap) + each * 0.15, y + h - 2); ctx.closePath(); ctx.fill();
        }
    }
    // Glitter metal-flake, seeded so it doesn't swim.
    function sparkle(ctx, x0, y0, x1, y1, count, t, colors) {
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < count; i++) {
            const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0), ph = rnd() * 6.28;
            const a = 0.25 + 0.75 * Math.max(0, Math.sin(t * 2.2 + ph));
            ctx.fillStyle = colors[i % colors.length].replace("A", a.toFixed(2));
            ctx.fillRect(x, y, 1.3, 1.3);
        }
    }
    function glint(ctx, x, y, size, t) {
        const a = Math.max(0, Math.sin(t * 1.3));
        if (a < 0.05) return;
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#fff6d0"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(x - size, y); ctx.lineTo(x + size, y); ctx.moveTo(x, y - size); ctx.lineTo(x, y + size); ctx.stroke();
        ctx.restore();
    }

    // ---------------------------------------------------------------- boats
    const PAINTERS = {
        // 1. Inflatable fishing boat: grey PVC tubes with an upswept bow, orange
        //    rub strakes, a plywood transom with a little outboard, rod holders,
        //    a swivel seat, oars stowed in oarlocks and a lifeline with handles.
        raft(ctx, t) {
            const x0 = 92, x1 = 268, top = 120, mid = 136, low = 154;   // sits low: tubes ride in the water
            // little 6 hp outboard clamped on the transom, hanging off the back
            outboard(ctx, x0 - 18, top - 4, 0.72, ["#e8eaec", "#9aa1a8"], "#e3702e");
            ctx.fillStyle = "#1d1d1d"; ctx.beginPath(); ctx.moveTo(x0 - 14, top + 2); ctx.lineTo(x0 + 12, top - 6);
            ctx.lineTo(x0 + 13, top - 3); ctx.lineTo(x0 - 13, top + 5); ctx.closePath(); ctx.fill(); // tiller
            ctx.fillStyle = "#8e6a3a"; ctx.fillRect(x0 - 10, top - 2, 14, 4);                       // motor bracket
            // plywood transom showing above the tubes
            ctx.fillStyle = lin(ctx, 0, top - 6, 0, mid, [[0, "#c69a5c"], [1, "#8e6a3a"]]);
            ctx.beginPath(); ctx.moveTo(x0 + 12, top - 4); ctx.lineTo(x0 + 22, top - 4); ctx.lineTo(x0 + 22, mid); ctx.lineTo(x0 + 12, mid); ctx.fill();
            // swivel seat on a pedestal, tackle box, cooler-bag, battery
            ctx.fillStyle = "#4a4f55"; ctx.fillRect(176, top - 10, 4, 14);
            ctx.fillStyle = lin(ctx, 0, top - 30, 0, top - 8, [[0, "#3c4a5c"], [1, "#222a35"]]);
            rr(ctx, 166, top - 16, 26, 7, 3); ctx.fill();               // seat cushion
            rr(ctx, 165, top - 34, 8, 20, 3); ctx.fill();               // backrest
            ctx.fillStyle = "rgba(255,255,255,0.18)"; ctx.fillRect(167, top - 31, 2, 14);
            ctx.fillStyle = "#2f6b4a"; rr(ctx, 200, top - 14, 22, 12, 2); ctx.fill();   // tackle box
            ctx.fillStyle = "#e1c25a"; ctx.fillRect(208, top - 11, 6, 2);
            ctx.fillStyle = "#1f2226"; ctx.fillRect(203, top - 17, 16, 3);              // handle
            ctx.fillStyle = "#b9412f"; rr(ctx, 130, top - 12, 18, 10, 2); ctx.fill();   // battery box
            ctx.fillStyle = "#222"; ctx.fillRect(134, top - 14, 3, 2); ctx.fillRect(142, top - 14, 3, 2);
            // fish finder on a little mount near the bow
            ctx.fillStyle = "#3a3d42"; ctx.fillRect(236, top - 10, 3, 9);
            ctx.fillStyle = "#1b1e22"; rr(ctx, 230, top - 22, 16, 12, 2); ctx.fill();
            ctx.fillStyle = "#2f8fd0"; ctx.fillRect(232, top - 20, 12, 8);
            ctx.strokeStyle = "#f0c040"; ctx.lineWidth = 0.8; ctx.beginPath();
            for (let i = 0; i <= 12; i++) { const yy = top - 15 + Math.sin(i * 0.9 + t * 2) * 1.6; i ? ctx.lineTo(232 + i, yy) : ctx.moveTo(232, yy); } ctx.stroke();
            // rods in tube-mounted holders (behind the tube top)
            rod(ctx, 120, top - 2, 84, 1.95, "#3b2f2a");
            rod(ctx, 214, top - 2, 92, 1.12, "#2a2a2a");
            // main tube: stern cone sticks out past the transom, bow sweeps up
            const tube = lin(ctx, 0, top - 4, 0, low, [[0, "#b4bcc3"], [0.25, "#8a949d"], [0.65, "#626c75"], [1, "#3a4249"]]);
            ctx.beginPath();
            ctx.moveTo(x0 - 6, mid - 2);
            ctx.bezierCurveTo(x0 - 8, top - 2, x0 + 6, top - 2, x0 + 16, top);
            ctx.lineTo(x1 - 40, top);
            ctx.bezierCurveTo(x1 - 14, top - 1, x1 + 2, top - 14, x1 + 14, top - 20);   // upswept bow
            ctx.bezierCurveTo(x1 + 24, top - 24, x1 + 30, top - 10, x1 + 18, top + 2);
            ctx.bezierCurveTo(x1 + 4, low - 10, x1 - 20, low, x1 - 50, low);
            ctx.lineTo(x0 + 16, low);
            ctx.bezierCurveTo(x0 + 2, low, x0 - 6, low - 6, x0 - 6, mid - 2);
            ctx.closePath(); ctx.fillStyle = tube; ctx.fill();
            ctx.strokeStyle = "rgba(20,24,28,0.55)"; ctx.lineWidth = 1; ctx.stroke();
            // stern cone end cap
            ctx.fillStyle = "#4a535b"; ctx.beginPath(); ctx.ellipse(x0 - 5, mid - 1, 3, 9, 0, 0, Math.PI * 2); ctx.fill();
            // glued seams between chambers
            [130, 180, 228].forEach(function (x) {
                ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 1.2;
                ctx.beginPath(); ctx.moveTo(x, top + 1); ctx.quadraticCurveTo(x - 3, mid + 2, x, low - 1); ctx.stroke();
                ctx.strokeStyle = "rgba(255,255,255,0.12)"; ctx.beginPath(); ctx.moveTo(x + 1.5, top + 2); ctx.quadraticCurveTo(x - 1.5, mid + 2, x + 1.5, low - 2); ctx.stroke();
            });
            // big soft highlight along the top of the tube
            ctx.fillStyle = "rgba(255,255,255,0.28)";
            ctx.beginPath(); ctx.moveTo(x0 + 6, top + 4); ctx.lineTo(x1 - 44, top + 4);
            ctx.bezierCurveTo(x1 - 20, top + 3, x1 - 2, top - 6, x1 + 10, top - 14);
            ctx.lineTo(x1 + 8, top - 10); ctx.bezierCurveTo(x1 - 4, top + 2, x1 - 22, top + 8, x1 - 44, top + 8);
            ctx.lineTo(x0 + 6, top + 8); ctx.closePath(); ctx.fill();
            // orange rub strake (two-tone, with a darker lower lip)
            ctx.fillStyle = "#e3702e";
            ctx.beginPath(); ctx.moveTo(x0 - 4, mid + 4); ctx.lineTo(x1 - 30, mid + 4);
            ctx.bezierCurveTo(x1 - 12, mid + 3, x1 + 6, mid - 4, x1 + 16, mid - 14);
            ctx.lineTo(x1 + 18, mid - 9); ctx.bezierCurveTo(x1 + 6, mid + 2, x1 - 12, mid + 10, x1 - 30, mid + 10);
            ctx.lineTo(x0 - 4, mid + 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.fillRect(x0 - 4, mid + 8, x1 - x0 - 26, 2);
            ctx.fillStyle = "rgba(255,255,255,0.3)"; ctx.fillRect(x0 - 2, mid + 4.5, x1 - x0 - 30, 1);
            // lifeline rope through D-ring handles
            const rings = [104, 146, 196, 240];
            ctx.beginPath(); ctx.moveTo(rings[0], top + 10);
            for (let i = 1; i < rings.length; i++) ctx.quadraticCurveTo((rings[i - 1] + rings[i]) / 2, top + 17, rings[i], top + 10);
            ctx.strokeStyle = "#ece6d2"; ctx.lineWidth = 1.6; ctx.stroke();
            ctx.strokeStyle = "rgba(0,0,0,0.25)"; ctx.lineWidth = 0.5; ctx.stroke();
            rings.forEach(function (x) {
                ctx.fillStyle = "#2b3036"; rr(ctx, x - 4, top + 7, 8, 5, 2); ctx.fill();
                ctx.strokeStyle = "#cfd4d9"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, top + 10, 2.4, 0, Math.PI * 2); ctx.stroke();
            });
            // rod holders clamped on the tube
            [[120, 1.95], [214, 1.12]].forEach(function (h) {
                ctx.save(); ctx.translate(h[0], top + 2); ctx.rotate(Math.PI / 2 - h[1]);
                ctx.fillStyle = "#1f2226"; rr(ctx, -2.5, -10, 5, 14, 1.5); ctx.fill();
                ctx.fillStyle = "#9aa1a8"; ctx.fillRect(-3, 2, 6, 2); ctx.restore();
            });
            // oar stowed in its oarlock along the side, blade toward the bow
            ctx.fillStyle = "#2b3036"; rr(ctx, 154, top + 1, 10, 6, 2); ctx.fill();
            line(ctx, [[112, mid - 3], [226, mid - 7]], "#c49a5e", 3);
            line(ctx, [[112, mid - 4], [226, mid - 8]], "rgba(255,255,255,0.3)", 0.8);
            ctx.fillStyle = "#c49a5e"; rr(ctx, 226, mid - 11, 24, 7, 3); ctx.fill();
            ctx.fillStyle = "rgba(0,0,0,0.15)"; ctx.fillRect(228, mid - 7, 20, 1.5);
            ctx.fillStyle = "#e3702e"; ctx.fillRect(112, mid - 5, 6, 4);
            // valve caps, bow tow ring and anchor line
            [[118, top + 20], [206, top + 20]].forEach(function (v) {
                ctx.fillStyle = "#1d2125"; ctx.beginPath(); ctx.arc(v[0], v[1], 3.4, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = "#8b939a"; ctx.beginPath(); ctx.arc(v[0], v[1], 1.6, 0, Math.PI * 2); ctx.fill();
            });
            ctx.strokeStyle = "#cfd4d9"; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.arc(x1 + 20, top - 6, 3, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = "#ece6d2"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x1 + 22, top - 4);
            ctx.quadraticCurveTo(x1 + 32, top + 16, x1 + 30, low + 4); ctx.stroke();
            // stencilled name and a patched scuff, so it looks used
            ctx.fillStyle = "rgba(240,240,236,0.85)"; ctx.font = "bold 8px Verdana, sans-serif";
            ctx.fillText("BOBBER", 160, low - 6);
            ctx.fillStyle = "#59636c"; rr(ctx, 236, low - 16, 10, 7, 2); ctx.fill();
            ctx.strokeStyle = "rgba(0,0,0,0.3)"; ctx.lineWidth = 0.6; ctx.stroke();
        },

        // 2. Jon boat: riveted aluminium, square bow, tiller outboard, bench seats.
        jon(ctx, t) {
            const x0 = 92, x1 = 270, deck = 116, bottom = 152;
            outboard(ctx, x0 - 2, deck - 2, 0.9, ["#2f5f3a", "#1f4027"], "#d9d9d9");
            line(ctx, [[x0 + 6, deck + 2], [x0 + 32, deck - 8]], "#1d1d1d", 3);
            const hull = lin(ctx, 0, deck, 0, bottom, [[0, "#d3d9de"], [0.25, "#9ea8b1"], [0.7, "#7e8993"], [1, "#56606a"]]);
            ctx.beginPath(); ctx.moveTo(x0, deck); ctx.lineTo(x1 - 22, deck);
            ctx.lineTo(x1, deck - 6); ctx.lineTo(x1 - 6, deck + 16); ctx.lineTo(x1 - 30, bottom);
            ctx.lineTo(x0 + 4, bottom); ctx.closePath(); ctx.fillStyle = hull; ctx.fill();
            // olive paint stripe along the top, like most jon boats
            ctx.beginPath(); ctx.moveTo(x0, deck); ctx.lineTo(x1 - 22, deck); ctx.lineTo(x1, deck - 6);
            ctx.lineTo(x1 - 2, deck + 4); ctx.lineTo(x1 - 22, deck + 9); ctx.lineTo(x0 + 1, deck + 9); ctx.closePath();
            ctx.fillStyle = "#566b3e"; ctx.fill();
            // rivets + ribs
            ctx.fillStyle = "rgba(40,45,50,0.6)";
            for (let x = x0 + 10; x < x1 - 30; x += 9) { ctx.beginPath(); ctx.arc(x, deck + 13, 1, 0, 6.3); ctx.fill(); ctx.beginPath(); ctx.arc(x, bottom - 6, 1, 0, 6.3); ctx.fill(); }
            for (let x = x0 + 40; x < x1 - 40; x += 44) line(ctx, [[x, deck + 10], [x - 2, bottom - 2]], "rgba(255,255,255,0.18)", 1.5);
            // gunwale cap + benches
            line(ctx, [[x0, deck], [x1 - 22, deck], [x1, deck - 6]], "#e7ecef", 2.2);
            ctx.fillStyle = "#b8bfc6"; ctx.fillRect(140, deck - 6, 26, 6); ctx.fillRect(205, deck - 6, 26, 6);
            // cooler + net
            ctx.fillStyle = "#e4e8ea"; rr(ctx, 172, deck - 15, 24, 15, 2); ctx.fill();
            ctx.fillStyle = "#2f7fb5"; ctx.fillRect(172, deck - 15, 24, 4);
            line(ctx, [[236, deck - 2], [262, deck - 38]], "#6d5a3e", 2);
            ctx.beginPath(); ctx.ellipse(266, deck - 44, 8, 6, -0.6, 0, 6.3); ctx.strokeStyle = "#6d5a3e"; ctx.lineWidth = 1.5; ctx.stroke();
            rod(ctx, 150, deck - 4, 82, 1.2); rod(ctx, 215, deck - 4, 78, 0.95);
        },

        // 3. Bass boat: metal-flake glitter, low deck, trolling motor, big outboard.
        bass(ctx, t) {
            const x0 = 70, x1 = 292, deck = 124, bottom = 150;
            outboard(ctx, x0 - 2, deck - 14, 1.25, ["#1b1b1f", "#000"], "#c8102e");
            const hull = lin(ctx, 0, deck - 6, 0, bottom, [[0, "#ff4d5e"], [0.45, "#c8102e"], [1, "#5a0712"]]);
            ctx.beginPath(); ctx.moveTo(x0, deck - 6); ctx.lineTo(x1 - 40, deck - 6);
            ctx.quadraticCurveTo(x1, deck - 6, x1 + 4, deck); ctx.quadraticCurveTo(x1 - 20, bottom - 2, x1 - 70, bottom);
            ctx.lineTo(x0 + 4, bottom); ctx.closePath(); ctx.fillStyle = hull; ctx.fill();
            sparkle(ctx, x0 + 4, deck - 4, x1 - 20, bottom - 6, 170, t, ["rgba(255,220,230,A)", "rgba(255,255,255,A)", "rgba(255,120,140,A)"]);
            // silver accent stripe + chine
            ctx.beginPath(); ctx.moveTo(x0 + 2, deck + 6); ctx.lineTo(x1 - 50, deck + 6);
            ctx.quadraticCurveTo(x1 - 22, deck + 6, x1 - 8, deck + 14); ctx.lineTo(x1 - 14, deck + 18);
            ctx.quadraticCurveTo(x1 - 40, deck + 12, x0 + 2, deck + 12); ctx.closePath();
            ctx.fillStyle = lin(ctx, 0, deck + 6, 0, deck + 14, [[0, "#f2f2f2"], [1, "#8f9aa3"]]); ctx.fill();
            // deck carpet line, console with windshield, seats
            line(ctx, [[x0, deck - 6], [x1 - 40, deck - 6]], "#3a3a40", 2.5);
            ctx.fillStyle = "#26262b"; rr(ctx, 170, deck - 22, 26, 16, 3); ctx.fill();
            ctx.fillStyle = "rgba(150,210,255,0.55)"; ctx.beginPath(); ctx.moveTo(190, deck - 22); ctx.lineTo(200, deck - 34); ctx.lineTo(203, deck - 22); ctx.fill();
            ctx.fillStyle = "#e8e3d8"; rr(ctx, 120, deck - 26, 14, 20, 4); ctx.fill(); rr(ctx, 142, deck - 26, 14, 20, 4); ctx.fill();
            ctx.fillStyle = "#c8102e"; ctx.fillRect(120, deck - 18, 14, 3); ctx.fillRect(142, deck - 18, 14, 3);
            // trolling motor on the bow
            line(ctx, [[x1 - 34, deck - 8], [x1 - 22, deck - 2], [x1 - 14, bottom + 4]], "#2a2a2e", 2.6);
            ctx.fillStyle = "#2a2a2e"; rr(ctx, x1 - 22, bottom + 2, 16, 6, 3); ctx.fill();
            ctx.fillStyle = "#1c1c1f"; rr(ctx, x1 - 44, deck - 14, 14, 8, 2); ctx.fill();
            rod(ctx, 214, deck - 8, 86, 0.55); rod(ctx, 222, deck - 8, 82, 0.4, "#3a2a20"); rod(ctx, 112, deck - 8, 70, 2.5);
        },

        // 4. Bay boat: white hull, centre console with T-top, rod holders, outboard.
        bay(ctx, t) {
            const x0 = 64, x1 = 300, deck = 112, bottom = 154;
            outboard(ctx, x0 - 4, deck - 6, 1.35, ["#f3f4f6", "#b9c0c7"], "#1d4e89");
            const hull = lin(ctx, 0, deck, 0, bottom, [[0, "#ffffff"], [0.6, "#e6eaee"], [1, "#a9b3bc"]]);
            ctx.beginPath(); ctx.moveTo(x0, deck); ctx.lineTo(x1 - 50, deck - 2);
            ctx.quadraticCurveTo(x1, deck - 6, x1 + 6, deck - 10); ctx.quadraticCurveTo(x1 - 20, bottom - 4, x1 - 80, bottom);
            ctx.lineTo(x0 + 4, bottom); ctx.closePath(); ctx.fillStyle = hull; ctx.fill();
            // navy boot stripe + sheer stripe
            ctx.fillStyle = "#1d4e89"; ctx.beginPath(); ctx.moveTo(x0 + 3, bottom - 8); ctx.lineTo(x1 - 76, bottom - 8);
            ctx.lineTo(x1 - 82, bottom); ctx.lineTo(x0 + 4, bottom); ctx.closePath(); ctx.fill();
            line(ctx, [[x0 + 2, deck + 8], [x1 - 50, deck + 6], [x1 - 6, deck - 2]], "#5fa8d3", 3);
            // bow rail
            railing(ctx, 236, 296, deck - 4, 10, 3);
            // console + windshield
            ctx.fillStyle = lin(ctx, 0, deck - 34, 0, deck, [[0, "#f7f8fa"], [1, "#c9d0d6"]]);
            rr(ctx, 150, deck - 34, 44, 34, 4); ctx.fill();
            ctx.fillStyle = "rgba(120,190,240,0.6)"; ctx.beginPath(); ctx.moveTo(176, deck - 34); ctx.lineTo(186, deck - 50); ctx.lineTo(198, deck - 50); ctx.lineTo(194, deck - 34); ctx.closePath(); ctx.fill();
            // T-top with canvas and rocket launchers
            line(ctx, [[156, deck - 34], [158, deck - 74]], "#c9cfd5", 2.4); line(ctx, [[188, deck - 50], [190, deck - 74]], "#c9cfd5", 2.4);
            ctx.fillStyle = "#1d4e89"; rr(ctx, 140, deck - 82, 66, 8, 3); ctx.fill();
            ctx.fillStyle = "rgba(255,255,255,0.25)"; ctx.fillRect(144, deck - 81, 58, 2);
            for (let i = 0; i < 4; i++) rod(ctx, 146 + i * 16, deck - 82, 40, 1.8 - i * 0.12);
            // leaning post + cooler seat
            ctx.fillStyle = "#e9eaec"; rr(ctx, 126, deck - 22, 18, 22, 3); ctx.fill();
            ctx.fillStyle = "#1d4e89"; ctx.fillRect(126, deck - 22, 18, 5);
            // cast net bucket & stern rods
            rod(ctx, 92, deck - 2, 70, 2.3); rod(ctx, 100, deck - 2, 72, 2.15);
        },

        // 5. Sport fisher: flybridge, tuna tower, outriggers, fighting chair.
        sport(ctx, t) {
            const x0 = 48, x1 = 318, deck = 108, bottom = 158;
            const hull = lin(ctx, 0, deck - 10, 0, bottom, [[0, "#ffffff"], [0.55, "#eef1f4"], [1, "#9aa6b1"]]);
            ctx.beginPath(); ctx.moveTo(x0, deck); ctx.lineTo(150, deck); ctx.lineTo(160, deck - 14);
            ctx.lineTo(x1 - 50, deck - 16); ctx.quadraticCurveTo(x1, deck - 18, x1 + 8, deck - 24);
            ctx.quadraticCurveTo(x1 - 20, bottom - 6, x1 - 90, bottom); ctx.lineTo(x0 + 2, bottom - 2); ctx.closePath();
            ctx.fillStyle = hull; ctx.fill();
            // dark green boot top + gold pinstripe
            ctx.fillStyle = "#0f3d33"; ctx.beginPath(); ctx.moveTo(x0 + 2, bottom - 12); ctx.lineTo(x1 - 84, bottom - 12);
            ctx.lineTo(x1 - 92, bottom); ctx.lineTo(x0 + 2, bottom - 2); ctx.closePath(); ctx.fill();
            line(ctx, [[x0 + 2, bottom - 14], [x1 - 82, bottom - 14]], "#d4af37", 1.2);
            // cabin windows (house) + hull portholes
            ctx.fillStyle = lin(ctx, 0, deck - 44, 0, deck - 14, [[0, "#ffffff"], [1, "#dfe4e9"]]);
            ctx.beginPath(); ctx.moveTo(160, deck - 14); ctx.lineTo(166, deck - 44); ctx.lineTo(244, deck - 44); ctx.lineTo(262, deck - 16); ctx.closePath(); ctx.fill();
            windowRow(ctx, 172, deck - 38, 80, 12, 3, 4, "#11313f");
            for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(214 + i * 18, deck + 2, 3, 0, 6.3); ctx.fillStyle = "#11313f"; ctx.fill(); }
            // flybridge
            ctx.fillStyle = "#f4f6f8"; rr(ctx, 168, deck - 60, 70, 16, 3); ctx.fill();
            ctx.fillStyle = "rgba(17,49,63,0.85)"; ctx.fillRect(222, deck - 72, 14, 12);
            railing(ctx, 168, 236, deck - 60, 8, 4);
            // tuna tower
            line(ctx, [[180, deck - 60], [190, deck - 118]], "#d0d6dc", 2.2); line(ctx, [[224, deck - 60], [212, deck - 118]], "#d0d6dc", 2.2);
            line(ctx, [[186, deck - 92], [216, deck - 92]], "#d0d6dc", 1.6);
            ctx.fillStyle = "#0f3d33"; rr(ctx, 184, deck - 124, 34, 7, 2); ctx.fill();
            // outrigger, swept back, with a line
            line(ctx, [[200, deck - 96], [70, deck - 134]], "#e2c46a", 2);
            ctx.beginPath(); ctx.moveTo(70, deck - 134); ctx.quadraticCurveTo(40, deck - 40, 10, WATER + 2);
            ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 0.7; ctx.stroke();
            // cockpit: fighting chair + rods in gunwale holders
            ctx.fillStyle = "#e8e3d8"; rr(ctx, 98, deck - 30, 18, 14, 4); ctx.fill();
            line(ctx, [[107, deck - 16], [107, deck]], "#bfc6cc", 3);
            ctx.fillStyle = "#c9a227"; ctx.fillRect(96, deck - 18, 22, 3);
            rod(ctx, 76, deck - 2, 74, 2.2, "#1b1b1b"); rod(ctx, 136, deck - 2, 76, 1.9, "#1b1b1b");
            // name on transom area
            ctx.fillStyle = "#0f3d33"; ctx.font = "bold 9px Georgia, serif"; ctx.fillText("REEL TIME", 58, deck + 22);
        },

        // 6. Fishing yacht: long, layered decks, tinted glass, radar arch, gold trim, tender.
        yacht(ctx, t) {
            const x0 = 26, x1 = 336, deck = 100, bottom = 160;
            // tender on the swim platform
            ctx.fillStyle = "#e9eaec"; rr(ctx, 4, deck + 14, 40, 10, 5); ctx.fill();
            ctx.fillStyle = "#2b2f33"; ctx.fillRect(10, deck + 22, 28, 3);
            const hull = lin(ctx, 0, deck - 20, 0, bottom, [[0, "#20262c"], [0.5, "#11161a"], [1, "#05080a"]]);
            ctx.beginPath(); ctx.moveTo(x0, deck + 4); ctx.lineTo(x0 + 70, deck + 2); ctx.lineTo(x0 + 82, deck - 16);
            ctx.lineTo(x1 - 60, deck - 20); ctx.quadraticCurveTo(x1, deck - 22, x1 + 6, deck - 30);
            ctx.quadraticCurveTo(x1 - 30, bottom - 4, x1 - 100, bottom); ctx.lineTo(x0 + 6, bottom - 4); ctx.closePath();
            ctx.fillStyle = hull; ctx.fill();
            // long gold sheer line + hull window band
            line(ctx, [[x0 + 2, deck + 8], [x0 + 80, deck - 8], [x1 - 60, deck - 12], [x1 + 2, deck - 24]], "#d4af37", 2);
            windowRow(ctx, 150, deck + 8, 120, 7, 6, 4, "#3f6f8f");
            // main deck superstructure (white)
            ctx.fillStyle = lin(ctx, 0, deck - 54, 0, deck - 16, [[0, "#ffffff"], [1, "#d9dee3"]]);
            ctx.beginPath(); ctx.moveTo(108, deck - 16); ctx.lineTo(118, deck - 54); ctx.lineTo(262, deck - 54); ctx.lineTo(300, deck - 20); ctx.closePath(); ctx.fill();
            windowRow(ctx, 126, deck - 46, 156, 18, 5, 3, "#0d1c26");
            // upper deck
            ctx.fillStyle = lin(ctx, 0, deck - 82, 0, deck - 54, [[0, "#ffffff"], [1, "#dce1e6"]]);
            ctx.beginPath(); ctx.moveTo(136, deck - 54); ctx.lineTo(146, deck - 80); ctx.lineTo(236, deck - 80); ctx.lineTo(256, deck - 54); ctx.closePath(); ctx.fill();
            windowRow(ctx, 154, deck - 74, 88, 12, 3, 3, "#0d1c26");
            // radar arch, radar, antennas, flag
            ctx.beginPath(); ctx.moveTo(160, deck - 80); ctx.quadraticCurveTo(180, deck - 112, 214, deck - 80);
            ctx.strokeStyle = "#e8ebee"; ctx.lineWidth = 5; ctx.stroke();
            ctx.fillStyle = "#e8ebee"; rr(ctx, 176, deck - 108, 26, 5, 2); ctx.fill();
            const sweep = Math.sin(t * 2) * 10;
            line(ctx, [[189 - sweep, deck - 112], [189 + sweep, deck - 112]], "#2b2f33", 3);
            line(ctx, [[196, deck - 104], [198, deck - 138]], "#c9cfd5", 1.2); line(ctx, [[204, deck - 104], [208, deck - 130]], "#c9cfd5", 1.2);
            // fighting chair aft + gold rods
            ctx.fillStyle = "#f1ebde"; rr(ctx, 62, deck - 24, 20, 16, 5); ctx.fill();
            ctx.fillStyle = "#d4af37"; ctx.fillRect(60, deck - 10, 24, 3);
            line(ctx, [[72, deck - 8], [72, deck + 4]], "#d4af37", 3);
            rod(ctx, 46, deck + 2, 84, 2.3, "#d4af37"); rod(ctx, 96, deck + 0, 86, 2.05, "#d4af37");
            // bow rail
            railing(ctx, 270, 334, deck - 22, 8, 4);
            // underwater lights glow at the stern
            ctx.fillStyle = "rgba(90,200,255,0.25)"; ctx.beginPath(); ctx.ellipse(60, bottom + 6, 30, 7, 0, 0, 6.3); ctx.fill();
            glint(ctx, 300, deck - 22, 6, t); glint(ctx, 180, deck - 80, 4, t + 1.7);
            ctx.fillStyle = "#d4af37"; ctx.font = "italic 9px Georgia, serif"; ctx.fillText("Leviathan", 42, deck + 20);
        }
    };

    // ---------------------------------------------------------------- scene
    function sky(ctx, mood) {
        const g = mood === "dusk"
            ? lin(ctx, 0, 0, 0, WATER, [[0, "#2a2f5c"], [0.55, "#c66a5a"], [1, "#f2b46b"]])
            : lin(ctx, 0, 0, 0, WATER, [[0, "#7fb7e6"], [1, "#d8ecf7"]]);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, WATER);
    }
    function water(ctx, t, mood, tier) {
        const top = { lake: "#3d7d86", ocean: "#1f5f8f", creek: "#4f8f80", river: "#5a7f6a" }[tier] || "#1f5f8f";
        const deep = { lake: "#1c4a52", ocean: "#0b2f4f", creek: "#2e5a4e", river: "#33503f" }[tier] || "#0b2f4f";
        ctx.fillStyle = lin(ctx, 0, WATER, 0, H, [[0, mood === "dusk" ? "#7a5a6a" : top], [1, deep]]);
        ctx.fillRect(0, WATER, W, H - WATER);
        for (let i = 0; i < 9; i++) {
            const y = WATER + 4 + i * 5.5, off = (t * (14 + i * 3) + i * 37) % 60;
            ctx.strokeStyle = `rgba(255,255,255,${0.22 - i * 0.02})`; ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = -60 + off; x < W; x += 60) { ctx.moveTo(x, y); ctx.lineTo(x + 18 + i * 2, y); }
            ctx.stroke();
        }
    }

    // Tall boats (T-top, tuna tower) shrink a little so their tops stay in frame.
    const SHRINK = { bay: 0.8, sport: 0.82, yacht: 0.9 };

    function paintScene(ctx, key, t, mood, tier) {
        sky(ctx, mood);
        water(ctx, t, mood, tier);
        const shrink = SHRINK[key] || 1;
        function fit(c) { c.translate(W / 2, WATER); c.scale(shrink, shrink); c.translate(-W / 2, -WATER); }
        const bob = Math.sin(t * 1.4) * 2.2, roll = Math.sin(t * 1.1 + 0.6) * 0.012;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, W, WATER + 6 + bob * 0.5); ctx.clip();
        ctx.translate(W / 2, WATER); ctx.rotate(roll); ctx.translate(-W / 2, -WATER + bob);
        fit(ctx); PAINTERS[key](ctx, t);
        ctx.restore();
        // Its reflection, faint, under the waterline.
        ctx.save(); ctx.globalAlpha = 0.18;
        ctx.beginPath(); ctx.rect(0, WATER + 6, W, H); ctx.clip();
        ctx.translate(0, 2 * WATER + 10); ctx.scale(1, -1); ctx.translate(0, bob);
        fit(ctx); PAINTERS[key](ctx, t);
        ctx.restore();
        // Foam where the hull meets the water.
        ctx.fillStyle = "rgba(255,255,255,0.35)";
        for (let i = 0; i < 14; i++) { const x = 40 + i * 21 + Math.sin(t * 2 + i) * 3; ctx.fillRect(x, WATER + 4 + bob * 0.5, 9, 1.5); }
    }

    // Every animated picture on the page, painted by one shared loop.
    const moving = new Set();
    let loopRunning = false;
    function loop(now) {
        for (const picture of Array.from(moving)) {
            if (!picture.canvas.isConnected) { moving.delete(picture); continue; }
            picture.paint(now / 1000);
        }
        if (moving.size > 0 && !document.hidden) {
            window.requestAnimationFrame(loop);
        } else {
            loopRunning = false;
        }
    }
    function startLoop() {
        if (!loopRunning && moving.size > 0) {
            loopRunning = true;
            window.requestAnimationFrame(loop);
        }
    }
    document.addEventListener("visibilitychange", function () { if (!document.hidden) startLoop(); });

    function moodFor(time) {
        return time === "dusk" || time === "night" ? "dusk" : "day";
    }

    return {
        has(key) { return typeof key === "string" && Object.prototype.hasOwnProperty.call(PAINTERS, key); },
        /**
         * A canvas showing the boat, or null if the boat has no known look.
         * options: { animate, tier, time, still }.
         */
        makeCanvas(key, options) {
            if (!this.has(key)) return null;
            const opts = options || {};
            const canvas = document.createElement("canvas");
            const ratio = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = W * ratio; canvas.height = H * ratio;
            const ctx = canvas.getContext("2d");
            const mood = moodFor(opts.time), tier = opts.tier || "ocean";
            const picture = {
                canvas: canvas,
                paint(seconds) { ctx.setTransform(ratio, 0, 0, ratio, 0, 0); paintScene(ctx, key, seconds, mood, tier); }
            };
            picture.paint(1.2);
            if (opts.animate && !opts.still) {
                moving.add(picture);
                startLoop();
            }
            return canvas;
        }
    };
})();

/**
 * The picture for a boat from boats.json, ready to put on the page, or null
 * when the boat has no "look". Sky and water match where you are now.
 */
function makeBoatPicture(app, boat, options) {
    const location = findById(app.store, app.gameState.world.location);
    // The water where you are, unless the boat can't launch there (a yacht on
    // a creek): then the biggest water it can.
    const launches = boat && Array.isArray(boat.launch_tiers) && boat.launch_tiers.length > 0 ? boat.launch_tiers : null;
    let tier = (location && location.tier) || "ocean";
    if (launches && !launches.includes(tier)) {
        tier = launches[launches.length - 1];
    }
    const canvas = BOAT_ART.makeCanvas(boat && boat.look, {
        animate: Boolean(options && options.animate),
        still: prefersStillWater(app),
        tier: tier,
        time: app.gameState.world.time
    });
    if (!canvas) {
        return null;
    }
    canvas.className = "boat-picture" + (options && options.small ? " boat-picture-small" : "");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "A picture of the " + boat.name + ".");
    return canvas;
}
