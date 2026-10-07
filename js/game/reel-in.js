// ---------------------------------------------------------------------------
// reel-in.js
// Stage 7 of the encounter: Reel it in. (Roadmap 4, phase 59.)
//
// The fish is spent. Every tap of the action button pushes a marker along a
// bar, and the fish keeps pulling it back. Hold the marker inside the target
// range and the fish comes in - fastest right at the centre, slower towards
// the edges, not at all outside it. The reel's retrieve_speed sets the pace.
//
// Every so often the fish JUMPS or DIVES, with a short warning first. Stop
// tapping until it settles: every tap during one risks the hook pulling free.
// A jump also costs a little progress (though the fish is not pulling while
// it is in the air); a dive drags the marker back hard.
//
// This file holds the rules only. js/ui/minigame-reel-in.js draws it.
// ---------------------------------------------------------------------------

/**
 * Reads the reel_in tuning block out of game_config, with sane fallbacks so
 * a half-written config never stops a cast.
 */
function getReelInConfig(store) {
    const config = store.gameConfig.reel_in || {};

    function numberOr(fieldName, fallback) {
        return typeof config[fieldName] === "number" ? config[fieldName] : fallback;
    }

    return {
        markerStart: numberOr("marker_start", 0.2),
        tapPush: numberOr("tap_push", 0.08),
        driftPerSecond: numberOr("drift_per_second", 0.22),
        driftCalmMultiplier: numberOr("drift_calm_multiplier", 0.6),
        driftPerAggression: numberOr("drift_per_aggression", 0.6),
        bandCenter: numberOr("band_center", 0.62),
        bandHalfWidth: numberOr("band_half_width", 0.16),
        centreShare: numberOr("centre_share", 0.33),
        durationSecondsEasiest: numberOr("duration_seconds_easiest", 6),
        durationSecondsHardest: numberOr("duration_seconds_hardest", 18),
        durationRarityWeight: numberOr("duration_rarity_weight", 0.6),
        durationSizeWeight: numberOr("duration_size_weight", 0.4),
        durationWobble: numberOr("duration_wobble", 0.1),
        edgeRate: numberOr("edge_rate", 0.4),
        eventGapMinSeconds: numberOr("event_gap_min_seconds", 1.5),
        eventGapMaxSeconds: numberOr("event_gap_max_seconds", 8),
        eventGapAggressionCut: numberOr("event_gap_aggression_cut", 0.5),
        eventWarningMs: numberOr("event_warning_ms", 450),
        eventSecondsMin: numberOr("event_seconds_min", 0.8),
        eventSecondsMax: numberOr("event_seconds_max", 1.6),
        jumpProgressLossMin: numberOr("jump_progress_loss_min", 0.03),
        jumpProgressLossMax: numberOr("jump_progress_loss_max", 0.08),
        diveDriftMultiplier: numberOr("dive_drift_multiplier", 2),
        hookOutFirst: numberOr("hook_out_first", 0.05),
        hookOutPerExtra: numberOr("hook_out_per_extra", 0.03),
        perfectEventGapMultiplier: numberOr("perfect_event_gap_multiplier", 1.33),
        perfectHookOutMultiplier: numberOr("perfect_hook_out_multiplier", 0.6),
        dragDriftAtLoosest: numberOr("drag_drift_at_loosest", 1.5),
        dragDriftAtDefault: numberOr("drag_drift_at_default", 1),
        dragDriftAtTightest: numberOr("drag_drift_at_tightest", 0.6)
    };
}

/**
 * The chance the hook pulls free on one tap during a jump or dive. tapNumber
 * counts the taps in THIS jump or dive, this one included: the first costs
 * hook_out_first (5%), each after adds hook_out_per_extra (3%) - 5%, 8%,
 * 11%... A perfect hook set holds better: the whole chance is multiplied by
 * perfect_hook_out_multiplier.
 */
function computeReelInHookOutChance(store, tapNumber, hooksetQuality) {
    return hookOutChanceFromConfig(getReelInConfig(store), tapNumber, hooksetQuality);
}

