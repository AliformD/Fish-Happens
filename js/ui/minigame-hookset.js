// ---------------------------------------------------------------------------
// minigame-hookset.js
// Stage 4: Fish Happens. The bite hits - the signature sound, a flash and a
// shake - and the hook-set bar starts to fill. Stop it inside the target;
// the bright strip in the middle is a perfect set. (Roadmap 4, phase 56.)
//
// The bar itself was rolled when the cast landed (buildHooksetBar,
// js/game/fight.js): how fast it fills, and where its target sits. What a
// hit or a miss MEANS - is it caught, does it get away, does the fight go
// on - is decided in js/game/encounter.js.
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

// The candidate signature sounds, while the designer picks one. See the
// Sound panel on the More screen, and data/sounds.json.
const BITE_SOUND_CHOICES = ["fish_happens_a", "fish_happens_b", "fish_happens_c"];

/**
 * Which bite sound to play: the one chosen on the More screen, or the first.
 */
function chosenBiteSound(gameState) {
    const saved = gameState.settings ? gameState.settings.biteSound : null;
    return BITE_SOUND_CHOICES.includes(saved) ? saved : BITE_SOUND_CHOICES[0];
}

const MINIGAME_HOOKSET_STAGE = {

    begin: function (run) {
        run.setStage("hookset", "Fish Happens", "FISH HAPPENS!",
            "Stop the bar inside the target. The bright strip is a perfect set.");

        // The bite itself: the sound, a flash and a shake, all at once.
        playSound(run.app, chosenBiteSound(run.gameState));
        run.panel.classList.remove("fish-happens-alert");
        void run.panel.offsetWidth;
        run.panel.classList.add("fish-happens-alert");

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

        beginFightOrFinish(run, quality, 0);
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

        beginFightOrFinish(run, "normal", 0, "Still on - barely! ");
    }
};
