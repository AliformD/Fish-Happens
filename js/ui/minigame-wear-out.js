// ---------------------------------------------------------------------------
// minigame-wear-out.js
// Stage 6: Wear it out. (Design spec 6.5; roadmap 4, phase 58.) Once the
// fish is spent, Reel it in takes over (js/ui/minigame-reel-in.js).
//
// One button: hold it to pull, let go to ease off, and keep the tension
// marker inside the green band until the fish has nothing left. The drag the
// player set before casting decides how wide that band is, how fast the fish
// tires and how often it RUNS - surging off with line, getting some of its
// strength back. Easing off while it runs is the skill.
//
// The rules all live in js/game/fight.js (createFightSession, advanceFight,
// computeDragEffects).
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

// Reel clicks repeat while held, so they are throttled rather than tied to a
// single input edge.
const REEL_CLICK_INTERVAL_MS = 180;

/**
 * What comes after the Rod pull: a fish is worn out and then reeled in; junk
 * and special items, and a fish that only plays two minigames
 * (computeFightSteps, js/game/fight.js), skip straight to Reel it in; with
 * Simplified Fights on, the catch simply comes in. note, when given, leads the next stage's
 * instructions - "Still on - barely!" after a missed hook set the fish
 * survived.
 */
function beginFightOrFinish(run, hooksetQuality, staminaRelief, note) {
    const store = run.store;
    const gameState = run.gameState;
    const castSession = run.castSession;
    const plan = castSession.plan;

    // Nothing to fight. Junk, a small common on a strong rod, or the
    // Simplified Fights setting.
    if (plan.style === "none") {
        if (castSession.gearFailure) {
            playSound(run.app, "catch_lost");
            run.finish(finishCastLost(store, gameState, castSession, castSession.gearFailure));
            return;
        }
        const bonus = hooksetQuality === "perfect"
            ? ((store.gameConfig.fight || {}).perfect_hookset_value_bonus || 1)
            : 1;
        run.finish(finishCastLanded(store, gameState, castSession, bonus));
        return;
    }

    const skipsWearOut = plan.style === "reel"
        || (castSession.catchResult.catchable.type === "fish" && computeFightSteps(store, castSession) === 2);
    if (skipsWearOut) {
        if (castSession.gearFailure) {
            playSound(run.app, "catch_lost");
            run.finish(finishCastLost(store, gameState, castSession, castSession.gearFailure));
            return;
        }
        enterStageWithHeadsUp(run, MINIGAME_REEL_IN_STAGE, hooksetQuality, note);
        return;
    }

    run.fightSession = createFightSession(
        store, castSession.catchResult, castSession.gear, plan,
        hooksetQuality, staminaRelief, castSession.gearFailure, castSession.dragLb);

    enterStageWithHeadsUp(run, MINIGAME_FIGHT_STAGE, note);
}

/**
 * The tension meter, with the safe band drawn on it. The band is where the
 * whole fight lives: below it the hook works loose, above it the line
 * parts. (Design spec 6.5.)
 */
function buildTensionMeter(run) {
    const fightSession = run.fightSession;
    run.graphics.appendChild(makeElement("div", "meter-label", "Line tension"));

    const track = makeElement("div", "bar-track tension-bar");

    // The band moves during the fight (computeBandMotion, js/game/fight.js),
    // so drawFightMeters places it again every frame.
    const safeBand = makeElement("div", "safe-band");
    safeBand.style.left = (fightSession.bandFloor * 100) + "%";
    safeBand.style.width = ((fightSession.bandTop - fightSession.bandFloor) * 100) + "%";
    track.appendChild(safeBand);
    run.state.safeBand = safeBand;

    run.state.tensionMarker = makeElement("div", "tension-marker");
    track.appendChild(run.state.tensionMarker);

    run.graphics.appendChild(track);

    run.graphics.appendChild(makeElement("div", "meter-label", "Losing it"));
    run.state.dangerFill = run.addBar("danger-bar");
}

/**
 * Moves the fight on one frame and reacts to how it went.
 */
