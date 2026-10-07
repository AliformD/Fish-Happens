// ---------------------------------------------------------------------------
// bonuses.js
// Rotating sale bonuses. (Design spec 8.2.)
//
// Every twelve in-game hours the market wants something different: bass, or
// rare fish, or saltwater, or trophies, one species, one place, small fish.
// Whatever it wants sells for more than its usual price until the next change. It only ever asks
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
        multiplierByKind: config.multiplier_by_kind || {},
        durationHours: range("duration_hours", 8, 24),
        kinds: Array.isArray(config.kinds) ? config.kinds : ["family", "rarity"],
        trophyMinimumFraction: typeof config.trophy_min_fraction === "number"
            ? config.trophy_min_fraction : 0.75,
        panSizeMaximumFraction: typeof config.pan_size_max_fraction === "number"
            ? config.pan_size_max_fraction : 0.4,
        dietTags: config.diet_tags || { worm: "worms", minnow: "minnows", insect: "insects" },
        newcomerBelowCount: typeof config.newcomer_below_count === "number"
            ? config.newcomer_below_count : 5,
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
            waterTypes: listWaterTypesInContent(store),
            species: store.lists.catchables.filter(c => c.type === "fish").map(c => c.id),
            locations: store.lists.locations.map(location => location.id)
        };
    }

    const families = [];
    const rarities = [];
    const species = [];
    for (const contentId of Object.keys(gameState.journal || {})) {
        const catchable = store.byId[contentId];
        if (!catchable || catchable.type !== "fish") {
            continue;
        }
        species.push(catchable.id);
        if (catchable.family && !families.includes(catchable.family)) {
            families.push(catchable.family);
        }
        if (catchable.rarity && !rarities.includes(catchable.rarity)) {
            rarities.push(catchable.rarity);
        }
    }

    const waterTypes = [];
    const locations = [];
    for (const location of store.lists.locations) {
        if (!isLocationUnlocked(store, gameState, location.id)) {
            continue;
        }
        locations.push(location.id);
        if (location.water_type && !waterTypes.includes(location.water_type)) {
            waterTypes.push(location.water_type);
        }
    }

    return {
        families: families,
        rarities: rarities,
        waterTypes: waterTypes,
        species: species,
        locations: locations
    };
}

/**
 * Every value a fish lists for one of its requires fields, at any place -
 * its own "requires" plus each place's "requires_at" swap. A fish that only
 * takes worms at one spot still counts as a worm eater.
 */
function listRequirementValues(catchable, fieldName) {
    const values = [];
    const blocks = [catchable.requires || {}];
    for (const placeBlock of Object.values(catchable.requires_at || {})) {
        blocks.push(placeBlock || {});
    }
    for (const block of blocks) {
        for (const value of (Array.isArray(block[fieldName]) ? block[fieldName] : [])) {
            if (!values.includes(value)) {
                values.push(value);
            }
        }
    }
    return values;
}

/**
 * A weight that reads like a number a person would say: 3 lb, 15 lb, 40 lb.
 * Half of a species' biggest size, so a "fish over" want is reachable.
 */
function heavyweightThresholdFor(catchable) {
    const biggest = catchable.size_lb && typeof catchable.size_lb.max === "number" ? catchable.size_lb.max : 0;
    const half = biggest / 2;
    if (half < 1) {
        return null;
    }
    if (half < 10) {
        return Math.round(half);
    }
    if (half < 50) {
        return Math.round(half / 5) * 5;
    }
    return Math.round(half / 10) * 10;
}

/**
 * The extra want targets added in round 3 (Angel, 2026-10-04): depths, baits
 * and weights read from the species the player has caught (or every species,
 * with no player), so they never ask for something not found yet.
 */
