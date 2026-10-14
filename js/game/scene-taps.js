// ---------------------------------------------------------------------------
// scene-taps.js
// Little things in the picture you can tap (Angel, 2026-10-14), like the
// parts of a Hearthstone board that do something silly when poked. It is
// only for fun: nothing here touches a catch, money or the save, and it is
// a hidden surprise, so the guide and the tutorial don't mention it.
//
// The first one is the turtles on the log at Cypress Creek:
//   - tap them once and they wiggle;
//   - tap again within 10 seconds and they wiggle harder;
//   - a third tap within 10 seconds of the last one and they jump into the
//     water one after another and swim off to the right;
//   - about a minute later three turtles swim in from the left and climb
//     back onto the log.
// Wait more than 10 seconds between taps and it starts over at one wiggle.
//
// This file only keeps count and says what the turtles are doing at a given
// moment; js/ui/venue-scenery.js draws them and js/ui/water-scene.js listens
// for the tap. The timings live in the "scene_taps" block of game_config.json.
// ---------------------------------------------------------------------------

// What the turtles do if game_config.json has no scene_taps block.
const TURTLE_TAP_DEFAULTS = {
    tap_window_seconds: 10,   // a tap counts toward the next one this long
    taps_to_leave: 3,         // taps in a row that send them into the water
    wiggle_seconds: 1.4,      // how long one wiggle lasts
    leave_seconds: 7,         // jumping in and swimming off the screen
    away_seconds: 60,         // from jumping in to the new ones showing up
    return_seconds: 9         // swimming in and climbing back onto the log
};

/**
 * The scene_taps block from game_config.json, with fallbacks. Times come
 * back in milliseconds.
 */
function getSceneTapConfig(store) {
    const block = (((store && store.gameConfig) || {}).scene_taps || {}).turtles || {};
    function positiveOr(name) {
        const value = block[name];
        return typeof value === "number" && isFinite(value) && value > 0 ? value : TURTLE_TAP_DEFAULTS[name];
    }
    return {
        turtles: {
            tapWindowMs: positiveOr("tap_window_seconds") * 1000,
            tapsToLeave: Math.max(1, Math.round(positiveOr("taps_to_leave"))),
            wiggleMs: positiveOr("wiggle_seconds") * 1000,
            leaveMs: positiveOr("leave_seconds") * 1000,
            awayMs: Math.max(positiveOr("away_seconds"), positiveOr("leave_seconds")) * 1000,
            returnMs: positiveOr("return_seconds") * 1000
        }
    };
}

/**
 * Turtles sitting on their log, nobody has tapped them yet.
 */
function createTurtleTapState() {
    return { taps: 0, lastTapAt: null, leftAt: null };
}

/**
 * Turtles that are back on the log (or never left). False while they are
 * jumping in, away, or climbing back - taps then do nothing.
 */
function turtlesAreHome(state, now, config) {
    return state.leftAt === null || now - state.leftAt >= config.awayMs + config.returnMs;
}

/**
 * One tap on the turtles at time now (milliseconds). Returns the new state
 * and what the tap did: "wiggle", "leave", or "nothing" (they are away).
 */
function tapTurtles(state, now, config) {
    if (!turtlesAreHome(state, now, config)) {
        return { state: state, result: "nothing" };
    }
    const inWindow = state.lastTapAt !== null && state.leftAt === null
        && now - state.lastTapAt <= config.tapWindowMs;
    const taps = inWindow ? state.taps + 1 : 1;
    if (taps >= config.tapsToLeave) {
        return { state: { taps: 0, lastTapAt: null, leftAt: now }, result: "leave" };
    }
    return { state: { taps: taps, lastTapAt: now, leftAt: null }, result: "wiggle" };
}

/**
 * What the turtles are doing at time now:
 *   { phase: "rest" }
 *   { phase: "wiggle", strength: 1 or 2..., share: 0 to 1 through it }
 *   { phase: "leave", share }   jumping in and swimming off to the right
 *   { phase: "away" }           nobody on the log
 *   { phase: "return", share }  swimming in from the left and climbing up
 */
function turtlePoseAt(state, now, config) {
    if (state.leftAt !== null) {
        const since = now - state.leftAt;
        if (since < config.leaveMs) {
            return { phase: "leave", share: Math.max(0, since / config.leaveMs) };
        }
        if (since < config.awayMs) {
            return { phase: "away" };
        }
        if (since < config.awayMs + config.returnMs) {
            return { phase: "return", share: (since - config.awayMs) / config.returnMs };
        }
        return { phase: "rest" };
    }
    if (state.lastTapAt !== null && now - state.lastTapAt < config.wiggleMs) {
        return { phase: "wiggle", strength: state.taps, share: Math.max(0, (now - state.lastTapAt) / config.wiggleMs) };
    }
    return { phase: "rest" };
}
