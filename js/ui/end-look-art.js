// ---------------------------------------------------------------------------
// end-look-art.js
// What a float, topwater lure or surface bait looks like out on the water
// (Angel, 2026-10-18: "for the stuff that's supposed to be floating on top
// or close to the surface ... they need to stay really small relative to the
// size of the screen, that way it still gives the appearance that they're
// far away").
//
// A bait, lure or rig picks its look with "end_look" in its data file (the
// words are in vocabulary.end_looks in game_config.json). js/game/gear-look.js
// works out which one is on the end, and paintEndPiece in js/ui/rod-art.js
// calls the painter here. A word with no painter here keeps the old look.
//
// Every look is about the size of the old bobber, around 10 pixels across
// on a phone. "unit" is how big one pixel of the sketch is on this screen.
// (x, y) is where the piece meets the water; a float's bob is already in y.
// twitch is true while a fish is nibbling.
//
// Kept cheap for phones: each look is a handful of small shapes. No
// gradients and no blurred glow (shadowBlur), which are the slow parts.
// Draft page with every look: https://claude.ai/artifact/Fb13sKhYpeUVvC6XfbzNCc
// ---------------------------------------------------------------------------

const END_LOOK_SPRAY = "rgba(234, 244, 242, ";
const END_LOOK_TURN = Math.PI * 2;

function endLookOval(context, x, y, radiusX, radiusY, angle, colour) {
    context.fillStyle = colour;
    context.beginPath();
    context.ellipse(x, y, Math.max(0.1, radiusX), Math.max(0.1, radiusY), angle || 0, 0, END_LOOK_TURN);
    context.fill();
}

function endLookDot(context, x, y, radius, colour) {
    context.fillStyle = colour;
    context.beginPath();
    context.arc(x, y, radius, 0, END_LOOK_TURN);
    context.fill();
}

function endLookStroke(context, colour, width, fromX, fromY, toX, toY) {
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(fromX, fromY);
    context.lineTo(toX, toY);
    context.stroke();
}

// The thin bright line where the piece sits in the water.
function endLookWaterline(context, x, y, width, unit, alpha) {
    endLookOval(context, x, y, width * unit, 0.6 * unit, 0, END_LOOK_SPRAY + (alpha || 0.25) + ")");
}

// A few drops thrown up by a pop or a hop. age is seconds since it started.
function endLookDrops(context, x, y, age, size, unit, count, lean) {
    context.fillStyle = END_LOOK_SPRAY + Math.max(0, 0.9 - age * 1.6) + ")";
    for (let drop = 0; drop < count; drop++) {
        const angle = -Math.PI / 2 + (drop - (count - 1) / 2) * 0.35 + (lean || 0);
        const distance = (2 + age * 14 * size + (drop % 3)) * unit;
        const fall = age * age * 30 * unit;
        context.beginPath();
        context.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance + fall, 0.8 * unit * size, 0, END_LOOK_TURN);
        context.fill();
    }
}

// A fish swirling just behind a topwater lure while it nibbles.
function endLookSwirl(context, x, y, seconds, unit) {
    const grow = (seconds * 3) % 1;
    context.lineWidth = 1.2 * unit;
    context.strokeStyle = "rgba(0, 0, 0, " + (0.25 * (1 - grow)) + ")";
    context.beginPath();
    context.ellipse(x, y + unit, (3 + grow * 6) * unit, (1 + grow * 1.5) * unit, 0, 0, END_LOOK_TURN);
    context.stroke();
    context.lineWidth = 1;
    context.strokeStyle = END_LOOK_SPRAY + (0.45 * (1 - grow)) + ")";
    context.beginPath();
    context.ellipse(x, y + unit, (4 + grow * 7) * unit, (1.4 + grow * 1.8) * unit, 0, 0, END_LOOK_TURN);
    context.stroke();
}

// A small ring spreading out from the piece.
function endLookRing(context, x, y, seconds, speed, unit, alpha) {
    const grow = (seconds * speed) % 1;
    context.lineWidth = 1;
    context.strokeStyle = END_LOOK_SPRAY + (alpha * (1 - grow)) + ")";
    context.beginPath();
    context.ellipse(x, y + 0.4 * unit, (1.5 + grow * 6) * unit, (0.5 + grow * 1.6) * unit, 0, 0, END_LOOK_TURN);
    context.stroke();
}

