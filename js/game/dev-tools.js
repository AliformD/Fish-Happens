// ---------------------------------------------------------------------------
// dev-tools.js
// The rules behind Developer mode's testing tools (Angel, 2026-10-08): move
// to any place, set the clock and the sky, pick what the market wants, add
// and remove gear, set the money, and step a fish's Journal card up or down.
//
// These are for testing the game after a change, not for playing it. The
// buttons that call them only exist in Developer mode (drawDevTestingTools
// in js/ui/view-dev-tools.js), so a player never reaches any of this.
//
// Two rules every tool here keeps:
// - Nothing draws from the marble bags (js/util/random.js). Anything random
//   a tool needs (a new sky, a new market board) is rolled as plain luck, so
//   testing never uses up or skews the bags a real game is drawing from.
// - Money set here is NOT written to the money book (ledger.js). It was not
//   earned or spent in play, and showing it there would make the day's
//   totals meaningless for checking the economy.
// ---------------------------------------------------------------------------

/**
 * Runs some work with the marble bags put aside, so every roll inside it is
 * plain luck, then hands the bags back exactly as they were.
 */
function withoutMarbleBags(work) {
    const before = useMarbleBags(null, null);
    try {
        return work();
    } finally {
        useMarbleBags(before.bags, before.config);
    }
}

// ---------------------------------------------------------------------------
// Place, time of day and weather
// ---------------------------------------------------------------------------

/**
 * Moves straight to any place - free, and whether it has been unlocked or
 * not. It does not unlock it, so the Travel list still shows what the player
 * has really paid for. A boat rental ends, the same as real travel.
 */
function devMoveToLocation(store, gameState, locationId) {
    const destination = findById(store, locationId);
    if (!destination || destination._storeName !== "locations") {
        return { ok: false, message: "There is no such place." };
    }

    gameState.world.location = locationId;

    // A new place can have a different weather profile, so it gets its own
    // kind of day and a new sky - rolled as plain luck, not from the bag.
    withoutMarbleBags(function () {
        gameState.world.blockEndsAtMinutes = 0;
        gameState.world.dayType = rollDayType(findWeatherProfile(store, gameState));
        refreshWorld(store, gameState);
    });

    return { ok: true, message: "Moved to " + destination.name + "." };
}

/**
 * Sets the clock to the start of a time band ("dawn", "night"...), on the
 * same day. The sky gets a fresh weather block for the new hour.
 */
function devSetTimeOfDay(store, gameState, bandName) {
    const band = getWorldConfig(store).timeBands.find(b => b.name === bandName);
    if (!band) {
        return { ok: false, message: "There is no such time of day." };
    }

    gameState.world.clockMinutes = band.from_hour * 60;
    withoutMarbleBags(function () {
        gameState.world.blockEndsAtMinutes = 0;
        refreshWorld(store, gameState);

        // Jumping ahead can run a want out, the same as fishing up to that
        // hour would, so the board catches up (and is never left empty).
        refreshBonuses(store, gameState);
    });

    return { ok: true, message: "It is " + formatClock(gameState.world.clockMinutes) + " now." };
}

/**
 * Changes the weather right now. It stays until the current weather block
 * runs out (a few in-game hours), then the sky goes back to rolling on its
 * own. Use the Hold setting to keep it there for good.
 */
function devSetWeatherNow(store, gameState, weatherState) {
    if (!(store.vocabulary.weather_states || []).includes(weatherState)) {
        return { ok: false, message: "There is no such weather." };
    }

    gameState.world.weather = weatherState;
    gameState.world.weatherIntensity = rollIntensity(findWeatherProfile(store, gameState), weatherState);
    return { ok: true, message: describeWeather(store, gameState) + "." };
}

// ---------------------------------------------------------------------------
// Market wants
// ---------------------------------------------------------------------------

/**
 * Every kind of want the market can show, including the rare junk drive.
 */
function devListWantKinds(store) {
    const kinds = getBonusConfig(store).kinds.slice();
    kinds.push("junk");
    return kinds;
}

