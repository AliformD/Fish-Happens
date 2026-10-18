// ---------------------------------------------------------------------------
// rod-art.js
// Draws the player's own rod, reel and line, from the look worked out in
// js/game/gear-look.js (Angel, 2026-10-11). Used by the living water
// (js/ui/water-scene.js) and the picture of your setup on the Gear tab.
//
// Kept cheap for phones: the rod is a handful of thin strokes over a small
// part of the screen, and phones slow down from filling big areas (like the
// water), not from drawing lines. Nothing here uses a blurred glow
// (shadowBlur), which IS slow on phones - the shine on rare rods is one
// short bright stripe, and sparkles are tiny squares.
//
// HOW TO USE IT. makeRodArt(gearLook) works out the colours and sizes once,
// whenever the gear changes. Then each frame:
//   paintRodArt(context, art, butt, bendPoint, tip, unit, pose)
//   context.strokeStyle = lineColourFor(art, danger) ... for the line
//   paintEndPiece(context, art, x, y, seconds, twitch)  bobber or lure
//   (each float or topwater lure's own look is in js/ui/end-look-art.js)
// "unit" is how big one pixel of the sketch is on this screen (1 on a
// phone), so the rod is the same size against the water everywhere.
// ---------------------------------------------------------------------------

// Used if the page's rarity colours (css/base.css) cannot be read.
const ROD_ART_RARITY_FALLBACK = {
    common: "#8ba3a6", uncommon: "#5ec489", rare: "#48b2d8",
    epic: "#a583dd", legendary: "#d7a544", mythic: "#e0699b"
};
const ROD_ART_GOLD = "#d7a544";
const ROD_ART_DANGER = [240, 96, 76];

/**
 * A rarity's colour, read from the page's own --rarity-* colours so the rod
 * always matches the gear cards.
 */
function rodArtRarityColour(rarityName) {
    let colour = "";
    try {
        colour = getComputedStyle(document.documentElement).getPropertyValue("--rarity-" + rarityName).trim();
    } catch (styleError) {
        colour = "";
    }
    return colour || ROD_ART_RARITY_FALLBACK[rarityName] || ROD_ART_RARITY_FALLBACK.common;
}

/**
 * Splits "#rrggbb" or "rgba(r, g, b, a)" into [r, g, b, a]. Anything else
 * reads as soft white.
 */
function rodArtColourParts(colour) {
    const text = String(colour || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(text)) {
        return [parseInt(text.slice(1, 3), 16), parseInt(text.slice(3, 5), 16), parseInt(text.slice(5, 7), 16), 1];
    }
    const match = text.match(/^rgba?\(([^)]+)\)$/i);
    if (match) {
        const parts = match[1].split(",").map(Number);
        if (parts.length >= 3 && parts.every(part => !isNaN(part))) {
            return [parts[0], parts[1], parts[2], parts.length > 3 ? parts[3] : 1];
        }
    }
    return [234, 244, 242, 0.55];
}

/**
 * Everything about the drawing that only changes when the gear does.
 * gearLook comes from buildGearLook; null draws a plain dark rod.
 */
function makeRodArt(gearLook) {
    const look = gearLook || {
        rod: { rarity: "common", rank: 0, length: 0.25, power: 0.25, action: 0.6, ringsOnTop: false,
            colour: "#2a3436", heavyHandle: false },
        reel: { family: "spincast", rarity: "common", size: 0.2 },
        line: { colour: "rgba(234, 244, 242, 0.55)", thickness: 0.2 },
        end: "bobber"
    };
    const rod = look.rod;
    const reel = look.reel;
    const rodRarityColour = rodArtRarityColour(rod.rarity);
    const reelRarityColour = rodArtRarityColour(reel.rarity);
    return {
        look: look,
        length: rod.length,
        action: rod.action,
        blankColour: rod.colour,
        buttWidth: 3.2 + rod.power * 4.4,
        handleColour: rod.heavyHandle ? "#1d2326" : "#c9a172",
        ringsOnTop: rod.ringsOnTop,
        ringColour: rod.goldRings ? ROD_ART_GOLD : "#b8c4c6",
        wrapColour: rod.wraps ? rodRarityColour : null,
        shine: rod.shine === true,
        shinePeriod: rod.fastShine ? 2.4 : 4.2,
        shineColour: rodRarityColour,
        sparkle: rod.sparkle === true,
        castTrail: rod.castTrail === true,
        trailColour: rodRarityColour,
        reelFamily: reel.family,
        reelScale: 1 + reel.size * 0.5,
        reelBody: reel.gold ? ROD_ART_GOLD : "#3b4547",
        reelFace: reel.gold ? "#f0d48a" : "#8e9a9c",
        reelTrim: reel.trim ? reelRarityColour : (reel.gold ? "#f0d48a" : "#8e9a9c"),
        lineColour: look.line.colour,
        lineParts: rodArtColourParts(look.line.colour),
        lineWidth: 0.9 + look.line.thickness * 1.2,
        lineGlint: look.line.glint === true,
        end: look.end,
        endLook: look.endLook || null,
        underLook: look.underLook || null
    };
}

