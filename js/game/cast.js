// ---------------------------------------------------------------------------
// cast.js
// One complete cast, from pressing the button to holding a fish.
//
// A cast happens in two halves with the minigame in between:
//
//   beginCast()   decides what bit, how deep it was, how long the wait is,
//                 which stages will run, and whether the gear is doomed
//   ... the player actually plays the thing (view-minigame.js) ...
//   finishCast()  does the bookkeeping: journal, livewell, the event log
//
// The tools do not have a screen, so performCast() runs both halves back to
// back with a perfect player. That is what keeps tools/simulate.mjs measuring
// the catch engine rather than anybody's reflexes.
// ---------------------------------------------------------------------------

/**
 * Works out whether the gear held together.
 *
 * There are three separate ways to lose a fish here, and they are deliberately
 * kept apart so that each one reads as a different lesson on screen:
 *
 *   1. The species needs heavier line than you have (requires.min_line_lb).
 *      The fish bites anyway, then breaks you off. This is the designed
 *      "you are not ready for this yet" moment.
 *   2. This particular fish was simply too heavy for the line - more than
 *      fight.heavy_fish_line_multiple (2x) its strength. A fish between 1x
 *      and 2x is landable with a light drag and a careful hand, so it is
 *      NOT a failure here - Wear it out decides (roadmap 4, phase 58). With
 *      strictLine (Simplified Fights, which has no fight to win it in), any
 *      fish heavier than the line breaks it, as it always used to.
 *   3. This particular fish was simply too heavy for the rod.
 *
 * Numbers 2 and 3 are the size axis. Number 1 is a property of the species.
 * A tiny legendary and a huge common should fail in visibly different ways.
 * (Design spec section 6.5.)
 *
 * Returns null when nothing broke.
 */
function findGearFailure(store, gear, catchResult, strictLine) {
    const catchable = catchResult.catchable;
    const sizeInPounds = catchResult.sizeInPounds;

    const effectiveLineStrength = computeEffectiveLineStrength(gear);
    const whereCaught = catchResult.conditions ? catchResult.conditions.location : null;
    const requires = requirementsAt(catchable, whereCaught) || {};

    // 1. The species outclasses the line entirely.
    if (typeof requires.min_line_lb === "number" && effectiveLineStrength < requires.min_line_lb) {
        return {
            failureKind: "line_snapped",
            headline: "Your line snapped.",
            explanation: "Whatever that was, it went through "
                + effectiveLineStrength + "lb line without slowing down."
                + " Something in this water needs at least " + requires.min_line_lb + "lb.",
            componentThatFailed: gear.line ? gear.line.name : "your line"
        };
    }

    // 2. This particular fish was too heavy for the line.
    const lineLimit = strictLine
        ? effectiveLineStrength
        : effectiveLineStrength * getFightConfig(store).heavyFishLineMultiple;
    if (typeof sizeInPounds === "number" && effectiveLineStrength > 0 && sizeInPounds > lineLimit) {
        return {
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
            failureKind: "rod_failed",
            headline: "Your rod couldn't hold it.",
            explanation: "The " + gear.rod.name + " is rated to " + rodLimit + "lb and that fish was "
                + formatWeightInPounds(sizeInPounds) + ". The line held. The rod did not.",
            componentThatFailed: gear.rod.name
        };
    }

    // 4. The gear was built for smaller water than this. Only fish fight
    //    back like this - junk and special items are just snagged.
    if (catchable.type === "fish" && catchResult.conditions) {
        const outclassed = computeOutclassedGear(store, gear, catchResult.conditions.location);
        if (outclassed.chance > 0 && chanceSucceedsFromBag("outclassed_gear", outclassed.chance)) {
            const piece = pickOneFrom(outclassed.pieces);
            const venueTier = capitaliseFirstLetter(outclassed.venueTier);
            return {
                failureKind: "outclassed",
                headline: OUTCLASSED_HEADLINES[piece.slot],
                explanation: "Your " + nameGearPiece(piece) + " is " + piece.item.tier + " gear, and "
                    + outclassed.venueTier + " fish fight harder than it was built for. "
                    + venueTier + " gear won't lose fish like this.",
                componentThatFailed: piece.item.name
            };
        }
    }

    return null;
}

// The pieces of gear that have to be built for the water - see
// computeOutclassedGear. Bait, lures and rigs never count.
const OUTCLASSED_GEAR_SLOTS = ["rod", "reel", "line"];