function listExtraMarketTargets(store, speciesIds) {
    const config = getBonusConfig(store);
    const depths = [];
    const diets = [];
    const weights = [];

    for (const id of speciesIds) {
        const catchable = store.byId[id];
        if (!catchable) {
            continue;
        }
        for (const depth of listRequirementValues(catchable, "depth")) {
            if (!depths.includes(depth)) {
                depths.push(depth);
            }
        }
        for (const tag of listRequirementValues(catchable, "bait_tags")) {
            if (config.dietTags[tag] && !diets.includes(tag)) {
                diets.push(tag);
            }
        }
        const weight = heavyweightThresholdFor(catchable);
        if (weight !== null && !weights.includes(weight)) {
            weights.push(weight);
        }
    }

    return { depths: depths, diets: diets, weights: weights };
}

/**
 * The short name a want goes by on the board - "Bass are in demand",
 * "Trophy fish". Built from what the want is about rather than stored once,
 * so a name tidied up here (Angel, 2026-10-04: "Trophy catches only" made it
 * sound like nothing else would sell) reaches wants already on a saved board.
 */
function describeBonusLabel(store, bonus) {
    const target = bonus.targetValue;

    if (bonus.kind === "family") {
        return capitaliseFirstLetter(readableId(target)) + " are in demand";
    }
    if (bonus.kind === "rarity") {
        return "Collectors want " + target + " fish";
    }
    if (bonus.kind === "water_type") {
        return capitaliseFirstLetter(target) + " catches are wanted";
    }
    if (bonus.kind === "trophy") {
        return "Trophy fish";
    }
    if (bonus.kind === "species") {
        const catchable = store.byId[target];
        return "A chef wants " + (catchable ? catchable.name : readableId(target));
    }
    if (bonus.kind === "location") {
        const location = findById(store, target);
        return "Fish from " + (location ? location.name : readableId(target));
    }
    if (bonus.kind === "pan_size") {
        return "Pan-size fish";
    }
    if (bonus.kind === "depth") {
        return capitaliseFirstLetter(target === "mid" ? "mid-water" : target + " water") + " fish";
    }
    if (bonus.kind === "diet") {
        const words = getBonusConfig(store).dietTags[target] || readableId(target);
        return "Fish that eat " + words;
    }
    if (bonus.kind === "heavyweight") {
        return "Fish over " + target + " lb";
    }
    if (bonus.kind === "newcomer") {
        return "Something new";
    }
    return bonus.label || "";
}

/**
 * A few names from a list, "a, b, c and 2 more", for the explanations below.
 */
function listSomeNames(names, howMany) {
    if (names.length === 0) {
        return "";
    }
    const shown = names.slice(0, howMany);
    const extra = names.length - shown.length;
    if (extra > 0) {
        return shown.join(", ") + " and " + extra + " more";
    }
    if (shown.length === 1) {
        return shown[0];
    }
    return shown.slice(0, -1).join(", ") + " and " + shown[shown.length - 1];
}

/**
 * What a want is actually asking for, in plain words - the text that pops up
 * when the player hovers or taps a want on the board (Angel, 2026-10-04).
 * Always ends by saying everything else still sells as normal, because a want
 * is a bonus on top, never a rule about what can be sold.
 */