/**
 * Everything a want of this kind could be about - from all the content, not
 * just what the player has found, so any want can be tested. Kinds with no
 * target (trophy, pan size, something new, junk) give one null choice.
 * Returns [{ value, label }].
 */
function devListWantTargets(store, kind) {
    const everything = listDiscoveredMarketTargets(store, null);
    const extra = listExtraMarketTargets(store, everything.species);

    function named(ids) {
        return ids.map(function (id) {
            const entry = findById(store, id);
            return { value: id, label: entry && entry.name ? entry.name : capitaliseFirstLetter(readableId(id)) };
        });
    }
    function plain(values) {
        return values.map(value => ({ value: value, label: capitaliseFirstLetter(readableId(String(value))) }));
    }

    if (kind === "family")      { return plain(everything.families); }
    if (kind === "rarity")      { return plain(everything.rarities); }
    if (kind === "water_type")  { return plain(everything.waterTypes); }
    if (kind === "species")     { return named(everything.species); }
    if (kind === "location")    { return named(everything.locations); }
    if (kind === "depth")       { return plain(extra.depths); }
    if (kind === "diet")        { return plain(extra.diets); }
    if (kind === "heavyweight") {
        return extra.weights.slice().sort((a, b) => a - b)
            .map(weight => ({ value: weight, label: weight + " lb" }));
    }
    return [{ value: null, label: "(nothing to pick)" }];
}

/**
 * The multiplier a want of this kind would usually get - the middle of its
 * range in game_config, rounded to one decimal.
 */
function devTypicalWantMultiplier(store, kind) {
    if (kind === "junk") {
        const drive = (store.gameConfig.bonuses || {}).junk_drive || {};
        return typeof drive.multiplier === "number" ? drive.multiplier : 4;
    }
    const config = getBonusConfig(store);
    const range = config.multiplierByKind[kind] || {};
    const lowest = typeof range.min === "number" ? range.min : config.multiplier.minimum;
    const highest = typeof range.max === "number" ? range.max : config.multiplier.maximum;
    return Math.round(((lowest + highest) / 2) * 10) / 10;
}

/**
 * Puts one want on the board, for the usual 12 hours. The board's next
 * change is pushed back to match, so the want is not wiped out early.
 */
function devAddWant(store, gameState, kind, targetValue, multiplier) {
    if (!devListWantKinds(store).includes(kind)) {
        return { ok: false, message: "There is no such kind of want." };
    }
    const targets = devListWantTargets(store, kind);
    const target = targets.find(choice => String(choice.value) === String(targetValue));
    if (!target) {
        return { ok: false, message: "Pick what the want is about first." };
    }
    if (typeof multiplier !== "number" || !isFinite(multiplier) || multiplier <= 0) {
        return { ok: false, message: "The multiplier has to be a number above 0." };
    }

    const now = worldMinutesSinceStart(gameState.world);
    const hours = getBonusConfig(store).durationHours.maximum;
    const endsAtMinute = now + Math.round(hours * 60);

    const bonus = {
        kind: kind,
        targetValue: target.value,
        multiplier: Math.round(multiplier * 100) / 100,
        label: "",
        endsAtMinute: endsAtMinute
    };
    bonus.label = kind === "junk"
        ? "Clean Waters Drive: recyclers are paying for junk"
        : describeBonusLabel(store, bonus);

    if (!Array.isArray(gameState.activeBonuses)) {
        gameState.activeBonuses = [];
    }
    gameState.activeBonuses = gameState.activeBonuses.filter(
        other => !(other.kind === bonus.kind && String(other.targetValue) === String(bonus.targetValue)));
    gameState.activeBonuses.push(bonus);

    if (typeof gameState.nextBonusRollMinute !== "number" || gameState.nextBonusRollMinute < endsAtMinute) {
        gameState.nextBonusRollMinute = endsAtMinute;
    }

    return { ok: true, message: "Added \"" + bonus.label + "\" at x" + bonus.multiplier + "." };
}

/**
 * Takes one want off the board. The board is never left empty: taking the
 * last one off rolls a fresh board straight away.
 */