const OUTCLASSED_HEADLINES = {
    rod: "Your rod couldn't handle it.",
    reel: "Your reel couldn't keep up.",
    line: "Your line gave out."
};

/**
 * "Monster Catfish rod", "Heavy Braid line" - a piece from
 * computeOutclassedGear with what it is on the end, unless its name already
 * says so ("Big Lake Rod").
 */
function nameGearPiece(piece) {
    const name = piece.item.name;
    return name.toLowerCase().endsWith(piece.slot) ? name : name + " " + piece.slot;
}

/**
 * How likely a fish hooked at this venue is to get away because the rod,
 * reel or line comes from a lower tier than the water (creek, river, lake,
 * ocean). This is what makes each tier's own gear worth having.
 *
 * game_config's outclassed_gear block says, for each VENUE tier, how much
 * each piece adds for every tier it is below the venue. At 0.25, a river
 * reel at a lake adds 0.25 and the same reel at an ocean venue adds 0.5.
 * Gear from the venue's own tier or higher adds nothing, and so does gear
 * with no tier at all. The total never goes past max_chance.
 *
 * Returns { chance, pieces, venueTier }. pieces lists each piece that is
 * below the venue's tier as { slot, item, tiersBelow }, so the screens can
 * say which ones to replace.
 */
function computeOutclassedGear(store, gear, locationId) {
    const location = locationId ? findById(store, locationId) : null;
    const config = store.gameConfig.outclassed_gear || {};
    const perTier = config.chance_per_piece_per_tier_below || {};
    const ladder = store.vocabulary.location_tiers || [];

    const result = { chance: 0, pieces: [], venueTier: location ? location.tier : null };
    if (!location || typeof perTier[location.tier] !== "number" || perTier[location.tier] <= 0) {
        return result;
    }

    const venueRank = ladder.indexOf(location.tier);
    let total = 0;
    for (const slotName of OUTCLASSED_GEAR_SLOTS) {
        const item = gear[slotName];
        if (!item || typeof item.tier !== "string") {
            continue;
        }
        const itemRank = ladder.indexOf(item.tier);
        if (itemRank < 0 || itemRank >= venueRank) {
            continue;
        }
        const tiersBelow = venueRank - itemRank;
        result.pieces.push({ slot: slotName, item: item, tiersBelow: tiersBelow });
        total += perTier[location.tier] * tiersBelow;
    }

    const cap = typeof config.max_chance === "number" ? config.max_chance : 1;
    result.chance = Math.min(cap, total);
    return result;
}

/**
 * Why a setup has no water in reach at this location, in the player's words.
 * Boat-only water is the usual reason far out on a big lake or the ocean.
 */
function describeNowhereToCast(location) {
    const boatOnly = (location && Array.isArray(location.boat_only_depths)) ? location.boat_only_depths : [];
    return boatOnly.length > 0
        ? "This setup can't reach any water you can fish from shore here. Rent a boat, or put on a rod that reaches the shallower water."
        : "This setup can't reach any of the water here. Try another rod or another place.";
}

/**
 * The first half of a cast. Nothing is committed to the save yet except the
 * bait, which is spent the moment the line hits the water.
 *
 * castPowerFraction is 0 to 1, from the cast power bar.
 *
 * Returns either:
 *   { ok: false, setupProblems: [ ... ] }
 * or a cast session:
 *   { ok: true, gear, catchResult, passers, noBite, waitMs, hooksetBar, plan,
 *     gearFailure, baitMessage, gearMessages }
 * catchResult is null (and hooksetBar, plan and gearFailure are missing) when
 * nothing bit.
 */
