// ---------------------------------------------------------------------------
// view-minigame.js
// The shell every stage of a cast runs inside. (Design spec section 6, and
// roadmap 4 for the stages it is growing into.)
//
// This file builds the overlay, listens to the player, runs the frame loop
// and switches between stages. It knows nothing about any one stage - each
// stage lives in its own file and plugs in here:
//
//   minigame-cast.js       Power - the cast bar, which decides the depth
//   minigame-wait.js       Waiting - for something to bite
//   minigame-hookset.js    The bite (strike!), then setting the hook
//   minigame-wear-out.js   The fight, and bringing the fish in
//
// A stage is a plain object with up to three functions:
//
//   begin(run, ...)                         draw the stage
//   frame(run, now, deltaSeconds, isLive)   move it on, sixty times a second
//   press(run, pressedAt)                   the main action button was pressed
//
// "run" is the one object every stage shares: the overlay's pieces, the cast
// in progress, small drawing helpers, and enterStage/finish to move on.
//
// Everything in here and in the stage files draws and listens. The rules all
// live in js/game, which is why they can be tested without a browser.
//
// HOW IT DRAWS: the overlay is built once and then its pieces are nudged every
// frame. The rest of the game rebuilds a screen from scratch on every change,
// which is fine at the speed a person taps but far too slow sixty times a
// second.
// ---------------------------------------------------------------------------

// Every stage of the encounter runs on the one action button (roadmap 4,
// phase 58 retired the left/right pull keys the old fight used).
const DEFAULT_KEY_BINDINGS = { primary: "Space" };

/**
 * The key bindings to use right now: whatever is saved, with any binding a
 * save does not have (or has emptied out) falling back to the default.
 */
function getKeyBindings(gameState) {
    const saved = (gameState.settings && gameState.settings.keyBindings) || {};
    return {
        primary: saved.primary || DEFAULT_KEY_BINDINGS.primary
    };
}

const KEY_CODE_LABELS = {
    Space: "Space",
    Enter: "Enter",
    ArrowLeft: "Left Arrow",
    ArrowRight: "Right Arrow",
    ArrowUp: "Up Arrow",
    ArrowDown: "Down Arrow",
    ShiftLeft: "Left Shift",
    ShiftRight: "Right Shift",
    ControlLeft: "Left Ctrl",
    ControlRight: "Right Ctrl"
};

/**
 * A short, readable name for a keyboard event code, for the Controls screen.
 * "KeyF" becomes "F", "Digit1" becomes "1", anything already plain-English
 * (from the table above) is used as-is.
 */
function describeKeyCode(code) {
    if (!code) {
        return "Not set";
    }
    if (KEY_CODE_LABELS[code]) {
        return KEY_CODE_LABELS[code];
    }
    if (code.indexOf("Key") === 0) {
        return code.slice(3);
    }
    if (code.indexOf("Digit") === 0) {
        return code.slice(5);
    }
    return code;
}

/**
 * Which action (if any) already uses this key, other than the one being set.
 * Enter is reserved for the main action no matter what is bound to it, since
 * the minigame always accepts Enter as a fallback.
 *
 * Returns a short label for a message, or null when the key is free to use.
 */
function findKeyBindingConflict(gameState, bindingBeingSet, candidateCode) {
    if (bindingBeingSet !== "primary" && candidateCode === "Enter") {
        return "the main action";
    }

    const bindings = getKeyBindings(gameState);
    const bindingLabels = { primary: "the main action" };

    for (const name of Object.keys(bindings)) {
        if (name !== bindingBeingSet && bindings[name] === candidateCode) {
            return bindingLabels[name] || name;
        }
    }
    return null;
}

