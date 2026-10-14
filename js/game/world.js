// ---------------------------------------------------------------------------
// world.js
// The clock, the calendar and the sky. (Design spec section 7.)
//
// This file keeps three plain words up to date on the world state - time,
// weather and season - because those three are what the catch engine filters
// on. The engine itself did not change one line for any of this: it still just
// reads gameState.world.time and compares it to a fish's requires block.
//
// That is the whole point of the code/content split. Weather became a real
// system, and the thing that consumes weather never noticed.
// ---------------------------------------------------------------------------

const MINUTES_IN_A_DAY = 24 * 60;

/**
 * Reads the world tuning block, with fallbacks so a half-written config never
 * stops the clock.
 */
function getWorldConfig(store) {
    const config = store.gameConfig.world || {};

    const minutesPerCast = config.minutes_per_cast || {};

    return {
        minutesPerCastMinimum: typeof minutesPerCast.min === "number" ? minutesPerCast.min : 12,
        minutesPerCastMaximum: typeof minutesPerCast.max === "number" ? minutesPerCast.max : 25,
        daysPerSeason: typeof config.days_per_season === "number" ? config.days_per_season : 15,
        timeBands: Array.isArray(config.time_bands) ? config.time_bands : []
    };
}

/**
 * Turns minutes-past-midnight into "14:35".
 */
function formatClock(clockMinutes) {
    const wrapped = ((clockMinutes % MINUTES_IN_A_DAY) + MINUTES_IN_A_DAY) % MINUTES_IN_A_DAY;
    const hours = Math.floor(wrapped / 60);
    const minutes = Math.floor(wrapped % 60);

    const paddedMinutes = minutes < 10 ? "0" + minutes : String(minutes);
    const paddedHours = hours < 10 ? "0" + hours : String(hours);

    return paddedHours + ":" + paddedMinutes;
}

/**
 * Which time band an hour falls in.
 *
 * Night wraps past midnight - it runs from 20:00 to 05:00 - so a band whose
 * from_hour is bigger than its to_hour is treated as wrapping.
 */
function findTimeBandForHour(store, hour) {
    const worldConfig = getWorldConfig(store);

    for (const band of worldConfig.timeBands) {
        const from = band.from_hour;
        const to = band.to_hour;

        const wrapsPastMidnight = from > to;

        if (wrapsPastMidnight) {
            if (hour >= from || hour < to) {
                return band.name;
            }
        } else if (hour >= from && hour < to) {
            return band.name;
        }
    }

    // Nothing matched, which the validator will already have complained about.
    // Return the first band rather than leaving the world with no time at all.
    return worldConfig.timeBands.length > 0 ? worldConfig.timeBands[0].name : null;
}

/**
 * The weather profile the current location uses.
 */
function findWeatherProfile(store, gameState) {
    const location = findById(store, gameState.world.location);

    if (location && location.weather_profile) {
        const profile = findById(store, location.weather_profile);
        if (profile) {
            return profile;
        }
    }

    // No profile named, or it does not exist. Fall back to the first one so the
    // sky still does something. The validator reports the missing reference.
    const allProfiles = store.lists.weatherProfiles;
    return allProfiles.length > 0 ? allProfiles[0] : null;
}

/**
 * Picks one key out of an odds block like { "clear": 70, "cloudy": 30 }.
 * The numbers are relative weights, exactly like a fish's weight field.
 * bagName (optional) rolls from that marble bag (js/util/random.js).
 */
function pickFromOdds(oddsBlock, weightAdjustments, bagName) {
    const names = Object.keys(oddsBlock || {});
    if (names.length === 0) {
        return null;
    }

    let total = 0;
    const weights = [];

    for (const name of names) {
        let weight = typeof oddsBlock[name] === "number" ? oddsBlock[name] : 0;

        if (weightAdjustments && typeof weightAdjustments[name] === "number") {
            weight = weight * weightAdjustments[name];
        }

        if (weight < 0) {
            weight = 0;
        }
        weights.push(weight);
        total += weight;
    }

    if (total <= 0) {
        return names[0];
    }

    let roll = (bagName ? randomFractionFromBag(bagName) : randomFraction()) * total;
    for (let index = 0; index < names.length; index++) {
        roll -= weights[index];
        if (roll < 0) {
            return names[index];
        }
    }

    return names[names.length - 1];
}