function beginCast(store, gameState, castPowerFraction) {

    const gear = resolveSetupGear(store, gameState);
    const setupProblems = findSetupProblems(gear);

    if (setupProblems.length > 0) {
        return { ok: false, setupProblems: setupProblems };
    }

    // Make sure the sky and the clock are current before the pool is worked
    // out, so a cast is always judged against the weather it actually happened
    // in rather than whatever was left over from last time.
    refreshWorld(store, gameState);

    // How hard you cast decides how deep the bait sits, which decides what can
    // reach it. Everything else about the world comes from the world state.
    const location = findById(store, gameState.world.location);
    const fishableDepths = listFishableDepths(gameState.world, location);
    const castDepth = depthFromCastPower(store, gear, fishableDepths, castPowerFraction,
        listBoatDepths(gameState.world, location));

    // No water in reach at all ("nowhere to cast" on the cast bar). Stop here,
    // before any bait is spent - otherwise a fish with no depth of its own
    // could still bite from water the setup can't reach, like a Goliath
    // Grouper from the shore at the Offshore Wreck.
    if (castDepth === null) {
        return { ok: false, setupProblems: [describeNowhereToCast(location)] };
    }

    // A full copy of the world, not a hand-picked list of fields - so that
    // buildConditionSet's own internal depth check (which re-derives
    // fishableDepths from whatever worldState it is handed) sees the real
    // boatRental and day, not just location/time/weather/season. Missing
    // those silently defeats an active boat rental: without them,
    // listFishableDepths treats every boat-only depth as unreachable no
    // matter what beginCast itself already decided.
    const castWorld = Object.assign({}, gameState.world, { depth: castDepth });

    // Everything that happens while the bait sits in the water is decided at
    // the START of the wait, not the end: which fish swim by, which of them
    // refuse and why, and what bites - so every stage after this can be
    // scaled to what is actually on the line. (Design spec 6.2; roadmap 4,
    // phase 55 - see js/game/bite.js.) gameState is what lets the fish that
    // come by get the familiarity and trophy bonuses, and the perfect-catch
    // flag. The catch is null when nothing bit at all.
    const spawn = rollEncounterSpawn(store, gear, castWorld, gameState);
    const catchResult = spawn.hooked;

    // Bait is spent on every cast, whatever happens next.
    const baitMessage = consumeOneBaitUse(store, gameState);

    // The rod, reel and line wear a little on every cast too, whatever
    // happens next - the same "spent regardless of outcome" rule as bait -
    // UNLESS this venue is already mastered, in which case gear here never
    // wears at all: tickWearForCast is simply never called. The separate
    // probabilistic lure/rig loss-on-failure mechanic is deliberately
    // untouched - "gear stops wearing out" is specifically about the
    // gradual wear this skips, not about bad luck on a failed cast.
    // (Roadmap 2, phase 32.)
    const gearMessages = isVenueMastered(store, gameState, gameState.world.location)
        ? []
        : tickWearForCast(store, gameState);

    // Fishing a place over and over is what earns the free journal hints for
    // the things that live there. (Design spec 10.)
    recordCastAtLocation(gameState, gameState.world.location);

    // A cast takes time. The clock moves AFTER the pool was decided, so what
    // you hooked belongs to the moment you cast, not the moment you landed it.
    // (Design spec 7.1.)
    const worldChanges = advanceTimeAfterCast(store, gameState);

    const castSession = {
        ok: true,
        gear: gear,
        castDepth: castDepth,
        catchResult: catchResult,
        worldChanges: worldChanges,

        // The flat condition set this cast was judged against - depth,
        // time, weather and the rest - whether or not anything bit.
        conditions: spawn.conditions,

        // The fish that came by, in order, each with the hint it left if it
        // refused (see rollEncounterSpawn). The wait screen shows them.
        passers: spawn.passers,
        noBite: catchResult === null,

        // How long the wait lasts: until the bite, or until the last fish
        // swims off when nothing bites.
        waitMs: spawn.endsAtMs,

        baitMessage: baitMessage,
        gearMessages: gearMessages
    };

    // Only something that bit has a hookset, a fight or gear to break.
    if (catchResult !== null) {
        castSession.hooksetBar = buildHooksetBar(store, gameState, gear, catchResult.catchable, catchResult);
        castSession.plan = planFightStages(store, gameState, catchResult, gear);
        castSession.gearFailure = findGearFailure(store, gear, catchResult,
            gameState.settings && gameState.settings.simplifiedFights === true);

        // The drag the player set on this reel before casting - the fight
        // reads it. (Roadmap 4, phase 58.)
        castSession.dragLb = computeDragSettingLb(store, gameState, gear);

        // How long the beat before each step of the fight can last - shorter
        // for a harder fish or a poor setup. (Angel, 2026-10-01.)
        castSession.encounterPause = computeEncounterPause(store, gear, catchResult,
            gameState.world.location);
    }

    return castSession;
}

/**
 * Nothing bit - or the player reeled in before anything did. Records it and
 * describes it. Nothing goes in the journal: the fish that swam off were
 * never seen, only their hints.
 *
 * hints is the list of hint lines the player actually saw, in order.
 * reeledIn is true when the player gave up early rather than waiting it out.
 */
