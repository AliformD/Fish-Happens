// ---------------------------------------------------------------------------
// gear-helper.js
// The Gear Helper's brain (Angel, 2026-10-08). Step 1 of the plan:
// https://claude.ai/code/artifact/faabd5df-260d-480a-b22e-60eef9f93055
//
// For a small fee a dock character looks at the player's gear, Journal and
// the water right now, and suggests something worth trying. This file is
// only the thinking part - it has no screens and takes no money. It answers
// one question: "with the gear I already own, what could I catch here right
// now, and how?"
//
// THE ONE HARD RULE: this file only LOOKS. It never changes the save, never
// equips anything and never rolls a dice or draws a marble. Asking for help
// must leave every marble bag exactly as it was, so the helper can never
// change what bites next. That is why it uses the calculating half of the
// bite code (buildSpawnPool, estimateTakeChance, wouldTakeThisSetup, which
// only do maths) and never the rolling half (rollEncounterSpawn and
// findBiteRefusal, which draw marbles). The self-test checks the whole save
// is byte-for-byte the same after the helper has run.
//
// How it works, in three steps:
//   1. List what the player owns: the best-kept copy of each rod, reel,
//      line, lure and rig, and every bait stack with uses left.
//   2. Build every setup that can be made from that, at every depth it can
//      reach here. The reel never changes what bites (only how the fight
//      goes), so each rod just gets the reel that suits it best.
//   3. For every setup, work out how often each fish would be the one that
//      bites on a cast - the same sums a real cast makes, without the dice.
// ---------------------------------------------------------------------------

const GEAR_HELPER_GEAR_SLOTS = ["rod", "reel", "line", "lure", "rig"];

/**
 * The best copy the player owns of each piece of gear, by slot. Two of the
 * same rod fish exactly the same, so only the one in the best condition is
 * kept - the helper should never send someone to use their worn-out spare.
 * Broken gear (no condition left) is left out. Bait is every stack that
 * still has a use left.
 *
 * Returns { rod: [{ entry, instance, conditionFraction }], reel, line, lure,
 * rig, bait: [{ entry, stack }] }.
 */
function listOwnedGearForHelper(store, gameState) {
    const owned = { rod: [], reel: [], line: [], lure: [], rig: [], bait: [] };
    const bestByContentId = {};

    for (const instance of gameState.inventory.gear) {
        const entry = findById(store, instance.contentId);
        if (!entry) {
            continue;
        }
        const slotName = findSlotForGearEntry(store, entry);
        if (slotName === null) {
            continue;
        }
        const condition = getGearCondition(store, instance, entry);
        if (condition <= 0) {
            continue;
        }
        const max = computeMaxDurability(store, entry, instance);
        const conditionFraction = max > 0 && isFinite(max) ? Math.min(1, condition / max) : 1;

        const held = bestByContentId[entry.id];
        if (!held || conditionFraction > held.conditionFraction) {
            bestByContentId[entry.id] = { slotName: slotName, entry: entry, instance: instance,
                conditionFraction: conditionFraction };
        }
    }

    for (const contentId of Object.keys(bestByContentId)) {
        const held = bestByContentId[contentId];
        owned[held.slotName].push({ entry: held.entry, instance: held.instance,
            conditionFraction: held.conditionFraction });
    }

    for (const stack of gameState.inventory.bait) {
        const entry = findById(store, stack.contentId);
        if (entry && stack.usesRemaining > 0) {
            owned.bait.push({ entry: entry, stack: stack });
        }
    }

    // A steady order, so the same save always gets the same answer.
    for (const slotName of Object.keys(owned)) {
        owned[slotName].sort((first, second) => first.entry.id < second.entry.id ? -1 : 1);
    }
    return owned;
}

/**
 * Which setup slot a gear entry goes in, or null when it isn't gear.
 */
function findSlotForGearEntry(store, entry) {
    for (const slotName of GEAR_HELPER_GEAR_SLOTS) {
        const storeName = GEAR_STORE_FOR_SLOT[slotName];
        if (store.lists[storeName] && store.lists[storeName].includes(entry)) {
            return slotName;
        }
    }
    return null;
}

/**
 * How far below this venue's tier a piece of gear is, 0 when it's from this
 * tier or higher (or has no tier). Lower-tier gear lets fish escape at
 * lakes and oceans (computeOutclassedGear in cast.js).
 */
function tiersBelowVenue(store, entry, location) {
    const ladder = store.vocabulary.location_tiers || [];
    if (!location || typeof entry.tier !== "string") {
        return 0;
    }
    return Math.max(0, ladder.indexOf(location.tier) - ladder.indexOf(entry.tier));
}

