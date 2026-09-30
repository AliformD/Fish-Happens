// ---------------------------------------------------------------------------
// minigame-heads-up.js
// Stage 8: Heads up! (Roadmap 4, phase 60.)
//
// A surprise that can interrupt the start of Rod pull, Wear it out or Reel it
// in. Tap at the right speed: a dial shows how fast, with the hidden target
// marked green and no numbers. While the needle sits in the green a bar
// fills; fill it before the time runs out. Then the stage it interrupted
// carries on as normal - unless the fish got away.
//
// The rules live in js/game/heads-up.js. This file only draws it.
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

// How long the result stays on screen before the encounter carries on.
const HEADS_UP_RESULT_MS = 1100;

// The dial is a half circle; the green target ends this far round it, so
// there is always room to tap too fast as well as too slow.
const HEADS_UP_TARGET_TOP_ON_DIAL = 0.7;

/**
 * Enters the next stage of the encounter - Rod pull, Wear it out or Reel it
 * in - but first gives a Heads up! its chance to interrupt. Use this in
 * place of run.enterStage for those three stages only; nothing after them
 * calls it, which is what keeps a Heads up! from ever appearing once the
 * fish is caught.
 */
function enterStageWithHeadsUp(run, stageObject) {
    const stageArguments = Array.prototype.slice.call(arguments, 2);
    if (shouldTriggerHeadsUp(run.store, run.gameState)) {
        run.enterStage(MINIGAME_HEADS_UP_STAGE, stageObject, stageArguments);
        return;
    }
    run.enterStage.apply(null, [stageObject].concat(stageArguments));
}

/**
 * A point on the dial's arc: fraction 0 is the far left, 1 the far right.
 */
function headsUpDialPoint(fraction, radius) {
    const angle = Math.PI - Math.max(0, Math.min(1, fraction)) * Math.PI;
    return { x: 100 + radius * Math.cos(angle), y: 100 - radius * Math.sin(angle) };
}

function headsUpArcPath(fromFraction, toFraction, radius) {
    const start = headsUpDialPoint(fromFraction, radius);
    const end = headsUpDialPoint(toFraction, radius);
    return "M " + start.x.toFixed(2) + " " + start.y.toFixed(2)
        + " A " + radius + " " + radius + " 0 0 1 " + end.x.toFixed(2) + " " + end.y.toFixed(2);
}

function makeSvgElement(tagName, attributes) {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tagName);
    for (const name of Object.keys(attributes)) {
        element.setAttribute(name, attributes[name]);
    }
    return element;
}

