// ---------------------------------------------------------------------------
// minigame-hookset.js
// Stage 4: Fish Happens, in two beats.
//
// The bite (MINIGAME_BITE_STAGE). The fish takes the bait - the signature
// sound, a flash and a shake - and a gold "!" pops up over the bobber, its
// ring running down. Strike before it runs out for a quick hook: the fish
// sells for a little more, and the "!" stays up through the bar as a
// well done. Too slow, and the "!" goes - and the fish may let go right
// there. What counts as quick, and what it is worth, is decided in
// js/game/encounter.js (judgeBiteReaction).
//
// The bar (MINIGAME_HOOKSET_STAGE). The hook-set bar starts to fill. Stop it
// inside the target; the bright strip in the middle is a perfect set.
// (Roadmap 4, phase 56.)
//
// The bar itself was rolled when the cast landed (buildHooksetBar,
// js/game/fight.js): how fast it fills, and where its target sits. What a
// hit or a miss MEANS - is it caught, does it get away, does the fight go
// on - is decided in js/game/encounter.js.
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

const MINIGAME_BITE_STAGE = {

    /**
     * jumpedTheGun is true when the player was already pressing as the water
     * stirred (minigame-wait.js), which rules out a quick hook this time.
     */
    begin: function (run, jumpedTheGun) {
        run.setStage("bite", "Fish Happens", "STRIKE!",
            "It bit! Strike now for a quick hook.");

        // The bite is the very moment to react, so this stage has no
        // settling beat: its clock starts now, when the "!" appears.
        run.stageStartedAt = performance.now();
        run.state.jumpedTheGun = jumpedTheGun === true;
        run.state.windowMs = getHooksetConfig(run.store).reactionWindowMs;
        run.state.taken = false;

        // The bite itself: the sound, a flash and a shake, all at once.
        playSound(run.app, "fish_happens");
        run.panel.classList.remove("fish-happens-alert");
        void run.panel.offsetWidth;
        run.panel.classList.add("fish-happens-alert");

        run.addBigButton("STRIKE", function () { run.pressPrimary(); });
    },

    frame: function (run, now) {
        if (run.state.taken) {
            return;
        }
        // The ring ran out with no strike.
        if (now - run.stageStartedAt > run.state.windowMs) {
            run.state.taken = true;
            MINIGAME_BITE_STAGE.tooSlow(run);
        }
    },

    press: function (run, pressedAt) {
        if (run.currentStage !== "bite" || run.state.taken) {
            return;
        }
        run.state.taken = true;

        const reactionMs = pressedAt - run.stageStartedAt;
        if (judgeBiteReaction(run.store, reactionMs, run.state.jumpedTheGun) === "quick") {
            applyQuickHook(run.store, run.castSession);
            playSound(run.app, "rod_pull_hit");
            run.enterStage(MINIGAME_HOOKSET_STAGE, "Quick hook! ");
            return;
        }

        // In time, but the button was already going as the water stirred:
        // no bonus, and no harm either.
        if (run.state.jumpedTheGun && reactionMs <= run.state.windowMs) {
            run.enterStage(MINIGAME_HOOKSET_STAGE, "Too early for a quick hook. ");
            return;
        }

        MINIGAME_BITE_STAGE.tooSlow(run);
    },

    /**
     * Too slow (or too eager). The fish may let go right here; if it stays
     * on, the bar goes on as normal, with no quick-hook bonus.
     */
    tooSlow: function (run) {
        if (rollSlowReactionEscape(run.store, run.castSession.catchResult)) {
            playSound(run.app, "hookset_miss");
            run.finish(finishCastEscaped(run.store, run.gameState, run.castSession,
                "It let go.",
                "You were too slow to strike, and it dropped the bait."));
            return;
        }
        run.enterStage(MINIGAME_HOOKSET_STAGE, "Slow strike, but it's still on! ");
    }
};