/**
 * LAYER 1 - what kind of day is this?
 * Rolled once, at the start of each day. (Design spec 7.2.)
 */
function rollDayType(profile) {
    if (!profile) {
        return null;
    }
    // From a marble bag (one per weather profile), so a run of five storm
    // days in a row can't happen by plain bad luck. The hour-by-hour sky
    // stays pure luck, so it still feels alive.
    return pickFromOdds(profile.day_type_odds, null, "weather_day:" + profile.id);
}

/**
 * Is an hour inside a window like "23:00 to 08:00"?
 *
 * A window whose start is later than its end wraps past midnight, the same way
 * the night time band does. Overnight fog needs this: it starts forming in the
 * late evening and burns off after sunrise, so its window straddles midnight.
 */
function isHourInsideWindow(hour, fromHour, toHour) {
    if (typeof fromHour !== "number" || typeof toHour !== "number") {
        return false;
    }
    if (fromHour <= toHour) {
        return hour >= fromHour && hour < toHour;
    }
    return hour >= fromHour || hour < toHour;
}

/**
 * LAYER 2 - what is the sky doing in this block of hours?
 *
 * Showers spike through the middle of the afternoon on anything but a clear
 * day, and fog only forms overnight.
 */
function rollWeatherBlock(profile, dayType, hour) {
    if (!profile) {
        return { state: null, intensity: 0 };
    }

    // Fog first, because it overrides whatever else the day was doing.
    const fogRule = profile.night_fog;
    if (fogRule && typeof fogRule.chance === "number") {
        if (isHourInsideWindow(hour, fogRule.from, fogRule.to) && chanceSucceeds(fogRule.chance)) {
            return { state: "fog", intensity: rollIntensity(profile, "fog") };
        }
    }

    const dayTypeBlock = (profile.day_types || {})[dayType];
    if (!dayTypeBlock || !dayTypeBlock.states) {
        return { state: null, intensity: 0 };
    }

    // Through the afternoon, wet states get a thumb on the scale.
    let adjustments = null;
    const afternoon = profile.afternoon_hours;
    const boost = dayTypeBlock.afternoon_rain_boost;

    if (afternoon && typeof boost === "number" && hour >= afternoon.from && hour < afternoon.to) {
        adjustments = { rain: boost, storm: boost };
    }

    const state = pickFromOdds(dayTypeBlock.states, adjustments);

    return { state: state, intensity: rollIntensity(profile, state) };
}

/**
 * How heavy the weather is, 0 to 3. Only used for flavour and for the readout -
 * fish filter on the state, not the intensity.
 */
function rollIntensity(profile, state) {
    const range = (profile.intensity || {})[state];

    if (!range || typeof range.min !== "number" || typeof range.max !== "number") {
        return 0;
    }
    return randomWholeNumber(range.min, range.max);
}

/**
 * Rolls a fresh weather block and records when it runs out.
 */
function startNewWeatherBlock(store, gameState) {
    const profile = findWeatherProfile(store, gameState);
    const world = gameState.world;

    const hour = Math.floor(world.clockMinutes / 60);
    const rolled = rollWeatherBlock(profile, world.dayType, hour);

    world.weather = rolled.state;
    world.weatherIntensity = rolled.intensity;

    const blockHours = (profile && typeof profile.block_hours === "number") ? profile.block_hours : 3;
    const blockLengthMinutes = blockHours * 60;

    // Blocks line up with the clock rather than with when you happened to cast,
    // so "the afternoon storm" lands at the same time every day.
    const blockNumber = Math.floor(world.clockMinutes / blockLengthMinutes);
    world.blockEndsAtMinutes = (blockNumber + 1) * blockLengthMinutes;
}

/**
 * Which season a given day falls in. (Design spec 7.3.)
 *
 * The calendar starts at whatever world_defaults.season says, so a game that
 * opens in summer runs summer, autumn, winter, spring. Deriving it from the day
 * number rather than counting it separately means the season can never drift
 * out of step with the calendar, however the save was made.
 */
