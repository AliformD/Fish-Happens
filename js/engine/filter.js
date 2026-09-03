// ---------------------------------------------------------------------------
// filter.js
// Step 2 of the catch engine: decide which catchables are possible right now.
//
// THE ONE RULE: a catchable survives the filter when EVERY field present in
// its "requires" block is satisfied. A field that is absent is not a
// restriction, so it always passes. That is what lets a fish entry be four
// lines long. (Design spec sections 4.1 and 5.1.)
// ---------------------------------------------------------------------------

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
 * Joins a list into readable English: "worm", "worm or minnow",
 * "worm, minnow or shrimp". Used only for the explanation messages.
 */
function joinWithOr(items) {
    if (items.length === 0) {
        return "nothing";
    }
    if (items.length === 1) {
        return String(items[0]);
    }
    const allButLast = items.slice(0, items.length - 1);
    const last = items[items.length - 1];
    return allButLast.join(", ") + " or " + last;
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
export function filterCatchables(allCatchables, conditions, collectReasons) {
    const possible = [];
    const rejected = [];

    for (const catchable of allCatchables) {

        // No requires block at all means no restrictions at all.
        const requires = catchable.requires;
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
                firstFailureReason = describeFailure(requirementName, requiredValue, conditions);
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
