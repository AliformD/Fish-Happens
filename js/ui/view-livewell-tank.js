// ---------------------------------------------------------------------------
// view-livewell-tank.js
// The tank card at the top of the Livewell: the fish you're carrying, swimming
// (Angel, 2026-10-12, "option B" of the livewell sketches). The rules - which
// looks are unlocked, how big a fish is drawn - are in
// js/game/livewell-tank.js.
//
// Kept light enough for phones, because PR #98 found the phone's pixel
// filling is what runs out first:
//   - each fish is painted ONCE into a small picture (a "sprite") using the
//     same fish art as the Journal, rarity glow included; every frame after
//     that only slides those pictures around
//   - the water, bottom and pieces are painted once too, into a background
//     picture that's copied each frame
//   - about 30 frames a second, since fish in a tank move slowly
//   - stops when the tank is off screen, folded away, the app is hidden, or
//     the Livewell isn't open (the fishing water stops when you leave the
//     Fish tab, so the two never paint at once)
//   - shares the fishing water's sharpness setting, which drops on its own
//     when a phone struggles
//   - Reduce motion: one still picture, fish resting in place
// ---------------------------------------------------------------------------

// The look a tank has before any water is mastered.
const PLAIN_TANK_LOOK = {
    water: ["#3f8f97", "#22606b", "#173f47"],
    floor: "#6d5a40",
    floor_dots: ["#8a7655", "#5b4a33", "#a39070", "#4d4436"],
    pieces: [
        { type: "plants", x: 0.07, colour: "#3d8c55" },
        { type: "rocks", x: 0.74, size: 0.8, colour: "#7d8481" },
        { type: "plants", x: 0.92, size: 0.8, colour: "#2f7a4c" }
    ]
};

// Where each body shape likes to be, and how it moves.
const TANK_SWIM_STYLES = {
    catfish: "bottom", ray: "bottom", flatfish: "bottom", sturgeon: "bottom", paddlefish: "bottom",
    cod: "bottom", angler: "bottom", grouper: "bottom", drum: "bottom",
    eel: "wiggle", ribbon: "wiggle",
    pike: "dart", gar: "dart", barracuda: "dart",
    minnow: "burst"
};

const TANK_MOST_FISH_DRAWN = 24;
const TANK_FRAME_GAP_MS = 32;

// Sprites, shared by every tank this session, so re-opening the Livewell
// doesn't repaint fish that were already painted.
const tankSpriteCache = new Map();

function tankPixelRatio() {
    const deviceRatio = window.devicePixelRatio || 1;
    // The fishing water's sharpness steps (js/ui/water-scene.js). If they're
    // ever missing, fall back to the same top step.
    if (typeof SCENE_SHARPNESS_STEPS !== "undefined" && typeof sceneSharpness !== "undefined") {
        return Math.min(deviceRatio, SCENE_SHARPNESS_STEPS[sceneSharpness.step] || 1);
    }
    return Math.min(deviceRatio, 1.5);
}

function rarityColour(rarity) {
    const value = getComputedStyle(document.documentElement).getPropertyValue("--rarity-" + rarity).trim();
    return value || "#8ba3a6";
}

/**
 * One fish's sprite: its art plus its rarity glow, at one length.
 */
function getTankSprite(catchable, length, pixelRatio) {
    const lengthBucket = Math.round(length / 4) * 4;
    const key = catchable.id + "|" + lengthBucket + "|" + pixelRatio;
    if (tankSpriteCache.has(key)) {
        return tankSpriteCache.get(key);
    }

    const pad = lengthBucket * 0.3;
    const width = lengthBucket + pad * 2;
    const height = lengthBucket * 0.5 + pad * 2;
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(width * pixelRatio);
    canvas.height = Math.ceil(height * pixelRatio);
    const context = canvas.getContext("2d");
    context.scale(pixelRatio, pixelRatio);

    // The glow is baked in here, once. A live glow every frame is one of the
    // slowest things a phone can be asked to draw.
    const glowStrength = { uncommon: 0.3, rare: 0.45, epic: 0.6, legendary: 0.75, mythic: 0.75 }[catchable.rarity];
    if (glowStrength) {
        const centreX = width / 2, centreY = height / 2;
        const glow = context.createRadialGradient(centreX, centreY, lengthBucket * 0.1, centreX, centreY, lengthBucket * 0.62);
        const colour = rarityColour(catchable.rarity);
        glow.addColorStop(0, colour);
        glow.addColorStop(1, "rgba(0,0,0,0)");
        context.globalAlpha = glowStrength;
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
        context.globalAlpha = 1;
    }

    context.translate(pad, pad);
    if (catchable.artwork) {
        // Hand-drawn art: draw it once it has loaded.
        const image = new Image();
        image.onload = function () { context.drawImage(image, 0, 0, lengthBucket, lengthBucket / 2); };
        image.src = catchable.artwork;
    } else {
        paintFishArtOnCanvas(context, catchable, lengthBucket);
    }

    const sprite = { canvas: canvas, width: width, height: height, length: lengthBucket };
    tankSpriteCache.set(key, sprite);
    return sprite;
}