function finishCastNoBite(store, gameState, castSession, hints, reeledIn) {
    recordEvent(store, gameState,
        reeledIn ? "Reeled in before anything bit." : "Nothing bit.", "warn");

    return {
        kind: "no_bite",
        reeledIn: reeledIn === true,
        hints: Array.isArray(hints) ? hints.slice() : [],
        baitMessage: castSession.baitMessage,
        gearMessages: castSession.gearMessages,
        worldChanges: castSession.worldChanges
    };
}

/**
 * A fish that was on the line and got away still counts as a glimpse for
 * its Journal card - you felt how big it was, even if you never saw it.
 */
function recordGotAwayGlimpse(store, gameState, castSession) {
    const catchResult = castSession.catchResult;
    if (!catchResult || !catchResult.catchable) {
        return;
    }
    recordGlimpse(store, gameState, catchResult.catchable,
        describeGlimpse(catchResult.sizeInPounds) + " was on your line, then got away.",
        catchResult.conditions ? catchResult.conditions.location : null);
}

/**
 * The catch got away. Records it and describes it.
 *
 * A fish you never got a proper look at does not go in the journal - losing it
 * without knowing what it was is the point.
 */
function finishCastLost(store, gameState, castSession, failure) {
    recordEvent(store, gameState, failure.headline + " " + failure.explanation, "bad");
    recordGotAwayGlimpse(store, gameState, castSession);

    // A snapped line takes the lure/rig with it, guaranteed - anything else
    // that lost the fish only risks them. failureKind "line_snapped" comes
    // from findGearFailure's two line failures and from describeFightLoss's
    // "snapped" case (pulled too hard until the line parted); every other
    // loss, like a hook shaken loose on slack line, falls through to the roll.
    const lossMessages = rollLureRigLossOnFailure(store, gameState, failure.failureKind === "line_snapped");

    return {
        kind: "lost",
        catchResult: castSession.catchResult,
        failure: failure,
        baitMessage: castSession.baitMessage,
        gearMessages: (castSession.gearMessages || []).concat(lossMessages),
        worldChanges: castSession.worldChanges
    };
}

/**
 * The catch is in hand. Records it and stows it.
 *
 * valueBonus is the reward for a perfect hookset, or 1 for an ordinary one.
 * A quick strike at the bite (castSession.quickHookValueBonus, see
 * applyQuickHook in js/game/encounter.js) and anything won on a Heads up!
 * during the encounter (castSession.headsUpValueBonus, js/game/heads-up.js)
 * are multiplied in on top.
 */