/**
 * The reel this rod should get. A reel never changes what bites, only how
 * the fight goes, so the helper simply picks the best one for the rod: one
 * that fits it first, then one that isn't outclassed here, then the most
 * drag, then the best condition.
 */
function pickReelForRod(store, rodChoice, reelChoices, location) {
    let best = null;
    let bestScore = null;
    for (const reelChoice of reelChoices) {
        const fits = computeSetupFitness(store, { rod: rodChoice.entry, reel: reelChoice.entry }).fits;
        const score = [
            fits ? 1 : 0,
            -tiersBelowVenue(store, reelChoice.entry, location),
            typeof reelChoice.entry.drag_lb === "number" ? reelChoice.entry.drag_lb : 0,
            reelChoice.conditionFraction
        ];
        if (bestScore === null || compareScoreLists(score, bestScore) > 0) {
            best = reelChoice;
            bestScore = score;
        }
    }
    return best;
}

/**
 * Compares two lists of numbers the way a dictionary compares words: the
 * first number that differs decides. Positive when first is bigger.
 */
function compareScoreLists(first, second) {
    for (let index = 0; index < first.length; index++) {
        if (first[index] !== second[index]) {
            return first[index] - second[index];
        }
    }
    return 0;
}

/**
 * Every gear id a fish at this venue names in its perfect_setup.
 */
function listGearNamedInFavourites(store, locationId) {
    const named = [];
    for (const catchable of listCatchablesAtLocation(store, locationId)) {
        for (const value of Object.values(catchable.perfect_setup || {})) {
            for (const id of (Array.isArray(value) ? value : [value])) {
                if (!named.includes(id)) {
                    named.push(id);
                }
            }
        }
    }
    return named;
}

/**
 * Drops a line when the player owns another that is at least as strong AND
 * no easier for fish to see - it can never do anything the other can't, so
 * trying it too would only make the helper slower. A line a fish here names
 * in its favourite setup is always kept.
 */
function keepUsefulLines(lineChoices, namedInFavourites) {
    function strength(choice) {
        return typeof choice.entry.strength_lb === "number" ? choice.entry.strength_lb : 0;
    }
    function visibility(choice) {
        return typeof choice.entry.visibility === "number" ? choice.entry.visibility : 5;
    }
    return lineChoices.filter(function (line) {
        if (namedInFavourites.includes(line.entry.id)) {
            return true;
        }
        return !lineChoices.some(function (other) {
            if (other === line) {
                return false;
            }
            const asGood = strength(other) >= strength(line) && visibility(other) <= visibility(line);
            const better = strength(other) > strength(line) || visibility(other) < visibility(line);
            // Two lines exactly alike: keep only the first.
            const twin = !better && lineChoices.indexOf(other) < lineChoices.indexOf(line);
            return asGood && (better || twin);
        });
    });
}

/**
 * Every setup the player can build from what they own, at every depth it can
 * reach at the venue they are at. Each one has a rod, a reel and a line, and
 * a bait, a lure or both; a rig is optional. Nothing is equipped.
 *
 * Returns [{ gear, choices, depth }], where gear is the same shape
 * resolveSetupGear returns (so the bite code reads it as a real setup) and
 * choices holds the owned copy behind each slot.
 */
function listHelperSetups(store, gameState) {
    const owned = listOwnedGearForHelper(store, gameState);
    const location = findById(store, gameState.world.location);
    const fishableDepths = listFishableDepths(gameState.world, location);
    const boatDepths = listBoatDepths(gameState.world, location);
    const setups = [];

    // Gear a fish here names in its favourite setup is always tried, even
    // when something else looks better on paper.
    const namedInFavourites = listGearNamedInFavourites(store, gameState.world.location);

    const baitOptions = [null].concat(owned.bait);
    const lureOptions = [null].concat(owned.lure);
    const rigOptions = [null].concat(owned.rig);

    for (const rodChoice of owned.rod) {
        const reelChoice = pickReelForRod(store, rodChoice, owned.reel, location);
        if (!reelChoice) {
            continue;
        }
        for (const lineChoice of keepUsefulLines(owned.line, namedInFavourites)) {
            for (const baitChoice of baitOptions) {
                for (const lureChoice of lureOptions) {
                    if (!baitChoice && !lureChoice) {
                        continue;
                    }
                    for (const rigChoice of rigOptions) {
                        const choices = { rod: rodChoice, reel: reelChoice, line: lineChoice,
                            bait: baitChoice, lure: lureChoice, rig: rigChoice };
                        const gear = {
                            rod: rodChoice.entry,
                            reel: reelChoice.entry,
                            line: lineChoice.entry,
                            bait: baitChoice ? baitChoice.entry : null,
                            lure: lureChoice ? lureChoice.entry : null,
                            rig: rigChoice ? rigChoice.entry : null
                        };
                        for (const depth of findReachableDepths(store, gear, fishableDepths, boatDepths)) {
                            setups.push({ gear: gear, choices: choices, depth: depth });
                        }
                    }
                }
            }
        }
    }
    return setups;
}