// ---- The pieces on the bottom ---------------------------------------------
// Each one is drawn at x (0 to 1 across), standing on the floor line, scaled
// by size. All painted once into the background, so none costs anything
// per frame.

/** A "#rrggbb" colour made lighter (amount above 0) or darker (below 0), in percent. */
function shadeOf(colour, amount) {
    const match = /^#([0-9a-f]{6})$/i.exec(colour);
    if (!match) {
        return colour;
    }
    const value = parseInt(match[1], 16);
    const towards = amount < 0 ? 0 : 255, share = Math.abs(amount) / 100;
    const channels = [value >> 16, (value >> 8) & 255, value & 255].map(function (channel) {
        return Math.round(channel + (towards - channel) * share);
    });
    return "rgb(" + channels.join(",") + ")";
}

const TANK_PIECE_PAINTERS = {
    rocks: function (g, x, floor, s, colour) {
        const parts = [[-18, 0, 16], [6, 2, 13], [-4, -14, 11], [18, 4, 9]];
        for (const p of parts) {
            g.fillStyle = colour;
            g.beginPath();
            g.ellipse(x + p[0] * s, floor + p[1] * s, p[2] * 1.25 * s, p[2] * s, 0, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = "rgba(255,255,255,0.13)";
            g.beginPath();
            g.ellipse(x + p[0] * s - p[2] * 0.3 * s, floor + p[1] * s - p[2] * 0.4 * s, p[2] * 0.6 * s, p[2] * 0.28 * s, 0, 0, Math.PI * 2);
            g.fill();
        }
    },
    ledge: function (g, x, floor, s, colour, width) {
        // Flat limestone shelves stacked like a Hill Country creek bank.
        const layers = [[0, 70, 12], [-10, 56, 10], [-20, 40, 9]];
        layers.forEach(function (layer, index) {
            const left = x - layer[1] * s, top = floor + layer[0] * s - layer[2] * s;
            g.fillStyle = index % 2 ? shadeOf(colour, -10) : colour;
            g.fillRect(left, top, Math.min(width - left, layer[1] * 2 * s), layer[2] * s);
            g.fillStyle = "rgba(0,0,0,0.15)";
            g.fillRect(left, top + layer[2] * s - 2, Math.min(width - left, layer[1] * 2 * s), 2);
        });
    },
    plants: function (g, x, floor, s, colour, width, height) {
        const tall = height * 0.42 * s;
        g.strokeStyle = colour;
        g.lineWidth = 4;
        g.lineCap = "round";
        for (let side = -1; side <= 1; side++) {
            g.beginPath();
            g.moveTo(x + side * 5, floor + 2);
            g.quadraticCurveTo(x + side * 16, floor - tall * 0.5, x + side * 6, floor - tall * (0.8 + 0.1 * side));
            g.stroke();
        }
    },
    reeds: function (g, x, floor, s, colour, width, height) {
        g.strokeStyle = colour;
        g.lineWidth = 2.5;
        g.lineCap = "round";
        for (let index = 0; index < 7; index++) {
            const lean = (index - 3) * 3;
            const top = floor - height * (0.55 + 0.06 * (index % 3)) * s;
            g.beginPath();
            g.moveTo(x + index * 4 - 12, floor + 2);
            g.lineTo(x + index * 4 - 12 + lean, top);
            g.stroke();
        }
    },
    roots: function (g, x, floor, s, colour, width, height) {
        g.strokeStyle = colour;
        g.lineCap = "round";
        for (let index = 0; index < 4; index++) {
            g.lineWidth = (6 - index) * s;
            g.beginPath();
            g.moveTo(x + (index - 2) * 12 * s, floor + 4);
            g.bezierCurveTo(x + (index - 1) * 20 * s, floor - height * 0.3 * s, x - 10 * s, floor - height * 0.5 * s,
                x + (index % 2 ? 30 : -30) * s, -4);
            g.stroke();
        }
    },
    log: function (g, x, floor, s, colour) {
        g.fillStyle = colour;
        g.save();
        g.translate(x, floor - 6 * s);
        g.rotate(-0.12);
        g.fillRect(-60 * s, -9 * s, 120 * s, 18 * s);
        g.fillStyle = shadeOf(colour, 20);
        g.beginPath();
        g.ellipse(60 * s, 0, 5 * s, 9 * s, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = shadeOf(colour, -25);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(-20 * s, -9 * s);
        g.lineTo(-34 * s, -26 * s);
        g.stroke();
        g.restore();
    },
    kelp: function (g, x, floor, s, colour) {
        const stalk = colour || "#8a7a2c";
        g.strokeStyle = stalk;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, floor);
        for (let y = floor; y > 0; y -= 12) {
            g.lineTo(x + Math.sin(y * 0.05 + x) * 6, y);
        }
        g.stroke();
        g.fillStyle = "rgba(160,140,50,0.75)";
        for (let y = floor - 16; y > 10; y -= 22) {
            const at = x + Math.sin(y * 0.05 + x) * 6;
            g.beginPath();
            g.ellipse(at + 8, y, 10, 3.5, 0.5, 0, Math.PI * 2);
            g.fill();
        }
    },
    coral: function (g, x, floor, s, colour) {
        g.strokeStyle = colour;
        g.lineWidth = 5 * s;
        g.lineCap = "round";
        (function branch(fromX, fromY, length, angle, depth) {
            if (depth === 0) {
                return;
            }
            const toX = fromX + Math.cos(angle) * length, toY = fromY + Math.sin(angle) * length;
            g.beginPath();
            g.moveTo(fromX, fromY);
            g.lineTo(toX, toY);
            g.stroke();
            branch(toX, toY, length * 0.72, angle - 0.45, depth - 1);
            branch(toX, toY, length * 0.72, angle + 0.4, depth - 1);
        })(x, floor + 2, 22 * s, -Math.PI / 2, 4);
    },
    brain_coral: function (g, x, floor, s, colour) {
        g.fillStyle = colour;
        g.beginPath();
        g.ellipse(x, floor, 28 * s, 18 * s, 0, Math.PI, 0);
        g.fill();
        g.strokeStyle = shadeOf(colour, -30);
        g.lineWidth = 1.5;
        for (let ring = 0; ring < 4; ring++) {
            g.beginPath();
            g.ellipse(x, floor, (24 - ring * 5) * s, (14 - ring * 3) * s, 0, Math.PI, 0);
            g.stroke();
        }
    },
    sea_fan: function (g, x, floor, s, colour) {
        g.strokeStyle = colour;
        g.lineWidth = 1.6;
        for (let index = 0; index < 11; index++) {
            g.beginPath();
            g.moveTo(x, floor + 2);
            g.lineTo(x - 34 * s + index * 6.8 * s, floor - 50 * s + Math.abs(index - 5) * 4 * s);
            g.stroke();
        }
    },
    seagrass: function (g, x, floor, s, colour, width, height) {
        g.strokeStyle = colour;
        g.lineWidth = 3;
        g.lineCap = "round";
        for (let index = 0; index < 9; index++) {
            const baseX = x + (index - 4) * 6 * s;
            const top = floor - height * (0.25 + 0.08 * (index % 3)) * s;
            g.beginPath();
            g.moveTo(baseX, floor + 2);
            g.quadraticCurveTo(baseX + 8, (floor + top) / 2, baseX + 4 * Math.sin(index), top);
            g.stroke();
        }
    },
    pilings: function (g, x, floor, s, colour) {
        g.fillStyle = colour;
        g.fillRect(x - 9 * s, -4, 18 * s, floor + 6);
        g.fillStyle = "rgba(0,0,0,0.18)";
        g.fillRect(x + 4 * s, -4, 5 * s, floor + 6);
        g.fillStyle = "#d8d2c0";
        for (let index = 0; index < 8; index++) {
            g.beginPath();
            g.arc(x - 6 * s + (index % 3) * 6 * s, floor - 10 - index * 9, 2.4, 0, Math.PI * 2);
            g.fill();
        }
    },
    wreck: function (g, x, floor, s, colour, width) {
        g.fillStyle = colour;
        g.beginPath();
        g.moveTo(x - 90 * s, floor + 4);
        g.lineTo(x - 72 * s, floor - 62 * s);
        g.lineTo(x + 90 * s, floor - 48 * s);
        g.lineTo(x + 110 * s, floor + 4);
        g.fill();
        g.fillStyle = shadeOf(colour, 25);
        for (let index = 0; index < 4; index++) {
            g.beginPath();
            g.arc(x - 40 * s + index * 32 * s, floor - 32 * s + index * 2, 5 * s, 0, Math.PI * 2);
            g.fill();
        }
        g.strokeStyle = shadeOf(colour, 10);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x - 72 * s, floor - 62 * s);
        g.lineTo(x - 78 * s, 0);
        g.stroke();
    },
    lily_pads: function (g, x, floor, s, colour) {
        g.fillStyle = "rgba(20,30,10,0.35)";
        [[0, 4, 22], [26, 7, 16], [-24, 3, 14]].forEach(function (pad) {
            g.beginPath();
            g.ellipse(x + pad[0] * s, pad[1], pad[2] * s, 6 * s, 0, 0.3, Math.PI * 2);
            g.lineTo(x + pad[0] * s, pad[1]);
            g.fill();
        });
    },
    shells: function (g, x, floor, s, colour) {
        g.fillStyle = colour;
        for (let index = 0; index < 9; index++) {
            const at = x + ((index * 37) % 60 - 30) * s, y = floor + 2 + (index % 3) * 3;
            g.beginPath();
            g.ellipse(at, y, 4 * s, 2.6 * s, (index % 4) * 0.6, 0, Math.PI * 2);
            g.fill();
        }
    },
    // The Fishing Yacht's own look (boats.json "tank_look").
    anchor: function (g, x, floor, s, colour) {
        g.save();
        g.translate(x, floor - 4);
        g.rotate(-0.35);
        g.strokeStyle = colour;
        g.lineCap = "round";
        g.lineWidth = 5 * s;
        g.beginPath();
        g.moveTo(0, -58 * s);
        g.lineTo(0, 0);
        g.moveTo(-14 * s, -44 * s);
        g.lineTo(14 * s, -44 * s);
        g.stroke();
        g.beginPath();
        g.arc(0, -16 * s, 22 * s, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
        g.lineWidth = 3 * s;
        g.beginPath();
        g.arc(0, -64 * s, 6 * s, 0, Math.PI * 2);
        g.stroke();
        g.restore();
    },
    treasure: function (g, x, floor, s, colour) {
        // A chest spilling coins: colour is the wood.
        const w = 46 * s, h = 26 * s, top = floor - h + 2;
        g.fillStyle = colour;
        g.fillRect(x - w / 2, top, w, h);
        g.fillStyle = shadeOf(colour, 20);
        g.beginPath();
        g.moveTo(x - w / 2, top);
        g.lineTo(x - w / 2 + 4 * s, top - 16 * s);
        g.lineTo(x + w / 2 + 4 * s, top - 16 * s);
        g.lineTo(x + w / 2, top);
        g.fill();
        g.fillStyle = "#d9b54a";
        g.fillRect(x - w / 2, top + 4 * s, w, 3 * s);
        g.fillRect(x - 3 * s, top, 6 * s, 10 * s);
        g.fillStyle = "#f2d36b";
        for (let index = 0; index < 8; index++) {
            g.beginPath();
            g.ellipse(x - 10 * s + index * 6 * s, top - 3 * s - (index % 3) * 2 * s, 3.4 * s, 2 * s, 0, 0, Math.PI * 2);
            g.fill();
            g.beginPath();
            g.ellipse(x + w / 2 + 4 * s + index * 4 * s, floor + 1 + (index % 2) * 2, 3 * s, 1.8 * s, 0, 0, Math.PI * 2);
            g.fill();
        }
    },
    leaves: function (g, x, floor, s, colour) {
        g.fillStyle = colour;
        for (let index = 0; index < 7; index++) {
            const at = x + ((index * 29) % 70 - 35) * s, y = floor + 1 + (index % 3) * 4;
            g.beginPath();
            g.ellipse(at, y, 6 * s, 2.5 * s, (index % 5) * 0.7, 0, Math.PI * 2);
            g.fill();
        }
    }
};

/**
 * Paints a tank look into its own canvas: the water, light from above, the
 * bottom and its pieces, and the air stone. Done once per look and size.
 */
function paintTankBackground(look, width, height, pixelRatio) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    const g = canvas.getContext("2d");
    g.scale(pixelRatio, pixelRatio);
    const floor = height - Math.min(26, height * 0.12);

    const water = Array.isArray(look.water) && look.water.length === 3 ? look.water : PLAIN_TANK_LOOK.water;
    const gradient = g.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, water[0]);
    gradient.addColorStop(0.6, water[1]);
    gradient.addColorStop(1, water[2]);
    g.fillStyle = gradient;
    g.fillRect(0, 0, width, height);

    // Soft light coming down from the surface.
    g.globalAlpha = 0.08;
    g.fillStyle = "#ffffff";
    for (let index = 0; index < 4; index++) {
        const x = width * (0.12 + index * 0.25);
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x + 30, 0);
        g.lineTo(x + 70, height);
        g.lineTo(x + 20, height);
        g.fill();
    }
    g.globalAlpha = 1;

    // Pieces that stand up from the floor go behind it, so the bottom hides
    // their roots.
    for (const piece of (Array.isArray(look.pieces) ? look.pieces : [])) {
        const painter = piece && TANK_PIECE_PAINTERS[piece.type];
        if (!painter) {
            continue;
        }
        const x = width * (typeof piece.x === "number" ? piece.x : 0.5);
        const size = (typeof piece.size === "number" ? piece.size : 1) * Math.min(1.4, height / 200);
        painter(g, x, floor, size, typeof piece.colour === "string" ? piece.colour : "#7d8481", width, height);
    }

    g.fillStyle = typeof look.floor === "string" ? look.floor : PLAIN_TANK_LOOK.floor;
    g.beginPath();
    g.moveTo(0, floor);
    for (let x = 0; x <= width; x += 20) {
        g.lineTo(x, floor + Math.sin(x * 0.05) * 3);
    }
    g.lineTo(width, height);
    g.lineTo(0, height);
    g.fill();

    const dots = Array.isArray(look.floor_dots) && look.floor_dots.length > 0 ? look.floor_dots : PLAIN_TANK_LOOK.floor_dots;
    let seed = 7;
    function nextRandom() {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
    }
    for (let index = 0; index < width / 3; index++) {
        g.fillStyle = dots[index % dots.length];
        g.beginPath();
        g.arc(nextRandom() * width, floor + 4 + nextRandom() * (height - floor), 1.2 + nextRandom() * 2, 0, Math.PI * 2);
        g.fill();
    }

    // The air stone the bubbles come from.
    g.fillStyle = "#2b3a3f";
    g.fillRect(width * 0.52 - 7, floor - 3, 14, 6);

    // A look can light the tank like a yacht's: small lights along the top
    // ("lights", a list of colours) and a trim round the glass ("trim").
    if (Array.isArray(look.lights) && look.lights.length > 0) {
        const count = Math.max(4, Math.round(width / 60));
        for (let index = 0; index < count; index++) {
            const x = width * (index + 0.5) / count;
            const colour = look.lights[index % look.lights.length];
            const glow = g.createRadialGradient(x, 6, 0, x, 6, 34);
            glow.addColorStop(0, colour);
            glow.addColorStop(1, "rgba(0,0,0,0)");
            g.globalAlpha = 0.35;
            g.fillStyle = glow;
            g.fillRect(x - 34, 0, 68, 40);
            g.globalAlpha = 1;
            g.fillStyle = colour;
            g.beginPath();
            g.arc(x, 4, 2.2, 0, Math.PI * 2);
            g.fill();
        }
    }
    if (typeof look.trim === "string") {
        g.strokeStyle = look.trim;
        g.lineWidth = 3;
        g.strokeRect(1.5, 1.5, width - 3, height - 3);
        g.globalAlpha = 0.5;
        g.lineWidth = 1;
        g.strokeRect(6.5, 6.5, width - 13, height - 13);
        g.globalAlpha = 1;
        g.fillStyle = look.trim;
        [[6, 6], [width - 6, 6], [6, height - 6], [width - 6, height - 6]].forEach(function (corner) {
            g.beginPath();
            g.arc(corner[0], corner[1], 3, 0, Math.PI * 2);
            g.fill();
        });
    }

    return { canvas: canvas, floor: floor };
}