const MINIGAME_HEADS_UP_STAGE = {

    begin: function (run, nextStage, nextArguments) {
        run.setStage("headsup", "Heads up!", "HEADS UP!",
            "Tap to hold the needle in the green until the bar fills!");

        playSound(run.app, "heads_up", { endsWithStage: true });
        run.panel.classList.remove("fish-happens-alert");
        void run.panel.offsetWidth;
        run.panel.classList.add("fish-happens-alert");

        const session = createHeadsUpSession(run.store, run.castSession);
        run.headsUpSession = session;
        run.state.nextStage = nextStage;
        run.state.nextArguments = nextArguments || [];
        run.state.done = false;
        run.state.shownRate = 0;
        run.state.dialMax = session.targetTo / HEADS_UP_TARGET_TOP_ON_DIAL;

        // The dial: a grey arc, the green target on it, and the needle.
        const svg = makeSvgElement("svg", { viewBox: "0 0 200 112", class: "heads-up-dial", role: "img",
            "aria-label": "How fast you are tapping" });
        svg.appendChild(makeSvgElement("path", { d: headsUpArcPath(0, 1, 80), class: "dial-track" }));
        svg.appendChild(makeSvgElement("path", {
            d: headsUpArcPath(session.targetFrom / run.state.dialMax, session.targetTo / run.state.dialMax, 80),
            class: "dial-target"
        }));
        run.state.needle = makeSvgElement("line", { x1: 100, y1: 100, x2: 30, y2: 100, class: "dial-needle" });
        svg.appendChild(run.state.needle);
        svg.appendChild(makeSvgElement("circle", { cx: 100, cy: 100, r: 7, class: "dial-hub" }));
        run.state.dial = svg;
        run.graphics.appendChild(svg);

        run.graphics.appendChild(makeElement("div", "meter-label", "Hold it in the green"));
        run.state.fill = run.addBar("heads-up-bar");
        run.graphics.appendChild(makeElement("div", "meter-label", "Time"));
        run.state.timeFill = run.addBar("heads-up-time");

        run.addBigButton("TAP!", function () { run.pressPrimary(); });

        MINIGAME_HEADS_UP_STAGE.draw(run, 0);
    },

    frame: function (run, now, deltaSeconds, stageIsLive) {
        if (run.finished || run.currentStage !== "headsup" || run.state.done) {
            return;
        }
        if (!stageIsLive) {
            MINIGAME_HEADS_UP_STAGE.draw(run, 0);
            return;
        }
        const session = run.headsUpSession;
        const stageNow = advanceHeadsUp(session, deltaSeconds);
        MINIGAME_HEADS_UP_STAGE.draw(run, deltaSeconds);

        if (stageNow === "won") {
            MINIGAME_HEADS_UP_STAGE.won(run);
        } else if (stageNow === "lost") {
            MINIGAME_HEADS_UP_STAGE.lost(run);
        }
    },

    press: function (run) {
        if (run.currentStage !== "headsup" || !run.isStageLive() || run.finished || run.state.done) {
            return;
        }
        headsUpTap(run.headsUpSession);
        playSound(run.app, "rod_pull_tick", { endsWithStage: true });
    },

    draw: function (run, deltaSeconds) {
        const session = run.headsUpSession;
        const state = run.state;

        // The needle eases towards the real rate rather than snapping, so it
        // reads as a needle and not a flicker.
        const rate = computeHeadsUpRate(session);
        state.shownRate += (rate - state.shownRate) * Math.min(1, deltaSeconds * 10);
        const degrees = Math.max(0, Math.min(1, state.shownRate / state.dialMax)) * 180;
        state.needle.setAttribute("transform", "rotate(" + degrees.toFixed(1) + " 100 100)");
        state.dial.classList.toggle("in-target", isHeadsUpRateInTarget(session, rate));

        // The live rate, for the browser checks in tools - never shown.
        state.dial.dataset.rate = rate.toFixed(1);

        state.fill.style.width = (session.filledSeconds / session.fillNeededSeconds * 100) + "%";
        state.timeFill.style.width = (Math.max(0, 1 - session.elapsedSeconds / session.durationSeconds) * 100) + "%";
    },

    won: function (run) {
        run.state.done = true;
        const bonus = awardHeadsUpWin(run.store, run.castSession);
        const percent = Math.round((bonus - 1) * 100);
        playSound(run.app, "hookset_snap");
        run.headline.textContent = "Nailed it!";
        run.subtitle.textContent = "It'll sell for " + percent + "% more.";
        recordEvent(run.store, run.gameState, "Heads up! Nailed it - the catch will sell for " + percent + "% more.", "good");
        MINIGAME_HEADS_UP_STAGE.carryOn(run);
    },

    lost: function (run) {
        run.state.done = true;
        playSound(run.app, "hookset_miss");
        const escape = rollHeadsUpLoseEscape(run.store);
        if (escape.escaped) {
            run.headline.textContent = "Too slow...";
            run.subtitle.textContent = "";
            window.setTimeout(function () {
                if (run.finished) {
                    return;
                }
                playSound(run.app, "catch_lost");
                run.finish(finishCastEscaped(run.store, run.gameState, run.castSession,
                    "It slipped away.",
                    "You fumbled the Heads up!, and it used the moment to throw the hook."));
            }, HEADS_UP_RESULT_MS);
            return;
        }
        run.headline.textContent = "Missed it...";
        run.subtitle.textContent = "But it's still on!";
        MINIGAME_HEADS_UP_STAGE.carryOn(run);
    },

    /**
     * After the result has had a moment on screen, the stage the Heads up!
     * interrupted starts as if nothing happened.
     */
    carryOn: function (run) {
        const nextStage = run.state.nextStage;
        const nextArguments = run.state.nextArguments;
        window.setTimeout(function () {
            if (run.finished || run.currentStage !== "headsup") {
                return;
            }
            run.enterStage.apply(null, [nextStage].concat(nextArguments));
        }, HEADS_UP_RESULT_MS);
    }
};