// The V of ripples behind something moving through the water.
function endLookWake(context, x, y, length, spread, unit, alpha) {
    context.lineWidth = 1;
    context.strokeStyle = END_LOOK_SPRAY + alpha + ")";
    context.beginPath();
    context.moveTo(x - length * unit, y - spread * unit);
    context.lineTo(x, y);
    context.lineTo(x - length * unit, y + spread * unit);
    context.stroke();
}

// The old red and white bobber, the same size it has always been.
function endLookClassicBobber(context, x, y) {
    context.fillStyle = "#e0604c";
    context.beginPath();
    context.arc(x, y - 2, 5, Math.PI, 0);
    context.fill();
    context.fillStyle = "#eaf4f2";
    context.beginPath();
    context.arc(x, y - 2, 5, 0, Math.PI);
    context.fill();
}

const END_LOOK_PAINTERS = {
    // Floats ---------------------------------------------------------------

    // The classic round bobber, with its little white top stem.
    round_bobber: function (context, x, y, seconds, unit) {
        context.fillStyle = "#f3f5f2";
        context.fillRect(x - 0.5, y - 9.5, 1, 3);
        endLookClassicBobber(context, x, y);
        endLookWaterline(context, x, y + 3, 5.5, 1);
    },

    // A slim float standing up straight; it leans and dips on a nibble.
    slip_bobber: function (context, x, y, seconds, unit, twitch) {
        const lean = twitch ? 0.35 : Math.sin(seconds * 1.3) * 0.06;
        context.save();
        context.translate(x, y);
        context.rotate(lean);
        endLookOval(context, 0, -3.5 * unit, 2 * unit, 4.5 * unit, 0, "#f2efe6");
        context.fillStyle = "#e0453a";
        context.beginPath();
        context.ellipse(0, -3.5 * unit, 2 * unit, 4.5 * unit, 0, Math.PI, 0);
        context.fill();
        context.fillStyle = "#222222";
        context.fillRect(-0.4 * unit, -10.5 * unit, 0.8 * unit, 3 * unit);
        context.restore();
        endLookWaterline(context, x, y + unit, 3.2, unit, 0.3);
    },

    // A long river float: only its orange tip shows, drifting a little with
    // the current. On a nibble the tip sinks lower.
    stick_float: function (context, x, y, seconds, unit, twitch) {
        const drift = x + Math.sin(seconds * 0.35) * 2 * unit;
        endLookWake(context, drift, y, 9, 1.6, unit, 0.22);
        const showing = 5 * unit - (twitch ? 2.5 * unit : 0);
        context.fillStyle = "#ff5a24";
        context.fillRect(drift - 0.7 * unit, y - showing, 1.4 * unit, Math.min(showing, 2.4 * unit));
        if (showing > 2.4 * unit) {
            context.fillStyle = "#151515";
            context.fillRect(drift - 0.7 * unit, y - showing + 2.4 * unit, 1.4 * unit, Math.min(0.7 * unit, showing - 2.4 * unit));
        }
        if (showing > 3.1 * unit) {
            context.fillStyle = "#f2f0e6";
            context.fillRect(drift - 0.7 * unit, y - showing + 3.1 * unit, 1.4 * unit, showing - 3.1 * unit);
        }
        endLookOval(context, drift, y + 0.4 * unit, 2 * unit, 0.6 * unit, 0, END_LOOK_SPRAY + "0.35)");
    },

    // A big chunky pike float, orange and yellow with a black band.
    pike_float: function (context, x, y, seconds, unit) {
        endLookOval(context, x, y - 4 * unit, 3.3 * unit, 5 * unit, 0, "#ff7a1a");
        context.fillStyle = "#ffd23a";
        context.beginPath();
        context.ellipse(x, y - 4 * unit, 3.3 * unit, 5 * unit, 0, Math.PI, 0);
        context.fill();
        context.fillStyle = "#151515";
        context.fillRect(x - 3.3 * unit, y - 4.6 * unit, 6.6 * unit, unit);
        context.fillRect(x - 0.4 * unit, y - 11.5 * unit, 0.8 * unit, 2.6 * unit);
        endLookWaterline(context, x, y + unit, 4.6, unit, 0.3);
    },

    // Drawn UNDER whatever float is on: a faint live minnow circling below
    // it on the end of the line.
    live_bait: function (context, x, y, seconds, unit) {
        const turn = seconds * 1.6;
        const minnowX = x + Math.cos(turn) * 6 * unit;
        const minnowY = y + 7 * unit + Math.sin(turn) * 1.5 * unit;
        endLookStroke(context, END_LOOK_SPRAY + "0.15)", 1, x, y + 2 * unit, minnowX, minnowY);
        context.save();
        context.translate(minnowX, minnowY);
        if (Math.sin(turn) > 0) {
            context.scale(-1, 1);
        }
        endLookOval(context, 0, 0, 2.4 * unit, 0.8 * unit, 0, "rgba(8, 22, 22, 0.5)");
        context.beginPath();
        context.moveTo(-2.2 * unit, 0);
        context.lineTo(-3.6 * unit, -0.9 * unit);
        context.lineTo(-3.6 * unit, 0.9 * unit);
        context.fill();
        context.restore();
    },

    // Topwater lures --------------------------------------------------------

    // A popper: every couple of seconds it jumps forward and spits water,
    // then sits with its tail down.
    popper: function (context, x, y, seconds, unit, twitch) {
        const into = seconds % 2.4;
        const popping = into < 0.25;
        const at = x + ((popping ? into / 0.25 : 1) * 1.5 - 0.75) * unit;
        if (twitch) {
            endLookSwirl(context, at - 3 * unit, y, seconds, unit);
        }
        context.save();
        context.translate(at, y - 0.8 * unit);
        context.rotate(popping ? -0.05 : -0.22);
        endLookStroke(context, "#d8402a", 0.6 * unit, -4.3 * unit, 0, -6 * unit, -0.8 * unit);
        endLookStroke(context, "#d8402a", 0.6 * unit, -4.3 * unit, 0, -6.2 * unit, 0.6 * unit);
        endLookOval(context, 0, 0, 4.5 * unit, 1.9 * unit, 0, "#ebe5c8");
        endLookOval(context, -0.3 * unit, -0.9 * unit, 4 * unit, 0.8 * unit, 0, "#3d6a3a");
        endLookOval(context, 4.1 * unit, 0, 0.8 * unit, 1.6 * unit, 0, "#2a2a2a");
        endLookDot(context, 2.6 * unit, -0.4 * unit, 0.5 * unit, "#111111");
        context.restore();
        endLookWaterline(context, at, y + 0.6 * unit, 4.6, unit);
        if (into < 0.7) {
            endLookDrops(context, at + 4.5 * unit, y - 0.5 * unit, into, 1, unit, 5, 0.5);
        }
    },

    // A walker zig-zags left and right ("walking the dog"), leaving a V wake.
    walker: function (context, x, y, seconds, unit, twitch) {
        const swing = 0.55 * Math.tanh(4 * Math.sin(seconds * 6));
        const at = x + Math.sin(seconds * 6) * 0.8 * unit;
        if (twitch) {
            endLookSwirl(context, at - 4 * unit, y, seconds, unit);
        }
        endLookWake(context, at - 4 * unit, y + 0.2 * unit, 9, 2.8, unit, 0.28);
        context.save();
        context.translate(at, y - 0.6 * unit);
        context.rotate(swing);
        endLookOval(context, 0, 0, 5 * unit, 1.4 * unit, 0, "#f4efe0");
        endLookOval(context, -0.2 * unit, -0.6 * unit, 4.4 * unit, 0.6 * unit, 0, "#24363a");
        endLookDot(context, 3.3 * unit, -0.2 * unit, 0.45 * unit, "#c0321f");
        context.restore();
        endLookWaterline(context, at, y + 0.5 * unit, 5, unit);
    },

    // A prop bait: the little propellers at each end flicker while it is
    // pulled, with a short trail of bubbles. Then it rests.
    prop: function (context, x, y, seconds, unit, twitch) {
        const into = seconds % 2;
        const pulling = into < 0.8;
        const at = x + ((pulling ? into / 0.8 : 1) * 2 - 1) * unit;
        if (twitch) {
            endLookSwirl(context, at - 3 * unit, y, seconds, unit);
        }
        if (into < 1.2) {
            const fade = pulling ? 0.55 : 0.55 * (1 - (into - 0.8) / 0.4);
            context.fillStyle = END_LOOK_SPRAY + fade + ")";
            for (let bubble = 0; bubble < 5; bubble++) {
                context.beginPath();
                context.arc(at - (6 + bubble * 1.8) * unit, y + ((bubble % 2) - 0.5) * 0.8 * unit, 0.5 * unit, 0, END_LOOK_TURN);
                context.fill();
            }
        }
        endLookOval(context, at, y - 0.6 * unit, 4.6 * unit, 1.5 * unit, 0, "#d9d3c2");
        endLookOval(context, at, y - 1.4 * unit, 4 * unit, 0.6 * unit, 0, "#1e1e1e");
        const spin = pulling ? Math.abs(Math.sin(seconds * 40)) : 0.6;
        context.fillStyle = "#eef4f6";
        context.fillRect(at + 4.8 * unit, y - (0.9 + spin * 1.6) * unit, 0.6 * unit, (0.6 + spin * 3.2) * unit);
        context.fillRect(at - 5.4 * unit, y - (0.9 + (1 - spin) * 1.6) * unit, 0.6 * unit, (0.6 + (1 - spin) * 3.2) * unit);
        endLookWaterline(context, at, y + 0.5 * unit, 4.8, unit);
    },

    // A frog beside a lily pad: every few seconds it hops and kicks its legs.
    frog: function (context, x, y, seconds, unit, twitch) {
        context.fillStyle = "#2f6b3a";
        context.beginPath();
        context.moveTo(x - 11 * unit, y + 1.2 * unit);
        context.ellipse(x - 11 * unit, y + 1.2 * unit, 5.5 * unit, 1.9 * unit, 0, 0.35, END_LOOK_TURN - 0.35);
        context.closePath();
        context.fill();
        endLookOval(context, x - 18 * unit, y + 2.4 * unit, 3.6 * unit, 1.3 * unit, 0, "#2a5f34");
        const into = seconds % 3;
        const hopping = into < 0.3;
        const at = x + ((hopping ? into / 0.3 : 1) * 1.6 - 0.8) * unit;
        if (twitch) {
            endLookSwirl(context, at - 3 * unit, y, seconds, unit);
        }
        const kick = hopping ? 1 : 0.25;
        for (let side = -1; side <= 1; side += 2) {
            const hipY = y - 0.5 * unit + side * 0.8 * unit;
            endLookStroke(context, "#a8c84a", 0.55 * unit, at - 2.4 * unit, hipY,
                at - (4 + 3 * kick) * unit, y - 0.4 * unit + side * (1.6 + 0.6 * kick) * unit);
            endLookStroke(context, "#a8c84a", 0.55 * unit, at - 2.4 * unit, hipY,
                at - (4.4 + 3 * kick) * unit, y - 0.3 * unit + side * (0.9 + 0.4 * kick) * unit);
        }
        endLookOval(context, at, y - 0.7 * unit, 3.2 * unit, 2.1 * unit, 0, "#4c8a2e");
        endLookDot(context, at - 0.8 * unit, y - 1.2 * unit, 0.5 * unit, "#2a4a1c");
        endLookDot(context, at + 0.6 * unit, y - 0.1 * unit, 0.45 * unit, "#2a4a1c");
        endLookDot(context, at + 2.2 * unit, y - 2 * unit, 0.85 * unit, "#d9e6a0");
        endLookDot(context, at + 2.2 * unit, y + 0.6 * unit, 0.85 * unit, "#d9e6a0");
        endLookDot(context, at + 2.5 * unit, y - 2 * unit, 0.4 * unit, "#111111");
        endLookDot(context, at + 2.5 * unit, y + 0.6 * unit, 0.4 * unit, "#111111");
        endLookWaterline(context, at, y + 1.3 * unit, 3.4, unit);
        if (hopping) {
            endLookDrops(context, at - 3 * unit, y, into, 0.8, unit, 4, -0.6);
        }
    },

    // A long saltwater pencil popper, tail down and nose up. It skitters
    // forward in bursts with a splashy trail.
    pencil: function (context, x, y, seconds, unit, twitch) {
        const into = seconds % 2.2;
        const burst = into < 0.55;
        const at = x + ((burst ? into / 0.55 : 1) * 3 - 1.5) * unit;
        const tilt = burst ? -0.12 + Math.sin(seconds * 30) * 0.12 : -0.38;
        if (twitch) {
            endLookSwirl(context, at - 4 * unit, y, seconds, unit);
        }
        if (burst) {
            context.fillStyle = END_LOOK_SPRAY + "0.75)";
            for (let drop = 0; drop < 7; drop++) {
                const back = (drop * 1.7 + (seconds * 20) % 1.7) * unit;
                context.beginPath();
                context.arc(at - 5 * unit - back, y - 0.8 * unit - Math.sin(drop * 1.3 + seconds * 25) * 1.5 * unit, 0.7 * unit, 0, END_LOOK_TURN);
                context.fill();
            }
        } else if (into < 1.1) {
            endLookDrops(context, at + 5 * unit, y - unit, into - 0.55, 1.2, unit, 6, 0.3);
        }
        context.save();
        context.translate(at, y - unit);
        context.rotate(tilt);
        endLookOval(context, 0, 0, 6.5 * unit, 1.3 * unit, 0, "#f2f4f6");
        endLookOval(context, -0.3 * unit, -0.6 * unit, 6 * unit, 0.55 * unit, 0, "#2f6fb0");
        endLookDot(context, 4.6 * unit, -0.2 * unit, 0.4 * unit, "#111111");
        context.restore();
        endLookOval(context, at - 2 * unit, y + 0.6 * unit, 5 * unit, 0.7 * unit, 0, END_LOOK_SPRAY + "0.3)");
    },

    // Flies and bugs ------------------------------------------------------

    // A tiny dry fly with a bright orange tuft so you can spot it. A fish
    // sips at it on a nibble.
    dry_fly: function (context, x, y, seconds, unit, twitch) {
        const at = x + Math.sin(seconds * 0.5) * 1.5 * unit;
        const sit = y + (twitch ? 0.8 * unit : 0);
        if (twitch) {
            endLookRing(context, at, sit, seconds, 2, unit, 0.7);
        }
        context.strokeStyle = "#8a5f30";
        context.lineWidth = 0.35 * unit;
        context.beginPath();
        for (let fibre = 0; fibre < 8; fibre++) {
            const angle = fibre / 8 * END_LOOK_TURN;
            context.moveTo(at, sit - 0.6 * unit);
            context.lineTo(at + Math.cos(angle) * 1.7 * unit, sit - 0.6 * unit + Math.sin(angle) * 0.7 * unit);
        }
        context.moveTo(at - unit, sit - 0.5 * unit);
        context.lineTo(at - 2.8 * unit, sit - unit);
        context.stroke();
        endLookOval(context, at - 0.3 * unit, sit - 0.5 * unit, 1.2 * unit, 0.45 * unit, 0, "#6a4524");
        context.fillStyle = "#ff7f2a";
        context.fillRect(at - 0.45 * unit, sit - 3.2 * unit, 0.9 * unit, 2.6 * unit);
        endLookOval(context, at, sit + 0.2 * unit, 2 * unit, 0.35 * unit, 0, END_LOOK_SPRAY + "0.3)");
    },

    // A yellow popping bug with wiggling white rubber legs and a tiny pop.
    bug: function (context, x, y, seconds, unit, twitch) {
        const into = seconds % 2.8;
        const at = x + ((into < 0.2 ? into / 0.2 : 1) - 0.5) * unit;
        if (twitch) {
            endLookSwirl(context, at - 1.5 * unit, y, seconds, unit);
        }
        for (let side = -1; side <= 1; side += 2) {
            for (let leg = 0; leg < 2; leg++) {
                const wiggle = Math.sin(seconds * 7 + leg * 2 + side) * 0.6;
                endLookStroke(context, "#f6f6f2", 0.4 * unit, at - 0.4 * unit + leg * 0.8 * unit, y - 0.6 * unit,
                    at - (0.8 - leg * 1.4) * unit + wiggle * unit, y - 0.6 * unit + side * 2.6 * unit);
            }
        }
        endLookStroke(context, "#e8e0c0", 0.5 * unit, at - 2 * unit, y - 0.7 * unit, at - 3.6 * unit, y - 0.5 * unit);
        endLookOval(context, at, y - 0.8 * unit, 2.4 * unit, 1.6 * unit, 0, "#f2d43a");
        endLookOval(context, at + 2.2 * unit, y - 0.8 * unit, 0.5 * unit, 1.3 * unit, 0, "#2a2a2a");
        endLookWaterline(context, at, y + 0.5 * unit, 2.6, unit);
        if (into < 0.5) {
            endLookDrops(context, at + 2.4 * unit, y - 0.5 * unit, into, 0.7, unit, 3, 0.4);
        }
    },

    // A live cricket or grasshopper floating on top, kicking its back legs
    // in short bursts.
    hopper: function (context, x, y, seconds, unit, twitch) {
        const kicking = Math.sin(seconds * 1.7) > 0.3;
        const kick = kicking ? Math.abs(Math.sin(seconds * 22)) : 0.2;
        if (kicking || twitch) {
            endLookRing(context, x, y, seconds, 2.5, unit, 0.5);
        }
        if (twitch) {
            endLookSwirl(context, x, y, seconds, unit);
        }
        context.strokeStyle = "#4e4a1c";
        context.lineWidth = 0.45 * unit;
        context.beginPath();
        for (let side = -1; side <= 1; side += 2) {
            context.moveTo(x - 0.4 * unit, y - 0.6 * unit);
            context.lineTo(x - 1.2 * unit, y - 0.6 * unit + side * (1.4 + kick * 0.4) * unit);
            context.lineTo(x - (2.4 + kick * 1.6) * unit, y - 0.6 * unit + side * (0.8 + kick * 1.2) * unit);
            context.moveTo(x + 2 * unit, y - 0.7 * unit);
            context.lineTo(x + 3.6 * unit, y - 0.7 * unit + side * 1.4 * unit);
        }
        context.stroke();
        endLookOval(context, x, y - 0.6 * unit, 2.4 * unit, 0.9 * unit, 0, "#6e6a2a");
        endLookOval(context, x + 1.9 * unit, y - 0.6 * unit, 0.8 * unit, 0.75 * unit, 0, "#55521f");
        endLookOval(context, x, y + 0.3 * unit, 2.6 * unit, 0.4 * unit, 0, END_LOOK_SPRAY + "0.25)");
    },

    // Out to the side ------------------------------------------------------

    // A planer board riding on top with its red flag. The line to the lure
    // runs down into the water behind it. On a nibble it jerks back and the
    // flag shakes.
    planer: function (context, x, y, seconds, unit, twitch) {
        const at = x - (twitch ? 1.6 * unit : 0);
        const ride = y + Math.sin(seconds * 2) * 0.5 * unit;
        context.strokeStyle = "rgba(220, 230, 230, 0.35)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(at - 3 * unit, ride);
        context.quadraticCurveTo(at - 12 * unit, ride + 3 * unit, at - 20 * unit, ride + 7 * unit);
        context.stroke();
        endLookWake(context, at + 3.6 * unit, ride + 0.4 * unit, -6, 1.4, unit, 0.3);
        context.fillStyle = "#ffcf1f";
        context.beginPath();
        context.moveTo(at - 3.4 * unit, ride - 2.6 * unit);
        context.lineTo(at + 2.4 * unit, ride - 2.6 * unit);
        context.lineTo(at + 3.6 * unit, ride);
        context.lineTo(at - 3.4 * unit, ride);
        context.closePath();
        context.fill();
        context.fillStyle = "#e85a1a";
        context.fillRect(at - 3.4 * unit, ride - 2.6 * unit, 5.8 * unit, 0.7 * unit);
        context.save();
        context.translate(at - 2.8 * unit, ride - 2.6 * unit);
        context.rotate(twitch ? -Math.sin(seconds * 30) * 0.15 : 0);
        endLookStroke(context, "#1a1a1a", 0.4 * unit, 0, 0, 0, -5 * unit);
        const flap = Math.sin(seconds * 8) * 0.5 * unit;
        context.fillStyle = "#ff2e2a";
        context.beginPath();
        context.moveTo(0, -5 * unit);
        context.lineTo(-3 * unit, -4.2 * unit + flap);
        context.lineTo(0, -3.2 * unit);
        context.closePath();
        context.fill();
        context.restore();
        endLookWaterline(context, at, ride + 0.5 * unit, 4, unit, 0.3);
    }
};

/**
 * Paints one end look by its word. Returns false (and paints nothing) for a
 * word with no painter, so the caller can fall back to the old look.
 */
function paintEndLook(context, lookName, x, y, seconds, twitch, unit) {
    const painter = lookName ? END_LOOK_PAINTERS[lookName] : null;
    if (!painter) {
        return false;
    }
    painter(context, x, y, seconds, unit || 1, twitch === true);
    return true;
}