/**
 * The fish in the tank, with where each one starts. Only real fish swim;
 * junk and special items stay in the list below.
 */
function makeTankSwimmers(app, width, floor, pixelRatio) {
    const scale = Math.min(1.6, width / 290);
    const swimmers = [];
    const livewell = app.gameState.inventory.livewell;
    for (const storedItem of livewell) {
        if (swimmers.length >= TANK_MOST_FISH_DRAWN) {
            break;
        }
        const catchable = app.store.byId[storedItem.contentId];
        if (!catchable || catchable.type !== "fish") {
            continue;
        }
        const crowding = livewell.length > 12 ? 0.8 : 1;
        const length = computeTankFishLength(catchable, storedItem.sizeInPounds) * scale * crowding;
        const sprite = getTankSprite(catchable, Math.min(length, width * 0.42), pixelRatio);
        const style = TANK_SWIM_STYLES[fishShapeName(catchable)] || "cruise";
        const index = swimmers.length;
        const top = 8 + sprite.length * 0.25;
        const bottom = floor - 4 - sprite.length * 0.2;
        const startY = style === "bottom"
            ? bottom - (index % 3) * 3
            : top + ((index * 0.37 + 0.2) % 1) * Math.max(1, bottom - top - 16);
        swimmers.push({
            storedItem: storedItem,
            catchable: catchable,
            sprite: sprite,
            style: style,
            x: ((index * 0.618 + 0.1) % 1) * width,
            y: startY,
            homeY: startY,
            top: top,
            bottom: bottom,
            direction: index % 2 ? -1 : 1,
            speed: { bottom: 9, burst: 20, dart: 6, wiggle: 12 }[style] || 15,
            phase: index * 1.7,
            burst: 0
        });
    }
    return swimmers;
}