function advanceFightFrame(run, now, deltaSeconds, stageIsLive) {
    const store = run.store;
    const gameState = run.gameState;
    const castSession = run.castSession;
    const fightSession = run.fightSession;

    // While settling, just show the fight as it started - holding a button
    // early should not spend stamina before the stage is live.
    if (!stageIsLive) {
        drawFightMeters(run);
        return;
    }

    if (run.playerInput.pulling && (now - (run.state.lastReelClickAt || 0)) > REEL_CLICK_INTERVAL_MS) {
        playSound(run.app, "reel_click", { endsWithStage: true });
        run.state.lastReelClickAt = now;
    }

    const wasRunning = fightSession.running > 0;
    const stageNow = advanceFight(fightSession, deltaSeconds, run.playerInput);

    // The fish just started a run: the drag screams, the panel says so.
    const isRunning = fightSession.running > 0;
    if (isRunning && !wasRunning) {
        playSound(run.app, "fish_run", { endsWithStage: true });
    }
    run.panel.classList.toggle("fish-running", isRunning);
    if (run.state.runNote) {
        run.state.runNote.textContent = isRunning ? "It's running! Ease off and let it take line." : "";
    }

    // The strain sound only fires on the moment the marker actually leaves
    // the safe band, not on every frame it stays out.
    const insideSafeBand = fightSession.tension >= fightSession.bandFloor
        && fightSession.tension <= fightSession.bandTop;
    if (!insideSafeBand && run.state.wasInsideSafeBand !== false) {
        playSound(run.app, "fight_strain", { endsWithStage: true });
    }
    run.state.wasInsideSafeBand = insideSafeBand;

    drawFightMeters(run);

    if (stageNow === "lost") {
        playSound(run.app, "catch_lost");
        const failure = describeFightLoss(fightSession, castSession.catchResult.catchable);
        run.finish(finishCastLost(store, gameState, castSession, failure));
        return;
    }

    // Spent: on to Reel it in.
    if (stageNow === "spent" && run.currentStage === "fight") {
        playSound(run.app, "fish_exhausted");
        run.panel.classList.remove("fish-running");
        enterStageWithHeadsUp(run, MINIGAME_REEL_IN_STAGE, fightSession.hooksetQuality, "It's spent! ");
    }
}

function drawFightMeters(run) {
    const fightSession = run.fightSession;
    const state = run.state;

    state.tensionMarker.style.left = (fightSession.tension * 100) + "%";
    if (state.safeBand) {
        state.safeBand.style.left = (fightSession.bandFloor * 100) + "%";
        state.safeBand.style.width = ((fightSession.bandTop - fightSession.bandFloor) * 100) + "%";
    }

    const insideBand = fightSession.tension >= fightSession.bandFloor
        && fightSession.tension <= fightSession.bandTop;
    state.tensionMarker.classList.toggle("marker-danger", !insideBand);

    state.dangerFill.style.width = (fightSession.danger * 100) + "%";

    if (state.staminaFill) {
        const staminaFraction = fightSession.maximumStamina > 0
            ? (fightSession.stamina / fightSession.maximumStamina)
            : 0;
        state.staminaFill.style.width = (staminaFraction * 100) + "%";
    }
}

const MINIGAME_FIGHT_STAGE = {

    // The action button is held through this stage, not tapped - see the
    // shell's key handling in view-minigame.js.
    holdsPrimary: true,

    begin: function (run, note) {
        run.setStage("fight", "Wear it out", "Wear it out",
            (note || "") + "Hold to pull, let go to ease off. Keep the marker in the green band"
            + " until the fish is spent.");

        // A fresh fight always starts dead-centre of the safe band (see
        // createFightSession), so "was inside the band" starts true.
        run.state.wasInsideSafeBand = true;

        const fightSession = run.fightSession;
        run.graphics.appendChild(makeElement("div", "fight-drag-readout",
            "Drag " + fightSession.dragLb.toFixed(1) + " lb"));

        buildTensionMeter(run);

        run.graphics.appendChild(makeElement("div", "meter-label", "Fish energy"));
        run.state.staminaFill = run.addBar("stamina-bar");

        run.state.runNote = makeElement("div", "run-note", "");
        run.graphics.appendChild(run.state.runNote);

        run.addHoldButton("HOLD TO PULL", "pull-single");
    },

    frame: advanceFightFrame
};
