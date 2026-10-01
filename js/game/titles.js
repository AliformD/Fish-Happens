// ---------------------------------------------------------------------------
// titles.js
// Venue titles (Angel, 2026-10-01).
//
// Catch every fish a venue offers and you earn that venue's title - the same
// "every fish caught" test as venue mastery (isVenueMastered in journal.js),
// so nothing new is saved to earn one. The player wears ONE title at a time
// (gameState.equippedTitle holds its venue id) and can swap for free. A
// title only pays off at its own venue:
//
//   - fish caught at that venue sell for a little more while it is worn
//   - boat rentals there, and boats bought while you are there, cost less
//
// The numbers live in the "titles" block of game_config.json. The title's
// wording is the venue's own "title" field in locations.json.
// ---------------------------------------------------------------------------

/**
 * The titles block from game_config.json, with fallbacks.
 */
function getTitleConfig(store) {
    const config = (store.gameConfig || {}).titles || {};
    function numberOr(value, fallback) {
        return typeof value === "number" ? value : fallback;
    }
    return {
        sellBonus: numberOr(config.sell_bonus, 0.02),
        boatRentalDiscount: numberOr(config.boat_rental_discount, 0.10),
        boatPurchaseDiscount: numberOr(config.boat_purchase_discount, 0.10)
    };
}

/**
 * The words on a venue's title placard. A venue with no "title" written in
 * locations.json still gets one, built from its name.
 */
function describeTitleName(location) {
    if (!location) {
        return "";
    }
    if (typeof location.title === "string" && location.title.length > 0) {
        return location.title;
    }
    return "Master of " + location.name;
}

/**
 * Every venue's title, in the same order as locations.json (creek first,
 * ocean last), with whether the player has earned it and how close they are.
 */
function listTitles(store, gameState) {
    const completion = computeCompletionByLocation(store, gameState);

    return store.lists.locations.map(function (location) {
        const row = completion.find(function (r) { return r.locationId === location.id; })
            || { total: 0, caught: 0 };
        return {
            locationId: location.id,
            location: location,
            title: describeTitleName(location),
            caught: row.caught,
            total: row.total,
            earned: row.total > 0 && row.caught >= row.total,
            equipped: gameState.equippedTitle === location.id
        };
    });
}

function hasEarnedTitle(store, gameState, locationId) {
    return isVenueMastered(store, gameState, locationId);
}

/**
 * The venue id of the title being worn, or null. A title somehow worn but
 * not earned (a hand-edited save, or content that grew a new fish) counts as
 * not worn, so it never pays out by mistake.
 */
function getEquippedTitleLocation(store, gameState) {
    const locationId = gameState.equippedTitle;
    if (typeof locationId !== "string" || !findById(store, locationId)) {
        return null;
    }
    return hasEarnedTitle(store, gameState, locationId) ? locationId : null;
}

/**
 * True when the worn title belongs to the venue the player is at right now.
 */
function isTitleActiveHere(store, gameState) {
    const locationId = getEquippedTitleLocation(store, gameState);
    return locationId !== null && gameState.world && gameState.world.location === locationId;
}

/**
 * Puts a title on (or takes it off, with locationId null). Free, any time.
 * Returns { ok, message }.
 */
function equipTitle(store, gameState, locationId) {
    if (locationId === null) {
        gameState.equippedTitle = null;
        return { ok: true, message: "Title taken off." };
    }

    const location = findById(store, locationId);
    if (!location) {
        return { ok: false, message: "There is no such place." };
    }
    if (!hasEarnedTitle(store, gameState, locationId)) {
        return { ok: false, message: "Catch every fish at " + location.name + " to earn this title." };
    }

    gameState.equippedTitle = locationId;
    return { ok: true, message: "You're now wearing \"" + describeTitleName(location) + "\"." };
}

/**
 * The sell-price row a worn title adds to one catch, or null. It pays on
 * fish caught at the title's own venue - wear the Lake Erie title and sell
 * your Lake Erie catch.
 */
function computeTitleSellBonus(store, gameState, catchable, caughtItem) {
    if (!catchable || catchable.type !== "fish" || !caughtItem) {
        return null;
    }
    const locationId = getEquippedTitleLocation(store, gameState);
    if (locationId === null || caughtItem.caughtAtLocation !== locationId) {
        return null;
    }
    const bonus = getTitleConfig(store).sellBonus;
    if (bonus <= 0) {
        return null;
    }
    return { label: "Title: " + describeTitleName(findById(store, locationId)), multiplier: 1 + bonus };
}

/**
 * What renting a boat here costs today, after a worn title's discount.
 * Returns { cost, fullCost, discounted }.
 */
function computeBoatRentalCost(store, gameState, location) {
    const fullCost = location && typeof location.boat_rental_cost === "number" ? location.boat_rental_cost : 0;
    const discount = location && isTitleActiveHere(store, gameState) && gameState.world.location === location.id
        ? getTitleConfig(store).boatRentalDiscount : 0;
    const cost = Math.round(fullCost * (1 - discount));
    return { cost: cost, fullCost: fullCost, discounted: cost < fullCost };
}

/**
 * What a boat costs to buy right now, after a worn title's discount - the
 * title has to be the one for the venue the player is standing at.
 * Returns { cost, fullCost, discounted }.
 */
function computeBoatPurchaseCost(store, gameState, boat) {
    const fullCost = boat && typeof boat.cost === "number" ? boat.cost : 0;
    const discount = isTitleActiveHere(store, gameState) ? getTitleConfig(store).boatPurchaseDiscount : 0;
    const cost = Math.round(fullCost * (1 - discount));
    return { cost: cost, fullCost: fullCost, discounted: cost < fullCost };
}