function computeSeasonForDay(store, dayNumber) {
    const seasonNames = store.vocabulary.seasons || [];
    const worldConfig = getWorldConfig(store);

    if (seasonNames.length === 0 || worldConfig.daysPerSeason <= 0) {
        return null;
    }

    const startingSeason = (store.gameConfig.world_defaults || {}).season;
    let startingOffset = seasonNames.indexOf(startingSeason);
    if (startingOffset < 0) {
        startingOffset = 0;
    }

    const seasonsElapsed = Math.floor((dayNumber - 1) / worldConfig.daysPerSeason);
    return seasonNames[(startingOffset + seasonsElapsed) % seasonNames.length];
}

/**
 * Starts a brand new day: new day type, new weather, and possibly a new season.
 */
function startNewDay(store, gameState) {
    const world = gameState.world;
    const worldConfig = getWorldConfig(store);

    world.day += 1;

    const profile = findWeatherProfile(store, gameState);
    world.dayType = rollDayType(profile);

    world.season = computeSeasonForDay(store, world.day);

    startNewWeatherBlock(store, gameState);
}

/**
 * Makes sure the world state is current before anything reads it.
 *
 * Safe to call at any time. It is what fills in the weather for a save written
 * before Phase 3 existed, and what rolls a new block when one runs out.
 */
function refreshWorld(store, gameState) {
    const world = gameState.world;

    if (world.dayType === undefined || world.dayType === null) {
        const profile = findWeatherProfile(store, gameState);
        world.dayType = rollDayType(profile);
    }

    if (world.weather === null || world.weather === undefined
        || world.blockEndsAtMinutes === undefined || world.blockEndsAtMinutes === null
        || world.clockMinutes >= world.blockEndsAtMinutes) {
        startNewWeatherBlock(store, gameState);
    }

    world.time = findTimeBandForHour(store, Math.floor(world.clockMinutes / 60));

    const seasonForToday = computeSeasonForDay(store, world.day);
    if (seasonForToday !== null) {
        world.season = seasonForToday;
    }

    applyContentTestingOverrides(gameState);
    refreshBoatRental(gameState);
    refreshBoatOwnership(gameState, store);
}

/**
 * Holds time, weather or season at a chosen value.
 *
 * These are set from More > Place, time and weather (Developer mode) and
 * exist so that checking a fish that only bites on foggy summer nights does
 * not mean waiting for one. When
 * nothing is frozen this does nothing at all.
 */
function applyContentTestingOverrides(gameState) {
    if (gameState.frozenTime)    { gameState.world.time = gameState.frozenTime; }
    if (gameState.frozenWeather) { gameState.world.weather = gameState.frozenWeather; }
    if (gameState.frozenSeason)  { gameState.world.season = gameState.frozenSeason; }
}

/**
 * Pushes the clock forward after a cast, and rolls anything that has expired.
 *
 * Returns a short list of things worth telling the player about, so the Fish
 * screen can mention that the weather turned or a new season started.
 * (Design spec 7.1.)
 */
function advanceTimeAfterCast(store, gameState) {
    const worldConfig = getWorldConfig(store);
    const world = gameState.world;

    const seasonBefore = world.season;
    const weatherBefore = world.weather;
    const bandBefore = world.time;
    const rentalActiveBefore = isBoatRentalActive(world, world.location);

    const minutesPassed = randomWholeNumber(
        worldConfig.minutesPerCastMinimum, worldConfig.minutesPerCastMaximum);

    world.clockMinutes += minutesPassed;

    // Roll over as many days as the clock passed. It should only ever be one,
    // but a loop means a huge minutes_per_cast cannot break the calendar.
    while (world.clockMinutes >= MINUTES_IN_A_DAY) {
        world.clockMinutes -= MINUTES_IN_A_DAY;
        world.blockEndsAtMinutes = 0;

        // A one-line recap of the day just ended in the event log, when any
        // money moved in it. The full breakdown is behind the money pill.
        const recap = describeDayRecap(gameState, world.day);
        if (recap) {
            recordEvent(store, gameState, recap, "neutral");
        }

        startNewDay(store, gameState);
    }

    refreshWorld(store, gameState);

    // The market turns over on the same clock everything else does.
    const bonusChanges = refreshBonuses(store, gameState);

    const changes = [];

    for (const bonus of bonusChanges.arrived) {
        changes.push({
            kind: "bonus",
            text: bonus.label + " - " + bonus.multiplier + "x until further notice."
        });
    }

    if (world.season !== seasonBefore) {
        changes.push({ kind: "season", text: capitaliseFirstLetter(world.season) + " has arrived." });
    }
    if (world.time !== bandBefore) {
        changes.push({ kind: "time", text: "It is " + world.time + " now." });
    }
    if (rentalActiveBefore && !isBoatRentalActive(world, world.location)) {
        changes.push({ kind: "boat", text: "Your boat rental ran out with the night." });
    }
    if (world.weather !== weatherBefore) {
        // Weather with a mood (a storm, rain) says what it does to the fish.
        const mood = getWeatherMood(store, world.weather);
        changes.push({ kind: "weather", text: describeWeather(store, gameState) + "."
            + (mood && mood.note ? " " + mood.note : "") });
    }

    return changes;
}