/**
 * The look picker: Plain, then every water's look - the locked ones show
 * how close you are.
 */
function makeTankLookPicker(app, rows) {
    const wrapper = makeElement("label", "field tank-look-field");
    wrapper.appendChild(makeElement("span", "field-label", "Tank look"));
    const select = makeElement("select", "field-input");
    select.id = "tank-look-select";

    const plain = makeElement("option", null, "Plain tank");
    plain.value = "";
    select.appendChild(plain);
    let anyChosen = false;
    for (const row of rows) {
        const option = makeElement("option", null, row.unlocked
            ? row.name
            : row.boat
                ? row.name + " (locked: own this boat)"
                : row.name + " (locked: " + row.caught + " of " + row.total + " fish)");
        option.value = row.locationId;
        option.disabled = !row.unlocked;
        if (row.chosen && row.unlocked) {
            option.selected = true;
            anyChosen = true;
        }
        select.appendChild(option);
    }
    plain.selected = !anyChosen;

    select.addEventListener("change", function () {
        chooseTankLook(app.store, app.gameState, select.value === "" ? null : select.value);
        app.save();
        app.refresh();
    });
    wrapper.appendChild(select);
    return wrapper;
}

/**
 * The whole tank card. Returns a panel to put above the Livewell list.
 */
function makeLivewellTank(app) {
    const store = app.store;
    const gameState = app.gameState;
    const saved = getTankLookState(gameState);
    const rows = listTankLooks(store, gameState);
    const chosen = getChosenTankLook(store, gameState);
    const unlockedCount = rows.filter(row => row.unlocked).length;

    const panel = makeElement("section", "panel livewell-tank-panel");
    const header = makeElement("div", "livewell-tank-header");
    header.appendChild(makeElement("h2", "panel-title", "Tank"));
    header.appendChild(makeButton(saved.hidden ? "Show tank" : "Hide tank", "link-button", function () {
        saved.hidden = !saved.hidden;
        app.save();
        app.refresh();
    }));
    panel.appendChild(header);

    if (saved.hidden) {
        return panel;
    }

    const holder = makeElement("div", "livewell-tank");
    const canvas = makeElement("canvas", "livewell-tank-canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Your fish swimming in the livewell tank. Tap a fish to find its card.");
    holder.appendChild(canvas);
    panel.appendChild(holder);

    panel.appendChild(makeTankLookPicker(app, rows));
    panel.appendChild(makeElement("p", "hint", unlockedCount === 0
        ? "Catch every kind of fish at a water to unlock its tank look."
        : unlockedCount + " of " + rows.length + " tank looks unlocked. Master a water to unlock its look."
            + (rows.some(row => row.boat) ? " Some boats bring a look of their own while you own them." : "")));

    startTank(app, canvas, chosen ? chosen.look : PLAIN_TANK_LOOK);
    return panel;
}