function finishCastLanded(store, gameState, castSession, valueBonus) {
    const catchResult = castSession.catchResult;

    // Checked immediately either side of recordCatch, since recordCatch is
    // what can tip this exact venue over from unmastered to mastered - true
    // only on the one catch that completes it, never before and never again
    // afterward. (Roadmap 2, phase 32.)
    const catchLocationId = catchResult.conditions.location;
    const wasVenueMasteredBefore = isVenueMastered(store, gameState, catchLocationId);

    const catchRecord = recordCatch(store, gameState, catchResult);
    const isFirstEver = catchRecord.isFirstEver;
    const isPersonalBest = catchRecord.isPersonalBest;

    const justMasteredVenue = !wasVenueMasteredBefore && isVenueMastered(store, gameState, catchLocationId);
    // Mastering a water also unlocks its livewell tank look (livewell-tank.js).
    const newTankLooks = justMasteredVenue ? unlockMasteredTankLooks(store, gameState) : [];

    // A special item with a grants block hands over gear rather than money.
    // (Design spec section 14, question 5 - opening something beats being
    // handed cash.) Anything that will not fit comes back as overflow so the
    // reveal screen can offer to sell it instead of losing it. A bait grant
    // routes to a bait stack rather than the gear inventory -
    // stowGrantedGear (js/game/inventory.js) makes that call.
    const granted = rollSpecialGrants(store, gameState, catchResult.catchable);
    const grantOverflow = [];

    for (const grant of granted) {
        if (stowGrantedGear(store, gameState, grant.gear.id, rarityToStampOnInstance(grant)) === null) {
            grantOverflow.push(grant);
        }
    }

    // A chest opened on the spot (the Sunken Chest) has nothing left to
    // keep once its gear is out - it never takes a livewell slot, so a full
    // livewell cannot cost the player one. (Angel, 2026-10-04.)
    if (isOpenedOnCatch(catchResult.catchable)) {
        recordEvent(store, gameState, "Hauled up a " + catchResult.catchable.name + "!", "great");
        return {
            kind: "landed",
            catchResult: catchResult,
            storedItem: null,
            justMasteredVenue: justMasteredVenue,
            isFirstEver: isFirstEver,
            isPersonalBest: isPersonalBest,
            granted: granted,
            grantOverflow: grantOverflow,
            baitMessage: castSession.baitMessage,
            gearMessages: castSession.gearMessages,
            worldChanges: castSession.worldChanges
        };
    }

    const livewellHasRoom = hasRoomIn(store, gameState, "livewell");

    if (!livewellHasRoom) {
        recordEvent(store, gameState,
            "Livewell full - released a " + catchResult.catchable.name + ".", "warn");

        return {
            kind: "released",
            catchResult: catchResult,
            isFirstEver: isFirstEver,
            isPersonalBest: isPersonalBest,
            justMasteredVenue: justMasteredVenue,
            granted: granted,
            grantOverflow: grantOverflow,
            baitMessage: castSession.baitMessage,
            gearMessages: castSession.gearMessages,
            worldChanges: castSession.worldChanges
        };
    }

    const storedItem = addToLivewell(store, gameState, catchResult);

    const totalValueBonus = (typeof valueBonus === "number" && valueBonus > 0 ? valueBonus : 1)
        * (typeof castSession.quickHookValueBonus === "number" ? castSession.quickHookValueBonus : 1)
        * (typeof castSession.headsUpValueBonus === "number" ? castSession.headsUpValueBonus : 1);
    if (storedItem && totalValueBonus !== 1) {
        storedItem.valueBonus = totalValueBonus;
    }

    const sizeText = typeof catchResult.sizeInPounds === "number"
        ? " (" + formatWeightInPounds(catchResult.sizeInPounds) + ")"
        : "";

    // A perfect catch - every one of the species' own perfect_setup fields
    // matched - is worth calling out same as a first discovery, even though
    // there is no dedicated UI for it this phase; the Journal is where the
    // facts it just revealed actually live. (Roadmap 2, phase 30.)
    const perfectSetupText = (catchResult.isPerfectSetupMatch ? " Perfect setup!" : "")
        + (catchResult.isOffConditionCatch ? " " + LUCKY_CATCH_TEXT : "");

    // The one catch that completes a venue's whole fish list gets its own
    // callout too, same treatment as a perfect catch - and this phase's
    // makeOutcomeCard (view-fishing.js) also gives it a visible flag on the
    // card itself, unlike phase 30's perfect catch which had no outcome-card
    // space to work with. (Roadmap 2, phase 32.)
    const venueMasteredText = justMasteredVenue
        ? " You've mastered this water!" + (newTankLooks.includes(catchLocationId)
            ? " Its tank look is now in your Livewell." : "")
        : "";

    recordEvent(store, gameState,
        "Landed a " + catchResult.catchable.name + sizeText + "." + perfectSetupText + venueMasteredText,
        (isFirstEver || catchResult.isPerfectSetupMatch || justMasteredVenue) ? "great" : "good");

    return {
        kind: "landed",
        catchResult: catchResult,
        storedItem: storedItem,
        justMasteredVenue: justMasteredVenue,
        isFirstEver: isFirstEver,
        isPersonalBest: isPersonalBest,
        granted: granted,
        grantOverflow: grantOverflow,
        baitMessage: castSession.baitMessage,
        gearMessages: castSession.gearMessages,
        worldChanges: castSession.worldChanges
    };
}

/**
 * A whole cast with no player involved, assuming they never fumble it.
 *
 * The command line tools use this. It deliberately does NOT simulate the
 * minigame, because the tools are there to measure what the catch engine
 * produces, not how good somebody is at the tension meter.
 */
function performCast(store, gameState, castPowerFraction) {
    const power = typeof castPowerFraction === "number" ? castPowerFraction : randomFraction();
    const castSession = beginCast(store, gameState, power);

    if (!castSession.ok) {
        return { kind: "invalid_setup", setupProblems: castSession.setupProblems };
    }

    let outcome;
    if (castSession.noBite) {
        outcome = finishCastNoBite(store, gameState, castSession,
            castSession.passers.map(passer => passer.hint).filter(Boolean), false);
    } else if (castSession.gearFailure) {
        outcome = finishCastLost(store, gameState, castSession, castSession.gearFailure);
    } else {
        outcome = finishCastLanded(store, gameState, castSession, 1);
    }

    // The tools want to know why fish refused, not just the hint text - so
    // the fish that came by ride along. (Roadmap 4, phase 55.)
    outcome.passers = castSession.passers;
    return outcome;
}