/**
 * A readable sentence about the sky, for the Fish screen.
 */
function describeWeather(store, gameState) {
    const world = gameState.world;

    const intensityWords = {
        clear:  ["Clear", "Bright and clear", "Hazy sun", "Glaring"],
        cloudy: ["Overcast", "Grey", "Heavy cloud", "Black cloud"],
        rain:   ["Spitting", "Light rain", "Steady rain", "Torrential"],
        storm:  ["Thunder somewhere", "A storm coming", "Storming", "Violent storm"],
        fog:    ["Misty", "Fog on the water", "Thick fog", "You cannot see the far bank"]
    };

    const words = intensityWords[world.weather];
    if (!words) {
        return capitaliseFirstLetter(world.weather || "unknown weather");
    }

    const level = Math.max(0, Math.min(words.length - 1, world.weatherIntensity || 0));
    return words[level];
}

/**
 * Which day of the current season this is, for the readout.
 */
function describeSeasonProgress(store, gameState) {
    const worldConfig = getWorldConfig(store);
    if (worldConfig.daysPerSeason <= 0) {
        return "";
    }
    const dayOfSeason = ((gameState.world.day - 1) % worldConfig.daysPerSeason) + 1;
    return "day " + dayOfSeason + " of " + worldConfig.daysPerSeason;
}

// ---------------------------------------------------------------------------
// Locations
// ---------------------------------------------------------------------------

/**
 * Has this location been paid for? Anything free is always open.
 */
function isLocationUnlocked(store, gameState, locationId) {
    const location = findById(store, locationId);
    if (!location) {
        return false;
    }
    if (typeof location.unlock_cost === "number" && location.unlock_cost <= 0) {
        return true;
    }
    return (gameState.unlockedLocations || []).includes(locationId);
}

/**
 * The gateway location of a tier - the one marked "gateway": true in
 * locations.json - or null if that tier has none.
 */
function findTierGateway(store, tierName) {
    for (const place of store.lists.locations) {
        if (place.tier === tierName && place.gateway === true) {
            return place;
        }
    }
    return null;
}

/**
 * The place that has to be unlocked before this one can be, or null if
 * nothing stands in the way.
 *
 * Each tier has one gateway. The gateway is the big, expensive step into a
 * new tier, and it needs the gateway of the tier below it first. Every other
 * place in a tier needs that tier's own gateway first. So the way up is
 * always creek, then river, then lake, then ocean, and once you have made
 * it into a tier, the rest of it is cheap to open up.
 */
function findUnlockBlocker(store, gameState, location) {
    const tierLadder = store.vocabulary.location_tiers || [];

    let needed = null;
    if (location.gateway === true) {
        const tierBelow = tierLadder[tierLadder.indexOf(location.tier) - 1];
        needed = tierBelow ? findTierGateway(store, tierBelow) : null;
    } else {
        needed = findTierGateway(store, location.tier);
    }

    if (!needed || needed.id === location.id || isLocationUnlocked(store, gameState, needed.id)) {
        return null;
    }
    return needed;
}

/**
 * Buys a location. Returns a short message saying what happened.
 */
