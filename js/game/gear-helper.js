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
 *   2. then treasure's own chance,
 *   3. then junk's own chance,
 *   4. then the chance the water is simply quiet,
 *   5. then up to bite.fish_per_cast fish come by one at a time, and the
 *      first one that takes the setup is the one that bites.
 *
 * For step 5: each time a fish comes by, a given fish is the one with a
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
    const treasurePool = pool.weighted.filter(item => item.catchable.type === "special");
    const junkPool = pool.weighted.filter(item => item.catchable.type === "junk");
    const fishPool = pool.weighted.filter(item => item.catchable.type === "fish");
    const treasureChance = treasurePool.length > 0 ? getTreasureChance(store) : 0;
    const junkChance = junkPool.length > 0 ? getJunkChance(store, worldState) : 0;

    if (sunkenChest && chestChance > 0) {
        byId[sunkenChest.catchable.id] = chestChance;
    }
    const afterChest = 1 - chestChance;

    const treasureTotal = sumWeights(treasurePool);
    for (const item of treasurePool) {
        byId[item.catchable.id] = (byId[item.catchable.id] || 0)
            + afterChest * treasureChance * (treasureTotal > 0 ? item.finalWeight / treasureTotal : 0);
    }
    const afterTreasure = afterChest * (1 - treasureChance);

    const junkTotal = sumWeights(junkPool);
    for (const item of junkPool) {
        byId[item.catchable.id] = (byId[item.catchable.id] || 0)
            + afterTreasure * junkChance * (junkTotal > 0 ? item.finalWeight / junkTotal : 0);
    }

    const quietChance = getQuietCastChance(store, pool.conditions.location);
    const fishTurn = afterTreasure * (1 - junkChance) * (1 - quietChance);
    const fishPerCast = getBiteConfig(store).fishPerCast;

    const fishTotal = sumWeights(fishPool);
    let refusingShare = 0;
    const takingShares = [];
    for (const item of fishPool) {
        const share = fishTotal > 0 ? item.finalWeight / fishTotal : 0;
        let takeChance = 1;
        if (item.catchable.type === "fish") {
            // Never zero: a fish that would rather have something else
            // still takes it now and then, as the real bite does.
            takeChance = estimateTakeChance(store, gear, pool.conditions, item.catchable)
                * computeBiteLeniency(store, item.catchable, pool.conditions);
        }
        refusingShare += share * (1 - takeChance);
        takingShares.push({ id: item.catchable.id, share: share * takeChance });
    }

    const firstTakerFactor = refusingShare >= 1 ? 0
        : refusingShare <= 0 ? 1
        : (1 - Math.pow(refusingShare, fishPerCast)) / (1 - refusingShare);
    let anyBite = chestChance + afterChest * treasureChance + afterTreasure * junkChance;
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
 * The gear_helper block from game_config.json, with fallbacks, so a missing
 * or half-written block never breaks the helper.
 */
function getGearHelperConfig(store) {
    const config = (store.gameConfig || {}).gear_helper || {};
    const priority = config.goal_priority || {};
    function numberOr(value, fallback) {
        return typeof value === "number" ? value : fallback;
    }
    return {
        feeByTier: config.fee_by_tier || {},
        firstUseFree: config.first_use_free !== false,
        rareFrom: typeof config.rare_from === "string" ? config.rare_from : "rare",
        sameSetupMargin: numberOr(config.same_setup_margin, 0.05),
        littleGearFish: numberOr(config.little_gear_fish, 3),
        goalPriority: {
            chase_rare: numberOr(priority.chase_rare, 30),
            use_your_setup: numberOr(priority.use_your_setup, 20),
            make_money: numberOr(priority.make_money, 10),
            discover_new: numberOr(priority.discover_new, 25),
            fix_the_hint: numberOr(priority.fix_the_hint, 27),
            fill_journal: numberOr(priority.fill_journal, 15),
            come_back_later: numberOr(priority.come_back_later, 12)
        },
        chanceWords: Array.isArray(config.chance_words) ? config.chance_words : [],
        laterFishChecked: numberOr(config.later_fish_checked, 3),
        wornWarningBelow: numberOr(config.worn_warning_below, 0.25),
        trophyAimBand: typeof config.trophy_aim_band === "string" ? config.trophy_aim_band : "big"
    };
}

/**
 * What one of this fish is likely to sell for, caught here, today - the
 * game's own sell price (computeSellPrice in economy.js), averaged over the
 * sizes it usually comes in. So the market want, mounted trophies, a worn
 * title and how often it has been sold lately all count, exactly as they
 * would at the counter.
 */
function estimateHelperFishValue(store, gameState, catchable, locationId) {
    if (!catchable.size_lb || typeof catchable.size_lb.min !== "number") {
        return computeSellPrice(store, gameState,
            { contentId: catchable.id, sizeInPounds: null, caughtAtLocation: locationId }).finalPrice;
    }
    // The same spread of sizes estimateTakeChance (bite.js) uses: a few
    // points inside each size band, each as likely as its band.
    const sizeBands = (store.gameConfig.catch || {}).size_bands;
    const bands = Array.isArray(sizeBands) && sizeBands.length > 0 ? sizeBands : [{ max_fraction: 1, odds_weight: 1 }];
    const range = catchable.size_lb.max - catchable.size_lb.min;
    const pointsPerBand = 3;
    let total = 0;
    let totalWeight = 0;
    bands.forEach(function (band, index) {
        const bandFloor = index === 0 ? 0 : bands[index - 1].max_fraction;
        const bandWeight = typeof band.odds_weight === "number" ? band.odds_weight : 0;
        for (let point = 0; point < pointsPerBand; point++) {
            const fraction = bandFloor + (band.max_fraction - bandFloor) * (point + 0.5) / pointsPerBand;
            const price = computeSellPrice(store, gameState, {
                contentId: catchable.id,
                sizeInPounds: catchable.size_lb.min + range * fraction,
                caughtAtLocation: locationId
            }).finalPrice;
            total += price * bandWeight / pointsPerBand;
            totalWeight += bandWeight / pointsPerBand;
        }
    });
    return totalWeight > 0 ? total / totalWeight : 0;
}