function hookOutChanceFromConfig(config, tapNumber, hooksetQuality) {
    const count = Math.max(1, tapNumber);
    let chance = config.hookOutFirst + (count - 1) * config.hookOutPerExtra;
    if (hooksetQuality === "perfect") {
        chance = chance * config.perfectHookOutMultiplier;
    }
    return Math.max(0, Math.min(1, chance));
}

/**
 * How long until the next jump or dive, in seconds - always somewhere between
 * event_gap_min_seconds and event_gap_max_seconds. Aggressive fish roll from
 * the shorter end (the top of the range is pulled down by up to
 * event_gap_aggression_cut of it); a perfect hook set stretches the gap, but
 * never past the top.
 */
function rollReelInEventGap(session) {
    const config = session.config;
    const shortest = Math.min(config.eventGapMinSeconds, config.eventGapMaxSeconds);
    const longest = Math.max(config.eventGapMinSeconds, config.eventGapMaxSeconds);
    const top = longest - (longest - shortest) * session.aggression * config.eventGapAggressionCut;
    let gap = randomBetween(shortest, top);
    if (session.hooksetQuality === "perfect") {
        gap = Math.min(longest, gap * config.perfectEventGapMultiplier);
    }
    return Math.max(0.5, gap);
}

/**
 * How long one jump or dive lasts, in seconds. A calm fish sits near the
 * short end of event_seconds; an aggressive one can use all of it.
 */
function rollReelInEventSeconds(session) {
    const config = session.config;
    const span = config.eventSecondsMax - config.eventSecondsMin;
    const reach = 0.4 + 0.6 * session.aggression;
    return randomBetween(config.eventSecondsMin, config.eventSecondsMin + span * reach);
}

/**
 * How much the drag setting scales the fish's pull on the marker: higher with
 * a loose drag (the marker drops back faster when you stop tapping), lower
 * with a tight one. dragFraction is how far the drag is turned up, 0 to 1 of
 * the reel's maximum. At the reel's default setting it is
 * drag_drift_at_default (1 - no change), sliding to drag_drift_at_loosest at
 * the lowest setting the game allows and drag_drift_at_tightest at the top.
 * (Angel, 2026-10-01.)
 */
function computeReelInDragDrift(store, dragFraction) {
    const config = getReelInConfig(store);
    if (typeof dragFraction !== "number") {
        return config.dragDriftAtDefault;
    }
    const fightConfig = getFightConfig(store);
    const lowest = fightConfig.minDragFraction;
    const middle = fightConfig.defaultDragFraction;
    const fraction = Math.max(lowest, Math.min(1, dragFraction));

    if (fraction <= middle) {
        const share = middle > lowest ? (fraction - lowest) / (middle - lowest) : 1;
        return config.dragDriftAtLoosest + (config.dragDriftAtDefault - config.dragDriftAtLoosest) * share;
    }
    const share = middle < 1 ? (fraction - middle) / (1 - middle) : 0;
    return config.dragDriftAtDefault + (config.dragDriftAtTightest - config.dragDriftAtDefault) * share;
}

/**
 * How long this catch takes to reel in with the marker held dead centre on a
 * normal reel, before the random wobble: reel_in.duration_seconds_easiest
 * for a common fish at its smallest, up to duration_seconds_hardest for a
 * mythic at its species' maximum size, weighted by duration_rarity_weight
 * and duration_size_weight. Junk and special items take the easiest time.
 * (Angel, 2026-10-01.)
 */
function computeReelInBaseSeconds(store, catchResult) {
    const config = getReelInConfig(store);
    const difficulty = Math.max(0, Math.min(1,
        config.durationRarityWeight * computeRarityScore(store, catchResult.catchable)
        + config.durationSizeWeight * computeSizeScore(catchResult)));
    return config.durationSecondsEasiest
        + (config.durationSecondsHardest - config.durationSecondsEasiest) * difficulty;
}

