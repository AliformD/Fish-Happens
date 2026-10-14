// ---------------------------------------------------------------------------
// livewell-tank.js
// The tank at the top of the Livewell, where the fish you're carrying swim
// around (Angel, 2026-10-12). This file is the rules; the drawing is
// js/ui/view-livewell-tank.js.
//
// Every water can have a "tank_look" in locations.json: the colour of the
// water and the pieces on the bottom (rocks, kelp, coral and so on). Master
// a water - catch every fish it has, the same test as its title - and its
// tank look unlocks. Unlike a title, an unlocked look is saved, so it stays
// yours even if a new fish is added to that water later.
//
// A boat can have a tank look too (boats.json "tank_look"; the Fishing
// Yacht's, Angel 2026-10-13). That one is yours for as long as you own the
// boat, and isn't saved in "unlocked".
//
// gameState.tankLooks = { unlocked: [venue ids], chosen: venue or boat id or
// null, hidden: true when the player folded the tank away }.
// ---------------------------------------------------------------------------

/**
 * The saved tank block, repaired if it is missing or hand-edited into
 * something odd, so nothing below ever has to check.
 */
function getTankLookState(gameState) {
    let saved = gameState.tankLooks;
    if (typeof saved !== "object" || saved === null) {
        saved = {};
        gameState.tankLooks = saved;
    }
    if (!Array.isArray(saved.unlocked)) {
        saved.unlocked = [];
    }
    if (typeof saved.chosen !== "string") {
        saved.chosen = null;
    }
    saved.hidden = saved.hidden === true;
    return saved;
}

/**
 * Saves every water the player has mastered as an unlocked tank look.
 * Returns the venue ids that were newly unlocked by this call (usually
 * none). Safe to call as often as you like.
 */
function unlockMasteredTankLooks(store, gameState) {
    const saved = getTankLookState(gameState);
    const newlyUnlocked = [];
    for (const location of store.lists.locations) {
        if (!location.tank_look || saved.unlocked.includes(location.id)) {
            continue;
        }
        if (isVenueMastered(store, gameState, location.id)) {
            saved.unlocked.push(location.id);
            newlyUnlocked.push(location.id);
        }
    }
    return newlyUnlocked;
}

/**
 * Every water that has a tank look, in locations.json order, with whether
 * it is unlocked and how close the player is (caught of total).
 */
function listTankLooks(store, gameState) {
    unlockMasteredTankLooks(store, gameState);
    const saved = getTankLookState(gameState);
    const completion = computeCompletionByLocation(store, gameState);

    const waters = store.lists.locations
        .filter(function (location) { return isPlainTankLook(location.tank_look); })
        .map(function (location) {
            const row = completion.find(function (r) { return r.locationId === location.id; })
                || { total: 0, caught: 0 };
            return {
                locationId: location.id,
                name: location.name,
                look: location.tank_look,
                caught: row.caught,
                total: row.total,
                unlocked: saved.unlocked.includes(location.id),
                chosen: saved.chosen === location.id
            };
        });
    const boats = (store.lists.boats || [])
        .filter(function (boat) { return isPlainTankLook(boat.tank_look); })
        .map(function (boat) {
            return {
                locationId: boat.id,
                name: boat.name,
                look: boat.tank_look,
                boat: true,
                caught: 0,
                total: 0,
                unlocked: playerOwnsBoat(gameState, boat.id),
                chosen: saved.chosen === boat.id
            };
        });
    return waters.concat(boats);
}

/**
 * True when this id is a tank look the player can use right now: a water
 * they've mastered, or a boat with a look that they own.
 */
function tankLookIsUsable(store, gameState, lookId) {
    const owner = findById(store, lookId);
    if (!owner || !isPlainTankLook(owner.tank_look)) {
        return false;
    }
    if ((store.lists.boats || []).includes(owner)) {
        return playerOwnsBoat(gameState, lookId);
    }
    return getTankLookState(gameState).unlocked.includes(lookId);
}

function isPlainTankLook(look) {
    return typeof look === "object" && look !== null && !Array.isArray(look);
}

/**
 * Picks the tank look to show: a venue id, or null for the plain tank.
 * Refuses (returns false) a look that isn't unlocked.
 */
function chooseTankLook(store, gameState, locationId) {
    const saved = getTankLookState(gameState);
    if (locationId === null) {
        saved.chosen = null;
        return true;
    }
    if (!tankLookIsUsable(store, gameState, locationId)) {
        return false;
    }
    saved.chosen = locationId;
    return true;
}

/**
 * The tank look being shown, or null for the plain tank. A chosen look whose
 * water was removed from the content files, or whose boat was sold, falls
 * back to plain.
 */
function getChosenTankLook(store, gameState) {
    const saved = getTankLookState(gameState);
    if (saved.chosen === null) {
        return null;
    }
    if (!tankLookIsUsable(store, gameState, saved.chosen)) {
        return null;
    }
    const location = findById(store, saved.chosen);
    return { locationId: location.id, name: location.name, look: location.tank_look };
}

/**
 * How long a fish is drawn in the tank, in pixels for a tank 360 pixels
 * wide. Squeezed, so a 0.1 lb minnow and a 500 lb shark both fit: bigger
 * fish are bigger, but not 5,000 times bigger. A big one for its kind gets
 * up to a fifth extra, so a trophy stands out from its smaller cousins.
 */
function computeTankFishLength(catchable, sizeInPounds) {
    const pounds = typeof sizeInPounds === "number" && sizeInPounds > 0 ? sizeInPounds : 1;
    const range = catchable && catchable.size_lb;
    let withinSpecies = 0.5;
    if (range && typeof range.min === "number" && typeof range.max === "number" && range.max > range.min) {
        withinSpecies = Math.min(1, Math.max(0, (pounds - range.min) / (range.max - range.min)));
    }
    const length = (26 + 30 * Math.log10(1 + pounds)) * (0.9 + 0.2 * withinSpecies);
    return Math.min(150, Math.max(24, length));
}