/**
 * Sizes the canvas, then runs the tank until the canvas leaves the page.
 */
function startTank(app, canvas, look) {
    let width = 0, height = 0, pixelRatio = 1;
    let background = null, swimmers = [], bubbles = [], sparkles = [], label = null;
    let onScreen = true, lastFrame = 0, frameHandle = 0;
    const still = app.gameState.settings && app.gameState.settings.reduceMotion === true;

    function build() {
        const box = canvas.getBoundingClientRect();
        if (box.width === 0) {
            return false;
        }
        width = box.width;
        height = box.height;
        pixelRatio = tankPixelRatio();
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        background = paintTankBackground(look, width, height, pixelRatio);
        swimmers = makeTankSwimmers(app, width, background.floor, pixelRatio);
        return true;
    }

    function step(seconds, gap) {
        for (const fish of swimmers) {
            let speed = fish.speed;
            if (fish.style === "burst") {
                if (Math.random() < gap * 0.6) { fish.burst = 0.5; }
                if (fish.burst > 0) { speed *= 4; fish.burst -= gap; }
            } else if (fish.style === "dart") {
                if (Math.random() < gap * 0.25) { fish.burst = 0.35; }
                if (fish.burst > 0) { speed = 110; fish.burst -= gap; }
            }
            fish.x += fish.direction * speed * gap;
            const half = fish.sprite.length * 0.6;
            if (fish.x > width + half) {
                fish.direction = -1;
                fish.homeY = fish.style === "bottom"
                    ? fish.bottom - Math.random() * 8
                    : fish.top + Math.random() * Math.max(1, fish.bottom - fish.top - 16);
            } else if (fish.x < -half) {
                fish.direction = 1;
            }
            const sway = Math.sin(seconds * 0.8 + fish.phase) * (fish.style === "bottom" ? 1.5 : 5);
            fish.y += (fish.homeY + sway - fish.y) * Math.min(1, gap * 2);

            const sparkleRate = { rare: 1.2, epic: 2, legendary: 9, mythic: 9 }[fish.catchable.rarity] || 0;
            if (sparkleRate > 0 && Math.random() < gap * sparkleRate && sparkles.length < 40) {
                const behind = fish.catchable.rarity === "legendary" ? -fish.direction * fish.sprite.length * 0.5
                    : (Math.random() - 0.5) * fish.sprite.length;
                sparkles.push({ x: fish.x + behind, y: fish.y + (Math.random() - 0.5) * fish.sprite.length * 0.25,
                    life: 0.8, colour: rarityColour(fish.catchable.rarity) });
            }
        }
        if (Math.random() < gap * 5) {
            bubbles.push({ x: width * 0.52 + (Math.random() - 0.5) * 8, y: background.floor - 4, r: 1.5 + Math.random() * 2.5 });
        }
        for (const bubble of bubbles) {
            bubble.y -= 34 * gap;
            bubble.x += Math.sin(bubble.y * 0.08) * 0.3;
        }
        bubbles = bubbles.filter(bubble => bubble.y > -5);
        for (const sparkle of sparkles) {
            sparkle.life -= gap;
            sparkle.y -= 6 * gap;
        }
        sparkles = sparkles.filter(sparkle => sparkle.life > 0);
        if (label) {
            label.life -= gap;
            if (label.life <= 0) { label = null; }
        }
    }

    function paint(seconds) {
        const g = canvas.getContext("2d");
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(background.canvas, 0, 0);
        g.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        for (const fish of swimmers) {
            const sprite = fish.sprite;
            const wiggle = still ? 0 : Math.sin(seconds * (fish.style === "wiggle" ? 6 : 4) + fish.phase);
            g.save();
            g.translate(fish.x, fish.y);
            if (fish.direction < 0) {
                g.scale(-1, 1);
            }
            g.rotate(wiggle * 0.04);
            if (fish.style === "wiggle") {
                g.transform(1, wiggle * 0.08, 0, 1, 0, 0);
            }
            if (fish.catchable.rarity === "mythic" && !still) {
                // Mythic fish gently pulse.
                g.globalAlpha = 0.85 + 0.15 * Math.sin(seconds * 2);
            }
            g.drawImage(sprite.canvas, -sprite.width / 2, -sprite.height / 2, sprite.width, sprite.height);
            g.restore();
        }
        g.fillStyle = "rgba(220,245,255,0.55)";
        for (const bubble of bubbles) {
            g.beginPath();
            g.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
            g.fill();
        }
        for (const sparkle of sparkles) {
            g.globalAlpha = Math.max(0, sparkle.life);
            g.fillStyle = sparkle.colour;
            g.fillRect(sparkle.x - 1.5, sparkle.y - 1.5, 3, 3);
        }
        g.globalAlpha = 1;
        if (label) {
            g.font = "700 13px Figtree, system-ui, sans-serif";
            const textWidth = g.measureText(label.text).width + 16;
            const left = Math.min(Math.max(4, label.x - textWidth / 2), width - textWidth - 4);
            const top = Math.max(4, label.y - 34);
            g.fillStyle = "rgba(10,24,28,0.85)";
            g.fillRect(left, top, textWidth, 24);
            g.fillStyle = "#ffffff";
            g.fillText(label.text, left + 8, top + 16);
        }
    }

    function frame(now) {
        if (!canvas.isConnected) {
            stop();
            return;
        }
        frameHandle = window.requestAnimationFrame(frame);
        if (document.hidden || !onScreen || now - lastFrame < TANK_FRAME_GAP_MS) {
            return;
        }
        const gap = Math.min(0.1, (now - (lastFrame || now)) / 1000);
        lastFrame = now;
        step(now / 1000, gap);
        paint(now / 1000);
    }

    let observer = null;
    function stop() {
        window.cancelAnimationFrame(frameHandle);
        if (observer) {
            observer.disconnect();
        }
        window.removeEventListener("resize", rebuild);
    }
    function rebuild() {
        if (!canvas.isConnected) {
            stop();
            return;
        }
        if (build()) {
            paint(performance.now() / 1000);
        }
    }

    canvas.addEventListener("click", function (event) {
        const box = canvas.getBoundingClientRect();
        const x = event.clientX - box.left, y = event.clientY - box.top;
        let best = null, bestDistance = Infinity;
        for (const fish of swimmers) {
            const distance = Math.hypot(fish.x - x, (fish.y - y) * 1.6);
            if (distance < fish.sprite.length * 0.7 + 12 && distance < bestDistance) {
                best = fish;
                bestDistance = distance;
            }
        }
        if (!best) {
            return;
        }
        label = { text: best.catchable.name, x: best.x, y: best.y, life: 2.5 };
        if (still) {
            paint(0);
        }
        // Find this fish's card in the list below and point it out.
        const card = document.querySelector('.catch-card[data-instance-id="' + best.storedItem.instanceId + '"]');
        if (card) {
            card.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
            card.classList.remove("catch-card-flash");
            void card.offsetWidth;
            card.classList.add("catch-card-flash");
        }
    });

    // Wait one frame so the page has laid the canvas out and it has a size.
    window.requestAnimationFrame(function () {
        if (!canvas.isConnected || !build()) {
            return;
        }
        paint(0);
        window.addEventListener("resize", rebuild);
        if (still) {
            return;
        }
        if ("IntersectionObserver" in window) {
            observer = new IntersectionObserver(function (entries) {
                onScreen = entries.some(entry => entry.isIntersecting);
            });
            observer.observe(canvas);
        }
        frameHandle = window.requestAnimationFrame(frame);
    });
}