/**
 * Starts the Reel it in stage.
 *
 * catchResult carries the fish's own aggression (js/game/bite.js); junk and
 * special items have none, and never jump or dive. The fill time is
 * computeReelInBaseSeconds, nudged by up to reel_in.duration_wobble either
 * way, divided by the reel's retrieve speed (and the mismatch penalty) - see
 * computeRetrieveSpeed in js/game/fight.js.
 *
 * dragLb is the drag the player set (castSession.dragLb). Left out, the reel
 * counts as sitting at its default setting.
 */
function createReelInSession(store, catchResult, gear, hooksetQuality, dragLb) {
    const config = getReelInConfig(store);
    const isFish = catchResult.catchable.type === "fish";
    const aggression = isFish && typeof catchResult.aggression === "number"
        ? Math.max(0, Math.min(1, catchResult.aggression))
        : 0;

    // How far the drag is turned up, 0 to 1 of what this reel can do.
    const maxDragLb = computeMaxDragLb(store, gear);
    const dragFraction = typeof dragLb === "number" && dragLb > 0 && maxDragLb > 0
        ? dragLb / maxDragLb : null;
    const dragDrift = computeReelInDragDrift(store, dragFraction);

    // This fish's own reel-in time, never quite the same twice.
    const baseSeconds = computeReelInBaseSeconds(store, catchResult);
    const durationWobble = 1 + randomBetween(-config.durationWobble, config.durationWobble);

    const session = {
        stage: "reeling",
        hasEvents: isFish,
        aggression: aggression,
        hooksetQuality: hooksetQuality || "normal",

        marker: config.markerStart,
        bandCenter: config.bandCenter,
        bandFrom: Math.max(0, config.bandCenter - config.bandHalfWidth),
        bandTo: Math.min(1, config.bandCenter + config.bandHalfWidth),

        // Where the range started, and how it moves from there - on the
        // rarest fish it drifts, and on rare fish and up it may close in as
        // the fish comes in (computeBandMotion, js/game/fight.js). The three
        // band numbers above are where it is right now. (Angel, 2026-10-02.)
        homeBandCenter: config.bandCenter,
        homeBandWidth: Math.min(1, config.bandCenter + config.bandHalfWidth)
            - Math.max(0, config.bandCenter - config.bandHalfWidth),
        bandMotion: computeBandMotion(store.gameConfig.reel_in, catchResult.catchable),
        narrowProgress: 0,
        elapsedSeconds: 0,

        // How hard the fish pulls the marker back, per second - harder
        // against a loose drag, softer against a tight one.
        dragDrift: dragDrift,
        driftPerSecond: config.driftPerSecond * (config.driftCalmMultiplier + config.driftPerAggression * aggression)
            * dragDrift,

        // 0 to 1 - the fish is in at 1.
        progress: 0,
        baseSeconds: baseSeconds,
        durationWobble: durationWobble,
        fillSeconds: baseSeconds * durationWobble / computeRetrieveSpeed(store, gear),

        // A jump or dive in progress: { type, phase ("warning" or "active"),
        // timeLeft, durationSeconds, taps }, or null.
        event: null,
        untilNextEvent: 0,
        eventsSoFar: 0,

        failureReason: null,
        config: config
    };
    session.untilNextEvent = rollReelInEventGap(session);
    return session;
}

/**
 * How fast the fish comes in with the marker at this spot, as a share of the
 * full speed: 1 dead centre, reel_in.edge_rate at the edge of the range, and
 * 0 outside it.
 */
function computeReelInFillRate(session, marker) {
    if (marker < session.bandFrom || marker > session.bandTo) {
        return 0;
    }
    const halfWidth = Math.max(0.0001, (session.bandTo - session.bandFrom) / 2);
    const distance = Math.min(1, Math.abs(marker - session.bandCenter) / halfWidth);
    return 1 - (1 - session.config.edgeRate) * distance;
}