function unlockLocation(store, gameState, locationId) {
    const location = findById(store, locationId);

    if (!location) {
        return { ok: false, message: "There is no such place." };
    }
    if (isLocationUnlocked(store, gameState, locationId)) {
        return { ok: false, message: "You can already fish there." };
    }

    const blocker = findUnlockBlocker(store, gameState, location);
    if (blocker) {
        return { ok: false, message: "You need to unlock " + blocker.name + " first." };
    }

    const cost = typeof location.unlock_cost === "number" ? location.unlock_cost : 0;
    if (gameState.money < cost) {
        return {
            ok: false,
            message: "You need " + formatMoney(cost - gameState.money) + " more."
        };
    }

    gameState.money -= cost;
    recordMoney(gameState, "spent", "unlocks", cost);

    if (!Array.isArray(gameState.unlockedLocations)) {
        gameState.unlockedLocations = [];
    }
    gameState.unlockedLocations.push(locationId);

    recordEvent(store, gameState, "Opened up " + location.name + ".", "great");

    return { ok: true, message: location.name + " is now yours to fish." };
}

/**
 * What it costs to travel to this destination from wherever the player is
 * standing right now.
 *
 * Moving to your own location, or to a tier at or below your current one, is
 * always free - easier water you have already reached needs no toll to
 * revisit. Moving to a strictly higher tier charges that destination's own
 * travel_fee_up_tier, however many tiers the jump spans (one field, one
 * situation - creek straight to lake pays lake_pier's up-tier fee, not a sum
 * of every tier in between). A tier at the same rung pays
 * travel_fee_same_tier. (Roadmap 2, phase 26.)
 */
function computeTravelFee(store, gameState, destination) {
    const currentLocation = findById(store, gameState.world.location);
    if (!currentLocation || destination.id === currentLocation.id) {
        return 0;
    }

    const tierLadder = store.vocabulary.location_tiers || [];
    const currentRank = tierLadder.indexOf(currentLocation.tier);
    const destinationRank = tierLadder.indexOf(destination.tier);

    if (destinationRank > currentRank) {
        return typeof destination.travel_fee_up_tier === "number" ? destination.travel_fee_up_tier : 0;
    }
    if (destinationRank === currentRank) {
        return typeof destination.travel_fee_same_tier === "number" ? destination.travel_fee_same_tier : 0;
    }
    return 0;
}

/**
 * Moves to another location and re-rolls the sky, since a different place can
 * be under a completely different weather profile. Can now fail on money, the
 * same way every other spend in the game does.
 */
function travelToLocation(store, gameState, locationId) {
    if (!isLocationUnlocked(store, gameState, locationId)) {
        return { ok: false, message: "You have not opened up that place yet." };
    }

    const destination = findById(store, locationId);
    if (!destination) {
        return { ok: false, message: "There is no such place." };
    }

    const fee = computeTravelFee(store, gameState, destination);
    if (gameState.money < fee) {
        return {
            ok: false,
            message: "You need " + formatMoney(fee - gameState.money) + " more to travel there."
        };
    }

    gameState.money -= fee;
    recordMoney(gameState, "spent", "travel", fee);
    gameState.world.location = locationId;

    // The new place has its own weather profile, so the current block no longer
    // describes the sky above the player.
    gameState.world.blockEndsAtMinutes = 0;
    const profile = findWeatherProfile(store, gameState);
    gameState.world.dayType = rollDayType(profile);
    refreshWorld(store, gameState);

    const feeText = fee > 0 ? " for " + formatMoney(fee) : "";
    recordEvent(store, gameState, "Travelled to " + destination.name + feeText + ".", "neutral");

    return { ok: true, message: destination.name + " it is." };
}

// ---------------------------------------------------------------------------
// Boats
// ---------------------------------------------------------------------------

/**
 * Is a rented boat still good, right here, right now?
 *
 * A rental is scoped to one location. It lasts the rest of the day it was
 * rented and on through that night, running out at dawn the next morning
 * (rentBoat writes down exactly when, from boats.rental_ends_at_hour). It
 * never carries over to a new location. (Roadmap 2, phase 27; lasting through
 * the night is Angel's rule, 2026-10-03.)
 */
