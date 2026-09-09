// ---------------------------------------------------------------------------
// view-minigame.js
// The five stages of a cast, on screen. (Design spec section 6.)
//
//   1. Cast     a power bar you tap to lock. Decides how deep you fish.
//   2. Wait     a random delay with a tell just before the bite.
//   3. Hookset  a reaction window. Hit the middle for a perfect set.
//   4. Fight    scales with the catch, and is often skipped entirely.
//   5. Land     bring it in without letting the tension wander.
//
// Everything in here draws and listens. The rules all live in game/fight.js,
// which is why the fight can be tested without a browser.
//
// HOW IT DRAWS: the overlay is built once and then its pieces are nudged every
// frame. The rest of the game rebuilds a screen from scratch on every change,
// which is fine at the speed a person taps but far too slow sixty times a
// second.
// ---------------------------------------------------------------------------

const DEFAULT_KEY_BINDINGS = { primary: "Space", pullLeft: "ArrowLeft", pullRight: "ArrowRight" };

/**
 * The key bindings to use right now: whatever is saved, with any binding a
 * save does not have (or has emptied out) falling back to the default.
 */
function getKeyBindings(gameState) {
    const saved = (gameState.settings && gameState.settings.keyBindings) || {};
    return {
        primary: saved.primary || DEFAULT_KEY_BINDINGS.primary,
        pullLeft: saved.pullLeft || DEFAULT_KEY_BINDINGS.pullLeft,
        pullRight: saved.pullRight || DEFAULT_KEY_BINDINGS.pullRight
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
    const bindingLabels = { primary: "the main action", pullLeft: "pull left", pullRight: "pull right" };

    for (const name of Object.keys(bindings)) {
        if (name !== bindingBeingSet && bindings[name] === candidateCode) {
            return bindingLabels[name] || name;
        }
    }
    return null;
}

/**
 * Runs a whole cast, start to finish, then hands the outcome back.
 *
 * whenFinished is called with the same kind of outcome object the Phase 1
 * instant cast used to return, so the Fish screen did not have to change how
 * it reports a result.
 */
function startMinigame(app, whenFinished) {

    const store = app.store;
    const gameState = app.gameState;

    const stagePauseMs = typeof (store.gameConfig.fight || {}).stage_pause_ms === "number"
        ? store.gameConfig.fight.stage_pause_ms : 300;

    // ---- Build the overlay once ------------------------------------------
    const overlay = makeElement("div", "minigame");
    const panel = makeElement("div", "minigame-panel");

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

    // ---- Shared running state --------------------------------------------
    let castSession = null;
    let fightSession = null;
    let currentStage = "cast";
    let stageStartedAt = 0;
    let animationHandle = null;
    let finished = false;

    // What the player is doing right now. The fight reads this every frame.
    const playerInput = { pulling: false, direction: 0 };

    // ---- Tidying up -------------------------------------------------------

    function closeAndReport(outcome) {
        if (finished) {
            return;
        }
        finished = true;

        if (animationHandle !== null) {
            window.cancelAnimationFrame(animationHandle);
        }
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);

        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }

        whenFinished(outcome);
    }

    // ---- Small drawing helpers -------------------------------------------

    function setStage(stageName, labelText, headlineText, subtitleText) {
        currentStage = stageName;

        // Stamped into the future rather than now: every elapsed-time check
        // below reads negative until that moment passes, which is what gives
        // each stage its settling beat without needing a separate timer.
        stageStartedAt = performance.now() + stagePauseMs;

        stageLabel.textContent = labelText;
        headline.textContent = headlineText;
        subtitle.textContent = subtitleText || "";
        clearChildren(graphics);
        clearChildren(controls);
        controls.classList.add("stage-settling");
    }

    /**
     * False for the first stagePauseMs of a stage. Used to hold off both
     * scoring an input and starting a stage's own clock, so a reflex you had
     * left over from the previous stage can never fire into this one.
     */
    function isStageLive() {
        return performance.now() >= stageStartedAt;
    }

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
    function addHoldButton(labelText, className, direction) {
        const button = makeElement("button", "minigame-button hold-button " + className, labelText);
        button.type = "button";

        function press(event) {
            event.preventDefault();
            playerInput.pulling = true;
            playerInput.direction = direction;
            button.classList.add("held");
        }
        function release() {
            playerInput.pulling = false;
            playerInput.direction = 0;
            button.classList.remove("held");
        }

        button.addEventListener("pointerdown", press);
        button.addEventListener("pointerup", release);
        button.addEventListener("pointercancel", release);
        button.addEventListener("pointerleave", release);

        controls.appendChild(button);
        return button;
    }

    // Keyboard is a convenience on a desktop, never the only way in. Enter
    // always works for the main action too, on top of whatever is bound to
    // it, so a rebinding mistake can never lock a player out of playing.
    function onKeyDown(event) {
        if (event.repeat) {
            return;
        }
        const bindings = getKeyBindings(gameState);

        if (event.code === bindings.primary || event.code === "Enter") {
            event.preventDefault();
            handlePrimaryAction();
        }
        if (event.code === bindings.pullLeft)  { playerInput.pulling = true; playerInput.direction = -1; }
        if (event.code === bindings.pullRight) { playerInput.pulling = true; playerInput.direction = 1; }
    }

    function onKeyUp(event) {
        const bindings = getKeyBindings(gameState);
        if (event.code === bindings.pullLeft || event.code === bindings.pullRight) {
            playerInput.pulling = false;
            playerInput.direction = 0;
        }
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    // What the space bar does depends on the stage.
    let handlePrimaryAction = function () { };

    // =======================================================================
    // Stage 1 - the cast
    // =======================================================================

    let castBarFill = null;

    function beginCastStage() {
        setStage("cast", "Stage 1 of 5", "Cast",
            "Tap to stop the bar. A harder cast reaches deeper water.");

        castBarFill = addBar("cast-bar");

        const depthReadout = makeElement("div", "depth-readout", "");
        graphics.appendChild(depthReadout);
        castBarFill.depthReadout = depthReadout;

        addBigButton("STOP", lockInTheCast);
        handlePrimaryAction = lockInTheCast;
    }

    /**
     * Where the bar is right now, as 0 to 1, bouncing back and forth.
     */
    function currentCastPower() {
        const fightConfig = store.gameConfig.fight || {};
        const sweepMs = typeof fightConfig.cast_bar_sweep_ms === "number"
            ? fightConfig.cast_bar_sweep_ms : 1400;

        // Clamped so the settling beat at the start of the stage holds the
        // bar at zero rather than the sweep having already run during it.
        const elapsed = Math.max(0, performance.now() - stageStartedAt);
        const position = (elapsed % (sweepMs * 2)) / sweepMs;

        // 0 to 1 on the way out, 1 back to 0 on the way back.
        return position <= 1 ? position : (2 - position);
    }

    function lockInTheCast() {
        if (currentStage !== "cast" || !isStageLive()) {
            return;
        }

        const power = currentCastPower();
        castSession = beginCast(store, gameState, power);

        if (!castSession.ok) {
            closeAndReport({ kind: "invalid_setup", setupProblems: castSession.setupProblems });
            return;
        }

        playSound(app, "cast_whoosh");
        beginWaitStage();
    }

    // =======================================================================
    // Stage 2 - the wait
    // =======================================================================

    function beginWaitStage() {
        const depthName = castSession.castDepth
            ? capitaliseFirstLetter(castSession.castDepth)
            : "unknown";

        setStage("wait", "Stage 2 of 5", "Waiting...",
            "Your bait is in " + depthName.toLowerCase() + " water. Watch the rod tip.");
        playSound(app, "bait_splash");

        const water = makeElement("div", "water-line");
        water.appendChild(makeElement("div", "water-tell", ""));
        graphics.appendChild(water);

        // Tapping early does nothing bad, it just is not the bite yet.
        addBigButton("...", function () {
            subtitle.textContent = "Too early. Wait for the tug.";
        });
        handlePrimaryAction = function () { };
    }

    // =======================================================================
    // Stage 3 - the hookset
    // =======================================================================

    let hooksetFill = null;
    let hooksetTaken = false;

    function beginHooksetStage() {
        hooksetTaken = false;

        setStage("hookset", "Stage 3 of 5", "SET THE HOOK",
            "Tap now. The bright band in the middle is a perfect set.");

        const windows = castSession.windows;

        // Mark where the perfect window sits inside the whole window.
        const perfectZone = makeElement("div", "perfect-zone");
        perfectZone.style.left = ((windows.perfectStartMs / windows.windowMs) * 100) + "%";
        perfectZone.style.width = ((windows.perfectMs / windows.windowMs) * 100) + "%";

        hooksetFill = addBar("hookset-bar", [perfectZone]);

        addBigButton("SET", takeTheHookset);
        handlePrimaryAction = takeTheHookset;
    }

    function takeTheHookset() {
        if (currentStage !== "hookset" || hooksetTaken || !isStageLive()) {
            return;
        }
        hooksetTaken = true;

        const elapsed = performance.now() - stageStartedAt;
        const quality = judgeHookset(castSession.windows, elapsed);

        if (quality === "missed") {
            missTheHookset();
            return;
        }

        playSound(app, "hookset_snap");

        if (quality === "perfect") {
            beginFightOrFinish("perfect", 0);
            return;
        }

        beginSetTheHookStage();
    }

    function missTheHookset() {
        playSound(app, "hookset_miss");
        recordEvent(app.store, gameState, "Missed the hookset. Whatever it was, it's gone.", "warn");

        // The one loss route that never reaches finishCastLost, so it needs
        // its own roll for the equipped lure/tackle - never a line-snap here,
        // since nothing was ever hooked to snap the line against.
        const lossMessages = rollLureTackleLossOnFailure(store, gameState, false);

        closeAndReport({
            kind: "missed",
            catchResult: castSession.catchResult,
            baitMessage: castSession.baitMessage,
            gearMessages: (castSession.gearMessages || []).concat(lossMessages),
            worldChanges: castSession.worldChanges
        });
    }

    // =======================================================================
    // Stage 3b - driving the hook home after an ordinary set
    // =======================================================================

    let tapsTaken = 0;
    let tapsWanted = 3;
    let setTheHookWindowMs = 2500;

    function beginSetTheHookStage() {
        const fightConfig = store.gameConfig.fight || {};
        tapsWanted = typeof fightConfig.set_the_hook_taps === "number" ? fightConfig.set_the_hook_taps : 3;
        setTheHookWindowMs = typeof fightConfig.set_the_hook_window_ms === "number"
            ? fightConfig.set_the_hook_window_ms : 2500;
        tapsTaken = 0;

        setStage("setting", "Stage 3 of 5", "Drive it home",
            "Tap " + tapsWanted + " times, quickly.");

        const pips = makeElement("div", "tap-pips");
        for (let index = 0; index < tapsWanted; index++) {
            pips.appendChild(makeElement("div", "tap-pip", ""));
        }
        graphics.appendChild(pips);

        addBigButton("SET", takeOneSettingTap);
        handlePrimaryAction = takeOneSettingTap;
    }

    function takeOneSettingTap() {
        if (currentStage !== "setting" || !isStageLive()) {
            return;
        }

        tapsTaken += 1;

        const pips = graphics.querySelectorAll(".tap-pip");
        for (let index = 0; index < pips.length; index++) {
            if (index < tapsTaken) {
                pips[index].classList.add("tap-pip-done");
            }
        }

        if (tapsTaken >= tapsWanted) {
            beginFightOrFinish("normal", 1);
        }
    }

    // =======================================================================
    // Stage 4 and 5 - the fight, and bringing it in
    // =======================================================================

    let tensionMarker = null;
    let safeBandElement = null;
    let staminaFill = null;
    let dangerFill = null;
    let landFill = null;
    let directionArrow = null;

    // Reel clicks repeat while held, so they are throttled rather than tied
    // to a single input edge. The strain sound only fires on the moment the
    // marker actually leaves the safe band, not on every frame it stays out.
    let lastReelClickAt = 0;
    const REEL_CLICK_INTERVAL_MS = 180;
    let wasInsideSafeBand = true;

    /**
     * Either starts a fight, or skips straight to the result when this catch
     * does not warrant one.
     */
    function beginFightOrFinish(hooksetQuality, staminaRelief) {
        const plan = castSession.plan;

        // Nothing to fight. Junk, a small common on a strong rod, or the
        // Simplified Fights setting.
        if (plan.style === "none") {
            if (castSession.gearFailure) {
                playSound(app, "catch_lost");
                closeAndReport(finishCastLost(store, gameState, castSession, castSession.gearFailure));
                return;
            }
            const bonus = hooksetQuality === "perfect"
                ? ((store.gameConfig.fight || {}).perfect_hookset_value_bonus || 1)
                : 1;
            closeAndReport(finishCastLanded(store, gameState, castSession, bonus));
            return;
        }

        fightSession = createFightSession(
            store, castSession.catchResult, castSession.gear, plan,
            hooksetQuality, staminaRelief, castSession.gearFailure);

        beginFightStage();
    }

    function beginFightStage() {
        const isFullFight = fightSession.style === "full";

        // A fresh fight always starts dead-centre of the safe band (see
        // createFightSession), so "was inside the band" starts true.
        wasInsideSafeBand = true;

        setStage("fight", "Stage 4 of 5", "Fight",
            isFullFight
                ? "Pull AGAINST the fish. Keep the marker inside the green band."
                : "Hold to reel. Keep the marker inside the green band.");

        buildTensionMeter();

        graphics.appendChild(makeElement("div", "meter-label", "Fish stamina"));
        staminaFill = addBar("stamina-bar");

        if (isFullFight) {
            directionArrow = makeElement("div", "direction-arrow", "");
            graphics.appendChild(directionArrow);

            addHoldButton("◀ PULL LEFT", "pull-left", -1);
            addHoldButton("PULL RIGHT ▶", "pull-right", 1);
        } else {
            addHoldButton("HOLD TO REEL", "pull-single", 1);
        }

        handlePrimaryAction = function () { };
    }

    /**
     * The tension meter, with the safe band drawn on it. The band is where the
     * whole fight lives: below it the hook works loose, above it the line
     * parts. (Design spec 6.4.)
     */
    function buildTensionMeter() {
        graphics.appendChild(makeElement("div", "meter-label", "Line tension"));

        const track = makeElement("div", "bar-track tension-bar");

        safeBandElement = makeElement("div", "safe-band");
        safeBandElement.style.left = (fightSession.bandFloor * 100) + "%";
        safeBandElement.style.width = ((fightSession.bandTop - fightSession.bandFloor) * 100) + "%";
        track.appendChild(safeBandElement);

        tensionMarker = makeElement("div", "tension-marker");
        track.appendChild(tensionMarker);

        graphics.appendChild(track);

        graphics.appendChild(makeElement("div", "meter-label", "Losing it"));
        dangerFill = addBar("danger-bar");
    }

    function beginLandStage() {
        setStage("land", "Stage 5 of 5", "Bring it in",
            "Almost. Hold the tension steady while you reel.");

        buildTensionMeter();

        graphics.appendChild(makeElement("div", "meter-label", "Distance"));
        landFill = addBar("land-bar");

        addHoldButton("HOLD TO REEL", "pull-single", fightSession.style === "full" ? 0 : 1);

        // Landing never tests direction - it is a last steady hand, not a
        // second fight.
        fightSession.style = "tension";
        handlePrimaryAction = function () { };
    }

    // =======================================================================
    // The frame loop
    // =======================================================================

    let lastFrameAt = performance.now();

    function onEachFrame(now) {
        const deltaSeconds = Math.min(0.05, (now - lastFrameAt) / 1000);
        lastFrameAt = now;

        const stageIsLive = isStageLive();
        if (stageIsLive) {
            controls.classList.remove("stage-settling");
        }

        if (currentStage === "cast") {
            const power = currentCastPower();
            castBarFill.style.width = (power * 100) + "%";

            // Show which depth this cast would reach, so the bar means something.
            const location = findById(store, gameState.world.location);
            const gear = resolveSetupGear(store, gameState);
            const fishableDepths = listFishableDepths(gameState.world, location);
            const depth = depthFromCastPower(store, gear, fishableDepths, power);
            castBarFill.depthReadout.textContent = depth
                ? capitaliseFirstLetter(depth) + " water"
                : "nowhere to cast";

        } else if (currentStage === "wait") {
            const elapsed = Math.max(0, now - stageStartedAt);
            const tellStartsAt = castSession.waitMs - 700;

            if (elapsed > tellStartsAt) {
                // The tell: the water stirs just before the bite, so the moment
                // is readable rather than a pure surprise.
                panel.classList.add("about-to-bite");
            }
            if (elapsed >= castSession.waitMs) {
                panel.classList.remove("about-to-bite");
                beginHooksetStage();
            }

        } else if (currentStage === "hookset") {
            const elapsed = Math.max(0, now - stageStartedAt);
            hooksetFill.style.width = Math.min(100, (elapsed / castSession.windows.windowMs) * 100) + "%";

            if (elapsed > castSession.windows.windowMs && !hooksetTaken) {
                hooksetTaken = true;
                missTheHookset();
                return;
            }

        } else if (currentStage === "setting") {
            const elapsed = Math.max(0, now - stageStartedAt);
            if (elapsed >= setTheHookWindowMs) {
                // No failure here - a slow set just means no bonus.
                beginFightOrFinish("normal", tapsTaken / tapsWanted);
                return;
            }

        } else if (currentStage === "fight" || currentStage === "land") {
            // While settling, just show the fight as it started - holding a
            // button early should not spend stamina before the stage is live.
            if (stageIsLive) {
                if (playerInput.pulling && (now - lastReelClickAt) > REEL_CLICK_INTERVAL_MS) {
                    playSound(app, "reel_click");
                    lastReelClickAt = now;
                }

                const stageNow = advanceFight(fightSession, deltaSeconds, playerInput);

                const insideSafeBand = fightSession.tension >= fightSession.bandFloor
                    && fightSession.tension <= fightSession.bandTop;
                if (!insideSafeBand && wasInsideSafeBand) {
                    playSound(app, "fight_strain");
                }
                wasInsideSafeBand = insideSafeBand;

                drawFightMeters();

                if (stageNow === "lost") {
                    playSound(app, "catch_lost");
                    const failure = describeFightLoss(fightSession, castSession.catchResult.catchable);
                    closeAndReport(finishCastLost(store, gameState, castSession, failure));
                    return;
                }

                if (stageNow === "land" && currentStage === "fight") {
                    beginLandStage();
                }

                if (stageNow === "won") {
                    closeAndReport(finishCastLanded(store, gameState, castSession, fightSession.valueBonus));
                    return;
                }
            } else {
                drawFightMeters();
            }
        }

        animationHandle = window.requestAnimationFrame(onEachFrame);
    }

    function drawFightMeters() {
        tensionMarker.style.left = (fightSession.tension * 100) + "%";

        const insideBand = fightSession.tension >= fightSession.bandFloor
            && fightSession.tension <= fightSession.bandTop;
        tensionMarker.classList.toggle("marker-danger", !insideBand);

        dangerFill.style.width = (fightSession.danger * 100) + "%";

        if (staminaFill) {
            const staminaFraction = fightSession.maximumStamina > 0
                ? (fightSession.stamina / fightSession.maximumStamina)
                : 0;
            staminaFill.style.width = (staminaFraction * 100) + "%";
        }

        if (landFill) {
            landFill.style.width = (fightSession.landProgress * 100) + "%";
        }

        if (directionArrow && fightSession.style === "full") {
            const fishGoingLeft = fightSession.fishDirection === -1;
            directionArrow.textContent = fishGoingLeft
                ? "Fish is running LEFT - pull RIGHT"
                : "Fish is running RIGHT - pull LEFT";
            directionArrow.className = "direction-arrow " + (fishGoingLeft ? "runs-left" : "runs-right");
        }
    }

    // ---- Off we go --------------------------------------------------------
    beginCastStage();
    animationHandle = window.requestAnimationFrame(onEachFrame);
}
