// ---------------------------------------------------------------------------
// bonuses.js
// Rotating sale bonuses. (Design spec 8.2.)
//
// About once an in-game day the market wants something different: bass, or
// rare fish, or saltwater, or trophies. Whatever it wants sells for one and a
// half to three times its usual price for most of the day. It only ever asks
// for a family, rarity or water type the player has already found.
//
// THIS IS THE SYSTEM THAT MAKES GEAR VARIETY MATTER. A bonus on a fish the
// player can already catch is a nice afternoon. A bonus on one they CANNOT
// currently reach is the strongest reason the game has to send them back to
// the tackle boxes. That is the whole point, and it is why the bonus is shown
// prominently rather than tucked away on a shop screen.
//
// Nothing here names a family, a rarity or a place. The targets are read out
// of the loaded content, so writing a new family into a fish file means bonuses
// start appearing for it with no code change.
// ---------------------------------------------------------------------------

const MINUTES_IN_A_GAME_DAY = 24 * 60;

/**
 * One number that always moves forward, however many days have passed.
 *
 * Comparing "day 4 at 23:50" with "day 5 at 00:10" is fiddly; comparing two
 * plain minute counts is not. Everything with a deadline uses this.
 */
function worldMinutesSinceStart(world) {
    return ((world.day - 1) * MINUTES_IN_A_GAME_DAY) + world.clockMinutes;
}

/**
 * Reads the bonus tuning block, with fallbacks.
 */
function getBonusConfig(store) {
    const config = store.gameConfig.bonuses || {};

    function range(fieldName, fallbackMinimum, fallbackMaximum) {
        const block = config[fieldName] || {};
        return {
            minimum: typeof block.min === "number" ? block.min : fallbackMinimum,
            maximum: typeof block.max === "number" ? block.max : fallbackMaximum
        };
    }

    return {
        rollEveryHours: range("roll_every_hours", 6, 10),
        howManyAtOnce: range("how_many_at_once", 1, 3),
        multiplier: range("multiplier", 1.5, 3.0),
        durationHours: range("duration_hours", 8, 24),
        kinds: Array.isArray(config.kinds) ? config.kinds : ["family", "rarity"],
        trophyMinimumFraction: typeof config.trophy_min_fraction === "number"
            ? config.trophy_min_fraction : 0.75,
        urgentBelowHours: typeof config.urgent_below_hours === "number"
            ? config.urgent_below_hours : 5
    };
}

// ---------------------------------------------------------------------------
// What a bonus can be about
// ---------------------------------------------------------------------------

/**
 * Every family that actually exists in the content.
 * Read from the catchables rather than a list written here, so a new family
 * starts showing up in bonuses on its own.
 */
function listFamiliesInContent(store) {
    const families = [];
    for (const catchable of store.lists.catchables) {
        if (catchable.type === "fish" && catchable.family && !families.includes(catchable.family)) {
            families.push(catchable.family);
        }
    }
    return families;
}

/**
 * Every rarity that at least one fish actually uses. A rarity nothing has
 * would make a bonus that can never pay out.
 */
function listRaritiesInContent(store) {
    const rarities = [];
    for (const catchable of store.lists.catchables) {
        if (catchable.type === "fish" && catchable.rarity && !rarities.includes(catchable.rarity)) {
            rarities.push(catchable.rarity);
        }
    }
    return rarities;
}

function listWaterTypesInContent(store) {
    const waterTypes = [];
    for (const location of store.lists.locations) {
        if (location.water_type && !waterTypes.includes(location.water_type)) {
            waterTypes.push(location.water_type);
        }
    }
    return waterTypes;
}

/**
 * The fish families and rarities the player has actually caught, and the
 * water types of the places they have unlocked. The market only ever asks
 * for something from these lists, so a player at the starter creek is never
 * told eels are in demand before they have ever seen an eel.
 *
 * With no gameState at all (a tool with no player) everything in the content
 * counts as found, which is how the market worked before.
 */
function listDiscoveredMarketTargets(store, gameState) {
    if (!gameState) {
        return {
            families: listFamiliesInContent(store),
            rarities: listRaritiesInContent(store),
            waterTypes: listWaterTypesInContent(store)
        };
    }

    const families = [];
    const rarities = [];
    for (const contentId of Object.keys(gameState.journal || {})) {
        const catchable = store.byId[contentId];
        if (!catchable || catchable.type !== "fish") {
            continue;
        }
        if (catchable.family && !families.includes(catchable.family)) {
            families.push(catchable.family);
        }
        if (catchable.rarity && !rarities.includes(catchable.rarity)) {
            rarities.push(catchable.rarity);
        }
    }

    const waterTypes = [];
    for (const location of store.lists.locations) {
        if (location.water_type && !waterTypes.includes(location.water_type)
            && isLocationUnlocked(store, gameState, location.id)) {
            waterTypes.push(location.water_type);
        }
    }

    return { families: families, rarities: rarities, waterTypes: waterTypes };
}