function isBoatRentalActive(worldState, locationId) {
    const rental = worldState.boatRental;
    if (!rental || rental.locationId !== locationId) {
        return false;
    }
    if (typeof rental.endsOnDay === "number") {
        const minutes = typeof worldState.clockMinutes === "number" ? worldState.clockMinutes : 0;
        return worldState.day < rental.endsOnDay
            || (worldState.day === rental.endsOnDay && minutes < rental.endsAtMinutes);
    }
    // A rental saved before it carried an end time lasts the day it was rented.
    return rental.day === worldState.day;
}

/**
 * How big a boat this far-out water needs. Each location names it per depth
 * in boat_size_needed (locations.json), e.g. { "mid": 4, "deep": 5 } on the
 * ocean; a boat-only depth it doesn't name needs the smallest boat, size 1.
 * (Angel, 2026-10-14.)
 */
function findBoatSizeNeeded(location, depth) {
    const sizes = location && location.boat_size_needed;
    return sizes && typeof sizes[depth] === "number" ? sizes[depth] : 1;
}

/**
 * The size of the boat under you right here: the boat you're in
 * (world.boatSize, from refreshBoatOwnership) or a rental here, whichever is
 * bigger. A rental remembers the size it rents as; one saved before rentals
 * had a size reaches everything, as it always did. ownsBoat on its own (old
 * tools and saves) still reaches everything too.
 */
function findBoatSizeHere(worldState, location) {
    let size = typeof worldState.boatSize === "number" ? worldState.boatSize : 0;
    if (worldState.ownsBoat === true && typeof worldState.boatSize !== "number") {
        size = Infinity;
    }
    if (location && isBoatRentalActive(worldState, location.id)) {
        const rented = worldState.boatRental.size;
        size = Math.max(size, typeof rented === "number" ? rented : Infinity);
    }
    return size;
}

/**
 * Which depths can actually be fished right now at this location.
 *
 * This and listBoatDepths below are the only functions in the game that know
 * boats exist. Everything downstream of them - findReachableDepths,
 * chooseDepth, depthFromCastPower - takes plain depth arrays and stays
 * entirely unaware of boats or rentals.
 * A boat-only (far-out) depth opens when the boat you're in, or a rental
 * here, is at least the size that water needs (findBoatSizeNeeded).
 */
function listFishableDepths(worldState, location) {
    if (!location || !Array.isArray(location.available_depths)) {
        return [];
    }

    const boatOnly = Array.isArray(location.boat_only_depths) ? location.boat_only_depths : [];
    if (boatOnly.length === 0) {
        return location.available_depths;
    }

    const boatSize = findBoatSizeHere(worldState, location);
    return location.available_depths.filter(function (depth) {
        return !boatOnly.includes(depth) || boatSize >= findBoatSizeNeeded(location, depth);
    });
}

/**
 * The boat-only depths the player is out on a boat over right now - empty
 * without a boat big enough. The boat takes you right over that water, so any
 * setup can fish it, whatever depths the rod reaches on its own (Angel,
 * 2026-10-03). Hand it to findReachableDepths, depthFromCastPower and friends
 * alongside listFishableDepths.
 */
function listBoatDepths(worldState, location) {
    if (!location || !Array.isArray(location.boat_only_depths)) {
        return [];
    }
    const boatSize = findBoatSizeHere(worldState, location);
    return location.boat_only_depths.filter(depth => boatSize >= findBoatSizeNeeded(location, depth));
}

/**
 * Can this boat be put in the water at this location? Each boat lists the
 * tiers it launches at (launch_tiers in boats.json): the raft goes anywhere,
 * the yacht only on the ocean. A boat with no list goes anywhere.
 */
function boatCanLaunchAt(boat, location) {
    if (!boat || !location) {
        return false;
    }
    return !Array.isArray(boat.launch_tiers) || boat.launch_tiers.includes(location.tier);
}

/**
 * The boat you are fishing from right here, for the picture on the water
 * (Angel, 2026-10-14: on a boat the game still showed you standing on the
 * shore). It is the boat you're in, or - when a rental puts you on bigger
 * water than that - a boat from boats.json the rental's size that can launch
 * here (the biggest one up to that size), so a lake rental looks like the
 * bass boat and an ocean one like the sport fisher. null on the shore.
 * Read from the data every time, so new or changed boats just work.
 */
