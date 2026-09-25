// ---------------------------------------------------------------------------
// minigame-hookset.js
// Setting the hook: a reaction window with a bright perfect zone in the
// middle, then - after an ordinary set - a few quick taps to drive the hook
// home. (Design spec 6.3.)
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

const MINIGAME_HOOKSET_STAGE = {

    begin: function (run) {
        run.setStage("hookset", "Set the hook", "SET THE HOOK",
            "Tap now. The bright band in the middle is a perfect set.");

        const windows = run.castSession.windows;

        // Mark where the perfect window sits inside the whole window.
        const perfectZone = makeElement("div", "perfect-zone");
        perfectZone.style.left = ((windows.perfectStartMs / windows.windowMs) * 100) + "%";
        perfectZone.style.width = ((windows.perfectMs / windows.windowMs) * 100) + "%";

        run.state.fill = run.addBar("hookset-bar", [perfectZone]);
        run.state.taken = false;

        run.addBigButton("SET", function () { run.pressPrimary(); });
    },

    frame: function (run, now) {
        const windows = run.castSession.windows;
        const elapsed = Math.max(0, now - run.stageStartedAt);
        run.state.fill.style.width = Math.min(100, (elapsed / windows.windowMs) * 100) + "%";

        if (elapsed > windows.windowMs && !run.state.taken) {
            run.state.taken = true;
            MINIGAME_HOOKSET_STAGE.miss(run);
        }
    },

    press: function (run, pressedAt) {
        if (run.currentStage !== "hookset" || run.state.taken || !run.isStageLive()) {
            return;
        }
        run.state.taken = true;

        const quality = judgeHookset(run.castSession.windows, pressedAt - run.stageStartedAt);

        if (quality === "missed") {
            MINIGAME_HOOKSET_STAGE.miss(run);
            return;
        }

        playSound(run.app, "hookset_snap");

        if (quality === "perfect") {
            beginFightOrFinish(run, "perfect", 0);
            return;
        }

        run.enterStage(MINIGAME_SETTING_STAGE);
    },

    miss: function (run) {
        const store = run.store;
        const gameState = run.gameState;
        const castSession = run.castSession;

        playSound(run.app, "hookset_miss");
        recordEvent(store, gameState, "Missed the hookset. Whatever it was, it's gone.", "warn");

        // The one loss route that never reaches finishCastLost, so it needs
        // its own roll for the equipped lure/rig - never a line-snap here,
        // since nothing was ever hooked to snap the line against.
        const lossMessages = rollLureRigLossOnFailure(store, gameState, false);

        run.finish({
            kind: "missed",
            catchResult: castSession.catchResult,
            baitMessage: castSession.baitMessage,
            gearMessages: (castSession.gearMessages || []).concat(lossMessages),
            worldChanges: castSession.worldChanges
        });
    }
};

/**
 * Driving the hook home after an ordinary (not perfect) set: a few quick
 * taps. Too slow is never a failure - it just earns less of the bonus.
 */
const MINIGAME_SETTING_STAGE = {

    begin: function (run) {
        const fightConfig = run.store.gameConfig.fight || {};
        run.state.tapsWanted = typeof fightConfig.set_the_hook_taps === "number" ? fightConfig.set_the_hook_taps : 3;
        run.state.windowMs = typeof fightConfig.set_the_hook_window_ms === "number"
            ? fightConfig.set_the_hook_window_ms : 2500;
        run.state.tapsTaken = 0;

        run.setStage("setting", "Set the hook", "Drive it home",
            "Tap " + run.state.tapsWanted + " times, quickly.");

        const pips = makeElement("div", "tap-pips");
        for (let index = 0; index < run.state.tapsWanted; index++) {
            pips.appendChild(makeElement("div", "tap-pip", ""));
        }
        run.graphics.appendChild(pips);

        run.addBigButton("SET", function () { run.pressPrimary(); });
    },

    frame: function (run, now) {
        const elapsed = Math.max(0, now - run.stageStartedAt);
        if (elapsed >= run.state.windowMs) {
            beginFightOrFinish(run, "normal", run.state.tapsTaken / run.state.tapsWanted);
        }
    },

    press: function (run) {
        if (run.currentStage !== "setting" || !run.isStageLive()) {
            return;
        }

        run.state.tapsTaken += 1;

        const pips = run.graphics.querySelectorAll(".tap-pip");
        for (let index = 0; index < pips.length; index++) {
            if (index < run.state.tapsTaken) {
                pips[index].classList.add("tap-pip-done");
            }
        }

        if (run.state.tapsTaken >= run.state.tapsWanted) {
            beginFightOrFinish(run, "normal", 1);
        }
    }
};