/**
 * How often each thing would be the one that bites on a single cast with
 * this gear at this depth, 0 to 1 - worked out, not rolled. These are the
 * same sums rollEncounterSpawn (bite.js) makes, in the same order:
 *
 *   1. the Sunken Chest's own chance comes first,
 *   2. then junk's own chance,
 *   3. then the chance the water is simply quiet,
 *   4. then up to bite.fish_per_cast fish come by one at a time, and the
 *      first one that takes the setup is the one that bites.
 *
 * For step 4: each time a fish comes by, a given fish is the one with a
 * share of weight / total, and it takes the setup estimateTakeChance of the
 * time (zero if it would turn it down outright). If a share r of all the
 * passes end in a refusal, the chance a given fish is the first taker over
 * n passes is its taking share x (1 - r^n) / (1 - r).
 *
 * The numbers are bites, before the fight - some fish still get away.
 *
 * Returns { conditions, byId: { contentId: chance }, anyBite }.
 */
function estimateBitesPerCast(store, gear, worldState, gameState) {
    const pool = buildSpawnPool(store, gear, worldState, gameState);
    const byId = {};

    const sunkenChest = getSunkenChest(store);
    const chestChance = sunkenChest ? sunkenChest.chance : 0;
    const junkPool = pool.weighted.filter(item => item.catchable.type === "junk");
    const fishPool = pool.weighted.filter(item => item.catchable.type !== "junk");
    const junkChance = junkPool.length > 0 ? getJunkChance(store, worldState) : 0;

    if (sunkenChest && chestChance > 0) {
        byId[sunkenChest.catchable.id] = chestChance;
    }
    const afterChest = 1 - chestChance;

    const junkTotal = sumWeights(junkPool);
    for (const item of junkPool) {
        byId[item.catchable.id] = (byId[item.catchable.id] || 0)
            + afterChest * junkChance * (junkTotal > 0 ? item.finalWeight / junkTotal : 0);
    }

    const quietChance = getQuietCastChance(store, pool.conditions.location);
    const fishTurn = afterChest * (1 - junkChance) * (1 - quietChance);
    const fishPerCast = getBiteConfig(store).fishPerCast;

    const fishTotal = sumWeights(fishPool);
    let refusingShare = 0;
    const takingShares = [];
    for (const item of fishPool) {
        const share = fishTotal > 0 ? item.finalWeight / fishTotal : 0;
        let takeChance = 1;
        if (item.catchable.type === "fish") {
            takeChance = wouldTakeThisSetup(item.catchable, pool.conditions)
                ? estimateTakeChance(store, gear, pool.conditions, item.catchable) : 0;
        }
        refusingShare += share * (1 - takeChance);
        takingShares.push({ id: item.catchable.id, share: share * takeChance });
    }

    const firstTakerFactor = refusingShare >= 1 ? 0
        : refusingShare <= 0 ? 1
        : (1 - Math.pow(refusingShare, fishPerCast)) / (1 - refusingShare);
    let anyBite = chestChance + afterChest * junkChance;
    for (const taking of takingShares) {
        const chance = fishTurn * taking.share * firstTakerFactor;
        if (chance > 0) {
            byId[taking.id] = (byId[taking.id] || 0) + chance;
            anyBite += chance;
        }
    }

    return { conditions: pool.conditions, byId: byId, anyBite: anyBite };
}

/**
 * Roughly what one of this fish sells for when caught here: its base price
 * times this venue's price. A plain guide for comparing fish, not a quote -
 * size, market wants and bonuses come later.
 */
function estimateHelperFishValue(store, catchable, locationId) {
    const base = typeof catchable.base_value === "number" ? catchable.base_value : 0;
    return base * computeVenueMultiplier(store, catchable, { caughtAtLocation: locationId }).multiplier;
}

/**
 * Puts a per-cast chance into words, so the helper can talk about odds
 * without numbers (Angel: players are told nothing about marble bags, and
 * exact odds would teach their rhythm).
 */
function describeHelperChance(chance) {
    if (chance >= 0.2)  { return "a good chance"; }
    if (chance >= 0.07) { return "a fair chance"; }
    if (chance >= 0.02) { return "an outside chance"; }
    if (chance > 0)     { return "a long shot"; }
    return "no chance";
}