// The steps shown in the strip along the top of the panel, in order. Heads
// up! is left out on purpose: it is a surprise that can cut into the fight,
// not a step every catch goes through.
const MINIGAME_STEP_STRIP = [
    { stage: "cast",    label: "Cast" },
    { stage: "wait",    label: "Waiting" },
    { stage: "hookset", label: "Fish Happens" },
    { stage: "rodpull", label: "Rod pull" },
    { stage: "fight",   label: "Wear it out" },
    { stage: "reelin",  label: "Reel it in" }
];

/**
 * What the water scene should show for the stage that is running - read off
 * the stage's name and the effect classes it puts on the panel, so no stage
 * file has to know the scene exists. (js/ui/water-scene.js lists the modes.)
 */
function sceneActionForRun(run) {
    const depth = run.castSession ? run.castSession.castDepth : null;
    const panelClasses = run.panel.classList;

    switch (run.currentStage) {
        case "cast":
            // The rod leans back as the power bar fills.
            return {
                mode: "cast",
                power: run.state.locked || !run.isStageLive() ? 0
                    : MINIGAME_CAST_STAGE.powerAt(run, performance.now())
            };
        case "wait":
            return { mode: panelClasses.contains("about-to-bite") ? "nibble" : "wait", depth: depth };
        case "bite": {
            // The gold "!" pops up the moment the fish bites, its ring
            // running down with the time left to strike.
            const windowMs = run.state.windowMs || 1;
            const reactionLeft = run.paused ? 1
                : 1 - Math.min(1, (performance.now() - run.stageStartedAt) / windowMs);
            return { mode: "bite", depth: depth, reactionLeft: reactionLeft };
        }
        case "hookset": {
            // A quick strike keeps the "!" up, ring full, through the bar as
            // a well done. A slow one lets it go.
            const quickHook = run.castSession && typeof run.castSession.quickHookValueBonus === "number";
            // struckAt sweeps the rod up as you strike: noted the first time
            // the scene asks during this stage, which is the moment the
            // strike landed (the stage's own clock starts after its beat).
            if (typeof run.state.sceneStruckAt !== "number") {
                run.state.sceneStruckAt = performance.now();
            }
            return { mode: "bite", depth: depth, reactionLeft: quickHook ? 1 : null, steady: quickHook,
                struckAt: run.state.sceneStruckAt };
        }
        case "reelin": {
            const session = run.reelInSession;
            const progress = session ? session.progress : 0;
            const event = session && session.event;
            if (event && event.phase === "active") {
                return { mode: event.type === "jump" ? "jump" : "dive", depth: depth, progress: progress };
            }
            return { mode: "reel", depth: depth, progress: progress };
        }
        case "rodpull": {
            // The rod fights back (Angel, 2026-10-11): as each ring closes
            // the fish pulls the rod down harder (strain, 0 to 1), and every
            // press kicks it back up - harder for a perfect one, while a miss
            // lets the fish yank it toward the water.
            const state = run.state || {};
            let strain = 0;
            if (Array.isArray(state.beatTimes) && Array.isArray(state.judged)) {
                const nextIndex = state.judged.indexOf(false);
                if (nextIndex !== -1 && !run.paused) {
                    const untilBeat = state.beatTimes[nextIndex] - performance.now();
                    strain = Math.max(0, Math.min(1, 1 - untilBeat / (state.approachMs || 700)));
                }
            }
            return { mode: "fight", depth: depth, strain: strain, lastPull: state.lastPull || null };
        }
        case "fight":
        case "headsup": {
            // The reel turns while you pull, and the line goes red as the
            // danger bar fills.
            const fightSession = run.fightSession;
            return {
                mode: panelClasses.contains("fish-running") ? "dive" : "fight",
                depth: depth,
                pulling: run.playerInput.pulling === true,
                danger: fightSession && typeof fightSession.danger === "number" ? fightSession.danger : 0
            };
        }
        default:
            return { mode: "idle" };
    }
}

/**
 * Runs a whole cast, start to finish, then hands the outcome back.
 *
 * whenFinished is called with the same kind of outcome object the Phase 1
 * instant cast used to return, so the Fish screen did not have to change how
 * it reports a result.
 */