/**
 * Builds one bonus of a given kind, or null when there is nothing the player
 * has found yet that this kind of bonus could be about.
 */
function makeBonusOfKind(store, kind, multiplier, endsAtMinute, gameState) {
    let targetValue = null;
    let label = "";
    const discovered = listDiscoveredMarketTargets(store, gameState);

    if (kind === "family") {
        targetValue = pickOneFrom(discovered.families);
        if (targetValue === null) {
            return null;
        }
        label = capitaliseFirstLetter(readableId(targetValue)) + " are in demand";

    } else if (kind === "rarity") {
        targetValue = pickOneFrom(discovered.rarities);
        if (targetValue === null) {
            return null;
        }
        label = "Collectors want " + targetValue + " fish";

    } else if (kind === "water_type") {
        targetValue = pickOneFrom(discovered.waterTypes);
        if (targetValue === null) {
            return null;
        }
        label = capitaliseFirstLetter(targetValue) + " catches are wanted";

    } else if (kind === "trophy") {
        label = "Trophy catches only";

    } else {
        return null;
    }

    return {
        kind: kind,
        targetValue: targetValue,
        multiplier: multiplier,
        label: label,
        endsAtMinute: endsAtMinute
    };
}

/**
 * True once the player has pulled up at least one piece of junk - the market
 * never asks for something the player has not found yet.
 */
function hasCaughtAnyJunk(store, gameState) {
    if (!gameState) {
        return true;
    }
    for (const contentId of Object.keys(gameState.journal || {})) {
        const catchable = store.byId[contentId];
        if (catchable && catchable.type === "junk") {
            return true;
        }
    }
    return false;
}

/**
 * A rare clean-up drive: for a few hours, recyclers pay several times the
 * usual price for junk (Angel, 2026-09-27 - junk is a silly surprise, and
 * once in a while it should be a lucky one). Rolled each time the market
 * board changes, at bonuses.junk_drive.chance_per_board; with the board
 * turning over about once a day, 0.05 is roughly once every twenty in-game
 * days. Returns the bonus, or null when it did not come up this time.
 */
function makeJunkDrive(store, gameState, now) {
    const config = ((store.gameConfig || {}).bonuses || {}).junk_drive;
    if (!config || typeof config.chance_per_board !== "number" || config.chance_per_board <= 0) {
        return null;
    }
    if (!hasCaughtAnyJunk(store, gameState) || !chanceSucceeds(config.chance_per_board)) {
        return null;
    }

    const names = Array.isArray(config.names) && config.names.length > 0
        ? config.names : ["Clean Waters Drive"];
    const hours = typeof config.duration_hours === "number" ? config.duration_hours : 8;

    return {
        kind: "junk",
        targetValue: null,
        multiplier: typeof config.multiplier === "number" ? config.multiplier : 4,
        label: pickOneFrom(names) + ": recyclers are paying for junk",
        endsAtMinute: now + Math.round(hours * 60)
    };
}

// ---------------------------------------------------------------------------
// Does a bonus pay out on this catch?
// ---------------------------------------------------------------------------

/**
 * How far up its own size range a catch was. 0 is the smallest that species
 * gets, 1 is the biggest. Used by the trophy bonus.
 */
function fractionOfSizeRange(catchable, sizeInPounds) {
    const range = catchable.size_lb;

    if (!range || typeof range.min !== "number" || typeof range.max !== "number"
        || typeof sizeInPounds !== "number") {
        return 0;
    }

    const span = range.max - range.min;
    if (span <= 0) {
        return 0;
    }

    const fraction = (sizeInPounds - range.min) / span;
    return Math.max(0, Math.min(1, fraction));
}

/**
 * Whether one bonus applies to one caught thing.
 *
 * caughtItem carries what the catch remembered about itself - its size and
 * where it was landed - because a water_type bonus needs to know where it came
 * from, and the fish entry alone cannot say.
 */
function bonusAppliesTo(store, bonus, catchable, caughtItem) {
    if (!bonus || typeof bonus.multiplier !== "number") {
        return false;
    }

    if (bonus.kind === "family") {
        return catchable.family === bonus.targetValue;
    }

    if (bonus.kind === "rarity") {
        return catchable.rarity === bonus.targetValue;
    }

    if (bonus.kind === "water_type") {
        const location = findById(store, caughtItem ? caughtItem.caughtAtLocation : null);
        return location !== null && location.water_type === bonus.targetValue;
    }

    if (bonus.kind === "junk") {
        return catchable.type === "junk";
    }

    if (bonus.kind === "trophy") {
        const config = getBonusConfig(store);
        const fraction = fractionOfSizeRange(catchable, caughtItem ? caughtItem.sizeInPounds : null);
        return fraction >= config.trophyMinimumFraction;
    }

    return false;
}