/**
 * The names of everything in a setup, slot by slot, for the helper to say
 * out loud and the dev panel to show. Empty slots are left out.
 */
function describeHelperSetup(setup) {
    const parts = [];
    for (const slotName of ["rod", "reel", "line", "bait", "lure", "rig"]) {
        if (setup.gear[slotName]) {
            parts.push({ slot: slotName, name: setup.gear[slotName].name });
        }
    }
    parts.push({ slot: "depth", name: capitaliseFirstLetter(setup.depth) + " water" });
    return parts;
}

/**
 * A setup's tie-break score when two setups catch a fish about as well:
 * gear in better condition first, then gear that doesn't let fish escape
 * here (Angel, plan question 10). Higher is better.
 */
function scoreHelperSetupUpkeep(store, setup, location) {
    let condition = 0;
    let tiersBelow = 0;
    for (const slotName of ["rod", "reel", "line"]) {
        const choice = setup.choices[slotName];
        condition += choice.conditionFraction;
        tiersBelow += tiersBelowVenue(store, choice.entry, location);
    }
    return [-tiersBelow, condition];
}

/**
 * A copy of the content store whose catchables list holds only what can turn
 * up at this venue. Everything else would be turned away by its location
 * anyway, so the answers are exactly the same - but checking a few dozen
 * catchables per setup instead of every one in the game is what lets the
 * helper try thousands of setups in a moment. Nothing in the real store is
 * changed.
 */
function narrowStoreToVenue(store, locationId) {
    const lists = Object.assign({}, store.lists, {
        catchables: listCatchablesAtLocation(store, locationId)
    });
    return Object.assign({}, store, { lists: lists });
}

/**
 * The whole picture for the venue the player is standing at, right now:
 * every fish that lives here, what the Journal knows about it, and the best
 * setup the player could build for it from what they own.
 *
 * This is everything the helper's goals (plan step 2) will choose from. It
 * changes nothing in gameState.
 *
 * Returns {
 *   location, time, weather, season,
 *   setupCount     - how many setups were tried
 *   fish: [{
 *     catchable, phase, caughtCount, value,
 *     best: null, or { setup, chance, valuePerCast, escapeChance }
 *   }]             - most likely to bite first
 * }
 */
function analyseVenueForHelper(fullStore, gameState) {
    const world = gameState.world;
    const store = narrowStoreToVenue(fullStore, world.location);
    const location = findById(store, world.location);
    const setups = listHelperSetups(store, gameState);
    const fishHere = listCatchablesAtLocation(store, world.location)
        .filter(catchable => catchable.type === "fish");

    const bestById = {};
    for (const setup of setups) {
        const worldForSetup = Object.assign({}, world, { depth: setup.depth });
        const estimate = estimateBitesPerCast(store, setup.gear, worldForSetup, gameState);
        const escapeChance = computeOutclassedGear(store, setup.gear, world.location).chance;

        for (const catchable of fishHere) {
            const chance = estimate.byId[catchable.id] || 0;
            if (chance <= 0) {
                continue;
            }
            const held = bestById[catchable.id];
            const upkeep = scoreHelperSetupUpkeep(store, setup, location);
            // Within 5% counts as "about as good", and then the gear that is
            // kinder to keep using wins.
            const clearlyBetter = !held || chance > held.chance * 1.05;
            const aboutTheSame = held && chance >= held.chance * 0.95;
            if (clearlyBetter || (aboutTheSame && compareScoreLists(upkeep, held.upkeep) > 0)) {
                bestById[catchable.id] = { setup: setup, chance: chance, upkeep: upkeep,
                    escapeChance: escapeChance };
            }
        }
    }

    const fish = fishHere.map(function (catchable) {
        const entry = getJournalEntry(gameState, catchable.id);
        const value = estimateHelperFishValue(store, catchable, world.location);
        const held = bestById[catchable.id];
        return {
            catchable: catchable,
            phase: computeJournalPhase(store, gameState, catchable.id),
            caughtCount: entry ? entry.count : 0,
            value: value,
            best: held ? {
                setup: held.setup,
                chance: held.chance,
                escapeChance: held.escapeChance,
                valuePerCast: held.chance * (1 - held.escapeChance) * value
            } : null
        };
    });

    fish.sort(function (first, second) {
        const firstChance = first.best ? first.best.chance : 0;
        const secondChance = second.best ? second.best.chance : 0;
        if (firstChance !== secondChance) {
            return secondChance - firstChance;
        }
        return first.catchable.name < second.catchable.name ? -1 : 1;
    });

    return {
        location: location,
        time: world.time,
        weather: world.weather,
        season: world.season,
        setupCount: setups.length,
        fish: fish
    };
}
