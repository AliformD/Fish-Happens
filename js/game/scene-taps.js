// ---------------------------------------------------------------------------
// scene-taps.js
// Little things in the picture you can tap (Angel, 2026-10-14), like the
// parts of a Hearthstone board that do something silly when poked. It is
// only for fun: nothing here touches a catch, money or the save, and it is
// a hidden surprise, so the guide and the tutorial don't mention it.
//
// Every place has one, its "tap toy" (the "tap" entry of the place's scene
// in data/locations.json), and you have to tap that exact thing - the
// turtles, the lighthouse, the palm frond - anywhere else does nothing.
// They all follow the turtle rule, so a player learns it once:
//   - tap it once and it does something small;
//   - tap again within 10 seconds and it does a bit more;
//   - a third tap within 10 seconds of the last one is the payoff (the
//     turtles jump in and swim off, the lighthouse sweeps its beam...);
//   - it then rests for about a minute (the turtles are away), and comes
//     back (three turtles swim in and climb back onto the log).
// Wait more than 10 seconds between taps and it starts over.
//
// This file only keeps count and says what a toy is doing at a given
// moment; js/ui/venue-scenery.js draws each toy and js/ui/water-scene.js
// listens for the tap. The timings live in the "scene_taps" block of
// game_config.json: the shared ones at the top, and any toy can change its
// own under "toys".
// ---------------------------------------------------------------------------

// Every tap toy the game can draw. A scene "tap" naming anything else is
// skipped (and reported by the content check).
const SCENE_TAP_TOYS = ["turtles", "frog", "felucca", "lilyfrog", "crab", "lighthouse", "baobab", "cat",
    "marker", "gull", "frond", "ghostcrab", "pohutukawa"];

// The near piece of scenery each toy lives on (the frog in the grass at your
// feet, the cat in the tetrapods). Out in a boat the shore is left behind,
// and a toy whose piece isn't there any more is swapped for
// SCENE_TAP_BOAT_TOY, which lives on the boat itself (sceneFromBoat in
// venue-scene.js). Toys not listed live out on the water or the far side
// (the turtles' log, the lighthouse), so they stay.
const SCENE_TAP_TOY_STANDS_ON = {
    frog: "grass", lilyfrog: "lilypads", crab: "sand", ghostcrab: "sand", cat: "tetrapods",
    frond: "frond", pohutukawa: "pohutukawa", gull: "boatrail"
};

// The toy that rides along on your boat: a gull lands on the rail next to a
// scrap of bait, the same one the Offshore Wreck's charter boat has.
const SCENE_TAP_BOAT_TOY = "gull";

// What a toy does if game_config.json has no scene_taps block.
const SCENE_TAP_DEFAULTS = {
    tap_window_seconds: 10,   // a tap counts toward the next one this long
    taps_to_leave: 3,         // taps in a row that give the payoff
    wiggle_seconds: 1.4,      // how long the small reaction to one tap lasts
    leave_seconds: 7,         // the payoff (turtles jumping in and swimming off)
    away_seconds: 60,         // from the payoff starting to it coming back
    return_seconds: 9         // coming back (turtles climbing back on the log)
};

/**
 * The timings for every tap toy, from the scene_taps block of
 * game_config.json with fallbacks, in milliseconds:
 * { toyName: { tapWindowMs, tapsToLeave, wiggleMs, leaveMs, awayMs, returnMs } }.
 */
function getSceneTapConfig(store) {
    const block = ((store && store.gameConfig) || {}).scene_taps || {};
    const ownToys = block.toys || {};
    const config = {};
    function positive(value) {
        return typeof value === "number" && isFinite(value) && value > 0;
    }
    for (const toy of SCENE_TAP_TOYS) {
        const own = ownToys[toy] || {};
        const seconds = function (name) {
            if (positive(own[name])) return own[name];
            if (positive(block[name])) return block[name];
            return SCENE_TAP_DEFAULTS[name];
        };
        config[toy] = {
            tapWindowMs: seconds("tap_window_seconds") * 1000,
            tapsToLeave: Math.max(1, Math.round(seconds("taps_to_leave"))),
            wiggleMs: seconds("wiggle_seconds") * 1000,
            leaveMs: seconds("leave_seconds") * 1000,
            awayMs: Math.max(seconds("away_seconds"), seconds("leave_seconds")) * 1000,
            returnMs: seconds("return_seconds") * 1000
        };
    }
    return config;
}