/**
 * True while a jump or dive is actually happening - the warning before it
 * does not count, so a tap during the warning is still safe.
 */
function isReelInEventActive(session) {
    return session.event !== null && session.event.phase === "active";
}

/**
 * Moves Reel it in forward by one slice of time.
 * Returns the session's stage after the update: "reeling", "won" or "lost".
 */
function advanceReelIn(session, deltaSeconds) {
    if (session.stage !== "reeling") {
        return session.stage;
    }
    const config = session.config;

    // --- The range moves ----------------------------------------------------
    // Never opening back up when a jump costs some progress.
    session.elapsedSeconds = (session.elapsedSeconds || 0) + deltaSeconds;
    if (session.bandMotion && typeof session.homeBandCenter === "number") {
        session.narrowProgress = Math.max(session.narrowProgress || 0, session.progress);
        const band = placeMovingBand(session.bandMotion, session.homeBandCenter, session.homeBandWidth,
            session.narrowProgress, session.elapsedSeconds, 0.06);
        session.bandFrom = band.from;
        session.bandTo = band.to;
        session.bandCenter = (band.from + band.to) / 2;
    }

    // --- Jumps and dives --------------------------------------------------
    if (session.event !== null) {
        session.event.timeLeft -= deltaSeconds;
        if (session.event.timeLeft <= 0) {
            if (session.event.phase === "warning") {
                session.event.phase = "active";
                session.event.timeLeft = session.event.durationSeconds;

                // Out of the water and shaking its head: some line comes back.
                if (session.event.type === "jump") {
                    session.progress = Math.max(0, session.progress
                        - randomBetween(config.jumpProgressLossMin, config.jumpProgressLossMax));
                }
            } else {
                session.event = null;
                session.untilNextEvent = rollReelInEventGap(session);
            }
        }
    } else if (session.hasEvents) {
        session.untilNextEvent -= deltaSeconds;
        if (session.untilNextEvent <= 0) {
            session.event = {
                type: pickOneFrom(["jump", "dive"]),
                phase: "warning",
                timeLeft: config.eventWarningMs / 1000,
                durationSeconds: rollReelInEventSeconds(session),
                taps: 0
            };
            session.eventsSoFar += 1;
        }
    }

    // --- The fish pulls the marker back ------------------------------------
    // Not while it is in the air on a jump; twice as hard (or whatever
    // dive_drift_multiplier says) while it dives.
    let driftMultiplier = 1;
    if (isReelInEventActive(session)) {
        driftMultiplier = session.event.type === "dive" ? config.diveDriftMultiplier : 0;
    }
    const drift = session.driftPerSecond * driftMultiplier;
    session.marker = Math.max(0, session.marker - drift * deltaSeconds);

    // --- Bringing it in ----------------------------------------------------
    const rate = computeReelInFillRate(session, session.marker);
    if (rate > 0) {
        session.progress += rate * deltaSeconds / session.fillSeconds;
        if (session.progress >= 1) {
            session.progress = 1;
            session.stage = "won";
        }
    }

    return session.stage;
}

/**
 * One tap of the action button.
 *
 * Normally it pushes the marker along by reel_in.tap_push. During a jump or
 * dive it pushes nothing, and instead rolls for the hook pulling free.
 *
 * Returns "pushed", "risked" (a tap during a jump or dive that got away with
 * it), "hook_out" (the fish is gone - failureReason says "jump" or "dive"),
 * or "ignored" once the stage is over.
 */
function reelInTap(session) {
    if (session.stage !== "reeling") {
        return "ignored";
    }

    if (isReelInEventActive(session)) {
        session.event.taps += 1;
        const chance = hookOutChanceFromConfig(session.config, session.event.taps, session.hooksetQuality);
        if (chanceSucceedsFromBag("reel_in_hook_out", chance)) {
            session.stage = "lost";
            session.failureReason = session.event.type;
            return "hook_out";
        }
        return "risked";
    }

    session.marker = Math.min(1, session.marker + session.config.tapPush);
    return "pushed";
}
