// ---------------------------------------------------------------------------
// conditions.js
// Step 1 of the catch engine: turn "the gear I am holding" plus "what the
// world is doing" into one flat list of facts.
//
// This flat object is the only thing the filter ever looks at. That is what
// keeps the filter simple - it never has to reach back into gear objects.
// ---------------------------------------------------------------------------

/**
 * What content id is actually on this setup slot right now.
 *
 * Bait is stored as a content id directly - it lives as stacks with
 * usesRemaining, not as instances - so it passes straight through. Every
 * other slot stores an INSTANCE id in gameState.equippedSetup (so that two
 * identical rods, one worn and one fresh, can be told apart for durability).
 * This looks that instance up in the gear inventory and returns what it
 * actually is, or null when the instance is gone - sold, or its content
 * deleted by the designer.
 */
function contentIdForEquippedSlot(gameState, slotName) {
    const storedValue = gameState.equippedSetup[slotName];
    if (!storedValue) {
        return null;
    }
    if (slotName === "bait") {
        return storedValue;
    }
    for (const instance of gameState.inventory.gear) {
        if (instance.instanceId === storedValue) {
            return instance.contentId;
        }
    }
    return null;
}

/**
 * Collects the gear objects for a setup. Any empty slot comes back as null.
 * The setup itself only ever stores ids, never whole objects, so that saving
 * it to local storage stays small and survives content changes.
 */
function resolveSetupGear(store, gameState) {
    return {
        rod:    findById(store, contentIdForEquippedSlot(gameState, "rod")),
        reel:   findById(store, contentIdForEquippedSlot(gameState, "reel")),
        line:   findById(store, contentIdForEquippedSlot(gameState, "line")),
        bait:   findById(store, contentIdForEquippedSlot(gameState, "bait")),
        lure:   findById(store, contentIdForEquippedSlot(gameState, "lure")),
        rig:    findById(store, contentIdForEquippedSlot(gameState, "rig"))
    };
}

/**
 * A setup needs a rod, a reel, a line, and at least one of bait or lure.
 * (Design spec section 9.2.)
 *
 * Returns a list of plain sentences describing what is missing. An empty list
 * means the setup is good to fish with.
 */
function findSetupProblems(gear) {
    const problems = [];

    if (!gear.rod)  { problems.push("You need a rod."); }
    if (!gear.reel) { problems.push("You need a reel."); }
    if (!gear.line) { problems.push("You need a line."); }

    if (!gear.bait && !gear.lure) {
        problems.push("You need either a bait or a lure on the hook.");
    }

    return problems;
}

/**
 * Everything that can carry tags or weight modifiers. Kept in one place so
 * that adding a seventh slot later means changing one line, not six files.
 */
function listModifierSources(gear) {
    const sources = [];
    if (gear.bait)   { sources.push(gear.bait); }
    if (gear.lure) { sources.push(gear.lure); }
    if (gear.rig)  { sources.push(gear.rig); }
    return sources;
}

/**
 * Gathers every tag the setup presents to the water.
 * A fish that wants "minnow" is happy with a minnow bait OR a spoon lure that
 * carries the "minnow" tag - the fish does not care which slot it came from.
 */
function collectTags(gear) {
    const tags = [];
    for (const source of listModifierSources(gear)) {
        if (Array.isArray(source.tags)) {
            for (const tag of source.tags) {
                if (!tags.includes(tag)) {
                    tags.push(tag);
                }
            }
        }
    }
    return tags;
}

/**
 * Works out which depths this setup can actually reach, out of the depths
 * that are fishable at all right now.
 *
 * A depth is reachable when the rod can get there AND it is in the fishable
 * list handed in - which is already what listFishableDepths (world.js)
 * decided, boats included. This function never looks at a location or a
 * boat itself; it just works from plain depth arrays. Lures and rigs with
 * a depth_bonus can add a depth the rod could not reach on its own, and a
 * depth_lock (like a float) pins you to the shallows.
 *
 * boatDepths (optional) are depths any rod reaches - the boat-only water a
 * boat puts you right over, from listBoatDepths in world.js.
 */
