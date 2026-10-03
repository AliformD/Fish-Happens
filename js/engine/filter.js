// ---------------------------------------------------------------------------
// filter.js
// Step 2 of the catch engine: decide which catchables are possible right now.
//
// THE ONE RULE: a catchable survives the filter when EVERY field present in
// its "requires" block is satisfied. A field that is absent is not a
// restriction, so it always passes. That is what lets a fish entry be four
// lines long. (Design spec sections 4.1 and 5.1.)
//
// A fish that lives in more than one place can be fished differently in one
// of them: its "requires_at" block names a location and the fields that are
// different there (see requirementsAt below). Bluegill bite on a bare worm at
// the creek, and still do at Cypress River Bend, but a catfish there wants
// its bait on a bottom rig. (Angel, 2026-10-03.)
// ---------------------------------------------------------------------------

/**
 * The requirements a catchable has at one location: its own "requires"
 * block, with any field that location's "requires_at" entry names swapped
 * in. A field the location does not name stays as it is, and where a
 * catchable lives ("locations") can never be changed this way.
 *
 * Hands back the catchable's own requires object, untouched, whenever there
 * is nothing to swap in - most fish, most of the time - so the common case
 * costs nothing.
 */
function requirementsAt(catchable, locationId) {
    const requires = catchable ? catchable.requires : null;
    const byLocation = catchable ? catchable.requires_at : null;
    if (!byLocation || typeof byLocation !== "object" || !locationId) {
        return requires;
    }

    const changes = byLocation[locationId];
    if (!changes || typeof changes !== "object") {
        return requires;
    }

    const merged = Object.assign({}, requires || {});
    for (const fieldName of Object.keys(changes)) {
        if (fieldName === "locations" || fieldName.startsWith("_")) {
            continue;
        }
        merged[fieldName] = changes[fieldName];
    }
    return merged;
}

/**
 * One check per possible "requires" field.
 *
 * Each function is handed the required value from the fish and the flat
 * conditions object, and answers true or false.
 *
 * TO ADD A NEW KIND OF REQUIREMENT: add one entry here and one line to the
 * schema in schemas.js. Nothing else changes.
 */
const REQUIREMENT_CHECKS = {

    locations: function (requiredLocations, conditions) {
        return requiredLocations.includes(conditions.location);
    },

    depth: function (requiredDepths, conditions) {
        return requiredDepths.includes(conditions.depth);
    },

    time: function (requiredTimes, conditions) {
        return requiredTimes.includes(conditions.time);
    },

    weather: function (requiredWeather, conditions) {
        return requiredWeather.includes(conditions.weather);
    },

    seasons: function (requiredSeasons, conditions) {
        return requiredSeasons.includes(conditions.season);
    },

    // At least one tag has to match. The fish does not need every tag you are
    // presenting, it just needs to see something it wants to eat.
    bait_tags: function (requiredTags, conditions) {
        for (const tag of requiredTags) {
            if (conditions.tags.includes(tag)) {
                return true;
            }
        }
        return false;
    },

    // How the bait is fished - on the bottom, under a float, drifting with
    // the current, and so on. Only the rig's own tags count here
    // (conditions.rig_tags), never the bait's or lure's. It is checked on
    // top of bait_tags, not instead of it: a catfish that wants rig_tags
    // ["bottom"] and bait_tags ["stinkbait"] needs both a bottom rig AND
    // something smelly on it. At least one rig tag has to match.
    rig_tags: function (requiredTags, conditions) {
        const rigTags = Array.isArray(conditions.rig_tags) ? conditions.rig_tags : [];
        for (const tag of requiredTags) {
            if (rigTags.includes(tag)) {
                return true;
            }
        }
        return false;
    },

    // Skittish clear-water fish refuse thick visible line. Lower numbers are
    // less visible line, so the player's line must be at or under the limit.
    max_line_visibility: function (maximumAllowed, conditions) {
        return conditions.line_visibility <= maximumAllowed;
    },

    // IMPORTANT: min_line_lb deliberately does NOT filter anything out.
    //
    // Design spec section 4.1 says that if the line is too weak, the fish
    // "still bites but the line SNAPS during the fight". That is one of the
    // game's main discovery moments, so the fish has to stay in the pool and
    // get hooked. The snap itself is handled in game/cast.js.
    min_line_lb: function () {
        return true;
    }
};