function findBoatFishedFrom(store, gameState) {
    const world = gameState.world;
    const location = findById(store, world.location);
    const boats = (store.lists && store.lists.boats) || [];
    const owned = Array.isArray(gameState.boats) ? gameState.boats : [];
    const boarded = gameState.boardedBoat ? findById(store, gameState.boardedBoat) : null;
    const inBoat = boarded && owned.includes(boarded.id) && boatCanLaunchAt(boarded, location) ? boarded : null;
    if (!location || !isBoatRentalActive(world, location.id)) {
        return inBoat;
    }
    const rentedSize = typeof world.boatRental.size === "number" ? world.boatRental.size
        : findRentalBoatSize(store, location);
    if (inBoat && (inBoat.size || 1) >= rentedSize) {
        return inBoat;
    }
    const launchable = boats.filter(boat => boatCanLaunchAt(boat, location));
    const upToSize = launchable.filter(boat => (boat.size || 1) <= rentedSize)
        .sort((first, second) => (second.size || 1) - (first.size || 1));
    if (upToSize.length > 0) {
        return upToSize[0];
    }
    const smallest = launchable.slice().sort((first, second) => (first.size || 1) - (second.size || 1));
    return smallest[0] || inBoat;
}

// The sides of a boat you can fish from, going round clockwise from the
// front: the front (bow), the right side (starboard), the back (stern) and
// the left side (port). A boat lists the ones it has in boats.json "views";
// a boat without that list only has the front. (Angel, 2026-10-14: walk
// round the yacht and cast from any side, to make it worth saving up for.)
const BOAT_VIEWS = ["bow", "starboard", "stern", "port"];
const BOAT_VIEW_NAMES = { bow: "Front of the boat", starboard: "Right side", stern: "Back of the boat", port: "Left side" };

/**
 * The sides of this boat you can fish from, in order round the boat.
 * Always at least the front.
 */
function listBoatViews(boat) {
    const own = boat && Array.isArray(boat.views) ? boat.views : [];
    const views = BOAT_VIEWS.filter(view => own.includes(view));
    return views.includes("bow") ? views : ["bow"].concat(views);
}

/**
 * Which side of the boat you're fishing from right now: the one you picked
 * (gameState.boatView) if the boat you're on has it, else the front.
 * { boat, view, views } - boat is null on the shore.
 */
function findBoatView(store, gameState) {
    const boat = findBoatFishedFrom(store, gameState);
    const views = listBoatViews(boat);
    const view = views.includes(gameState.boatView) ? gameState.boatView : "bow";
    return { boat: boat, view: boat ? view : "bow", views: views };
}

/**
 * Walks round the boat one side (step 1 = clockwise, to the right; -1 = to
 * the left). Only a look: it changes nothing about what bites.
 */
function turnBoatView(store, gameState, step) {
    const here = findBoatView(store, gameState);
    if (!here.boat || here.views.length < 2) {
        return { ok: false, message: "There's only one side to fish from here." };
    }
    const at = here.views.indexOf(here.view);
    const next = here.views[(at + (step < 0 ? here.views.length - 1 : 1)) % here.views.length];
    gameState.boatView = next;
    return { ok: true, view: next, message: BOAT_VIEW_NAMES[next] + "." };
}

/**
 * Clears a rental the moment it stops applying. Called from refreshWorld, so
 * this is also what makes travelling end a rental for free: travelToLocation
 * already reassigns world.location before calling refreshWorld, so the
 * location check below does the rest with no special-casing there.
 */
function refreshBoatRental(gameState) {
    const world = gameState.world;
    if (world.boatRental && !isBoatRentalActive(world, world.location)) {
        world.boatRental = null;
    }
}

/**
 * Keeps world.ownsBoat and world.boatSize current from gameState.boats and the
 * boat you're in (gameState.boardedBoat). Kept on world itself, not just
 * derived wherever it is needed, so it rides along for free everywhere a
 * worldState gets copied for the catch engine (Object.assign({}, gameState.world,
 * {...}) - the same pattern that fixed boat rentals not applying inside the
 * catch engine). Called from refreshWorld, and after anything at the dock.
 *
 * - A save that has never picked a boat (boardedBoat missing, e.g. from
 *   before the dock existed) gets put in its biggest boat that fits here.
 * - A boat too big for this place stays behind: you're back on shore, and
 *   the dock lets you pick one that fits.
 */