const MINIGAME_HOOKSET_STAGE = {

    /**
     * note is a few words about the strike, shown ahead of the instructions.
     */
    begin: function (run, note) {
        run.setStage("hookset", "Fish Happens", "FISH HAPPENS!",
            (note || "") + "Stop the bar inside the target. The bright strip is a perfect set.");

        const bar = run.castSession.hooksetBar;

        const target = makeElement("div", "hookset-target");
        target.style.left = (bar.targetFrom * 100) + "%";
        target.style.width = ((bar.targetTo - bar.targetFrom) * 100) + "%";

        const perfect = makeElement("div", "hookset-perfect");
        perfect.style.left = (bar.perfectFrom * 100) + "%";
        perfect.style.width = ((bar.perfectTo - bar.perfectFrom) * 100) + "%";

        run.state.fill = run.addBar("hookset-bar", [target, perfect]);
        run.state.taken = false;

        run.addBigButton("SET", function () { run.pressPrimary(); });
    },

    frame: function (run, now, deltaSeconds, stageIsLive) {
        if (!stageIsLive || run.state.taken) {
            return;
        }

        const position = MINIGAME_HOOKSET_STAGE.positionAt(run, now);
        run.state.fill.style.width = Math.min(100, position * 100) + "%";

        // The bar ran out with no press at all.
        if (position >= 1) {
            run.state.taken = true;
            MINIGAME_HOOKSET_STAGE.miss(run);
        }
    },

    press: function (run, pressedAt) {
        if (run.currentStage !== "hookset" || run.state.taken || !run.isStageLive()) {
            return;
        }
        run.state.taken = true;

        // Judged at the moment the press arrived.
        const position = MINIGAME_HOOKSET_STAGE.positionAt(run, pressedAt);
        run.state.fill.style.width = Math.min(100, position * 100) + "%";

        const quality = judgeHooksetBar(run.castSession.hooksetBar, position);
        if (quality === "missed") {
            MINIGAME_HOOKSET_STAGE.miss(run);
            return;
        }

        playSound(run.app, "hookset_snap");
        MINIGAME_HOOKSET_STAGE.hooked(run, quality === "perfect" ? "perfect" : "normal");
    },

    positionAt: function (run, now) {
        return Math.max(0, now - run.stageStartedAt) / run.castSession.hooksetBar.fillMs;
    },

    /**
     * A clean set. Common and uncommon fish, junk and special items are
     * usually caught right here; everything else goes on to be fought.
     */
    hooked: function (run, quality) {
        const store = run.store;
        const castSession = run.castSession;

        if (decideCatchAfterHookset(store, castSession)) {
            const bonus = quality === "perfect"
                ? ((store.gameConfig.fight || {}).perfect_hookset_value_bonus || 1)
                : 1;
            run.finish(finishCastLanded(store, run.gameState, castSession, bonus));
            return;
        }

        MINIGAME_HOOKSET_STAGE.onToTheFight(run, quality, "");
    },

    /**
     * Anything not caught at the hook set goes on to Rod pull - unless
     * Simplified Fights is on, where the hook set is always the last step.
     */
    onToTheFight: function (run, quality, note) {
        if (run.gameState.settings && run.gameState.settings.simplifiedFights) {
            beginFightOrFinish(run, quality, 0, note);
            return;
        }
        enterStageWithHeadsUp(run, MINIGAME_ROD_PULL_STAGE, quality, note);
    },

    /**
     * A missed set. The fish might be gone - rarer and bigger ones are likelier
     * to run - or it might still be on, barely, in which case it always has
     * to be fought.
     */
    miss: function (run) {
        const store = run.store;
        const castSession = run.castSession;

        playSound(run.app, "hookset_miss");

        if (rollHooksetMissEscape(store, castSession.catchResult)) {
            run.finish(finishCastEscaped(store, run.gameState, castSession,
                "It spat the hook.",
                "You missed the hook set, and it was gone before you could try again."));
            return;
        }

        MINIGAME_HOOKSET_STAGE.onToTheFight(run, "normal", "Still on - barely! ");
    }
};