/**
 * A point along the rod's curve, s from 0 (butt) to 1 (tip).
 */
function rodArtPoint(butt, bendPoint, tip, s) {
    const a = (1 - s) * (1 - s);
    const b = 2 * (1 - s) * s;
    const c = s * s;
    return { x: a * butt.x + b * bendPoint.x + c * tip.x, y: a * butt.y + b * bendPoint.y + c * tip.y };
}

// How many points the rod is drawn through, and where its parts sit along it.
const ROD_ART_STEPS = 18;
const ROD_ART_HANDLE_END = 0.3;
const ROD_ART_RINGS = [0.44, 0.57, 0.68, 0.78, 0.88, 0.97];

/**
 * Draws the rod and reel. pose is { seconds, shineAt (0 to 1, or null for
 * no shine this frame), sparkle, reelTurn (handle angle), spoolSpin (an
 * angle while the fish takes line, or null) }.
 */
function paintRodArt(context, art, butt, bendPoint, tip, unit, pose) {
    const points = [];
    for (let step = 0; step <= ROD_ART_STEPS; step++) {
        points.push(rodArtPoint(butt, bendPoint, tip, step / ROD_ART_STEPS));
    }
    const handleSteps = Math.round(ROD_ART_STEPS * ROD_ART_HANDLE_END);
    const buttWidth = art.buttWidth * unit;

    context.lineCap = "round";
    context.lineJoin = "round";

    // The handle.
    context.strokeStyle = art.handleColour;
    context.lineWidth = buttWidth * 1.7;
    context.beginPath();
    context.moveTo(points[0].x, points[0].y);
    for (let step = 1; step <= handleSteps; step++) {
        context.lineTo(points[step].x, points[step].y);
    }
    context.stroke();

    // The blank, in a few bands that get thinner toward the tip.
    const bands = 5;
    const blankSteps = ROD_ART_STEPS - handleSteps;
    context.strokeStyle = art.blankColour;
    for (let band = 0; band < bands; band++) {
        const from = handleSteps + Math.floor(blankSteps * band / bands);
        const to = handleSteps + Math.floor(blankSteps * (band + 1) / bands);
        context.lineWidth = Math.max(1.1 * unit, buttWidth * (1 - (band / bands) * 0.8));
        context.beginPath();
        context.moveTo(points[from].x, points[from].y);
        for (let step = from + 1; step <= to; step++) {
            context.lineTo(points[step].x, points[step].y);
        }
        context.stroke();
    }

    // A thin light edge along the top, like the old rod had.
    context.strokeStyle = "rgba(234, 244, 242, 0.28)";
    context.lineWidth = Math.max(0.8, unit * 0.9);
    context.beginPath();
    context.moveTo(points[handleSteps].x - unit, points[handleSteps].y - unit);
    for (let step = handleSteps + 1; step <= ROD_ART_STEPS; step++) {
        context.lineTo(points[step].x - unit, points[step].y - unit);
    }
    context.stroke();

    // The shine on epic and better: a bright stripe running up the rod.
    if (art.shine && typeof pose.shineAt === "number") {
        const s = ROD_ART_HANDLE_END + (1 - ROD_ART_HANDLE_END - 0.08) * pose.shineAt;
        const from = rodArtPoint(butt, bendPoint, tip, s);
        const to = rodArtPoint(butt, bendPoint, tip, s + 0.08);
        context.globalAlpha = 0.55;
        context.strokeStyle = art.shineColour;
        context.lineWidth = buttWidth * 1.05;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
        context.globalAlpha = 0.9;
        context.strokeStyle = "#ffffff";
        context.lineWidth = Math.max(1, buttWidth * 0.35);
        context.stroke();
        context.globalAlpha = 1;
    }

    // The line rings, with thread wraps on uncommon and better.
    for (let ring = 0; ring < ROD_ART_RINGS.length; ring++) {
        const s = ROD_ART_RINGS[ring];
        const at = rodArtPoint(butt, bendPoint, tip, s);
        const next = rodArtPoint(butt, bendPoint, tip, Math.min(1, s + 0.02));
        const dx = next.x - at.x;
        const dy = next.y - at.y;
        const length = Math.hypot(dx, dy) || 1;
        // Across the rod, pointing down the screen.
        let acrossX = -dy / length;
        let acrossY = dx / length;
        if (acrossY < 0) {
            acrossX = -acrossX;
            acrossY = -acrossY;
        }
        const side = art.ringsOnTop ? -1 : 1;
        const ringSize = (art.ringsOnTop ? 1.6 : 3.4 - ring * 0.35) * unit;
        const width = Math.max(1.1 * unit, buttWidth * (1 - s * 0.8));
        if (art.wrapColour) {
            context.strokeStyle = art.wrapColour;
            context.lineWidth = 2.2 * unit;
            context.beginPath();
            context.moveTo(at.x - acrossX * width * 0.7, at.y - acrossY * width * 0.7);
            context.lineTo(at.x + acrossX * width * 0.7, at.y + acrossY * width * 0.7);
            context.stroke();
        }
        const offset = width * 0.5 + ringSize + unit;
        context.strokeStyle = art.ringColour;
        context.lineWidth = Math.max(0.8, unit);
        context.beginPath();
        context.arc(at.x + acrossX * side * offset, at.y + acrossY * side * offset, ringSize, 0, Math.PI * 2);
        context.stroke();
    }

    paintReelArt(context, art, butt, bendPoint, tip, unit, pose);

    // Sparkles off the tip of legendary and better rods.
    if (art.sparkle && pose.sparkle) {
        const seconds = pose.seconds || 0;
        context.fillStyle = "#fff6d0";
        for (let spark = 0; spark < 4; spark++) {
            const angle = seconds * 3 + spark * 1.6;
            const distance = (5 + (spark * 3 + seconds * 20) % 9) * unit;
            context.globalAlpha = 0.35 + 0.6 * Math.abs(Math.sin(seconds * 5 + spark));
            context.fillRect(tip.x + Math.cos(angle) * distance - unit, tip.y + Math.sin(angle) * distance - unit, 2 * unit, 2 * unit);
        }
        context.globalAlpha = 1;
    }
}