/**
 * Explains a rod-too-small rejection.
 *
 * Not routed through describeFailure's requirementName switch below - the
 * comparison is against min_fish_lb, which lives on the ROD in filterCatchables'
 * own top-level pass, not in the fish's requires block, so it is not a
 * REQUIREMENT_CHECKS case at all (see the comment on that pass).
 */
function describeRodTooSmall(sizeCeiling, minFishLb) {
    return "your rod won't bother with anything under " + minFishLb
        + "lb, and this tops out around " + sizeCeiling + "lb";
}

/**
 * Explains in plain words why one requirement was not met.
 * Used by the debug panel so you can see why a fish is missing from the pool.
 */
function describeFailure(requirementName, requiredValue, conditions) {
    switch (requirementName) {
        case "locations":
            return "needs a different location (wants " + joinWithOr(requiredValue) + ")";
        case "depth":
            return "needs " + joinWithOr(requiredValue) + " water, you are at " + conditions.depth;
        case "time":
            return "only bites at " + joinWithOr(requiredValue) + ", it is " + conditions.time;
        case "weather":
            return "needs " + joinWithOr(requiredValue) + " weather, it is " + conditions.weather;
        case "seasons":
            return "only appears in " + joinWithOr(requiredValue) + ", it is " + conditions.season;
        case "bait_tags":
            return "wants " + joinWithOr(requiredValue) + " on the hook";
        case "rig_tags":
            return "wants it fished on a " + joinWithOr(requiredValue) + " rig";
        case "max_line_visibility":
            return "will not touch line this visible (needs " + requiredValue + " or lower, yours is "
                + conditions.line_visibility + ")";
        default:
            return "does not match " + requirementName;
    }
}

/**
 * STEP 2 OF THE CATCH ENGINE.
 *
 * Walks every catchable and keeps the ones whose requirements are all met.
 *
 * Returns:
 *   {
 *     possible: [ catchable, ... ],
 *     rejected: [ { catchable, reason }, ... ]   <- only used by the debug panel
 *   }
 */
function filterCatchables(allCatchables, conditions, collectReasons) {
    const possible = [];
    const rejected = [];

    const minFishLb = typeof conditions.min_fish_lb === "number" ? conditions.min_fish_lb : 0;

    for (const catchable of allCatchables) {

        // A rod that won't bother with small fish rejects a species outright
        // once its known maximum can't clear the bar - a hard pool filter, not
        // a reduced chance, and unlike everything in REQUIREMENT_CHECKS this
        // has to run whether or not "requires" is present at all (a fish with
        // an empty requires block, like stray_minnow, still owes a rod this
        // much). A catchable with no size_lb (junk, some special items) is
        // never touched by it - "absent means no restriction" still holds.
        const sizeCeiling = catchable.size_lb ? catchable.size_lb.max : null;
        if (typeof sizeCeiling === "number" && sizeCeiling < minFishLb) {
            if (collectReasons) {
                rejected.push({ catchable: catchable, reason: describeRodTooSmall(sizeCeiling, minFishLb) });
            }
            continue;
        }

        // No requires block at all means no restrictions at all. A fish that
        // is fished differently here gets this location's version.
        const requires = requirementsAt(catchable, conditions.location);
        if (!requires || typeof requires !== "object") {
            possible.push(catchable);
            continue;
        }

        let everyRequirementMet = true;
        let firstFailureReason = "";

        for (const requirementName of Object.keys(requires)) {
            // Notes to yourself in the JSON are skipped.
            if (requirementName.startsWith("_")) {
                continue;
            }

            const checkFunction = REQUIREMENT_CHECKS[requirementName];

            // An unknown requirement is ignored rather than treated as a
            // failure. (Design spec section 3, rule 3: unknown fields are
            // ignored, not errors.) The validator already listed it as a
            // possible typo, so it will not go unnoticed.
            if (!checkFunction) {
                continue;
            }

            const requiredValue = requires[requirementName];
            if (!checkFunction(requiredValue, conditions)) {
                everyRequirementMet = false;

                // Only build the sentence if somebody is going to read it.
                // describeFailure writes English, which means joining strings,
                // and at a few hundred catchables most of them are rejected on
                // every single cast. Writing an explanation for all of them and
                // then throwing it away was almost the entire cost of a cast.
                if (collectReasons) {
                    firstFailureReason = describeFailure(requirementName, requiredValue, conditions);
                }
                break;
            }
        }

        if (everyRequirementMet) {
            possible.push(catchable);
        } else if (collectReasons) {
            rejected.push({ catchable: catchable, reason: firstFailureReason });
        }
    }

    return { possible: possible, rejected: rejected };
}