/**
 * Puts a per-cast chance into words, so the helper can talk about odds
 * without numbers (Angel: players are told nothing about marble bags, and
 * exact odds would teach their rhythm). The words and where they change
 * live in game_config gear_helper.chance_words.
 */
function describeHelperChance(store, chance) {
    if (!(chance > 0)) {
        return "no chance";
    }
    const steps = getGearHelperConfig(store).chanceWords.slice()
        .sort((first, second) => second.at_least - first.at_least);
    for (const step of steps) {
        if (chance >= step.at_least) {
            return step.words;
        }
    }
    return "a long shot";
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
 * gear that doesn't let fish escape here first, then the fewest changes
 * from what is on the rod now (so the advice is "swap your bait", not a
 * whole new setup), then gear in better condition (Angel, plan question
 * 10). Higher is better. currentIds is the content id in each slot now
 * (listHelperSetupSlots shape), or null to skip that step.
 */
function scoreHelperSetupUpkeep(store, setup, location, currentIds) {
    let condition = 0;
    let tiersBelow = 0;
    for (const slotName of ["rod", "reel", "line"]) {
        const choice = setup.choices[slotName];
        condition += choice.conditionFraction;
        tiersBelow += tiersBelowVenue(store, choice.entry, location);
    }
    let changes = 0;
    if (currentIds) {
        const wanted = listHelperSetupSlots(setup);
        for (const slotName of Object.keys(wanted)) {
            if (wanted[slotName] !== (currentIds[slotName] || null)) {
                changes++;
            }
        }
    }
    return [-tiersBelow, -changes, condition];
}

/**
 * Should this setup take over from the one held so far? Clearly better
 * (by more than the margin) wins outright; about the same (within the
 * margin) wins only when it is kinder to the player's gear.
 */
function beatsHeldSetup(score, upkeep, held, margin) {
    if (!held) {
        return true;
    }
    if (score > held.score * (1 + margin)) {
        return true;
    }
    return score >= held.score * (1 - margin) && compareScoreLists(upkeep, held.upkeep) > 0;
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
 * How the setup the player has on right now does here, at the depth it
 * suits best for each fish. Null when the setup isn't complete.
 *
 * Returns { byId: { contentId: { chance, depth } } }.
 */
function estimateEquippedSetup(store, gameState) {
    const gear = resolveSetupGear(store, gameState);
    // Bait is stored by its id, so a bait with no stack left can still be
    // "on" the setup. The cast would refuse it, so the helper does too.
    if (gear.bait) {
        const stack = findBaitStack(gameState, gear.bait.id);
        if (!stack || !(stack.usesRemaining > 0)) {
            gear.bait = null;
        }
    }
    if (findSetupProblems(gear).length > 0) {
        return null;
    }
    const world = gameState.world;
    const location = findById(store, world.location);
    const depths = findReachableDepths(store, gear, listFishableDepths(world, location),
        listBoatDepths(world, location));
    const byId = {};
    for (const depth of depths) {
        const estimate = estimateBitesPerCast(store, gear, Object.assign({}, world, { depth: depth }), gameState);
        for (const contentId of Object.keys(estimate.byId)) {
            if (!byId[contentId] || estimate.byId[contentId] > byId[contentId].chance) {
                byId[contentId] = { chance: estimate.byId[contentId], depth: depth };
            }
        }
    }
    return { gear: gear, byId: byId };
}

/**
 * The whole picture for the venue the player is standing at, right now:
 * every fish that lives here, what the Journal knows about it, the best
 * setup the player could build for it from what they own, how the setup
 * they have on now does, and which setup earns the most.
 *
 * Every goal (chooseHelperGoals below) is picked from this. It changes
 * nothing in gameState.
 *
 * Returns {
 *   location, time, weather, season,
 *   setupCount       - how many setups were tried
 *   fish: [{
 *     catchable, phase, caughtCount, value,
 *     best: null, or { setup, chance, valuePerCast, escapeChance },
 *     onCurrentSetup: null, or { chance, depth }
 *   }]               - most likely to bite first
 *   moneySetup: null, or { setup, valuePerCast, escapeChance, likely: [{ catchable, chance }] }
 *   discoverSetup: null, or { setup, chance, escapeChance, newFishCount } - the
 *                    setup most likely to land a fish never caught or named
 * }
 */
function analyseVenueForHelper(fullStore, gameState) {
    const analysis = beginVenueAnalysis(fullStore, gameState);
    while (!analysis.step(analysis.total)) {
        // step does the work; it says true once every setup is tried.
    }
    return analysis.finish();
}

/**
 * The same work as analyseVenueForHelper, but a little at a time, so the
 * screen can keep moving while a big tackle bag is looked through (forty
 * pieces of gear can mean over ten thousand setups). Call step(count) until
 * it returns true, then finish() for the answer. Nothing is changed in
 * gameState at any point.
 *
 * Returns { total, done, step(count), finish() }, where total is how many
 * setups there are and done how many have been tried so far.
 */
function beginVenueAnalysis(fullStore, gameState) {
    const world = gameState.world;
    const store = narrowStoreToVenue(fullStore, world.location);
    const config = getGearHelperConfig(store);
    const location = findById(store, world.location);
    const setups = listHelperSetups(store, gameState);
    const fishHere = listCatchablesAtLocation(store, world.location)
        .filter(catchable => catchable.type === "fish");

    const valueById = {};
    for (const catchable of fishHere) {
        valueById[catchable.id] = estimateHelperFishValue(store, gameState, catchable, world.location);
    }

    // Fish the player has never landed and the Journal hasn't named - what
    // "Discover a new species" goes after. Worked out once, from the save.
    const newIds = fishHere
        .filter(catchable => {
            const entry = getJournalEntry(gameState, catchable.id);
            return !(entry && entry.count > 0) && computeJournalPhase(store, gameState, catchable.id) < 3;
        })
        .map(catchable => catchable.id);

    // What is on the rod now, by content id, so close-run setups favour the
    // one with the fewest changes from it.
    const currentGear = resolveSetupGear(store, gameState);
    const currentIds = listHelperSetupSlots({ gear: currentGear });

    const bestById = {};
    let moneyHeld = null;
    let discoverHeld = null;
    let nextIndex = 0;

    function trySetup(setup) {
        const worldForSetup = Object.assign({}, world, { depth: setup.depth });
        const estimate = estimateBitesPerCast(store, setup.gear, worldForSetup, gameState);
        const escapeChance = computeOutclassedGear(store, setup.gear, world.location).chance;
        const upkeep = scoreHelperSetupUpkeep(store, setup, location, currentIds);

        let valuePerCast = 0;
        for (const catchable of fishHere) {
            const chance = estimate.byId[catchable.id] || 0;
            if (chance <= 0) {
                continue;
            }
            valuePerCast += chance * (1 - escapeChance) * valueById[catchable.id];
            if (beatsHeldSetup(chance, upkeep, bestById[catchable.id], config.sameSetupMargin)) {
                bestById[catchable.id] = { setup: setup, score: chance, upkeep: upkeep,
                    escapeChance: escapeChance };
            }
        }

        if (valuePerCast > 0 && beatsHeldSetup(valuePerCast, upkeep, moneyHeld, config.sameSetupMargin)) {
            moneyHeld = { setup: setup, score: valuePerCast, upkeep: upkeep, escapeChance: escapeChance,
                byId: estimate.byId };
        }

        // How likely this setup is to bring in something new, counting only
        // fish that stay on the hook.
        let newChance = 0;
        for (const contentId of newIds) {
            newChance += (estimate.byId[contentId] || 0) * (1 - escapeChance);
        }
        if (newChance > 0 && beatsHeldSetup(newChance, upkeep, discoverHeld, config.sameSetupMargin)) {
            discoverHeld = { setup: setup, score: newChance, upkeep: upkeep, escapeChance: escapeChance };
        }
    }

    function finish() {
        const equipped = estimateEquippedSetup(store, gameState);

        const fish = fishHere.map(function (catchable) {
            const entry = getJournalEntry(gameState, catchable.id);
            const value = valueById[catchable.id];
            const held = bestById[catchable.id];
            const onCurrent = equipped ? equipped.byId[catchable.id] : null;
            return {
                catchable: catchable,
                phase: computeJournalPhase(store, gameState, catchable.id),
                caughtCount: entry ? entry.count : 0,
                value: value,
                best: held ? {
                    setup: held.setup,
                    chance: held.score,
                    escapeChance: held.escapeChance,
                    valuePerCast: held.score * (1 - held.escapeChance) * value
                } : null,
                onCurrentSetup: onCurrent && onCurrent.chance > 0 ? onCurrent : null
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

        let moneySetup = null;
        if (moneyHeld) {
            moneySetup = {
                setup: moneyHeld.setup,
                valuePerCast: moneyHeld.score,
                escapeChance: moneyHeld.escapeChance,
                likely: fishHere
                    .filter(catchable => (moneyHeld.byId[catchable.id] || 0) > 0)
                    .map(catchable => ({ catchable: catchable, chance: moneyHeld.byId[catchable.id] }))
                    .sort((first, second) => second.chance - first.chance)
            };
        }

        return {
            location: location,
            time: world.time,
            weather: world.weather,
            season: world.season,
            setupCount: setups.length,
            fish: fish,
            moneySetup: moneySetup,
            discoverSetup: discoverHeld ? {
                setup: discoverHeld.setup,
                chance: discoverHeld.score,
                escapeChance: discoverHeld.escapeChance,
                newFishCount: newIds.length
            } : null
        };
    }

    // "Come back later" (plan goal 7, widened to time and weather by Angel):
    // fish the player knows about that can't bite right now only because of
    // the time of day, the weather or the season. For each, the helper looks
    // for an owned setup that would work once that changes. A fish failing
    // one of these can't be caught now whatever the gear, so this list is
    // known before any setup is tried.
    const laterCandidates = listComeBackLaterCandidates(store, gameState, fishHere)
        .slice(0, config.laterFishChecked);
    const laterFound = [];
    let laterIndex = 0;
    let laterHeld = null;

    // Tries one owned setup for the current "come back later" fish, in the
    // world as it would be once the time, weather or season has changed. Only
    // that one fish is put in the water: the question is just whether it
    // would take this setup then, not how often against everything else.
    function tryLaterSetup(candidate, setup) {
        const worldThen = Object.assign({}, candidate.worldThen, { depth: setup.depth });
        const pool = buildSpawnPool(candidate.store, setup.gear, worldThen, gameState);
        if (pool.weighted.length === 0 || !wouldTakeThisSetup(candidate.catchable, pool.conditions)) {
            return;
        }
        const take = estimateTakeChance(store, setup.gear, pool.conditions, candidate.catchable);
        if (take <= 0) {
            return;
        }
        const upkeep = scoreHelperSetupUpkeep(store, setup, location, currentIds);
        if (beatsHeldSetup(take, upkeep, laterHeld, config.sameSetupMargin)) {
            laterHeld = { setup: setup, score: take, upkeep: upkeep };
        }
    }

    const laterWork = setups.length * laterCandidates.length;
    let laterDone = 0;

    const analysis = {
        total: setups.length + laterWork,
        done: 0,
        step: function (count) {
            let budget = Math.max(1, count);
            while (budget > 0 && nextIndex < setups.length) {
                trySetup(setups[nextIndex]);
                nextIndex++;
                budget--;
            }
            while (budget > 0 && setups.length > 0 && laterIndex < laterCandidates.length) {
                const candidate = laterCandidates[laterIndex];
                tryLaterSetup(candidate, setups[laterDone % setups.length]);
                laterDone++;
                budget--;
                if (laterDone % setups.length === 0) {
                    if (laterHeld) {
                        laterFound.push(Object.assign({}, candidate, { setup: laterHeld.setup }));
                    }
                    laterHeld = null;
                    laterIndex++;
                }
            }
            analysis.done = nextIndex + laterDone;
            return nextIndex >= setups.length && (laterIndex >= laterCandidates.length || setups.length === 0);
        },
        finish: function () {
            const result = finish();
            result.comeBackLater = laterFound.map(found => ({
                catchable: found.catchable,
                setup: found.setup,
                waitingOn: found.waitingOn
            }));
            return result;
        }
    };
    return analysis;
}

/**
 * Fish here that the player knows about (Journal phase 2 or more) and that
 * can't bite right now only because of the time of day, the weather or the
 * season - the rarest first. Each comes with what it is waiting on and a
 * copy of the world as it would be once that changes (the first time,
 * weather or season the fish names), plus a store holding just that fish.
 */
function listComeBackLaterCandidates(store, gameState, fishHere) {
    const world = gameState.world;
    const nowConditions = { location: world.location, time: world.time, weather: world.weather,
        season: world.season };
    const worldField = { time: "time", weather: "weather", seasons: "season" };
    const candidates = [];

    for (const catchable of fishHere) {
        if (computeJournalPhase(store, gameState, catchable.id) < 2) {
            continue;
        }
        const requires = requirementsAt(catchable, world.location) || {};
        const waitingOn = [];
        const worldThen = Object.assign({}, world);
        for (const field of Object.keys(worldField)) {
            const wanted = requires[field];
            if (!Array.isArray(wanted) || wanted.length === 0) {
                continue;
            }
            if (!REQUIREMENT_CHECKS[field](wanted, nowConditions)) {
                waitingOn.push({ field: field, values: wanted.slice() });
                worldThen[worldField[field]] = wanted[0];
            }
        }
        if (waitingOn.length === 0) {
            continue;
        }
        candidates.push({
            catchable: catchable,
            waitingOn: waitingOn,
            worldThen: worldThen,
            store: Object.assign({}, store, { lists: Object.assign({}, store.lists, { catchables: [catchable] }) })
        });
    }

    candidates.sort((first, second) =>
        (rarityRank(store, second.catchable.rarity) - rarityRank(store, first.catchable.rarity))
        || (first.catchable.name < second.catchable.name ? -1 : 1));
    return candidates;
}

// ---------------------------------------------------------------------------
// The goals (plan step 2)
//
// One payment gets two goals to choose from, picked for this save right now
// (Angel, 2026-10-08). This step builds three of them:
//
//   chase_rare     - a rare-or-better fish the Journal has already named,
//                    and the best setup the player owns for it
//   use_your_setup - a fish the player has at least glimpsed that the setup
//                    they have on right now can already catch
//   make_money     - the setup that earns the most per cast here
//
// The helper only ever names a fish the Journal has named (phase 3 or more),
// except in use_your_setup, which is about a fish the player has glimpsed and
// so already has a card for - it is talked about by its jumbled name there.
// What it says about a fish is only what that card already shows.
// ---------------------------------------------------------------------------

/**
 * What the player's Journal card for this fish already shows: the
 * requirement rows it has earned so far, and the hints from fish that got
 * away. The helper never says more than this about a fish.
 */
function listKnownFacts(store, gameState, catchable, locationId) {
    const rows = listFishRequirements(store, catchable, locationId);
    const shown = countRevealedRequirements(store, gameState, catchable, rows.length);
    const glimpse = (gameState.glimpsed || {})[catchable.id];
    return {
        requirements: rows.slice(0, shown),
        hints: glimpse && Array.isArray(glimpse.hints) ? glimpse.hints.slice() : []
    };
}

/**
 * Where a rarity sits in the game's rarity ladder (vocabulary.rarities), so
 * "rare and up" follows the content rather than a list in code.
 */
function rarityRank(store, rarity) {
    const ladder = store.vocabulary.rarities || [];
    return ladder.indexOf(rarity);
}

/**
 * Every goal that has a real answer right now, each with its fish (when it
 * names one), the setup to use and what the Journal already says. Then the
 * two to offer, by goal_priority - money comes first when the player owns
 * so little that hardly anything here bites on it.
 *
 * Returns {
 *   nothingWorks   - true when nothing here bites on anything they own; the
 *                    helper then says so, takes no money and suggests boxes
 *   littleGear     - true when only a few fish here bite on what they own
 *   suggestBoxes   - true in either case
 *   available: [goal], offered: [goal] (at most two)
 * }
 * where goal is { id, priority, catchable (or null), setup, chance,
 * valuePerCast, facts (or null), likely (make_money only) }.
 */
function chooseHelperGoals(store, gameState, analysis) {
    const config = getGearHelperConfig(store);
    const locationId = analysis.location ? analysis.location.id : gameState.world.location;
    const reachable = analysis.fish.filter(row => row.best !== null);
    const nothingWorks = reachable.length === 0;
    const littleGear = !nothingWorks && reachable.length <= config.littleGearFish;
    const available = [];

    // chase_rare: the rarest named fish the player can go after, then the
    // one most likely to bite.
    const rareFloor = rarityRank(store, config.rareFrom);
    const rareChoices = reachable.filter(row => row.phase >= 3
        && rareFloor >= 0 && rarityRank(store, row.catchable.rarity) >= rareFloor);
    rareChoices.sort((first, second) =>
        (rarityRank(store, second.catchable.rarity) - rarityRank(store, first.catchable.rarity))
        || (second.best.chance - first.best.chance));
    if (rareChoices.length > 0) {
        const row = rareChoices[0];
        available.push({
            id: "chase_rare",
            priority: config.goalPriority.chase_rare,
            catchable: row.catchable,
            setup: row.best.setup,
            chance: row.best.chance,
            valuePerCast: row.best.valuePerCast,
            facts: listKnownFacts(store, gameState, row.catchable, locationId)
        });
    }

    // fix_the_hint: a fish that turned the player down (Journal phase 2, with
    // hints) and that gear they already own would catch. The helper says what
    // to change from the setup on now (Angel, plan question 6: show owned
    // gear that fixes the problem). The fish is called by its jumbled name.
    const hintChoices = reachable.filter(function (row) {
        const glimpse = (gameState.glimpsed || {})[row.catchable.id];
        return row.phase === 2 && glimpse && Array.isArray(glimpse.hints) && glimpse.hints.length > 0;
    });
    hintChoices.sort((first, second) =>
        (rarityRank(store, second.catchable.rarity) - rarityRank(store, first.catchable.rarity))
        || (second.best.chance - first.best.chance));
    if (hintChoices.length > 0) {
        const row = hintChoices[0];
        available.push({
            id: "fix_the_hint",
            priority: config.goalPriority.fix_the_hint,
            catchable: row.catchable,
            setup: row.best.setup,
            chance: row.best.chance,
            valuePerCast: row.best.valuePerCast,
            facts: listKnownFacts(store, gameState, row.catchable, locationId)
        });
    }

    // fill_journal: a fish caught a few times whose card isn't full yet -
    // the fewest catches first, then the likeliest to bite.
    const fullAt = getJournalCardConfig(store).fullInfoCatches;
    const fillChoices = reachable.filter(row => row.caughtCount > 0 && row.phase < 4);
    fillChoices.sort((first, second) => (first.caughtCount - second.caughtCount)
        || (second.best.chance - first.best.chance));
    if (fillChoices.length > 0) {
        const row = fillChoices[0];
        available.push({
            id: "fill_journal",
            priority: config.goalPriority.fill_journal,
            catchable: row.catchable,
            setup: row.best.setup,
            chance: row.best.chance,
            valuePerCast: row.best.valuePerCast,
            catchesToFull: Math.max(1, fullAt - row.caughtCount),
            caughtCount: row.caughtCount,
            facts: listKnownFacts(store, gameState, row.catchable, locationId)
        });
    }

    // come_back_later: a fish the player knows that won't bite until the time,
    // weather or season changes, and the owned setup to bring when it does.
    // What it is waiting on is only named when its Journal card shows that
    // row; otherwise the helper just says "another time of day" and so on.
    if (analysis.comeBackLater && analysis.comeBackLater.length > 0) {
        const found = analysis.comeBackLater[0];
        const facts = listKnownFacts(store, gameState, found.catchable, locationId);
        const shownKeys = facts.requirements.map(row => row.key);
        available.push({
            id: "come_back_later",
            priority: config.goalPriority.come_back_later,
            catchable: found.catchable,
            setup: found.setup,
            chance: null,
            valuePerCast: 0,
            facts: facts,
            waitingOn: found.waitingOn.map(item => ({
                field: item.field,
                values: shownKeys.includes(item.field) ? item.values : null
            }))
        });
    }

    // use_your_setup: a fish with a Journal card that the setup on right now
    // already suits - the rarest, then the likeliest.
    const currentChoices = analysis.fish.filter(row => row.phase >= 2 && row.onCurrentSetup !== null);
    currentChoices.sort((first, second) =>
        (rarityRank(store, second.catchable.rarity) - rarityRank(store, first.catchable.rarity))
        || (second.onCurrentSetup.chance - first.onCurrentSetup.chance));
    if (currentChoices.length > 0) {
        const row = currentChoices[0];
        const current = estimateEquippedSetup(store, gameState).gear;
        available.push({
            id: "use_your_setup",
            priority: config.goalPriority.use_your_setup,
            catchable: row.catchable,
            setup: { gear: current, depth: row.onCurrentSetup.depth, isCurrent: true },
            chance: row.onCurrentSetup.chance,
            valuePerCast: row.onCurrentSetup.chance * row.value,
            facts: listKnownFacts(store, gameState, row.catchable, locationId)
        });
    }

    // make_money: the setup that earns the most per cast. It names only the
    // fish the Journal has named among what it is likely to bring in.
    if (analysis.moneySetup) {
        available.push({
            id: "make_money",
            priority: littleGear
                ? Math.max(config.goalPriority.chase_rare, config.goalPriority.use_your_setup) + 1
                : config.goalPriority.make_money,
            catchable: null,
            setup: analysis.moneySetup.setup,
            chance: null,
            valuePerCast: analysis.moneySetup.valuePerCast,
            facts: null,
            likely: analysis.moneySetup.likely.map(item => ({
                catchable: item.catchable,
                chance: item.chance,
                isNamed: computeJournalPhase(store, gameState, item.catchable.id) >= 3
            }))
        });
    }

    // discover_new: the setup most likely to land a fish the player has
    // never caught. It never says which fish, or how rare (plan honesty
    // rule: the helper must not be a cheap way round the Journal).
    if (analysis.discoverSetup) {
        available.push({
            id: "discover_new",
            priority: config.goalPriority.discover_new,
            catchable: null,
            setup: analysis.discoverSetup.setup,
            chance: analysis.discoverSetup.chance,
            valuePerCast: 0,
            facts: null
        });
    }

    // Nothing here bites on anything they own: no goals at all, so nothing
    // is offered or charged for - the helper just suggests boxes.
    const offered = nothingWorks ? [] : available.slice().sort((first, second) => second.priority - first.priority).slice(0, 2);

    return {
        nothingWorks: nothingWorks,
        littleGear: littleGear,
        suggestBoxes: nothingWorks || littleGear,
        available: available,
        offered: offered
    };
}

/**
 * What one piece of advice costs at this venue (game_config gear_helper
 * fee_by_tier), or 0 for the very first one when first_use_free is on.
 */
function computeGearHelperFee(store, gameState) {
    const config = getGearHelperConfig(store);
    const helperUses = gameState.gearHelperUses || 0;
    if (config.firstUseFree && helperUses === 0) {
        return 0;
    }
    const location = findById(store, gameState.world.location);
    const fee = location ? config.feeByTier[location.tier] : null;
    return typeof fee === "number" ? fee : 0;
}

// ---------------------------------------------------------------------------
// What the player sees and pays for (plan step 3)
//
// The words the dock character says, the fee, and turning a suggestion into
// a saved setup. The character's name and opening line come from the
// venue's "helper" block in locations.json, so they can be changed without
// touching code. Everything here still only reads gameState, except
// payForGearHelper, which takes the fee.
// ---------------------------------------------------------------------------

/**
 * The dock character at this venue: { name, role, greeting }. A venue with
 * no helper block in locations.json gets a plain stand-in, so a new venue
 * never breaks the button.
 */
function findVenueHelper(store, locationId) {
    const location = findById(store, locationId);
    const helper = location && location.helper ? location.helper : {};
    return {
        name: typeof helper.name === "string" && helper.name ? helper.name : "The dock hand",
        role: typeof helper.role === "string" ? helper.role : "",
        greeting: typeof helper.greeting === "string" && helper.greeting
            ? helper.greeting : "Let's have a look at what you've got."
    };
}

/**
 * What asking costs right now: the venue's fee, or nothing the very first
 * time. Every new piece of advice is paid for - one payment, one tip
 * (Angel, 2026-10-11).
 */
function computeGearHelperPriceNow(store, gameState) {
    return computeGearHelperFee(store, gameState);
}

/**
 * Takes the fee for new advice. The screen only calls this once the helper
 * has found something worth saying, so a player is never charged for
 * "nothing works" (Angel, plan question 11).
 *
 * Paying clears the last tip: the player is about to pick a new one.
 *
 * Returns { ok, charged, message }.
 */
function payForGearHelper(store, gameState) {
    const fee = computeGearHelperFee(store, gameState);
    if (gameState.money < fee) {
        return { ok: false, charged: 0,
            message: "Advice here costs " + formatMoney(fee) + ", and you have " + formatMoney(gameState.money) + "." };
    }
    if (fee > 0) {
        gameState.money -= fee;
        recordMoney(gameState, "spent", "gearHelper", fee);
    }
    gameState.gearHelperUses = (gameState.gearHelperUses || 0) + 1;
    gameState.gearHelperLastTip = null;
    return { ok: true, charged: fee, message: "" };
}

/**
 * Pays for advice and keeps the two goals on offer in the save, written out
 * in full, so leaving the tab or closing the game before picking doesn't
 * waste the money. Only plain words and ids are kept, nothing that has to
 * be worked out again.
 *
 * Returns { ok, charged, message }.
 */
function buyGearHelperOffer(store, gameState, choice) {
    const payment = payForGearHelper(store, gameState);
    if (!payment.ok) {
        return payment;
    }
    gameState.gearHelperOffer = {
        goals: choice.offered.map(function (goal) {
            const card = writeHelperGoalCard(store, gameState, goal);
            return { title: card.title, line: card.line, tip: writeHelperTip(store, gameState, goal, choice) };
        })
    };
    return payment;
}

/**
 * Picks one of the goals paid for. That one becomes the last tip, and the
 * other is gone - one payment gets one tip (Angel, 2026-10-11).
 */
function pickGearHelperGoal(gameState, index) {
    const offer = gameState.gearHelperOffer;
    if (!offer || !Array.isArray(offer.goals) || !offer.goals[index]) {
        return null;
    }
    gameState.gearHelperLastTip = offer.goals[index].tip;
    gameState.gearHelperOffer = null;
    return gameState.gearHelperLastTip;
}

/**
 * One piece of advice, written out so it can be read again later, even
 * after closing the game: who said it, where and when, the words, the
 * setup and what to light up in the bag.
 */
function writeHelperTip(store, gameState, goal, choice) {
    const helper = findVenueHelper(store, gameState.world.location);
    const location = findById(store, gameState.world.location);
    const advice = writeHelperAdvice(store, gameState, goal, choice);
    const card = writeHelperGoalCard(store, gameState, goal);
    const highlight = { instanceIds: [], contentIds: [] };
    for (const slotName of Object.keys(goal.setup.choices || {})) {
        const picked = goal.setup.choices[slotName];
        if (!picked) {
            continue;
        }
        if (picked.instance) {
            highlight.instanceIds.push(picked.instance.instanceId);
        }
        highlight.contentIds.push(picked.entry.id);
    }
    const aim = goal.catchable ? nameFishForHelper(store, gameState, goal.catchable) : card.title;
    return {
        helperName: helper.name,
        place: location ? location.name : "",
        when: describeHelperWhen(gameState),
        goalTitle: card.title,
        says: advice.says,
        isCurrent: goal.setup.isCurrent === true,
        setup: advice.setup,
        facts: advice.facts,
        tips: advice.tips,
        slots: listHelperSetupSlots(goal.setup),
        setupName: (helper.name + "'s pick: " + aim).slice(0, 40),
        highlight: highlight
    };
}

/**
 * "day 3, at dawn, in rain weather" - when a tip was given, so reading it again
 * later makes clear it was for that moment.
 */
function describeHelperWhen(gameState) {
    const world = gameState.world;
    const parts = ["day " + world.day];
    if (world.time) {
        parts.push(world.time === "day" ? "during the day" : "at " + readableId(world.time));
    }
    if (world.weather) {
        parts.push("in " + readableId(world.weather) + " weather");
    }
    return parts.join(", ");
}

/**
 * The name the player knows a fish by: its real name once the Journal has
 * named it (phase 3 or more), otherwise the jumbled name on its card.
 */
function nameFishForHelper(store, gameState, catchable) {
    return computeJournalPhase(store, gameState, catchable.id) >= 3
        ? catchable.name : makeNameAnagram(catchable);
}

/**
 * The tackle boxes sold for this venue's tier, by name, from tackleboxes.json.
 */
function listBoxesForVenueTier(store, locationId) {
    const location = findById(store, locationId);
    return (store.lists.tackleboxes || [])
        .filter(box => location && box.tier === location.tier)
        .map(box => box.name);
}

/**
 * The title and one line on a goal's choice card.
 */
function writeHelperGoalCard(store, gameState, goal) {
    if (goal.id === "chase_rare") {
        return { title: "Chase something rare",
            line: "Go after the " + goal.catchable.name + " (" + readableId(goal.catchable.rarity) + ")." };
    }
    if (goal.id === "use_your_setup") {
        return { title: "Use what you've got on",
            line: "Your setup already suits a fish in your Journal." };
    }
    if (goal.id === "fix_the_hint") {
        return { title: "Win over a fish that said no",
            line: "Something in your Journal turned you down. Here's what fixes it." };
    }
    if (goal.id === "come_back_later") {
        return { title: "Come back later",
            line: "A fish you know won't bite yet. Here's when, and what to bring." };
    }
    if (goal.id === "fill_journal") {
        return { title: "Fill in your Journal",
            line: "Catch more " + goal.catchable.name + " to finish its card." };
    }
    if (goal.id === "discover_new") {
        return { title: "Discover a new species",
            line: "Go after something you've never caught here." };
    }
    if (goal.id === "make_money") {
        return { title: "Make some money",
            line: "The setup from your bag that should earn the most here." };
    }
    return { title: readableId(goal.id), line: "" };
}

/**
 * Everything the dock character says once a goal is picked.
 *
 * Returns {
 *   says: [sentence]  - the advice itself
 *   setup: [{ slot, name }] - what to put on, from describeHelperSetup
 *   facts: [sentence] - what the fish's Journal card already shows
 *   tips: [sentence]  - worn gear, lower-tier gear, few options
 * }
 * It never gives a number for the odds - only words like "a fair chance".
 */
function writeHelperAdvice(store, gameState, goal, choice) {
    const config = getGearHelperConfig(store);
    const says = [];
    const facts = [];
    const tips = [];

    if (goal.id === "chase_rare") {
        says.push("The " + goal.catchable.name + " is " + readableId(goal.catchable.rarity)
            + ", and this is the best you can do for it with what you own.");
        says.push("Each cast, you've " + describeHelperChance(store, goal.chance) + " at one.");
    } else if (goal.id === "use_your_setup") {
        const name = nameFishForHelper(store, gameState, goal.catchable);
        says.push("What you've got on already suits the one in your Journal as \"" + name + "\".");
        says.push("Fish it in " + goal.setup.depth + " water. Each cast, you've "
            + describeHelperChance(store, goal.chance) + " at one.");
    } else if (goal.id === "fix_the_hint") {
        const name = nameFishForHelper(store, gameState, goal.catchable);
        says.push("The one in your Journal as \"" + name + "\" turned you down. Your notes say why.");
        const changes = describeHelperChanges(store, gameState, goal.setup);
        says.push(changes.length > 0
            ? "You already own the fix: " + joinWithAnd(changes) + "."
            : "What you've got on is right, so keep at it.");
        says.push("Each cast, you've " + describeHelperChance(store, goal.chance) + " at one.");
    } else if (goal.id === "fill_journal") {
        says.push("You've landed the " + goal.catchable.name + " "
            + describeHelperTimes(goal.caughtCount) + ". Bring in "
            + describeHelperCount(goal.catchesToFull) + " more and its Journal card fills in.");
        says.push("Each cast, you've " + describeHelperChance(store, goal.chance) + " at one with this.");
    } else if (goal.id === "come_back_later") {
        const name = nameFishForHelper(store, gameState, goal.catchable);
        says.push("The " + (name === goal.catchable.name ? name : "one in your Journal as \"" + name + "\"")
            + " won't bite right now, whatever you put on.");
        says.push("Come back " + joinWithAnd(goal.waitingOn.map(describeHelperWait))
            + ", and bring what's below.");
    } else if (goal.id === "discover_new") {
        says.push("There's something here you've never landed, and it'd take this right now.");
        says.push("I won't spoil what it is. Each cast, you've " + describeHelperChance(store, goal.chance)
            + " at something new.");
    } else if (goal.id === "make_money") {
        says.push("Out of everything in your bag, this should earn you the most here.");
        const named = (goal.likely || []).filter(item => item.isNamed).slice(0, 3)
            .map(item => item.catchable.name);
        const unnamed = (goal.likely || []).some(item => !item.isNamed);
        if (named.length > 0) {
            says.push("You'll mostly bring in " + joinWithAnd(named)
                + (unnamed ? ", and a few you haven't met yet." : "."));
        } else if (unnamed) {
            says.push("It'll bring in fish you haven't met yet, so keep an eye on your Journal.");
        }
    }

    if (goal.facts) {
        for (const row of goal.facts.requirements) {
            facts.push(row.label + ": " + row.value);
        }
        for (const hint of goal.facts.hints) {
            facts.push(String(hint));
        }
    }

    if (goal.setup.choices) {
        for (const slotName of ["rod", "reel", "line"]) {
            const held = goal.setup.choices[slotName];
            if (held && held.conditionFraction < config.wornWarningBelow) {
                tips.push("Your " + held.entry.name + " is nearly worn out.");
            }
        }
    }
    tips.push(...writeHelperMarketAndTrophyTips(store, gameState, goal));

    const escape = computeOutclassedGear(store, goal.setup.gear, gameState.world.location).chance;
    if (escape > 0) {
        tips.push("Some of this gear is from an easier place than this, so more fish will slip off here.");
    }
    if (choice && choice.suggestBoxes) {
        const boxes = listBoxesForVenueTier(store, gameState.world.location);
        tips.push("You don't own much that works here yet."
            + (boxes.length > 0 ? " " + capitaliseFirstLetter(addArticle(joinWithOr(boxes))) + " would give you more to work with." : ""));
    }

    return { says: says, setup: describeHelperSetup(goal.setup), facts: facts, tips: tips };
}

/**
 * What the dock character says when nothing here would bite on anything the
 * player owns. No money is taken for this.
 */
function writeHelperNothingWorks(store, gameState) {
    const boxes = listBoxesForVenueTier(store, gameState.world.location);
    const says = ["Nothing here would bite on anything in your bag right now."];
    says.push("Every bait is on the Shop's Bait tab"
        + (boxes.length > 0 ? ", and " + addArticle(joinWithOr(boxes)) + " could give you more to try." : "."));
    says.push("No charge for that.");
    return says;
}

/**
 * The content ids a suggested setup uses, slot by slot, in the shape a saved
 * setup keeps them (saveSetupSlots in shop.js).
 */
function listHelperSetupSlots(setup) {
    const slots = {};
    for (const slotName of ["rod", "reel", "line", "bait", "lure", "rig"]) {
        slots[slotName] = setup.gear[slotName] ? setup.gear[slotName].id : null;
    }
    return slots;
}

/**
 * What to change from the setup on the rod now to get to a suggested one,
 * in words: "swap your Worm for Cutbait", "add a Carolina Rig", "fish deep
 * water". Only names gear the player owns - the suggestion is built from
 * their own bag.
 */
function describeHelperChanges(store, gameState, setup) {
    const current = resolveSetupGear(store, gameState);
    const changes = [];
    for (const slotName of ["rod", "reel", "line", "bait", "lure", "rig"]) {
        const now = current[slotName] || null;
        const wanted = setup.gear[slotName] || null;
        if ((now ? now.id : null) === (wanted ? wanted.id : null)) {
            continue;
        }
        if (now && wanted) {
            changes.push("swap your " + now.name + " for the " + wanted.name);
        } else if (wanted) {
            changes.push("add your " + wanted.name);
        } else {
            changes.push("take the " + now.name + " off");
        }
    }
    if (setup.depth && setup.depth !== gameState.world.depth) {
        changes.push("fish " + setup.depth + " water");
    }
    return changes;
}

/**
 * "once", "twice", "three times" - small counts in words, so the helper
 * never shows a digit (its advice stays number-free).
 */
function describeHelperTimes(count) {
    if (count === 1) {
        return "once";
    }
    if (count === 2) {
        return "twice";
    }
    return describeHelperCount(count) + " times";
}

function describeHelperCount(count) {
    const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
    return count >= 0 && count < words.length ? words[count] : "a few";
}

/**
 * When a "come back later" fish will bite, in words: "at dawn or dusk",
 * "when it's rain or storm", "in spring". values is null when the Journal
 * card doesn't show that row yet, and then it stays vague.
 */
function describeHelperWait(item) {
    const words = item.values ? joinWithOr(item.values.map(readableId)) : null;
    if (item.field === "time") {
        return words ? "at " + words : "at another time of day";
    }
    if (item.field === "weather") {
        return words ? "when the weather is " + words : "in different weather";
    }
    if (item.field === "seasons") {
        return words ? "in " + words : "in another season";
    }
    return "another time";
}

/**
 * Tips about money a goal's fish could bring in beyond its price: a market
 * want it matches, and the trophy wall (Angel, plan question 9) - an empty
 * spot worth filling with a good-sized one, or a mount worth swapping
 * because this setup brings in a fish whose trophy would earn more per cast
 * than the one up there now. Only fish the Journal has named are talked
 * about. Returns a list of sentences, often empty.
 */
function writeHelperMarketAndTrophyTips(store, gameState, goal) {
    const tips = [];
    const locationId = gameState.world.location;
    const named = (goal.likely || (goal.catchable ? [{ catchable: goal.catchable, chance: goal.chance || 0 }] : []))
        .filter(item => computeJournalPhase(store, gameState, item.catchable.id) >= 3);
    if (named.length === 0) {
        return tips;
    }

    // A market want this setup's fish would count towards.
    const wants = (gameState.activeBonuses || []).filter(bonus => minutesLeftOnBonus(gameState, bonus) > 0);
    const caughtHere = { caughtAtLocation: locationId, sizeInPounds: null };
    if (wants.some(bonus => named.some(item => bonusAppliesTo(store, bonus, item.catchable, caughtHere, gameState)))) {
        tips.push("The market's paying extra for some of what this brings in, so sell while the want lasts.");
    }

    // The trophy wall for this tier.
    const location = findById(store, locationId);
    if (!location) {
        return tips;
    }
    const wallName = "display_" + location.tier;
    const wall = gameState.inventory[wallName] || [];
    const aimBonus = ((store.gameConfig.mounted_trophy || {}).sell_bonus_by_band || {})[getGearHelperConfig(store).trophyAimBand];
    if (!(aimBonus > 0)) {
        return tips;
    }
    const aimWords = readableId(getGearHelperConfig(store).trophyAimBand);

    // What a good-sized mount of each named fish would add per cast, for
    // fish that aren't on a wall yet.
    let bestNew = null;
    for (const item of named) {
        if (!(item.chance > 0) || listMountedItemsForSpecies(store, gameState, item.catchable.id).length > 0) {
            continue;
        }
        const perCast = item.chance * estimateHelperFishValue(store, gameState, item.catchable, locationId) * aimBonus;
        if (!bestNew || perCast > bestNew.perCast) {
            bestNew = { catchable: item.catchable, perCast: perCast };
        }
    }
    if (!bestNew) {
        return tips;
    }

    if (wall.length < getCapacity(store, gameState, wallName)) {
        tips.push("There's an empty spot on your " + location.tier + " trophy wall. Land a "
            + aimWords + " " + bestNew.catchable.name + " and mount it, and every one after sells for more.");
        return tips;
    }

    // The wall is full: is anything up there earning less than this would?
    // A mount's share of a fish's price is bonus / (1 + bonus), counted at
    // how often this setup brings that fish in.
    let weakest = null;
    for (const mounted of wall) {
        const catchable = findById(store, mounted.contentId);
        if (!catchable) {
            continue;
        }
        const bonus = computeMountedTrophyBonus(store, gameState, catchable).sellBonusFraction;
        const likely = named.find(item => item.catchable.id === catchable.id);
        const perCast = likely
            ? likely.chance * estimateHelperFishValue(store, gameState, catchable, locationId) * bonus / (1 + bonus)
            : 0;
        if (!weakest || perCast < weakest.perCast) {
            weakest = { catchable: catchable, perCast: perCast };
        }
    }
    if (weakest && bestNew.perCast > weakest.perCast * (1 + getGearHelperConfig(store).sameSetupMargin)) {
        tips.push("With this setup, a " + aimWords + " " + bestNew.catchable.name + " on your "
            + location.tier + " wall would earn you more than your " + weakest.catchable.name + " does up there.");
    }
    return tips;
}