function findReachableDepths(store, gear, fishableDepths, boatDepths) {
    const locationDepths = Array.isArray(fishableDepths)
        ? fishableDepths
        : (store.vocabulary.depths || []);

    const rodDepths = (gear.rod && Array.isArray(gear.rod.depth_reach))
        ? gear.rod.depth_reach
        : [];

    const reachable = [];

    for (const depth of rodDepths) {
        if (locationDepths.includes(depth) && !reachable.includes(depth)) {
            reachable.push(depth);
        }
    }

    // Gear that opens up an extra depth band.
    for (const source of listModifierSources(gear)) {
        if (Array.isArray(source.depth_bonus)) {
            for (const depth of source.depth_bonus) {
                if (locationDepths.includes(depth) && !reachable.includes(depth)) {
                    reachable.push(depth);
                }
            }
        }
    }

    // Out on a boat, the rod doesn't have to reach that water on its own.
    for (const depth of (Array.isArray(boatDepths) ? boatDepths : [])) {
        if (locationDepths.includes(depth) && !reachable.includes(depth)) {
            reachable.push(depth);
        }
    }

    // Gear that pins you to particular depths overrides everything above.
    let lockedDepths = null;
    for (const source of listModifierSources(gear)) {
        if (Array.isArray(source.depth_lock) && source.depth_lock.length > 0) {
            lockedDepths = source.depth_lock;
        }
    }
    if (lockedDepths !== null) {
        const allowedAfterLock = reachable.filter(depth => lockedDepths.includes(depth));
        // Only apply the lock if it leaves somewhere to fish.
        if (allowedAfterLock.length > 0) {
            return allowedAfterLock;
        }
    }

    // Sort into the order the vocabulary lists them (shallow, mid, deep) so
    // the UI always shows depths the same way round.
    const depthOrder = store.vocabulary.depths || [];
    reachable.sort((first, second) => depthOrder.indexOf(first) - depthOrder.indexOf(second));

    return reachable;
}

/**
 * Picks the depth this cast actually lands at.
 *
 * PHASE 1: there is no cast power bar yet, so the player picks the depth
 * directly and we honour it when it is reachable.
 * PHASE 2: the cast power bar will choose an index into the reachable list.
 */
function chooseDepth(store, gear, fishableDepths, wantedDepth, boatDepths) {
    const reachable = findReachableDepths(store, gear, fishableDepths, boatDepths);

    if (reachable.length === 0) {
        return null;
    }
    if (reachable.includes(wantedDepth)) {
        return wantedDepth;
    }
    // Not reachable - fall back to the deepest band this setup can manage.
    return reachable[reachable.length - 1];
}

/**
 * How strong the line effectively is, once the rig is taken into account.
 * A steel leader rig, for example, adds to what the line alone could hold.
 */
function computeEffectiveLineStrength(gear) {
    let strength = (gear.line && typeof gear.line.strength_lb === "number")
        ? gear.line.strength_lb
        : 0;

    for (const source of listModifierSources(gear)) {
        if (typeof source.line_strength_bonus_lb === "number") {
            strength += source.line_strength_bonus_lb;
        }
    }

    return strength;
}

/**
 * Whether the equipped reel actually suits the equipped rod.
 *
 * A rod names the reel family it is built around (rod.type); a reel names
 * its own family (reel.family). rod_type_fit_table (game_config.json) says
 * which reel families count as a fit for each rod type - real-world cousins
 * included, not just an exact word match. A rod can override the table
 * entirely for itself with its own fits_reel_families.
 *
 * Either field being absent is not a mismatch - there is nothing to compare,
 * so it reads as a fit, the same rule every other optional gear field in
 * this game already follows (an absent hookset_window_mod adds nothing
 * rather than subtracting). js/game/fight.js reads the result to apply
 * fight.mismatched_reel_penalty - a soft penalty, never a hard gate.
 * (Roadmap 3, phase 42.)
 */
function computeSetupFitness(store, gear) {
    const rodType = (gear.rod && typeof gear.rod.type === "string") ? gear.rod.type : null;
    const reelFamily = (gear.reel && typeof gear.reel.family === "string") ? gear.reel.family : null;

    if (rodType === null || reelFamily === null) {
        return { fits: true, rodType: rodType, reelFamily: reelFamily };
    }

    const fittingFamilies = Array.isArray(gear.rod.fits_reel_families)
        ? gear.rod.fits_reel_families
        : store.gameConfig.rod_type_fit_table[rodType];

    if (!Array.isArray(fittingFamilies)) {
        return { fits: true, rodType: rodType, reelFamily: reelFamily };
    }

    return { fits: fittingFamilies.includes(reelFamily), rodType: rodType, reelFamily: reelFamily };
}

/**
 * STEP 1 OF THE CATCH ENGINE.
 * Builds the flat condition set described in design spec section 5.1.
 */
function buildConditionSet(store, gear, worldState) {
    const location = findById(store, worldState.location);
    const fishableDepths = listFishableDepths(worldState, location);
    const depth = chooseDepth(store, gear, fishableDepths, worldState.depth, listBoatDepths(worldState, location));

    return {
        location: worldState.location,
        depth: depth,
        time: worldState.time,
        weather: worldState.weather,
        season: worldState.season,
        tags: collectTags(gear),
        // The rig's own tags, kept apart from the pooled list above. A fish
        // whose requires has rig_tags ["bottom"] wants a bottom RIG, and a
        // bait or lure can't stand in for one.
        rig_tags: (gear.rig && Array.isArray(gear.rig.tags)) ? gear.rig.tags.slice() : [],
        line_lb: computeEffectiveLineStrength(gear),
        line_visibility: (gear.line && typeof gear.line.visibility === "number")
            ? gear.line.visibility
            : 5,
        min_fish_lb: (gear.rod && typeof gear.rod.min_fish_lb === "number")
            ? gear.rod.min_fish_lb
            : 0
    };
}