// ---------------------------------------------------------------------------
// Keeping the board current
// ---------------------------------------------------------------------------

/**
 * Drops bonuses that have run out, and rolls a new set when the timer is up.
 *
 * Safe to call at any time. It is what fills the board in for a save written
 * before Phase 5 existed, and what keeps it turning over as the clock runs.
 */
function refreshBonuses(store, gameState) {
    const config = getBonusConfig(store);
    const now = worldMinutesSinceStart(gameState.world);

    if (!Array.isArray(gameState.activeBonuses)) {
        gameState.activeBonuses = [];
    }

    const expired = [];
    const stillRunning = [];

    for (const bonus of gameState.activeBonuses) {
        if (typeof bonus.endsAtMinute === "number" && bonus.endsAtMinute <= now) {
            expired.push(bonus);
        } else {
            stillRunning.push(bonus);
        }
    }
    gameState.activeBonuses = stillRunning;

    // Not time for a new set yet.
    if (typeof gameState.nextBonusRollMinute === "number" && gameState.nextBonusRollMinute > now) {
        return { expired: expired, arrived: [] };
    }

    // Roll a fresh board. The old one goes entirely - overlapping bonuses that
    // linger would make the countdown meaningless.
    const howMany = randomWholeNumber(config.howManyAtOnce.minimum, config.howManyAtOnce.maximum);
    const arrived = [];

    // Only the kinds that have something found to be about. A brand new
    // player has caught nothing yet, so they only see trophy or water wants.
    const usableKinds = config.kinds.filter(function (kind) {
        return makeBonusOfKind(store, kind, 1, now, gameState) !== null;
    });

    for (let index = 0; index < howMany && usableKinds.length > 0; index++) {
        const kind = pickOneFrom(usableKinds);

        const multiplier = Math.round(
            randomBetween(config.multiplier.minimum, config.multiplier.maximum) * 10) / 10;

        const durationHours = randomBetween(config.durationHours.minimum, config.durationHours.maximum);
        const endsAtMinute = now + Math.round(durationHours * 60);

        const bonus = makeBonusOfKind(store, kind, multiplier, endsAtMinute, gameState);

        // The content cannot support this kind of bonus at all - no families
        // written yet, say. Skip it rather than showing an empty demand.
        if (bonus === null) {
            continue;
        }

        // Showing the same demand twice on one board reads as a bug.
        let alreadyThere = false;
        for (const other of arrived) {
            if (other.kind === bonus.kind && other.targetValue === bonus.targetValue) {
                alreadyThere = true;
            }
        }

        if (!alreadyThere) {
            arrived.push(bonus);
        }
    }

    // Once in a long while the whole board is swapped for a clean-up drive
    // that pays well over the odds for junk (see makeJunkDrive).
    const junkDrive = makeJunkDrive(store, gameState, now);
    if (junkDrive !== null) {
        arrived.length = 0;
        arrived.push(junkDrive);
    }

    for (const bonus of arrived) {
        gameState.activeBonuses.push(bonus);
    }

    const nextRollHours = randomBetween(config.rollEveryHours.minimum, config.rollEveryHours.maximum);
    gameState.nextBonusRollMinute = now + Math.round(nextRollHours * 60);

    return { expired: expired, arrived: arrived };
}

/**
 * How much longer a bonus has, in whole in-game minutes.
 */
function minutesLeftOnBonus(gameState, bonus) {
    const now = worldMinutesSinceStart(gameState.world);
    const left = bonus.endsAtMinute - now;
    return left > 0 ? left : 0;
}

/**
 * True once a bonus has fewer hours left than urgent_below_hours - the cue
 * that a good deal is about to disappear, worth acting on now rather than
 * remembering for "next time".
 */
function isBonusUrgent(store, gameState, bonus) {
    const config = getBonusConfig(store);
    const minutesLeft = minutesLeftOnBonus(gameState, bonus);
    return minutesLeft > 0 && minutesLeft <= (config.urgentBelowHours * 60);
}

/**
 * "6h 20m left" - the countdown the spec asks to be shown prominently.
 */
function describeTimeLeft(gameState, bonus) {
    const minutes = minutesLeftOnBonus(gameState, bonus);

    if (minutes <= 0) {
        return "over";
    }

    const hours = Math.floor(minutes / 60);
    const leftoverMinutes = Math.floor(minutes % 60);

    if (hours === 0) {
        return leftoverMinutes + "m left";
    }
    return hours + "h " + leftoverMinutes + "m left";
}
