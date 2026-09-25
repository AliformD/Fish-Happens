// ---------------------------------------------------------------------------
// minigame-wait.js
// Stage 2: Waiting. A random delay, with a tell just before the bite so the
// moment is readable rather than a pure surprise. (Design spec 6.2.)
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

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
        run.graphics.appendChild(water);

        // Tapping early does nothing bad, it just is not the bite yet.
        run.addBigButton("...", function () { run.pressPrimary(); });
    },

    frame: function (run, now) {
        const elapsed = Math.max(0, now - run.stageStartedAt);
        const tellStartsAt = run.castSession.waitMs - 700;

        if (elapsed > tellStartsAt) {
            // The tell: the water stirs just before the bite.
            run.panel.classList.add("about-to-bite");
        }
        if (elapsed >= run.castSession.waitMs) {
            run.panel.classList.remove("about-to-bite");
            run.enterStage(MINIGAME_HOOKSET_STAGE);
        }
    },

    press: function (run) {
        run.subtitle.textContent = "Too early. Wait for the tug.";
    }
};
