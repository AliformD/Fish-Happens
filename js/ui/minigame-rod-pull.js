// ---------------------------------------------------------------------------
// minigame-rod-pull.js
// Stage 5: Rod pull. (Roadmap 4, phase 57.)
//
// A row of circles. They flash once, left to right, in the rhythm to copy.
// Then a white ring closes in on each circle in that same rhythm, and the
// player presses the action button the moment each ring lands.
//
// The rules - the rhythm, judging a press, what a miss costs - live in
// js/game/rod-pull.js. This file only times and draws it.
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

// How long after the stage goes live before the rhythm starts flashing, and
// how long a flash lasts. The breath between the flashes and the rings is
// rod_pull.breath_ms in game_config.json.
const ROD_PULL_LEAD_IN_MS = 250;
const ROD_PULL_FLASH_MS = 180;

const MINIGAME_ROD_PULL_STAGE = {

    begin: function (run, hooksetQuality, note) {
        const store = run.store;
        const castSession = run.castSession;

        run.setStage("rodpull", "Rod pull", "Rod pull",
            (note || "") + "Watch the rhythm. Then press as each ring closes on its circle.");

        const pattern = buildRodPullPattern(store, castSession.catchResult.catchable);
        const rodPullConfig = getRodPullConfig(store);
        const approachMs = rodPullConfig.approachMs;
        const lastOffset = pattern.offsets[pattern.offsets.length - 1];

        // Every moment on the stage's own clock: the flashes first, then - after
        // a breath, and time for the first ring to close - the real beats.
        const start = run.stageStartedAt + ROD_PULL_LEAD_IN_MS;
        const firstBeat = start + lastOffset + rodPullConfig.breathMs + approachMs;

        run.state.quality = hooksetQuality || "normal";
        run.state.approachMs = approachMs;
        run.state.flashTimes = pattern.offsets.map(offset => start + offset);
        run.state.flashed = pattern.offsets.map(() => false);
        run.state.beatTimes = pattern.offsets.map(offset => firstBeat + offset);
        run.state.judged = pattern.offsets.map(() => false);
        // Good presses in a row - each one plays the hit a little higher.
        run.state.hitsInARow = 0;

        // A doomed rod or line gives way partway through the rhythm - the fish
        // is felt first, the same lesson the old fight taught.
        run.state.doomAfterBeat = castSession.gearFailure ? Math.floor((pattern.offsets.length - 1) / 2) : null;

        if (typeof castSession.rodPullMisses !== "number") {
            castSession.rodPullMisses = 0;
        }

        const row = makeElement("div", "rod-pull-row");
        run.state.circles = pattern.offsets.map(function (offset, index) {
            const circle = makeElement("div", "rod-pull-circle");

            // A still ring at the exact spot the closing ring is headed -
            // press when the two line up, rather than guessing.
            const target = makeElement("div", "rod-pull-target");
            circle.appendChild(target);

            const ring = makeElement("div", "rod-pull-ring");
            circle.appendChild(ring);

            // When this beat lands, on the page's own clock - read by the
            // browser checks in tools, never by the game itself.
            circle.dataset.beatAt = String(run.state.beatTimes[index]);
            row.appendChild(circle);
            return { circle: circle, ring: ring, target: target };
        });
        run.graphics.appendChild(row);

        run.addBigButton("PULL", function () { run.pressPrimary(); });
    },

    frame: function (run, now, deltaSeconds, stageIsLive) {
        if (!stageIsLive || run.finished) {
            return;
        }
        const state = run.state;

        // The rhythm to copy: each circle flashes once, with a tick.
        for (let index = 0; index < state.flashTimes.length; index++) {
            if (!state.flashed[index] && now >= state.flashTimes[index]) {
                state.flashed[index] = true;
                playSound(run.app, "rod_pull_tick", { endsWithStage: true });
                const circle = state.circles[index].circle;
                circle.classList.add("rod-pull-flash");
                window.setTimeout(function () { circle.classList.remove("rod-pull-flash"); }, ROD_PULL_FLASH_MS);
            }
        }

        // The rings, closing in on every beat not yet played.
        for (let index = 0; index < state.beatTimes.length; index++) {
            const ring = state.circles[index].ring;
            if (state.judged[index]) {
                ring.style.opacity = "0";
                state.circles[index].target.style.opacity = "0";
                continue;
            }
            const untilBeat = state.beatTimes[index] - now;
            if (untilBeat > state.approachMs) {
                ring.style.opacity = "0";
            } else {
                const closing = Math.max(0, untilBeat / state.approachMs);
                ring.style.opacity = "1";
                ring.style.transform = "scale(" + (1 + closing * 2) + ")";
            }
        }

        // A ring that closed with no press is a miss.
        for (const index of findMissedRodPullBeats(run.store, state.beatTimes, state.judged, now)) {
            MINIGAME_ROD_PULL_STAGE.judge(run, index, "miss");

            // The fish got away, the gear broke, or the rhythm is over and the
            // next stage has taken over - either way, stop here.
            if (run.finished || run.currentStage !== "rodpull") {
                return;
            }
        }
    },

    press: function (run, pressedAt) {
        if (run.currentStage !== "rodpull" || !run.isStageLive() || run.finished) {
            return;
        }
        const state = run.state;

        if (pressedAt < state.beatTimes[0] - state.approachMs) {
            run.subtitle.textContent = "Not yet - wait for the rings.";
            return;
        }

        const verdict = judgeRodPullPress(run.store, state.beatTimes, state.judged, pressedAt);
        if (verdict !== null) {
            MINIGAME_ROD_PULL_STAGE.judge(run, verdict.beatIndex, verdict.result);
        }
    },

    /**
     * One beat is decided, hit or miss. A miss may lose the fish; a doomed
     * rod or line may give way; the last beat moves the encounter on.
     */
    judge: function (run, index, result) {
        const store = run.store;
        const castSession = run.castSession;
        const state = run.state;

        state.judged[index] = true;
        state.circles[index].circle.classList.add(result === "hit" ? "rod-pull-hit" : "rod-pull-miss");

        if (result === "hit") {
            state.hitsInARow += 1;
            playSound(run.app, "rod_pull_hit",
                { pitchSteps: computeRodPullHitPitchStep(store, state.hitsInARow) });
        } else {
            state.hitsInARow = 0;
            playSound(run.app, "hookset_miss");
            castSession.rodPullMisses += 1;
            if (chanceSucceedsFromBag("rod_pull_miss_escape",
                computeRodPullMissEscapeChance(store, castSession.rodPullMisses))) {
                run.finish(finishCastEscaped(store, run.gameState, castSession,
                    "It shook loose.",
                    "You lost the rhythm and it slipped the hook mid-pull."));
                return;
            }
        }

        if (state.doomAfterBeat !== null && index >= state.doomAfterBeat) {
            playSound(run.app, "catch_lost");
            run.finish(finishCastLost(store, run.gameState, castSession, castSession.gearFailure));
            return;
        }

        if (state.judged.every(Boolean)) {
            MINIGAME_ROD_PULL_STAGE.done(run);
        }
    },

    /**
     * The whole rhythm is played. Most common fish are simply caught now;
     * everything else goes on to be worn out.
     */
    done: function (run) {
        const store = run.store;
        const castSession = run.castSession;

        if (chanceSucceedsFromBag("catch_after_rod_pull", computeCatchAfterRodPullChance(store, castSession))) {
            const bonus = run.state.quality === "perfect"
                ? ((store.gameConfig.fight || {}).perfect_hookset_value_bonus || 1)
                : 1;
            run.finish(finishCastLanded(store, run.gameState, castSession, bonus));
            return;
        }

        beginFightOrFinish(run, run.state.quality, 0);
    }
};