/**
 * A toy nobody has tapped yet.
 */
function createSceneTapState() {
    return { taps: 0, lastTapAt: null, leftAt: null };
}

/**
 * True when the toy is ready to be tapped: it never left, or it is back.
 * False during the payoff, while it is away, and while it is coming back -
 * taps then do nothing.
 */
function sceneToyIsHome(state, now, toyConfig) {
    return state.leftAt === null || now - state.leftAt >= toyConfig.awayMs + toyConfig.returnMs;
}

/**
 * One tap on a toy at time now (milliseconds). Returns the new state and
 * what the tap did: "wiggle" (with taps, 1 or 2...), "leave" (the payoff),
 * or "nothing" (it is away).
 */
function tapSceneToy(state, now, toyConfig) {
    if (!sceneToyIsHome(state, now, toyConfig)) {
        return { state: state, result: "nothing", taps: 0 };
    }
    const inWindow = state.lastTapAt !== null && state.leftAt === null
        && now - state.lastTapAt <= toyConfig.tapWindowMs;
    const taps = inWindow ? state.taps + 1 : 1;
    if (taps >= toyConfig.tapsToLeave) {
        return { state: { taps: 0, lastTapAt: null, leftAt: now }, result: "leave", taps: taps };
    }
    return { state: { taps: taps, lastTapAt: now, leftAt: null }, result: "wiggle", taps: taps };
}

/**
 * The toy leaves on its own, as if it had just been given the payoff, when
 * it is home (the turtles getting bored and sliding off the log). Returns
 * the new state, or null when it is already busy or away.
 */
function sendSceneToyAway(state, now, toyConfig) {
    if (!sceneToyIsHome(state, now, toyConfig)) {
        return null;
    }
    return { taps: 0, lastTapAt: null, leftAt: now };
}

/**
 * What a toy is doing at time now:
 *   { phase: "rest" }
 *   { phase: "wiggle", strength: 1 or 2..., share: 0 to 1 through the
 *     reaction, windowShare: 0 to 1 through the time a next tap counts }
 *   { phase: "leave", share }   the payoff
 *   { phase: "away", share }    resting before it comes back
 *   { phase: "return", share }  coming back
 */
function sceneToyPoseAt(state, now, toyConfig) {
    if (state.leftAt !== null) {
        const since = now - state.leftAt;
        if (since < toyConfig.leaveMs) {
            return { phase: "leave", share: Math.max(0, since / toyConfig.leaveMs), ms: Math.max(0, since) };
        }
        if (since < toyConfig.awayMs) {
            return { phase: "away", share: (since - toyConfig.leaveMs) / Math.max(1, toyConfig.awayMs - toyConfig.leaveMs) };
        }
        if (since < toyConfig.awayMs + toyConfig.returnMs) {
            return { phase: "return", share: (since - toyConfig.awayMs) / toyConfig.returnMs };
        }
        return { phase: "rest" };
    }
    // The small reaction plays over wiggleMs (share), but whatever popped
    // up stays out for the rest of the 10 seconds a next tap would count
    // (windowShare), then goes back.
    if (state.lastTapAt !== null && now - state.lastTapAt < toyConfig.tapWindowMs) {
        const since = Math.max(0, now - state.lastTapAt);
        return { phase: "wiggle", strength: state.taps, share: Math.min(1, since / toyConfig.wiggleMs),
            windowShare: since / toyConfig.tapWindowMs };
    }
    return { phase: "rest" };
}

/**
 * Everything wrong with a scene's "tap" entry, as text, or null when it is
 * fine (or there is none).
 */
function findSceneTapProblem(tap) {
    if (tap === undefined || SCENE_TAP_TOYS.indexOf(tap) !== -1) {
        return null;
    }
    return "\"" + tap + "\" is not something the game knows how to make tappable, so nothing here can be tapped."
        + " The choices are: " + SCENE_TAP_TOYS.join(", ") + ".";
}
