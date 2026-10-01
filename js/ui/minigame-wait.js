// ---------------------------------------------------------------------------
// minigame-wait.js
// Stages 2 and 3: Waiting, and Will it bite?
//
// Everything that happens during the wait was already rolled when the cast
// landed (rollEncounterSpawn, js/game/bite.js): which fish swim by, when, and
// whether each one bites. This screen just plays it out in time. A fish that
// refuses leaves a ripple and a hint line; the one that bites gets a tell -
// the water stirs - just before it takes the bait. If nothing bites, the
// cast ends with every hint the player saw. (Roadmap 4, phase 55.) A bite
// hands over to the strike (MINIGAME_BITE_STAGE, minigame-hookset.js).
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

// How long before the bite the water starts to stir.
const BITE_TELL_MS = 700;

const MINIGAME_WAIT_STAGE = {

    begin: function (run) {
        const depthName = run.castSession.castDepth
            ? capitaliseFirstLetter(run.castSession.castDepth)
            : "unknown";

        run.setStage("wait", "Waiting", "Waiting...",
            "Your bait is in " + depthName.toLowerCase() + " water. Watch the rod tip.");
        playSound(run.app, "bait_splash");

        const water = makeElement("div", "water-line");
        water.appendChild(makeElement("div", "water-tell", ""));
        run.state.ripple = makeElement("div", "water-ripple", "");
        water.appendChild(run.state.ripple);
        run.graphics.appendChild(water);

        run.state.hintList = makeElement("div", "wait-hints");
        run.graphics.appendChild(run.state.hintList);

        // Which fish have already been shown, and the hints they left.
        run.state.shownCount = 0;
        run.state.hintsSeen = [];

        // Tapping early does nothing bad, it just is not the bite yet.
        run.addBigButton("...", function () { run.pressPrimary(); });

        // Giving up on a quiet cast. The bait is spent either way. Named so
        // it cannot be mistaken for something to do now - it used to say
        // "Reel in", which read like an instruction. (Angel, 2026-10-01.)
        const reelIn = makeElement("button", "link-button minigame-reel-in", "Give up and bring your line in");
        reelIn.type = "button";
        reelIn.title = "Ends this cast early. The bait is used up either way.";
        reelIn.addEventListener("click", function () {
            run.finish(finishCastNoBite(run.store, run.gameState, run.castSession, run.state.hintsSeen, true));
        });
        run.controls.appendChild(reelIn);
    },

    frame: function (run, now, deltaSeconds, stageIsLive) {
        if (!stageIsLive) {
            return;
        }

        const castSession = run.castSession;
        const elapsed = now - run.stageStartedAt;
        const passers = castSession.passers;

        // Play out each fish as its moment arrives.
        while (run.state.shownCount < passers.length && elapsed >= passers[run.state.shownCount].arriveAtMs) {
            const passer = passers[run.state.shownCount];
            run.state.shownCount += 1;

            if (passer.hint) {
                MINIGAME_WAIT_STAGE.showRefusal(run, passer.hint);

                // Seeing it turn away is enough to move its Journal card on
                // to its second phase - a jumbled name and this hint.
                recordGlimpse(run.store, run.gameState, passer.catchable, passer.hint,
                    castSession.conditions ? castSession.conditions.location : null);
            }
        }

        if (castSession.noBite) {
            if (elapsed >= castSession.waitMs) {
                run.finish(finishCastNoBite(run.store, run.gameState, castSession, run.state.hintsSeen, false));
            }
            return;
        }

        if (elapsed > castSession.waitMs - BITE_TELL_MS) {
            // The tell: the water stirs just before the bite - and a nibble
            // at the bobber, played once, so it can be heard as well as seen.
            run.panel.classList.add("about-to-bite");
            if (!run.state.nibblePlayed) {
                run.state.nibblePlayed = true;
                playSound(run.app, "nibble", { endsWithStage: true });
            }
        }
        if (elapsed >= castSession.waitMs) {
            run.panel.classList.remove("about-to-bite");
            run.enterStage(MINIGAME_BITE_STAGE, run.state.jumpedTheGun === true);
        }
    },

    press: function (run) {
        run.subtitle.textContent = "Too early. Wait for the tug.";

        // Pressing while the water stirs, just before the bite, rules out a
        // quick hook for this bite - otherwise holding or hammering the
        // button would win it every time. Earlier presses are harmless.
        if (run.panel.classList.contains("about-to-bite")) {
            run.state.jumpedTheGun = true;
        }
    },

    /**
     * A fish looked and swam off: a ripple on the water, and its hint.
     */
    showRefusal: function (run, hint) {
        run.state.hintsSeen.push(hint);
        run.state.hintList.appendChild(makeElement("p", "wait-hint", hint));

        // Restart the ripple animation from the beginning.
        const ripple = run.state.ripple;
        ripple.classList.remove("rippling");
        void ripple.offsetWidth;
        ripple.classList.add("rippling");
    }
};