function devRemoveWant(store, gameState, index) {
    const bonuses = gameState.activeBonuses || [];
    if (index < 0 || index >= bonuses.length) {
        return { ok: false, message: "That want is not on the board." };
    }
    const removed = bonuses.splice(index, 1)[0];
    if (bonuses.length === 0) {
        devRollNewMarketBoard(store, gameState);
        return { ok: true, message: "Took off \"" + removed.label + "\". The board was empty, so a new one was rolled." };
    }
    return { ok: true, message: "Took off \"" + removed.label + "\"." };
}

/**
 * Throws the board away and rolls a new one now, the same way the 12-hour
 * change does - using only what this player has found, as plain luck.
 */
function devRollNewMarketBoard(store, gameState) {
    gameState.nextBonusRollMinute = -1;
    withoutMarbleBags(function () {
        refreshBonuses(store, gameState);
    });
    return { ok: true, message: "Rolled a new market board." };
}

// ---------------------------------------------------------------------------
// Money
// ---------------------------------------------------------------------------

/**
 * Sets the player's money to an exact amount (whole coins, never below 0).
 * Kept out of the money book on purpose - see the top of this file.
 */
function devSetMoney(gameState, amount) {
    const number = Number(amount);
    if (!isFinite(number)) {
        return { ok: false, message: "Type a number." };
    }
    gameState.money = Math.max(0, Math.round(number));
    return { ok: true, message: "Money set to " + formatMoney(gameState.money) + "." };
}

/**
 * Adds to (or, with a negative amount, takes from) the player's money.
 */
function devChangeMoney(gameState, amount) {
    return devSetMoney(gameState, (gameState.money || 0) + Number(amount));
}

// ---------------------------------------------------------------------------
// Gear and bait
// ---------------------------------------------------------------------------

/**
 * Puts gear or bait in the player's bags. For rods, reels, lines, lures and
 * rigs, howMany is how many copies; for bait, it is how many stacks' worth
 * of casts. rarity is optional - a copy can carry a rarity of its own, the
 * way a tackle box roll does. Stops early when the bag is full.
 */
function devAddGear(store, gameState, contentId, howMany, rarity) {
    const entry = findById(store, contentId);
    if (!entry || !store.lists.allGear.includes(entry)) {
        return { ok: false, message: "There is no such gear." };
    }
    const count = Math.max(1, Math.min(50, Math.round(Number(howMany) || 1)));

    let added = 0;
    for (let copy = 0; copy < count; copy++) {
        const stowed = entry._storeName === "baits"
            ? stowGrantedBait(store, gameState, entry)
            : addGear(store, gameState, contentId, rarity || undefined);
        if (!stowed) {
            break;
        }
        added += 1;
    }

    if (added === 0) {
        return { ok: false, message: "There is no room for it. Remove something first." };
    }
    const fullNote = added < count ? " The bag filled up after " + added + "." : "";
    return { ok: true, message: "Added " + (added === 1 ? "a " : added + " x ") + entry.name + "." + fullNote };
}

/**
 * Takes one piece of gear (by its instance id) out of the bags. Anything on
 * the rod comes off first.
 */
function devRemoveGear(store, gameState, instanceId) {
    const index = gameState.inventory.gear.findIndex(instance => instance.instanceId === instanceId);
    if (index < 0) {
        return { ok: false, message: "You do not have that." };
    }
    const instance = gameState.inventory.gear.splice(index, 1)[0];
    for (const slotName of Object.keys(gameState.equippedSetup)) {
        if (gameState.equippedSetup[slotName] === instanceId) {
            gameState.equippedSetup[slotName] = null;
        }
    }
    const entry = findById(store, instance.contentId);
    return { ok: true, message: "Removed the " + (entry ? entry.name : "unknown gear") + "." };
}

/**
 * Takes a whole bait stack out of the bags. The free bait (worms) always
 * stays - the game relies on it being there.
 */
