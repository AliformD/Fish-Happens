// ---------------------------------------------------------------------------
// minigame-cast.js
// Stage 1: Power. The cast bar fills and empties; stop it to cast. How far
// along it you stop decides how deep the bait lands. (Design spec 6.1.)
//
// The depth zones are drawn on the bar itself, so a cast is aimed rather
// than guessed. How fast and how steadily the bar moves comes from the
// rarity of the rod in your hands, and how far the zones sit along it from
// the rod's length and the line. The rules all live in js/game/fight.js -
// getCastBarSettings, computeCastBarPosition and listCastDepthZones.
// (Roadmap 4, phase 54.)
//
// Runs inside the shell in view-minigame.js - see that file for what "run" is.
// ---------------------------------------------------------------------------

const MINIGAME_CAST_STAGE = {

    begin: function (run) {
        const store = run.store;
        const gameState = run.gameState;

        run.setStage("cast", "Power", "Cast",
            "Tap to stop the bar. Stop it in the zone you want to fish.");

        // Everything the bar needs is worked out once, here, rather than
        // sixty times a second.
        const gear = resolveSetupGear(store, gameState);
        const location = findById(store, gameState.world.location);
        const fishableDepths = listFishableDepths(gameState.world, location);

        run.state.barSettings = getCastBarSettings(store, equippedGearRarity(store, gameState, "rod"));
        run.state.wobblePhase = randomFraction();
        const boatDepths = listBoatDepths(gameState.world, location);
        run.state.zones = listCastDepthZones(store, gear, fishableDepths, boatDepths);
        // Boat-only water is far out from shore - say so on the bar.
        run.state.zones.forEach(function (zone) { zone.farOut = boatDepths.includes(zone.depth); });

        // The zones, drawn behind the bar's fill. Each one is labelled with
        // its depth, so the bar reads "Shallow | Mid | Deep" at a glance.
        // Coloured by depth name, so shallow always reads lighter than deep
        // however many bands this setup can reach.
        const zoneMarkers = run.state.zones.map(function (zone, index) {
            const marker = makeElement("div", "cast-zone cast-zone-" + zone.depth
                + (index === 0 ? " cast-zone-first" : ""));
            marker.style.left = (zone.from * 100) + "%";
            marker.style.width = ((zone.to - zone.from) * 100) + "%";
            marker.appendChild(makeElement("span", "cast-zone-label",
                capitaliseFirstLetter(zone.depth) + (zone.farOut ? ", far out" : "")));
            return marker;
        });

        run.state.fill = run.addBar("cast-bar", zoneMarkers);

        run.state.readout = makeElement("div", "depth-readout", "");
        run.graphics.appendChild(run.state.readout);

        run.addBigButton("STOP", function () { run.pressPrimary(); });
    },

    frame: function (run, now) {
        const power = MINIGAME_CAST_STAGE.powerAt(run, now);
        run.state.fill.style.width = (power * 100) + "%";

        // Which depth this cast would reach right now, so the bar means
        // something even before the zone labels are read.
        const zone = MINIGAME_CAST_STAGE.zoneAt(run.state.zones, power);
        run.state.readout.textContent = zone
            ? capitaliseFirstLetter(zone.depth) + " water" + (zone.farOut ? ", far out by boat" : "")
            : "nowhere to cast";
    },

    press: function (run, pressedAt) {
        if (run.currentStage !== "cast" || !run.isStageLive() || run.state.locked) {
            return;
        }
        run.state.locked = true;

        // Judged at the moment the press arrived, not whenever the next frame
        // happens to be drawn.
        const power = MINIGAME_CAST_STAGE.powerAt(run, pressedAt);

        // Developer mode's Practice a catch swaps in its own cast, with a
        // chosen fish that always bites (js/ui/dev-practice.js).
        const beginThisCast = run.app.practiceCast || beginCast;
        run.castSession = beginThisCast(run.store, run.gameState, power);

        if (!run.castSession.ok) {
            run.finish({ kind: "invalid_setup", setupProblems: run.castSession.setupProblems });
            return;
        }

        // Saved the moment the cast is rolled, marble bags and all
        // (js/util/random.js), so closing the game mid-cast can't put the
        // marbles it used back in the bag. (A practice catch's save does
        // nothing.)
        run.app.save();

        playSound(run.app, "cast_whoosh");
        run.enterStage(MINIGAME_WAIT_STAGE);
    },

    /**
     * Where the bar is at a given moment, 0 to 1. Held at zero through the
     * settling beat, so the sweep never runs before the stage is live.
     */
    powerAt: function (run, now) {
        return computeCastBarPosition(run.state.barSettings,
            Math.max(0, now - run.stageStartedAt), run.state.wobblePhase);
    },

    /**
     * The zone a bar position falls in. A cast right on a boundary goes to
     * the further zone, the same way depthFromCastPower rounds.
     */
    zoneAt: function (zones, power) {
        for (let index = zones.length - 1; index >= 0; index--) {
            if (power >= zones[index].from) {
                return zones[index];
            }
        }
        return null;
    }
};