function startMinigame(app, whenFinished) {

    // A practice catch (the tutorial, developer mode) plays on its own copy
    // of the game, so its rolls come out of that copy's marble bags and the
    // real ones are handed back when it ends. For a real cast this changes
    // nothing - it is the same save's bags.
    const marbleBagsBefore = useMarbleBags(app.gameState.marbleBags, app.store.gameConfig.marble_bags);

    // ---- Build the overlay once ------------------------------------------
    const overlay = makeElement("div", "minigame");
    const panel = makeElement("div", "minigame-panel");

    // The living water fills the whole overlay behind the panel, showing the
    // catch as it happens (facelift concept B). See js/ui/water-scene.js.
    const sceneCanvas = makeElement("canvas", "minigame-scene");
    sceneCanvas.setAttribute("aria-hidden", "true");
    overlay.appendChild(sceneCanvas);
    const scene = createWaterScene(sceneCanvas, {
        still: prefersStillWater(app),
        wildlife: getWildlifeConfig(app.store),
        sceneTaps: getSceneTapConfig(app.store),
        playSound: function (soundId, soundOptions) {
            playSound(app, soundId, soundOptions);
        }
    });
    scene.setLook(sceneLookFromGame(app));

    // A thin strip of steps along the top of the panel, lighting up as the
    // catch moves through them, so you always know where you are.
    const stepStrip = makeElement("div", "minigame-steps");
    const stepPieces = {};
    for (const step of MINIGAME_STEP_STRIP) {
        const piece = makeElement("span", "minigame-step");
        piece.title = step.label;
        stepPieces[step.stage] = piece;
        stepStrip.appendChild(piece);
    }
    panel.appendChild(stepStrip);

    // The tutorial's practice catch can be left at any moment, not only
    // while one of its tips is showing - nobody gets stuck in it.
    if (app.tutorial) {
        const exitButton = makeElement("button", "link-button minigame-tutorial-exit", "Exit tutorial");
        exitButton.type = "button";
        exitButton.addEventListener("click", function () {
            run.finish({ kind: "tutorial_exit" });
        });
        panel.appendChild(exitButton);
    }

    const stageLabel = makeElement("div", "minigame-stage", "");
    const headline = makeElement("h2", "minigame-headline", "");
    const subtitle = makeElement("p", "minigame-subtitle", "");
    const graphics = makeElement("div", "minigame-graphics");
    const controls = makeElement("div", "minigame-controls");

    panel.appendChild(stageLabel);
    panel.appendChild(headline);
    panel.appendChild(subtitle);
    panel.appendChild(graphics);
    panel.appendChild(controls);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    let animationHandle = null;

    // The Fish tab's own water is hidden under this overlay for the whole
    // catch, so it rests until the catch is over. Two pictures painting at
    // once was what made the bars stutter. (See js/ui/view-fishing.js.)
    if (typeof fishTabScene !== "undefined" && fishTabScene) {
        fishTabScene.scene.stop();
    }

    // How much of the water the panel covers, so the scene keeps the rod,
    // bobber and fish above it. Measured only when the panel or the screen
    // changes size - measuring every frame makes the browser lay the whole
    // page out again, sixty times a second.
    function measureCoveredWater() {
        scene.setCoveredAtBottom(overlay.clientHeight - panel.offsetTop + 8);
    }
    const panelWatcher = typeof ResizeObserver === "function"
        ? new ResizeObserver(measureCoveredWater)
        : null;
    if (panelWatcher) {
        panelWatcher.observe(overlay);
        panelWatcher.observe(panel);
    }

    // ---- What every stage shares -----------------------------------------
    const run = {
        app: app,
        store: app.store,
        gameState: app.gameState,

        panel: panel,
        stageLabel: stageLabel,
        headline: headline,
        subtitle: subtitle,
        graphics: graphics,
        controls: controls,

        // The cast in progress (from beginCast) and, once hooked, the fight.
        castSession: null,
        fightSession: null,

        // Which stage is showing, by name and by the object that runs it.
        currentStage: null,
        stage: null,

        // Anything one stage needs to remember between frames. Emptied every
        // time a new stage starts, so nothing leaks from one to the next.
        state: {},

        stageStartedAt: 0,
        finished: false,

        // True while a tutorial tip has the catch on hold (see pauseForTip).
        paused: false,

        // What the player is doing right now. The fight reads this every frame.
        playerInput: { pulling: false },

        setStage: setStage,
        isStageLive: isStageLive,
        addBar: addBar,
        addBigButton: addBigButton,
        addHoldButton: addHoldButton,
        enterStage: enterStage,
        finish: closeAndReport
    };

    // ---- Tidying up -------------------------------------------------------

    function closeAndReport(outcome) {
        if (run.finished) {
            return;
        }
        run.finished = true;

        if (animationHandle !== null) {
            window.cancelAnimationFrame(animationHandle);
        }
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
        window.removeEventListener("blur", releaseHold);
        window.removeEventListener("pointerup", releaseHold);
        document.removeEventListener("visibilitychange", releaseHold);

        // The last stage's own sounds (reel clicks, ticks...) end with it.
        run.playerInput.pulling = false;
        stopStageSounds();

        if (tipCard && tipCard.parentNode) {
            tipCard.parentNode.removeChild(tipCard);
        }

        scene.stop();
        if (panelWatcher) {
            panelWatcher.disconnect();
        }
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }

        useMarbleBags(marbleBagsBefore.bags, marbleBagsBefore.config);
        whenFinished(outcome);

        // The Fish tab's water carries on, if it is still on the page.
        // (Starting a scene that is already going is harmless.)
        if (typeof fishTabScene !== "undefined" && fishTabScene && fishTabScene.canvas.isConnected) {
            fishTabScene.scene.start();
        }
    }

    // ---- Moving between stages -------------------------------------------

    /**
     * Hands the overlay to another stage. Anything after the stage object is
     * passed straight on to its begin().
     */
    function enterStage(stageObject) {
        const extraArguments = Array.prototype.slice.call(arguments, 1);
        run.stage = stageObject;
        run.state = {};

        // A button held through the last stage does not carry into this one,
        // and neither do its sounds.
        run.playerInput.pulling = false;
        stopStageSounds();
        stageObject.begin.apply(null, [run].concat(extraArguments));

        // The tutorial's practice catch stops here to explain the part that
        // is about to start, before any of it moves.
        if (run.app.tutorial && !run.finished) {
            const tip = run.app.tutorial.tipForStage(run.currentStage);
            if (tip) {
                pauseForTip(tip, function () {
                    run.state = {};
                    stopStageSounds();
                    stageObject.begin.apply(null, [run].concat(extraArguments));
                });
            }
        }
    }

    // ---- The tutorial's pauses ---------------------------------------------
    // Only the tutorial's practice catch (js/ui/view-tutorial.js) passes
    // app.tutorial. While a tip is showing, the stage is drawn but frozen:
    // no frames, no presses. When it is closed the stage is begun again from
    // scratch (startAgain), so its clock - and anything it timed, like the
    // Rod pull's beats - starts from the moment the player said OK.

    let tipCard = null;

    function pauseForTip(tip, startAgain) {
        run.paused = true;
        releaseHold();
        const pausedAt = performance.now();
        panel.classList.add("minigame-paused");

        tipCard = makeElement("div", "minigame-tip");
        tipCard.setAttribute("role", "dialog");
        tipCard.appendChild(makeElement("div", "tutorial-count", "Tutorial"));
        tipCard.appendChild(makeElement("h2", "tutorial-title", tip.title));
        for (const paragraph of tip.text) {
            tipCard.appendChild(makeElement("p", "tutorial-text", paragraph));
        }

        const buttons = makeElement("div", "tutorial-buttons");
        buttons.appendChild(makeButton("Exit tutorial", "secondary-button", function () {
            run.finish({ kind: "tutorial_exit" });
        }));
        const okButton = makeButton("OK", "primary-button", resume);
        buttons.appendChild(okButton);
        tipCard.appendChild(buttons);
        overlay.appendChild(tipCard);

        function resume() {
            if (!run.paused) {
                return;
            }
            run.paused = false;
            panel.classList.remove("minigame-paused");
            if (tipCard && tipCard.parentNode) {
                tipCard.parentNode.removeChild(tipCard);
            }
            tipCard = null;
            startAgain();
        }
        run.resumeFromTip = resume;
        run.tipShownAt = pausedAt;
    }

    /**
     * Clears the overlay for a new stage and starts its settling beat.
     */
    function setStage(stageName, labelText, headlineText, subtitleText) {
        run.currentStage = stageName;

        // Stamped into the future rather than now: every elapsed-time check
        // reads negative until that moment passes, which is what gives each
        // stage its settling beat without needing a separate timer. The beat
        // is rolled fresh for every stage - see rollStagePauseMs
        // (js/game/fight.js). (Roadmap 4, phase 54.) Once a fish is on, the
        // cast carries its own range, shorter for a harder fish. Never for
        // the cast or the wait: the bite is already decided by then, and a
        // different pause would give away that something is coming. Never
        // for the Fish Happens bar either: it follows straight on from the
        // strike, so it keeps the short beat (Angel, 2026-10-01).
        const fishIsOn = stageName !== "cast" && stageName !== "wait"
            && stageName !== "bite" && stageName !== "hookset";
        const encounterPause = fishIsOn && run.castSession && run.castSession.catchResult
            ? run.castSession.encounterPause : null;
        run.stageStartedAt = performance.now() + rollStagePauseMs(run.store, encounterPause);

        // Effects one stage puts on the whole panel - the bite's flash, the
        // wait's stirring water - end with that stage.
        panel.classList.remove("fish-happens-alert", "about-to-bite",
            "reel-warning", "reel-jumping", "reel-diving", "reel-risky");

        // Light every step before this one as done, and this one as now. A
        // stage with no step of its own (Heads up!) leaves the strip as it
        // was - the panel turns gold for the surprise instead. The bite is
        // the first beat of Fish Happens, so it lights that step.
        const stripStage = stageName === "bite" ? "hookset" : stageName;
        if (stepPieces[stripStage]) {
            let beforeThisStep = true;
            for (const step of MINIGAME_STEP_STRIP) {
                const piece = stepPieces[step.stage];
                if (step.stage === stripStage) {
                    beforeThisStep = false;
                }
                piece.classList.toggle("minigame-step-done", beforeThisStep);
                piece.classList.toggle("minigame-step-on", step.stage === stripStage);
            }
        }
        panel.classList.toggle("minigame-panel-surprise", stageName === "headsup");

        stageLabel.textContent = labelText;
        headline.textContent = headlineText;
        subtitle.textContent = subtitleText || "";
        clearChildren(graphics);
        clearChildren(controls);
        controls.classList.add("stage-settling");
    }

    /**
     * False during a stage's settling beat. Used to hold off both scoring an
     * input and starting a stage's own clock, so a reflex you had left over
     * from the previous stage can never fire into this one.
     */
    function isStageLive() {
        return performance.now() >= run.stageStartedAt;
    }

    // ---- Small drawing helpers -------------------------------------------

    /**
     * A labelled horizontal bar. Returns the piece that grows, so the frame
     * loop can set its width.
     */
    function addBar(className, extraMarkers) {
        const track = makeElement("div", "bar-track " + className);
        const fill = makeElement("div", "bar-fill");
        track.appendChild(fill);

        for (const marker of (extraMarkers || [])) {
            track.appendChild(marker);
        }

        graphics.appendChild(track);
        return fill;
    }

    function addBigButton(labelText, onPress) {
        const button = makeElement("button", "minigame-button", labelText);
        button.type = "button";
        button.addEventListener("click", onPress);
        controls.appendChild(button);
        return button;
    }

    /**
     * A button that does something for as long as it is held down.
     * Pointer events cover mouse and touch with the same code.
     */
    function addHoldButton(labelText, className) {
        const button = makeElement("button", "minigame-button hold-button " + className, labelText);
        button.type = "button";

        function press(event) {
            event.preventDefault();
            run.playerInput.pulling = true;
            button.classList.add("held");
        }
        function release() {
            run.playerInput.pulling = false;
            button.classList.remove("held");
        }

        button.addEventListener("pointerdown", press);
        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("pointerleave", release);

        controls.appendChild(button);
        return button;
    }

    // ---- Listening --------------------------------------------------------

    /**
     * The main action, whichever way it arrived - a key or a big button.
     * Handed to whatever stage is showing, with the moment it happened.
     */
    function pressPrimary() {
        if (run.paused) {
            return;
        }
        if (run.finished || !run.stage || typeof run.stage.press !== "function") {
            return;
        }
        run.stage.press(run, performance.now());
    }
    run.pressPrimary = pressPrimary;

    // Keyboard is a convenience on a desktop, never the only way in. Enter
    // always works for the main action too, on top of whatever is bound to
    // it, so a rebinding mistake can never lock a player out of playing.
    function onKeyDown(event) {
        if (event.repeat) {
            return;
        }
        const bindings = getKeyBindings(run.gameState);

        if (event.code === bindings.primary || event.code === "Enter") {
            event.preventDefault();

            // While a tutorial tip is up, the main action key is its OK -
            // after a short wait, so the press that ended the last stage
            // cannot also wave the tip away unread.
            if (run.paused) {
                if (performance.now() - run.tipShownAt > 450) {
                    run.resumeFromTip();
                }
                return;
            }

            // A stage you HOLD the button through (Wear it out) pulls for as
            // long as the key is down; every other stage takes a press.
            if (run.stage && run.stage.holdsPrimary) {
                run.playerInput.pulling = true;
                return;
            }
            pressPrimary();
        }
    }

    function onKeyUp(event) {
        const bindings = getKeyBindings(run.gameState);
        if (event.code === bindings.primary || event.code === "Enter") {
            run.playerInput.pulling = false;
        }
    }

    // A hold can only end if the game hears it end. Switching away from the
    // tab or window swallows the key-up or finger-up, which used to leave the
    // reel "held" (and clicking) forever - so any of these let go as well.
    function releaseHold() {
        run.playerInput.pulling = false;
        for (const button of controls.querySelectorAll(".held")) {
            button.classList.remove("held");
        }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", releaseHold);
    window.addEventListener("pointerup", releaseHold);
    document.addEventListener("visibilitychange", releaseHold);

    // ---- The frame loop ---------------------------------------------------

    let lastFrameAt = performance.now();

    function onEachFrame(now) {
        const deltaSeconds = Math.min(0.05, (now - lastFrameAt) / 1000);
        lastFrameAt = now;

        const stageIsLive = isStageLive() && !run.paused;
        if (stageIsLive) {
            controls.classList.remove("stage-settling");
        }

        if (run.stage && typeof run.stage.frame === "function" && !run.paused) {
            run.stage.frame(run, now, deltaSeconds, stageIsLive);
        }

        if (!run.finished) {
            scene.setAction(sceneActionForRun(run));
            // Without a ResizeObserver (very old browsers), measure as before.
            if (!panelWatcher) {
                measureCoveredWater();
            }
        }

        if (!run.finished) {
            animationHandle = window.requestAnimationFrame(onEachFrame);
        }
    }

    // ---- Off we go --------------------------------------------------------
    scene.start();
    enterStage(MINIGAME_CAST_STAGE);
    animationHandle = window.requestAnimationFrame(onEachFrame);
}