/**
 * The reel, in the shape of its family, sitting just above the handle.
 */
function paintReelArt(context, art, butt, bendPoint, tip, unit, pose) {
    const family = art.reelFamily;
    const along = family === "fly" ? 0.12 : ROD_ART_HANDLE_END - 0.03;
    const at = rodArtPoint(butt, bendPoint, tip, along);
    const ahead = rodArtPoint(butt, bendPoint, tip, along + 0.04);
    const size = art.reelScale * unit;
    const turn = pose.reelTurn || 0;
    const spinning = typeof pose.spoolSpin === "number";

    context.save();
    context.translate(at.x, at.y);
    context.rotate(Math.atan2(ahead.y - at.y, ahead.x - at.x));
    // Turned so "down" (+y) is the underside of the rod.
    if (Math.cos(Math.atan2(ahead.y - at.y, ahead.x - at.x)) < 0) {
        context.scale(1, -1);
    }

    function handle(x, y, reach) {
        const endX = x + Math.cos(turn) * reach * 0.45;
        const endY = y + Math.sin(turn) * reach;
        context.strokeStyle = art.reelFace;
        context.lineWidth = 1.8 * unit;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(endX, endY);
        context.stroke();
        context.fillStyle = art.reelTrim;
        context.beginPath();
        context.arc(endX, endY, 2.2 * unit, 0, Math.PI * 2);
        context.fill();
    }
    function spoolMark(x, y, radius) {
        if (!spinning) {
            return;
        }
        context.strokeStyle = "rgba(255, 255, 255, 0.8)";
        context.lineWidth = 1.2 * unit;
        context.beginPath();
        context.arc(x, y, radius, pose.spoolSpin, pose.spoolSpin + 1.7);
        context.stroke();
    }

    if (family === "spinning") {
        // Hangs under the rod on a stem, with the wire arm round the spool.
        context.strokeStyle = art.reelBody;
        context.lineWidth = 2.6 * unit;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(0, 8 * size);
        context.stroke();
        context.fillStyle = art.reelBody;
        context.beginPath();
        context.ellipse(0, 13 * size, 7 * size, 5.5 * size, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = art.reelTrim;
        context.fillRect(-12 * size, 9.5 * size, 6 * size, 7 * size);
        context.strokeStyle = art.reelFace;
        context.lineWidth = 1.1 * unit;
        context.beginPath();
        context.arc(-9 * size, 13 * size, 6 * size, Math.PI * 0.6, Math.PI * 1.4);
        context.stroke();
        spoolMark(-9 * size, 13 * size, 4 * size);
        handle(3 * size, 13 * size, 8 * size);
    } else if (family === "baitcast") {
        context.fillStyle = art.reelBody;
        context.beginPath();
        context.ellipse(0, -6 * size, 10 * size, 5.5 * size, 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = art.reelTrim;
        context.fillRect(-4 * size, -11 * size, 8 * size, 2.6 * size);
        spoolMark(0, -6 * size, 3.5 * size);
        handle(6 * size, -3 * size, 7 * size);
    } else if (family === "conventional" || family === "conventional_trolling" || family === "electric") {
        const big = family === "conventional" ? 1 : 1.25;
        const radius = 9 * size * big;
        context.fillStyle = art.reelBody;
        context.beginPath();
        context.arc(0, -radius, radius, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = art.reelTrim;
        context.lineWidth = 1.8 * unit;
        context.beginPath();
        context.arc(0, -radius, radius * 0.68, 0, Math.PI * 2);
        context.stroke();
        spoolMark(0, -radius, radius * 0.4);
        if (family === "conventional_trolling") {
            context.strokeStyle = art.reelFace;
            context.lineWidth = 1.8 * unit;
            context.beginPath();
            context.moveTo(-radius * 0.5, -radius);
            context.lineTo(-radius * 1.2, -radius * 2.2);
            context.stroke();
        }
        if (family === "electric") {
            const on = Math.sin((pose.seconds || 0) * 4) > 0;
            context.fillStyle = on ? "#7cf0a0" : "#2f6a44";
            context.beginPath();
            context.arc(-radius * 0.7, -radius * 1.75, 2 * unit, 0, Math.PI * 2);
            context.fill();
        }
        handle(radius, -radius * 0.8, 8 * size);
    } else if (family === "fly") {
        context.fillStyle = art.reelBody;
        context.beginPath();
        context.ellipse(0, 9 * size, 3.2 * size, 10 * size, 0, 0, Math.PI * 2);
        context.fill();
        context.strokeStyle = art.reelTrim;
        context.lineWidth = 1.4 * unit;
        context.beginPath();
        context.ellipse(0, 9 * size, 1.8 * size, 7 * size, 0, 0, Math.PI * 2);
        context.stroke();
    } else {
        // Spincast, and any family the game does not know yet: a closed
        // cone sitting on top of the rod.
        context.fillStyle = art.reelBody;
        context.beginPath();
        context.moveTo(-11 * size, -3 * size);
        context.lineTo(7 * size, -11 * size);
        context.lineTo(7 * size, -1 * size);
        context.closePath();
        context.fill();
        context.fillStyle = art.reelTrim;
        context.beginPath();
        context.arc(7 * size, -6 * size, 4.5 * size, 0, Math.PI * 2);
        context.fill();
        spoolMark(7 * size, -6 * size, 3 * size);
        handle(7 * size, -6 * size, 7 * size);
    }
    context.restore();
}

/**
 * The line's colour right now. It turns red as the fight gets close to
 * snapping (danger 0 to 1), so you can see the risk on the water too.
 */
function lineColourFor(art, danger) {
    const redness = typeof danger === "number" ? Math.max(0, Math.min(1, (danger - 0.4) / 0.5)) : 0;
    if (redness <= 0) {
        return art.lineColour;
    }
    const parts = art.lineParts;
    const mix = function (index) {
        return Math.round(parts[index] + (ROD_ART_DANGER[index] - parts[index]) * redness);
    };
    const alpha = parts[3] + (0.95 - parts[3]) * redness;
    return "rgba(" + mix(0) + ", " + mix(1) + ", " + mix(2) + ", " + alpha.toFixed(2) + ")";
}

/**
 * A little glint that slides along fluorocarbon line, the only way to see
 * a line that is nearly invisible. (x, y) is a point on the line.
 */
function paintLineGlint(context, art, x, y, unit) {
    if (!art.lineGlint) {
        return;
    }
    context.fillStyle = "rgba(255, 255, 255, 0.85)";
    context.fillRect(x - unit, y - unit, 2.4 * unit, 2.4 * unit);
}

/**
 * What is on the end of the line, floating at (x, y): the red and white
 * bobber, a lure flashing just under the water, or a topwater lure sitting
 * on it. twitch is true while something is nibbling. A float, topwater lure
 * or surface bait with its own end_look is drawn by js/ui/end-look-art.js,
 * and live bait swims under the float.
 */
function paintEndPiece(context, art, x, y, seconds, twitch, unit) {
    const scale = unit || 1;
    if (typeof paintEndLook === "function") {
        paintEndLook(context, art.underLook, x, y, seconds, twitch, scale);
        if (paintEndLook(context, art.endLook, x, y, seconds, twitch, scale)) {
            return;
        }
    }
    if (art.end === "lure") {
        const flash = twitch || Math.sin(seconds * 6) > 0.3;
        context.fillStyle = flash ? "rgba(255, 240, 200, 0.95)" : "rgba(200, 220, 220, 0.5)";
        context.beginPath();
        context.ellipse(x, y + 3 * scale, 4 * scale, 1.6 * scale, 0.3, 0, Math.PI * 2);
        context.fill();
        return;
    }
    if (art.end === "topwater") {
        context.fillStyle = "#d9c26a";
        context.beginPath();
        context.ellipse(x, y, 5 * scale, 2.2 * scale, twitch ? 0.4 : 0, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "#1d2326";
        context.beginPath();
        context.arc(x + 3.2 * scale, y - 0.4 * scale, 0.9 * scale, 0, Math.PI * 2);
        context.fill();
        return;
    }
    context.fillStyle = "#e0604c";
    context.beginPath();
    context.arc(x, y - 2, 5, Math.PI, 0);
    context.fill();
    context.fillStyle = "#eaf4f2";
    context.beginPath();
    context.arc(x, y - 2, 5, 0, Math.PI);
    context.fill();
}

/**
 * How far through its run the shine on a rare rod is at this moment, 0 to
 * 1, or null between runs. Each run takes 0.8 seconds.
 */
function rodShineAt(art, seconds) {
    if (!art.shine) {
        return null;
    }
    const into = (seconds % art.shinePeriod) / 0.8;
    return into <= 1 ? into : null;
}

/**
 * A still picture of a whole setup for the Gear screen: the rod lying
 * across the picture from the bottom right, the line hanging from its tip
 * to whatever is on the end. Painted once.
 */
function paintGearPreview(canvas, gearLook) {
    const box = canvas.getBoundingClientRect();
    if (box.width < 2 || box.height < 2) {
        return;
    }
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(box.width * ratio);
    canvas.height = Math.round(box.height * ratio);
    const context = canvas.getContext("2d");
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const width = box.width;
    const height = box.height;

    const water = context.createLinearGradient(0, 0, 0, height);
    water.addColorStop(0, "#1f5a62");
    water.addColorStop(1, "#08191d");
    context.fillStyle = water;
    context.fillRect(0, 0, width, height);
    context.strokeStyle = "rgba(234, 244, 242, 0.1)";
    context.lineWidth = 1;
    for (let ripple = 0; ripple < 5; ripple++) {
        const y = height * (0.25 + ripple * 0.15);
        context.beginPath();
        context.moveTo(width * 0.04 + ripple * 17, y);
        context.lineTo(width * 0.32 + ripple * 29, y);
        context.stroke();
    }

    const art = makeRodArt(gearLook);
    const unit = Math.max(0.8, Math.min(1.4, height / 104));
    // A longer rod reaches further across the picture.
    const reach = Math.min(width * 0.9, height * (3.2 + 2.4 * art.length));
    const butt = { x: width - 6 * unit, y: height * 0.92 };
    const tip = { x: butt.x - reach, y: height * 0.2 };
    const bendPoint = { x: butt.x - reach * 0.55, y: height * 0.38 };
    const hang = { x: tip.x + 4 * unit, y: height * 0.74 };

    context.strokeStyle = art.lineColour;
    context.lineWidth = art.lineWidth * unit;
    context.beginPath();
    context.moveTo(tip.x, tip.y);
    context.quadraticCurveTo(tip.x + 6 * unit, (tip.y + hang.y) / 2, hang.x, hang.y);
    context.stroke();
    paintLineGlint(context, art, tip.x + 4 * unit, (tip.y + hang.y) / 2, unit);
    paintEndPiece(context, art, hang.x, hang.y, 0.3, false, unit);

    paintRodArt(context, art, butt, bendPoint, tip, unit, {
        seconds: 1.3,
        shineAt: art.shine ? 0.55 : null,
        sparkle: true,
        reelTurn: 1.2,
        spoolSpin: null
    });
}