function describeBonusDetails(store, gameState, bonus) {
    const pays = " sells for x" + bonus.multiplier + ".";
    const config = getBonusConfig(store);
    let text = "";

    if (bonus.kind === "family") {
        const known = Object.keys((gameState && gameState.journal) || {})
            .map(id => store.byId[id])
            .filter(c => c && c.type === "fish" && c.family === bonus.targetValue)
            .map(c => c.name);
        text = "Any " + readableId(bonus.targetValue) + pays;
        if (known.length > 0) {
            text += " You have caught: " + listSomeNames(known, 5) + ".";
        }

    } else if (bonus.kind === "rarity") {
        text = "Any " + bonus.targetValue + " fish" + pays;

    } else if (bonus.kind === "water_type") {
        const places = store.lists.locations
            .filter(l => l.water_type === bonus.targetValue
                && (!gameState || isLocationUnlocked(store, gameState, l.id)))
            .map(l => l.name);
        text = "Any fish caught in " + bonus.targetValue + pays;
        if (places.length > 0) {
            text += " Spots: " + listSomeNames(places, 5) + ".";
        }

    } else if (bonus.kind === "trophy") {
        const topPercent = Math.round((1 - config.trophyMinimumFraction) * 100);
        text = "Any fish in the biggest " + topPercent + "% for its species" + pays;

    } else if (bonus.kind === "pan_size") {
        const bottomPercent = Math.round(config.panSizeMaximumFraction * 100);
        text = "Any fish in the smallest " + bottomPercent + "% for its species" + pays;

    } else if (bonus.kind === "species") {
        const catchable = store.byId[bonus.targetValue];
        text = "Any " + (catchable ? catchable.name : readableId(bonus.targetValue)) + pays;

    } else if (bonus.kind === "location") {
        const location = findById(store, bonus.targetValue);
        text = "Any fish caught at " + (location ? location.name : readableId(bonus.targetValue)) + pays;

    } else if (bonus.kind === "depth") {
        text = "Any fish that lives in " + (bonus.targetValue === "mid" ? "mid" : bonus.targetValue)
            + " water" + pays;

    } else if (bonus.kind === "diet") {
        text = "Any fish that bites on " + (config.dietTags[bonus.targetValue] || readableId(bonus.targetValue)) + pays;

    } else if (bonus.kind === "heavyweight") {
        text = "Any fish weighing " + bonus.targetValue + " lb or more" + pays;

    } else if (bonus.kind === "newcomer") {
        text = "Any species you have caught fewer than " + config.newcomerBelowCount + " times" + pays;

    } else if (bonus.kind === "junk") {
        text = "Any junk" + pays;
    }

    return text + " Everything else sells at its normal price.";
}

/**
 * Builds one bonus of a given kind, or null when there is nothing the player
 * has found yet that this kind of bonus could be about.
 *
 * avoidKeys lists "kind|target" pairs the board just had, so the same want is
 * not picked twice in a row when there is anything else to pick.
 */
