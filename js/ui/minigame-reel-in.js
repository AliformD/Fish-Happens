// ---------------------------------------------------------------------------
// minigame-reel-in.js
// Stage 7: Reel it in. (Roadmap 4, phase 59.)
//
// Tap to push the marker along; the fish pulls it back. Keep it inside the
// green range - the brighter the spot, the faster the fish comes in. When the
// fish JUMPS or DIVES, a warning flashes first: stop tapping until it settles.
//
// The rules - the marker, the fill, jumps and dives, the hook-out chance -
// live in js/game/reel-in.js. This file only draws it and plays the sounds.
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

const REEL_IN_WARNING_TEXT = {
    jump: "It's going to JUMP - stop tapping!",
    dive: "It's going to DIVE - stop tapping!"
};

const REEL_IN_ACTIVE_TEXT = {
    jump: "JUMP! Hands off until it settles.",
    dive: "DIVE! Hands off until it settles."
};

const REEL_IN_ESCAPE_TEXT = {
    jump: { headline: "It threw the hook on the jump!",
            explanation: "You kept reeling while it was in the air, and it shook itself free." },
    dive: { headline: "It dove, and the hook pulled free.",
            explanation: "You kept reeling against the dive, and the hook tore out." }
};

const MINIGAME_REEL_IN_STAGE = {

    begin: function (run, hooksetQuality, note) {
        const store = run.store;
        const castSession = run.castSession;

        run.setStage("reelin", "Reel it in", "Reel it in",
            (note || "") + "Tap to keep the marker in the green - the centre is fastest."
            + (castSession.catchResult.catchable.type === "fish"
                ? " Stop tapping when it jumps or dives!" : ""));

        const session = createReelInSession(store, castSession.catchResult, castSession.gear, hooksetQuality,
            castSession.dragLb);
        run.reelInSession = session;
        run.state.quality = hooksetQuality || "normal";
        run.state.lastPhase = null;

        const range = makeElement("div", "reel-range");
        range.style.left = (session.bandFrom * 100) + "%";
        range.style.width = ((session.bandTo - session.bandFrom) * 100) + "%";

        const centreShare = session.config.centreShare;
        const centreWidth = (session.bandTo - session.bandFrom) * centreShare;
        const centre = makeElement("div", "reel-centre");
        centre.style.left = ((session.bandCenter - centreWidth / 2) * 100) + "%";
        centre.style.width = (centreWidth * 100) + "%";

        // The range can move on the rarest fish, so draw() places it again
        // every frame.
        run.state.range = range;
        run.state.centre = centre;

        run.state.marker = makeElement("div", "tension-marker reel-marker");

        run.graphics.appendChild(makeElement("div", "meter-label", "Line"));
        run.addBar("reel-bar", [range, centre, run.state.marker]);

        run.graphics.appendChild(makeElement("div", "meter-label", "Distance"));
        run.state.progressFill = run.addBar("land-bar");

        run.state.eventNote = makeElement("div", "run-note reel-event-note", "");
        run.graphics.appendChild(run.state.eventNote);

        run.addBigButton("REEL", function () { run.pressPrimary(); });

        MINIGAME_REEL_IN_STAGE.draw(run);
    },

    frame: function (run, now, deltaSeconds, stageIsLive) {
        if (run.finished || run.currentStage !== "reelin") {
            return;
        }
        if (!stageIsLive) {
            MINIGAME_REEL_IN_STAGE.draw(run);
            return;
        }

        const session = run.reelInSession;
        const stageNow = advanceReelIn(session, deltaSeconds);
        MINIGAME_REEL_IN_STAGE.showEvent(run);
        MINIGAME_REEL_IN_STAGE.draw(run);

        if (stageNow === "won") {
            const bonus = run.state.quality === "perfect"
                ? ((run.store.gameConfig.fight || {}).perfect_hookset_value_bonus || 1)
                : 1;
            run.finish(finishCastLanded(run.store, run.gameState, run.castSession, bonus));
        }
    },

    press: function (run) {
        if (run.currentStage !== "reelin" || !run.isStageLive() || run.finished) {
            return;
        }
        const session = run.reelInSession;
        const result = reelInTap(session);

        if (result === "pushed") {
            playSound(run.app, "reel_tap", { endsWithStage: true });
        } else if (result === "risked") {
            playSound(run.app, "fight_strain", { endsWithStage: true });
            run.panel.classList.remove("reel-risky");
            void run.panel.offsetWidth;
            run.panel.classList.add("reel-risky");
        } else if (result === "hook_out") {
            playSound(run.app, "catch_lost");
            const message = REEL_IN_ESCAPE_TEXT[session.failureReason] || REEL_IN_ESCAPE_TEXT.jump;
            run.finish(finishCastEscaped(run.store, run.gameState, run.castSession,
                message.headline, message.explanation));
            return;
        }
        MINIGAME_REEL_IN_STAGE.draw(run);
    },

    /**
     * Reacts to a jump or dive starting, warning, or settling: the note under
     * the bars, a class on the panel for the flash, and the sound as it hits.
     */
    showEvent: function (run) {
        const session = run.reelInSession;
        const event = session.event;
        const phaseKey = event ? event.type + ":" + event.phase : null;
        if (phaseKey === run.state.lastPhase) {
            return;
        }
        run.state.lastPhase = phaseKey;

        const panel = run.panel;
        panel.classList.remove("reel-warning", "reel-jumping", "reel-diving", "reel-risky");
        panel.dataset.reelEvent = phaseKey || "";

        if (!event) {
            run.state.eventNote.textContent = "";
            return;
        }
        if (event.phase === "warning") {
            run.state.eventNote.textContent = REEL_IN_WARNING_TEXT[event.type];
            void panel.offsetWidth;
            panel.classList.add("reel-warning");
            return;
        }
        run.state.eventNote.textContent = REEL_IN_ACTIVE_TEXT[event.type];
        panel.classList.add(event.type === "jump" ? "reel-jumping" : "reel-diving");
        playSound(run.app, event.type === "jump" ? "fish_jump" : "fish_dive", { endsWithStage: true });
    },

    draw: function (run) {
        const session = run.reelInSession;
        const marker = run.state.marker;

        const bandWidth = session.bandTo - session.bandFrom;
        const centreWidth = bandWidth * session.config.centreShare;
        run.state.range.style.left = (session.bandFrom * 100) + "%";
        run.state.range.style.width = (bandWidth * 100) + "%";
        run.state.centre.style.left = ((session.bandCenter - centreWidth / 2) * 100) + "%";
        run.state.centre.style.width = (centreWidth * 100) + "%";
        marker.style.left = (session.marker * 100) + "%";
        marker.classList.toggle("marker-danger", computeReelInFillRate(session, session.marker) === 0);

        // Where the marker sits, for the browser checks in tools - never read
        // by the game itself.
        marker.dataset.position = session.marker.toFixed(3);

        run.state.progressFill.style.width = (session.progress * 100) + "%";
    }
};