function devRemoveBait(store, gameState, baitContentId) {
    const stack = findBaitStack(gameState, baitContentId);
    if (!stack) {
        return { ok: false, message: "You do not have that bait." };
    }
    if (stack.isFreeBait) {
        return { ok: false, message: "The free bait always stays." };
    }
    removeBaitStack(gameState, stack);
    if (gameState.equippedSetup.bait === baitContentId) {
        gameState.equippedSetup.bait = null;
    }
    const entry = findById(store, baitContentId);
    return { ok: true, message: "Removed the " + (entry ? entry.name : "bait") + "." };
}

// ---------------------------------------------------------------------------
// Journal phases
// ---------------------------------------------------------------------------

/**
 * Puts a fish's Journal card at an exact phase (1 to 4), and sets the save
 * to match, so the card reads as if the player had really got there:
 *   1 - unknown: never seen, never caught.
 *   2 - glimpsed: seen once (a bite that got away), not caught.
 *   3 - basic: caught once.
 *   4 - full: caught as many times as full info needs (5 by default), with
 *       its whole favourite setup shown, as if the full info was bought.
 * Paid-for info is cleared, since it would hold the card higher. Going down
 * forgets the catches; going up adds plain catches with no size recorded.
 */
function devSetJournalPhase(store, gameState, contentId, phase) {
    const catchable = findById(store, contentId);
    if (!catchable || catchable.type !== "fish") {
        return { ok: false, message: "Only fish have Journal phases." };
    }
    const target = Math.max(1, Math.min(4, Math.round(Number(phase) || 1)));
    const fullCount = getJournalCardConfig(store).fullInfoCatches;

    if (!gameState.glimpsed) {
        gameState.glimpsed = {};
    }
    if (gameState.journalInfoBought) {
        delete gameState.journalInfoBought[contentId];
    }
    if (gameState.favouriteSetupBought) {
        delete gameState.favouriteSetupBought[contentId];
    }

    if (target === 1) {
        delete gameState.journal[contentId];
        delete gameState.glimpsed[contentId];
    } else if (target === 2) {
        delete gameState.journal[contentId];
        if (!gameState.glimpsed[contentId]) {
            gameState.glimpsed[contentId] = {
                count: 1, firstDay: gameState.world.day, lastDay: gameState.world.day,
                lastLocation: gameState.world.location, lastTime: gameState.world.time, hints: []
            };
        }
    } else {
        let entry = gameState.journal[contentId];
        if (!entry) {
            entry = {
                count: 0, biggestLb: null, biggestCaughtDay: null, biggestCaughtLocation: null,
                firstCaughtDay: gameState.world.day, conditionsSeen: [], revealedFields: []
            };
            gameState.journal[contentId] = entry;
        }
        if (target === 3) {
            entry.count = 1;
            entry.revealedFields = [];
        } else {
            if (entry.count < fullCount) {
                entry.count = fullCount;
            }
            // "Full" also shows the whole favourite setup, as buying the
            // full info does.
            if (!gameState.journalInfoBought) {
                gameState.journalInfoBought = {};
            }
            gameState.journalInfoBought[contentId] = 4;
        }
    }

    const names = ["", "unknown", "glimpsed", "basic", "full"];
    return { ok: true, message: catchable.name + ": " + names[target] + " (phase " + target + ")." };
}

/**
 * Moves a fish's card one phase up (step 1) or down (step -1).
 */
function devStepJournalPhase(store, gameState, contentId, step) {
    const current = computeJournalPhase(store, gameState, contentId);
    const target = current + (step < 0 ? -1 : 1);
    if (target < 1 || target > 4) {
        return { ok: false, message: target < 1 ? "Already at the first phase." : "Already at the last phase." };
    }
    return devSetJournalPhase(store, gameState, contentId, target);
}

/**
 * Puts every fish that lives at one place (or everywhere, with locationId
 * "all") at the same phase.
 */
function devSetJournalPhaseForPlace(store, gameState, locationId, phase) {
    const fish = (locationId === "all" ? store.lists.catchables : listCatchablesAtLocation(store, locationId))
        .filter(catchable => catchable.type === "fish");
    for (const catchable of fish) {
        devSetJournalPhase(store, gameState, catchable.id, phase);
    }
    return { ok: true, message: "Set " + fish.length + " fish to phase " + Math.max(1, Math.min(4, phase)) + "." };
}