function makeBonusOfKind(store, kind, multiplier, endsAtMinute, gameState, avoidKeys) {
    const discovered = listDiscoveredMarketTargets(store, gameState);
    const extra = listExtraMarketTargets(store, discovered.species);
    const choicesByKind = {
        family: discovered.families,
        rarity: discovered.rarities,
        water_type: discovered.waterTypes,
        species: discovered.species,
        location: discovered.locations,
        trophy: [null],
        pan_size: [null],
        depth: extra.depths,
        diet: extra.diets,
        heavyweight: extra.weights,
        newcomer: discovered.species.length > 0 ? [null] : []
    };

    const choices = choicesByKind[kind];
    if (!choices || choices.length === 0) {
        return null;
    }

    const fresh = choices.filter(choice => !(avoidKeys || []).includes(kind + "|" + choice));
    const targetValue = pickOneFrom(fresh.length > 0 ? fresh : choices);

    const bonus = {
        kind: kind,
        targetValue: targetValue,
        multiplier: multiplier,
        label: "",
        endsAtMinute: endsAtMinute
    };
    bonus.label = describeBonusLabel(store, bonus);
    return bonus;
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
    if (!hasCaughtAnyJunk(store, gameState) || !chanceSucceedsFromBag("junk_drive", config.chance_per_board)) {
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
 * from, and the fish entry alone cannot say. gameStateForNewcomer is only
 * needed by the "Something new" want, which reads the journal's catch count.
 */
function bonusAppliesTo(store, bonus, catchable, caughtItem, gameStateForNewcomer) {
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

    if (bonus.kind === "species") {
        return catchable.id === bonus.targetValue;
    }

    if (bonus.kind === "location") {
        return catchable.type === "fish" && caughtItem !== null && caughtItem !== undefined
            && caughtItem.caughtAtLocation === bonus.targetValue;
    }

    if (bonus.kind === "depth") {
        return catchable.type === "fish" && listRequirementValues(catchable, "depth").includes(bonus.targetValue);
    }

    if (bonus.kind === "diet") {
        return catchable.type === "fish" && listRequirementValues(catchable, "bait_tags").includes(bonus.targetValue);
    }

    if (bonus.kind === "heavyweight") {
        return catchable.type === "fish" && caughtItem !== null && caughtItem !== undefined
            && typeof caughtItem.sizeInPounds === "number" && caughtItem.sizeInPounds >= bonus.targetValue;
    }

    if (bonus.kind === "newcomer") {
        if (catchable.type !== "fish") {
            return false;
        }
        const entry = gameStateForNewcomer ? (gameStateForNewcomer.journal || {})[catchable.id] : null;
        const count = entry && typeof entry.count === "number" ? entry.count : 0;
        return count < getBonusConfig(store).newcomerBelowCount;
    }

    if (bonus.kind === "pan_size") {
        if (catchable.type !== "fish" || !caughtItem || typeof caughtItem.sizeInPounds !== "number") {
            return false;
        }
        const config = getBonusConfig(store);
        return fractionOfSizeRange(catchable, caughtItem.sizeInPounds) <= config.panSizeMaximumFraction;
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

    // A board saved under an older name ("Trophy catches only") reads the
    // current one, so a tidied-up name reaches saves already in play.
    for (const bonus of gameState.activeBonuses) {
        bonus.label = describeBonusLabel(store, bonus);
    }

    // A save from when the market turned over about once a day can have its
    // next change booked further out than the board now ever waits.
    const longestWaitMinutes = Math.round(config.rollEveryHours.maximum * 60);
    if (typeof gameState.nextBonusRollMinute === "number"
        && gameState.nextBonusRollMinute > now + longestWaitMinutes) {
        gameState.nextBonusRollMinute = now + longestWaitMinutes;
    }

    // Not time for a new set yet - unless the board has gone empty. There
    // should always be a want up (Angel, 2026-10-04): an old save whose want
    // ran out before its next change, or a junk drive shorter than the
    // 12-hour cycle, used to leave the board blank for hours.
    if (typeof gameState.nextBonusRollMinute === "number" && gameState.nextBonusRollMinute > now
        && gameState.activeBonuses.length > 0) {
        return { expired: expired, arrived: [] };
    }

    // Roll a fresh board. The old one goes entirely - overlapping bonuses that
    // linger would make the countdown meaningless.
    const previousKeys = gameState.activeBonuses.concat(expired)
        .map(bonus => bonus.kind + "|" + bonus.targetValue);
    const previousKinds = gameState.activeBonuses.concat(expired).map(bonus => bonus.kind);
    for (const bonus of gameState.activeBonuses) {
        expired.push(bonus);
    }
    gameState.activeBonuses = [];

    const howMany = randomWholeNumber(config.howManyAtOnce.minimum, config.howManyAtOnce.maximum);
    const arrived = [];

    // Only the kinds that have something found to be about. A brand new
    // player has caught nothing yet, so they only see the wants that are
    // about size or where a fish was caught.
    const usableKinds = config.kinds.filter(function (kind) {
        return makeBonusOfKind(store, kind, 1, now, gameState) !== null;
    });

    // The same kind of want twice in a row felt like the market never
    // changed (Angel, 2026-10-04), so the last board's kinds sit out this
    // roll whenever anything else is available.
    const freshKinds = usableKinds.filter(kind => !previousKinds.includes(kind));
    const kindsToPickFrom = freshKinds.length > 0 ? freshKinds : usableKinds;

    for (let index = 0; index < howMany && kindsToPickFrom.length > 0; index++) {
        const kind = pickOneFrom(kindsToPickFrom);

        // Wants that cover nearly everything the player catches (a water
        // type, a place) pay less than narrow ones, or an always-on board
        // would simply be a raise. multiplier_by_kind in game_config.
        const kindRange = config.multiplierByKind[kind] || {};
        const lowest = typeof kindRange.min === "number" ? kindRange.min : config.multiplier.minimum;
        const highest = typeof kindRange.max === "number" ? kindRange.max : config.multiplier.maximum;
        const multiplier = Math.round(randomBetween(lowest, highest) * 10) / 10;

        const durationHours = randomBetween(config.durationHours.minimum, config.durationHours.maximum);
        const endsAtMinute = now + Math.round(durationHours * 60);

        const bonus = makeBonusOfKind(store, kind, multiplier, endsAtMinute, gameState,
            previousKeys.concat(arrived.map(other => other.kind + "|" + other.targetValue)));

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
