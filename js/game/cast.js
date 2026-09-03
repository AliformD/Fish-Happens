// ---------------------------------------------------------------------------
// cast.js
// One complete cast, from pressing the button to holding a fish.
//
// PHASE 1: this resolves instantly. The engine decides what bit, the gear
// checks decide whether you keep it, and that is the whole cast.
//
// PHASE 2: the fishing minigame slots in between resolveCatch and
// applyGearChecks. Nothing else in this file has to change - the minigame just
// gets a say in whether the catch is landed or lost before we get here.
// ---------------------------------------------------------------------------

import { resolveCatch } from "../engine/catch-engine.js";
import { resolveSetupGear, findSetupProblems, computeEffectiveLineStrength } from "../engine/conditions.js";
import { consumeOneBaitUse, addToLivewell, hasRoomIn } from "./inventory.js";
import { recordCatch } from "./journal.js";
import { recordEvent } from "./state.js";
import { formatWeightInPounds } from "../util/text.js";

/**
 * Works out whether the gear held together.
 *
 * There are three separate ways to lose a fish here, and they are deliberately
 * kept apart so that each one reads as a different lesson on screen:
 *
 *   1. The species needs heavier line than you have (requires.min_line_lb).
 *      The fish bites anyway, then breaks you off. This is the designed
 *      "you are not ready for this yet" moment.
 *   2. This particular fish was simply too heavy for the line.
 *   3. This particular fish was simply too heavy for the rod.
 *
 * Numbers 2 and 3 are the size axis. Number 1 is a property of the species.
 * A tiny legendary and a huge common should fail in visibly different ways.
 * (Design spec section 6.4.)
 */
function applyGearChecks(store, gear, catchResult) {
    const catchable = catchResult.catchable;
    const sizeInPounds = catchResult.sizeInPounds;

    const effectiveLineStrength = computeEffectiveLineStrength(gear);
    const requires = catchable.requires || {};

    // 1. The species outclasses the line entirely.
    if (typeof requires.min_line_lb === "number" && effectiveLineStrength < requires.min_line_lb) {
        return {
            landed: false,
            failureKind: "line_snapped",
            headline: "Your line snapped.",
            explanation: "Whatever that was, it went through "
                + effectiveLineStrength + "lb line without slowing down."
                + " Something in this water needs at least " + requires.min_line_lb + "lb.",
            componentThatFailed: gear.line ? gear.line.name : "your line"
        };
    }

    // 2. This particular fish was too heavy for the line.
    if (typeof sizeInPounds === "number" && effectiveLineStrength > 0 && sizeInPounds > effectiveLineStrength) {
        return {
            landed: false,
            failureKind: "line_snapped",
            headline: "Your line snapped.",
            explanation: "Your " + effectiveLineStrength + "lb line gave out - that fish was "
                + formatWeightInPounds(sizeInPounds) + ".",
            componentThatFailed: gear.line ? gear.line.name : "your line"
        };
    }

    // 3. This particular fish was too heavy for the rod.
    const rodLimit = (gear.rod && typeof gear.rod.max_fish_lb === "number") ? gear.rod.max_fish_lb : null;
    if (typeof sizeInPounds === "number" && rodLimit !== null && sizeInPounds > rodLimit) {
        return {
            landed: false,
            failureKind: "rod_failed",
            headline: "Your rod couldn't hold it.",
            explanation: "The " + gear.rod.name + " is rated to " + rodLimit + "lb and that fish was "
                + formatWeightInPounds(sizeInPounds) + ". The line held. The rod did not.",
            componentThatFailed: gear.rod.name
        };
    }

    return { landed: true, failureKind: null };
}

/**
 * Runs one cast and reports what happened.
 *
 * The returned outcome always has a "kind", which the Fish screen uses to
 * decide what to show:
 *   "invalid_setup" - nothing was cast, the setup is incomplete
 *   "landed"        - it is in the livewell
 *   "released"      - it was landed but the livewell was full
 *   "lost"          - the gear failed, see failure details
 */
export function performCast(store, gameState) {

    const gear = resolveSetupGear(store, gameState.equippedSetup);
    const setupProblems = findSetupProblems(gear);

    if (setupProblems.length > 0) {
        return {
            kind: "invalid_setup",
            setupProblems: setupProblems
        };
    }

    // The engine decides what is on the line.
    const catchResult = resolveCatch(store, gear, gameState.world);

    // Bait is spent on every cast, whatever happens next.
    const baitMessage = consumeOneBaitUse(store, gameState);

    const gearCheck = applyGearChecks(store, gear, catchResult);

    // ---- The gear failed -------------------------------------------------
    if (!gearCheck.landed) {
        // A fish you never got a proper look at does not go in the journal.
        // Losing it and not knowing what it was is the point.
        recordEvent(gameState, gearCheck.headline + " " + gearCheck.explanation, "bad");

        return {
            kind: "lost",
            catchResult: catchResult,
            failure: gearCheck,
            baitMessage: baitMessage
        };
    }

    // ---- It is landed ----------------------------------------------------
    const isFirstEver = recordCatch(gameState, catchResult);

    const livewellHasRoom = hasRoomIn(store, gameState, "livewell");

    if (!livewellHasRoom) {
        recordEvent(gameState,
            "Livewell full - released a " + catchResult.catchable.name + ".", "warn");

        return {
            kind: "released",
            catchResult: catchResult,
            isFirstEver: isFirstEver,
            baitMessage: baitMessage
        };
    }

    const storedItem = addToLivewell(store, gameState, catchResult);

    const sizeText = typeof catchResult.sizeInPounds === "number"
        ? " (" + formatWeightInPounds(catchResult.sizeInPounds) + ")"
        : "";
    recordEvent(gameState,
        "Landed a " + catchResult.catchable.name + sizeText + ".",
        isFirstEver ? "great" : "good");

    return {
        kind: "landed",
        catchResult: catchResult,
        storedItem: storedItem,
        isFirstEver: isFirstEver,
        baitMessage: baitMessage
    };
}