function refreshBoatOwnership(gameState, store) {
    const world = gameState.world;
    const owned = Array.isArray(gameState.boats) ? gameState.boats : [];
    world.ownsBoat = owned.length > 0;

    if (!store) {
        world.boatSize = typeof world.boatSize === "number" ? world.boatSize : 0;
        return;
    }
    const location = findById(store, world.location);

    if (gameState.boardedBoat === undefined) {
        const fits = owned.map(id => findById(store, id))
            .filter(boat => boat && boatCanLaunchAt(boat, location))
            .sort((first, second) => (second.size || 0) - (first.size || 0));
        gameState.boardedBoat = fits.length > 0 ? fits[0].id : null;
    }

    const boat = gameState.boardedBoat ? findById(store, gameState.boardedBoat) : null;
    if (!boat || !owned.includes(boat.id) || !boatCanLaunchAt(boat, location)) {
        gameState.boardedBoat = null;
        world.boatSize = 0;
        return;
    }
    world.boatSize = typeof boat.size === "number" ? boat.size : 1;
}

/**
 * Does a rental here get you anywhere the boat you're in doesn't already?
 */
function rentalWouldHelp(store, gameState, location) {
    const boatOnly = Array.isArray(location.boat_only_depths) ? location.boat_only_depths : [];
    const rentSize = findRentalBoatSize(store, location);
    const mySize = typeof gameState.world.boatSize === "number" ? gameState.world.boatSize : 0;
    return boatOnly.some(depth => mySize < findBoatSizeNeeded(location, depth)
        && rentSize >= findBoatSizeNeeded(location, depth));
}

/**
 * The size a rental at this place counts as: boats.rental_size_by_tier in
 * game_config.json, or big enough for everything here when it isn't set.
 */
function findRentalBoatSize(store, location) {
    const bySize = ((store.gameConfig.boats || {}).rental_size_by_tier) || {};
    if (location && typeof bySize[location.tier] === "number") {
        return bySize[location.tier];
    }
    const needs = Object.values((location && location.boat_size_needed) || {});
    return needs.length > 0 ? Math.max.apply(null, needs) : 1;
}

/**
 * Rents today's boat at the current location. Same validate, cost-check,
 * deduct, recordEvent, return shape every other spend in the game uses.
 */
function rentBoat(store, gameState) {
    const world = gameState.world;
    const location = findById(store, world.location);

    if (!location || !Array.isArray(location.boat_only_depths) || location.boat_only_depths.length === 0) {
        return { ok: false, message: "There is nothing to rent a boat for here." };
    }

    if (!rentalWouldHelp(store, gameState, location)) {
        return { ok: false, message: "Your boat already gets you everywhere a rental would here." };
    }

    const boatConfig = store.gameConfig.boats || {};
    const rentableBands = Array.isArray(boatConfig.rentable_time_bands) ? boatConfig.rentable_time_bands : [];
    if (!rentableBands.includes(world.time)) {
        return { ok: false, message: "The boat dock is closed at this hour." };
    }

    if (isBoatRentalActive(world, location.id)) {
        return { ok: false, message: "You already have a boat here today." };
    }

    // A worn title for this venue takes a slice off (titles.js).
    const cost = computeBoatRentalCost(store, gameState, location).cost;
    if (gameState.money < cost) {
        return {
            ok: false,
            message: "You need " + formatMoney(cost - gameState.money) + " more."
        };
    }

    gameState.money -= cost;
    recordMoney(gameState, "spent", "boatRental", cost);
    // It runs out at dawn the next morning, after the night is over.
    const endsAtHour = typeof boatConfig.rental_ends_at_hour === "number" ? boatConfig.rental_ends_at_hour : 5;
    world.boatRental = { locationId: location.id, day: world.day, endsOnDay: world.day + 1, endsAtMinutes: endsAtHour * 60,
        size: findRentalBoatSize(store, location) };

    recordEvent(store, gameState, "Rented a boat at " + location.name + ".", "great");

    return { ok: true, message: "Boat rented until dawn tomorrow - any rod can fish the far-out water now." };
}
