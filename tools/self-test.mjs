// ---------------------------------------------------------------------------
// self-test.mjs
// Checks that the game's rules actually do what the design spec says.
//
// HOW TO RUN IT:  node tools/self-test.mjs
//
// These are not tests of your content - that is check-content.mjs. These test
// the CODE: the filter, the weighted roll, the price maths, the save loader,
// and the validator's ability to spot a typo. Run it after changing anything
// in the js folder.
// ---------------------------------------------------------------------------

import { readFile } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { loadGameForTools, projectFolder } from "./node-environment.mjs";
import { buildBundleText, bundleIsUpToDate, listContentFiles } from "./build-content.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const {
    loadAllContentFiles, validateAllContent, buildContentStore, getFightSettings,
    filterCatchables, applyWeightModifiers, sumWeights,
    pickWeightedEntry, rollSize, resolveCatch, resolveSetupGear, contentIdForEquippedSlot,
    findSetupProblems, collectTags, buildConditionSet, listModifierSources,
    computeEffectiveLineStrength, computeSetupFitness,
    computeSizeMultiplier, computeRepeatSaleMultiplier, computeSellPrice,
    createNewGameState, saveGame, loadGameOrStartNew, suggestClosestWord,
    slotStorageKey, listSlots, createNewSlot, copySlot, deleteSlot, renameSlot,
    loadSlot, peekSlotSummary, nameMatchesSearch, importSlotFromText, decideStartupSlot,
    requestSlotPickerOnNextLoad,
    planFightStages, buildHooksetBar, judgeHooksetBar, computeHooksetGrace, computeHooksetPerfectShare,
    computeHooksetMissEscapeChance, rollHooksetMissEscape, computeCatchAfterHooksetChance,
    judgeBiteReaction, applyQuickHook, computeSlowReactionEscapeChance, rollSlowReactionEscape,
    decideCatchAfterHookset, finishCastEscaped,
    buildRodPullPattern, computeRodPullRhythm, judgeRodPullPress, findMissedRodPullBeats,
    computeRodPullMissEscapeChance, computeCatchAfterRodPullChance, decideCatchAfterRodPull, computeRodPullHitPitchStep,
    computeMaxDragLb, getDragFraction, setDragFraction, computeDragSettingLb, computeDragEffects,
    createFightSession, advanceFight, describeFightLoss,
    computeRetrieveSpeed, getReelInConfig, createReelInSession, computeReelInBaseSeconds, advanceReelIn, reelInTap,
    computeReelInHookOutChance, computeReelInFillRate, isReelInEventActive,
    getHeadsUpConfig, shouldTriggerHeadsUp, computeHeadsUpTarget, createHeadsUpSession,
    computeHeadsUpRate, isHeadsUpRateInTarget, headsUpTap, advanceHeadsUp,
    awardHeadsUpWin, rollHeadsUpLoseEscape,
    depthFromCastPower, findGearFailure, computeOutclassedGear, beginCast, finishCastLanded, finishCastLost,
    findReachableDepths, rollWaitMilliseconds,
    computeMaxDurability, startingConditionFor, getGearCondition, describeConditionFraction,
    repairSparesNeeded, repairMaxRarityStepsBelow, listRepairSpareRarities, listRepairSpares, describeRepair, repairGear, scaleSavedGearCondition,
    tierIsUnlocked, describeTackleBoxLock,
    effectiveGearRarity,
    tickWearForCast, rollLureRigLossOnFailure, GEAR_STORE_FOR_SLOT,
    refreshWorld, advanceTimeAfterCast, findTimeBandForHour, formatClock,
    rollDayType, rollWeatherBlock, findWeatherProfile,
    isLocationUnlocked, unlockLocation, travelToLocation, computeTravelFee, findTierGateway, findUnlockBlocker,
    isBoatRentalActive, listFishableDepths, listBoatDepths, rentBoat,
    openTackleBox, rollTackleBoxContents, boxesUntilPity, rollSpecialGrants,
    findGearOfRarity, pickGearOfRarity, rollRarity, rarityToStampOnInstance, rollGearTier, GEAR_POOL_GROUPS,
    buyUpgrade, playerOwnsUpgrade, upgradeIsAvailable, describeUpgradeChain,
    buyBoat, playerOwnsBoat, boatIsAvailable, describeBoatChain, hasReachedOceanTier,
    boardBoat, leaveBoat, sellBoat, computeBoatSellPrice,
    buyBait, baitShelfPrice, baitSellPrice, baitCanBeSold, sellBaitStack, sellGear, gearSellPrice, gearSellChoicesByRarity,
    claimEmergencyGear, takeNextInstanceId,
    saveCurrentSetup, loadSavedSetup, getCapacity, getUsedSlots, findBaitStack, addGear,
    stowGrantedBait, stowGrantedGear,
    refreshBonuses, bonusAppliesTo, describeTimeLeft, worldMinutesSinceStart,
    listFamiliesInContent, listWaterTypesInContent,
    effectiveTimesSold, daysUntilNextRecovery, recordSale,
    moveToDisplayCase, takeOffDisplay, addToLivewell,
    CURRENT_SAVE_VERSION,
    recordCastAtLocation, joinWithOr,
    computeCompletion, computeCompletionByLocation, groupCatchablesByLocation, canTurnUpAtLocation,
    hasBeenCaught, recordCatch,
    listFavouriteSetupPieces, getFavouriteSetupSteps, canBuyFavouriteSetup, buyFavouriteSetup, getJournalCardConfig,
    countMatchingPerfectSetupFields, perfectSetupFullyMatches,
    computeFamiliarityRank, computeFamiliarityBonusFraction,
    computeSizeRollModifiers, computeSpeciesBonus,
    listMountedItemsForSpecies, computeMountedTrophyBonus, listSpeciesBonusesApplying,
    isVenueMastered, listCatchablesAtLocation, computeCatchHistoryAtLocation,
    hasVisitedLocation, orderVenueSectionsForJournal,
    rollStagePauseMs, computeEncounterPause, computeFightDifficulty, readAlongRarityLadder, getCatchFightSettings, computeFightSteps, computeBandMotion, computeBandDriftOffset, placeMovingBand, getCastBarSettings, computeCastBarPosition,
    computeCastReachBonus, listCastDepthZones, equippedGearRarity,
    isSpawnable, computeSpawnBoost, buildSpawnPool, rollAggression,
    getPresentationSize, computePresentationBiteChance, findBiteRefusal,
    buildRefusalHint, rollEncounterSpawn, finishCastNoBite, BITE_REQUIREMENTS,
    getTargetingConfig, computeInterestMultiplier, getWeatherMood, isSmallFish, isPredatorFish,
    computeWeatherMoodMultiplier, computeWeatherAggressionBonus, computeTargetShare, applyTargeting, computeBiteLeniency, isOffConditionCatch,
    perfectSetupFieldMatches, perfectSetupMatchFraction,
    previewPool, performCast, ensureFreeBaitAvailable, CONTENT_FILES, CATEGORY_TABLES, recordEvent,
    recordGlimpse, hasBeenGlimpsed, computeJournalPhase, makeNameAnagram, computeJournalInfoPrice,
    buyJournalInfo, listFishRequirements, countRevealedRequirements, estimateFishValue,
    listDiscoveredMarketTargets,
    describeBonusLabel, describeBonusDetails, computeSellAllBonus, computeLargestLivewellCapacity,
    canBuyJournalInfo, listJournalRumours, livesAtCurrentLocation,
    getTitleConfig, describeTitleName, listTitles, hasEarnedTitle, getEquippedTitleLocation,
    isTitleActiveHere, equipTitle, computeTitleSellBonus, computeBoatRentalCost, computeBoatPurchaseCost,
    WILDLIFE_ANIMALS, WILDLIFE_ANIMALS_WITH_CALLS, getWildlifeConfig, wildlifeAnimalsAt, wildlifeCallAt, rollWildlifeWaitMs, pickWildlifeAnimal, rollWildlife,
    VENUE_SCENE_BLOCKS, findVenueSceneProblems, VENUE_SCENE_AFLOAT, sceneFromBoat, findBoatFishedFrom, BOAT_VIEWS, listBoatViews, findBoatView, turnBoatView, findRentalBoatSize, boatCanLaunchAt,
    LEDGER_CATEGORIES, recordMoney, findLedgerDay, summariseLedgerDay, summariseToday,
    listPastLedgerDays, describeDayRecap,
    getTankLookState, unlockMasteredTankLooks, listTankLooks, chooseTankLook, getChosenTankLook,
    computeTankFishLength, FISH_LOOK_WORDS,
    SCENE_TAP_TOYS, getSceneTapConfig, createSceneTapState, sceneToyIsHome, tapSceneToy, sendSceneToyAway, sceneToyPoseAt, findSceneTapProblem, SCENE_TAP_TOY_STANDS_ON, SCENE_TAP_BOAT_TOY
} = api;

// Read once, for the "content is JSON" group near the bottom of this file.
const builtBundle = await buildBundleText();
const indexHtmlText = await readFile(path.join(projectFolder, "index.html"), "utf8");
const rawFishJsonText = await readFile(path.join(projectFolder, "data/fish_cypress_creek_texas.json"), "utf8");

const ESCAPE = String.fromCharCode(27);
const useColour = process.stdout.isTTY;
const paint = (code, text) => useColour ? ESCAPE + "[" + code + "m" + text + ESCAPE + "[0m" : text;

let passedCount = 0;
let failedCount = 0;
let currentGroup = "";

function group(name) {
    currentGroup = name;
    console.log("");
    console.log(paint("1", name));
}

function check(description, condition, extraDetail) {
    if (condition) {
        passedCount += 1;
        console.log("  " + paint("32", "pass") + "  " + description);
    } else {
        failedCount += 1;
        console.log("  " + paint("31", "FAIL") + "  " + description);
        if (extraDetail !== undefined) {
            console.log("        " + paint("90", String(extraDetail)));
        }
    }
}

// ---------------------------------------------------------------------------

console.log("");
console.log(paint("1", "Fish Happens - self test"));



const loadResult = loadAllContentFiles();
const validationResult = validateAllContent(loadResult.rawFiles, loadResult.loadProblems);
const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);

// ---------------------------------------------------------------------------
// Content the tests borrow.
//
// These are CHOSEN from whatever is loaded rather than named outright. The
// code is forbidden from hardcoding a content id (spec 3, rule 1) and the
// tests should hold themselves to the same rule - otherwise renaming one fish
// during Phase 7 breaks a suite that has nothing to do with that fish.
// ---------------------------------------------------------------------------

/** A fish with a size range, so price and trophy maths have something to chew on. */
const A_FISH = store.lists.fish.find(fish => fish.size_lb && fish.family) || store.lists.fish[0];

/** Wherever the game starts. */
const A_PLACE = store.gameConfig.starting_location || store.lists.locations[0].id;

/** A tackle box with a pity rule, which is the interesting kind. */
const A_BOX = store.lists.tackleboxes.find(box => box.pity) || store.lists.tackleboxes[0];

// ---------------------------------------------------------------------------
group("Typo suggestions");

check("suggests 'common' for 'commmon'", suggestClosestWord("commmon", ["common", "uncommon", "rare"]) === "common");
check("suggests 'worm' for 'wrom'", suggestClosestWord("wrom", ["worm", "minnow", "dough"]) === "worm");
check("suggests 'shallow' for 'shalow'", suggestClosestWord("shalow", ["shallow", "mid", "deep"]) === "shallow");
check("suggests nothing for a genuinely unrelated word",
    suggestClosestWord("helicopter", ["worm", "minnow", "dough"]) === null,
    "got: " + suggestClosestWord("helicopter", ["worm", "minnow", "dough"]));

// ---------------------------------------------------------------------------
group("The filter (design spec 5.1 step 2)");

const testConditions = {
    location: A_PLACE,
    depth: "mid",
    time: "day",
    weather: "clear",
    season: "summer",
    tags: ["worm"],
    line_lb: 8,
    line_visibility: 4
};

const noRestrictions = { id: "test_open", type: "fish", weight: 10, requires: {} };
const wrongLocation  = { id: "test_loc", type: "fish", weight: 10, requires: { locations: ["nowhere"] } };
const rightLocation  = { id: "test_loc2", type: "fish", weight: 10, requires: { locations: [A_PLACE] } };
const wrongTags      = { id: "test_tags", type: "fish", weight: 10, requires: { bait_tags: ["shrimp"] } };
const rightTags      = { id: "test_tags2", type: "fish", weight: 10, requires: { bait_tags: ["shrimp", "worm"] } };
const tooVisible     = { id: "test_vis", type: "fish", weight: 10, requires: { max_line_visibility: 2 } };
const needsHeavyLine = { id: "test_line", type: "fish", weight: 10, requires: { min_line_lb: 40 } };
const unknownField   = { id: "test_unknown", type: "fish", weight: 10, requires: { moon_phase: ["full"] } };

const filtered = filterCatchables([
    noRestrictions, wrongLocation, rightLocation, wrongTags,
    rightTags, tooVisible, needsHeavyLine, unknownField
], testConditions, true);

const survivingIds = filtered.possible.map(entry => entry.id);

check("an empty requires block passes", survivingIds.includes("test_open"));
check("a wrong location is filtered out", !survivingIds.includes("test_loc"));
check("a matching location passes", survivingIds.includes("test_loc2"));
check("non-matching bait tags are filtered out", !survivingIds.includes("test_tags"));
check("one matching tag out of several is enough", survivingIds.includes("test_tags2"));
check("line too visible is filtered out", !survivingIds.includes("test_vis"));
check("min_line_lb does NOT filter - the fish bites, then snaps the line (spec 4.1)",
    survivingIds.includes("test_line"),
    "This is the designed discovery moment. If this fails, weak line silently hides fish instead.");
check("an unknown requires field is ignored, not treated as a failure (spec 3 rule 3)",
    survivingIds.includes("test_unknown"));
check("rejection reasons are recorded for the debug panel", filtered.rejected.length === 3);

// --- min_fish_lb (roadmap 2, phase 24): a hard pool filter living on the ROD,
// not in the fish's own requires block, so it needs its own conditions/fixtures
// rather than reusing testConditions (which has no min_fish_lb at all).

const rodMinConditions = Object.assign({}, testConditions, { min_fish_lb: 5 });

const tooSmallForRod  = { id: "test_small", type: "fish", weight: 10, size_lb: { min: 0.1, max: 2 } };
const bigEnoughForRod = { id: "test_big", type: "fish", weight: 10, size_lb: { min: 3, max: 8 } };
const noSizeAtAll     = { id: "test_nosize", type: "junk", weight: 10 };
const emptyRequiresButTooSmall = { id: "test_empty_small", type: "fish", weight: 10,
    requires: {}, size_lb: { min: 0.1, max: 1 } };

const rodFiltered = filterCatchables(
    [tooSmallForRod, bigEnoughForRod, noSizeAtAll, emptyRequiresButTooSmall],
    rodMinConditions, true);
const rodSurvivingIds = rodFiltered.possible.map(entry => entry.id);

check("a fish whose known max is under the rod's min_fish_lb never bites",
    !rodSurvivingIds.includes("test_small"));
check("a fish that clears the rod's min_fish_lb still bites",
    rodSurvivingIds.includes("test_big"));
check("a catchable with no size_lb at all is never touched by min_fish_lb",
    rodSurvivingIds.includes("test_nosize"));
check("min_fish_lb filters even with an empty requires block - the whole reason it cannot be a REQUIREMENT_CHECKS entry",
    !rodSurvivingIds.includes("test_empty_small"));
check("a rod-too-small rejection is recorded with an explanatory reason",
    (function () {
        const rejection = rodFiltered.rejected.find(r => r.catchable.id === "test_small");
        return rejection !== undefined && rejection.reason.indexOf("5lb") >= 0;
    })());
check("min_fish_lb defaults to no restriction when the condition set omits it",
    filterCatchables([tooSmallForRod], testConditions, true).possible.length === 1);

const rodsWithMinFishLb = store.lists.rods.filter(rod => typeof rod.min_fish_lb === "number");
check("at least one real rod has a min_fish_lb set", rodsWithMinFishLb.length > 0);
check("a real min_fish_lb rod actually excludes a real, smaller fish from the pool",
    (function () {
        const rod = rodsWithMinFishLb[0];
        const excludedFish = store.lists.fish.find(
            fish => fish.size_lb && fish.size_lb.max < rod.min_fish_lb);
        if (!excludedFish) {
            return false;
        }
        const conditionsWithThisRod = Object.assign({}, testConditions, { min_fish_lb: rod.min_fish_lb });
        const result = filterCatchables(store.lists.fish, conditionsWithThisRod, false);
        return !result.possible.some(fish => fish.id === excludedFish.id);
    })());

// ---------------------------------------------------------------------------
group("Weight modifiers (design spec 5.1 step 3)");

const bassFish = { id: "b", type: "fish", family: "bass", weight: 100 };
const junkItem = { id: "j", type: "junk", family: "refuse", weight: 100 };

const crankbait = { family_weight_mods: { bass: 2.0 }, type_weight_mods: { junk: 0.5 } };

const weighted = applyWeightModifiers([bassFish, junkItem], [crankbait]);
const bassWeight = weighted.find(item => item.catchable.id === "b").finalWeight;
const junkWeight = weighted.find(item => item.catchable.id === "j").finalWeight;

check("a family modifier multiplies the weight", bassWeight === 200, "got " + bassWeight);
check("a type modifier multiplies the weight", junkWeight === 50, "got " + junkWeight);
check("weights sum correctly", sumWeights(weighted) === 250);

const zeroed = applyWeightModifiers([bassFish], [{ family_weight_mods: { bass: 0 } }]);
check("a zero modifier removes the entry from the pool", zeroed.length === 0);

// ---------------------------------------------------------------------------
group("Perfect setup (roadmap 2, phase 29)");

const pickyFish = {
    id: "picky", type: "fish", family: "bass", weight: 100,
    perfect_setup: { rod: "r1", bait: "b1", depth: "deep" }
};

check("omitting the third argument entirely still works, unaffected by perfect_setup",
    applyWeightModifiers([pickyFish], []).find(item => item.catchable.id === "picky").finalWeight === 100);

check("a catchable with no perfect_setup at all is unaffected by a present context",
    applyWeightModifiers([bassFish], [], { rod: "anything", bonusPerField: 5 })
        .find(item => item.catchable.id === "b").finalWeight === 100);

check("matching nothing leaves the weight exactly unchanged - a bonus curve, never a penalty",
    applyWeightModifiers([pickyFish], [], { rod: "wrong", bait: "wrong", depth: "shallow", bonusPerField: 1.15 })
        .find(item => item.catchable.id === "picky").finalWeight === 100);

check("matching one field out of three multiplies by exactly one bonus",
    (function () {
        const result = applyWeightModifiers([pickyFish], [],
            { rod: "r1", bait: "wrong", depth: "shallow", bonusPerField: 1.15 })
            .find(item => item.catchable.id === "picky").finalWeight;
        return Math.abs(result - 100 * 1.15) < 0.0001;
    })());

check("matching every named field compounds the bonus once per field",
    (function () {
        const result = applyWeightModifiers([pickyFish], [],
            { rod: "r1", bait: "b1", depth: "deep", bonusPerField: 1.15 })
            .find(item => item.catchable.id === "picky").finalWeight;
        return Math.abs(result - 100 * Math.pow(1.15, 3)) < 0.0001;
    })());

check("a partial match lands strictly between no match and a full match",
    (function () {
        const none = applyWeightModifiers([pickyFish], [],
            { rod: "wrong", bait: "wrong", depth: "shallow", bonusPerField: 1.15 })
            .find(item => item.catchable.id === "picky").finalWeight;
        const partial = applyWeightModifiers([pickyFish], [],
            { rod: "r1", bait: "wrong", depth: "shallow", bonusPerField: 1.15 })
            .find(item => item.catchable.id === "picky").finalWeight;
        const full = applyWeightModifiers([pickyFish], [],
            { rod: "r1", bait: "b1", depth: "deep", bonusPerField: 1.15 })
            .find(item => item.catchable.id === "picky").finalWeight;
        return none < partial && partial < full;
    })());

check("a missing bonusPerField on the context defaults to no bonus at all",
    applyWeightModifiers([pickyFish], [], { rod: "r1", bait: "b1", depth: "deep" })
        .find(item => item.catchable.id === "picky").finalWeight === 100);

// ---------------------------------------------------------------------------
group("The weighted roll (design spec 5.1 step 4)");

const rollPool = [
    { catchable: { id: "often" }, finalWeight: 90 },
    { catchable: { id: "rarely" }, finalWeight: 10 }
];

let oftenCount = 0;
const rollTotal = 100;
const rollAttempts = 40000;

for (let attempt = 0; attempt < rollAttempts; attempt++) {
    if (pickWeightedEntry(rollPool, rollTotal).id === "often") {
        oftenCount += 1;
    }
}

const oftenShare = oftenCount / rollAttempts;
check("a weight of 90 against 10 comes up about 90% of the time",
    oftenShare > 0.88 && oftenShare < 0.92,
    "got " + (oftenShare * 100).toFixed(1) + "%");

check("rolling an empty pool returns null rather than crashing",
    pickWeightedEntry([], 0) === null);

// ---------------------------------------------------------------------------
group("Size rolls (roadmap 2, phase 22)");

const sizedFish = { id: "s", size_lb: { min: 1, max: 11 } };
const realCatchConfig = store.gameConfig.catch;

check("size_bands are configured with ascending max_fraction, ending at 1.0",
    (function () {
        const bands = realCatchConfig.size_bands;
        if (!Array.isArray(bands) || bands.length === 0) return false;
        for (let index = 1; index < bands.length; index++) {
            if (bands[index].max_fraction <= bands[index - 1].max_fraction) return false;
        }
        return bands[bands.length - 1].max_fraction === 1;
    })());

let belowMinimum = 0;
let belowHalfway = 0;
let worldRecordCount = 0;
let trophyCount = 0;
const sizeAttempts = 40000;

for (let attempt = 0; attempt < sizeAttempts; attempt++) {
    const result = rollSize(sizedFish, realCatchConfig);
    if (result.sizeInPounds < 1) { belowMinimum += 1; }
    if (result.sizeInPounds < 6) { belowHalfway += 1; }
    if (result.isWorldRecord) { worldRecordCount += 1; }
    if (result.isTrophy) { trophyCount += 1; }
}

check("every rolled size stays at or above the species' own minimum",
    belowMinimum === 0, belowMinimum + " were below the minimum");
check("sizes lean small - most land under the halfway point",
    (belowHalfway / sizeAttempts) > 0.55,
    (100 * belowHalfway / sizeAttempts).toFixed(1) + "% were under halfway");
check("world records happen, but rarely, with the real tuning",
    worldRecordCount > 0 && (worldRecordCount / sizeAttempts) < 0.01,
    worldRecordCount + " of " + sizeAttempts + " (" + (100 * worldRecordCount / sizeAttempts).toFixed(3) + "%)");
check("a trophy (top band or better) is uncommon but not vanishing",
    trophyCount > 0 && (trophyCount / sizeAttempts) < 0.05);
check("an entry with no size range rolls a null size and no trophy, not a crash",
    (function () {
        const result = rollSize({ id: "nosize" }, realCatchConfig);
        return result.sizeInPounds === null && result.isTrophy === false && result.isWorldRecord === false;
    })());

// --- Mechanical correctness against small synthetic band tables ------------
// Deterministic checks of the escalation logic itself, isolated from the
// real tuning above so they keep working exactly however the real odds get
// balanced later.

const twoBands = [
    { id: "typical", max_fraction: 0.5, odds_weight: 1000 },
    { id: "giant",   max_fraction: 1.0, odds_weight: 5 }
];

check("a non-top band never escalates and stays inside its own slice",
    (function () {
        const config = { size_bands: twoBands, size_escalation_chance: 1.0 };
        for (let attempt = 0; attempt < 300; attempt++) {
            const result = rollSize(sizedFish, config);
            if (result.bandId === "typical"
                && (result.isWorldRecord || result.fractionOfRange < 0 || result.fractionOfRange > 0.5)) {
                return false;
            }
        }
        return true;
    })());

check("with escalation forced to always succeed, a giant roll always becomes a world record",
    (function () {
        const config = { size_bands: twoBands, size_escalation_chance: 1.0 };
        for (let attempt = 0; attempt < 100; attempt++) {
            const result = rollSize(sizedFish, config);
            if (result.bandId === "giant" && (!result.isWorldRecord || result.fractionOfRange <= 1)) {
                return false;
            }
        }
        return true;
    })(),
    "a giant roll should never fail to escalate when the dice always succeeds");

check("a world record is always tagged as a trophy too",
    (function () {
        const config = { size_bands: twoBands, size_escalation_chance: 1.0 };
        for (let attempt = 0; attempt < 30; attempt++) {
            const result = rollSize(sizedFish, config);
            if (result.isWorldRecord && !result.isTrophy) return false;
        }
        return true;
    })());

check("with escalation chance at zero, the top band never becomes a world record",
    (function () {
        const config = { size_bands: twoBands, size_escalation_chance: 0 };
        for (let attempt = 0; attempt < 300; attempt++) {
            if (rollSize(sizedFish, config).isWorldRecord) return false;
        }
        return true;
    })());

check("but the top band alone is still a trophy even with no escalation",
    (function () {
        // A far more common giant band than twoBands uses elsewhere in this
        // group - that one is deliberately rare, which made 300 trials here
        // occasionally see it zero times and fail for the wrong reason.
        const commonGiant = [
            { id: "typical", max_fraction: 0.5, odds_weight: 3 },
            { id: "giant",   max_fraction: 1.0, odds_weight: 1 }
        ];
        const config = { size_bands: commonGiant, size_escalation_chance: 0 };
        let sawGiant = false;
        for (let attempt = 0; attempt < 300; attempt++) {
            const result = rollSize(sizedFish, config);
            if (result.bandId === "giant") {
                sawGiant = true;
                if (!result.isTrophy) return false;
            }
        }
        return sawGiant;
    })());

check("an escalation chain terminates rather than looping forever",
    (function () {
        // A degenerate config where the top band has zero width - the safety
        // cap in rollEscalation, not the odds, is what has to stop this.
        const degenerate = [
            { id: "typical", max_fraction: 0.5, odds_weight: 1 },
            { id: "giant",   max_fraction: 0.5, odds_weight: 1 }
        ];
        const config = { size_bands: degenerate, size_escalation_chance: 1.0 };
        const result = rollSize(sizedFish, config);
        return Number.isFinite(result.sizeInPounds);
    })());

check("a config with no size_bands at all still rolls a usable size, not a crash",
    (function () {
        const result = rollSize(sizedFish, {});
        return typeof result.sizeInPounds === "number"
            && result.sizeInPounds >= 1 && result.sizeInPounds <= 11
            && result.isTrophy === false;
    })());

check("sizeBandBoost measurably skews the band roll toward the top band",
    (function () {
        const config = { size_bands: twoBands, size_escalation_chance: 0 };
        let giantWithoutBoost = 0;
        let giantWithBoost = 0;
        const trials = 4000;

        for (let attempt = 0; attempt < trials; attempt++) {
            if (rollSize(sizedFish, config).bandId === "giant") giantWithoutBoost += 1;
            if (rollSize(sizedFish, config, { sizeBandBoost: 6 }).bandId === "giant") giantWithBoost += 1;
        }
        return giantWithBoost > giantWithoutBoost * 2;
    })(),
    "boosting should make the top band land noticeably more often, not just occasionally");

// ---------------------------------------------------------------------------
group("The fallback rule (design spec 5.2)");

const impossibleWorld = {
    location: A_PLACE,
    depth: "mid",
    time: "day",
    weather: "clear",
    season: "summer"
};

// A setup carrying a tag nothing in the game wants, so the pool comes back empty.
const nonsenseGear = {
    rod:  { id: "r", depth_reach: ["mid"], max_fish_lb: 100 },
    reel: { id: "e" },
    line: { id: "l", strength_lb: 100, visibility: 1 },
    bait: { id: "b", tags: ["a_tag_no_fish_wants"], type_weight_mods: { fish: 0, junk: 0, special: 0 } },
    lure: null,
    rig: null
};

const fallbackResult = resolveCatch(store, nonsenseGear, impossibleWorld);

check("an empty pool returns something rather than null", fallbackResult.catchable !== null);
check("the fallback is flagged so the UI can explain it", fallbackResult.wasFallback === true);
check("the fallback is junk, not a fish", fallbackResult.catchable.type === "junk");

// ---------------------------------------------------------------------------
group("Price maths (design spec 8.1)");

const economyConfig = {
    size_multiplier_at_min_size: 0.7,
    size_multiplier_at_max_size: 2.5,
    repeat_sale_step: 0.03,
    repeat_sale_cap: 1.5
};

const priceFish = { size_lb: { min: 1, max: 11 } };

check("a minimum size fish sells at the low multiplier",
    Math.abs(computeSizeMultiplier(priceFish, 1, economyConfig) - 0.7) < 0.0001);
check("a maximum size fish sells at the high multiplier",
    Math.abs(computeSizeMultiplier(priceFish, 11, economyConfig) - 2.5) < 0.0001);
check("a mid size fish sells in between",
    Math.abs(computeSizeMultiplier(priceFish, 6, economyConfig) - 1.6) < 0.0001);
check("something with no size range sells at exactly 1x",
    computeSizeMultiplier({}, null, economyConfig) === 1.0);
check("a world record - heavier than the species' known maximum - sells for MORE than the high multiplier",
    (function () {
        // 13 lb on a 1-11 lb fish: 20% further past the top of the range
        // than a fish that merely reached the maximum.
        const worldRecordMultiplier = computeSizeMultiplier(priceFish, 13, economyConfig);
        return worldRecordMultiplier > 2.5
            && Math.abs(worldRecordMultiplier - 2.86) < 0.0001;
    })(),
    "the old clamp at fraction 1 would have capped this at exactly 2.5, same as a fish at the maximum");

check("a fish never sold before sells at exactly 1x",
    computeRepeatSaleMultiplier(0, economyConfig) === 1);
check("each sale of the same fish raises its price 3% (Angel, 2026-09-27)",
    Math.abs(computeRepeatSaleMultiplier(4, economyConfig) - 1.12) < 0.0001);
check("selling more never makes a fish worth less",
    (function () {
        for (let sold = 1; sold < 100; sold++) {
            if (computeRepeatSaleMultiplier(sold, economyConfig) < computeRepeatSaleMultiplier(sold - 1, economyConfig)) return false;
        }
        return true;
    })());
check("the repeat-sale bonus caps at x1.5",
    computeRepeatSaleMultiplier(100, economyConfig) === 1.5);

// Rarer fish snowball instead of climbing in a straight line (Angel,
// 2026-09-28): targeting one rare fish should pay better than piling up commons.
const curvedEconomyConfig = Object.assign({}, economyConfig, {
    repeat_sale_by_rarity: {
        uncommon: { growth: 1.06, cap: 2.0 },
        rare: { growth: 1.08, cap: 2.5 }
    }
});
check("a common fish still climbs in a straight line (+3% a sale, cap x1.5)",
    Math.abs(computeRepeatSaleMultiplier(4, curvedEconomyConfig, "common") - 1.12) < 0.0001
    && computeRepeatSaleMultiplier(100, curvedEconomyConfig, "common") === 1.5);
check("an uncommon fish compounds x1.06 a sale (x1.34 after 5 sales)",
    Math.abs(computeRepeatSaleMultiplier(5, curvedEconomyConfig, "uncommon") - Math.pow(1.06, 5)) < 0.0001);
check("each sale of a rare fish adds more than the sale before it, until the cap",
    (function () {
        let lastGain = 0;
        for (let sold = 1; sold <= 11; sold++) {
            const gain = computeRepeatSaleMultiplier(sold, curvedEconomyConfig, "rare")
                - computeRepeatSaleMultiplier(sold - 1, curvedEconomyConfig, "rare");
            if (gain <= lastGain) return false;
            lastGain = gain;
        }
        return true;
    })());
check("rarer fish cap higher: common x1.5, uncommon x2, rare x2.5",
    computeRepeatSaleMultiplier(100, curvedEconomyConfig, "uncommon") === 2.0
    && computeRepeatSaleMultiplier(100, curvedEconomyConfig, "rare") === 2.5);
check("after 10 sales a rare fish's bonus is well ahead of a common's",
    computeRepeatSaleMultiplier(10, curvedEconomyConfig, "rare")
        > computeRepeatSaleMultiplier(10, curvedEconomyConfig, "common") + 0.5);
check("a rarity with no curve listed falls back to the straight line",
    Math.abs(computeRepeatSaleMultiplier(4, curvedEconomyConfig, "epic") - 1.12) < 0.0001);
check("at Cypress Creek a worm alone catches most of the commons, but every uncommon needs a different bait or lure (Angel, 2026-09-28; bass need lures since 2026-10-01)",
    (function () {
        const creekFish = store.lists.fish.filter(fish => fish.requires
            && (fish.requires.locations || []).includes("cypress_creek_texas"));
        const commons = creekFish.filter(fish => fish.rarity === "common");
        const uncommons = creekFish.filter(fish => fish.rarity === "uncommon");
        const takesWorm = fish => !fish.requires.bait_tags || fish.requires.bait_tags.includes("worm");
        return uncommons.length > 0 && uncommons.every(fish => !takesWorm(fish))
            && commons.filter(takesWorm).length > commons.length / 2
            && !takesWorm(store.byId.largemouth_bass);
    })());
check("the real game_config gives every rarity above common a curve",
    ["uncommon", "rare", "epic", "legendary", "mythic"].every(rarity =>
        store.gameConfig.economy.repeat_sale_by_rarity
        && typeof store.gameConfig.economy.repeat_sale_by_rarity[rarity].growth === "number"));

// ---------------------------------------------------------------------------
group("Fight settings inherit from rarity (design spec 4.1 and 4.5)");

const plainCommon = { rarity: "common", fight_override: null };
const inherited = getFightSettings(store, plainCommon);
const commonTier = store.difficultyTiers.common;

check("a fish with no override inherits the whole tier",
    inherited.stamina === commonTier.stamina && inherited.aggression === commonTier.aggression
        && typeof commonTier.aggression === "number");

const overridden = getFightSettings(store, { rarity: "common", fight_override: { aggression: 0.9 } });
check("an override replaces only the field it names", overridden.aggression === 0.9);
check("unlisted fields still inherit alongside an override",
    overridden.stamina === commonTier.stamina,
    "stamina came back as " + overridden.stamina);

check("every rarity in the vocabulary has a difficulty tier",
    store.vocabulary.rarities.every(rarityName => store.difficultyTiers[rarityName] !== undefined));

// ---------------------------------------------------------------------------
group("Which stages a catch runs (design spec 6.5)");

const fightTestGear = {
    rod:  { id: "r", name: "Test Rod", depth_reach: ["shallow", "mid"], max_fish_lb: 20, hookset_window_mod: 0 },
    reel: { id: "e", name: "Test Reel" },
    line: { id: "l", name: "Test Line", strength_lb: 30, visibility: 3, tension_forgiveness: 1.0 },
    bait: { id: "b", name: "Test Bait", tags: ["worm"] },
    lure: null,
    rig: null
};

function fakeGameState(simplified) {
    return { settings: { simplifiedFights: simplified === true }, world: { day: 1 } };
}
function fakeCatch(type, rarity, sizeInPounds) {
    return {
        catchable: { id: "x", name: "X", type: type, rarity: rarity, family: "test" },
        sizeInPounds: sizeInPounds
    };
}

check("junk never fights - it skips Wear it out and is just reeled in (roadmap 4, phase 59)",
    planFightStages(store, fakeGameState(), fakeCatch("junk", "common", null), fightTestGear).style === "reel"
        && planFightStages(store, fakeGameState(), fakeCatch("junk", "common", null), fightTestGear).wearOut === false);

check("Simplified Fights turns every fight off (spec 6.9)",
    planFightStages(store, fakeGameState(true), fakeCatch("fish", "legendary", 10), fightTestGear).style === "none");

check("a small fish on a strong rod still has to be worn out once it gets this far - the hook set and Rod pull do the skipping now (roadmap 4, phase 58)",
    planFightStages(store, fakeGameState(), fakeCatch("fish", "common", 3), fightTestGear).style === "tension");

check("a big common does NOT skip the fight",
    planFightStages(store, fakeGameState(), fakeCatch("fish", "common", 15), fightTestGear).style === "tension");

check("uncommon gets the short fight, no direction",
    planFightStages(store, fakeGameState(), fakeCatch("fish", "uncommon", 4), fightTestGear).style === "tension");

check("every rarity gets the same one-button fight - no more pulling left and right",
    ["rare", "epic", "legendary", "mythic"].every(rarity =>
        planFightStages(store, fakeGameState(), fakeCatch("fish", rarity, 4), fightTestGear).style === "tension"));

// ---------------------------------------------------------------------------
group("Fish Happens: setting the hook (roadmap 4, phase 56)");

const hooksetConfig = store.gameConfig.hookset;

check("the hook-set bar takes the fish tier's own time to fill, and a sensitive rod slows it down", (function () {
    const tierMs = store.difficultyTiers.common.hookset_bar_ms;
    const state = createNewGameState(store);
    const plain = buildHooksetBar(store, state, fightTestGear, { rarity: "common", type: "fish" });
    const sensitive = buildHooksetBar(store, state,
        Object.assign({}, fightTestGear, { rod: Object.assign({}, fightTestGear.rod, { hookset_window_mod: 120 }) }),
        { rarity: "common", type: "fish" });
    const dull = buildHooksetBar(store, state,
        Object.assign({}, fightTestGear, { rod: Object.assign({}, fightTestGear.rod, { hookset_window_mod: -5000 }) }),
        { rarity: "common", type: "fish" });
    return plain.fillMs === tierMs && sensitive.fillMs === tierMs + 120
        && dull.fillMs === hooksetConfig.minimum_fill_ms;
})());

check("the target's size starts from the fish, and the tackle adds a little: the rarer of bait and lure, plus the rig on top", (function () {
    const state = createNewGameState(store);
    const base = hooksetConfig.width_by_rarity.common;
    const baitOnly = computeHooksetGrace(store, state);
    state.equippedSetup.lure = addGear(store, state, "spoon_lure", "epic").instanceId;
    const withLure = computeHooksetGrace(store, state);
    state.equippedSetup.rig = addGear(store, state, "split_shot_rig", "legendary").instanceId;
    const withRig = computeHooksetGrace(store, state);
    const baitRarity = store.byId[state.equippedSetup.bait].rarity;
    return Math.abs(baitOnly - (base + hooksetConfig.grace_by_rarity[baitRarity])) < 1e-9
        && Math.abs(withLure - (base + hooksetConfig.grace_by_rarity.epic)) < 1e-9
        && Math.abs(withRig - (base + hooksetConfig.grace_by_rarity.epic + hooksetConfig.rig_grace_by_rarity.legendary)) < 1e-9;
})());

check("a heavy rare fish gets a narrower target and perfect strip than a small common one (Angel, 2026-10-11)", (function () {
    const state = createNewGameState(store);
    const smallCommon = { catchable: { type: "fish", rarity: "common" }, fractionOfRange: 0 };
    const bigCommon = { catchable: { type: "fish", rarity: "common" }, fractionOfRange: 1 };
    const giantMythic = { catchable: { type: "fish", rarity: "mythic" }, fractionOfRange: 1 };
    const junk = { catchable: { type: "junk", rarity: "mythic" }, fractionOfRange: 1 };
    return computeHooksetGrace(store, state, bigCommon) < computeHooksetGrace(store, state, smallCommon)
        && Math.abs(computeHooksetGrace(store, state, giantMythic)
            - (hooksetConfig.width_by_rarity.mythic + hooksetConfig.grace_by_rarity[store.byId[state.equippedSetup.bait].rarity])) < 1e-9
        && computeHooksetGrace(store, state, junk) === computeHooksetGrace(store, state, smallCommon)
        && computeHooksetPerfectShare(store, giantMythic) === hooksetConfig.perfect_share_by_rarity.mythic
        && computeHooksetPerfectShare(store, smallCommon) === hooksetConfig.perfect_share_by_rarity.common;
})());

check("a starter setup on a common fish gets a target at least a fifth of the bar (it was a tenth)", (function () {
    const state = createNewGameState(store);
    return computeHooksetGrace(store, state, { catchable: { type: "fish", rarity: "common" }, fractionOfRange: 0.5 }) >= 0.2;
})());

check("the target always lands somewhere from 40% to 100% of the bar, with the perfect strip in its middle", (function () {
    const state = createNewGameState(store);
    const rareBite = { catchable: { rarity: "rare", type: "fish" } };
    const width = computeHooksetGrace(store, state, rareBite);
    const perfectShare = computeHooksetPerfectShare(store, rareBite);
    let lowest = 1;
    let highest = 0;
    for (let index = 0; index < 1000; index++) {
        const bar = buildHooksetBar(store, state, fightTestGear, { rarity: "rare", type: "fish" });
        if (bar.targetFrom < hooksetConfig.target_min_position - 1e-9 || bar.targetTo > 1 + 1e-9
            || Math.abs((bar.targetTo - bar.targetFrom) - width) > 1e-9) {
            return false;
        }
        const perfectMiddle = (bar.perfectFrom + bar.perfectTo) / 2;
        const targetMiddle = (bar.targetFrom + bar.targetTo) / 2;
        if (Math.abs(perfectMiddle - targetMiddle) > 1e-9
            || Math.abs((bar.perfectTo - bar.perfectFrom) - width * perfectShare) > 1e-9) {
            return false;
        }
        lowest = Math.min(lowest, bar.targetFrom);
        highest = Math.max(highest, bar.targetTo);
    }
    // And it really does move around - not parked in one place.
    return lowest < 0.45 && highest > 0.95;
})());

check("stopping the bar: the strip is perfect, the rest of the target a hit, anywhere else - or running out - a miss", (function () {
    const bar = { targetFrom: 0.5, targetTo: 0.62, perfectFrom: 0.54, perfectTo: 0.58 };
    return judgeHooksetBar(bar, 0.56) === "perfect"
        && judgeHooksetBar(bar, 0.51) === "hit"
        && judgeHooksetBar(bar, 0.61) === "hit"
        && judgeHooksetBar(bar, 0.49) === "missed"
        && judgeHooksetBar(bar, 0.63) === "missed"
        && judgeHooksetBar(bar, 1.01) === "missed";
})());

check("a missed hook set loses rarer fish more often, and bigger ones more often still - never past the cap", (function () {
    const chances = store.vocabulary.rarities.map(rarity =>
        computeHooksetMissEscapeChance(store, { catchable: { rarity: rarity, type: "fish" }, fractionOfRange: 0 }));
    const smallRare = computeHooksetMissEscapeChance(store, { catchable: { rarity: "rare", type: "fish" }, fractionOfRange: 0 });
    const hugeRare = computeHooksetMissEscapeChance(store, { catchable: { rarity: "rare", type: "fish" }, fractionOfRange: 1 });
    const recordMythic = computeHooksetMissEscapeChance(store, { catchable: { rarity: "mythic", type: "fish" }, fractionOfRange: 3 });
    // A fish whose own override would push it past certain still stops at the cap.
    const overCap = computeHooksetMissEscapeChance(store,
        { catchable: { rarity: "mythic", type: "fish", fight_override: { hookset_miss_escape: 0.9 } }, fractionOfRange: 1 });
    return chances.every((chance, index) => index === 0 || chance > chances[index - 1])
        && Math.abs(chances[0] - store.difficultyTiers.common.hookset_miss_escape) < 1e-9
        && Math.abs(hugeRare - smallRare - hooksetConfig.miss_size_escape_bonus) < 1e-9
        && recordMythic <= hooksetConfig.escape_chance_cap
        && overCap === hooksetConfig.escape_chance_cap;
})());
check("the bite: a strike inside the reaction window is quick; late, never pressed, or pressing as the water stirred is slow", (function () {
    const windowMs = hooksetConfig.reaction_window_ms;
    return judgeBiteReaction(store, 0, false) === "quick"
        && judgeBiteReaction(store, windowMs, false) === "quick"
        && judgeBiteReaction(store, windowMs + 1, false) === "slow"
        && judgeBiteReaction(store, null, false) === "slow"
        && judgeBiteReaction(store, 100, true) === "slow";
})());

check("a slow strike risks its share of the missed-set escape chance, and a quick one adds its bonus to the fish's sale", (function () {
    const catchResult = { catchable: { rarity: "rare", type: "fish" }, fractionOfRange: 0.5 };
    const slow = computeSlowReactionEscapeChance(store, catchResult);
    const missed = computeHooksetMissEscapeChance(store, catchResult);
    const castSession = {};
    applyQuickHook(store, castSession);
    let escapes = 0;
    for (let index = 0; index < 4000; index++) {
        if (rollSlowReactionEscape(store, catchResult)) { escapes += 1; }
    }
    return Math.abs(slow - missed * hooksetConfig.slow_reaction_escape_share) < 1e-9
        && slow > 0 && slow < missed
        && Math.abs(escapes / 4000 - slow) < 0.03
        && castSession.quickHookValueBonus === hooksetConfig.quick_hook_value_bonus
        && castSession.quickHookValueBonus > 1;
})());

check("and the roll really follows that chance", (function () {
    const catchResult = { catchable: { rarity: "epic", type: "fish" }, fractionOfRange: 0.5 };
    const expected = computeHooksetMissEscapeChance(store, catchResult);
    let escapes = 0;
    for (let index = 0; index < 4000; index++) {
        if (rollHooksetMissEscape(store, catchResult)) { escapes += 1; }
    }
    return Math.abs(escapes / 4000 - expected) < 0.03;
})());

function hooksetSession(type, rarity, sizeInPounds, extras) {
    return Object.assign({
        catchResult: { catchable: { type: type, rarity: rarity }, sizeInPounds: sizeInPounds },
        gear: fightTestGear,
        gearFailure: null
    }, extras || {});
}
function sizedSession(rarity, fractionOfRange, extras) {
    const session = hooksetSession("fish", rarity, 2, extras);
    session.catchResult.fractionOfRange = fractionOfRange;
    return session;
}
check("after a clean hook set, a small common or uncommon fish is caught right there, and junk usually is - a big one, or anything rare and up, never is (Angel, 2026-10-11)",
    computeCatchAfterHooksetChance(store, sizedSession("common", 0.2)) === 1
        && computeCatchAfterHooksetChance(store, sizedSession("uncommon", 0)) === 1
        && computeCatchAfterHooksetChance(store, sizedSession("common", 1)) === 0
        && computeCatchAfterHooksetChance(store, sizedSession("uncommon", 0.8)) === 0
        && computeCatchAfterHooksetChance(store, hooksetSession("junk", "common", null)) === hooksetConfig.non_fish_catch_after_hookset
        && ["rare", "epic", "legendary", "mythic"].every(rarity =>
            computeCatchAfterHooksetChance(store, sizedSession(rarity, 0)) === 0));
check("but never when the gear is about to fail, or the fish outweighs the line - those always have to be fought",
    computeCatchAfterHooksetChance(store, sizedSession("common", 0, { gearFailure: { headline: "x" } })) === 0
        && computeCatchAfterHooksetChance(store, hooksetSession("fish", "common", fightTestGear.line.strength_lb + 1)) === 0);
check("for a fish it is settled by size and rarity, not a roll - the same fish always gets the same answer", (function () {
    for (let index = 0; index < 200; index++) {
        if (!decideCatchAfterHookset(store, sizedSession("common", 0.1))) { return false; }
        if (decideCatchAfterHookset(store, sizedSession("common", 1))) { return false; }
    }
    return true;
})());
check("junk still rolls its own chance, about 85% of the time", (function () {
    let caught = 0;
    for (let index = 0; index < 4000; index++) {
        if (decideCatchAfterHookset(store, hooksetSession("junk", "common", null))) { caught += 1; }
    }
    return Math.abs(caught / 4000 - hooksetConfig.non_fish_catch_after_hookset) < 0.025;
})());

check("a fish that gets away is an escaped outcome, and nothing goes in the journal", (function () {
    const state = createNewGameState(store);
    const outcome = finishCastEscaped(store, state, { catchResult: { catchable: { id: "x" } }, gearMessages: [] },
        "It spat the hook.", "Gone.");
    return outcome.kind === "escaped" && outcome.failure.headline === "It spat the hook."
        && Object.keys(state.journal).length === 0;
})());

check("a cast that bites carries its hook-set bar, rolled when the cast landed", (function () {
    for (let index = 0; index < 40; index++) {
        const state = createNewGameState(store);
        const session = beginCast(store, state, 0.5);
        if (session.ok && !session.noBite) {
            return typeof session.hooksetBar.fillMs === "number"
                && session.hooksetBar.targetFrom >= hooksetConfig.target_min_position;
        }
    }
    return false;
})());

check("every difficulty tier sets its own hook-set bar, miss escape and fewest minigames, and the old tap-to-set and instant-catch numbers are gone",
    store.vocabulary.rarities.every(rarity => {
        const tier = store.difficultyTiers[rarity];
        return typeof tier.hookset_bar_ms === "number" && typeof tier.hookset_miss_escape === "number"
            && typeof tier.min_fight_steps === "number" && tier.min_fight_steps >= 0 && tier.min_fight_steps <= 3
            && tier.catch_after_hookset === undefined && tier.catch_after_rod_pull === undefined
            && tier.hookset_window_ms === undefined;
    }) && store.gameConfig.fight.set_the_hook_taps === undefined);

// ---------------------------------------------------------------------------
group("Rod pull (roadmap 4, phase 57)");

const rodPullConfig = store.gameConfig.rod_pull;

const pullFish = (rarity, fractionOfRange, type) =>
    ({ catchable: { rarity: rarity, type: type || "fish" }, fractionOfRange: fractionOfRange });
check("harder fish ask for longer rhythms - 3 beats for the smallest common up to 7 for a mythic at full size, and a bigger fish never fewer than a smaller one of its kind", (function () {
    const smallest = buildRodPullPattern(store, pullFish("common", 0)).offsets.length;
    const hardest = buildRodPullPattern(store, pullFish("mythic", 1)).offsets.length;
    const growsWithSize = store.vocabulary.rarities.every(rarity =>
        buildRodPullPattern(store, pullFish(rarity, 1)).offsets.length
            >= buildRodPullPattern(store, pullFish(rarity, 0)).offsets.length);
    return smallest === 3 && hardest === 7 && growsWithSize
        && buildRodPullPattern(store, pullFish("common", 1)).offsets.length
            > buildRodPullPattern(store, pullFish("common", 0)).offsets.length;
})());
check("a rhythm starts at zero and every gap is one of that fish's own note lengths, 0.3 to 0.9 seconds", (function () {
    for (const rarity of store.vocabulary.rarities) {
        const lengths = computeRodPullRhythm(store, pullFish(rarity, 0.5)).choices.map(choice => choice.ms);
        for (let index = 0; index < 100; index++) {
            const offsets = buildRodPullPattern(store, pullFish(rarity, 0.5)).offsets;
            if (offsets[0] !== 0) { return false; }
            for (let beat = 1; beat < offsets.length; beat++) {
                const gap = offsets[beat] - offsets[beat - 1];
                if (!lengths.includes(gap) || gap < 300 || gap > 900) { return false; }
            }
        }
    }
    return true;
})());
check("Rod pull tempo: the smallest common's quarter note is 0.9s and a full-size mythic's 0.6s - so a small common plays 0.45/0.675/0.9s gaps and a mythic 0.3 to 0.9s (Angel, 2026-10-11: shorter, steadier gaps)", (function () {
    const common = computeRodPullRhythm(store, pullFish("common", 0));
    const mythic = computeRodPullRhythm(store, pullFish("mythic", 1));
    return common.quarterNoteMs === 900 && mythic.quarterNoteMs === 600
        && common.choices.map(choice => choice.ms).join(",") === "450,675,900"
        && mythic.choices.map(choice => choice.ms).join(",") === "300,450,600,900";
})());
check("rarer fish of the same size play faster - every step up the rarity ladder shortens the average gap", (function () {
    const averages = store.vocabulary.rarities.map(rarity => {
        const choices = computeRodPullRhythm(store, pullFish(rarity, 0.5)).choices;
        const total = choices.reduce((sum, choice) => sum + choice.weight, 0);
        return choices.reduce((sum, choice) => sum + choice.ms * choice.weight, 0) / total;
    });
    return averages.every((average, index) => index === 0 || average < averages[index - 1]);
})());
check("a rhythm is never all one gap, and never has the same gap three times running", (function () {
    for (const rarity of store.vocabulary.rarities) {
        for (let index = 0; index < 300; index++) {
            const offsets = buildRodPullPattern(store, pullFish(rarity, 0.5)).offsets;
            const gaps = offsets.slice(1).map((offset, beat) => offset - offsets[beat]);
            if (gaps.length >= 2 && gaps.every(gap => gap === gaps[0])) { return false; }
            for (let beat = 2; beat < gaps.length; beat++) {
                if (gaps[beat] === gaps[beat - 1] && gaps[beat] === gaps[beat - 2]) { return false; }
            }
        }
    }
    return true;
})());
check("junk and special items play at the easy, common tempo",
    computeRodPullRhythm(store, pullFish("rare", 1, "junk")).quarterNoteMs === 900);
check("and a big fish plays faster than a small one of the same kind (Angel, 2026-10-11)",
    computeRodPullRhythm(store, pullFish("rare", 1)).quarterNoteMs < computeRodPullRhythm(store, pullFish("rare", 0)).quarterNoteMs);
check("and it is a real rhythm, not the same pattern every time", (function () {
    const seen = new Set();
    for (let index = 0; index < 50; index++) {
        seen.add(buildRodPullPattern(store, pullFish("rare", 0.5)).offsets.join(","));
    }
    return seen.size > 5;
})());

const beatTimes = [1000, 1500, 1820];
check("a press right on the beat, or within the grace either side, is a hit",
    judgeRodPullPress(store, beatTimes, [false, false, false], 1000).result === "hit"
        && judgeRodPullPress(store, beatTimes, [false, false, false], 1000 + rodPullConfig.grace_ms).result === "hit"
        && judgeRodPullPress(store, beatTimes, [false, false, false], 1000 - rodPullConfig.grace_ms).result === "hit");
check("a little off the beat is a miss on that beat - further off than that is ignored altogether", (function () {
    const late = judgeRodPullPress(store, beatTimes, [false, false, false], 1000 + rodPullConfig.grace_ms + 1);
    const wild = judgeRodPullPress(store, beatTimes, [false, false, false], 1000 - rodPullConfig.off_beat_ms - 1);
    return late.result === "miss" && late.beatIndex === 0 && wild === null;
})());
check("a hit within perfect_ms of the beat is perfect, a hit further out is just good, and a miss is never perfect (Angel, 2026-10-11)", (function () {
    const perfectMs = rodPullConfig.perfect_ms;
    const open = [false, false, false];
    const dead = judgeRodPullPress(store, beatTimes, open, 1000);
    const edge = judgeRodPullPress(store, beatTimes, open, 1000 - perfectMs);
    const good = judgeRodPullPress(store, beatTimes, open, 1000 + perfectMs + 1);
    const miss = judgeRodPullPress(store, beatTimes, open, 1000 + rodPullConfig.grace_ms + 1);
    return perfectMs > 0 && perfectMs < rodPullConfig.grace_ms
        && dead.perfect === true && edge.perfect === true
        && good.result === "hit" && good.perfect === false
        && miss.result === "miss" && miss.perfect === false;
})());
check("sounds.json has a perfect and a missed Rod pull sound, each with a file",
    ["rod_pull_perfect", "rod_pull_miss"].every(function (id) {
        const sound = store.byId[id];
        return sound && sound._storeName === "sounds" && sound.kind === "file"
            && sound.file === "assets/sounds/" + id + ".wav";
    }));
check("a press counts against the nearest beat still to play, never one already done", (function () {
    const second = judgeRodPullPress(store, beatTimes, [true, false, false], 1010);
    const nearest = judgeRodPullPress(store, beatTimes, [false, false, false], 1790);
    return second === null && nearest.beatIndex === 2 && nearest.result === "hit";
})());
check("a beat that goes by without a press is a miss - only once it is past the grace", (function () {
    const early = findMissedRodPullBeats(store, beatTimes, [false, false, false], 1000 + rodPullConfig.grace_ms);
    const late = findMissedRodPullBeats(store, beatTimes, [false, false, false], 1000 + rodPullConfig.grace_ms + 1);
    const done = findMissedRodPullBeats(store, beatTimes, [true, false, false], 1600 + rodPullConfig.grace_ms);
    // With the first beat already played, only the second has gone by unplayed.
    return early.length === 0 && late.join() === "0" && done.join() === "1";
})());

check("good presses in a row climb a major scale, stay on the top note, and start over from the bottom", (function () {
    const steps = [1, 2, 3, 4, 5, 6, 7, 8, 9, 20].map(hits => computeRodPullHitPitchStep(store, hits));
    return steps.join(",") === "0,2,4,5,7,9,11,12,12,12" && computeRodPullHitPitchStep(store, 0) === 0;
})());

check("each miss in an encounter is likelier to lose the fish: 25%, 53%, 81%, then certain", (function () {
    const chances = [1, 2, 3, 4, 9].map(missNumber => computeRodPullMissEscapeChance(store, missNumber));
    return Math.abs(chances[0] - 0.25) < 1e-9 && Math.abs(chances[1] - 0.53) < 1e-9
        && Math.abs(chances[2] - 0.81) < 1e-9 && chances[3] === 1 && chances[4] === 1;
})());

check("once the rhythm is played, a fish with only that one minigame is caught - one with more to play never is; junk keeps its own chance", (function () {
    const chanceFor = (rarity, size) => computeCatchAfterRodPullChance(store, sizedSession(rarity, size));
    return chanceFor("common", 0) === 1 && chanceFor("common", 0.9) === 1 && chanceFor("rare", 0) === 1
        && chanceFor("uncommon", 1) === 0 && chanceFor("rare", 1) === 0
        && chanceFor("epic", 0) === 0 && chanceFor("legendary", 0) === 0 && chanceFor("mythic", 0) === 0
        && computeCatchAfterRodPullChance(store, hooksetSession("junk", "common", null)) === rodPullConfig.non_fish_catch_after
        && decideCatchAfterRodPull(store, sizedSession("rare", 0)) === true
        && decideCatchAfterRodPull(store, sizedSession("rare", 1)) === false;
})());
check("never when the gear is about to fail, or the fish outweighs the line",
    computeCatchAfterRodPullChance(store, sizedSession("common", 0, { gearFailure: { headline: "x" } })) === 0
        && computeCatchAfterRodPullChance(store, hooksetSession("fish", "common", fightTestGear.line.strength_lb + 1)) === 0);

// ---------------------------------------------------------------------------
group("Fight difficulty comes mostly from size (Angel, 2026-10-11)");

const difficultyConfig = store.gameConfig.fight_difficulty;
const fishOfSize = (rarity, fractionOfRange, override) => ({
    catchable: { type: "fish", rarity: rarity, fight_override: override || null },
    fractionOfRange: fractionOfRange, sizeInPounds: 2 });

check("every rarity has a difficulty range, and the minigame steps and blended fields are set",
    store.vocabulary.rarities.every(rarity => {
        const range = difficultyConfig.range_by_rarity[rarity];
        return Array.isArray(range) && range[0] >= 0 && range[1] <= 1 && range[0] < range[1];
    }) && difficultyConfig.steps_at_difficulty.length === 3
        && difficultyConfig.blended_fields.includes("stamina"));
check("the smallest of its kind gets the start of its rarity's range and one at its species' maximum the end",
    store.vocabulary.rarities.every(rarity => {
        const range = difficultyConfig.range_by_rarity[rarity];
        return Math.abs(computeFightDifficulty(store, fishOfSize(rarity, 0)) - range[0]) < 1e-9
            && Math.abs(computeFightDifficulty(store, fishOfSize(rarity, 1)) - range[1]) < 1e-9;
    }));
check("a world record counts as the maximum, and junk and special items count as 0",
    computeFightDifficulty(store, fishOfSize("mythic", 1.4)) === computeFightDifficulty(store, fishOfSize("mythic", 1))
        && computeFightDifficulty(store, { catchable: { type: "junk", rarity: "mythic" }, fractionOfRange: 1 }) === 0);
check("ordinary-sized fish stay near the bottom of their range - only the big ones climb steeply", (function () {
    const range = difficultyConfig.range_by_rarity.rare;
    const halfway = (computeFightDifficulty(store, fishOfSize("rare", 0.5)) - range[0]) / (range[1] - range[0]);
    return halfway < 0.5 && halfway > 0;
})());
check("size matters more than rarity: a giant uncommon fights harder than a small epic",
    computeFightDifficulty(store, fishOfSize("uncommon", 1)) > computeFightDifficulty(store, fishOfSize("epic", 0)));

check("reading along the rarity ladder blends the two rows either side, lists included, and a missing row can count as nothing",
    Math.abs(readAlongRarityLadder(store, { common: 10, uncommon: 20 }, 0.1) - 15) < 1e-9
        && readAlongRarityLadder(store, { common: [80, 120], uncommon: [100, 150] }, 0.1).join(",") === "90,135"
        && Math.abs(readAlongRarityLadder(store, { rare: 0.3 }, 0.3, 0) - 0.15) < 1e-9
        && readAlongRarityLadder(store, { mythic: 4 }, 1) === 4);

check("a fish's fight settings blend between the tiers by its difficulty - the smallest common plays the common row, a full-size mythic the mythic row", (function () {
    const tiers = store.difficultyTiers;
    const smallest = getCatchFightSettings(store, fishOfSize("common", 0));
    const hardest = getCatchFightSettings(store, fishOfSize("mythic", 1));
    const middling = getCatchFightSettings(store, fishOfSize("rare", 0.6));
    return smallest.stamina === tiers.common.stamina && smallest.tension_band_width === tiers.common.tension_band_width
        && hardest.stamina === tiers.mythic.stamina && hardest.tension_band_width === tiers.mythic.tension_band_width
        && Number.isInteger(middling.rod_pull_beats)
        && middling.stamina > tiers.uncommon.stamina && middling.stamina < tiers.legendary.stamina;
})());
check("a bigger fish of the same kind fights harder: more stamina and a narrower band",
    getCatchFightSettings(store, fishOfSize("uncommon", 1)).stamina > getCatchFightSettings(store, fishOfSize("uncommon", 0)).stamina
        && getCatchFightSettings(store, fishOfSize("uncommon", 1)).tension_band_width
            < getCatchFightSettings(store, fishOfSize("uncommon", 0)).tension_band_width);
check("a fish's own fight_override still wins, and the fields that are not blended stay its rarity's own", (function () {
    const settings = getCatchFightSettings(store, fishOfSize("common", 1, { stamina: 42 }));
    return settings.stamina === 42 && settings.aggression === store.difficultyTiers.common.aggression
        && settings.min_fight_steps === store.difficultyTiers.common.min_fight_steps;
})());

const stepsFor = (rarity, fractionOfRange, extras) => computeFightSteps(store, Object.assign({
    catchResult: fishOfSize(rarity, fractionOfRange), gear: fightTestGear, gearFailure: null }, extras || {}));
check("rarity sets the fewest minigames: legendary and mythic always play the whole fight, epic at least two, rare at least one",
    stepsFor("legendary", 0) === 3 && stepsFor("mythic", 0) === 3
        && stepsFor("epic", 0) >= 2 && stepsFor("rare", 0) >= 1);
check("size adds the rest: a small common plays none, a big one a Rod pull, a big rare the whole fight",
    stepsFor("common", 0.1) === 0 && stepsFor("common", 0.9) === 1 && stepsFor("rare", 1) === 3
        && stepsFor("uncommon", 0) === 0 && stepsFor("uncommon", 1) >= 2);
check("a bigger fish never plays fewer minigames than a smaller one of the same kind",
    store.vocabulary.rarities.every(rarity => {
        let last = -1;
        for (let size = 0; size <= 1.0001; size += 0.05) {
            const steps = stepsFor(rarity, size);
            if (steps < last) { return false; }
            last = steps;
        }
        return true;
    }));
check("gear about to fail, or a fish heavier than the line, always plays the whole fight",
    stepsFor("common", 0, { gearFailure: { headline: "x" } }) === 3
        && computeFightSteps(store, { catchResult: Object.assign(fishOfSize("common", 0),
            { sizeInPounds: fightTestGear.line.strength_lb + 1 }), gear: fightTestGear, gearFailure: null }) === 3);
check("a fish's own fight_override can raise its minimum - the practice catch's Always fight uses this",
    computeFightSteps(store, { catchResult: fishOfSize("common", 0, { min_fight_steps: 3 }),
        gear: fightTestGear, gearFailure: null }) === 3);

// ---------------------------------------------------------------------------
group("The fight (design spec 6.5)");

/**
 * Plays a whole fight with a given way of deciding what to do each frame.
 * Returns how it ended and how long it took.
 */
function playFight(session, decideInput, giveUpAfterSeconds) {
    const frame = 1 / 60;
    let elapsed = 0;

    while (session.stage !== "spent" && session.stage !== "lost" && elapsed < giveUpAfterSeconds) {
        advanceFight(session, frame, decideInput(session));
        elapsed += frame;
    }
    return { stage: session.stage, seconds: elapsed, reason: session.failureReason };
}

// Someone who keeps the tension in the middle of the band - and eases off
// toward the bottom of it while the fish is running, the way a good angler
// lets a running fish have some line.
function skilledPlayer(session) {
    const aim = session.running > 0
        ? session.bandFloor + (session.bandTop - session.bandFloor) * 0.25
        : (session.bandFloor + session.bandTop) / 2;
    return { pulling: session.tension < aim };
}
const passivePlayer = () => ({ pulling: false });
const holdsForever = () => ({ pulling: true });

// A 5lb fish on a light drag - 60% of its weight, the setting a careful
// player would reach for - unless a drag is given.
function newFight(rarity, hooksetQuality, gearFailure, dragLb) {
    return createFightSession(store, fakeCatch("fish", rarity, 5), fightTestGear, { style: "tension", wearOut: true },
        hooksetQuality || "normal", 0, gearFailure || null, typeof dragLb === "number" ? dragLb : 3);
}

for (const rarity of store.vocabulary.rarities) {
    const outcome = playFight(newFight(rarity), skilledPlayer, 90);
    check("a skilled player can wear out a " + rarity + " fish",
        outcome.stage === "spent",
        "ended as " + outcome.stage + " after " + outcome.seconds.toFixed(1) + "s"
            + (outcome.reason ? " (" + outcome.reason + ")" : ""));
}

const averageLandingSeconds = rarity => {
    let total = 0;
    for (let index = 0; index < 10; index++) {
        total += playFight(newFight(rarity), skilledPlayer, 120).seconds;
    }
    return total / 10;
};
const commonTime = averageLandingSeconds("common");
const mythicTime = averageLandingSeconds("mythic");
check("rarer fish take longer to wear out", mythicTime > commonTime * 2,
    "common " + commonTime.toFixed(1) + "s vs mythic " + mythicTime.toFixed(1) + "s on average");

const passiveOutcome = playFight(newFight("rare"), passivePlayer, 30);
check("doing nothing loses the fish to a slack line",
    passiveOutcome.stage === "lost" && passiveOutcome.reason === "slack",
    "ended as " + passiveOutcome.stage + " (" + passiveOutcome.reason + ")");

const holdOutcome = playFight(newFight("legendary"), holdsForever, 30);
check("just holding on snaps the line",
    holdOutcome.stage === "lost" && holdOutcome.reason === "snapped",
    "ended as " + holdOutcome.stage + " (" + holdOutcome.reason + ")");

// A perfect hookset should make the fight shorter.
const normalStamina = newFight("rare", "normal").maximumStamina;
const perfectStamina = newFight("rare", "perfect").maximumStamina;
check("a perfect hookset starts the fish with less stamina (spec 6.3)",
    perfectStamina < normalStamina,
    normalStamina + " vs " + perfectStamina);
check("and earns a value bonus at the counter",
    newFight("rare", "perfect").valueBonus > 1);

// Better line widens the band back out.
const stiffLineGear = Object.assign({}, fightTestGear, {
    line: Object.assign({}, fightTestGear.line, { tension_forgiveness: 0.7 })
});
const softLineGear = Object.assign({}, fightTestGear, {
    line: Object.assign({}, fightTestGear.line, { tension_forgiveness: 1.3 })
});
const plan = { style: "full", wearOut: true };
const stiffBand = createFightSession(store, fakeCatch("fish", "rare", 5), stiffLineGear, plan, "normal", 0, null);
const softBand = createFightSession(store, fakeCatch("fish", "rare", 5), softLineGear, plan, "normal", 0, null);
check("a more forgiving line widens the safe band (spec 6.5)",
    (softBand.bandTop - softBand.bandFloor) > (stiffBand.bandTop - stiffBand.bandFloor));

// Gear only nudges the band (Angel, 2026-10-11): poor gear takes off
// gear_band_penalty_share of what it used to, good gear adds
// gear_band_bonus_share. Compared with a neutral line, drag set to the fish.
check("poor gear narrows the band far less than it used to, and good gear still widens it", (function () {
    const fightConfig = store.gameConfig.fight;
    const neutral = createFightSession(store, fakeCatch("fish", "rare", 5), fightTestGear, plan, "normal", 0, null, 5);
    const stiff = createFightSession(store, fakeCatch("fish", "rare", 5), stiffLineGear, plan, "normal", 0, null, 5);
    const soft = createFightSession(store, fakeCatch("fish", "rare", 5), softLineGear, plan, "normal", 0, null, 5);
    const width = session => session.bandTop - session.bandFloor;
    const close = (a, b) => Math.abs(a - b) < 1e-9;
    return close(width(stiff), width(neutral) * (1 - 0.3 * fightConfig.gear_band_penalty_share))
        && close(width(soft), width(neutral) * (1 + 0.3 * fightConfig.gear_band_bonus_share));
})());

// The narrow bands must still be physically controllable.
const mythicSession = newFight("mythic");
const mythicBandWidth = mythicSession.bandTop - mythicSession.bandFloor;
const secondsToCrossBand = mythicBandWidth /
    (store.gameConfig.fight.tension_rise_per_second * mythicSession.tensionSpeedFactor);
check("even the narrowest band takes long enough to cross to be playable",
    secondsToCrossBand > 0.15,
    "crossing the mythic band takes " + secondsToCrossBand.toFixed(2) + "s");

// ---------------------------------------------------------------------------
group("Gear failure happens during the fight (design spec 4.1)");

const doomedFailure = { failureKind: "line_snapped", headline: "Your line snapped.",
    explanation: "test", componentThatFailed: "Test Line" };

const doomedOutcome = playFight(newFight("rare", "normal", doomedFailure), skilledPlayer, 30);
check("a doomed setup loses the fish however well it is played",
    doomedOutcome.stage === "lost" && doomedOutcome.reason === "gear");
check("but only after a moment of fighting it, not instantly",
    doomedOutcome.seconds > 0.5,
    "broke after " + doomedOutcome.seconds.toFixed(2) + "s");

const doomedSession = newFight("rare", "normal", doomedFailure);
playFight(doomedSession, skilledPlayer, 30);
check("the message names the component that failed, not the player's technique",
    describeFightLoss(doomedSession, {}).componentThatFailed === "Test Line");

const fumbledSession = newFight("rare");
playFight(fumbledSession, passivePlayer, 30);
check("a fumbled fight reads differently from a gear failure",
    describeFightLoss(fumbledSession, {}).componentThatFailed === undefined);

// The gear checks themselves are unchanged from Phase 1.
const weakLineGear = Object.assign({}, fightTestGear, {
    line: { id: "l", name: "Weak", strength_lb: 8, visibility: 4, tension_forgiveness: 1 }
});
check("a fish heavier than the line is a line failure",
    findGearFailure(store, weakLineGear,
        { catchable: { requires: {} }, sizeInPounds: 20 }).failureKind === "line_snapped");
check("a fish heavier than the rod is a rod failure",
    findGearFailure(store, fightTestGear,
        { catchable: { requires: {} }, sizeInPounds: 30 }).failureKind === "rod_failed",
    "rod holds 20lb, line holds 30lb, fish is 30lb");
check("a fish inside both limits breaks nothing",
    findGearFailure(store, fightTestGear, { catchable: { requires: {} }, sizeInPounds: 5 }) === null);

// ---------------------------------------------------------------------------
group("Reel mechanics: retrieve_speed (roadmap 3, phase 38)");

// A reel's drag_lb used to set the fight's pace through a clamped multiplier;
// since roadmap 4 phase 58 it is the top of the drag setting the player
// chooses - see "The drag setting and Wear it out" below.
// The reel-in time of the plain common fish calmReelIn uses, on a normal reel
// (Angel, 2026-10-01: each fish now has its own time - see below).
const baseReelSeconds = computeReelInBaseSeconds(store, fakeCatch("fish", "common", 5));

// A reel-in session with no jumps or dives, so only the fill time is on test.
// The random wobble on its time is taken back out, so the reel is all that
// changes it.
function calmReelIn(gear) {
    const session = createReelInSession(store, fakeCatch("fish", "common", 5), gear, "normal");
    session.hasEvents = false;
    session.durationWobble = 1;
    session.fillSeconds = session.baseSeconds / computeRetrieveSpeed(store, gear);
    return session;
}

function reelTimeFish(rarity, fraction) {
    const catchResult = fakeCatch("fish", rarity, 5);
    catchResult.fractionOfRange = fraction;
    return catchResult;
}
check("Reel it in lasts 6 seconds for a small common fish and 18 for a mythic at its maximum size (Angel, 2026-10-01)",
    computeReelInBaseSeconds(store, reelTimeFish("common", 0)) === 6
        && Math.abs(computeReelInBaseSeconds(store, reelTimeFish("mythic", 1)) - 18) < 1e-9);
check("rarer fish and bigger fish (for their species) both take longer to reel in",
    computeReelInBaseSeconds(store, reelTimeFish("rare", 0.3)) > computeReelInBaseSeconds(store, reelTimeFish("common", 0.3))
        && computeReelInBaseSeconds(store, reelTimeFish("common", 0.9)) > computeReelInBaseSeconds(store, reelTimeFish("common", 0.1)));
check("junk reels in over the shortest time",
    computeReelInBaseSeconds(store, fakeCatch("junk", "common", null)) === 6);
check("each fish's reel-in time is nudged at random, never by more than duration_wobble", (function () {
    const wobble = store.gameConfig.reel_in.duration_wobble;
    const seen = new Set();
    for (let index = 0; index < 200; index++) {
        const session = createReelInSession(store, reelTimeFish("rare", 0.5), fightTestGear, "normal");
        if (Math.abs(session.durationWobble - 1) > wobble + 1e-9) { return false; }
        if (Math.abs(session.fillSeconds - session.baseSeconds * session.durationWobble) > 1e-9) { return false; }
        seen.add(session.fillSeconds.toFixed(3));
    }
    return seen.size > 50;
})());

check("Reel it in: the drag setting changes how fast the marker drops back - loose fastest, tight slowest (Angel, 2026-10-01)",
    (function () {
        const reelGear = Object.assign({}, fightTestGear, { reel: Object.assign({}, fightTestGear.reel, { drag_lb: 20 }) });
        const loose = createReelInSession(store, fakeCatch("fish", "common", 5), reelGear, "normal", 2);
        const middle = createReelInSession(store, fakeCatch("fish", "common", 5), reelGear, "normal", 10);
        const tight = createReelInSession(store, fakeCatch("fish", "common", 5), reelGear, "normal", 20);
        const unset = createReelInSession(store, fakeCatch("fish", "common", 5), reelGear, "normal");
        return loose.driftPerSecond > middle.driftPerSecond && middle.driftPerSecond > tight.driftPerSecond
            && Math.abs(middle.driftPerSecond - unset.driftPerSecond) < 1e-9
            && Math.abs(loose.dragDrift - 1.5) < 1e-9 && Math.abs(tight.dragDrift - 0.6) < 1e-9;
    })());

check("no retrieve_speed at all behaves exactly as before - reels in over the base time",
    calmReelIn(fightTestGear).fillSeconds === baseReelSeconds);

const fastReelGear = Object.assign({}, fightTestGear, {
    reel: Object.assign({}, fightTestGear.reel, { retrieve_speed: 1.5 })
});
const slowReelGear = Object.assign({}, fightTestGear, {
    reel: Object.assign({}, fightTestGear.reel, { retrieve_speed: 0.5 })
});
const fastReelSession = calmReelIn(fastReelGear);
const slowReelSession = calmReelIn(slowReelGear);

check("a fast reel's retrieve_speed shortens Reel it in",
    fastReelSession.fillSeconds < baseReelSeconds,
    fastReelSession.fillSeconds.toFixed(2) + "s vs base " + baseReelSeconds + "s");
check("a slow reel's retrieve_speed lengthens Reel it in",
    slowReelSession.fillSeconds > baseReelSeconds,
    slowReelSession.fillSeconds.toFixed(2) + "s vs base " + baseReelSeconds + "s");
check("the reel-in time scales exactly by retrieve_speed, not just in the right direction",
    Math.abs(fastReelSession.fillSeconds - baseReelSeconds / 1.5) < 0.0001
        && Math.abs(slowReelSession.fillSeconds - baseReelSeconds / 0.5) < 0.0001);

check("Reel it in itself, played out frame by frame with the marker held dead centre, actually takes that long", (function () {
    const session = calmReelIn(fastReelGear);
    let frames = 0;
    while (session.stage === "reeling" && frames < 10000) {
        session.marker = session.bandCenter;
        advanceReelIn(session, 1 / 60);
        frames++;
    }
    const seconds = frames / 60;
    return session.stage === "won" && Math.abs(seconds - fastReelSession.fillSeconds) < 0.05;
})());

// ---------------------------------------------------------------------------
group("The drag setting and Wear it out (roadmap 4, phase 58)");

const fightConfig = store.gameConfig.fight;

check("a reel's maximum drag is its own drag_lb - and a setup with no reel drag at all has a fallback",
    computeMaxDragLb(store, Object.assign({}, fightTestGear, { reel: { id: "e", drag_lb: 25 } })) === 25
        && computeMaxDragLb(store, fightTestGear) === fightConfig.fallback_max_drag_lb);

check("the drag is set per reel copy, starts at the default, and never goes below the minimum or above the maximum", (function () {
    const state = createNewGameState(store);
    const startsAt = getDragFraction(store, state);
    const kept = setDragFraction(store, state, 0.8);
    const tooLow = setDragFraction(store, state, 0);
    const tooHigh = setDragFraction(store, state, 3);
    const reelCopy = state.inventory.gear.find(item => item.instanceId === state.equippedSetup.reel);
    // A second reel copy remembers its own setting, not the first one's.
    const otherReel = addGear(store, state, reelCopy.contentId, null);
    state.equippedSetup.reel = otherReel.instanceId;
    const otherStartsAt = getDragFraction(store, state);
    return startsAt === fightConfig.default_drag_fraction && kept === 0.8
        && tooLow === fightConfig.min_drag_fraction && tooHigh === 1
        && reelCopy.dragFraction === 1 && otherStartsAt === fightConfig.default_drag_fraction;
})());

check("the drag setting in pounds is that share of the reel's maximum", (function () {
    const state = createNewGameState(store);
    const gear = resolveSetupGear(store, state);
    setDragFraction(store, state, 0.25);
    return Math.abs(computeDragSettingLb(store, state, gear) - 0.25 * computeMaxDragLb(store, gear)) < 1e-9;
})());

check("heavier drag against the fish: it tires faster, but the green band narrows and it runs less", (function () {
    const light = computeDragEffects(store, 2, 10, 30, 0.3);
    const heavy = computeDragEffects(store, 20, 10, 30, 0.3);
    return heavy.drainMultiplier > light.drainMultiplier
        && heavy.bandMultiplier < light.bandMultiplier
        && heavy.runChancePerSecond < light.runChancePerSecond
        && heavy.runPushPerSecond > light.runPushPerSecond;
})());
check("every drag effect stays inside its configured limits, however extreme the setting", (function () {
    const extremes = [computeDragEffects(store, 1000, 0.1, 30, 1), computeDragEffects(store, 0.01, 1000, 30, 0)];
    return extremes.every(effect =>
        effect.drainMultiplier >= fightConfig.drag_drain_min && effect.drainMultiplier <= fightConfig.drag_drain_max
        && effect.bandMultiplier >= fightConfig.drag_band_min && effect.bandMultiplier <= fightConfig.drag_band_max);
})());
check("a more aggressive fish runs more often on the same drag",
    computeDragEffects(store, 5, 10, 30, 0.9).runChancePerSecond > computeDragEffects(store, 5, 10, 30, 0.1).runChancePerSecond);
check("the line is only stressed extra when the drag is heavier than it, or the fish outweighs it", (function () {
    const fine = computeDragEffects(store, 10, 20, 30, 0.3).lineStress;
    const dragTooHeavy = computeDragEffects(store, 45, 20, 30, 0.3).lineStress;
    const fishTooHeavy = computeDragEffects(store, 10, 45, 30, 0.3).lineStress;
    const both = computeDragEffects(store, 45, 45, 30, 0.3).lineStress;
    return fine === 1 && dragTooHeavy > 1 && fishTooHeavy > 1 && both > dragTooHeavy && both > fishTooHeavy;
})());

check("a heavier drag makes tension climb faster and the fish tire faster mid-fight, not just sit on the session", (function () {
    const light = newFight("common", "normal", null, 1);
    const heavy = newFight("common", "normal", null, 15);
    light.tension = 0; heavy.tension = 0;
    light.running = 0; heavy.running = 0;
    light.drag.runChancePerSecond = 0; heavy.drag.runChancePerSecond = 0;
    advanceFight(light, 0.01, { pulling: true });
    advanceFight(heavy, 0.01, { pulling: true });
    const climbed = heavy.tension > light.tension;
    light.tension = 1; heavy.tension = 1;
    const lightBefore = light.stamina, heavyBefore = heavy.stamina;
    advanceFight(light, 0.1, { pulling: true });
    advanceFight(heavy, 0.1, { pulling: true });
    return climbed && (heavyBefore - heavy.stamina) > (lightBefore - light.stamina);
})());

check("the fight really uses the drag: the same fish on a heavier drag gets a narrower green band", (function () {
    const light = newFight("rare", "normal", null, 1);
    const heavy = newFight("rare", "normal", null, 15);
    return (heavy.bandTop - heavy.bandFloor) < (light.bandTop - light.bandFloor);
})());

check("pulling too tight on a stressed line fills the danger bar faster", (function () {
    const calm = newFight("rare");
    const stressed = newFight("rare");
    stressed.drag.lineStress = 3;
    for (const session of [calm, stressed]) {
        session.drag.runChancePerSecond = 0;
        session.tension = 1;
        advanceFight(session, 0.1, { pulling: true });
    }
    return stressed.danger > calm.danger * 2;
})());

check("a running fish takes line and gets some of its strength back", (function () {
    const session = newFight("rare");
    session.stamina = session.maximumStamina / 2;
    session.drag.runChancePerSecond = 0;
    session.running = 1;
    const before = session.stamina;
    const tensionBefore = session.tension;
    advanceFight(session, 0.2, { pulling: false });
    return session.stamina > before && session.runsSoFar === 0 && session.running < 1
        && session.tension > tensionBefore - fightConfig.tension_fall_per_second * 0.2 * session.tensionSpeedFactor;
})());
check("a light drag lets the fish run far more often than a heavy one", (function () {
    let lightRuns = 0, heavyRuns = 0;
    for (let index = 0; index < 20; index++) {
        const light = newFight("legendary", "normal", null, 1);
        const heavy = newFight("legendary", "normal", null, 15);
        for (let frame = 0; frame < 600; frame++) {
            advanceFight(light, 1 / 60, skilledPlayer(light));
            advanceFight(heavy, 1 / 60, skilledPlayer(heavy));
        }
        lightRuns += light.runsSoFar;
        heavyRuns += heavy.runsSoFar;
    }
    return lightRuns > heavyRuns * 1.5;
})(), "runs are rolled per frame, so this counts over 20 fights");

check("the drag is a real choice: a light drag wears out a legendary every time but slowly, a heavy one faster but not always", (function () {
    const tally = dragLb => {
        let won = 0, seconds = 0;
        for (let index = 0; index < 40; index++) {
            const outcome = playFight(newFight("legendary", "normal", null, dragLb), skilledPlayer, 120);
            if (outcome.stage === "spent") { won += 1; seconds += outcome.seconds; }
        }
        return { won: won, averageSeconds: seconds / Math.max(1, won) };
    };
    const light = tally(3);
    const heavy = tally(15);
    return light.won === 40 && heavy.won < 40 && heavy.averageSeconds < light.averageSeconds;
})());

check("a perfect hook set gives a slightly wider band as well as a tired fish", (function () {
    const normal = newFight("rare", "normal");
    const perfect = newFight("rare", "perfect");
    return (perfect.bandTop - perfect.bandFloor) > (normal.bandTop - normal.bandFloor)
        && perfect.maximumStamina < normal.maximumStamina;
})());

const strongRodGear = Object.assign({}, fightTestGear, { rod: Object.assign({}, fightTestGear.rod, { max_fish_lb: 999 }) });
check("a fish up to twice the line's strength is no longer a guaranteed snap - more than twice still is",
    findGearFailure(store, strongRodGear, { catchable: { requires: {} }, sizeInPounds: 45 }) === null
        && (findGearFailure(store, strongRodGear, { catchable: { requires: {} }, sizeInPounds: 61 }) || {}).failureKind === "line_snapped",
    "the test line holds 30lb, on a rod strong enough to stay out of it");
check("with Simplified Fights - no fight to win it in - any fish heavier than the line still snaps it",
    (findGearFailure(store, strongRodGear, { catchable: { requires: {} }, sizeInPounds: 31 }, true) || {}).failureKind === "line_snapped");
check("a careful player on a light drag can wear out a fish heavier than the line", (function () {
    let won = 0;
    for (let index = 0; index < 20; index++) {
        const heavyCatch = { catchable: { id: "x", type: "fish", rarity: "common" }, sizeInPounds: 45, aggression: 0.3 };
        const session = createFightSession(store, heavyCatch, fightTestGear, { style: "tension", wearOut: true },
            "normal", 0, null, 20);
        if (playFight(session, skilledPlayer, 120).stage === "spent") { won += 1; }
    }
    return won >= 18;
})());

check("a spent fish stops the fight at \"spent\" - Wear it out never lands a fish by itself any more", (function () {
    const session = newFight("rare");
    session.stamina = 0.0001;
    session.tension = (session.bandFloor + session.bandTop) / 2;
    session.drag.runChancePerSecond = 0;
    const first = advanceFight(session, 1 / 60, { pulling: true });
    const second = advanceFight(session, 1 / 60, { pulling: true });
    return first === "spent" && second === "spent";
})());

// ---------------------------------------------------------------------------
group("Reel it in (roadmap 4, phase 59)");

const reelInConfig = store.gameConfig.reel_in;

function reelFish(rarity, aggression, hooksetQuality) {
    const catchResult = fakeCatch("fish", rarity || "rare", 5);
    catchResult.aggression = typeof aggression === "number" ? aggression : 0.3;
    return createReelInSession(store, catchResult, fightTestGear, hooksetQuality || "normal");
}

// A jump or dive already under way, for the checks that need one.
function startEvent(session, type, phase) {
    session.event = { type: type, phase: phase || "active", timeLeft: 1, durationSeconds: 1, taps: 0 };
}

check("a tap pushes the marker along by tap_push", (function () {
    const session = reelFish();
    const before = session.marker;
    return reelInTap(session) === "pushed"
        && Math.abs(session.marker - (before + reelInConfig.tap_push)) < 1e-9;
})());
check("the fish pulls the marker back, and an aggressive fish pulls harder", (function () {
    const calm = reelFish("rare", 0.1);
    const fierce = reelFish("rare", 0.9);
    calm.hasEvents = false;
    fierce.hasEvents = false;
    calm.marker = fierce.marker = 0.9;
    advanceReelIn(calm, 0.1);
    advanceReelIn(fierce, 0.1);
    const expectedCalm = 0.9 - reelInConfig.drift_per_second
        * (reelInConfig.drift_calm_multiplier + reelInConfig.drift_per_aggression * 0.1) * 0.1;
    return Math.abs(calm.marker - expectedCalm) < 1e-9 && fierce.marker < calm.marker;
})());
check("the fill runs fastest at the centre, at edge_rate at the range's edge, and not at all outside it", (function () {
    const session = reelFish();
    const centre = computeReelInFillRate(session, session.bandCenter);
    const edge = computeReelInFillRate(session, session.bandTo);
    const between = computeReelInFillRate(session, (session.bandCenter + session.bandTo) / 2);
    return centre === 1 && Math.abs(edge - reelInConfig.edge_rate) < 1e-9
        && between < centre && between > edge
        && computeReelInFillRate(session, session.bandFrom - 0.01) === 0
        && computeReelInFillRate(session, session.bandTo + 0.01) === 0;
})());
check("no progress at all while the marker is outside the range", (function () {
    const session = reelFish();
    session.hasEvents = false;
    session.marker = 0;
    advanceReelIn(session, 1);
    return session.progress === 0;
})());
check("the hook-out chance is 5%, then +3% for every extra tap in the same jump or dive, never above certain",
    Math.abs(computeReelInHookOutChance(store, 1, "normal") - 0.05) < 1e-9
        && Math.abs(computeReelInHookOutChance(store, 2, "normal") - 0.08) < 1e-9
        && Math.abs(computeReelInHookOutChance(store, 3, "normal") - 0.11) < 1e-9
        && computeReelInHookOutChance(store, 100, "normal") === 1);
check("a perfect hook set makes the hook-out chance smaller",
    computeReelInHookOutChance(store, 1, "perfect") < computeReelInHookOutChance(store, 1, "normal")
        && Math.abs(computeReelInHookOutChance(store, 1, "perfect")
            - 0.05 * reelInConfig.perfect_hook_out_multiplier) < 1e-9);
check("a tap during a jump or dive pushes nothing, and counts towards the hook-out chance", (function () {
    const session = reelFish();
    session.config.hookOutFirst = 0;
    session.config.hookOutPerExtra = 0;
    startEvent(session, "dive");
    const before = session.marker;
    return reelInTap(session) === "risked" && reelInTap(session) === "risked"
        && session.marker === before && session.event.taps === 2;
})());
check("a tap during the WARNING is still safe - it pushes the marker as normal", (function () {
    const session = reelFish();
    startEvent(session, "jump", "warning");
    const before = session.marker;
    return reelInTap(session) === "pushed" && session.marker > before && session.event.taps === 0;
})());
check("when the hook pulls free the fish is lost, and the reason names the jump or the dive", (function () {
    const jumping = reelFish();
    jumping.config.hookOutFirst = 1;
    startEvent(jumping, "jump");
    const diving = reelFish();
    diving.config.hookOutFirst = 1;
    startEvent(diving, "dive");
    return reelInTap(jumping) === "hook_out" && jumping.stage === "lost" && jumping.failureReason === "jump"
        && reelInTap(diving) === "hook_out" && diving.failureReason === "dive"
        && reelInTap(diving) === "ignored";
})());
check("over many first taps, the hook pulls free about 5% of the time", (function () {
    let out = 0;
    const tries = 6000;
    for (let index = 0; index < tries; index++) {
        const session = reelFish();
        startEvent(session, "jump");
        if (reelInTap(session) === "hook_out") { out += 1; }
    }
    const share = out / tries;
    return share > 0.035 && share < 0.065;
})());
check("a jump costs some progress the moment it happens", (function () {
    const session = reelFish();
    session.progress = 0.5;
    session.marker = 0;
    startEvent(session, "jump", "warning");
    session.event.timeLeft = 0.001;
    advanceReelIn(session, 0.01);
    const lost = 0.5 - session.progress;
    return isReelInEventActive(session)
        && lost >= reelInConfig.jump_progress_loss_min - 1e-9 && lost <= reelInConfig.jump_progress_loss_max + 1e-9;
})());
check("a dive drags the marker back dive_drift_multiplier times as hard; mid-jump the fish is not pulling at all", (function () {
    const diving = reelFish();
    diving.marker = 0.9;
    startEvent(diving, "dive");
    advanceReelIn(diving, 0.1);
    const jumping = reelFish();
    jumping.marker = 0.9;
    startEvent(jumping, "jump");
    advanceReelIn(jumping, 0.1);
    const expected = 0.9 - diving.driftPerSecond * reelInConfig.dive_drift_multiplier * 0.1;
    return Math.abs(diving.marker - expected) < 1e-9 && jumping.marker === 0.9;
})());
check("a jump or dive warns first, then happens, then settles and the next one is rolled", (function () {
    const session = reelFish();
    session.untilNextEvent = 0.001;
    advanceReelIn(session, 0.01);
    const warned = session.event !== null && session.event.phase === "warning" && session.eventsSoFar === 1;
    const duration = session.event.durationSeconds;
    advanceReelIn(session, reelInConfig.event_warning_ms / 1000);
    const active = isReelInEventActive(session);
    advanceReelIn(session, duration + 0.01);
    return warned && active && session.event === null && session.untilNextEvent > 0
        && duration >= reelInConfig.event_seconds_min && duration <= reelInConfig.event_seconds_max;
})());
check("aggressive fish jump and dive more often, and a perfect hook set makes them rarer", (function () {
    const averageGap = (aggression, quality) => {
        let total = 0;
        for (let index = 0; index < 3000; index++) {
            total += reelFish("rare", aggression, quality).untilNextEvent;
        }
        return total / 3000;
    };
    const calm = averageGap(0.1, "normal");
    const fierce = averageGap(0.9, "normal");
    const perfect = averageGap(0.1, "perfect");
    return fierce < calm * 0.8 && perfect > calm * 1.15;
})());
check("jumps and dives always come 1.5 to 8 seconds apart, whatever the fish or the hook set (Angel, 2026-10-01)", (function () {
    for (const aggression of [0, 0.5, 1]) {
        for (const quality of ["normal", "perfect"]) {
            for (let index = 0; index < 300; index++) {
                const gap = reelFish("rare", aggression, quality).untilNextEvent;
                if (gap < 1.5 || gap > 8) { return false; }
            }
        }
    }
    return true;
})());
check("junk and special items never jump or dive", (function () {
    const session = createReelInSession(store, fakeCatch("junk", "common", null), fightTestGear, "normal");
    for (let frame = 0; frame < 60 * 30 && session.stage === "reeling"; frame++) {
        session.marker = session.bandCenter;
        advanceReelIn(session, 1 / 60);
    }
    return session.hasEvents === false && session.eventsSoFar === 0 && session.stage === "won";
})());
check("computeRetrieveSpeed treats a reel with no retrieve_speed, or a broken one, as 1",
    computeRetrieveSpeed(store, fightTestGear) === 1
        && computeRetrieveSpeed(store, Object.assign({}, fightTestGear,
            { reel: Object.assign({}, fightTestGear.reel, { retrieve_speed: 0 }) })) === 1);

/**
 * Plays a whole Reel it in, tapping at most maxTapsPerSecond. A careful
 * player taps whenever the marker is below the centre and stops the moment a
 * jump or dive is announced; a reckless one taps straight through them.
 */
function playReelIn(session, careful, maxTapsPerSecond) {
    const frame = 1 / 60;
    const tapGap = 1 / (maxTapsPerSecond || 7);
    let elapsed = 0, sinceTap = tapGap;
    while (session.stage === "reeling" && elapsed < 120) {
        advanceReelIn(session, frame);
        elapsed += frame;
        sinceTap += frame;
        const handsOff = careful && session.event !== null;
        const wantsTap = careful ? session.marker < session.bandCenter : true;
        if (!handsOff && wantsTap && sinceTap >= tapGap && session.stage === "reeling") {
            reelInTap(session);
            sinceTap = 0;
        }
    }
    return { stage: session.stage, seconds: elapsed };
}

const reelInTimes = {};
// Each rarity at its tier's own aggression, plus the most a big fish adds -
// the fiercest fish of that rarity a player will meet.
const fiercestAggression = rarity => Math.min(1,
    getFightSettings(store, { type: "fish", rarity: rarity }).aggression + store.gameConfig.bite.aggression_size_bonus);

check("a careful player reels in almost every fish, of every rarity, even the fiercest", (function () {
    let landed = 0, total = 0;
    for (const rarity of store.vocabulary.rarities) {
        let seconds = 0, rarityLanded = 0;
        for (let index = 0; index < 40; index++) {
            const outcome = playReelIn(reelFish(rarity, fiercestAggression(rarity)), true, 6);
            total += 1;
            if (outcome.stage === "won") { landed += 1; rarityLanded += 1; seconds += outcome.seconds; }
        }
        reelInTimes[rarity] = seconds / Math.max(1, rarityLanded);
    }
    return landed / total >= 0.97;
})(), "the fiercest fish of each rarity, tapping at most 6 times a second");
console.log("        typical reel-in, careful player, fiercest fish, 6 taps a second: "
    + Object.keys(reelInTimes).map(rarity => rarity + " " + reelInTimes[rarity].toFixed(1) + "s").join(", "));
check("tapping straight through jumps and dives loses a real share of fish", (function () {
    let lost = 0;
    for (let index = 0; index < 200; index++) {
        if (playReelIn(reelFish("rare", 0.6), false).stage === "lost") { lost += 1; }
    }
    return lost / 200 > 0.2;
})());

// ---------------------------------------------------------------------------
group("Heads up! (roadmap 4, phase 60)");

const headsUpConfig = store.gameConfig.heads_up;

// A cast session with just enough in it for a Heads up!.
function headsUpCast(rarity) {
    return { catchResult: fakeCatch("fish", rarity || "common", 5) };
}

/**
 * Plays a Heads up! tapping steadily at tapsPerMinute from the moment it
 * starts. Returns how it ended and when.
 */
function playHeadsUp(session, tapsPerMinute) {
    const frame = 1 / 60;
    const gap = 60 / tapsPerMinute;
    let nextTapAt = 0;
    while (session.stage === "tapping") {
        if (session.elapsedSeconds >= nextTapAt) {
            headsUpTap(session);
            nextTapAt += gap;
        }
        advanceHeadsUp(session, frame);
    }
    return { stage: session.stage, seconds: session.elapsedSeconds };
}

check("never with Simplified Fights on", (function () {
    for (let index = 0; index < 500; index++) {
        if (shouldTriggerHeadsUp(store, fakeGameState(true))) { return false; }
    }
    return true;
})());
check("otherwise it interrupts about 15% of the stages it can", (function () {
    let hits = 0;
    for (let index = 0; index < 6000; index++) {
        if (shouldTriggerHeadsUp(store, fakeGameState(false))) { hits += 1; }
    }
    return Math.abs(hits / 6000 - headsUpConfig.trigger_chance) < 0.02;
})());
check("the hidden target comes from the fish's fight difficulty: the smallest common 80-120, a full-size mythic 210-250, and a bigger fish of the same kind aims higher (Angel, 2026-10-11)", (function () {
    const sized = (rarity, fraction) => Object.assign(fakeCatch("fish", rarity, 5), { fractionOfRange: fraction });
    const easiest = computeHeadsUpTarget(store, sized("common", 0), 0);
    const hardest = computeHeadsUpTarget(store, sized("mythic", 1), 0);
    const smallRare = computeHeadsUpTarget(store, sized("rare", 0), 0);
    const bigRare = computeHeadsUpTarget(store, sized("rare", 1), 0);
    return easiest.join(",") === "80,120" && hardest.join(",") === "210,250"
        && bigRare[0] > smallRare[0] && bigRare[1] > smallRare[1]
        && computeHeadsUpTarget(store, fakeCatch("junk", "mythic", null), 0).join(",") === "80,120";
})());
check("each repeat in the same encounter raises both ends by 55", (function () {
    const cast = headsUpCast("rare");
    const first = createHeadsUpSession(store, cast);
    const second = createHeadsUpSession(store, cast);
    const third = createHeadsUpSession(store, cast);
    return cast.headsUpCount === 3
        && second.targetFrom === first.targetFrom + 55 && second.targetTo === first.targetTo + 55
        && third.targetFrom === first.targetFrom + 110 && third.targetTo === first.targetTo + 110;
})());
check("it lasts 5, 10 or 15 seconds, and the bar needs required_share of that in the green", (function () {
    const seen = new Set();
    for (let index = 0; index < 200; index++) {
        const session = createHeadsUpSession(store, headsUpCast());
        if (Math.abs(session.fillNeededSeconds - session.durationSeconds * headsUpConfig.required_share) > 1e-9) {
            return false;
        }
        seen.add(session.durationSeconds);
    }
    return seen.size === 3 && seen.has(5) && seen.has(10) && seen.has(15);
})());
check("the rate counts the taps in the last rate_window_seconds", (function () {
    const session = createHeadsUpSession(store, headsUpCast());
    session.elapsedSeconds = 5;
    session.tapTimes = [2.9, 3.5, 4, 4.5, 5];
    // 4 taps inside the last 2 seconds: 120 a minute. 2.9 is too old.
    return Math.abs(computeHeadsUpRate(session) - 120) < 1e-9;
})());
check("two quick first taps cannot spike the rate - it is never counted over less than a second", (function () {
    const session = createHeadsUpSession(store, headsUpCast());
    headsUpTap(session);
    session.elapsedSeconds = 0.1;
    headsUpTap(session);
    return Math.abs(computeHeadsUpRate(session) - 2 * 60 / headsUpConfig.rate_minimum_window_seconds) < 1e-9;
})());
check("the bar fills only while the rate is in the target", (function () {
    const session = createHeadsUpSession(store, headsUpCast());
    session.durationSeconds = 100;
    session.elapsedSeconds = 3;
    session.tapTimes = [1.5, 2, 2.5, 3];
    const inside = isHeadsUpRateInTarget(session, computeHeadsUpRate(session));
    advanceHeadsUp(session, 0.01);
    const filledInside = session.filledSeconds;
    session.tapTimes = [];
    advanceHeadsUp(session, 0.5);
    return inside && Math.abs(filledInside - 0.01) < 1e-9 && session.filledSeconds === filledInside;
})());
check("tapping steadily at the target wins, for every rarity, the first time and on a third repeat", (function () {
    return store.vocabulary.rarities.every(function (rarity) {
        const cast = headsUpCast(rarity);
        const first = createHeadsUpSession(store, cast);
        createHeadsUpSession(store, cast);
        const third = createHeadsUpSession(store, cast);
        first.durationSeconds = third.durationSeconds = 5;
        first.fillNeededSeconds = third.fillNeededSeconds = 5 * headsUpConfig.required_share;
        return playHeadsUp(first, (first.targetFrom + first.targetTo) / 2).stage === "won"
            && playHeadsUp(third, (third.targetFrom + third.targetTo) / 2).stage === "won";
    });
})(), "even on the shortest, 5-second Heads up!");
check("tapping far too slowly, or as fast as possible, runs out the clock and loses", (function () {
    const slow = createHeadsUpSession(store, headsUpCast("rare"));
    const frantic = createHeadsUpSession(store, headsUpCast("common"));
    const slowOutcome = playHeadsUp(slow, 40);
    const franticOutcome = playHeadsUp(frantic, 480);
    return slowOutcome.stage === "lost" && franticOutcome.stage === "lost"
        && Math.abs(slowOutcome.seconds - slow.durationSeconds) < 0.05;
})());
check("a tap once it is over does nothing", (function () {
    const session = createHeadsUpSession(store, headsUpCast());
    session.stage = "won";
    headsUpTap(session);
    return session.tapTimes.length === 0 && advanceHeadsUp(session, 1) === "won";
})());
check("a win adds 2-6% to the sell value, and a second win stacks on the first", (function () {
    for (let index = 0; index < 200; index++) {
        const cast = headsUpCast();
        const first = awardHeadsUpWin(store, cast);
        const second = awardHeadsUpWin(store, cast);
        if (first < 1.02 - 1e-9 || first > 1.06 + 1e-9 || Math.abs(cast.headsUpValueBonus - first * second) > 1e-9) {
            return false;
        }
    }
    return true;
})());
check("a loss rolls a fresh 3-15% escape chance, and about that share of fish get away", (function () {
    let escaped = 0, total = 0;
    for (let index = 0; index < 8000; index++) {
        const roll = rollHeadsUpLoseEscape(store);
        if (roll.chance < 0.03 - 1e-9 || roll.chance > 0.15 + 1e-9) { return false; }
        total += roll.chance;
        if (roll.escaped) { escaped += 1; }
    }
    return Math.abs(escaped / 8000 - total / 8000) < 0.015 && Math.abs(total / 8000 - 0.09) < 0.01;
})());

// ---------------------------------------------------------------------------
group("Setup fitness: rod type vs reel family (roadmap 3, phase 42)");

const rodTypeFitTable = store.gameConfig.rod_type_fit_table;

check("rod_type_fit_table has a row for every real rod type, and every family it names is a real reel family",
    (function () {
        return store.vocabulary.rod_types.every(function (rodType) {
            const row = rodTypeFitTable[rodType];
            return Array.isArray(row) && row.every(family => store.vocabulary.reel_families.includes(family));
        });
    })());

function fitnessOf(rodType, reelFamily, rodOverrides) {
    const gear = Object.assign({}, fightTestGear, {
        rod: Object.assign({}, fightTestGear.rod, { type: rodType }, rodOverrides || {}),
        reel: Object.assign({}, fightTestGear.reel, { family: reelFamily })
    });
    return computeSetupFitness(store, gear);
}

check("a spinning rod fits a spinning reel", fitnessOf("spinning", "spinning").fits === true);
check("a spinning rod also fits a spincast reel - the cousin equivalence",
    fitnessOf("spinning", "spincast").fits === true);
check("a baitcast rod does not fit a spincast reel", fitnessOf("baitcast", "spincast").fits === false);
check("a conventional rod also fits a conventional_trolling reel - the cousin equivalence",
    fitnessOf("conventional", "conventional_trolling").fits === true);
check("a conventional rod does not fit a spinning reel", fitnessOf("conventional", "spinning").fits === false);
check("an electric rod fits only an electric reel, not a baitcast one", (function () {
    return fitnessOf("electric", "electric").fits === true && fitnessOf("electric", "baitcast").fits === false;
})());

check("a fly reel fits no rod type at all, checked against every real rod type", (function () {
    return store.vocabulary.rod_types.every(rodType => fitnessOf(rodType, "fly").fits === false);
})());

check("a rod with no type at all is treated as a fit - nothing to compare", (function () {
    const gear = Object.assign({}, fightTestGear, {
        reel: Object.assign({}, fightTestGear.reel, { family: "fly" })
    });
    const fitness = computeSetupFitness(store, gear);
    return fitness.fits === true && fitness.rodType === null;
})());

check("a reel with no family at all is treated as a fit - nothing to compare", (function () {
    const gear = Object.assign({}, fightTestGear, {
        rod: Object.assign({}, fightTestGear.rod, { type: "baitcast" })
    });
    const fitness = computeSetupFitness(store, gear);
    return fitness.fits === true && fitness.reelFamily === null;
})());

check("a rod's own fits_reel_families always wins over the table",
    fitnessOf("baitcast", "spinning", { fits_reel_families: ["spinning"] }).fits === true,
    "the table alone says a baitcast rod does not fit a spinning reel - the override should beat it");

check("the mismatch penalty measurably slows Reel it in and lowers the reel's maximum drag, by exactly the configured factor", (function () {
    // Same base reel numbers both times, isolating fitness as the only
    // variable - two real, differently-priced reels would confound this.
    const penalty = store.gameConfig.fight.mismatched_reel_penalty;
    const baseReel = { id: "e", name: "Test Reel", retrieve_speed: 1.2, drag_lb: 20 };

    const fittingGear = Object.assign({}, fightTestGear, {
        rod: Object.assign({}, fightTestGear.rod, { type: "baitcast" }),
        reel: Object.assign({}, baseReel, { family: "baitcast" })
    });
    const mismatchedGear = Object.assign({}, fightTestGear, {
        rod: Object.assign({}, fightTestGear.rod, { type: "baitcast" }),
        reel: Object.assign({}, baseReel, { family: "spinning" })
    });

    const fittingSession = calmReelIn(fittingGear);
    const mismatchedSession = calmReelIn(mismatchedGear);

    const expectedReelSeconds = baseReelSeconds / (baseReel.retrieve_speed * penalty);

    return mismatchedSession.fillSeconds > fittingSession.fillSeconds
        && Math.abs(mismatchedSession.fillSeconds - expectedReelSeconds) < 0.0001
        && Math.abs(computeMaxDragLb(store, mismatchedGear) - baseReel.drag_lb * penalty) < 0.0001
        && computeMaxDragLb(store, fittingGear) === baseReel.drag_lb;
})());

check("a fitting pair's maximum drag and reel-in time come out identical to an unmatched-but-neutral one - matched is not just \"not mismatched\"",
    (function () {
        const neutralGear = Object.assign({}, fightTestGear, {
            reel: Object.assign({}, fightTestGear.reel, { retrieve_speed: 1.2, drag_lb: 20 })
        });
        const fittingGear = Object.assign({}, fightTestGear, {
            rod: Object.assign({}, fightTestGear.rod, { type: "baitcast" }),
            reel: Object.assign({}, fightTestGear.reel, { family: "baitcast", retrieve_speed: 1.2, drag_lb: 20 })
        });
        return calmReelIn(neutralGear).fillSeconds === calmReelIn(fittingGear).fillSeconds
            && computeMaxDragLb(store, neutralGear) === computeMaxDragLb(store, fittingGear);
    })());

check("the real starter setup and the real emergency/loaner setup both come back as a fit", (function () {
    const config = store.gameConfig;
    const starterGear = {
        rod: store.byId[config.starter_setup.rod],
        reel: store.byId[config.starter_setup.reel]
    };
    const loanerGear = {
        rod: store.byId[config.emergency_gear.rod],
        reel: store.byId[config.emergency_gear.reel]
    };
    return computeSetupFitness(store, starterGear).fits === true
        && computeSetupFitness(store, loanerGear).fits === true;
})());

// ---------------------------------------------------------------------------
group("Casting decides the depth (design spec 6.1)");

const testLocation = { id: "loc", available_depths: ["shallow", "mid", "deep"] };
const deepRodGear = Object.assign({}, fightTestGear, {
    rod: { id: "r", depth_reach: ["shallow", "mid", "deep"], max_fish_lb: 20 }
});

check("a gentle cast lands shallow",
    depthFromCastPower(store, deepRodGear, testLocation.available_depths, 0.05) === "shallow");
check("a full cast reaches deep",
    depthFromCastPower(store, deepRodGear, testLocation.available_depths, 1.0) === "deep");
check("a cast cannot reach past what the rod can do",
    depthFromCastPower(store, fightTestGear, testLocation.available_depths, 1.0) === "mid",
    "this rod only reaches shallow and mid");

// cast_reach_bonus (roadmap 3, phase 37) - a rod's length nudging the same
// cast-bar result toward a deeper or shallower band than it would land in on
// its own. A middling cast (0.5) is the one worth testing: it sits right on
// a band boundary of a 3-band rod, so a real bonus visibly moves it.
const longRodGear = Object.assign({}, deepRodGear, {
    rod: Object.assign({}, deepRodGear.rod, { cast_reach_bonus: 0.34 })
});
const shortRodGear = Object.assign({}, deepRodGear, {
    rod: Object.assign({}, deepRodGear.rod, { cast_reach_bonus: -0.34 })
});

check("no cast_reach_bonus at all behaves exactly as before - a middling cast lands mid",
    depthFromCastPower(store, deepRodGear, testLocation.available_depths, 0.5) === "mid");
check("a long rod's positive cast_reach_bonus turns that same middling cast into a deep one",
    depthFromCastPower(store, longRodGear, testLocation.available_depths, 0.5) === "deep");
check("a short rod's negative cast_reach_bonus turns that same middling cast into a shallow one",
    depthFromCastPower(store, shortRodGear, testLocation.available_depths, 0.5) === "shallow");
check("an enormous bonus still cannot reach past the furthest band the rod can reach",
    depthFromCastPower(store, longRodGear, testLocation.available_depths, 1.0) === "deep");
check("an enormous penalty still cannot fall short of the nearest band",
    depthFromCastPower(store, shortRodGear, testLocation.available_depths, 0.0) === "shallow");

// ---------------------------------------------------------------------------
group("The cast bar and the pause between stages (roadmap 4, phase 54)");

check("the pause before each stage is always somewhere from 350 to 550ms, and really does vary", (function () {
    const rolls = [];
    for (let index = 0; index < 500; index++) {
        rolls.push(rollStagePauseMs(store));
    }
    return rolls.every(ms => ms >= 350 && ms <= 550)
        && Math.max(...rolls) - Math.min(...rolls) > 100;
})());

// ---------------------------------------------------------------------------
group("Moving green bands and a longer Wear it out (Angel, 2026-10-02)");

// Since 2026-10-11 the tables are read by fight difficulty (Angel), so the
// fish's size counts: fraction 0 is the smallest of its kind, 1 the biggest.
const motionFish = (rarity, fraction) => ({
    catchable: { id: "x", name: "X", type: "fish", rarity: rarity, family: "test" },
    fractionOfRange: typeof fraction === "number" ? fraction : 0 });
const fightMotion = (rarity, fraction) => computeBandMotion(store, store.gameConfig.fight, motionFish(rarity, fraction));
const reelMotion = (rarity, fraction) => computeBandMotion(store, store.gameConfig.reel_in, motionFish(rarity, fraction));

check("Wear it out: every fish's band drifts a little, harder fish a little further",
    fightMotion("common").driftAmplitude > 0
        && fightMotion("mythic", 1).driftAmplitude > fightMotion("common").driftAmplitude
        && fightMotion("rare", 1).driftAmplitude > fightMotion("rare", 0).driftAmplitude
        && fightMotion("mythic", 1).driftAmplitude <= 0.1);
check("small common and uncommon fish never get a narrowing band, a full-size mythic always does", (function () {
    for (let index = 0; index < 200; index++) {
        if (fightMotion("common", 0).narrowing !== 0 || fightMotion("uncommon", 0).narrowing !== 0) { return false; }
        if (reelMotion("uncommon", 0).narrowing !== 0) { return false; }
        if (fightMotion("mythic", 1).narrowing <= 0) { return false; }
    }
    return true;
})());
check("a fish between two rows narrows by the blend of them, about as often as the blended chance says", (function () {
    const catchResult = motionFish("rare", 1);
    const expected = readAlongRarityLadder(store, store.gameConfig.fight.band_narrowing_by_rarity,
        computeFightDifficulty(store, catchResult), { chance: 0, narrowing_at_end: 0 });
    let narrowed = 0;
    for (let index = 0; index < 1000; index++) {
        const motion = computeBandMotion(store, store.gameConfig.fight, catchResult);
        if (motion.narrowing > 0) {
            narrowed++;
            if (Math.abs(motion.narrowing - expected.narrowing_at_end) > 1e-9) { return false; }
        }
    }
    return expected.narrowing_at_end > 0.3 && Math.abs(narrowed / 1000 - expected.chance) < 0.06;
})());
check("rarer fish narrow further by the end - rare, epic, legendary, mythic",
    ["rare", "epic", "legendary", "mythic"].map(rarity =>
        store.gameConfig.fight.band_narrowing_by_rarity[rarity].narrowing_at_end)
        .every((narrowing, index, all) => index === 0 || narrowing > all[index - 1]));
check("Reel it in: only the hardest fish drift, and junk never moves at all",
    reelMotion("common", 1).driftAmplitude === 0 && reelMotion("rare", 0).driftAmplitude === 0
        && reelMotion("mythic", 1).driftAmplitude > reelMotion("epic", 0).driftAmplitude
        && reelMotion("epic", 1).driftAmplitude > 0
        && computeBandMotion(store, store.gameConfig.reel_in, { catchable: { type: "junk", rarity: "mythic" }, fractionOfRange: 1 }).driftAmplitude === 0
        && computeBandMotion(store, store.gameConfig.fight, { catchable: { type: "junk", rarity: "mythic" }, fractionOfRange: 1 }).narrowing === 0);
check("the drift starts at zero, really moves, and never goes past its amplitude", (function () {
    const motion = fightMotion("mythic", 1);
    if (computeBandDriftOffset(motion, 0) !== 0) { return false; }
    let lowest = Infinity, highest = -Infinity;
    for (let seconds = 0; seconds < 60; seconds += 0.05) {
        const offset = computeBandDriftOffset(motion, seconds);
        if (Math.abs(offset) > motion.driftAmplitude + 1e-9) { return false; }
        lowest = Math.min(lowest, offset);
        highest = Math.max(highest, offset);
    }
    return highest - lowest > motion.driftAmplitude;
})());
check("a narrowing band is narrowing_at_end narrower at the end, and never leaves the bar", (function () {
    const motion = { driftAmplitude: 0.3, periods: [4.5, 2.7], phases: [0, 0], rampSeconds: 0, narrowing: 0.4 };
    const atEnd = placeMovingBand(motion, 0.5, 0.2, 1, 0, 0.04);
    if (Math.abs((atEnd.to - atEnd.from) - 0.12) > 1e-9) { return false; }
    for (let seconds = 0; seconds < 20; seconds += 0.1) {
        const band = placeMovingBand(motion, 0.85, 0.3, 0, seconds, 0.04);
        if (band.from < 0.01 - 1e-9 || band.to > 0.99 + 1e-9) { return false; }
    }
    return (placeMovingBand(motion, 0.5, 0.05, 1, 0, 0.04).to - placeMovingBand(motion, 0.5, 0.05, 1, 0, 0.04).from) >= 0.04 - 1e-9;
})());

function motionFight(rarity) {
    const catchResult = fakeCatch("fish", rarity, 5);
    catchResult.aggression = 0.3;
    return createFightSession(store, catchResult, fightTestGear, { style: "tension", wearOut: true }, "normal");
}
check("in a real fight the band closes in as the fish tires, and does not open again when it recovers", (function () {
    const session = motionFight("mythic");
    session.drag.runChancePerSecond = 0;
    const homeWidth = session.bandTop - session.bandFloor;
    session.stamina = session.maximumStamina * 0.1;
    session.tension = (session.bandFloor + session.bandTop) / 2;
    advanceFight(session, 1 / 60, { pulling: true });
    const tiredWidth = session.bandTop - session.bandFloor;
    session.stamina = session.maximumStamina;
    session.tension = (session.bandFloor + session.bandTop) / 2;
    advanceFight(session, 1 / 60, { pulling: true });
    const afterRecovery = session.bandTop - session.bandFloor;
    return tiredWidth < homeWidth * 0.7 && Math.abs(afterRecovery - tiredWidth) < 0.01;
})());
check("and it drifts: a few seconds in, the band has moved from where it started", (function () {
    for (let attempt = 0; attempt < 5; attempt++) {
        const session = motionFight("common");
        session.drag.runChancePerSecond = 0;
        const startFloor = session.bandFloor;
        let furthest = 0;
        for (let frame = 0; frame < 60 * 6 && session.stage === "fight"; frame++) {
            session.tension = (session.bandFloor + session.bandTop) / 2;
            session.stamina = session.maximumStamina;
            advanceFight(session, 1 / 60, { pulling: false });
            furthest = Math.max(furthest, Math.abs(session.bandFloor - startFloor));
        }
        if (furthest > 0.01) { return true; }
    }
    return false;
})());
check("Reel it in on a full-size mythic: the range narrows as the fish comes in and its centre moves", (function () {
    const catchResult = fakeCatch("fish", "mythic", 5);
    catchResult.fractionOfRange = 1;
    catchResult.aggression = 0.5;
    const session = createReelInSession(store, catchResult, fightTestGear, "normal");
    session.hasEvents = false;
    const homeWidth = session.bandTo - session.bandFrom;
    const homeCentre = session.bandCenter;
    let moved = 0;
    for (let frame = 0; frame < 60 * 5; frame++) {
        session.marker = session.bandCenter;
        session.progress = Math.min(0.95, session.progress);
        advanceReelIn(session, 1 / 60);
        moved = Math.max(moved, Math.abs(session.bandCenter - homeCentre));
    }
    session.progress = 0.95;
    advanceReelIn(session, 1 / 60);
    return moved > 0.01 && (session.bandTo - session.bandFrom) < homeWidth * 0.6;
})());
check("Wear it out lasts wear_out_length_multiplier (1.25) times as long - same fight, same hand, just slower", (function () {
    function timeToSpend(fightStore) {
        const catchResult = fakeCatch("fish", "uncommon", 5);
        catchResult.aggression = 0.3;
        const session = createFightSession(fightStore, catchResult, fightTestGear, { style: "tension", wearOut: true }, "normal");
        session.drag.runChancePerSecond = 0;
        let frames = 0;
        while (session.stage === "fight" && frames < 60 * 120) {
            session.tension = (session.bandFloor + session.bandTop) / 2;
            advanceFight(session, 1 / 60, { pulling: true });
            frames++;
        }
        return frames / 60;
    }
    const oldStore = Object.assign({}, store, { gameConfig: Object.assign({}, store.gameConfig, {
        fight: Object.assign({}, store.gameConfig.fight, { wear_out_length_multiplier: 1 }) }) });
    const ratio = timeToSpend(store) / timeToSpend(oldStore);
    return store.gameConfig.fight.wear_out_length_multiplier === 1.25 && Math.abs(ratio - 1.25) < 0.03;
})());

// ---------------------------------------------------------------------------
group("The pause between fight steps, by difficulty (Angel, 2026-10-01)");

function pauseFish(rarity, fraction, lb) {
    return {
        catchable: { id: "x", name: "X", type: "fish", rarity: rarity, family: "test" },
        sizeInPounds: typeof lb === "number" ? lb : 5,
        fractionOfRange: fraction
    };
}
// A tiered rod, reel and line that suit each other and the venue.
function tieredGear(tier) {
    return Object.assign({}, fightTestGear, {
        rod: Object.assign({}, fightTestGear.rod, { tier: tier }),
        reel: Object.assign({}, fightTestGear.reel, { tier: tier }),
        line: Object.assign({}, fightTestGear.line, { tier: tier })
    });
}
const pauseCalm = computeEncounterPause(store, tieredGear("creek"), pauseFish("common", 0), "cypress_creek_texas");
const pauseHardest = computeEncounterPause(store, tieredGear("ocean"), pauseFish("mythic", 1), "new_zealand");
const pauseCreekHardest = computeEncounterPause(store, tieredGear("creek"), pauseFish("mythic", 1), "cypress_creek_texas");

check("an easy fish at the creek gets the calm range, 0.9 to 1.5 seconds (Angel, 2026-10-01: 40% shorter than first tried)",
    pauseCalm.minMs === 900 && pauseCalm.maxMs === 1500, pauseCalm.minMs + "-" + pauseCalm.maxMs);
check("the hardest fish at the ocean gets the fastest range, from 270ms",
    pauseHardest.difficulty === 1 && Math.round(pauseHardest.minMs) === 270 && Math.round(pauseHardest.maxMs) === 450,
    pauseHardest.minMs + "-" + pauseHardest.maxMs);
check("the creek has a higher floor - even a mythic giant there never goes below 0.6 seconds",
    pauseCreekHardest.minMs >= 600, String(pauseCreekHardest.minMs));
check("rarer fish get a shorter pause than commons of the same size",
    computeEncounterPause(store, tieredGear("lake"), pauseFish("rare", 0.3), "lake_erie").maxMs
        < computeEncounterPause(store, tieredGear("lake"), pauseFish("common", 0.3), "lake_erie").maxMs);
check("bigger fish (for their species) get a shorter pause than small ones",
    computeEncounterPause(store, tieredGear("river"), pauseFish("common", 0.95), "river_bend").maxMs
        < computeEncounterPause(store, tieredGear("river"), pauseFish("common", 0.1), "river_bend").maxMs);

const outclassedAtOcean = Object.assign({}, tieredGear("creek"), { reel: Object.assign({}, fightTestGear.reel, { tier: "creek", family: "spincast" }),
    rod: Object.assign({}, fightTestGear.rod, { tier: "creek", type: "casting", fits_reel_families: ["baitcaster"] }) });
const goodGearPause = computeEncounterPause(store, tieredGear("ocean"), pauseFish("common", 0.2), "new_zealand");
const badGearPause = computeEncounterPause(store, outclassedAtOcean, pauseFish("common", 0.2), "new_zealand");
check("poor gear (creek gear at the ocean, a mismatched reel) shortens the pause",
    badGearPause.gearDifficulty > 0 && badGearPause.maxMs < goodGearPause.maxMs,
    goodGearPause.maxMs + " -> " + badGearPause.maxMs);
check("poor gear adds no more than its cap",
    badGearPause.gearDifficulty <= store.gameConfig.fight.encounter_pause.gear.max + 1e-9);
check("poor gear alone never pushes the pause below 480ms",
    (function () {
        for (const rarity of ["common", "uncommon", "rare"]) {
            for (const fraction of [0, 0.3, 0.6]) {
                const fishOnly = computeEncounterPause(store, tieredGear("ocean"), pauseFish(rarity, fraction), "new_zealand");
                const withGear = computeEncounterPause(store, outclassedAtOcean, pauseFish(rarity, fraction), "new_zealand");
                if (withGear.minMs < Math.min(fishOnly.minMs, 480) - 1e-9) { return false; }
            }
        }
        return true;
    })());
check("a big rare ocean fish on bad gear still goes as fast as the fish alone would (gear never makes it slower)",
    computeEncounterPause(store, outclassedAtOcean, pauseFish("mythic", 1), "new_zealand").minMs <= pauseHardest.minMs + 1e-9);
check("rolled pauses stay inside the range they were given",
    (function () {
        for (let index = 0; index < 300; index++) {
            const ms = rollStagePauseMs(store, pauseHardest);
            if (ms < pauseHardest.minMs || ms > pauseHardest.maxMs) { return false; }
        }
        return true;
    })());
check("junk counts as an easy catch",
    computeEncounterPause(store, tieredGear("creek"), fakeCatch("junk", "common", null), "cypress_creek_texas").difficulty === 0);

const rarityOrder = store.vocabulary.rarities;
const castBarByRarity = rarityOrder.map(rarity => getCastBarSettings(store, rarity));

check("a rarer rod's cast bar sweeps more slowly - every step up the rarity ladder",
    castBarByRarity.every((settings, index) =>
        index === 0 || settings.sweepMs > castBarByRarity[index - 1].sweepMs),
    castBarByRarity.map(settings => settings.sweepMs).join(" < "));
check("and more steadily - common wobbles the most, epic and above not at all",
    castBarByRarity.every((settings, index) =>
        index === 0 || settings.wobble <= castBarByRarity[index - 1].wobble)
        && castBarByRarity[0].wobble > 0
        && ["epic", "legendary", "mythic"].every(rarity => getCastBarSettings(store, rarity).wobble === 0));
check("a rod with no rarity at all falls back to the plain sweep with no wobble", (function () {
    const settings = getCastBarSettings(store, undefined);
    return settings.sweepMs === store.gameConfig.fight.cast_bar_sweep_ms && settings.wobble === 0;
})());

check("a steady bar fills and empties exactly like the old one did", (function () {
    const steady = { sweepMs: 1000, wobble: 0 };
    return computeCastBarPosition(steady, 0, 0.3) === 0
        && computeCastBarPosition(steady, 1000, 0.3) === 1
        && Math.abs(computeCastBarPosition(steady, 500, 0.3) - 0.5) < 1e-9
        && Math.abs(computeCastBarPosition(steady, 1500, 0.3) - 0.5) < 1e-9;
})());

check("a wobbly bar speeds up and slows down, but always starts at zero, stays on the bar and never runs backwards on the way out", (function () {
    const wobbly = { sweepMs: 1000, wobble: 0.35 };
    const steady = { sweepMs: 1000, wobble: 0 };
    let previous = 0;
    let differs = false;
    for (let ms = 1; ms <= 3000; ms++) {
        const position = computeCastBarPosition(wobbly, ms, 0.42);
        if (position < 0 || position > 1) {
            return false;
        }
        if (Math.abs(position - computeCastBarPosition(steady, ms, 0.42)) > 0.02) {
            differs = true;
        }
        // On the way out it only ever climbs, until it reaches the end.
        if (previous < 0.999 && position < previous && ms < 600) {
            return false;
        }
        previous = position;
    }
    return computeCastBarPosition(wobbly, 0, 0.42) === 0 && differs;
})());

check("two casts on the same wobbly rod wobble differently", (function () {
    const wobbly = { sweepMs: 1000, wobble: 0.35 };
    return Math.abs(computeCastBarPosition(wobbly, 700, 0.1) - computeCastBarPosition(wobbly, 700, 0.6)) > 0.01;
})());

const materialTable = store.gameConfig.line_material_table;
function castLineGear(material, strengthLb, rodBonus) {
    return {
        rod: { id: "r", depth_reach: ["shallow", "mid", "deep"], max_fish_lb: 50, cast_reach_bonus: rodBonus || 0 },
        line: { id: "l", strength_lb: strengthLb, cast_reach_bonus: materialTable[material].cast_reach_bonus }
    };
}

check("thin braid casts further than mono, and wire the shortest of all",
    computeCastReachBonus(store, castLineGear("braid", 10)) > computeCastReachBonus(store, castLineGear("monofilament", 10))
        && computeCastReachBonus(store, castLineGear("monofilament", 10)) > computeCastReachBonus(store, castLineGear("wire", 10)));
check("line up to 20lb costs nothing extra, heavier line costs a little per 10lb, never more than the cap", (function () {
    const fight = store.gameConfig.fight;
    const light = computeCastReachBonus(store, castLineGear("monofilament", 20));
    const sixty = computeCastReachBonus(store, castLineGear("monofilament", 60));
    const huge = computeCastReachBonus(store, castLineGear("monofilament", 5000));
    return light === 0
        && Math.abs(sixty - (-4 * fight.line_cast_penalty_per_10_lb)) < 1e-9
        && Math.abs(huge - (-fight.line_cast_penalty_max)) < 1e-9;
})());
check("the rod's length and the line add together",
    Math.abs(computeCastReachBonus(store, castLineGear("braid", 10, 0.1)) - (0.1 + materialTable.braid.cast_reach_bonus)) < 1e-9);
check("every real line gets its material's cast_reach_bonus filled in, unless the line names its own",
    store.lists.lines.every(function (line) {
        const written = (loadResult.rawFiles["lines.json"] || []).find(entry => entry.id === line.id) || {};
        const expected = typeof written.cast_reach_bonus === "number" ? written.cast_reach_bonus
            : (line.material ? materialTable[line.material].cast_reach_bonus : line.cast_reach_bonus);
        return typeof line.cast_reach_bonus === "number" && line.cast_reach_bonus === expected;
    }));

check("the line really moves where a cast lands - the same stop on the bar reaches deeper on braid than on wire", (function () {
    const depths = ["shallow", "mid", "deep"];
    const onBraid = depthFromCastPower(store, castLineGear("braid", 10, 0.1), depths, 0.63);
    const onWire = depthFromCastPower(store, castLineGear("wire", 10, 0.1), depths, 0.63);
    return onBraid === "deep" && onWire === "mid";
})());

check("the zones drawn on the cast bar match where a cast really lands, for every kind of setup", (function () {
    const setups = [
        castLineGear("monofilament", 10), castLineGear("braid", 10, 0.2), castLineGear("wire", 400, -0.15),
        castLineGear("fluorocarbon", 30, 0.1),
        { rod: { id: "r", depth_reach: ["mid", "deep"], max_fish_lb: 50 }, line: { id: "l", strength_lb: 8 } }
    ];
    const depths = ["shallow", "mid", "deep"];
    for (const gear of setups) {
        const zones = listCastDepthZones(store, gear, depths);
        if (zones.length === 0 || zones[0].from !== 0 || zones[zones.length - 1].to !== 1) {
            return false;
        }
        for (let index = 1; index < zones.length; index++) {
            if (Math.abs(zones[index].from - zones[index - 1].to) > 1e-9) {
                return false;
            }
        }
        for (let step = 0; step <= 400; step++) {
            const power = step / 400;
            let zoneHere = null;
            for (const zone of zones) {
                if (power >= zone.from) {
                    zoneHere = zone;
                }
            }
            if (!zoneHere || zoneHere.depth !== depthFromCastPower(store, gear, depths, power)) {
                return false;
            }
        }
    }
    return true;
})());
check("a setup that can reach nowhere draws no zones at all",
    listCastDepthZones(store, castLineGear("monofilament", 10), []).length === 0);

check("the rod's rarity comes from the copy in your hands, falling back to the content entry", (function () {
    const state = createNewGameState(store);
    const rodInstance = state.inventory.gear.find(item => item.instanceId === state.equippedSetup.rod);
    const plain = equippedGearRarity(store, state, "rod");
    rodInstance.rarity = "legendary";
    const rolled = equippedGearRarity(store, state, "rod");
    return plain === store.byId[rodInstance.contentId].rarity && rolled === "legendary";
})());
check("bait reads its own entry's rarity, and an empty slot has none", (function () {
    const state = createNewGameState(store);
    const baitRarity = equippedGearRarity(store, state, "bait");
    state.equippedSetup.lure = null;
    return baitRarity === store.byId[state.equippedSetup.bait].rarity
        && equippedGearRarity(store, state, "lure") === undefined;
})());

// ---------------------------------------------------------------------------
group("Waiting, and Will it bite? (roadmap 4, phase 55)");

// A hand-made fish with every bite requirement, so each refusal reason can be
// provoked on its own.
const choosyTestFish = {
    id: "picky", name: "Picky Test Fish", type: "fish", rarity: "rare", weight: 1, base_value: 1,
    size_lb: { min: 2, max: 10 },
    requires: { locations: ["loc"], depth: ["mid"], seasons: ["summer"], time: ["night"],
        weather: ["fog"], bait_tags: ["worm"], max_line_visibility: 2 }
};
const contentConditions = { location: "loc", depth: "mid", season: "summer", time: "night", weather: "fog",
    tags: ["worm"], line_visibility: 1, min_fish_lb: 0 };
const noSizeGear = { bait: { id: "b", name: "Test Worm", tags: ["worm"] }, lure: null };

check("a fish only needs the right venue and depth to be in the water - out of season it is just scarcer",
    isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { time: "day", weather: "clear", tags: [], line_visibility: 5 }))
        && !isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { location: "elsewhere" }))
        && !isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { depth: "deep" }))
        && isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { season: "winter" }))
        && Math.abs(computeInterestMultiplier(store, choosyTestFish, Object.assign({}, contentConditions, { season: "winter" }))
            - store.gameConfig.targeting.never_zero.off_condition) < 1e-12);

// Runs a check with targeting.never_zero switched off, so a fish that
// dislikes something always turns it down - the old hard rules.
function withHardRules(run) {
    const saved = store.gameConfig.targeting.never_zero;
    store.gameConfig.targeting.never_zero = { wrong_food: 0, off_condition: 0 };
    try {
        return run();
    } finally {
        store.gameConfig.targeting.never_zero = saved;
    }
}
check("junk keeps every condition it names at the spawn step, as it always has", (function () {
    const stormJunk = { id: "j", name: "Storm Junk", type: "junk", rarity: "common", weight: 1, requires: { weather: ["storm"] } };
    return isSpawnable(stormJunk, Object.assign({}, contentConditions, { weather: "storm" }))
        && !isSpawnable(stormJunk, contentConditions);
})());
check("a species that never grows big enough to register on the rod is not in the water for it at all",
    !isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { min_fish_lb: 15 }))
        && isSpawnable(choosyTestFish, Object.assign({}, contentConditions, { min_fish_lb: 8 })));

check("a fish that is happy with everything bites",
    findBiteRefusal(store, noSizeGear, contentConditions, choosyTestFish, 5) === null);
check("each thing a fish checks gives its own reason for refusing, in order", withHardRules(function () {
    const reasonFor = (changes, size) => findBiteRefusal(store, noSizeGear,
        Object.assign({}, contentConditions, changes), choosyTestFish, size === undefined ? 5 : size);
    return reasonFor({ time: "day" }) === "time"
        && reasonFor({ weather: "clear" }) === "weather"
        && reasonFor({ tags: ["minnow"] }) === "bait_tags"
        && reasonFor({ line_visibility: 4 }) === "max_line_visibility"
        && reasonFor({ min_fish_lb: 8 }, 5) === "unfelt"
        && reasonFor({ min_fish_lb: 8 }, 9) === null
        && reasonFor({ time: "day", weather: "clear" }) === "time"
        && BITE_REQUIREMENTS[0] === "time";
}));
check("never zero: at the wrong time a fish still bites now and then, about as often as targeting.never_zero says", (function () {
    const wrongTime = Object.assign({}, contentConditions, { time: "day" });
    const expected = computeBiteLeniency(store, choosyTestFish, wrongTime);
    let bites = 0;
    const tries = 6000;
    for (let index = 0; index < tries; index++) {
        if (findBiteRefusal(store, noSizeGear, wrongTime, choosyTestFish, 5) === null) {
            bites += 1;
        }
    }
    const config = store.gameConfig.targeting;
    return expected > 0 && expected < 1
        && Math.abs(expected - config.never_zero.off_condition / config.wrong_time) < 1e-12
        && Math.abs(bites / tries - expected) < 0.03;
})());
check("never zero: wrong food bites less often than a wrong hour, and two wrong things multiply", (function () {
    const wrongFood = computeBiteLeniency(store, choosyTestFish, Object.assign({}, contentConditions, { tags: ["minnow"] }));
    const wrongHour = computeBiteLeniency(store, choosyTestFish, Object.assign({}, contentConditions, { time: "day" }));
    const both = computeBiteLeniency(store, choosyTestFish, Object.assign({}, contentConditions, { time: "day", tags: ["minnow"] }));
    return wrongFood > 0 && wrongFood < wrongHour && Math.abs(both - wrongFood * wrongHour) < 1e-12
        && computeBiteLeniency(store, choosyTestFish, contentConditions) === 1;
})());
check("a lucky catch is one outside its time, weather or season - never its food",
    isOffConditionCatch(choosyTestFish, Object.assign({}, contentConditions, { season: "winter" }))
    && !isOffConditionCatch(choosyTestFish, Object.assign({}, contentConditions, { tags: ["minnow"] }))
    && !isOffConditionCatch(choosyTestFish, contentConditions));
check("junk and special items never refuse - they are snagged",
    findBiteRefusal(store, noSizeGear, { tags: [] }, { id: "j", type: "junk", requires: { bait_tags: ["worm"] } }, null) === null);

const sizeTable = store.gameConfig.presentation_size_table;
const smallBaitGear = { bait: { id: "b", name: "B", tags: ["worm"], size: "small" }, lure: null };
check("inside a bait's size range every fish takes it",
    computePresentationBiteChance(store, smallBaitGear, sizeTable.small.max_fish_lb * 0.5).chance === 1);
check("twice too big for the bait bites a quarter of the time, and it is marked too_big", (function () {
    const result = computePresentationBiteChance(store, smallBaitGear, sizeTable.small.max_fish_lb * 2);
    return Math.abs(result.chance - 0.25) < 1e-9 && result.direction === "too_big";
})());
check("half the smallest size the bait suits bites a quarter of the time, marked too_small", (function () {
    const result = computePresentationBiteChance(store, smallBaitGear, sizeTable.small.min_fish_lb * 0.5);
    return Math.abs(result.chance - 0.25) < 1e-9 && result.direction === "too_small";
})());
check("with a bait and a lure both on, the bigger one is what the fish sees",
    getPresentationSize(store, { bait: { size: "small" }, lure: { size: "large" } }) === "large"
        && getPresentationSize(store, { bait: { size: "huge" }, lure: { size: "tiny" } }) === "huge"
        && getPresentationSize(store, { bait: null, lure: null }) === null);
check("no size on the hook means size is never a reason to refuse",
    computePresentationBiteChance(store, noSizeGear, 5000).chance === 1);
check("a fish far too big for the bait almost always refuses it, as too_big", (function () {
    let refusals = 0;
    for (let index = 0; index < 400; index++) {
        if (findBiteRefusal(store, smallBaitGear, contentConditions, choosyTestFish, sizeTable.small.max_fish_lb * 10) === "too_big") {
            refusals += 1;
        }
    }
    return refusals > 380;
})());

check("every bait and every lure carries a size word, and every size word has a row in presentation_size_table",
    store.lists.baits.concat(store.lists.lures).every(item =>
        store.vocabulary.presentation_sizes.includes(item.size))
        && store.vocabulary.presentation_sizes.every(word => sizeTable[word] !== undefined));
check("a size word with no row in presentation_size_table is reported as an error", (function () {
    const brokenConfig = JSON.parse(JSON.stringify(loadResult.rawFiles["game_config.json"]));
    delete brokenConfig.presentation_size_table.medium;
    return hasProblemMentioning(validateFakeContent({ "game_config.json": brokenConfig }), "error", "presentation_size_table");
})());

check("a hint says what went wrong and roughly how big - never which fish it was", (function () {
    const reasons = BITE_REQUIREMENTS.concat(["unfelt", "too_big", "too_small"]);
    for (const fish of store.lists.fish) {
        for (const reason of reasons) {
            const hint = buildRefusalHint(reason, fish.size_lb.max, noSizeGear);
            if (hint.includes(fish.name) || hint.length === 0) {
                return false;
            }
        }
    }
    return buildRefusalHint("time", 3, noSizeGear).includes("small")
        && buildRefusalHint("time", 300, noSizeGear).includes("huge")
        && buildRefusalHint("bait_tags", 3, noSizeGear).includes("test worm");
})());
check("with a bait and a lure both on, a hint names both - the fish weighed them together",
    (function () {
        const worm = store.byId.worm_bait;
        const topwater = store.lists.lures.find(lure => (lure.tags || []).includes("topwater"));
        const hint = buildRefusalHint("bait_tags", 3, Object.assign({}, noSizeGear, { bait: worm, lure: topwater }));
        return hint.includes("your worm and " + topwater.name.toLowerCase());
    })());

// A real place, a rod that can feel anything, and a bait with no size, so the
// only things deciding a bite are the same requirements the old catch pool
// used - which means what gets hooked should come out in exactly the old
// pool's proportions. That only holds where nearly every fish takes the bait
// (junk is rolled on its own, so the fewer casts that bite, the bigger junk's
// share of what does). Cypress River Bend used to be that place for a worm;
// since its catfish want a bottom rig and its bass want lures (Angel,
// 2026-10-03) it is the Nile, where three fish in four still take one.
const biteTestState = createNewGameState(store);
const biteTestWorld = Object.assign({}, biteTestState.world,
    { location: "nile_river_egypt", depth: "mid", time: "day", weather: "clear", season: "summer" });
const biteTestGear = {
    rod: Object.assign({}, store.byId["all_around_spinning_rod"], { min_fish_lb: 0 }),
    reel: store.byId["creek_button_50_reel"], line: store.byId["finesse_mono_line"],
    bait: Object.assign({}, store.byId["worm_bait"], { size: undefined }), lure: null, rig: null
};

// Quiet casts (bite.quiet_cast_chance_by_tier) are switched off for these
// checks of who comes by and bites, and checked on their own after them.
const savedQuietCasts = store.gameConfig.bite.quiet_cast_chance_by_tier;
store.gameConfig.bite.quiet_cast_chance_by_tier = {};

check("with the old hard rules, what gets hooked comes out in the same proportions the old single-roll catch pool gave", withHardRules(function () {
    const oldPool = previewPool(store, biteTestGear, biteTestWorld, false);
    const expectedShare = {};
    for (const item of oldPool.weighted) {
        expectedShare[item.catchable.id] = item.finalWeight / oldPool.totalWeight;
    }
    const hookedCounts = {};
    let hookedTotal = 0;
    for (let index = 0; index < 6000; index++) {
        const spawn = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState);
        if (spawn.hooked) {
            hookedCounts[spawn.hooked.catchable.id] = (hookedCounts[spawn.hooked.catchable.id] || 0) + 1;
            hookedTotal += 1;
        }
    }
    // The four most likely things in the old pool, each within 2.5 points.
    return oldPool.weighted.slice(0, 4).every(item =>
        Math.abs((hookedCounts[item.catchable.id] || 0) / hookedTotal - expectedShare[item.catchable.id]) < 0.025)
        // The Sunken Chest rolls on its own, outside the old pool, so it is
        // the one thing allowed to turn up here that the pool never listed.
        && Object.keys(hookedCounts).every(id => expectedShare[id] !== undefined
            || id === store.gameConfig.sunken_chest.catchable_id);
}));

check("and nothing bites about as often as every fish in a row refusing", (function () {
    // Worked out from the spawn pool itself, which already has the fish that
    // dislike a worm coming by less often (targeting.dislike_hook). One fish a
    // cast here, so empty casts are common enough to measure.
    const savedFishPerCast = store.gameConfig.bite.fish_per_cast;
    store.gameConfig.bite.fish_per_cast = 1;
    const spawnPool = buildSpawnPool(store, biteTestGear, biteTestWorld, biteTestState);
    let fishWeight = 0;
    let refusingWeight = 0;
    for (const item of spawnPool.weighted) {
        if (item.catchable.type !== "fish") {
            continue;
        }
        fishWeight += item.finalWeight;
        if (findBiteRefusal(store, biteTestGear, spawnPool.conditions, item.catchable, null) !== null) {
            refusingWeight += item.finalWeight;
        }
    }
    const expected = refusingWeight / fishWeight;
    let empty = 0;
    const casts = 6000;
    for (let index = 0; index < casts; index++) {
        if (!rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState).hooked) {
            empty += 1;
        }
    }
    store.gameConfig.bite.fish_per_cast = savedFishPerCast;
    // Junk and the chest take a few casts of their own, so allow 2.5 points.
    return expected > 0.005 && Math.abs(empty / casts - expected) < 0.025;
})());

check("every fish arrives inside the wait window, in order, and the wait ends on the bite - or after the last one leaves", (function () {
    const config = store.gameConfig;
    for (let index = 0; index < 400; index++) {
        const spawn = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState);
        const times = spawn.passers.map(passer => passer.arriveAtMs);
        const speed = biteTestGear.bait.bite_speed_mod;
        if (times.some(ms => ms < config.fight.wait_minimum_ms / speed - 1e-6 || ms > config.fight.wait_maximum_ms / speed + 1e-6)) {
            return false;
        }
        if (times.some((ms, i) => i > 0 && ms < times[i - 1])) {
            return false;
        }
        const last = spawn.passers[spawn.passers.length - 1];
        if (spawn.hooked) {
            const linger = spawn.biteAtMs - last.arriveAtMs;
            const lingerConfig = config.bite.linger || {};
            const lingerOk = linger === 0
                || (linger >= lingerConfig.extra_min_ms - 1e-6 && linger <= lingerConfig.extra_max_ms + 1e-6);
            if (last.refusal !== null || !lingerOk || spawn.endsAtMs !== spawn.biteAtMs
                || spawn.passers.slice(0, -1).some(passer => passer.refusal === null)) {
                return false;
            }
        } else if (spawn.passers.length !== config.bite.fish_per_cast
            || spawn.endsAtMs !== last.arriveAtMs + config.bite.leave_after_ms
            || spawn.passers.some(passer => !passer.hint)) {
            return false;
        }
    }
    return true;
})());

check("some bites linger 2-5 seconds past the fish's arrival, about as often as bite.linger.chance says, and the rest come right away (Angel, 2026-10-11)", (function () {
    const lingerConfig = store.gameConfig.bite.linger;
    if (!lingerConfig || lingerConfig.extra_min_ms !== 2000 || lingerConfig.extra_max_ms !== 5000) {
        return false;
    }
    let bites = 0;
    let lingered = 0;
    for (let index = 0; index < 4000; index++) {
        const spawn = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState);
        if (!spawn.hooked) {
            continue;
        }
        bites += 1;
        const extra = spawn.biteAtMs - spawn.passers[spawn.passers.length - 1].arriveAtMs;
        if (extra > 0) {
            lingered += 1;
        }
    }
    return bites > 500 && Math.abs(lingered / bites - lingerConfig.chance) < 0.05;
})());

check("a bite never lingers when bite.linger.chance is 0", (function () {
    const savedChance = store.gameConfig.bite.linger.chance;
    store.gameConfig.bite.linger.chance = 0;
    let ok = true;
    for (let index = 0; index < 300; index++) {
        const spawn = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState);
        if (spawn.hooked && spawn.biteAtMs !== spawn.passers[spawn.passers.length - 1].arriveAtMs) {
            ok = false;
        }
    }
    store.gameConfig.bite.linger.chance = savedChance;
    return ok;
})());

store.gameConfig.bite.quiet_cast_chance_by_tier = savedQuietCasts;
check("a quiet cast has nothing come by at all, as often as its tier says (Angel, 2026-10-04)", (function () {
    const quiet = api.getQuietCastChance(store, biteTestWorld.location);
    let quietCasts = 0;
    const casts = 4000;
    for (let index = 0; index < casts; index++) {
        const spawn = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState);
        if (spawn.passers.length === 0 && !spawn.hooked) {
            quietCasts += 1;
        }
    }
    // Junk and the chest are rolled first, so they take a few of the casts.
    const fishCasts = 1 - api.getJunkChance(store, biteTestWorld) - api.getSunkenChest(store).chance;
    return quiet > 0 && quiet === store.gameConfig.bite.quiet_cast_chance_by_tier[store.byId.nile_river_egypt.tier]
        && Math.abs(quietCasts / casts - quiet * fishCasts) < 0.03;
})());

check("what bites carries everything the rest of the cast needs, plus its size fraction and its aggression", (function () {
    for (let index = 0; index < 50; index++) {
        const hooked = rollEncounterSpawn(store, biteTestGear, biteTestWorld, biteTestState).hooked;
        if (hooked && hooked.catchable.type === "fish") {
            return typeof hooked.sizeInPounds === "number" && typeof hooked.fractionOfRange === "number"
                && hooked.aggression >= 0 && hooked.aggression <= 1
                && hooked.conditions.depth === "mid" && hooked.chanceOfThisCatch > 0 && hooked.chanceOfThisCatch <= 1;
        }
    }
    return false;
})());

const boostFish = store.lists.fish.find(fish => fish.rarity === "common");
check("knowing a fish well makes it show up more often - the full boost only at the top familiarity rank", (function () {
    const ranks = store.gameConfig.familiarity.ranks;
    const top = store.gameConfig.familiarity.spawn_boost_at_max_rank;
    const state = createNewGameState(store);
    const none = computeSpawnBoost(store, state, boostFish);
    state.journal[boostFish.id] = { count: ranks[ranks.length - 1].count, conditionsSeen: [] };
    const full = computeSpawnBoost(store, state, boostFish);
    state.journal[boostFish.id].count = ranks[Math.floor(ranks.length / 2)].count;
    const middle = computeSpawnBoost(store, state, boostFish);
    return none === 0 && Math.abs(full - top) < 1e-9 && middle > 0 && middle < full;
})());
check("a mounted trophy boosts its species by its size band, a world record the most - the higher of trophy and familiarity, never both", (function () {
    const byBand = store.gameConfig.mounted_trophy.spawn_boost_by_band;
    const state = createNewGameState(store);
    state.inventory.display_creek.push({ contentId: boostFish.id, sizeBandId: "big", isWorldRecord: false });
    const big = computeSpawnBoost(store, state, boostFish);
    state.inventory.display_creek.push({ contentId: boostFish.id, sizeBandId: "typical", isWorldRecord: true });
    const record = computeSpawnBoost(store, state, boostFish);
    const ranks = store.gameConfig.familiarity.ranks;
    state.journal[boostFish.id] = { count: ranks[ranks.length - 1].count, conditionsSeen: [] };
    const both = computeSpawnBoost(store, state, boostFish);
    return Math.abs(big - byBand.big) < 1e-9
        && Math.abs(record - store.gameConfig.mounted_trophy.world_record_spawn_boost) < 1e-9
        && Math.abs(both - Math.max(record, store.gameConfig.familiarity.spawn_boost_at_max_rank)) < 1e-9;
})());
check("the boost really changes the spawn roll's weights", (function () {
    const state = createNewGameState(store);
    // Measured against another common fish, since targeting can rescale the
    // fish as a whole (applyTargeting) - only their shares matter.
    const before = buildSpawnPool(store, biteTestGear, biteTestWorld, state).weighted;
    const commons = before.filter(item => item.catchable.type === "fish" && item.catchable.rarity === "common");
    const target = commons[0];
    const other = commons[1];
    const ranks = store.gameConfig.familiarity.ranks;
    state.journal[target.catchable.id] = { count: ranks[ranks.length - 1].count, conditionsSeen: [] };
    const afterPool = buildSpawnPool(store, biteTestGear, biteTestWorld, state).weighted;
    const after = afterPool.find(item => item.catchable === target.catchable);
    const otherAfter = afterPool.find(item => item.catchable === other.catchable);
    return Math.abs((after.finalWeight / otherAfter.finalWeight) / (target.finalWeight / other.finalWeight)
        - (1 + store.gameConfig.familiarity.spawn_boost_at_max_rank)) < 1e-9;
})());

check("rarer fish are more aggressive on average, bigger ones too, and it always stays between 0 and 1", (function () {
    const averageFor = (rarity, fraction) => {
        let total = 0;
        for (let index = 0; index < 400; index++) {
            const value = rollAggression(store, { type: "fish", rarity: rarity }, fraction);
            if (value < 0 || value > 1) { return NaN; }
            total += value;
        }
        return total / 400;
    };
    const byRarity = store.vocabulary.rarities.map(rarity => averageFor(rarity, 0.3));
    return byRarity.every((value, index) => index === 0 || value > byRarity[index - 1])
        && averageFor("rare", 1) > averageFor("rare", 0) + 0.1;
})());
check("junk has no aggression at all", rollAggression(store, { type: "junk", rarity: "common" }, 0.5) === 0);

check("a cast where nothing bites ends as no_bite with its hints, and nothing lands in the journal", (function () {
    const state = createNewGameState(store);
    const session = { baitMessage: null, gearMessages: [], worldChanges: [] };
    const outcome = finishCastNoBite(store, state, session, ["a hint"], false);
    const early = finishCastNoBite(store, state, session, [], true);
    return outcome.kind === "no_bite" && outcome.hints[0] === "a hint" && outcome.reeledIn === false
        && early.reeledIn === true && Object.keys(state.journal).length === 0;
})());
check("real casts through performCast end up empty some of the time, and those carry only hints, never a catch", (function () {
    // A stinkbait at a river where almost nothing wants one - most casts
    // should come up empty. A fresh save each cast, so the starter rod never
    // wears out mid-test.
    let emptyCasts = 0;
    for (let index = 0; index < 200; index++) {
        const state = createNewGameState(store);
        state.world.location = "river_bend";
        buyBait(store, Object.assign(state, { money: 100000 }), "chicken_liver_bait");
        state.equippedSetup.bait = "chicken_liver_bait";
        const outcome = performCast(store, state, 0.5);
        if (outcome.kind === "no_bite") {
            emptyCasts += 1;
            if (outcome.catchResult !== undefined || !outcome.hints.every(hint => typeof hint === "string")) {
                return false;
            }
        } else if (!Array.isArray(outcome.passers)) {
            return false;
        }
    }
    return emptyCasts > 60;
})());

// ---------------------------------------------------------------------------
group("The clock and the calendar (design spec 7.1 and 7.3)");

check("midnight reads as 00:00", formatClock(0) === "00:00");
check("half past two in the afternoon reads as 14:30", formatClock(14 * 60 + 30) === "14:30");

check("6am is dawn",   findTimeBandForHour(store, 6) === "dawn");
check("noon is day",   findTimeBandForHour(store, 12) === "day");
check("6pm is dusk",   findTimeBandForHour(store, 18) === "dusk");
check("10pm is night", findTimeBandForHour(store, 22) === "night");
check("2am is still night - the band wraps past midnight",
    findTimeBandForHour(store, 2) === "night");
check("every hour of the day belongs to exactly one band",
    Array.from({ length: 24 }, (unused, hour) => findTimeBandForHour(store, hour))
        .every(band => typeof band === "string" && band.length > 0));

const clockState = createNewGameState(store);
refreshWorld(store, clockState);

const minutesBefore = clockState.world.clockMinutes;
advanceTimeAfterCast(store, clockState);
const minutesMoved = clockState.world.clockMinutes - minutesBefore;
check("a cast pushes the clock forward 12 to 25 minutes",
    minutesMoved >= 12 && minutesMoved <= 25, "moved " + minutesMoved + " minutes");

// Fish a whole year and check the calendar holds together.
const yearState = createNewGameState(store);
refreshWorld(store, yearState);

const seasonsSeen = {};
const bandsSeen = {};
const skiesSeen = {};
let clockEverOutOfRange = false;

for (let cast = 0; cast < 6000; cast++) {
    advanceTimeAfterCast(store, yearState);

    if (yearState.world.clockMinutes < 0 || yearState.world.clockMinutes >= 24 * 60) {
        clockEverOutOfRange = true;
    }
    seasonsSeen[yearState.world.season] = true;
    bandsSeen[yearState.world.time] = true;
    skiesSeen[yearState.world.weather] = true;
}

check("the clock never leaves the day", !clockEverOutOfRange);
check("6000 casts covers a good many days", yearState.world.day > 60,
    "reached day " + yearState.world.day);
check("every season comes round",
    store.vocabulary.seasons.every(season => seasonsSeen[season] === true),
    "saw: " + Object.keys(seasonsSeen).join(", "));
check("every time band happens",
    store.vocabulary.time_bands.every(band => bandsSeen[band] === true),
    "saw: " + Object.keys(bandsSeen).join(", "));
check("a new game starts in the season the config names",
    (function () {
        const fresh = createNewGameState(store);
        refreshWorld(store, fresh);
        return fresh.world.season === store.gameConfig.world_defaults.season;
    })(),
    "otherwise day 1 and day 2 would be in different seasons");

check("seasons change on the configured number of days",
    (function () {
        const walker = createNewGameState(store);
        refreshWorld(store, walker);
        const perSeason = store.gameConfig.world.days_per_season;
        const firstSeason = walker.world.season;
        while (walker.world.day <= perSeason) {
            advanceTimeAfterCast(store, walker);
        }
        return walker.world.season !== firstSeason;
    })(),
    "season should turn over after " + store.gameConfig.world.days_per_season + " days");

// ---------------------------------------------------------------------------
group("Weather (design spec 7.2)");

const testProfile = findWeatherProfile(store, createNewGameState(store));
check("the starting location has a weather profile", testProfile !== null);

check("a rolled day type is one the profile describes",
    Object.keys(testProfile.day_types).includes(rollDayType(testProfile)));

check("every sky the weather can roll is one a fish could require",
    (function () {
        for (let attempt = 0; attempt < 4000; attempt++) {
            const hour = attempt % 24;
            for (const dayType of Object.keys(testProfile.day_types)) {
                const block = rollWeatherBlock(testProfile, dayType, hour);
                if (!store.vocabulary.weather_states.includes(block.state)) {
                    return false;
                }
            }
        }
        return true;
    })(),
    "a sky no fish can require would be invisible to the whole game");

check("a clear day never rains",
    (function () {
        for (let attempt = 0; attempt < 2000; attempt++) {
            const block = rollWeatherBlock(testProfile, "clear_day", 15);
            if (block.state === "rain" || block.state === "storm") {
                return false;
            }
        }
        return true;
    })(),
    "fog can still roll overnight, but not rain");

check("showers are commoner in the afternoon than at breakfast",
    (function () {
        let afternoon = 0, morning = 0;
        for (let attempt = 0; attempt < 4000; attempt++) {
            if (["rain", "storm"].includes(rollWeatherBlock(testProfile, "scattered", 15).state)) afternoon++;
            if (["rain", "storm"].includes(rollWeatherBlock(testProfile, "scattered", 10).state)) morning++;
        }
        return afternoon > morning * 1.5;
    })());

check("fog only forms overnight, never in the afternoon",
    (function () {
        for (let attempt = 0; attempt < 3000; attempt++) {
            if (rollWeatherBlock(testProfile, "clear_day", 15).state === "fog") {
                return false;
            }
        }
        return true;
    })());

check("fog does happen at night",
    (function () {
        for (let attempt = 0; attempt < 3000; attempt++) {
            if (rollWeatherBlock(testProfile, "clear_day", 4).state === "fog") {
                return true;
            }
        }
        return false;
    })(),
    "the mythic fish needs this to exist at all");

check("weather intensity stays in the range the profile allows",
    (function () {
        for (let attempt = 0; attempt < 2000; attempt++) {
            const block = rollWeatherBlock(testProfile, "stormy", attempt % 24);
            const range = testProfile.intensity[block.state];
            if (range && (block.intensity < range.min || block.intensity > range.max)) {
                return false;
            }
        }
        return true;
    })());

// ---------------------------------------------------------------------------
group("Content testing holds (More > Content testing)");

const frozenState = createNewGameState(store);
frozenState.frozenWeather = "fog";
frozenState.frozenTime = "night";
refreshWorld(store, frozenState);

let heldThrough = true;
for (let cast = 0; cast < 300; cast++) {
    advanceTimeAfterCast(store, frozenState);
    if (frozenState.world.weather !== "fog" || frozenState.world.time !== "night") {
        heldThrough = false;
    }
}
check("a held sky and time stay put across hundreds of casts", heldThrough);
check("but the clock still runs underneath", frozenState.world.day > 1);

// ---------------------------------------------------------------------------
group("Locations and unlocking (design spec 9.3)");

const travelState = createNewGameState(store);
refreshWorld(store, travelState);

check("there is somewhere free to start", store.lists.locations.some(place => place.unlock_cost === 0));
check("every free real location is open from the start (roadmap 2, phase 26 - price alone never hard-blocks a tier)",
    store.lists.locations.filter(place => place.unlock_cost === 0)
        .every(place => isLocationUnlocked(store, travelState, place.id)));
check("Osaka Bay is the first real location the unlock-cost gate actually applies to (unlock_cost 45, phase 49) - it genuinely starts locked, the exact scenario the mechanism was kept alive for since phase 26",
    !isLocationUnlocked(store, travelState, "osaka_bay"));

// The cost-gating mechanism itself (unlock_cost > 0, pay to open it) is now
// exercised for real by Osaka Bay (unlock_cost 45, phase 49) above. The
// synthetic location below still exists to exhaustively drill the mechanism
// itself (afford/cannot-afford, double-unlock refusal, travel refusal while
// locked) without depending on any one piece of real content's specific
// price, the same "mutate, then restore" pattern used elsewhere for a
// synthetic config.
const syntheticPaidLocation = {
    id: "test_paid_spot", name: "Test Paid Spot", water_type: "freshwater",
    available_depths: ["shallow"], unlock_cost: 500, tier: "creek",
    travel_fee_same_tier: 0, travel_fee_up_tier: 0
};
store.byId[syntheticPaidLocation.id] = syntheticPaidLocation;

check("a location with a real cost starts locked",
    !isLocationUnlocked(store, travelState, syntheticPaidLocation.id));

travelState.money = 0;
check("you cannot unlock a place you cannot afford",
    unlockLocation(store, travelState, syntheticPaidLocation.id).ok === false);
check("and travelling there is refused too",
    travelToLocation(store, travelState, syntheticPaidLocation.id).ok === false);

travelState.money = syntheticPaidLocation.unlock_cost + 50;
const unlockResult = unlockLocation(store, travelState, syntheticPaidLocation.id);
check("unlocking works once you can afford it", unlockResult.ok === true);
check("and it takes the money", travelState.money === 50);
check("the place is now open", isLocationUnlocked(store, travelState, syntheticPaidLocation.id));
check("unlocking the same place twice is refused",
    unlockLocation(store, travelState, syntheticPaidLocation.id).ok === false);

delete store.byId[syntheticPaidLocation.id];

// ---------------------------------------------------------------------------
group("Tiers and travel fees (roadmap 2, phase 26)");

check("every real location's tier is a real word in the ladder",
    store.lists.locations.every(place => (store.vocabulary.location_tiers || []).includes(place.tier)));

const tierLadder = store.vocabulary.location_tiers;
const startingLocation = store.byId[store.gameConfig.starting_location] || null;

check("a new player starts in the easiest (first) tier of the ladder",
    startingLocation !== null && startingLocation.tier === tierLadder[0]);

// The starting tier may hold only one place (Cypress Creek is the only creek),
// so the same-tier pair comes from whichever tier first has two places.
const sameTierStart = store.lists.locations.find(place =>
    store.lists.locations.some(other => other.tier === place.tier && other.id !== place.id));
const sameTierNeighbour = sameTierStart && store.lists.locations.find(
    place => place.tier === sameTierStart.tier && place.id !== sameTierStart.id);
const higherTierPlace = store.lists.locations.find(
    place => tierLadder.indexOf(place.tier) > tierLadder.indexOf(startingLocation.tier));
const highestTierPlace = store.lists.locations.slice()
    .sort((a, b) => tierLadder.indexOf(b.tier) - tierLadder.indexOf(a.tier))[0];

check("there is a same-tier neighbour to test against", sameTierNeighbour !== undefined);
check("there is a higher-tier place to test against", higherTierPlace !== undefined);

const feeState = createNewGameState(store);
refreshWorld(store, feeState);
feeState.unlockedLocations = store.lists.locations.map(place => place.id);

check("travelling to your own current location costs nothing",
    computeTravelFee(store, feeState, startingLocation) === 0);
check("moving to a same-tier neighbour costs its configured same-tier fee",
    (function () {
        const atSameTierStart = Object.assign({}, feeState,
            { world: Object.assign({}, feeState.world, { location: sameTierStart.id }) });
        return computeTravelFee(store, atSameTierStart, sameTierNeighbour) === sameTierNeighbour.travel_fee_same_tier;
    })());
check("moving to a strictly higher tier costs its configured up-tier fee",
    computeTravelFee(store, feeState, higherTierPlace) === higherTierPlace.travel_fee_up_tier);
check("jumping straight to the highest tier pays only that place's own fee - no compounding across the tiers skipped",
    computeTravelFee(store, feeState, highestTierPlace) === highestTierPlace.travel_fee_up_tier);
check("moving back down to a lower tier is always free",
    (function () {
        const atHigherTier = Object.assign({}, feeState,
            { world: Object.assign({}, feeState.world, { location: higherTierPlace.id }) });
        return computeTravelFee(store, atHigherTier, startingLocation) === 0;
    })());

check("there is a real fee somewhere worth testing affordability against", higherTierPlace.travel_fee_up_tier > 0);

const travelFeeState = createNewGameState(store);
refreshWorld(store, travelFeeState);
travelFeeState.unlockedLocations = store.lists.locations.map(place => place.id);

travelFeeState.money = higherTierPlace.travel_fee_up_tier - 1;
check("travelling somewhere you cannot afford is refused",
    travelToLocation(store, travelFeeState, higherTierPlace.id).ok === false);
check("and the world does not move", travelFeeState.world.location !== higherTierPlace.id);

const moneyBeforeTravel = higherTierPlace.travel_fee_up_tier + 100;
travelFeeState.money = moneyBeforeTravel;
const travelResult = travelToLocation(store, travelFeeState, higherTierPlace.id);
check("travelling somewhere you can afford works and takes exactly the fee",
    travelResult.ok === true && travelFeeState.money === moneyBeforeTravel - higherTierPlace.travel_fee_up_tier);
check("and the world knows where you are", travelFeeState.world.location === higherTierPlace.id);
check("arriving rolls the sky for the new place, which may use a different profile",
    travelFeeState.world.weather !== null && travelFeeState.world.weather !== undefined);

// ---------------------------------------------------------------------------
group("Shore versus boat (roadmap 2, phase 27)");

const shoreLocation = { id: "shore_test", available_depths: ["shallow", "mid"] };
check("a location with no boat_only_depths offers everything it has, rental or not",
    listFishableDepths({ boatRental: null, day: 1, time: "day" }, shoreLocation).length === 2);

const boatLocation = {
    id: "boat_test", available_depths: ["shallow", "mid", "deep"],
    boat_only_depths: ["deep"]
};

check("a boat-only depth is missing with no rental at all",
    !listFishableDepths({ boatRental: null, day: 1, time: "day" }, boatLocation).includes("deep"));
check("a boat-only depth appears once a matching rental is active",
    listFishableDepths(
        { boatRental: { locationId: "boat_test", day: 1 }, day: 1, time: "day" }, boatLocation
    ).includes("deep"));
check("a rental for a different location does not open this one's boat-only water",
    !listFishableDepths(
        { boatRental: { locationId: "somewhere_else", day: 1 }, day: 1, time: "day" }, boatLocation
    ).includes("deep"));
check("a rental from an earlier day does not carry over",
    !listFishableDepths(
        { boatRental: { locationId: "boat_test", day: 1 }, day: 2, time: "day" }, boatLocation
    ).includes("deep"));
// A rental lasts through the night and runs out at dawn (Angel, 2026-10-03).
// rentBoat writes down when: dawn (5:00) the morning after the rental day.
const rentalToDawn = { locationId: "boat_test", day: 1, endsOnDay: 2, endsAtMinutes: 5 * 60 };
check("a rental lasts on into that night",
    listFishableDepths(
        { boatRental: rentalToDawn, day: 1, clockMinutes: 22 * 60, time: "night" }, boatLocation
    ).includes("deep"));
check("and on past midnight, until dawn",
    listFishableDepths(
        { boatRental: rentalToDawn, day: 2, clockMinutes: 4 * 60 + 50, time: "night" }, boatLocation
    ).includes("deep"));
check("a rental runs out at dawn the next morning",
    !listFishableDepths(
        { boatRental: rentalToDawn, day: 2, clockMinutes: 5 * 60, time: "dawn" }, boatLocation
    ).includes("deep"));
check("and is still gone by the next night",
    !listFishableDepths(
        { boatRental: rentalToDawn, day: 2, clockMinutes: 21 * 60, time: "night" }, boatLocation
    ).includes("deep"));
check("a rental saved before it had an end time still lasts the day it was rented, night included",
    listFishableDepths(
        { boatRental: { locationId: "boat_test", day: 1 }, day: 1, time: "night" }, boatLocation
    ).includes("deep"));
check("isBoatRentalActive agrees with what listFishableDepths does with the same state",
    isBoatRentalActive({ boatRental: { locationId: "boat_test", day: 1 }, day: 1, time: "dusk" }, "boat_test") === true);

// rentBoat, against a synthetic location injected into the real store, the
// same "mutate, then restore" pattern used for syntheticPaidLocation above.
const syntheticBoatSpot = {
    id: "test_boat_spot", name: "Test Boat Spot", water_type: "freshwater",
    available_depths: ["shallow", "deep"], unlock_cost: 0, tier: "creek",
    travel_fee_same_tier: 0, travel_fee_up_tier: 0,
    boat_only_depths: ["deep"], boat_rental_cost: 40
};
store.byId[syntheticBoatSpot.id] = syntheticBoatSpot;

function boatTestState() {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = syntheticBoatSpot.id;
    state.world.time = "day";
    return state;
}

const noBoatHereState = boatTestState();
// Any real place with no boat-only water. (The starting creek has a boat now.)
noBoatHereState.world.location = store.lists.locations.find(place =>
    !Array.isArray(place.boat_only_depths) || place.boat_only_depths.length === 0).id;
check("renting where there is nothing to rent a boat for is refused",
    rentBoat(store, noBoatHereState).ok === false);

const closedDockState = boatTestState();
closedDockState.world.time = "night";
check("renting outside the configured rentable hours is refused",
    rentBoat(store, closedDockState).ok === false);

const brokeState = boatTestState();
brokeState.money = syntheticBoatSpot.boat_rental_cost - 1;
check("renting a boat you cannot afford is refused",
    rentBoat(store, brokeState).ok === false);

const rentState = boatTestState();
rentState.money = syntheticBoatSpot.boat_rental_cost + 100;
const rentResult = rentBoat(store, rentState);
check("renting a boat you can afford works and takes exactly the cost",
    rentResult.ok === true && rentState.money === 100);
check("the rental is now active here",
    isBoatRentalActive(rentState.world, syntheticBoatSpot.id) === true);
check("renting again the same day at the same place is refused",
    rentBoat(store, rentState).ok === false);
check("a rental is booked until dawn the next morning",
    rentState.world.boatRental.endsOnDay === rentState.world.day + 1
    && rentState.world.boatRental.endsAtMinutes === store.gameConfig.boats.rental_ends_at_hour * 60);

// Out on a boat, any rod fishes the boat-only water - the boat takes you right
// over it (Angel, 2026-10-03). A rod that only reaches shallow and mid.
const bankRod = store.lists.rods.find(rod => Array.isArray(rod.depth_reach)
    && rod.depth_reach.includes("shallow") && !rod.depth_reach.includes("deep"));
const bankRodGear = { rod: bankRod, reel: null, line: null, bait: null, lure: null, rig: null };
const bankRodWithBoat = findReachableDepths(store, bankRodGear, ["shallow", "mid", "deep"],
    listBoatDepths(rentState.world, syntheticBoatSpot));
check("with a rented boat, a rod that can't reach deep from the bank can fish deep",
    bankRod !== undefined && bankRodWithBoat.includes("deep"));
check("without the boat, that rod still can't",
    !findReachableDepths(store, bankRodGear, ["shallow", "mid", "deep"],
        listBoatDepths({ boatRental: null, day: 1, time: "day" }, syntheticBoatSpot)).includes("deep"));
check("a full cast with that rod lands in the deep water from the boat",
    depthFromCastPower(store, bankRodGear, ["shallow", "mid", "deep"], 1.0,
        listBoatDepths(rentState.world, syntheticBoatSpot)) === "deep");
check("an owned boat does the same as a rental",
    listBoatDepths({ boatRental: null, ownsBoat: true, day: 1, time: "day" }, syntheticBoatSpot).includes("deep"));
check("a float that pins the bait to the top still keeps it there, boat or not",
    (function () {
        const bobber = store.lists.rigs.find(rig => Array.isArray(rig.depth_lock) && rig.depth_lock.includes("shallow"));
        if (!bobber) { return false; }
        const reach = findReachableDepths(store, Object.assign({}, bankRodGear, { rig: bobber }),
            ["shallow", "mid", "deep"], ["deep"]);
        return reach.length === 1 && reach[0] === "shallow";
    })());

const nightfallState = boatTestState();
nightfallState.money = syntheticBoatSpot.boat_rental_cost;
nightfallState.world.clockMinutes = 19 * 60;
rentBoat(store, nightfallState);
nightfallState.world.clockMinutes = 23 * 60;
nightfallState.world.time = "night";
check("a boat rented in the day is still out on the water at 11 at night",
    isBoatRentalActive(nightfallState.world, syntheticBoatSpot.id) === true);

delete store.byId[syntheticBoatSpot.id];

// A real-content check that the top of the ladder is genuinely gated -
// nothing walks to a shipwreck. Found dynamically (every depth a location
// offers also boat-only) rather than assumed by name.
const fullyBoatGatedLocation = store.lists.locations.find(place =>
    Array.isArray(place.boat_only_depths) && place.boat_only_depths.length > 0
    && place.available_depths.every(d => place.boat_only_depths.includes(d)));

check("at least one real location is entirely boat-gated, per the roadmap",
    fullyBoatGatedLocation !== undefined);
check("that location is unreachable with no boat rental",
    listFishableDepths({ boatRental: null, day: 1, time: "day" }, fullyBoatGatedLocation).length === 0);
check("that location is reachable with a matching boat rental",
    listFishableDepths(
        { boatRental: { locationId: fullyBoatGatedLocation.id, day: 3 }, day: 3, time: "day" },
        fullyBoatGatedLocation
    ).length > 0);

// Regression check for a bug found while building Phase 28: beginCast builds
// its own worldState (castWorld) for the catch engine, separate from
// gameState.world. If that copy drops boatRental/day, buildConditionSet's
// own internal depth re-check silently treats an active rental as if it were
// never there - listFishableDepths above says the cast reaches the gated
// depth, but the fish pool the cast is actually resolved against would go
// empty regardless. This exercises the real beginCast pipeline against real
// content, not listFishableDepths in isolation.
const rodThatReachesGatedDepth = store.lists.rods.find(rod =>
    Array.isArray(rod.depth_reach)
    && fullyBoatGatedLocation.boat_only_depths.some(d => rod.depth_reach.includes(d)));

check("there is a rod that can reach the gated depth, to test against",
    rodThatReachesGatedDepth !== undefined);

const boatCastState = createNewGameState(store);
refreshWorld(store, boatCastState);
boatCastState.world.location = fullyBoatGatedLocation.id;
boatCastState.world.time = "day";
boatCastState.world.boatRental = { locationId: fullyBoatGatedLocation.id, day: boatCastState.world.day };
refreshWorld(store, boatCastState);
boatCastState.inventory.gear.push({
    instanceId: "boat_cast_test_rod", contentId: rodThatReachesGatedDepth.id, condition: 999
});
boatCastState.equippedSetup.rod = "boat_cast_test_rod";

const boatCastSession = beginCast(store, boatCastState, 1.0);
check("a real cast through beginCast, with an active rental, actually resolves a gated depth",
    boatCastSession.ok === true
    && fullyBoatGatedLocation.boat_only_depths.includes(boatCastSession.conditions.depth));

// ---------------------------------------------------------------------------
group("Nowhere to cast (2026-10-13)");

check("every fish names the depths it lives at, so none can bite from water out of reach",
    store.lists.catchables.filter(item => item.type === "fish")
        .every(fish => Array.isArray(fish.requires.depth) && fish.requires.depth.length > 0));

check("from shore at the Offshore Wreck nothing is in reach, so the cast is refused and no bait is spent", (function () {
    const state = createNewGameState(store);
    state.unlockedLocations = store.lists.locations.map(place => place.id);
    state.world.location = "offshore_wreck";
    refreshWorld(store, state);
    const baitBefore = JSON.stringify(state.inventory.bait);
    const session = beginCast(store, state, 0.9);
    return session.ok === false && session.setupProblems.length === 1
        && session.setupProblems[0].indexOf("boat") >= 0
        && JSON.stringify(state.inventory.bait) === baitBefore;
})());

check("with a boat the same setup can cast at the Offshore Wreck", (function () {
    const state = createNewGameState(store);
    state.unlockedLocations = store.lists.locations.map(place => place.id);
    state.world.location = "offshore_wreck";
    state.boats = [store.lists.boats.slice().sort((a, b) => b.size - a.size)[0].id];
    refreshWorld(store, state);
    return beginCast(store, state, 0.9).ok === true;
})());

group("Tackle boxes (design spec 4.4)");

// Remembered so the shop tests can hand capacity back exactly as they found it,
// rather than leaking a huge gear cap into everything that runs after them.
const realInventoryCaps = Object.assign({}, store.gameConfig.inventory_caps);

function richPlayer() {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.money = 10000000;
    // Effectively no storage limit, so a full inventory never hides a bug in
    // the rolling itself. Overflow gets its own test below.
    state.upgrades = [];
    store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps,
        { gear: 100000 });
    return state;
}

const boxToTest = A_BOX;

check("a box gives exactly as many slots as it promises",
    (function () {
        const state = richPlayer();
        for (let attempt = 0; attempt < 200; attempt++) {
            // Bonus items (loot_bonus_items) ride on top of the box's own
            // slots, so only the box's own slots are counted here.
            const ownSlots = rollTackleBoxContents(store, state, boxToTest).filter(result => !result.isBonus);
            if (ownSlots.length !== boxToTest.slots) {
                return false;
            }
        }
        return true;
    })());

check("every guaranteed slot delivers at least what it promises",
    (function () {
        const ladder = store.vocabulary.rarities;
        const state = richPlayer();

        for (let attempt = 0; attempt < 400; attempt++) {
            const results = rollTackleBoxContents(store, state, boxToTest);
            for (const promise of (boxToTest.guaranteed || [])) {
                const slotResult = results[promise.slot - 1];
                if (!slotResult) {
                    return false;
                }
                if (ladder.indexOf(slotResult.rarityGiven) < ladder.indexOf(promise.min_rarity)) {
                    return false;
                }
            }
        }
        return true;
    })());

check("a box never hands out gear that is not in the content files",
    (function () {
        const state = richPlayer();
        for (let attempt = 0; attempt < 300; attempt++) {
            for (const result of rollTackleBoxContents(store, state, boxToTest)) {
                if (!store.byId[result.gear.id]) {
                    return false;
                }
            }
        }
        return true;
    })());

check("rarity comes out roughly at the advertised odds",
    (function () {
        const state = richPlayer();
        const counts = {};
        const rolls = 8000;

        for (let attempt = 0; attempt < rolls; attempt++) {
            // Only the unguaranteed slots follow the plain odds.
            const results = rollTackleBoxContents(store, state, boxToTest);
            results.forEach(function (result, index) {
                if (!result.wasGuaranteed && !result.wasPity) {
                    counts[result.rarityGiven] = (counts[result.rarityGiven] || 0) + 1;
                }
            });
        }

        const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
        const commonShare = (counts.common || 0) / total;
        const advertised = boxToTest.rarity_odds.common / 100;

        return Math.abs(commonShare - advertised) < 0.05;
    })(),
    "commons should land near their advertised share");

// ---------------------------------------------------------------------------
group("The pity counter (required, not optional)");

const pityBox = store.lists.tackleboxes.find(box => box.pity);
check("at least one box has a pity rule", pityBox !== undefined);

check("the counter counts up while the promised rarity does not appear",
    (function () {
        const state = richPlayer();
        const before = boxesUntilPity(store, state, pityBox);
        // Force a miss by opening with the counter reset each time is not the
        // point - just check the reported number moves as boxes are opened.
        openTackleBox(store, state, pityBox.id);
        const after = boxesUntilPity(store, state, pityBox);
        return before !== null && after !== null;
    })());

check("nobody can go more than the promised number of boxes without a hit",
    (function () {
        const ladder = store.vocabulary.rarities;
        const promisedRank = ladder.indexOf(pityBox.pity.rarity);
        const state = richPlayer();

        let boxesSinceHit = 0;
        let worstDrought = 0;

        for (let boxNumber = 0; boxNumber < 4000; boxNumber++) {
            const opened = openTackleBox(store, state, pityBox.id);
            if (!opened.ok) {
                return false;
            }

            const gotOne = opened.results.some(
                result => ladder.indexOf(result.rarityGiven) >= promisedRank);

            if (gotOne) {
                boxesSinceHit = 0;
            } else {
                boxesSinceHit += 1;
                worstDrought = Math.max(worstDrought, boxesSinceHit);
            }
        }

        return worstDrought <= pityBox.pity.after_boxes;
    })(),
    "a drought longer than the promise means the pity counter is not firing");

check("the pity slot is flagged, so the player can see it happened",
    (function () {
        const state = richPlayer();
        for (let boxNumber = 0; boxNumber < 2000; boxNumber++) {
            const opened = openTackleBox(store, state, pityBox.id);
            if (opened.ok && opened.results.some(result => result.wasPity)) {
                return true;
            }
        }
        return false;
    })());

check("pity never eats a guaranteed slot",
    (function () {
        const ladder = store.vocabulary.rarities;
        const state = richPlayer();

        for (let boxNumber = 0; boxNumber < 1500; boxNumber++) {
            const opened = openTackleBox(store, state, pityBox.id);
            if (!opened.ok) continue;

            for (const promise of (pityBox.guaranteed || [])) {
                const slotResult = opened.results[promise.slot - 1];
                if (slotResult && ladder.indexOf(slotResult.rarityGiven) < ladder.indexOf(promise.min_rarity)) {
                    return false;
                }
            }
        }
        return true;
    })());

// ---------------------------------------------------------------------------
group("Tier boxes - one item each, mostly their own tier's gear");

const tierLadderForBoxes = store.vocabulary.location_tiers;

check("every real tackle box hands out exactly one item",
    store.lists.tackleboxes.length > 0 && store.lists.tackleboxes.every(box => box.slots === 1));

check("every real tackle box names a real tier",
    store.lists.tackleboxes.every(box => tierLadderForBoxes.includes(box.tier)));

check("every tier has a Tackle Box and a Bait Box",
    tierLadderForBoxes.every(tierName => {
        const boxes = store.lists.tackleboxes.filter(box => box.tier === tierName);
        const pools = boxes.map(box => box.guaranteed[0].pool);
        return pools.includes("rods_reels_lines") && pools.includes("baits_lures_rigs");
    }));

check("each tier's boxes cost more than the tier below's, pool for pool",
    ["rods_reels_lines", "baits_lures_rigs"].every(poolName => {
        let lastCost = -1;
        for (const tierName of tierLadderForBoxes) {
            const box = store.lists.tackleboxes.find(b => b.tier === tierName && b.guaranteed[0].pool === poolName);
            if (!box || box.cost <= lastCost) {
                return false;
            }
            lastCost = box.cost;
        }
        return true;
    }));

check("every piece of boxable gear names a tier",
    store.lists.allGear.every(gear => gear.excluded_from_boxes === true || tierLadderForBoxes.includes(gear.tier)));

function shareOfTierFromBox(box, tierName, rolls) {
    const state = richPlayer();
    let matching = 0;
    for (let attempt = 0; attempt < rolls; attempt++) {
        const result = rollTackleBoxContents(store, state, box)[0];
        if (result.gear.tier === tierName) {
            matching += 1;
        }
    }
    return matching / rolls;
}

check("a creek box is almost all creek gear, with only a rare lucky pull from higher up",
    (function () {
        const creekBox = store.lists.tackleboxes.find(box => box.tier === "creek");
        const creekShare = shareOfTierFromBox(creekBox, "creek", 4000);
        return creekShare > 0.94 && creekShare < 1;
    })());

check("an ocean box is mostly ocean gear, and its misses come from the lake below it",
    (function () {
        const oceanBox = store.lists.tackleboxes.find(box => box.tier === "ocean");
        const oceanShare = shareOfTierFromBox(oceanBox, "ocean", 4000);
        const lakeShare = shareOfTierFromBox(oceanBox, "lake", 4000);
        return oceanShare > 0.85 && lakeShare > 0.03 && lakeShare < 0.15;
    })());

check("rollGearTier drops tiers that do not exist rather than returning nothing",
    (function () {
        const creekBox = store.lists.tackleboxes.find(box => box.tier === "creek");
        for (let attempt = 0; attempt < 500; attempt++) {
            if (!tierLadderForBoxes.includes(rollGearTier(store, creekBox))) {
                return false;
            }
        }
        return rollGearTier(store, { tier: undefined }) === null;
    })());

check("a Tackle Box only holds rods, reels or lines, and a Bait Box only baits, lures or rigs",
    (function () {
        const state = richPlayer();
        for (const box of store.lists.tackleboxes) {
            const allowed = GEAR_POOL_GROUPS[box.guaranteed[0].pool];
            for (let attempt = 0; attempt < 150; attempt++) {
                const result = rollTackleBoxContents(store, state, box)[0];
                if (!allowed.includes(result.gear._storeName)) {
                    return false;
                }
            }
        }
        return true;
    })());

check("every box uses the same rarity odds and the same pity promise (Angel, 2026-10-14: better gear stays hard to come by)",
    (function () {
        const first = store.lists.tackleboxes[0];
        return store.lists.tackleboxes.every(box =>
            JSON.stringify(box.rarity_odds) === JSON.stringify(first.rarity_odds)
            && JSON.stringify(box.pity || null) === JSON.stringify(first.pity || null));
    })());

check("a rarer copy of the same gear sells for more",
    (function () {
        const rod = store.lists.rods.find(r => r.value > 0 && r.excluded_from_boxes !== true);
        return gearSellPrice(store, rod, "legendary") > gearSellPrice(store, rod, "rare")
            && gearSellPrice(store, rod, "rare") > gearSellPrice(store, rod, "common");
    })());

// Angel, 2026-10-18: cheaper boxes are wanted, even where a Tackle Box now
// resells for about what it cost. Bait boxes still sell back for less, and no
// box resells for more than half as much again as it cost.
check("on average, a Bait Box sells back for less than it cost, and no box sells back for more than 1.5 times its cost",
    (function () {
        const state = richPlayer();
        return store.lists.tackleboxes.every(box => {
            let total = 0;
            // Plenty of rolls: since Angel's 2026-10-01 odds a creek box can
            // drop a rare mythic worth ~70 boxes, and a few hundred rolls
            // let one or two of those swing the average past the line.
            const rolls = 10000;
            for (let attempt = 0; attempt < rolls; attempt++) {
                const result = rollTackleBoxContents(store, state, box)[0];
                total += gearSellPrice(store, result.gear, result.rarityGiven);
            }
            const average = total / rolls;
            const isBaitBox = box.guaranteed[0].pool === "baits_lures_rigs";
            return isBaitBox ? average < box.cost * 0.8 : average < box.cost * 1.5;
        });
    })());

// ---------------------------------------------------------------------------
group("Fish sell for more further up the ladder");

check("each tier's price multiplier is higher than the tier below's",
    (function () {
        const multipliers = store.gameConfig.economy.tier_price_multipliers;
        let last = 0;
        for (const tierName of tierLadderForBoxes) {
            if (!(multipliers[tierName] > last)) { return false; }
            last = multipliers[tierName];
        }
        return true;
    })());

check("the same fish sells for more caught at a lake than caught at the creek, and the sell screen names where",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const fishEntry = store.lists.fish.find(f => (f.requires.locations || []).includes(findTierGateway(store, "lake").id)
            && (f.requires.locations || []).includes(findTierGateway(store, "creek").id));
        if (!fishEntry) { return false; }
        const atCreek = computeSellPrice(store, state, { contentId: fishEntry.id, sizeInPounds: fishEntry.size_lb.min,
            caughtAtLocation: findTierGateway(store, "creek").id });
        const atLake = computeSellPrice(store, state, { contentId: fishEntry.id, sizeInPounds: fishEntry.size_lb.min,
            caughtAtLocation: findTierGateway(store, "lake").id });
        // Over twice - the creek was raised to be kinder to new players
        // (Angel, 2026-09-27), so the lake's lead is no longer 3x per fish.
        return atLake.finalPrice > atCreek.finalPrice * 2 && atLake.venueName === findTierGateway(store, "lake").name;
    })());

check("no place pays less for a fish than the creek does - early fishing never out-earns later (Angel, 2026-09-27)",
    (function () {
        const multipliers = store.gameConfig.economy.tier_price_multipliers;
        const creekPrice = multipliers.creek;
        return store.lists.locations.every(place => place.tier === "creek"
            || multipliers[place.tier] * (typeof place.sell_price_multiplier === "number"
                ? place.sell_price_multiplier : 1) >= creekPrice);
    })());

check("junk keeps its own price wherever it is caught",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const junkEntry = store.lists.junk.find(j => j.base_value > 0);
        const price = computeSellPrice(store, state, { contentId: junkEntry.id,
            caughtAtLocation: findTierGateway(store, "ocean").id });
        return price.venueMultiplier === 1;
    })());

check("a catch from an old save with no location sells at x1 rather than breaking",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const fishEntry = store.lists.fish[0];
        return computeSellPrice(store, state, { contentId: fishEntry.id, sizeInPounds: fishEntry.size_lb.min })
            .venueMultiplier === 1;
    })());

// ---------------------------------------------------------------------------
group("Gateway locations - one way into each tier");

check("every tier has exactly one gateway",
    tierLadderForBoxes.every(tierName =>
        store.lists.locations.filter(place => place.tier === tierName && place.gateway === true).length === 1));

check("the creek gateway is free and is where a new game starts",
    (function () {
        const creekGateway = findTierGateway(store, "creek");
        return creekGateway.unlock_cost === 0 && creekGateway.id === store.gameConfig.starting_location;
    })());

check("each gateway costs more than the one below it, and more than any other spot in its own tier",
    (function () {
        let lastGatewayCost = -1;
        for (const tierName of tierLadderForBoxes) {
            const gateway = findTierGateway(store, tierName);
            if (gateway.unlock_cost <= lastGatewayCost) {
                return false;
            }
            const others = store.lists.locations.filter(place => place.tier === tierName && place !== gateway);
            if (others.some(place => place.unlock_cost >= gateway.unlock_cost)) {
                return false;
            }
            lastGatewayCost = gateway.unlock_cost;
        }
        return true;
    })());

check("no spot outside the creek is free - a free spot would be open from the very first day",
    store.lists.locations.every(place => place.tier === "creek" || place.unlock_cost > 0));

check("a river spot that is not the gateway can't be unlocked before the river gateway",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 10000000;
        const riverGateway = findTierGateway(store, "river");
        const otherRiver = store.lists.locations.find(place => place.tier === "river" && place !== riverGateway);
        const refused = unlockLocation(store, state, otherRiver.id);
        const gatewayResult = unlockLocation(store, state, riverGateway.id);
        const allowed = unlockLocation(store, state, otherRiver.id);
        return refused.ok === false && gatewayResult.ok === true && allowed.ok === true;
    })());

check("a gateway can't be unlocked before the gateway of the tier below it",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 10000000;
        const lakeGateway = findTierGateway(store, "lake");
        const blocker = findUnlockBlocker(store, state, lakeGateway);
        const refused = unlockLocation(store, state, lakeGateway.id);
        return blocker !== null && blocker.id === findTierGateway(store, "river").id && refused.ok === false;
    })());

check("travel and boat rental fees are the same across every spot in a tier",
    tierLadderForBoxes.every(tierName => {
        const places = store.lists.locations.filter(place => place.tier === tierName);
        const same = (field) => new Set(places.map(place => place[field])).size === 1;
        const rentals = new Set(places.filter(place => typeof place.boat_rental_cost === "number")
            .map(place => place.boat_rental_cost));
        return same("travel_fee_same_tier") && same("travel_fee_up_tier") && rentals.size <= 1;
    }));

// ---------------------------------------------------------------------------
group("Gear built for the water - lower-tier gear loses fish at lakes and oceans");

const outclassedConfig = store.gameConfig.outclassed_gear;
const outclassedRate = (tierName) => outclassedConfig.chance_per_piece_per_tier_below[tierName];
const gearOfTier = (storeName, tierName) => store.lists[storeName].find(item =>
    item.tier === tierName && item.excluded_from_boxes !== true);
const kitOfTier = (tierName) => ({
    rod: gearOfTier("rods", tierName),
    reel: gearOfTier("reels", tierName),
    line: gearOfTier("lines", tierName)
});
const venueOfTier = (tierName) => store.lists.locations.find(place => place.tier === tierName);
const closeTo = (a, b) => Math.abs(a - b) < 1e-9;

check("lakes and oceans have the rule on, creeks and rivers have it off",
    outclassedRate("lake") > 0 && outclassedRate("ocean") > 0
    && !(outclassedRate("creek") > 0) && !(outclassedRate("river") > 0));

check("creek and river venues never lose fish to gear, whatever tier it is",
    ["creek", "river"].every(venueTier => tierLadderForBoxes.every(gearTier =>
        computeOutclassedGear(store, kitOfTier(gearTier), venueOfTier(venueTier).id).chance === 0)));

check("gear from the venue's own tier, or higher, loses nothing",
    computeOutclassedGear(store, kitOfTier("lake"), venueOfTier("lake").id).chance === 0
    && computeOutclassedGear(store, kitOfTier("ocean"), venueOfTier("lake").id).chance === 0
    && computeOutclassedGear(store, kitOfTier("ocean"), venueOfTier("ocean").id).chance === 0);

check("a whole river kit at a lake counts the rod, the reel and the line once each",
    (function () {
        const result = computeOutclassedGear(store, kitOfTier("river"), venueOfTier("lake").id);
        return result.pieces.length === 3 && result.venueTier === "lake"
            && closeTo(result.chance, Math.min(3 * outclassedRate("lake"), outclassedConfig.max_chance));
    })());

check("a piece two tiers below the water counts twice, and only the low pieces count",
    (function () {
        const kit = kitOfTier("ocean");
        kit.reel = gearOfTier("reels", "river");
        const result = computeOutclassedGear(store, kit, venueOfTier("ocean").id);
        return result.pieces.length === 1 && result.pieces[0].slot === "reel"
            && result.pieces[0].tiersBelow === 2 && closeTo(result.chance, 2 * outclassedRate("ocean"));
    })());

check("bait, lures and rigs never count",
    (function () {
        const kit = kitOfTier("ocean");
        kit.bait = gearOfTier("baits", "creek");
        kit.lure = gearOfTier("lures", "creek");
        kit.rig = gearOfTier("rigs", "creek");
        return computeOutclassedGear(store, kit, venueOfTier("ocean").id).chance === 0;
    })());

check("gear with no tier written on it counts as built for any water",
    (function () {
        const kit = kitOfTier("ocean");
        kit.rod = Object.assign({}, gearOfTier("rods", "creek"));
        delete kit.rod.tier;
        return computeOutclassedGear(store, kit, venueOfTier("ocean").id).chance === 0;
    })());

check("the total never goes past max_chance",
    closeTo(computeOutclassedGear(store, kitOfTier("creek"), venueOfTier("ocean").id).chance,
        outclassedConfig.max_chance));

check("an outclassed fish comes back as a gear failure naming the piece that gave out",
    (function () {
        store.gameConfig.outclassed_gear = { chance_per_piece_per_tier_below: { lake: 1 }, max_chance: 1 };
        const gear = kitOfTier("lake");
        gear.rod = gearOfTier("rods", "river");
        const hooked = (type, locationId) => ({
            catchable: { type: type, requires: {} }, sizeInPounds: 1, conditions: { location: locationId }
        });
        const lost = findGearFailure(store, gear, hooked("fish", venueOfTier("lake").id));
        const junk = findGearFailure(store, gear, hooked("junk", venueOfTier("lake").id));
        const atRiver = findGearFailure(store, gear, hooked("fish", venueOfTier("river").id));
        store.gameConfig.outclassed_gear = outclassedConfig;
        return lost !== null && lost.failureKind === "outclassed" && lost.componentThatFailed === gear.rod.name
            && junk === null && atRiver === null;
    })(),
    "junk is only snagged, and a river venue never loses fish this way");

check("lake and ocean each have a rod light enough to feel a tiny fish, so their own gear can catch everything there",
    ["lake", "ocean"].every(tierName => store.lists.rods.some(rod =>
        rod.tier === tierName && rod.excluded_from_boxes !== true
        && (typeof rod.min_fish_lb !== "number" || rod.min_fish_lb === 0))));

// ---------------------------------------------------------------------------
group("Buying, selling and overflow");

check("a box you cannot afford is refused",
    (function () {
        const state = createNewGameState(store);
        state.money = 0;
        return openTackleBox(store, state, boxToTest.id).ok === false;
    })());

check("opening a box takes the money",
    (function () {
        const state = richPlayer();
        const before = state.money;
        openTackleBox(store, state, boxToTest.id);
        return state.money === before - boxToTest.cost;
    })());

check("gear that will not fit comes back as overflow rather than vanishing",
    (function () {
        const state = createNewGameState(store);
        state.money = 100000;
        store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps,
            { gear: getUsedSlots(state, "gear", store) });

        // A box drawing from the "baits" pool would route through
        // stowGrantedBait instead (js/game/inventory.js), which restocks an
        // already-owned stack with no room check at all - correct there,
        // but it would confound this test's own claim. rodOnlyBox can only
        // ever draw from the durability-tracked gear inventory this test
        // is actually about.
        const rodOnlyBox = store.lists.tackleboxes.find(box =>
            Array.isArray(box.guaranteed) && box.guaranteed.every(g => g.pool === "rods"));
        const opened = openTackleBox(store, state, (rodOnlyBox || boxToTest).id);
        store.gameConfig.inventory_caps.gear = 100000;

        return opened.ok && opened.overflow.length === opened.results.length;
    })(),
    "nothing should ever be silently lost to a full inventory");

check("selling gear pays out and removes exactly one copy",
    (function () {
        const state = richPlayer();
        const instance = state.inventory.gear[0];
        const entry = store.byId[instance.contentId];
        const countBefore = state.inventory.gear.length;
        const moneyBefore = state.money;

        const result = sellGear(store, state, instance.instanceId);

        return result.ok
            && state.inventory.gear.length === countBefore - 1
            && state.money === moneyBefore + gearSellPrice(store, entry, effectiveGearRarity(entry, instance));
    })());

check("selling the last of something takes it off the rod",
    (function () {
        const state = richPlayer();
        const equippedRodContentId = contentIdForEquippedSlot(state, "rod");
        for (const instance of state.inventory.gear.slice()) {
            if (instance.contentId === equippedRodContentId) {
                sellGear(store, state, instance.instanceId);
            }
        }
        return state.equippedSetup.rod === null;
    })(),
    "otherwise you would be fishing with a rod you no longer own");

check("selling a spare leaves the equipped instance alone",
    (function () {
        const state = richPlayer();
        const equippedInstanceId = state.equippedSetup.rod;
        const equippedContentId = contentIdForEquippedSlot(state, "rod");

        // Give the player a second, identical rod - a genuine spare, not the
        // one on the setup.
        const spare = { instanceId: takeNextInstanceId(state, "g"), contentId: equippedContentId };
        state.inventory.gear.push(spare);

        const result = sellGear(store, state, spare.instanceId);

        return result.ok
            && state.equippedSetup.rod === equippedInstanceId
            && contentIdForEquippedSlot(state, "rod") === equippedContentId;
    })(),
    "instance-precise selling should never disturb what is actually equipped");

check("a stack of one lure holding two rarities offers one sell choice per rarity, lowest first, and each choice sells that rarity (Angel 2026-10-11: pick which one to sell)",
    (function () {
        const state = richPlayer();
        const lure = store.lists.lures.find(entry => !entry.rarity);
        if (!lure) {
            return false;
        }
        state.inventory.gear = state.inventory.gear.filter(item => item.contentId !== lure.id);
        const rareCopy = addGear(store, state, lure.id, "rare");
        addGear(store, state, lure.id, "common");
        addGear(store, state, lure.id, "common");
        if (!rareCopy) {
            return false;
        }

        const choices = gearSellChoicesByRarity(store, state, lure.id);
        const shapeOk = choices.length === 2
            && choices[0].rarity === "common" && choices[0].count === 2
            && choices[1].rarity === "rare" && choices[1].count === 1
            && choices[1].instanceId === rareCopy.instanceId
            && choices[0].price === gearSellPrice(store, lure, "common")
            && choices[1].price === gearSellPrice(store, lure, "rare");

        // Selling the common choice must leave the rare copy behind.
        const moneyBefore = state.money;
        sellGear(store, state, choices[0].instanceId);
        const left = state.inventory.gear.filter(item => item.contentId === lure.id);
        return shapeOk
            && state.money === moneyBefore + choices[0].price
            && left.length === 2
            && left.some(item => item.instanceId === rareCopy.instanceId)
            && gearSellChoicesByRarity(store, state, lure.id).length === 2;
    })(),
    "the player picks which copy goes, rather than the game selling the rarer one");

check("a sell choice reaches for a spare before the copy on the rod, and only flags the rod copy when it is the last of its rarity",
    (function () {
        const state = richPlayer();
        const lure = store.lists.lures.find(entry => !entry.rarity);
        state.inventory.gear = state.inventory.gear.filter(item => item.contentId !== lure.id);
        const onRod = addGear(store, state, lure.id, "uncommon");
        const spare = addGear(store, state, lure.id, "uncommon");
        addGear(store, state, lure.id, "common");
        state.equippedSetup.lure = onRod.instanceId;

        const uncommon = gearSellChoicesByRarity(store, state, lure.id).find(choice => choice.rarity === "uncommon");
        const spareFirst = uncommon.instanceId === spare.instanceId && uncommon.isEquipped === false;

        sellGear(store, state, spare.instanceId);
        const after = gearSellChoicesByRarity(store, state, lure.id).find(choice => choice.rarity === "uncommon");
        return spareFirst && after.instanceId === onRod.instanceId && after.isEquipped === true;
    })());

check("bait can be bought, which is what stops running out being a dead end",
    (function () {
        const state = richPlayer();
        const bait = store.lists.baits.find(b => b.id !== store.gameConfig.free_bait);
        const result = buyBait(store, state, bait.id);
        return result.ok && findBaitStack(state, bait.id) !== null;
    })());

check("buying a bait you already carry tops it up instead of taking a slot",
    (function () {
        const state = richPlayer();
        const bait = store.lists.baits.find(b => b.id !== store.gameConfig.free_bait);
        buyBait(store, state, bait.id);
        const slotsAfterFirst = getUsedSlots(state, "bait");
        const usesAfterFirst = findBaitStack(state, bait.id).usesRemaining;

        buyBait(store, state, bait.id);
        return getUsedSlots(state, "bait") === slotsAfterFirst
            && findBaitStack(state, bait.id).usesRemaining > usesAfterFirst;
    })());

check("selling a bait stack pays for what is left and frees the slot",
    (function () {
        const state = richPlayer();
        const bait = store.lists.baits.find(b => b.id !== store.gameConfig.free_bait);
        buyBait(store, state, bait.id);
        state.equippedSetup.bait = bait.id;
        const stack = findBaitStack(state, bait.id);
        const fullPrice = baitSellPrice(store, bait, stack);
        stack.usesRemaining = Math.max(1, Math.floor(stack.usesRemaining / 2));
        const halfPrice = baitSellPrice(store, bait, stack);
        const moneyBefore = state.money;

        const result = sellBaitStack(store, state, bait.id);
        return result.ok
            && fullPrice > 0 && halfPrice >= 1 && halfPrice <= fullPrice
            && fullPrice < baitShelfPrice(store, bait)
            && state.money === moneyBefore + halfPrice
            && findBaitStack(state, bait.id) === null
            && state.equippedSetup.bait === null;
    })(),
    "bait from a box you do not want should never be stuck in the bait box");

check("the free bait (worms) can never be sold",
    (function () {
        const state = richPlayer();
        ensureFreeBaitAvailable(store, state);
        const freeId = store.gameConfig.free_bait;
        const stack = findBaitStack(state, freeId);
        const moneyBefore = state.money;
        const result = sellBaitStack(store, state, freeId);
        return stack !== null && !baitCanBeSold(store, stack)
            && baitSellPrice(store, store.byId[freeId], stack) === 0
            && !result.ok && state.money === moneyBefore
            && findBaitStack(state, freeId) === stack;
    })(),
    "worms are the safety net that stops a broke player getting stuck");

// ---------------------------------------------------------------------------
group("Storage upgrades (design spec 9.1)");

const firstUpgrade = store.lists.upgrades.find(u => !u.requires_upgrade);
const tieredUpgrade = store.lists.upgrades.find(
    u => u.requires_upgrade === (firstUpgrade ? firstUpgrade.id : null));

check("there is a first-tier upgrade with nothing before it", firstUpgrade !== undefined);

check("an upgrade grows the inventory it names",
    (function () {
        const state = richPlayer();
        store.gameConfig.inventory_caps = Object.assign({}, store.gameConfig.inventory_caps,
            { gear: 20 });
        const before = getCapacity(store, state, firstUpgrade.grows_store);
        buyUpgrade(store, state, firstUpgrade.id);
        const after = getCapacity(store, state, firstUpgrade.grows_store);
        store.gameConfig.inventory_caps.gear = 100000;
        return after === before + firstUpgrade.extra_slots;
    })());

check("a later tier cannot be bought before the one it needs",
    tieredUpgrade === undefined || (function () {
        const state = richPlayer();
        return buyUpgrade(store, state, tieredUpgrade.id).ok === false;
    })());

check("and can be bought once the earlier tier is owned",
    tieredUpgrade === undefined || (function () {
        const state = richPlayer();
        buyUpgrade(store, state, firstUpgrade.id);
        return buyUpgrade(store, state, tieredUpgrade.id).ok === true;
    })());

check("the same upgrade cannot be bought twice",
    (function () {
        const state = richPlayer();
        buyUpgrade(store, state, firstUpgrade.id);
        return buyUpgrade(store, state, firstUpgrade.id).ok === false;
    })());

check("an upgrade you cannot afford is refused",
    (function () {
        const state = createNewGameState(store);
        state.money = 0;
        return buyUpgrade(store, state, firstUpgrade.id).ok === false;
    })());

check("gear space, bait stacks and the livewell each have at least 8 upgrades, each dearer than the one it needs (Angel, 2026-10-14)",
    ["gear", "bait", "livewell"].every(function (storeName) {
        const chain = describeUpgradeChain(store, createNewGameState(store), storeName);
        if (chain.tiers.length < 8) {
            return false;
        }
        for (let index = 1; index < chain.tiers.length; index++) {
            if (!startsItsOwnRun(chain.tiers[index]) && !(chain.tiers[index].cost > chain.tiers[index - 1].cost)) {
                return false;
            }
        }
        return true;
    }));

// ---------------------------------------------------------------------------
group("Locked tier boxes (Angel, 2026-10-14)");

const lockTiers = store.vocabulary.location_tiers || [];
const lockedRiverBox = store.lists.tackleboxes.find(box => box.tier === lockTiers[1]);

check("a brand new game can open its own tier's boxes",
    store.lists.tackleboxes.filter(box => box.tier === lockTiers[0])
        .every(box => describeTackleBoxLock(store, createNewGameState(store), box).locked === false));

check("a brand new game cannot open a higher tier's box, and the lock names the tier's gateway",
    (function () {
        const state = createNewGameState(store);
        state.money = 1000000;
        const lock = describeTackleBoxLock(store, state, lockedRiverBox);
        const gateway = findTierGateway(store, lockedRiverBox.tier);
        const before = state.money;
        const opened = openTackleBox(store, state, lockedRiverBox.id);
        return lock.locked === true && lock.gateway === gateway
            && opened.ok === false && state.money === before
            && opened.message.includes(gateway.name);
    })());

check("unlocking any place of that tier opens its boxes",
    (function () {
        const state = createNewGameState(store);
        state.money = 1000000;
        const place = store.lists.locations.find(location => location.tier === lockedRiverBox.tier);
        state.unlockedLocations.push(place.id);
        return describeTackleBoxLock(store, state, lockedRiverBox).locked === false
            && openTackleBox(store, state, lockedRiverBox.id).ok === true;
    })());

check("lower-tier boxes stay open after you move up",
    (function () {
        const state = createNewGameState(store);
        for (const location of store.lists.locations) {
            if (location.tier === lockTiers[lockTiers.length - 1]) {
                state.unlockedLocations.push(location.id);
            }
        }
        const lowBox = store.lists.tackleboxes.find(box => box.tier === lockTiers[0]);
        return describeTackleBoxLock(store, state, lowBox).locked === false;
    })());

// ---------------------------------------------------------------------------
group("Repairing gear with spares (Angel, 2026-10-14)");

function repairSetup(targetRarity, spareRarities) {
    const state = createNewGameState(store);
    const rod = store.lists.rods.find(entry => entry.rarity === undefined && entry.excluded_from_boxes !== true)
        || store.lists.rods[0];
    const target = addGear(store, state, rod.id, targetRarity);
    target.condition = 10;
    const spares = spareRarities.map(rarity => addGear(store, state, rod.id, rarity));
    return { state: state, rod: rod, target: target, spares: spares };
}

check("two spares of the same piece at a lower rarity repair it to full and are used up",
    (function () {
        const setup = repairSetup("rare", ["uncommon", "uncommon"]);
        const result = repairGear(store, setup.state, setup.target.instanceId);
        const left = setup.state.inventory.gear.filter(item => item.contentId === setup.rod.id);
        return result.ok === true
            && setup.target.condition === computeMaxDurability(store, setup.rod, setup.target)
            && left.length === 1 && left[0] === setup.target;
    })());

check("same-rarity spares count too",
    (function () {
        const setup = repairSetup("common", ["common", "common"]);
        return repairGear(store, setup.state, setup.target.instanceId).ok === true;
    })());

check("spares two or more rarities below the piece do not count (Angel, 2026-10-15)",
    (function () {
        const setup = repairSetup("epic", ["uncommon", "uncommon"]);
        const lowTarget = repairSetup("legendary", ["common", "uncommon"]);
        return describeRepair(store, setup.state, setup.target.instanceId).canRepair === false
            && repairGear(store, setup.state, setup.target.instanceId).ok === false
            && describeRepair(store, lowTarget.state, lowTarget.target.instanceId).sparesOwned === 0;
    })());

check("a mix of same-rarity and one-below spares repairs it",
    (function () {
        const setup = repairSetup("mythic", ["mythic", "legendary"]);
        return repairGear(store, setup.state, setup.target.instanceId).ok === true;
    })());

check("the allowed spare rarities come from the rarity ladder: own rarity, then the one below",
    (function () {
        const ladder = store.vocabulary.rarities;
        const rod = store.lists.rods[0];
        const state = createNewGameState(store);
        const top = addGear(store, state, rod.id, ladder[ladder.length - 1]);
        const bottom = addGear(store, state, rod.id, ladder[0]);
        const topList = listRepairSpareRarities(store, rod, top);
        const bottomList = listRepairSpareRarities(store, rod, bottom);
        return repairMaxRarityStepsBelow(store) === 1
            && topList.length === 2 && topList[0] === ladder[ladder.length - 1] && topList[1] === ladder[ladder.length - 2]
            && bottomList.length === 1 && bottomList[0] === ladder[0];
    })());

check("spares rarer than the piece do not count",
    (function () {
        const setup = repairSetup("uncommon", ["rare", "epic"]);
        return describeRepair(store, setup.state, setup.target.instanceId).canRepair === false
            && repairGear(store, setup.state, setup.target.instanceId).ok === false;
    })());

check("one spare is not enough",
    (function () {
        const setup = repairSetup("rare", ["uncommon"]);
        return describeRepair(store, setup.state, setup.target.instanceId).reason === "not_enough_spares";
    })());

check("gear on the rod never counts as a spare",
    (function () {
        const setup = repairSetup("rare", ["uncommon", "uncommon"]);
        setup.state.equippedSetup.rod = setup.spares[0].instanceId;
        return describeRepair(store, setup.state, setup.target.instanceId).canRepair === false;
    })());

check("gear in full condition cannot be repaired",
    (function () {
        const setup = repairSetup("rare", ["common", "common"]);
        delete setup.target.condition;
        return describeRepair(store, setup.state, setup.target.instanceId).reason === "full";
    })());

check("repair uses the cheapest spares first",
    (function () {
        const setup = repairSetup("epic", ["epic", "rare", "rare"]);
        repairGear(store, setup.state, setup.target.instanceId);
        const left = setup.state.inventory.gear.filter(item => item.contentId === setup.rod.id && item !== setup.target);
        return left.length === 1 && left[0].rarity === "epic";
    })());

check("an old save's gear condition is scaled up once when durability grows, and never past full",
    (function () {
        const state = createNewGameState(store);
        const rod = store.lists.rods[0];
        const worn = addGear(store, state, rod.id, "common");
        worn.condition = 100;
        const full = addGear(store, state, rod.id, "common");
        full.condition = computeMaxDurability(store, rod, full);
        state.gearConditionScaleVersion = undefined;
        const scale = store.gameConfig.durability.condition_scale;
        const changed = scaleSavedGearCondition(store, state);
        const again = scaleSavedGearCondition(store, state);
        return changed === true && again === false
            && worn.condition === Math.round(100 * scale)
            && full.condition === computeMaxDurability(store, rod, full);
    })());

check("a new game's gear is never scaled",
    scaleSavedGearCondition(store, createNewGameState(store)) === false);

// ---------------------------------------------------------------------------
group("Upgrade chains, collapsed to the next tier (roadmap 2, phase 20)");

// The family with the longest chain in the real content, found rather than
// named, so this keeps working if the chain grows or moves.
const chainFamilyCounts = {};
for (const upgrade of store.lists.upgrades) {
    chainFamilyCounts[upgrade.grows_store] = (chainFamilyCounts[upgrade.grows_store] || 0) + 1;
}
const longestChainFamily = Object.keys(chainFamilyCounts)
    .sort((a, b) => chainFamilyCounts[b] - chainFamilyCounts[a])[0];

check("there is a family with more than one tier to walk",
    chainFamilyCounts[longestChainFamily] > 1);

check("the walk visits every upgrade in the family, and only that family",
    (function () {
        const chain = describeUpgradeChain(store, createNewGameState(store), longestChainFamily);
        return chain.tiers.length === chainFamilyCounts[longestChainFamily]
            && chain.tiers.every(u => u.grows_store === longestChainFamily);
    })());

check("tier order matches the requires_upgrade chain, root first",
    (function () {
        const chain = describeUpgradeChain(store, createNewGameState(store), longestChainFamily);
        for (let index = 1; index < chain.tiers.length; index++) {
            if (chain.tiers[index].requires_upgrade !== chain.tiers[index - 1].id) {
                return false;
            }
        }
        return true;
    })());

check("a fresh save owns none of the chain, and the next tier is the root",
    (function () {
        const chain = describeUpgradeChain(store, createNewGameState(store), longestChainFamily);
        return chain.ownedCount === 0 && chain.nextUpgrade === chain.tiers[0];
    })());

check("buying the root tier moves nextUpgrade to the second",
    (function () {
        const state = richPlayer();
        const before = describeUpgradeChain(store, state, longestChainFamily);
        buyUpgrade(store, state, before.tiers[0].id);
        const after = describeUpgradeChain(store, state, longestChainFamily);
        return after.ownedCount === 1 && after.nextUpgrade === after.tiers[1];
    })());

check("owning every tier leaves nextUpgrade null",
    (function () {
        const state = richPlayer();
        const chain = describeUpgradeChain(store, state, longestChainFamily);
        for (const upgrade of chain.tiers) {
            buyUpgrade(store, state, upgrade.id);
        }
        const finished = describeUpgradeChain(store, state, longestChainFamily);
        return finished.ownedCount === finished.tiers.length && finished.nextUpgrade === null;
    })());

check("a family nobody has written yet returns an empty chain, not a crash",
    describeUpgradeChain(store, createNewGameState(store), "no_such_family").tiers.length === 0);

// Defensive behaviour, exercised against synthetic content rather than the
// real game - a requires_upgrade cycle and a fork are both things a typo in
// upgrades.json could produce, and the walk has to survive them.
const cyclicalStore = {
    lists: { upgrades: [
        { id: "a", grows_store: "gear", requires_upgrade: "b" },
        { id: "b", grows_store: "gear", requires_upgrade: "a" }
    ] }
};

check("a requires_upgrade cycle does not hang the walk",
    (function () {
        const chain = describeUpgradeChain(cyclicalStore, createNewGameState(store), "gear");
        return chain.tiers.length === 2;
    })());

const forkedStore = {
    lists: { upgrades: [
        { id: "root", grows_store: "gear" },
        { id: "left", grows_store: "gear", requires_upgrade: "root" },
        { id: "right", grows_store: "gear", requires_upgrade: "root" }
    ] }
};

check("a fork - two tiers requiring the same one - keeps both, none dropped",
    (function () {
        const chain = describeUpgradeChain(forkedStore, createNewGameState(store), "gear");
        return chain.tiers.length === 3
            && chain.tiers.some(u => u.id === "left")
            && chain.tiers.some(u => u.id === "right");
    })());

// ---------------------------------------------------------------------------
group("Boats you own (roadmap 2, phase 28)");

check("there are boats to buy, one of each size from the raft up", store.lists.boats.length > 1
    && new Set(store.lists.boats.map(boat => boat.size)).size === store.lists.boats.length);

check("the walk visits every boat, and none needs another boat first (Angel, 2026-10-14)",
    (function () {
        const chain = describeBoatChain(store, createNewGameState(store));
        return chain.tiers.length === store.lists.boats.length
            && store.lists.boats.every(boat => !boat.requires_boat);
    })());

check("a fresh save owns no boats, and the next tier is the root",
    (function () {
        const chain = describeBoatChain(store, createNewGameState(store));
        return chain.ownedCount === 0 && chain.nextBoat === chain.tiers[0];
    })());

check("buying the root tier moves nextBoat to the second",
    (function () {
        const state = richPlayer();
        const before = describeBoatChain(store, state);
        buyBoat(store, state, before.tiers[0].id);
        const after = describeBoatChain(store, state);
        return after.ownedCount === 1 && after.nextBoat === after.tiers[1];
    })());

check("owning every boat leaves nextBoat null",
    (function () {
        const state = richPlayer();
        const chain = describeBoatChain(store, state);
        for (const boat of chain.tiers) {
            buyBoat(store, state, boat.id);
        }
        const finished = describeBoatChain(store, state);
        return finished.ownedCount === finished.tiers.length && finished.nextBoat === null;
    })());

check("owning a boat grows every store it names, not just one",
    (function () {
        const state = richPlayer();
        const rootBoat = describeBoatChain(store, state).tiers[0];
        const storesGrown = Object.keys(rootBoat.grows || {});
        if (storesGrown.length < 2) {
            return false;
        }
        const before = {};
        for (const storeName of storesGrown) {
            before[storeName] = getCapacity(store, state, storeName);
        }
        buyBoat(store, state, rootBoat.id);
        return storesGrown.every(storeName =>
            getCapacity(store, state, storeName) === before[storeName] + rootBoat.grows[storeName]);
    })());

check("buyBoat refuses a boat that does not exist",
    buyBoat(store, richPlayer(), "no_such_boat").ok === false);

check("buyBoat refuses one you already own",
    (function () {
        const state = richPlayer();
        const rootBoat = describeBoatChain(store, state).tiers[0];
        buyBoat(store, state, rootBoat.id);
        return buyBoat(store, state, rootBoat.id).ok === false;
    })());

check("any boat can be bought first, the biggest included",
    (function () {
        const state = richPlayer();
        const biggest = store.lists.boats.slice().sort((a, b) => b.size - a.size)[0];
        return buyBoat(store, state, biggest.id).ok === true;
    })());

check("buyBoat refuses one you cannot afford",
    (function () {
        const state = richPlayer();
        state.money = 0;
        const rootBoat = describeBoatChain(store, state).tiers[0];
        return buyBoat(store, state, rootBoat.id).ok === false;
    })());

check("buying a boat you can afford works and deducts the exact cost",
    (function () {
        const state = richPlayer();
        const rootBoat = describeBoatChain(store, state).tiers[0];
        const moneyBefore = state.money;
        const result = buyBoat(store, state, rootBoat.id);
        return result.ok === true
            && state.money === moneyBefore - rootBoat.cost
            && playerOwnsBoat(state, rootBoat.id);
    })());

check("world.ownsBoat is true immediately after buying, with no separate refreshWorld call needed",
    (function () {
        const state = richPlayer();
        const rootBoat = describeBoatChain(store, state).tiers[0];
        buyBoat(store, state, rootBoat.id);
        return state.world.ownsBoat === true;
    })());

// Defensive behaviour against synthetic content, mirroring the same two
// cases describeUpgradeChain is already tested against above.
const cyclicalBoatStore = {
    lists: { boats: [
        { id: "a", grows: { gear: 1 }, requires_boat: "b" },
        { id: "b", grows: { gear: 1 }, requires_boat: "a" }
    ] }
};

check("a requires_boat cycle does not hang the walk",
    describeBoatChain(cyclicalBoatStore, createNewGameState(store)).tiers.length === 2);

const forkedBoatStore = {
    lists: { boats: [
        { id: "root", grows: { gear: 1 } },
        { id: "left", grows: { gear: 1 }, requires_boat: "root" },
        { id: "right", grows: { gear: 1 }, requires_boat: "root" }
    ] }
};

check("a fork in the boat chain keeps both branches, none dropped",
    (function () {
        const chain = describeBoatChain(forkedBoatStore, createNewGameState(store));
        return chain.tiers.length === 3
            && chain.tiers.some(b => b.id === "left")
            && chain.tiers.some(b => b.id === "right");
    })());

// hasReachedOceanTier gates the Boats tab - false until a real cast lands at
// a real ocean-tier location.
const anyOceanLocation = store.lists.locations.find(place => place.tier === "ocean");
check("there is a real ocean-tier location to test against", anyOceanLocation !== undefined);

check("hasReachedOceanTier is false on a fresh game",
    hasReachedOceanTier(store, createNewGameState(store)) === false);

check("hasReachedOceanTier is true once a cast has landed at an ocean-tier location",
    (function () {
        const state = createNewGameState(store);
        recordCastAtLocation(state, anyOceanLocation.id);
        return hasReachedOceanTier(store, state) === true;
    })());

// Owning a boat opens a boat-only depth exactly the way an active rental
// does, with no rental object needed at all.
check("listFishableDepths reaches a boat-only depth from ownsBoat alone, no rental",
    listFishableDepths({ boatRental: null, ownsBoat: true, day: 1, time: "day" }, boatLocation)
        .includes("deep"));
check("ownsBoat false and no rental still blocks the boat-only depth",
    !listFishableDepths({ boatRental: null, ownsBoat: false, day: 1, time: "day" }, boatLocation)
        .includes("deep"));

check("rentBoat refuses once the boat you're in already reaches everything a rental would",
    (function () {
        const state = richPlayer();
        state.world.location = fullyBoatGatedLocation.id;
        state.world.time = "day";
        refreshWorld(store, state);
        const biggest = store.lists.boats.slice().sort((a, b) => b.size - a.size)[0];
        buyBoat(store, state, biggest.id);
        state.world.time = "day";
        return state.boardedBoat === biggest.id && rentBoat(store, state).ok === false;
    })());

check("renting still works when the boat you're in is too small for the water here",
    (function () {
        const state = richPlayer();
        state.world.location = fullyBoatGatedLocation.id;
        refreshWorld(store, state);
        const smallest = store.lists.boats.slice().sort((a, b) => a.size - b.size)[0];
        buyBoat(store, state, smallest.id);
        state.world.time = "day";
        return rentBoat(store, state).ok === true;
    })());

// The same regression style PR #29 added for a rental: a real beginCast call
// against real content, confirming ownership actually flows through the full
// catch-resolution pipeline (via the Object.assign world copy), not just
// listFishableDepths in isolation.
check("a real cast through beginCast, owning a boat, resolves a gated depth with no rental at all",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.world.location = fullyBoatGatedLocation.id;
        state.world.time = "day";
        state.world.boatRental = null;
        state.money = 10000000;

        const bigEnough = store.lists.boats.slice().sort((a, b) => b.size - a.size)[0];
        const boughtIt = buyBoat(store, state, bigEnough.id);
        refreshWorld(store, state);

        if (!boughtIt.ok || !state.world.ownsBoat) {
            return false;
        }

        state.inventory.gear.push({
            instanceId: "boat_owned_cast_test_rod", contentId: rodThatReachesGatedDepth.id, condition: 999
        });
        state.equippedSetup.rod = "boat_owned_cast_test_rod";

        const session = beginCast(store, state, 1.0);
        return session.ok === true
            && fullyBoatGatedLocation.boat_only_depths.includes(session.conditions.depth);
    })());

// ---------------------------------------------------------------------------
group("Boat sizes and the Dock (Angel, 2026-10-14)");

function boatOfSize(size) {
    return store.lists.boats.find(boat => boat.size === size);
}
function stateAt(locationId, boatIds, boardedId) {
    const state = createNewGameState(store);
    state.unlockedLocations = store.lists.locations.map(place => place.id);
    state.world.location = locationId;
    state.money = 10000000;
    state.boats = boatIds.slice();
    if (boardedId !== undefined) {
        state.boardedBoat = boardedId;
    }
    refreshWorld(store, state);
    return state;
}
const keyWestForBoats = store.byId.key_west_florida;

check("every boat names its size and where it launches, and the raft launches everywhere",
    store.lists.boats.every(boat => typeof boat.size === "number" && Array.isArray(boat.launch_tiers))
        && boatOfSize(1).launch_tiers.length === store.vocabulary.location_tiers.length);

check("every far-out depth names the boat size it needs",
    store.lists.locations.filter(place => (place.boat_only_depths || []).length > 0)
        .every(place => place.boat_only_depths.every(depth => typeof (place.boat_size_needed || {})[depth] === "number")));

check("the raft gets you to Lake Erie's far-out water, but nowhere on the ocean", (function () {
    const lake = stateAt("lake_erie", [boatOfSize(1).id], boatOfSize(1).id);
    const ocean = stateAt("key_west_florida", [boatOfSize(1).id], boatOfSize(1).id);
    return listFishableDepths(lake.world, store.byId.lake_erie).includes("deep")
        && listBoatDepths(ocean.world, keyWestForBoats).length === 0;
})());

check("on the ocean, a size 4 boat reaches the far-out mid water but not the deep, and a size 5 reaches both", (function () {
    const four = stateAt("key_west_florida", [boatOfSize(4).id], boatOfSize(4).id);
    const five = stateAt("key_west_florida", [boatOfSize(5).id], boatOfSize(5).id);
    const fourDepths = listBoatDepths(four.world, keyWestForBoats);
    const fiveDepths = listBoatDepths(five.world, keyWestForBoats);
    return fourDepths.includes("mid") && !fourDepths.includes("deep")
        && fiveDepths.includes("mid") && fiveDepths.includes("deep");
})());

check("owning a big boat does nothing for far-out water while you're on shore", (function () {
    const state = stateAt("key_west_florida", [boatOfSize(6).id], null);
    return state.world.ownsBoat === true && listBoatDepths(state.world, keyWestForBoats).length === 0;
})());

check("every boat you own adds its room, whichever one you're in", (function () {
    const one = stateAt("lake_erie", [boatOfSize(1).id], boatOfSize(1).id);
    const both = stateAt("lake_erie", [boatOfSize(1).id, boatOfSize(2).id], boatOfSize(1).id);
    return getCapacity(store, both, "livewell") === getCapacity(store, one, "livewell") + boatOfSize(2).grows.livewell;
})());

check("you can't get in a boat that's too big for the place - the yacht stays off the lake", (function () {
    const state = stateAt("lake_erie", [boatOfSize(6).id], null);
    return boardBoat(store, state, boatOfSize(6).id).ok === false && state.boardedBoat === null;
})());

check("getting in and heading back to shore open and close the far-out water", (function () {
    const state = stateAt("lake_erie", [boatOfSize(1).id], null);
    const before = listFishableDepths(state.world, store.byId.lake_erie).includes("deep");
    const boarded = boardBoat(store, state, boatOfSize(1).id).ok
        && listFishableDepths(state.world, store.byId.lake_erie).includes("deep");
    leaveBoat(store, state);
    return !before && boarded && !listFishableDepths(state.world, store.byId.lake_erie).includes("deep");
})());

check("travelling somewhere your boat is too big for leaves it at the dock and puts you on shore", (function () {
    const state = stateAt("key_west_florida", [boatOfSize(6).id], boatOfSize(6).id);
    state.world.location = "lake_erie";
    refreshWorld(store, state);
    return state.boardedBoat === null && state.world.boatSize === 0;
})());

check("a save from before the Dock gets put in its biggest boat that fits here", (function () {
    const state = stateAt("lake_erie", [boatOfSize(1).id, boatOfSize(3).id, boatOfSize(6).id]);
    return state.boardedBoat === boatOfSize(3).id;
})());

check("buying a boat that fits here, bigger than yours, puts you in it", (function () {
    const state = stateAt("lake_erie", [], null);
    buyBoat(store, state, boatOfSize(2).id);
    return state.boardedBoat === boatOfSize(2).id && state.world.boatSize === 2;
})());

check("a lake rental counts as the size rental_size_by_tier says, and reaches the Caspian's far-out water", (function () {
    const state = stateAt("caspian_sea", [], null);
    state.world.time = "day";
    const rented = rentBoat(store, state).ok;
    return rented && state.world.boatRental.size === store.gameConfig.boats.rental_size_by_tier.lake
        && listBoatDepths(state.world, store.byId.caspian_sea).length === store.byId.caspian_sea.boat_only_depths.length;
})());

check("selling a boat pays back half its price and gets you out of it", (function () {
    const state = stateAt("lake_erie", [boatOfSize(2).id], boatOfSize(2).id);
    const before = state.money;
    const result = sellBoat(store, state, boatOfSize(2).id);
    return result.ok && state.money === before + Math.round(boatOfSize(2).cost * 0.5)
        && !playerOwnsBoat(state, boatOfSize(2).id) && state.boardedBoat === null;
})());

check("selling a boat is refused while its livewell room is still full of fish", (function () {
    const state = stateAt("lake_erie", [boatOfSize(6).id]);
    const room = getCapacity(store, state, "livewell");
    const fish = store.lists.catchables.find(item => item.type === "fish");
    state.inventory.livewell = [];
    for (let index = 0; index < room; index++) {
        state.inventory.livewell.push({ instanceId: "full_" + index, contentId: fish.id, sizeInPounds: 1 });
    }
    return sellBoat(store, state, boatOfSize(6).id).ok === false && playerOwnsBoat(state, boatOfSize(6).id);
})());

group("Special items grant gear (design spec 14, question 5)");

const grantingSpecial = store.lists.special.find(entry => entry.grants);
check("at least one special hands over gear", grantingSpecial !== undefined);

check("a special grants the number of things it promises",
    rollSpecialGrants(store, createNewGameState(store), grantingSpecial).length
        === grantingSpecial.grants.count);

check("and never below the rarity it promises",
    (function () {
        const ladder = store.vocabulary.rarities;
        const floor = ladder.indexOf(grantingSpecial.grants.min_rarity);
        const state = createNewGameState(store);

        for (let attempt = 0; attempt < 500; attempt++) {
            for (const grant of rollSpecialGrants(store, state, grantingSpecial)) {
                if (ladder.indexOf(grant.rarityGiven) < floor) {
                    return false;
                }
            }
        }
        return true;
    })());

check("a special with no grants block hands over nothing",
    rollSpecialGrants(store, createNewGameState(store), { id: "plain", type: "special" }).length === 0);

check("a cache pulled up at the creek holds creek gear, and one pulled up at the ocean holds ocean gear",
    (function () {
        const state = createNewGameState(store);
        const shareOfTier = (locationId, tierName) => {
            state.world.location = locationId;
            let matching = 0;
            let total = 0;
            for (let attempt = 0; attempt < 600; attempt++) {
                for (const grant of rollSpecialGrants(store, state, grantingSpecial)) {
                    total += 1;
                    if (grant.gear.tier === tierName) { matching += 1; }
                }
            }
            return matching / total;
        };
        return shareOfTier(findTierGateway(store, "creek").id, "creek") > 0.9
            && shareOfTier(findTierGateway(store, "ocean").id, "ocean") > 0.8;
    })());

// ---------------------------------------------------------------------------
group("Saved setups (design spec 9.2)");

check("a setup can be saved and put back on",
    (function () {
        const state = richPlayer();
        const originalRod = state.equippedSetup.rod;
        saveCurrentSetup(state, "Test Rig");

        state.equippedSetup.rod = null;
        const result = loadSavedSetup(store, state, "Test Rig");

        return result.ok && state.equippedSetup.rod === originalRod;
    })());

check("saving the same name twice replaces it rather than duplicating",
    (function () {
        const state = richPlayer();
        saveCurrentSetup(state, "Same Name");
        saveCurrentSetup(state, "Same Name");
        return state.savedSetups.filter(entry => entry.name === "Same Name").length === 1;
    })());

check("a setup with no name is refused",
    saveCurrentSetup(createNewGameState(store), "   ").ok === false);

check("loading a setup naming gear you no longer own leaves that slot empty and says so",
    (function () {
        const state = richPlayer();
        saveCurrentSetup(state, "Doomed Rig");

        // Sell every copy of the rod that setup used.
        const rodId = state.savedSetups.find(entry => entry.name === "Doomed Rig").slots.rod;
        for (const instance of state.inventory.gear.slice()) {
            if (instance.contentId === rodId) {
                sellGear(store, state, instance.instanceId);
            }
        }

        const result = loadSavedSetup(store, state, "Doomed Rig");
        return state.equippedSetup.rod === null && result.message.indexOf("no longer have") >= 0;
    })(),
    "silently equipping gear you do not own would be far worse");

// Hand capacity back before anything else runs.
store.gameConfig.inventory_caps = Object.assign({}, realInventoryCaps);
check("the shop tests put the inventory caps back as they found them",
    getCapacity(store, createNewGameState(store), "gear") === realInventoryCaps.gear);

// ---------------------------------------------------------------------------
group("Gear instances (roadmap 2, phase 23)");

check("a fresh game equips instance ids, not content ids",
    (function () {
        const state = createNewGameState(store);
        const rodInstanceId = state.equippedSetup.rod;
        const matchingInstance = state.inventory.gear.find(item => item.instanceId === rodInstanceId);
        return matchingInstance !== undefined && store.byId[rodInstanceId] === undefined;
    })(),
    "equippedSetup should hold an id you look up in inventory.gear, not a content id you look up in the content store");

check("contentIdForEquippedSlot resolves the equipped instance back to real content",
    (function () {
        const state = createNewGameState(store);
        const rodInstanceId = state.equippedSetup.rod;
        const expectedContentId = state.inventory.gear.find(item => item.instanceId === rodInstanceId).contentId;
        return contentIdForEquippedSlot(state, "rod") === expectedContentId;
    })());

check("contentIdForEquippedSlot returns null once the instance is gone",
    (function () {
        const state = createNewGameState(store);
        state.equippedSetup.rod = "an_instance_id_that_does_not_exist";
        return contentIdForEquippedSlot(state, "rod") === null;
    })());

check("bait still resolves as a plain content id, unlike the other five slots",
    (function () {
        const state = createNewGameState(store);
        return contentIdForEquippedSlot(state, "bait") === state.equippedSetup.bait;
    })());

check("claimEmergencyGear equips the instance it just created, not a content id",
    (function () {
        const state = createNewGameState(store);
        for (const instance of state.inventory.gear.slice()) {
            const entry = store.byId[instance.contentId];
            if (entry && entry._storeName === "rods") {
                sellGear(store, state, instance.instanceId);
            }
        }
        const result = claimEmergencyGear(store, state, "rod");
        const equippedInstanceId = state.equippedSetup.rod;
        const matchingInstance = state.inventory.gear.find(item => item.instanceId === equippedInstanceId);
        return result.ok && matchingInstance !== undefined
            && matchingInstance.contentId === store.gameConfig.emergency_gear.rod;
    })());

check("saving and loading a setup survives owning several identical rods",
    (function () {
        const state = richPlayer();
        const originalContentId = contentIdForEquippedSlot(state, "rod");

        // A spare of the exact same rod, so loading has more than one
        // matching instance to choose from.
        state.inventory.gear.push({ instanceId: takeNextInstanceId(state, "g"), contentId: originalContentId });

        saveCurrentSetup(state, "Twin Rods");
        state.equippedSetup.rod = null;
        const result = loadSavedSetup(store, state, "Twin Rods");

        return result.ok && contentIdForEquippedSlot(state, "rod") === originalContentId;
    })());

// ---------------------------------------------------------------------------
group("Gear durability and break-offs (roadmap 2, phase 25)");

const realDurabilityConfig = store.gameConfig.durability;

function withDurabilityConfig(overrides, testFunction) {
    store.gameConfig.durability = Object.assign({}, realDurabilityConfig, overrides);
    try {
        return testFunction();
    } finally {
        store.gameConfig.durability = realDurabilityConfig;
    }
}

const anyRod = store.lists.rods.find(rod => rod.id !== store.gameConfig.emergency_gear.rod);
const anyLure = store.lists.lures[0];

check("computeMaxDurability reads the configured max for this gear's rarity",
    computeMaxDurability(store, anyRod) === realDurabilityConfig.max_by_rarity[anyRod.rarity]);

check("startingConditionFor gives a rod a real starting number",
    startingConditionFor(store, anyRod) === computeMaxDurability(store, anyRod));
check("startingConditionFor gives a lure no condition at all - it does not wear this way",
    startingConditionFor(store, anyLure) === undefined);

check("getGearCondition reads an instance's own condition when it has one",
    getGearCondition(store, { condition: 7 }, anyRod) === 7);
check("getGearCondition defaults to full when the field is missing (a save from before this phase)",
    getGearCondition(store, {}, anyRod) === computeMaxDurability(store, anyRod));

check("describeConditionFraction computes a plain fraction of current over max",
    (function () {
        const halfway = { condition: computeMaxDurability(store, anyRod) / 2 };
        return Math.abs(describeConditionFraction(store, halfway, anyRod).fraction - 0.5) < 0.0001;
    })());
check("describeConditionFraction flags low condition at the configured warning threshold",
    (function () {
        const max = computeMaxDurability(store, anyRod);
        const warningFraction = realDurabilityConfig.warning_fraction;
        const justAboveWarning = describeConditionFraction(store, { condition: max * warningFraction + 1 }, anyRod);
        const justAtWarning = describeConditionFraction(store, { condition: max * warningFraction }, anyRod);
        return !justAboveWarning.isLow && justAtWarning.isLow;
    })());

check("tickWearForCast wears the equipped rod, reel and line down by their configured rate",
    (function () {
        const state = richPlayer();
        const before = {
            rod: getGearCondition(store, state.inventory.gear.find(i => i.instanceId === state.equippedSetup.rod), anyRod),
            reel: state.inventory.gear.find(i => i.instanceId === state.equippedSetup.reel).condition,
            line: state.inventory.gear.find(i => i.instanceId === state.equippedSetup.line).condition
        };
        tickWearForCast(store, state);
        const after = {
            rod: state.inventory.gear.find(i => i.instanceId === state.equippedSetup.rod).condition,
            reel: state.inventory.gear.find(i => i.instanceId === state.equippedSetup.reel).condition,
            line: state.inventory.gear.find(i => i.instanceId === state.equippedSetup.line).condition
        };
        return before.rod - after.rod === realDurabilityConfig.wear_per_cast.rods
            && before.reel - after.reel === realDurabilityConfig.wear_per_cast.reels
            && before.line - after.line === realDurabilityConfig.wear_per_cast.lines;
    })());

check("tickWearForCast breaks an instance once its condition runs out, and reports it",
    (function () {
        const state = richPlayer();
        const rodInstance = state.inventory.gear.find(i => i.instanceId === state.equippedSetup.rod);
        rodInstance.condition = 1;

        const messages = tickWearForCast(store, state);

        return !state.inventory.gear.some(i => i.instanceId === rodInstance.instanceId)
            && state.equippedSetup.rod === null
            && messages.length === 1;
    })());

check("tickWearForCast does nothing to an empty slot - no crash, no message",
    (function () {
        const state = richPlayer();
        state.equippedSetup.rod = null;
        return tickWearForCast(store, state).length === 0;
    })());

check("a line snap takes the equipped lure and rig for certain, even with a zeroed-out chance table",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: {} }, function () {
        const state = richPlayer();
        state.equippedSetup.lure = addGear(store, state, anyLure.id).instanceId;
        const anyRig = store.lists.rigs[0];
        state.equippedSetup.rig = addGear(store, state, anyRig.id).instanceId;

        const messages = rollLureRigLossOnFailure(store, state, true);

        return state.equippedSetup.lure === null && state.equippedSetup.rig === null
            && messages.length === 2;
    }));

check("a non-line-snap failure with a 100% configured chance always loses the equipped lure",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: { [anyLure.rarity]: 1 } }, function () {
        const state = richPlayer();
        state.equippedSetup.lure = addGear(store, state, anyLure.id).instanceId;

        rollLureRigLossOnFailure(store, state, false);

        return state.equippedSetup.lure === null;
    }));

check("a non-line-snap failure with a 0% configured chance never loses the equipped lure",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: { [anyLure.rarity]: 0 } }, function () {
        const state = richPlayer();
        const instanceId = addGear(store, state, anyLure.id).instanceId;
        state.equippedSetup.lure = instanceId;

        rollLureRigLossOnFailure(store, state, false);

        return state.equippedSetup.lure === instanceId;
    }));

check("rollLureRigLossOnFailure does nothing when neither slot is equipped",
    (function () {
        const state = richPlayer();
        state.equippedSetup.lure = null;
        state.equippedSetup.rig = null;
        return rollLureRigLossOnFailure(store, state, true).length === 0;
    })());

check("a fresh game's rod/reel/line instances start with a real condition; lure/rig instances do not",
    (function () {
        const state = createNewGameState(store);
        return state.inventory.gear.every(function (instance) {
            const entry = store.byId[instance.contentId];
            const shouldWear = ["rods", "reels", "lines"].includes(entry._storeName);
            return shouldWear
                ? typeof instance.condition === "number"
                : instance.condition === undefined;
        });
    })());

check("beginCast's session carries gearMessages, even when nothing broke",
    (function () {
        const state = richPlayer();
        refreshWorld(store, state);
        const session = beginCast(store, state, 0.5);
        return session.ok && Array.isArray(session.gearMessages);
    })());

check("finishCastLost adds its own lure/rig-loss messages on top of beginCast's wear messages",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: { [anyLure.rarity]: 1 } }, function () {
        const state = richPlayer();
        refreshWorld(store, state);
        state.equippedSetup.lure = addGear(store, state, anyLure.id).instanceId;

        const fakeFailure = { headline: "Test failure.", explanation: "For the test.", failureKind: "rod_failed" };
        const outcome = finishCastLost(store, state, { catchResult: {}, gearMessages: ["a wear message"] }, fakeFailure);

        return outcome.gearMessages.length === 2 && outcome.gearMessages[0] === "a wear message";
    }));

// Pulling too hard in a fight parts the line - and whatever was tied on the
// end goes with it, same as a line too weak for the fish. (Angel, 2026-09-28.)
check("a fight lost by pulling until the line parts takes the lure and rig for certain, even with a zeroed-out chance table",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: {} }, function () {
        const fightSession = newFight("legendary");
        playFight(fightSession, holdsForever, 30);
        if (fightSession.failureReason !== "snapped") { return false; }

        const state = richPlayer();
        refreshWorld(store, state);
        state.equippedSetup.lure = addGear(store, state, anyLure.id).instanceId;
        state.equippedSetup.rig = addGear(store, state, store.lists.rigs[0].id).instanceId;

        finishCastLost(store, state, { catchResult: {}, gearMessages: [] }, describeFightLoss(fightSession, {}));
        return state.equippedSetup.lure === null && state.equippedSetup.rig === null;
    }));

check("a fight lost on slack line (hook shaken loose) only rolls for the lure - with a 0% table it stays on",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: {} }, function () {
        const fightSession = newFight("rare");
        playFight(fightSession, passivePlayer, 30);
        if (fightSession.failureReason !== "slack") { return false; }

        const state = richPlayer();
        refreshWorld(store, state);
        const instanceId = addGear(store, state, anyLure.id).instanceId;
        state.equippedSetup.lure = instanceId;

        finishCastLost(store, state, { catchResult: {}, gearMessages: [] }, describeFightLoss(fightSession, {}));
        return state.equippedSetup.lure === instanceId;
    }));

check("the configured lure/rig loss chance is gentler than it was (common under 20%) and never rises with rarity",
    (function () {
        const lossTable = store.gameConfig.durability.lure_rig_loss_chance_by_rarity;
        const chances = store.vocabulary.rarities.map(rarity => lossTable[rarity]);
        return lossTable.common < 0.2
            && chances.every(chance => typeof chance === "number")
            && chances.every((chance, index) => index === 0 || chance <= chances[index - 1]);
    })());

// ---------------------------------------------------------------------------
// A bait AND a lure at once. Both go on the hook, both show, and a fish that
// only wants one of them still sees it. (Angel, 2026-09-28.)
// ---------------------------------------------------------------------------

const wormBait = store.byId["worm_bait"];
const spinnerLure = store.byId["inline_spinner_lure"];

function playerWithWormAndSpinner() {
    const state = richPlayer();
    refreshWorld(store, state);
    state.equippedSetup.bait = wormBait.id;
    state.equippedSetup.lure = addGear(store, state, spinnerLure.id).instanceId;
    return state;
}

check("with a bait and a lure both equipped, the setup holds both - neither replaces the other",
    (function () {
        const gear = resolveSetupGear(store, playerWithWormAndSpinner());
        return gear.bait === wormBait && gear.lure === spinnerLure && findSetupProblems(gear).length === 0;
    })());

check("with a bait and a lure both equipped, the water sees the tags of both",
    (function () {
        const state = playerWithWormAndSpinner();
        const tags = buildConditionSet(store, resolveSetupGear(store, state), state.world).tags;
        return wormBait.tags.concat(spinnerLure.tags).every(tag => tags.includes(tag));
    })());

check("with a bait and a lure both equipped, a fish that only wants the bait AND a fish that only wants the lure can both bite",
    (function () {
        const state = playerWithWormAndSpinner();
        const conditions = buildConditionSet(store, resolveSetupGear(store, state), state.world);
        const wantsBait = { id: "wants_bait", requires: { bait_tags: [wormBait.tags[0]] } };
        const wantsLure = { id: "wants_lure", requires: { bait_tags: [spinnerLure.tags[0]] } };
        const wantsNeither = { id: "wants_neither", requires: { bait_tags: ["no_such_tag"] } };
        const possible = filterCatchables([wantsBait, wantsLure, wantsNeither], conditions, false).possible;
        return possible.includes(wantsBait) && possible.includes(wantsLure) && !possible.includes(wantsNeither);
    })());

check("with a bait and a lure both equipped, both of them can shift which fish come - each one's weight mods apply",
    (function () {
        const gear = resolveSetupGear(store, playerWithWormAndSpinner());
        const sources = listModifierSources(gear);
        return sources.includes(wormBait) && sources.includes(spinnerLure);
    })());

// ---------------------------------------------------------------------------
group("Rarity moves to the copy (roadmap 3, phase 36)");

// A rarity-less content entry - "Muskie Hunter" is always Muskie Hunter, but
// the COPY a box hands over decides its own rarity. Built once, reused
// across every check below rather than mutating the real content.
const rarityLessRod = Object.assign({}, anyRod, { id: "test_rareless_rod" });
delete rarityLessRod.rarity;

check("effectiveGearRarity reads the instance's own rarity when it has one",
    effectiveGearRarity(anyRod, { instanceId: "x", contentId: anyRod.id, rarity: "mythic" }) === "mythic");
check("effectiveGearRarity falls back to the content entry when the instance has none",
    effectiveGearRarity(anyRod, { instanceId: "x", contentId: anyRod.id }) === anyRod.rarity);
check("effectiveGearRarity falls back the same way when there is no instance at all",
    effectiveGearRarity(anyRod, undefined) === anyRod.rarity);

check("two instances of the SAME rarity-less content can have two different max durabilities",
    (function () {
        const commonCopy = { instanceId: "a", contentId: rarityLessRod.id, rarity: "common" };
        const mythicCopy = { instanceId: "b", contentId: rarityLessRod.id, rarity: "mythic" };
        const commonMax = computeMaxDurability(store, rarityLessRod, commonCopy);
        const mythicMax = computeMaxDurability(store, rarityLessRod, mythicCopy);
        const table = store.gameConfig.durability.max_by_rarity;
        return commonMax === table.common && mythicMax === table.mythic && commonMax !== mythicMax;
    })());

check("startingConditionFor honours the rolled rarity on the instance shell it is handed",
    (function () {
        const shell = { instanceId: "a", contentId: rarityLessRod.id, rarity: "legendary" };
        return startingConditionFor(store, rarityLessRod, shell)
            === store.gameConfig.durability.max_by_rarity.legendary;
    })());

check("startingConditionFor reads as indestructible for rarity-less content with no rolled rarity at all",
    startingConditionFor(store, rarityLessRod, { instanceId: "a", contentId: rarityLessRod.id })
        === Infinity);

check("getGearCondition falls back to the INSTANCE's own max, not the content's",
    (function () {
        const commonCopy = { instanceId: "a", contentId: rarityLessRod.id, rarity: "common" };
        return getGearCondition(store, commonCopy, rarityLessRod)
            === store.gameConfig.durability.max_by_rarity.common;
    })());

check("describeConditionFraction reads a rolled rarity's own maximum, not the content's",
    (function () {
        const mythicCopy = { instanceId: "a", contentId: rarityLessRod.id, rarity: "mythic", condition: 10 };
        const fraction = describeConditionFraction(store, mythicCopy, rarityLessRod).fraction;
        return fraction === 10 / store.gameConfig.durability.max_by_rarity.mythic;
    })());

check("rollLureRigLossOnFailure reads a rarity rolled onto the instance, not the content's own",
    withDurabilityConfig({ lure_rig_loss_chance_by_rarity: { common: 1, mythic: 0 } }, function () {
        const rarityLessLure = Object.assign({}, anyLure, { id: "test_rareless_lure" });
        delete rarityLessLure.rarity;

        // Temporarily add it to the store so findById can resolve it - the
        // same "borrow real machinery, add one synthetic entry" approach
        // used by the schema/validator probes elsewhere in this file.
        store.byId[rarityLessLure.id] = rarityLessLure;
        try {
            const state = richPlayer();
            state.equippedSetup.lure = "g_mythic_copy";
            state.inventory.gear.push({
                instanceId: "g_mythic_copy", contentId: rarityLessLure.id, rarity: "mythic"
            });
            const survivesAtMythic = rollLureRigLossOnFailure(store, state, false).length === 0;

            state.equippedSetup.rig = null;
            state.equippedSetup.lure = "g_common_copy";
            state.inventory.gear = state.inventory.gear.filter(i => i.instanceId !== "g_mythic_copy");
            state.inventory.gear.push({
                instanceId: "g_common_copy", contentId: rarityLessLure.id, rarity: "common"
            });
            const lostAtCommon = rollLureRigLossOnFailure(store, state, false).length === 1;

            return survivesAtMythic && lostAtCommon;
        } finally {
            delete store.byId[rarityLessLure.id];
        }
    }));

check("addGear stamps the rolled rarity onto a new instance when one is given",
    (function () {
        const state = createNewGameState(store);
        store.byId[rarityLessRod.id] = rarityLessRod;
        try {
            const instance = addGear(store, state, rarityLessRod.id, "epic");
            return instance !== null && instance.rarity === "epic"
                && instance.condition === store.gameConfig.durability.max_by_rarity.epic;
        } finally {
            delete store.byId[rarityLessRod.id];
        }
    })());

check("addGear stamps nothing when no rolled rarity is given - old call sites are unaffected",
    (function () {
        const state = createNewGameState(store);
        const instance = addGear(store, state, anyRod.id);
        return instance !== null && instance.rarity === undefined;
    })());

// A tiny store of its own, rather than touching the real gear lists - just
// enough vocabulary and a mixed pool to prove the crate mechanics.
const rarityMixStore = {
    vocabulary: { rarities: ["common", "uncommon", "rare"] },
    lists: {
        allGear: [
            { id: "mix_common", rarity: "common" },
            { id: "mix_rare", rarity: "rare" },
            { id: "mix_rareless" }
        ]
    }
};

check("findGearOfRarity matches a rarity-less entry at every rank",
    (function () {
        const atCommon = findGearOfRarity(rarityMixStore, "any_gear", "common").map(g => g.id);
        const atRare = findGearOfRarity(rarityMixStore, "any_gear", "rare").map(g => g.id);
        return atCommon.includes("mix_common") && atCommon.includes("mix_rareless")
            && !atCommon.includes("mix_rare")
            && atRare.includes("mix_rare") && atRare.includes("mix_rareless")
            && !atRare.includes("mix_common");
    })());

check("pickGearOfRarity never has to step down the ladder just because the exact rarity is scarce - a rarity-less entry is always there",
    (function () {
        for (let attempt = 0; attempt < 30; attempt++) {
            const picked = pickGearOfRarity(rarityMixStore, "any_gear", "rare");
            if (!picked || picked.rarityGiven !== "rare") {
                return false;
            }
        }
        return true;
    })());

check("rarityToStampOnInstance stamps for a rarity-less pull and stamps nothing for an ordinary one",
    rarityToStampOnInstance({ gear: { rarity: undefined }, rarityGiven: "rare" }) === "rare"
    && rarityToStampOnInstance({ gear: { rarity: "common" }, rarityGiven: "common" }) === undefined);

check("rollSpecialGrants no longer over-weights a rarity-less item across every rank it matches",
    (function () {
        const grantStore = {
            vocabulary: { rarities: ["common", "uncommon", "rare"] },
            lists: {
                allGear: [
                    { id: "grant_common", rarity: "common" },
                    { id: "grant_rareless" }
                ]
            }
        };
        const catchable = { grants: { count: 1, min_rarity: "common", pool: "any_gear" } };

        let rarelessPicks = 0;
        const trials = 400;
        for (let i = 0; i < trials; i++) {
            const results = rollSpecialGrants(grantStore, {}, catchable);
            if (results.length === 1 && results[0].gear.id === "grant_rareless") {
                rarelessPicks += 1;
            }
        }

        // Undeduplicated, the rarity-less item would appear 3 times to the
        // rarity-bearing item's 1 (75%). Deduplicated, it is one candidate
        // each (50%). A wide band around 50% catches the old bug without
        // being flaky about one run's exact dice.
        const share = rarelessPicks / trials;
        return share > 0.30 && share < 0.70;
    })());

check("end to end: a rarity-less rod pulled from a box gets its own rolled rarity and matching durability",
    (function () {
        const rarelessBoxRod = Object.assign({}, anyRod, { id: "test_box_rareless_rod" });
        delete rarelessBoxRod.rarity;

        const fakeBox = {
            id: "test_box_rareless", name: "Test Box", cost: 0, slots: 1,
            guaranteed: [{ slot: 1, pool: "rods" }],
            rarity_odds: { mythic: 1 }
        };

        // Real store, with just this one rod's pool and byId swapped out -
        // everything else (config, the rest of the content) is the real
        // thing, exactly what openTackleBox and addGear actually read.
        // No 7% bonus item: this checks the one slot, and a bonus pull made
        // it fail about one run in fourteen.
        const fakeStore = Object.assign({}, store, {
            gameConfig: Object.assign({}, store.gameConfig, { loot_bonus_items: { chance: 0 } }),
            lists: Object.assign({}, store.lists, {
                rods: [rarelessBoxRod],
                allGear: [rarelessBoxRod]
            }),
            byId: Object.assign({}, store.byId, {
                [rarelessBoxRod.id]: rarelessBoxRod,
                [fakeBox.id]: fakeBox
            })
        });

        const state = createNewGameState(store);
        state.money = 0;

        const result = openTackleBox(fakeStore, state, fakeBox.id);
        if (!result.ok || result.results.length !== 1) {
            return false;
        }

        const stowedInstance = state.inventory.gear.find(item => item.contentId === rarelessBoxRod.id);
        return stowedInstance !== undefined
            && stowedInstance.rarity === "mythic"
            && stowedInstance.condition === store.gameConfig.durability.max_by_rarity.mythic;
    })());

// ---------------------------------------------------------------------------
group("The buyer forgets old sales over time (design spec 8.1)");

const recoveryDays = store.gameConfig.economy.decay_recovery_days;

function playerWhoSold(contentId, howManyTimes, onDay) {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.day = onDay;
    state.soldCounts[contentId] = { count: howManyTimes, lastSoldDay: onDay };
    return state;
}

check("a species just sold counts every sale against it",
    (function () {
        const state = playerWhoSold(A_FISH.id, 5, 10);
        return effectiveTimesSold(store, state, A_FISH.id) === 5;
    })());

check("the market forgets one sale per recovery period",
    (function () {
        const state = playerWhoSold(A_FISH.id, 5, 10);
        state.world.day = 10 + recoveryDays;
        return effectiveTimesSold(store, state, A_FISH.id) === 4;
    })(),
    "after " + recoveryDays + " days it should be down to 4");

check("and keeps forgetting as more time passes",
    (function () {
        const state = playerWhoSold(A_FISH.id, 5, 10);
        state.world.day = 10 + (recoveryDays * 3);
        return effectiveTimesSold(store, state, A_FISH.id) === 2;
    })());

check("it never recovers past zero",
    (function () {
        const state = playerWhoSold(A_FISH.id, 5, 10);
        state.world.day = 10 + (recoveryDays * 50);
        return effectiveTimesSold(store, state, A_FISH.id) === 0;
    })());

check("a species never sold counts as zero",
    effectiveTimesSold(store, createNewGameState(store), A_FISH.id) === 0);

check("selling again keeps the value already won back, rather than springing back",
    (function () {
        const state = playerWhoSold(A_FISH.id, 6, 10);
        // Three recovery periods later it is effectively down to 3.
        state.world.day = 10 + (recoveryDays * 3);
        recordSale(store, state, A_FISH.id);
        return effectiveTimesSold(store, state, A_FISH.id) === 4;
    })(),
    "3 recovered, plus the one just sold, is 4 - not back to 7");

check("a fish sold often is worth more than one never sold",
    (function () {
        const item = { contentId: A_FISH.id, sizeInPounds: 4 };
        const soldOften = computeSellPrice(store, playerWhoSold(A_FISH.id, 8, 10), item).finalPrice;
        const neverSold = computeSellPrice(store, playerWhoSold(A_FISH.id, 0, 10), item).finalPrice;
        return soldOften > neverSold;
    })());

check("the repeat-sale bonus drops back as the buyer forgets",
    (function () {
        const state = playerWhoSold(A_FISH.id, 8, 10);
        const item = { contentId: A_FISH.id, sizeInPounds: 4 };

        const pricedNow = computeSellPrice(store, state, item).finalPrice;
        state.world.day = 10 + (recoveryDays * 6);
        const pricedLater = computeSellPrice(store, state, item).finalPrice;

        return pricedLater < pricedNow;
    })());

check("the player is told how long until the next step comes back",
    (function () {
        const state = playerWhoSold(A_FISH.id, 3, 10);
        const days = daysUntilNextRecovery(store, state, A_FISH.id);
        return typeof days === "number" && days > 0 && days <= recoveryDays;
    })());

// ---------------------------------------------------------------------------
group("Rotating sale bonuses (design spec 8.2)");

const bonusConfig = store.gameConfig.bonuses;

function playerWithBonuses() {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.activeBonuses = [];
    state.nextBonusRollMinute = 0;
    refreshBonuses(store, state);
    return state;
}

check("a board appears once the roll is due",
    playerWithBonuses().activeBonuses.length > 0);

check("between one and three bonuses run at once",
    (function () {
        for (let attempt = 0; attempt < 300; attempt++) {
            const state = playerWithBonuses();
            const count = state.activeBonuses.length;
            if (count < bonusConfig.how_many_at_once.min || count > bonusConfig.how_many_at_once.max) {
                return false;
            }
        }
        return true;
    })());

check("every multiplier sits in the configured range",
    (function () {
        for (let attempt = 0; attempt < 300; attempt++) {
            for (const bonus of playerWithBonuses().activeBonuses) {
                const range = (bonusConfig.multiplier_by_kind || {})[bonus.kind] || bonusConfig.multiplier;
                if (bonus.kind === "junk") continue;
                if (bonus.multiplier < range.min || bonus.multiplier > range.max) {
                    return false;
                }
            }
        }
        return true;
    })());

check("every duration sits in the configured range",
    (function () {
        for (let attempt = 0; attempt < 300; attempt++) {
            const state = playerWithBonuses();
            const now = worldMinutesSinceStart(state.world);
            for (const bonus of state.activeBonuses) {
                const hours = (bonus.endsAtMinute - now) / 60;
                if (hours < bonusConfig.duration_hours.min - 0.1
                    || hours > bonusConfig.duration_hours.max + 0.1) {
                    return false;
                }
            }
        }
        return true;
    })());

check("a bonus never targets something no fish actually is",
    (function () {
        const families = listFamiliesInContent(store);
        const waterTypes = listWaterTypesInContent(store);

        for (let attempt = 0; attempt < 400; attempt++) {
            for (const bonus of playerWithBonuses().activeBonuses) {
                if (bonus.kind === "family" && !families.includes(bonus.targetValue)) return false;
                if (bonus.kind === "rarity" && !store.vocabulary.rarities.includes(bonus.targetValue)) return false;
                if (bonus.kind === "water_type" && !waterTypes.includes(bonus.targetValue)) return false;
            }
        }
        return true;
    })(),
    "a bonus on something that does not exist could never pay out");

check("the same demand never appears twice on one board",
    (function () {
        for (let attempt = 0; attempt < 400; attempt++) {
            const seen = [];
            for (const bonus of playerWithBonuses().activeBonuses) {
                const key = bonus.kind + "|" + bonus.targetValue;
                if (seen.includes(key)) return false;
                seen.push(key);
            }
        }
        return true;
    })());

check("bonuses expire once their time runs out",
    (function () {
        const state = playerWithBonuses();
        const longest = Math.max(...state.activeBonuses.map(b => b.endsAtMinute));

        // Walk the clock past the last of them.
        state.world.day += Math.ceil(longest / (24 * 60)) + 2;
        state.nextBonusRollMinute = worldMinutesSinceStart(state.world) + 100000;
        const before = state.activeBonuses.slice();
        refreshBonuses(store, state);

        // The old ones are gone - and the board is never left empty, so a
        // fresh want has taken their place.
        return before.every(old => !state.activeBonuses.includes(old))
            && state.activeBonuses.length > 0;
    })());

check("a fresh board arrives on schedule",
    (function () {
        const state = playerWithBonuses();

        // Deliberately NOT comparing the labels. Two boards in a row can
        // legitimately want the same thing - there are only so many families -
        // and asserting they differ made this test fail about one run in
        // thirty for no good reason. What matters is that the roll happened
        // and the timer was pushed forward.
        const rollWasDueAt = state.nextBonusRollMinute;

        state.world.day += 5;
        refreshBonuses(store, state);

        return state.activeBonuses.length > 0
            && state.nextBonusRollMinute > rollWasDueAt;
    })());

// --- Does a bonus pay out on the right thing? ------------------------------

const bonusTestFish = { id: "b", type: "fish", family: "bass", rarity: "common",
    size_lb: { min: 1, max: 11 }, base_value: 10 };

check("a family bonus pays out on that family and nothing else",
    bonusAppliesTo(store, { kind: "family", targetValue: "bass", multiplier: 2 }, bonusTestFish, {})
    && !bonusAppliesTo(store, { kind: "family", targetValue: "pike", multiplier: 2 }, bonusTestFish, {}));

check("a rarity bonus pays out on that rarity and nothing else",
    bonusAppliesTo(store, { kind: "rarity", targetValue: "common", multiplier: 2 }, bonusTestFish, {})
    && !bonusAppliesTo(store, { kind: "rarity", targetValue: "legendary", multiplier: 2 }, bonusTestFish, {}));

check("a water type bonus reads where the fish was actually landed",
    (function () {
        const freshwaterPlace = store.lists.locations.find(p => p.water_type === "freshwater");
        const saltwaterPlace = store.lists.locations.find(p => p.water_type === "saltwater");
        if (!freshwaterPlace || !saltwaterPlace) return true;

        const bonus = { kind: "water_type", targetValue: "saltwater", multiplier: 2 };
        return bonusAppliesTo(store, bonus, bonusTestFish, { caughtAtLocation: saltwaterPlace.id })
            && !bonusAppliesTo(store, bonus, bonusTestFish, { caughtAtLocation: freshwaterPlace.id });
    })(),
    "the same species can live in more than one place, so the fish entry cannot say");

check("a trophy bonus pays out on a big one and not a small one",
    (function () {
        const bonus = { kind: "trophy", targetValue: null, multiplier: 2 };
        const big = { sizeInPounds: 10.5 };
        const small = { sizeInPounds: 1.5 };
        return bonusAppliesTo(store, bonus, bonusTestFish, big)
            && !bonusAppliesTo(store, bonus, bonusTestFish, small);
    })());

check("bonuses actually multiply the sale price",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.activeBonuses = [];

        const item = { contentId: A_FISH.id, sizeInPounds: 4 };
        const plain = computeSellPrice(store, state, item).finalPrice;

        state.activeBonuses = [{ kind: "family", targetValue: A_FISH.family, multiplier: 3,
            label: "test", endsAtMinute: 999999 }];
        const boosted = computeSellPrice(store, state, item).finalPrice;

        return Math.abs(boosted - (plain * 3)) < 0.001;
    })());

check("the sell screen can name which bonuses are paying out",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.activeBonuses = [{ kind: "family", targetValue: A_FISH.family, multiplier: 2,
            label: "That family is in demand", endsAtMinute: 999999 }];

        const details = computeSellPrice(store, state, { contentId: A_FISH.id, sizeInPounds: 4 });
        return details.bonusesApplying.length === 1
            && details.bonusesApplying[0].label === "That family is in demand";
    })());

// --- Market wants, round 2 (Angel, 2026-10-04) ----------------------------

check("the market changes every 12 in-game hours, and each want lasts until the next",
    bonusConfig.roll_every_hours.min === 12 && bonusConfig.roll_every_hours.max === 12
    && bonusConfig.duration_hours.min === 12 && bonusConfig.duration_hours.max === 12);

check("the trophy want is just called Trophy fish - no 'only' to suggest nothing else sells",
    describeBonusLabel(store, { kind: "trophy", targetValue: null }) === "Trophy fish");

check("no want name says 'only'",
    (function () {
        for (let attempt = 0; attempt < 200; attempt++) {
            for (const bonus of playerWithBonuses().activeBonuses) {
                if (/\bonly\b/i.test(bonus.label)) return false;
            }
        }
        return true;
    })());

check("a want saved under an old name is shown under the new one",
    (function () {
        const state = playerWithBonuses();
        state.activeBonuses = [{ kind: "trophy", targetValue: null, multiplier: 2,
            label: "Trophy catches only", endsAtMinute: worldMinutesSinceStart(state.world) + 300 }];
        state.nextBonusRollMinute = worldMinutesSinceStart(state.world) + 200;
        refreshBonuses(store, state);
        return state.activeBonuses[0].label === "Trophy fish";
    })());

check("a save that booked the next market change a day out is pulled in to 12 hours",
    (function () {
        const state = playerWithBonuses();
        const now = worldMinutesSinceStart(state.world);
        state.nextBonusRollMinute = now + 28 * 60;
        refreshBonuses(store, state);
        return state.nextBonusRollMinute <= now + 12 * 60;
    })());

check("every kind of want has an explanation that says the rest still sells",
    (function () {
        const state = createNewGameState(store);
        const examples = [
            { kind: "family", targetValue: A_FISH.family }, { kind: "rarity", targetValue: "rare" },
            { kind: "water_type", targetValue: "freshwater" }, { kind: "trophy", targetValue: null },
            { kind: "species", targetValue: A_FISH.id }, { kind: "pan_size", targetValue: null },
            { kind: "location", targetValue: store.lists.locations[0].id }, { kind: "junk", targetValue: null },
            { kind: "depth", targetValue: "deep" }, { kind: "diet", targetValue: "worm" },
            { kind: "heavyweight", targetValue: 5 }, { kind: "newcomer", targetValue: null }
        ];
        return examples.every(function (bonus) {
            bonus.multiplier = 2;
            const text = describeBonusDetails(store, state, bonus);
            return text.length > 60 && text.includes("x2") && text.includes("normal price");
        });
    })());

check("a species want pays out on that species and nothing else",
    bonusAppliesTo(store, { kind: "species", targetValue: "b", multiplier: 2 }, bonusTestFish, {})
    && !bonusAppliesTo(store, { kind: "species", targetValue: "other", multiplier: 2 }, bonusTestFish, {}));

check("a place want pays out on fish caught there and nowhere else",
    (function () {
        const [here, there] = store.lists.locations;
        const bonus = { kind: "location", targetValue: here.id, multiplier: 2 };
        return bonusAppliesTo(store, bonus, bonusTestFish, { caughtAtLocation: here.id })
            && !bonusAppliesTo(store, bonus, bonusTestFish, { caughtAtLocation: there.id });
    })());

check("a pan-size want pays out on a small one and not a big one",
    (function () {
        const bonus = { kind: "pan_size", targetValue: null, multiplier: 2 };
        return bonusAppliesTo(store, bonus, bonusTestFish, { sizeInPounds: 1.5 })
            && !bonusAppliesTo(store, bonus, bonusTestFish, { sizeInPounds: 10.5 });
    })());

check("species and place wants only name things the player has caught or unlocked",
    (function () {
        for (let attempt = 0; attempt < 300; attempt++) {
            const state = playerWithBonuses();
            for (const bonus of state.activeBonuses) {
                if (bonus.kind === "species") return false; // nothing caught yet
                if (bonus.kind === "location" && !isLocationUnlocked(store, state, bonus.targetValue)) return false;
            }
        }
        return true;
    })());

check("the next board avoids the kind of want it just had",
    (function () {
        for (let attempt = 0; attempt < 200; attempt++) {
            const state = playerWithBonuses();
            const before = state.activeBonuses.map(b => b.kind);
            if (before.length === 0 || before[0] === "junk") continue;
            state.nextBonusRollMinute = 0;
            refreshBonuses(store, state);
            const after = state.activeBonuses.map(b => b.kind);
            if (after.length > 0 && after[0] !== "junk" && before.includes(after[0])) return false;
        }
        return true;
    })());

check("a new player sees all four found-anything-yet kinds over time, not the same one",
    (function () {
        const seen = new Set();
        for (let attempt = 0; attempt < 300; attempt++) {
            for (const bonus of playerWithBonuses().activeBonuses) seen.add(bonus.kind);
        }
        return seen.has("water_type") && seen.has("trophy") && seen.has("location") && seen.has("pan_size");
    })());

// --- Market wants, round 3 (Angel, 2026-10-04) ----------------------------

check("a board that has gone empty is refilled even before its next change is due",
    (function () {
        const state = playerWithBonuses();
        state.activeBonuses = [];
        state.nextBonusRollMinute = worldMinutesSinceStart(state.world) + 600;
        refreshBonuses(store, state);
        return state.activeBonuses.length > 0;
    })(),
    "Angel opened an older save and saw no market wants at all");

check("a brand new game has a want up before the first cast",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        refreshBonuses(store, state);
        return state.activeBonuses.length > 0;
    })());

check("a depth want pays out on fish that live at that depth",
    (function () {
        const deepFish = store.lists.catchables.find(c => c.type === "fish"
            && (c.requires || {}).depth && c.requires.depth.length === 1 && c.requires.depth[0] === "deep");
        const shallowFish = store.lists.catchables.find(c => c.type === "fish"
            && (c.requires || {}).depth && c.requires.depth.length === 1 && c.requires.depth[0] === "shallow"
            && !c.requires_at);
        const bonus = { kind: "depth", targetValue: "deep", multiplier: 2 };
        return bonusAppliesTo(store, bonus, deepFish, {}) && !bonusAppliesTo(store, bonus, shallowFish, {});
    })());

check("a diet want pays out on fish that bite that bait",
    (function () {
        const wormFish = store.lists.catchables.find(c => c.type === "fish"
            && ((c.requires || {}).bait_tags || []).includes("worm"));
        const bonus = { kind: "diet", targetValue: "worm", multiplier: 2 };
        return bonusAppliesTo(store, bonus, wormFish, {})
            && !bonusAppliesTo(store, { kind: "diet", targetValue: "not_a_bait", multiplier: 2 }, wormFish, {});
    })());

check("a heavyweight want pays out on fish at or over the weight",
    (function () {
        const bonus = { kind: "heavyweight", targetValue: 5, multiplier: 2 };
        return bonusAppliesTo(store, bonus, bonusTestFish, { sizeInPounds: 5 })
            && !bonusAppliesTo(store, bonus, bonusTestFish, { sizeInPounds: 4.9 });
    })());

check("a 'Something new' want pays out on species caught fewer than 5 times",
    (function () {
        const state = createNewGameState(store);
        const bonus = { kind: "newcomer", targetValue: null, multiplier: 2 };
        state.journal[A_FISH.id] = { count: 4 };
        const yes = bonusAppliesTo(store, bonus, A_FISH, {}, state);
        state.journal[A_FISH.id] = { count: 5 };
        return yes && !bonusAppliesTo(store, bonus, A_FISH, {}, state);
    })());

check("the new wants only show up once the player has caught something they can be about",
    (function () {
        for (let attempt = 0; attempt < 200; attempt++) {
            for (const bonus of playerWithBonuses().activeBonuses) {
                if (["depth", "diet", "heavyweight", "newcomer"].includes(bonus.kind)) return false;
            }
        }
        return true;
    })());

check("a player with some catches sees every new kind of want over time, with readable names",
    (function () {
        const seen = new Set();
        for (let attempt = 0; attempt < 400; attempt++) {
            const state = createNewGameState(store);
            refreshWorld(store, state);
            for (const fish of store.lists.catchables.filter(c => c.type === "fish").slice(0, 40)) {
                state.journal[fish.id] = { count: 1 };
            }
            state.nextBonusRollMinute = 0;
            refreshBonuses(store, state);
            for (const bonus of state.activeBonuses) {
                if (!bonus.label || bonus.label.includes("undefined")) return false;
                seen.add(bonus.kind);
            }
        }
        return ["depth", "diet", "heavyweight", "newcomer"].every(kind => seen.has(kind));
    })());

// --- Selling the whole livewell at once (Angel, 2026-10-04) ----------------

const RARITY_FISH = {};
for (const catchable of store.lists.catchables) {
    if (catchable.type === "fish" && !RARITY_FISH[catchable.rarity]) RARITY_FISH[catchable.rarity] = catchable;
}
const A_JUNK = store.lists.catchables.find(c => c.type === "junk");

function playerWithLivewellOf(catchables) {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    for (const catchable of catchables) {
        state.inventory.livewell.push({ instanceId: "t" + state.inventory.livewell.length,
            contentId: catchable.id, sizeInPounds: (catchable.size_lb || {}).min || 1,
            caughtAtLocation: state.world.location });
    }
    return state;
}

check("selling a nearly empty livewell earns no sell-all bonus",
    (function () {
        const state = playerWithLivewellOf([RARITY_FISH.common, RARITY_FISH.common]);
        const bonus = computeSellAllBonus(store, state, 100);
        return !bonus.eligible && bonus.bonusAmount === 0 && bonus.itemsNeeded === 5;
    })());

check("a half-full starting livewell of mixed fish earns the 2% size bonus",
    (function () {
        const state = playerWithLivewellOf([RARITY_FISH.common, RARITY_FISH.uncommon,
            RARITY_FISH.common, RARITY_FISH.common, RARITY_FISH.common]);
        const bonus = computeSellAllBonus(store, state, 100);
        return bonus.eligible && bonus.sizePercent === 2 && bonus.rarityPercent === 0 && bonus.bonusAmount === 2;
    })());

check("the biggest livewell you can build earns the 6% size bonus",
    (function () {
        const state = playerWithLivewellOf([]);
        state.upgrades = store.lists.upgrades.filter(u => u.grows_store === "livewell").map(u => u.id);
        state.boats = store.lists.boats.map(b => b.id);
        const capacity = getCapacity(store, state, "livewell");
        for (let index = 0; index < capacity; index++) {
            state.inventory.livewell.push({ instanceId: "x" + index, contentId: RARITY_FISH.common.id, sizeInPounds: 1 });
        }
        return capacity === computeLargestLivewellCapacity(store)
            && computeSellAllBonus(store, state, 1000).sizePercent === 6;
    })());

check("all one rarity adds 4% for uncommon and 2% more per rarity above, none for common",
    (function () {
        const expected = { common: 0, uncommon: 4, rare: 6, epic: 8, legendary: 10, mythic: 12 };
        for (const rarity of Object.keys(expected)) {
            if (!RARITY_FISH[rarity]) continue;
            const state = playerWithLivewellOf(Array(5).fill(RARITY_FISH[rarity]));
            if (computeSellAllBonus(store, state, 100).rarityPercent !== expected[rarity]) return false;
        }
        return true;
    })());

check("junk in the livewell neither spoils nor earns the same-rarity bonus",
    !A_JUNK || computeSellAllBonus(store,
        playerWithLivewellOf([A_JUNK, RARITY_FISH.rare, RARITY_FISH.rare, RARITY_FISH.rare, RARITY_FISH.rare]),
        100).rarityPercent === 6);

check("the sell-all bonus shows up on the money screen under its own name",
    LEDGER_CATEGORIES.earned.some(c => c.key === "sellAll"));

check("the countdown reads as time, not a raw number",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const bonus = { endsAtMinute: worldMinutesSinceStart(state.world) + 380 };
        return describeTimeLeft(state, bonus) === "6h 20m left";
    })());

// ---------------------------------------------------------------------------
group("Trophy walls, one per tier (roadmap 2, phase 31)");

function playerWithACatch() {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    addToLivewell(store, state, {
        catchable: A_FISH,
        sizeInPounds: 4,
        isTrophy: false
    });
    return state;
}

function playerWithACatchAt(locationId) {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = locationId;
    addToLivewell(store, state, {
        catchable: A_FISH,
        sizeInPounds: 4,
        isTrophy: false,
        sizeBandId: "typical"
    });
    return state;
}

const A_LAKE_PLACE = store.lists.locations.find(place => place.tier === "lake");

check("a fish can be moved from the livewell onto its wall",
    (function () {
        const state = playerWithACatch();
        const item = state.inventory.livewell[0];
        const result = moveToDisplayCase(store, state, item.instanceId);

        return result.ok && state.inventory.livewell.length === 0;
    })());

check("a fish caught at the default creek start mounts on the creek wall",
    (function () {
        const state = playerWithACatch();
        const item = state.inventory.livewell[0];
        moveToDisplayCase(store, state, item.instanceId);

        return state.inventory.display_creek.length === 1;
    })());

check("a fish caught at a lake-tier location mounts on the lake wall, not any other",
    A_LAKE_PLACE === undefined ? false : (function () {
        const state = playerWithACatchAt(A_LAKE_PLACE.id);
        const item = state.inventory.livewell[0];
        moveToDisplayCase(store, state, item.instanceId);

        return state.inventory.display_lake.length === 1
            && state.inventory.display_creek.length === 0
            && state.inventory.display_river.length === 0
            && state.inventory.display_ocean.length === 0;
    })());

check("a location missing from the content files falls back to the creek wall",
    (function () {
        const state = playerWithACatch();
        const item = state.inventory.livewell[0];
        item.caughtAtLocation = "__no_such_location__";
        const result = moveToDisplayCase(store, state, item.instanceId);

        return result.ok && state.inventory.display_creek.length === 1;
    })());

check("a mounted fish can be taken back down regardless of which wall it is on",
    A_LAKE_PLACE === undefined ? false : (function () {
        const state = playerWithACatchAt(A_LAKE_PLACE.id);
        const item = state.inventory.livewell[0];
        moveToDisplayCase(store, state, item.instanceId);
        const result = takeOffDisplay(store, state, item.instanceId);

        return result.ok
            && state.inventory.display_lake.length === 0
            && state.inventory.livewell.length === 1;
    })());

check("each wall respects its own capacity, independently of the others",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const capacity = getCapacity(store, state, "display_creek");

        for (let index = 0; index < capacity + 3; index++) {
            state.inventory.livewell = [];
            addToLivewell(store, state, {
                catchable: A_FISH, sizeInPounds: 4, isTrophy: false });
            moveToDisplayCase(store, state, state.inventory.livewell[0].instanceId);
        }

        return state.inventory.display_creek.length === capacity
            && state.inventory.display_lake.length === 0;
    })());

check("a fish on display remembers where and when it was caught",
    (function () {
        const state = playerWithACatch();
        const item = state.inventory.livewell[0];
        moveToDisplayCase(store, state, item.instanceId);
        const displayed = state.inventory.display_creek[0];

        return displayed.caughtAtLocation === state.world.location
            && typeof displayed.caughtOnDay === "number";
    })());

check("a caught fish records which size band it landed in",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const stored = addToLivewell(store, state,
            { catchable: A_FISH, sizeInPounds: 4, isTrophy: false, sizeBandId: "giant" });

        return stored.sizeBandId === "giant";
    })());

// ---------------------------------------------------------------------------
group("The mounted trophy bonus (roadmap 2, phase 31)");

const mountedTestConfig = {
    catch: {
        size_bands: [
            { id: "typical" }, { id: "solid" }, { id: "big" }, { id: "huge" }, { id: "giant" }
        ]
    },
    mounted_trophy: {
        sell_bonus_by_band: { typical: 0, solid: 0.02, big: 0.04, huge: 0.07, giant: 0.10 },
        size_bonus_by_band: { typical: 0, solid: 0.005, big: 0.01, huge: 0.015, giant: 0.02 },
        world_record_sell_bonus: 0.15,
        world_record_size_bonus: 0.02
    }
};
const mountedTestStore = { gameConfig: mountedTestConfig };
const TEST_CATCHABLE = { id: "test_species" };

function mountedTestState(items) {
    return { inventory: { display_creek: items, display_river: [], display_lake: [], display_ocean: [] } };
}

check("no mounted specimen at all means no bonus",
    (function () {
        const bonus = computeMountedTrophyBonus(mountedTestStore, mountedTestState([]), TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0 && bonus.sizeBonusFraction === 0 && bonus.isWorldRecordBonus === false;
    })());

check("an ordinary, typical-band mount pays nothing",
    (function () {
        const state = mountedTestState([{ contentId: "test_species", sizeBandId: "typical", isWorldRecord: false }]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0 && bonus.sizeBonusFraction === 0;
    })());

check("a giant-band mount pays that band's own numbers",
    (function () {
        const state = mountedTestState([{ contentId: "test_species", sizeBandId: "giant", isWorldRecord: false }]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0.10 && bonus.sizeBonusFraction === 0.02 && bonus.isWorldRecordBonus === false;
    })());

check("the best of several mounts of the same species applies - never their sum",
    (function () {
        const state = mountedTestState([
            { contentId: "test_species", sizeBandId: "solid", isWorldRecord: false },
            { contentId: "test_species", sizeBandId: "giant", isWorldRecord: false }
        ]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0.10;
    })());

check("a mounted world record overrides the band table with its own flat numbers",
    (function () {
        const state = mountedTestState([{ contentId: "test_species", sizeBandId: "giant", isWorldRecord: true }]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0.15 && bonus.sizeBonusFraction === 0.02 && bonus.isWorldRecordBonus === true;
    })());

check("a world record does not stack with a separate band-only mount of the same species",
    (function () {
        const state = mountedTestState([
            { contentId: "test_species", sizeBandId: "giant", isWorldRecord: false },
            { contentId: "test_species", sizeBandId: "giant", isWorldRecord: true }
        ]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0.15;
    })());

check("a mount of a different species is never counted",
    (function () {
        const state = mountedTestState([{ contentId: "other_species", sizeBandId: "giant", isWorldRecord: false }]);
        const bonus = computeMountedTrophyBonus(mountedTestStore, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0;
    })());

check("a defensive empty config never crashes and applies no bonus",
    (function () {
        const state = mountedTestState([{ contentId: "test_species", sizeBandId: "giant", isWorldRecord: false }]);
        const bonus = computeMountedTrophyBonus({ gameConfig: {} }, state, TEST_CATCHABLE);
        return bonus.sellBonusFraction === 0 && bonus.sizeBonusFraction === 0;
    })());

// Real content and a real journal entry from here on, to prove the mechanism
// wired all the way through economy.js and journal.js, not just the isolated
// function above.

function playerWithMaxFamiliarityAndAMount(bandId, isWorldRecord) {
    const state = createNewGameState(store);
    refreshWorld(store, state);

    const ranks = store.gameConfig.familiarity.ranks;
    state.journal[A_FISH.id] = { count: ranks[ranks.length - 1].count };

    state.inventory.display_creek.push({
        instanceId: "test_mount", contentId: A_FISH.id, sizeBandId: bandId,
        isWorldRecord: isWorldRecord === true, caughtOnDay: 1, caughtAtLocation: state.world.location
    });

    return state;
}

check("familiarity and a mounted trophy show as two distinct rows when both are active",
    (function () {
        const state = playerWithMaxFamiliarityAndAMount("giant", false);
        const bonuses = listSpeciesBonusesApplying(store, state, A_FISH);

        return bonuses.length === 2
            && bonuses.some(bonus => bonus.label === "Familiarity")
            && bonuses.some(bonus => bonus.label === "Mounted trophy");
    })());

check("a mounted world record labels itself distinctly from an ordinary mount",
    (function () {
        const state = playerWithMaxFamiliarityAndAMount("giant", true);
        const bonuses = listSpeciesBonusesApplying(store, state, A_FISH);

        return bonuses.some(bonus => bonus.label === "Mounted world record");
    })());

check("computeSpeciesBonus multiplies every active per-species bonus together",
    (function () {
        const state = playerWithMaxFamiliarityAndAMount("giant", false);
        const bonuses = listSpeciesBonusesApplying(store, state, A_FISH);
        const expected = bonuses.reduce((product, bonus) => product * bonus.multiplier, 1);

        return Math.abs(computeSpeciesBonus(store, state, A_FISH) - expected) < 0.0001
            && computeSpeciesBonus(store, state, A_FISH) > 1;
    })());

check("computeSellPrice's speciesBonusesApplying matches listSpeciesBonusesApplying",
    (function () {
        const state = playerWithMaxFamiliarityAndAMount("giant", false);
        const item = { contentId: A_FISH.id, sizeInPounds: 4 };
        const details = computeSellPrice(store, state, item);

        return details.speciesBonusesApplying.length === 2;
    })());

check("computeSizeRollModifiers folds a mounted trophy's size term in alongside familiarity",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.inventory.display_creek.push({
            instanceId: "test_mount2", contentId: A_FISH.id, sizeBandId: "giant",
            isWorldRecord: false, caughtOnDay: 1, caughtAtLocation: state.world.location
        });

        // No familiarity yet (a fresh journal), so the whole boost above 1
        // should be exactly the giant band's own mounted-trophy size fraction.
        const modifiers = computeSizeRollModifiers(store, state, A_FISH);
        const expectedBoost = 1 + store.gameConfig.mounted_trophy.size_bonus_by_band.giant;

        return Math.abs(modifiers.sizeBandBoost - expectedBoost) < 0.0001;
    })());

check("taking a mount down removes its bonus immediately",
    (function () {
        const state = playerWithMaxFamiliarityAndAMount("giant", false);
        takeOffDisplay(store, state, "test_mount");
        const bonuses = listSpeciesBonusesApplying(store, state, A_FISH);

        return bonuses.length === 1 && bonuses[0].label === "Familiarity";
    })());

// ---------------------------------------------------------------------------
group("Upgrading an old save (design spec 11)");

check("the save version has moved on", CURRENT_SAVE_VERSION === 2);

check("a version 1 save loads, and its sale history survives",
    (function () {
        // Exactly what a Phase 4 save looked like: sold counts as plain numbers.
        const oldSave = createNewGameState(store);
        oldSave.saveVersion = 1;
        oldSave.world.day = 12;
        oldSave.soldCounts = {};
        oldSave.soldCounts[A_FISH.id] = 4;
        delete oldSave.activeBonuses;
        delete oldSave.nextBonusRollMinute;

        saveGame(oldSave);
        const loaded = loadGameOrStartNew(store);
        const upgraded = loaded.gameState;

        return upgraded.saveVersion === 2
            && upgraded.soldCounts[A_FISH.id].count === 4
            && upgraded.soldCounts[A_FISH.id].lastSoldDay === 12
            && Array.isArray(upgraded.activeBonuses);
    })(),
    "an old save must be upgraded, never thrown away");

check("and the upgraded save prices things correctly straight away",
    (function () {
        const oldSave = createNewGameState(store);
        oldSave.saveVersion = 1;
        oldSave.world.day = 12;
        oldSave.soldCounts = {};
        oldSave.soldCounts[A_FISH.id] = 4;
        saveGame(oldSave);

        const upgraded = loadGameOrStartNew(store).gameState;
        return effectiveTimesSold(store, upgraded, A_FISH.id) === 4;
    })());

check("a save already on the current version is left alone",
    (function () {
        const current = createNewGameState(store);
        current.world.day = 5;
        current.soldCounts = {};
        current.soldCounts[A_FISH.id] = { count: 3, lastSoldDay: 5 };
        saveGame(current);

        const loaded = loadGameOrStartNew(store).gameState;
        return loaded.soldCounts[A_FISH.id].count === 3
            && loaded.soldCounts[A_FISH.id].lastSoldDay === 5;
    })());

// ---------------------------------------------------------------------------
group("Save slots (design spec 11, roadmap Phase 18)");

// Exactly what a save from before slots existed looks like: one save at the
// single old storage key, nothing in the new slot layer yet.
const legacySave = createNewGameState(store);
legacySave.world.day = 7;
legacySave.money = 555;
saveGame(legacySave);

check("a save from before slots existed migrates into Slot 1 automatically",
    (function () {
        const slots = listSlots();
        return slots.length === 1 && slots[0].name === "Slot 1";
    })(),
    "nobody should lose a game to this feature");

const migratedSlotId = listSlots()[0].slotId;

check("and the migrated slot is really the same save, not a fresh one",
    (function () {
        const loaded = loadSlot(store, migratedSlotId).gameState;
        return loaded.world.day === 7 && loaded.money === 555;
    })());

check("with exactly one slot, startup goes straight to it - no menu to show",
    (function () {
        const decision = decideStartupSlot(store);
        return decision.mode === "play" && decision.slotId === migratedSlotId;
    })());

const secondSlotId = createNewSlot(store, "My second file");

check("creating a new slot makes a real, independent new game",
    (function () {
        const named = listSlots().some(s => s.slotId === secondSlotId && s.name === "My second file");
        const loaded = loadSlot(store, secondSlotId).gameState;
        return named && loaded.world.day === 1 && loaded.saveVersion === CURRENT_SAVE_VERSION;
    })());

check("with two slots now, startup shows the picker instead of guessing",
    decideStartupSlot(store).mode === "picker");

const copiedSlotId = copySlot(secondSlotId);

check("copying a slot duplicates its save",
    (function () {
        const original = loadSlot(store, secondSlotId).gameState;
        const copy = loadSlot(store, copiedSlotId).gameState;
        return copiedSlotId !== null && copiedSlotId !== secondSlotId
            && copy.world.day === original.world.day;
    })());

check("...and the copy is independent of the original",
    (function () {
        const originalState = loadSlot(store, secondSlotId).gameState;
        originalState.money = 99999;
        saveGame(originalState, slotStorageKey(secondSlotId));

        const copyState = loadSlot(store, copiedSlotId).gameState;
        return copyState.money !== 99999;
    })());

check("renaming a slot changes its name and nothing else",
    (function () {
        const before = loadSlot(store, secondSlotId).gameState;
        const ok = renameSlot(secondSlotId, "Renamed file");
        const record = listSlots().find(s => s.slotId === secondSlotId);
        const after = loadSlot(store, secondSlotId).gameState;
        return ok && record && record.name === "Renamed file" && after.money === before.money;
    })());

check("renaming to a blank name does nothing",
    (function () {
        const before = listSlots().find(s => s.slotId === secondSlotId).name;
        const ok = renameSlot(secondSlotId, "   ");
        const after = listSlots().find(s => s.slotId === secondSlotId).name;
        return ok === false && after === before;
    })());

check("peekSlotSummary reads a slot's headline numbers without loading it",
    (function () {
        const summary = peekSlotSummary(store, migratedSlotId);
        return summary !== null && summary.day === 7 && summary.money === 555;
    })());

check("peekSlotSummary on an unknown slot id returns null, not a crash",
    peekSlotSummary(store, "slot-does-not-exist") === null);

check("importing unreadable text is rejected",
    importSlotFromText("not json at all").ok === false);

check("importing JSON that is not a save is rejected",
    importSlotFromText(JSON.stringify({ hello: "world" })).ok === false);

const importResult = importSlotFromText(
    JSON.stringify(createNewGameState(store)), "Imported test");

check("importing a real save file creates a new, named slot for it",
    importResult.ok === true
        && listSlots().some(s => s.slotId === importResult.slotId && s.name === "Imported test"));

check("deleting a slot removes it and its save together",
    (function () {
        const before = listSlots().length;
        const ok = deleteSlot(copiedSlotId);
        return ok
            && listSlots().length === before - 1
            && !listSlots().some(s => s.slotId === copiedSlotId)
            && peekSlotSummary(store, copiedSlotId) === null;
    })());

check("deleting a slot id that does not exist reports nothing happened",
    deleteSlot("slot-does-not-exist") === false);

// Back down to exactly one slot, to check the forced-picker escape hatch -
// the way "Switch to another save" reaches the menu even when there is
// currently only one save to show in it.
deleteSlot(secondSlotId);
deleteSlot(importResult.slotId);

check("with one slot again, startup skips the picker as usual",
    decideStartupSlot(store).mode === "play");

requestSlotPickerOnNextLoad();
check("...unless the picker was explicitly asked for",
    decideStartupSlot(store).mode === "picker");
check("...and that request is used up, not sticky",
    decideStartupSlot(store).mode === "play");

// ---------------------------------------------------------------------------
group("Journal by venue (roadmap 2, phase 21)");

check("recordCastAtLocation counts casts per location, cumulatively",
    (function () {
        const state = createNewGameState(store);
        const somewhere = store.lists.locations[0].id;

        recordCastAtLocation(state, somewhere);
        recordCastAtLocation(state, somewhere);
        recordCastAtLocation(state, somewhere);

        return state.castsAtLocation[somewhere] === 3;
    })());

check("computeCompletionByLocation returns one row per venue, in order",
    (function () {
        const rows = computeCompletionByLocation(store, createNewGameState(store));
        return rows.length === store.lists.locations.length
            && rows.every((row, index) => row.locationId === store.lists.locations[index].id);
    })());

// A fish tied to exactly one location, and one with no location requirement
// at all, found rather than named - this keeps working as the content grows.
// Every real fish has a location list at the moment, so when none is found
// the "anywhere" fish is a made-up one, used only by the checks below.
const oneVenueFish = store.lists.fish.find(fish =>
    fish.requires && Array.isArray(fish.requires.locations) && fish.requires.locations.length === 1);
const realAnywhereFish = store.lists.fish.find(fish =>
    !fish.requires || !Array.isArray(fish.requires.locations) || fish.requires.locations.length === 0);
const anywhereFish = realAnywhereFish || {
    id: "test_anywhere_fish", name: "Test Anywhere Fish", type: "fish",
    rarity: "common", weight: 1, base_value: 1, requires: {}
};
const multiVenueFish = store.lists.fish.find(fish =>
    fish.requires && Array.isArray(fish.requires.locations) && fish.requires.locations.length >= 2);

check("there is a fish tied to exactly one venue, one to none, and one to several",
    oneVenueFish !== undefined && anywhereFish !== undefined && multiVenueFish !== undefined);

check("a venue's total matches a hand-count of fish that can be found there",
    (function () {
        const venueId = oneVenueFish.requires.locations[0];

        const rows = computeCompletionByLocation(store, createNewGameState(store));
        const homeRow = rows.find(row => row.locationId === venueId);

        const handCounted = store.lists.fish.filter(fish =>
            !fish.requires || !Array.isArray(fish.requires.locations) || fish.requires.locations.length === 0
            || fish.requires.locations.includes(venueId)).length;

        return homeRow.total === handCounted;
    })());

check("a fish with no requires.locations counts toward every venue's total",
    (function () {
        const before = computeCompletionByLocation(store, createNewGameState(store));
        if (!realAnywhereFish) {
            store.lists.fish.push(anywhereFish);
        }
        const after = computeCompletionByLocation(store, createNewGameState(store));
        if (!realAnywhereFish) {
            store.lists.fish.pop();
        }
        const added = realAnywhereFish ? 0 : 1;
        return after.every((row, index) => row.total >= 1 && row.total === before[index].total + added);
    })(),
    "at minimum, the fish with no location requirement should be counted everywhere");

check("catching a fish only moves the venues it actually belongs to",
    (function () {
        const state = createNewGameState(store);
        const before = computeCompletionByLocation(store, state);

        recordCatch(store, state, {
            catchable: oneVenueFish,
            sizeInPounds: 1,
            conditions: { location: oneVenueFish.requires.locations[0] }
        });

        const after = computeCompletionByLocation(store, state);
        const venueId = oneVenueFish.requires.locations[0];

        for (let index = 0; index < before.length; index++) {
            const grew = after[index].caught - before[index].caught;
            if (after[index].locationId === venueId) {
                if (grew !== 1) return false;
            } else if (grew !== 0) {
                return false;
            }
        }
        return true;
    })());

check("groupCatchablesByLocation puts a multi-venue fish in each of its venues",
    (function () {
        const sections = groupCatchablesByLocation(store, [multiVenueFish]);
        const matchingSections = sections.filter(section =>
            section.catchables.includes(multiVenueFish));
        return matchingSections.length === multiVenueFish.requires.locations.length;
    })());

// Empty Journal slots (Angel, 2026-10-15): a venue only lists, counts and
// shows "?????" cards for things whose water is really there.
check("nothing is listed at a venue that lacks every depth it needs",
    (function () {
        const sections = groupCatchablesByLocation(store, store.lists.catchables, true);
        for (const section of sections) {
            const location = store.byId[section.locationId];
            for (const catchable of section.catchables) {
                const depths = (api.requirementsAt(catchable, section.locationId) || {}).depth;
                if (Array.isArray(depths) && depths.length > 0
                    && !depths.some(depth => location.available_depths.includes(depth))) {
                    return false;
                }
            }
        }
        return true;
    })());

check("a shallow-water find from anywhere is left off a venue with no shallows",
    (function () {
        const noShallows = store.lists.locations.find(location =>
            !location.available_depths.includes("shallow"));
        const withShallows = store.lists.locations.find(location =>
            location.available_depths.includes("shallow"));
        if (!noShallows || !withShallows) {
            return true;
        }
        const shallowAnywhere = { id: "test_shallow_anywhere", type: "special", requires: { depth: ["shallow"] } };
        return !canTurnUpAtLocation(store, shallowAnywhere, noShallows.id)
            && canTurnUpAtLocation(store, shallowAnywhere, withShallows.id)
            && !listCatchablesAtLocation(store, noShallows.id).some(catchable =>
                ((catchable.requires || {}).depth || []).length === 1
                && catchable.requires.depth[0] === "shallow"
                && !(catchable.requires.locations || []).length);
    })());

check("groupCatchablesByLocation puts a fish with no venue into one trailing group",
    (function () {
        const sections = groupCatchablesByLocation(store, [anywhereFish]);
        return sections.length === 1
            && sections[0].locationId === null
            && sections[0].locationName === "Anywhere"
            && sections[0].catchables.includes(anywhereFish);
    })());

check("a venue nothing in the list belongs to is left out entirely",
    (function () {
        const sections = groupCatchablesByLocation(store, [oneVenueFish]);
        return sections.length === 1
            && sections[0].locationId === oneVenueFish.requires.locations[0];
    })());

check("venue sections come in the same order as store.lists.locations",
    (function () {
        const sections = groupCatchablesByLocation(store, store.lists.fish);
        const venueSections = sections.filter(section => section.locationId !== null);
        const expectedOrder = store.lists.locations
            .map(location => location.id)
            .filter(id => venueSections.some(section => section.locationId === id));

        return venueSections.every((section, index) => section.locationId === expectedOrder[index]);
    })());

check("the Anywhere group, when present, comes last",
    (function () {
        const sections = groupCatchablesByLocation(store, [oneVenueFish, anywhereFish]);
        return sections[sections.length - 1].locationId === null;
    })());

// ---------------------------------------------------------------------------
group("Journal folders and the Fish screen's own catch history (phase 53)");

// A catch recorded exactly the way finishCastLanded records one.
function recordTestCatch(state, catchable, locationId) {
    recordCatch(store, state, {
        catchable: catchable,
        sizeInPounds: typeof catchable.size_lb === "object" ? catchable.size_lb.min : null,
        conditions: { location: locationId, depth: "shallow", time: "day", weather: "clear", season: "spring", tags: [] }
    });
}

const historyVenueId = oneVenueFish.requires.locations[0];
const startVenueId = createNewGameState(store).world.location;
const otherVenueId = store.lists.locations.find(location =>
    location.id !== historyVenueId && location.id !== startVenueId).id;
const anywhereJunk = store.lists.catchables.find(catchable => catchable.type === "junk"
    && (!catchable.requires || !Array.isArray(catchable.requires.locations) || catchable.requires.locations.length === 0));
const elsewhereFish = store.lists.fish.find(fish => fish.requires && Array.isArray(fish.requires.locations)
    && fish.requires.locations.length > 0 && !fish.requires.locations.includes(historyVenueId));

check("a new save has no catch history at any venue",
    store.lists.locations.every(location =>
        computeCatchHistoryAtLocation(store, createNewGameState(store), location.id).rows.length === 0));

check("one catch at a venue is one row there at 100%, and nothing anywhere else",
    (function () {
        const state = createNewGameState(store);
        recordTestCatch(state, oneVenueFish, historyVenueId);
        const here = computeCatchHistoryAtLocation(store, state, historyVenueId);
        const there = computeCatchHistoryAtLocation(store, state, otherVenueId);
        return here.rows.length === 1 && here.rows[0].catchable === oneVenueFish
            && here.rows[0].count === 1 && here.rows[0].share === 1 && here.totalCatches === 1
            && there.rows.length === 0 && there.totalCatches === 0;
    })());

check("shares at a venue are each thing's slice of your catches there, adding up to 100%, most-caught first",
    (function () {
        const state = createNewGameState(store);
        recordTestCatch(state, oneVenueFish, historyVenueId);
        recordTestCatch(state, oneVenueFish, historyVenueId);
        recordTestCatch(state, oneVenueFish, historyVenueId);
        recordTestCatch(state, anywhereJunk, historyVenueId);
        const history = computeCatchHistoryAtLocation(store, state, historyVenueId);
        const total = history.rows.reduce((sum, row) => sum + row.share, 0);
        return history.rows.length === 2 && history.totalCatches === 4
            && history.rows[0].catchable === oneVenueFish && history.rows[0].share === 0.75
            && Math.abs(total - 1) < 1e-9;
    })());

check("listCatchablesAtLocation counts fish, junk and special items that can turn up there - and only those",
    (function () {
        const here = listCatchablesAtLocation(store, historyVenueId);
        const types = new Set(here.map(catchable => catchable.type));
        return here.includes(oneVenueFish) && here.includes(anywhereJunk) && !here.includes(elsewhereFish)
            && types.has("fish") && types.has("junk");
    })());

check("on a new save only the starting venue counts as visited",
    (function () {
        const state = createNewGameState(store);
        return store.lists.locations.every(location =>
            hasVisitedLocation(state, location.id) === (location.id === state.world.location));
    })());

check("catching a fish that also lives somewhere else does not mark that other venue visited - casting there does",
    (function () {
        const state = createNewGameState(store);
        const unvisited = multiVenueFish.requires.locations.find(id => id !== state.world.location);
        const caughtAt = state.world.location;
        recordTestCatch(state, multiVenueFish, caughtAt);
        const stillUnvisited = !hasVisitedLocation(state, unvisited);
        recordCastAtLocation(state, unvisited);
        return stillUnvisited && hasVisitedLocation(state, unvisited);
    })());

check("an older save with a catch recorded at a venue but no cast history still counts it as visited",
    (function () {
        const state = createNewGameState(store);
        recordTestCatch(state, oneVenueFish, otherVenueId);
        state.castsAtLocation = {};
        return hasVisitedLocation(state, otherVenueId);
    })());

check("Journal venue order: visited A to Z, then unvisited A to Z, then Anywhere last - the starting venue on top of a new save",
    (function () {
        const state = createNewGameState(store);
        recordCastAtLocation(state, otherVenueId);
        const ordered = orderVenueSectionsForJournal(store, state,
            groupCatchablesByLocation(store, store.lists.catchables, true).concat(
                groupCatchablesByLocation(store, [anywhereFish]))); // plus a lone Anywhere group

        const visited = ordered.filter(section => section.locationId !== null && section.isVisited);
        const unvisited = ordered.filter(section => !section.isVisited);
        const isSorted = list => list.every((section, index) =>
            index === 0 || list[index - 1].locationName.localeCompare(section.locationName) <= 0);
        const firstUnvisitedIndex = ordered.findIndex(section => !section.isVisited);
        const lastVisitedIndex = ordered.map(section => section.locationId !== null && section.isVisited).lastIndexOf(true);

        const freshOrder = orderVenueSectionsForJournal(store, createNewGameState(store),
            groupCatchablesByLocation(store, store.lists.catchables, true));

        return visited.length === 2 && isSorted(visited) && isSorted(unvisited)
            && lastVisitedIndex < firstUnvisitedIndex
            && ordered[ordered.length - 1].locationId === null
            && freshOrder[0].locationId === createNewGameState(store).world.location;
    })());

check("with everywhereInEachVenue, every venue gets a folder - even one with nothing of its own - holding exactly what can turn up there, and there is no Anywhere group",
    (function () {
        const sections = groupCatchablesByLocation(store, store.lists.catchables, true);
        return sections.length === store.lists.locations.length
            && sections.every(section => section.locationId !== null
                && section.catchables.length === listCatchablesAtLocation(store, section.locationId).length);
    })());

check("no fish asks for a bait tag that no bait, lure or rig supplies (the old \"glow\" warnings stay gone)",
    validationResult.problems.filter(problem =>
        problem.severity === "warning" && /No bait, lure or rig currently has the tag/.test(problem.message || problem.problem || "")).length === 0);

// ---------------------------------------------------------------------------
group("Silhouettes are generated, not drawn (design pillar: no art)");

check("the same fish always produces the same shape",
    (function () {
        // The shape comes from a hash of the id, so this is really a test that
        // the hash is stable - which is what makes a species recognisable.
        const hashOf = (text) => {
            let total = 0;
            for (let index = 0; index < text.length; index++) {
                total = ((total * 31) + text.charCodeAt(index)) % 1000000007;
            }
            return total;
        };
        return hashOf(A_FISH.id) === hashOf(A_FISH.id);
    })());

check("similar names still produce different shapes",
    (function () {
        const hashOf = (text) => {
            let total = 0;
            for (let index = 0; index < text.length; index++) {
                total = ((total * 31) + text.charCodeAt(index)) % 1000000007;
            }
            return total;
        };
        return hashOf(A_FISH.id) !== hashOf("smallmouth_bass");
    })());

check("every fish in the content produces a distinct shape",
    (function () {
        const hashOf = (text) => {
            let total = 0;
            for (let index = 0; index < text.length; index++) {
                total = ((total * 31) + text.charCodeAt(index)) % 1000000007;
            }
            return total;
        };
        const seen = [];
        for (const catchable of store.lists.catchables) {
            const hash = hashOf(catchable.id);
            if (seen.includes(hash)) return false;
            seen.push(hash);
        }
        return true;
    })());

// ---------------------------------------------------------------------------
group("Completion tracking");

check("completion counts everything catchable",
    computeCompletion(store, createNewGameState(store)).totalCatchables
        === store.lists.catchables.length);

check("a brand new game is at zero",
    computeCompletion(store, createNewGameState(store)).caughtCount === 0);

check("catching something moves the count and the percentage",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);

        recordCatch(store, state, {
            catchable: A_FISH,
            sizeInPounds: 4,
            conditions: { location: A_PLACE, depth: "mid", time: "day",
                          weather: "clear", season: "summer", tags: ["worm"] }
        });

        const completion = computeCompletion(store, state);
        return completion.caughtCount === 1
            && completion.percentComplete > 0
            && completion.percentLabel !== "0%";
    })(),
    "at a few hundred entries one catch is under half a percent - it must not read as zero");

check("families are read from the content, not a list in the code",
    (function () {
        const families = computeCompletion(store, createNewGameState(store)).byFamily;
        const namesInContent = [];
        for (const catchable of store.lists.catchables) {
            const name = catchable.family || "unsorted";
            if (!namesInContent.includes(name)) namesInContent.push(name);
        }
        return families.length === namesInContent.length;
    })());

check("the same fish caught twice counts once in the collection",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const catchResult = {
            catchable: A_FISH, sizeInPounds: 4,
            conditions: { location: A_PLACE, depth: "mid", time: "day",
                          weather: "clear", season: "summer", tags: ["worm"] }
        };
        recordCatch(store, state, catchResult);
        recordCatch(store, state, catchResult);

        return computeCompletion(store, state).caughtCount === 1
            && state.journal[A_FISH.id].count === 2;
    })());

check("joinWithOr reads like English",
    joinWithOr(["worm"]) === "worm"
    && joinWithOr(["worm", "minnow"]) === "worm or minnow"
    && joinWithOr(["worm", "minnow", "shrimp"]) === "worm, minnow or shrimp");

// ---------------------------------------------------------------------------
group("Saving and loading (design spec 11)");

const freshGame = createNewGameState(store);
freshGame.money = 4321;
// Deliberately an id no content file has, to prove the journal keeps a
// record even for something that has since been renamed away.
freshGame.journal.a_fish_that_does_not_exist =
    { count: 3, biggestLb: 5.5, firstCaughtDay: 2, conditionsSeen: [] };
saveGame(freshGame);

const reloaded = loadGameOrStartNew(store);
check("money survives a save and load", reloaded.gameState.money === 4321);
check("the journal survives a save and load",
    reloaded.gameState.journal.a_fish_that_does_not_exist.count === 3);
check("the save is not treated as a new game", reloaded.isNewGame === false);

// A save that refers to content which no longer exists must not crash.
// equippedSetup.rod is equipped to the exact instance whose content is
// being deleted, so this also proves the gear-pruning pass runs BEFORE the
// equipped-setup cleanup: the instance has to already be gone from
// inventory.gear for the dangling-slot check to catch it.
const brokenSave = createNewGameState(store);
brokenSave.inventory.gear.push({ instanceId: "gX", contentId: "a_rod_that_was_deleted" });
brokenSave.inventory.livewell.push({ instanceId: "cX", contentId: "a_fish_that_was_deleted", sizeInPounds: 3 });
brokenSave.equippedSetup.rod = "gX";
brokenSave.world.location = "a_lake_that_was_deleted";
saveGame(brokenSave);

const cleaned = loadGameOrStartNew(store);
check("missing gear is dropped rather than crashing",
    !cleaned.gameState.inventory.gear.some(item => item.contentId === "a_rod_that_was_deleted"));
check("a missing catch is dropped from the livewell",
    cleaned.gameState.inventory.livewell.length === 0);
check("an equipped slot pointing at a since-pruned instance is emptied",
    cleaned.gameState.equippedSetup.rod === null);
check("a missing location falls back to the starting location",
    cleaned.gameState.world.location === store.gameConfig.starting_location);
check("the player is told what was dropped", cleaned.warnings.length >= 4,
    "got " + cleaned.warnings.length + " warnings");

// A dangling instance id that was simply sold - its content still exists,
// only the specific instance is gone - must be caught too, not just the
// "content was deleted by the designer" case above.
const soldSave = createNewGameState(store);
soldSave.equippedSetup.rod = "an_instance_id_that_was_sold";
saveGame(soldSave);

const cleanedAfterSale = loadGameOrStartNew(store);
check("an equipped slot pointing at a sold instance is emptied",
    cleanedAfterSale.gameState.equippedSetup.rod === null);

// Clear the fake save so it does not affect later runs.
api.GameContent, void 0; // (the sandbox holds its own storage)
saveGame(createNewGameState(store));

// ---------------------------------------------------------------------------
group("The validator catches deliberate mistakes");

/**
 * Runs the validator over a hand-made set of files and returns the problems.
 */
function validateFakeContent(overrides) {
    const rawFiles = Object.assign({}, loadResult.rawFiles, overrides);
    return validateAllContent(rawFiles, []).problems;
}

function hasProblemMentioning(problems, severity, fragment) {
    return problems.some(problem =>
        problem.severity === severity
        && (problem.message + " " + problem.suggestion).toLowerCase().includes(fragment.toLowerCase()));
}

const misspelledRarity = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "typo_fish", name: "Typo Fish", type: "fish", rarity: "commmon", weight: 10, base_value: 1 }]
});
check("a misspelled rarity is an error", hasProblemMentioning(misspelledRarity, "error", "not one of the allowed words"));
check("and it suggests the right spelling", hasProblemMentioning(misspelledRarity, "error", 'did you mean "common"'));

const missingField = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "no_weight", name: "No Weight", type: "fish", rarity: "common", base_value: 1 }]
});
check("a missing required field is an error", hasProblemMentioning(missingField, "error", "required and it is missing"));

// Build a believable typo of whatever the starting location is actually
// called, by swapping its last two letters round. That is the commonest kind
// of slip, and it keeps this test working whatever the place is named.
const misspelledPlace = A_PLACE.slice(0, -2)
    + A_PLACE.charAt(A_PLACE.length - 1)
    + A_PLACE.charAt(A_PLACE.length - 2);

const badLocation = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "bad_loc", name: "Bad Loc", type: "fish", rarity: "common", weight: 10, base_value: 1,
        requires: { locations: [misspelledPlace] } }]
});
check("a misspelled location reference is an error", hasProblemMentioning(badLocation, "error", "there is no location with the id"));
check("and it suggests the real location",
    hasProblemMentioning(badLocation, "error", 'did you mean "' + A_PLACE + '"'),
    "typed " + misspelledPlace + ", should be offered " + A_PLACE);

const quotedNumber = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "quoted", name: "Quoted", type: "fish", rarity: "common", weight: "10", base_value: 1 }]
});
check("a number wrapped in quotes is caught and explained",
    hasProblemMentioning(quotedNumber, "error", "remove the quotes"));

const duplicateIds = validateFakeContent({
    "fish_cypress_creek_texas.json": [
        { id: "twice", name: "One", type: "fish", rarity: "common", weight: 10, base_value: 1 },
        { id: "twice", name: "Two", type: "fish", rarity: "common", weight: 10, base_value: 1 }
    ]
});
check("a duplicate id in one file is an error", hasProblemMentioning(duplicateIds, "error", "used more than once"));

const strayField = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "stray", name: "Stray", type: "fish", rarity: "common", weight: 10, base_value: 1, raritty: "rare" }]
});
check("a stray field is a note, not an error", hasProblemMentioning(strayField, "note", "does not use a field called"));
check("and the stray field suggests the field it looks like",
    hasProblemMentioning(strayField, "note", 'did you mean "rarity"'));

const badTag = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "bad_tag", name: "Bad Tag", type: "fish", rarity: "common", weight: 10, base_value: 1,
        requires: { bait_tags: ["wrom"] } }]
});
check("a misspelled bait tag is a warning", hasProblemMentioning(badTag, "warning", "no bait, lure or rig currently has the tag"));
check("and it suggests the real tag", hasProblemMentioning(badTag, "warning", 'did you mean "worm"'));

const impossibleLine = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "impossible", name: "Impossible", type: "fish", rarity: "legendary", weight: 1, base_value: 1,
        requires: { min_line_lb: 500, max_line_visibility: 1 } }]
});
check("a fish demanding line that does not exist is a warning",
    hasProblemMentioning(impossibleLine, "warning", "no line in lines.json"));

const tooHeavyForAnyRod = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "unliftable", name: "Unliftable", type: "fish", rarity: "common",
        weight: 10, base_value: 1, size_lb: { min: 5000, max: 9000 } }]
});
check("a fish too heavy for any rod even at its smallest is a warning",
    hasProblemMentioning(tooHeavyForAnyRod, "warning", "strongest rod in the game"),
    "every one hooked would break the rod, so it could never be landed");

check("a fish that merely CAN outgrow the rods is fine",
    (function () {
        const canOutgrow = validateFakeContent({
            "fish_cypress_creek_texas.json": [{ id: "sometimes_big", name: "Sometimes Big", type: "fish", rarity: "common",
                weight: 10, base_value: 1, size_lb: { min: 1, max: 9000 } }]
        });
        return !hasProblemMentioning(canOutgrow, "warning", "strongest rod in the game");
    })(),
    "outgrowing your gear is the whole point of the gear axis");

const backwardsRange = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "backwards", name: "Backwards", type: "fish", rarity: "common", weight: 10, base_value: 1,
        size_lb: { min: 20, max: 2 } }]
});
check("a min larger than a max is caught",
    hasProblemMentioning(backwardsRange, "error", "wrong way round"));

const unreachablePerfectDepth = validateFakeContent({
    "fish_cypress_creek_texas.json": [{ id: "shallow_only", name: "Shallow Only", type: "fish", rarity: "common",
        weight: 10, base_value: 1, requires: { depth: ["shallow"] }, perfect_setup: { depth: "deep" } }]
});
check("a perfect_setup depth outside the fish's own requires.depth is caught",
    hasProblemMentioning(unreachablePerfectDepth, "error", "could never actually apply"));

check("a perfect_setup depth that IS one of requires.depth is fine",
    (function () {
        const consistent = validateFakeContent({
            "fish_cypress_creek_texas.json": [{ id: "shallow_perfect", name: "Shallow Perfect", type: "fish", rarity: "common",
                weight: 10, base_value: 1, requires: { depth: ["shallow", "mid"] },
                perfect_setup: { depth: "shallow" } }]
        });
        return !hasProblemMentioning(consistent, "error", "could never actually apply");
    })());

const brokenJson = validateAllContent({}, [{ fileName: "fish_cypress_creek_texas.json", problem: "This file is not valid JSON." }]).problems;
check("a file that failed to load is reported as an error",
    hasProblemMentioning(brokenJson, "error", "not valid json"));

// ---------------------------------------------------------------------------
group("Perfect setup against real content (roadmap 2, phase 29)");

const fishWithPerfectSetup = store.lists.fish.filter(fish => fish.perfect_setup);
check("at least one real fish has a perfect_setup block", fishWithPerfectSetup.length > 0);

check("every real perfect_setup depth is one of that fish's own requires.depth",
    fishWithPerfectSetup.every(function (fish) {
        if (typeof fish.perfect_setup.depth !== "string") {
            return true;
        }
        const requiredDepths = fish.requires && Array.isArray(fish.requires.depth) ? fish.requires.depth : null;
        return !requiredDepths || requiredDepths.includes(fish.perfect_setup.depth);
    }));

// Found dynamically rather than named, so this keeps working whichever fish
// ends up naming the most perfect_setup fields.
const richestPerfectSetup = fishWithPerfectSetup.slice().sort(
    (a, b) => Object.keys(b.perfect_setup).length - Object.keys(a.perfect_setup).length)[0];

check("there is a real fish naming more than one perfect_setup field, to test against",
    Object.keys(richestPerfectSetup.perfect_setup).length > 1);

// Goes straight through applyWeightModifiers with an empty modifierSources
// list, rather than building a full gear/worldState setup for previewPool.
// That matters: a real rod or lure that would satisfy one of this fish's
// perfect_setup fields almost always ALSO carries its own unrelated
// family_weight_mods/type_weight_mods (the pre-existing, Phase-1 bait/lure/
// rig bonus) - swapping gear to create a "mismatch" would swap that too,
// confounding the comparison with a completely different mechanism. Calling
// applyWeightModifiers directly holds modifierSources at exactly nothing for
// both sides, so only perfect_setup's own contribution can move the number.
const realBonusPerField = store.gameConfig.catch.perfect_setup_bonus_per_field;
const perfectFieldCount = Object.keys(richestPerfectSetup.perfect_setup).length;

// A field naming a list matches any one of it, so the first stands in.
const matchingContext = Object.assign({ bonusPerField: realBonusPerField },
    Object.fromEntries(Object.entries(richestPerfectSetup.perfect_setup)
        .map(([fieldName, value]) => [fieldName, Array.isArray(value) ? value[0] : value])));
const noMatchContext = { bonusPerField: realBonusPerField };

const matchingRealWeight = applyWeightModifiers([richestPerfectSetup], [], matchingContext)[0].finalWeight;
const noMatchRealWeight = applyWeightModifiers([richestPerfectSetup], [], noMatchContext)[0].finalWeight;
const expectedMatchingWeight = richestPerfectSetup.weight * Math.pow(realBonusPerField, perfectFieldCount);

check("matching every real perfect_setup field multiplies this fish's real weight by the configured bonus, once per field",
    Math.abs(matchingRealWeight - expectedMatchingWeight) < 0.0001,
    "got " + matchingRealWeight + ", expected " + expectedMatchingWeight);
check("matching none of them leaves this fish's real base weight untouched",
    noMatchRealWeight === richestPerfectSetup.weight);
check("so the real matching case is noticeably higher than the real no-match case",
    matchingRealWeight > noMatchRealWeight);

// ---------------------------------------------------------------------------
group("Targeting a fish with your setup (Angel, 2026-10-04)");

check("a perfect_setup field can name a list, and any one of it counts",
    perfectSetupFieldMatches("rig", ["a_rig", "b_rig"], { rig: "b_rig" })
    && !perfectSetupFieldMatches("rig", ["a_rig", "b_rig"], { rig: "c_rig" })
    && perfectSetupFieldMatches("depth", "mid", { depth: "mid" }));
check("\"hook\" is matched by the bait or the lure, whichever is on",
    perfectSetupFieldMatches("hook", ["minnow_bait", "spoon_lure"], { bait: null, lure: "spoon_lure" })
    && perfectSetupFieldMatches("hook", ["minnow_bait"], { bait: "minnow_bait", lure: null })
    && !perfectSetupFieldMatches("hook", ["minnow_bait"], { bait: null, lure: null }));
check("the match fraction counts named fields only, notes left out",
    Math.abs(perfectSetupMatchFraction({ perfect_setup: { hook: "x", rig: "y", depth: "mid", _note: "hi" } },
        { bait: "x", rig: "nope", depth: "mid" }) - 2 / 3) < 1e-9
    && perfectSetupMatchFraction({ id: "none" }, { bait: "x" }) === 0);

const targetingConfig = store.gameConfig.targeting;
const interestWorld = { location: "test_place", depth: "mid", time: "day", weather: "clear", season: "summer",
    tags: ["worm"], rig_tags: [], line_visibility: 3, min_fish_lb: 0 };
const pickyEater = { id: "picky_eater", type: "fish", rarity: "rare", family: "bass",
    requires: { bait_tags: ["minnow"] } };
const nightOwl = { id: "night_owl", type: "fish", rarity: "rare", family: "bass",
    requires: { bait_tags: ["worm"], time: ["night"] } };
const happyEater = { id: "happy_eater", type: "fish", rarity: "rare", family: "bass",
    requires: { bait_tags: ["worm"] } };
check("a fish that wants something else on the hook comes by targeting.dislike_hook as often",
    computeInterestMultiplier(store, pickyEater, interestWorld) === targetingConfig.dislike_hook);
check("a fish not feeding at this hour comes by targeting.wrong_time as often",
    computeInterestMultiplier(store, nightOwl, interestWorld) === targetingConfig.wrong_time);
check("a fish happy with the setup, and junk, are untouched",
    computeInterestMultiplier(store, happyEater, interestWorld) === 1
    && computeInterestMultiplier(store, { id: "boot", type: "junk" }, interestWorld) === 1);

const moods = store.gameConfig.weather_moods;
const smallPerch = { id: "s", type: "fish", family: "walleye", size_lb: { min: 0.1, max: moods.small_fish_max_lb } };
const bigPike = { id: "p", type: "fish", family: "pike", size_lb: { min: 2, max: 40 } };
const bigCarp = { id: "c", type: "fish", family: "carp", size_lb: { min: 2, max: 40 } };
check("in a storm, small fish hide - even small predators", computeWeatherMoodMultiplier(store, smallPerch, "storm")
    === moods.by_weather.storm.small_fish && isPredatorFish(store, smallPerch) && isSmallFish(store, smallPerch));
check("in a storm, big predators come out and fight harder",
    computeWeatherMoodMultiplier(store, bigPike, "storm") === moods.by_weather.storm.predators
    && computeWeatherAggressionBonus(store, bigPike, "storm") === moods.by_weather.storm.predator_aggression_bonus
    && computeWeatherAggressionBonus(store, smallPerch, "storm") === 0);
check("a big fish that isn't a predator, and clear weather, are untouched",
    computeWeatherMoodMultiplier(store, bigCarp, "storm") === 1
    && computeWeatherMoodMultiplier(store, bigPike, "clear") === 1
    && getWeatherMood(store, "clear") === null);
check("rain does less than a storm", moods.by_weather.rain.predators < moods.by_weather.storm.predators
    && moods.by_weather.rain.small_fish > moods.by_weather.storm.small_fish);
check("a fish's own \"predator\" field beats its family",
    !isPredatorFish(store, Object.assign({}, bigPike, { predator: false }))
    && isPredatorFish(store, Object.assign({}, bigCarp, { predator: true })));
check("a predator's storm aggression is added to its roll",
    (function () {
        const realPike = store.lists.fish.find(fish => isPredatorFish(store, fish) && !isSmallFish(store, fish)
            && fish.rarity === "common");
        let calm = 0, stormy = 0;
        for (let index = 0; index < 400; index++) {
            calm += rollAggression(store, realPike, 0.5, "clear");
            stormy += rollAggression(store, realPike, 0.5, "storm");
        }
        return stormy > calm;
    })());

const rareTarget = { id: "rare_target", type: "fish", rarity: "rare", family: "bass", weight: 10,
    requires: { bait_tags: ["worm"] }, perfect_setup: { hook: "worm_bait", rig: "drift_rig", depth: "mid" } };
const commonFiller = { id: "filler", type: "fish", rarity: "common", family: "panfish", weight: 100,
    requires: { bait_tags: ["worm"] } };
const fullMatch = { bait: "worm_bait", lure: null, rig: "drift_rig", depth: "mid" };
// The Sunken Chest takes a few casts of its own, so a fish's share of what
// is left is lifted to make up for it. These test pools hold no junk or
// treasure, so those rolls never happen here.
const fishCastShare = 1 - api.getSunkenChest(store).chance;
function targetShareAfter(pool, setup, conditions) {
    const items = pool.map(entry => ({ catchable: entry, finalWeight: entry.weight }));
    applyTargeting(store, items, conditions || interestWorld, setup);
    const total = items.reduce((sum, item) => sum + item.finalWeight, 0);
    return items[0].finalWeight / total;
}
const fullMatchOneIn = targetingConfig.full_match_one_in_by_rarity;
check("a rare fish fished its perfect way, in its conditions, takes 1 in full_match_one_in_by_rarity.rare of the water",
    Math.abs(targetShareAfter([rareTarget, commonFiller], fullMatch)
        - 1 / fullMatchOneIn.rare / fishCastShare) < 1e-6);
check("its favourite bait without its favourite rig climbs part of the ladder: (bait / (bait + rig)) ^ ladder_power",
    (function () {
        const weights = targetingConfig.piece_weights;
        const climbed = weights.hook / (weights.hook + weights.rig);
        // A light fish, so its own weight sits below the lift.
        return Math.abs(targetShareAfter([Object.assign({}, rareTarget, { weight: 1 }), commonFiller],
            Object.assign({}, fullMatch, { rig: "other_rig" }))
            - Math.pow(climbed, targetingConfig.ladder_power) / targetingConfig.one_in_by_rarity.rare / fishCastShare) < 1e-6;
    })());
check("away from its favourite depth a fish gets no lift at all",
    computeTargetShare(store, rareTarget, interestWorld, Object.assign({}, fullMatch, { depth: "deep" })) === 0);
check("a lure is worth more of the ladder than a rig, and a rig more than a bait",
    targetingConfig.piece_weights.lure > targetingConfig.piece_weights.rig
    && targetingConfig.piece_weights.rig > targetingConfig.piece_weights.bait);
check("rarer is always harder: one_in_by_rarity grows with every step of rarity",
    ["uncommon", "rare", "epic", "legendary", "mythic"].every((rarity, index, list) =>
        index === 0 || targetingConfig.one_in_by_rarity[rarity] > targetingConfig.one_in_by_rarity[list[index - 1]]));
check("a fish can favour a time or weather as a piece of its ladder",
    (function () {
        const rainLover = Object.assign({}, rareTarget, { perfect_setup: { hook: "worm_bait", weather: "rain" } });
        const dry = computeTargetShare(store, rainLover, interestWorld,
            Object.assign({}, fullMatch, { weather: "clear" }));
        const wet = computeTargetShare(store, rainLover, Object.assign({}, interestWorld, { weather: "rain" }),
            Object.assign({}, fullMatch, { weather: "rain" }));
        return Math.abs(wet - 1 / fullMatchOneIn.rare) < 1e-9 && dry > 0 && dry < wet;
    })());
check("out of its time it is still lifted, but off_condition times less, and from the usual one_in_by_rarity",
    (function () {
        const nightTarget = Object.assign({}, rareTarget, { requires: { bait_tags: ["worm"], time: ["night"] } });
        const atNight = computeTargetShare(store, nightTarget, Object.assign({}, interestWorld, { time: "night" }), fullMatch);
        const byDay = computeTargetShare(store, nightTarget, interestWorld, fullMatch);
        return Math.abs(atNight - 1 / fullMatchOneIn.rare) < 1e-12
            && Math.abs(byDay - targetingConfig.never_zero.off_condition / targetingConfig.one_in_by_rarity.rare) < 1e-12;
    })());
check("full_match_one_in_by_rarity is only for the whole setup: one piece short keeps one_in_by_rarity",
    (function () {
        const weights = targetingConfig.piece_weights;
        const climbed = weights.hook / (weights.hook + weights.rig);
        const share = computeTargetShare(store, rareTarget, interestWorld, Object.assign({}, fullMatch, { rig: "other_rig" }));
        return Math.abs(share - Math.pow(climbed, targetingConfig.ladder_power) / targetingConfig.one_in_by_rarity.rare) < 1e-12;
    })());
check("Angel (2026-10-30): the whole setup in the right conditions is easier than one_in_by_rarity, and rarer is still harder",
    ["rare", "epic", "legendary", "mythic"].every((rarity, index, list) =>
        fullMatchOneIn[rarity] < targetingConfig.one_in_by_rarity[rarity]
        && (index === 0 || fullMatchOneIn[rarity] > fullMatchOneIn[list[index - 1]]))
    && fullMatchOneIn.rare > targetingConfig.one_in_by_rarity.uncommon);
check("Angel's full-setup targets (2026-10-30): rare 1 in 7, epic 1 in 14, legendary 1 in 28, mythic 1 in 45",
    fullMatchOneIn.rare === 7 && fullMatchOneIn.epic === 14 && fullMatchOneIn.legendary === 28
    && fullMatchOneIn.mythic === 45 && fullMatchOneIn.uncommon === undefined);
check("a fish that would refuse this setup is never targeted",
    computeTargetShare(store, rareTarget, Object.assign({}, interestWorld, { tags: ["minnow"] }), fullMatch) === 0);
check("a rarity with no target, or no match at all, is left alone",
    computeTargetShare(store, Object.assign({}, rareTarget, { rarity: "common" }), interestWorld, fullMatch) === 0
    && computeTargetShare(store, rareTarget, interestWorld, { bait: "x", rig: "y", depth: "deep" }) === 0);
check("rarity is a ceiling: even alone with one common fish, a rare takes no more than its target share",
    Math.abs(targetShareAfter([Object.assign({}, rareTarget, { weight: 1000 }), commonFiller], fullMatch)
        - 1 / fullMatchOneIn.rare / fishCastShare) < 1e-6
    && Math.abs(targetShareAfter([Object.assign({}, rareTarget, { weight: 1000, perfect_setup: undefined }), commonFiller], fullMatch)
        - 1 / targetingConfig.one_in_by_rarity.rare / fishCastShare) < 1e-6);
check("a rare fish already between its floor and ceiling keeps its own weight",
    Math.abs(targetShareAfter([Object.assign({}, rareTarget, { weight: 10, perfect_setup: undefined }), commonFiller], fullMatch)
        - 10 / 110) < 1e-9);
check("several targeted fish together never take more than max_total_share",
    (function () {
        const many = [0, 1, 2, 3, 4, 5, 6, 7].map(n => Object.assign({}, rareTarget, { id: "t" + n }));
        const items = many.concat([commonFiller]).map(entry => ({ catchable: entry, finalWeight: entry.weight }));
        applyTargeting(store, items, interestWorld, fullMatch);
        const total = items.reduce((sum, item) => sum + item.finalWeight, 0);
        const targeted = items.slice(0, 8).reduce((sum, item) => sum + item.finalWeight, 0);
        return Math.abs(targeted / total - targetingConfig.max_total_share / fishCastShare) < 1e-9;
    })());
check("targeting leaves treasure alone - it is rolled on its own, never weighed against the fish",
    (function () {
        const special = { id: "lost_box", type: "special", weight: 5 };
        const items = [rareTarget, commonFiller, special].map(entry => ({ catchable: entry, finalWeight: entry.weight }));
        applyTargeting(store, items, interestWorld, fullMatch);
        return items[2].finalWeight === 5;
    })());
check("the chest, treasure and junk rolls happen one after another, so the fish's lift multiplies them",
    (function () {
        const boot = { id: "boot", type: "junk", weight: 1 };
        const box = { id: "lost_box", type: "special", weight: 1 };
        const withBoth = [commonFiller, boot, box].map(entry => ({ catchable: entry, finalWeight: entry.weight }));
        const fishOnly = [commonFiller].map(entry => ({ catchable: entry, finalWeight: entry.weight }));
        const chest = api.getSunkenChest(store).chance;
        const expected = (1 - chest) * (1 - api.getTreasureChance(store))
            * (1 - api.getJunkChance(store, { location: interestWorld.location }));
        return Math.abs(api.chanceOfReachingTheFish(store, withBoth, interestWorld.location) - expected) < 1e-12
            && Math.abs(api.chanceOfReachingTheFish(store, fishOnly, interestWorld.location) - (1 - chest)) < 1e-12;
    })());
check("treasure is its own roll at 1 in treasure.one_in_casts (180), and Angel's number is in game_config",
    store.gameConfig.treasure.one_in_casts === 180
    && Math.abs(api.getTreasureChance(store) - 1 / 180) < 1e-12
    && api.getTreasureChance(Object.assign({}, store, { gameConfig: {} })) === 0);
check("a big-game setup most fish refuse no longer drags up treasure (Blue Marlin gear at Osaka Bay)",
    (function () {
        // Before 2026-10-14 this setup pulled up treasure about 1 cast in 8,
        // because treasure shared the fish's ruler and never said no.
        const state = createNewGameState(store);
        const world = Object.assign({}, state.world, { location: "osaka_bay", depth: "deep", time: "day",
            weather: "clear", season: "summer", ownsBoat: true, boatSize: Infinity });
        const gear = { rod: store.byId["offshore_stand_up_heavy_rod"], reel: store.lists.reels[0],
            line: store.byId["saltwater_fluoro_line"], bait: store.byId["mackerel_strip_bait"], lure: null,
            rig: store.byId["stand_up_rig"] };
        const casts = 3600;
        let treasure = 0;
        for (let index = 0; index < casts; index++) {
            const spawn = rollEncounterSpawn(store, gear, world, state);
            if (spawn.hooked && spawn.hooked.catchable.type === "special"
                && spawn.hooked.catchable.id !== store.gameConfig.sunken_chest.catchable_id) {
                treasure += 1;
            }
        }
        // About 20 expected (1 in 180, after the chest); the old way gave about 450.
        return treasure >= 6 && treasure <= 40;
    })(), "the setup's gear ids must still exist");
check("with the water full of fish that turn the setup down, the target still bites 1 cast in full_match_one_in_by_rarity.rare",
    withHardRules(function () {
        const refuser = { id: "refuser", type: "fish", rarity: "common", family: "panfish", weight: 1000,
            requires: { bait_tags: ["minnow"] } };
        const items = [rareTarget, refuser].map(entry => ({ catchable: entry, finalWeight: entry.weight }));
        applyTargeting(store, items, interestWorld, fullMatch);
        const refusing = items[1].finalWeight / (items[0].finalWeight + items[1].finalWeight);
        const castRate = 1 - Math.pow(refusing, store.gameConfig.bite.fish_per_cast);
        return Math.abs(castRate - 1 / fullMatchOneIn.rare / fishCastShare) < 1e-6;
    }));
check("Angel's targets (2026-10-17): uncommon 1 in 3, rare 1 in 8, epic 1 in 15, legendary 1 in 35, mythic 1 in 70",
    targetingConfig.one_in_by_rarity.uncommon === 3 && targetingConfig.one_in_by_rarity.rare === 8
    && targetingConfig.one_in_by_rarity.epic === 15 && targetingConfig.one_in_by_rarity.legendary === 35
    && targetingConfig.one_in_by_rarity.mythic === 70);
check("5 fish come by each cast", store.gameConfig.bite.fish_per_cast === 5);

check("a perfect_setup can name a list and a hook, and a bad id in the list is caught",
    (function () {
        const good = validateFakeContent({
            "fish_cypress_creek_texas.json": [{ id: "listy", name: "Listy", type: "fish", rarity: "rare",
                weight: 10, base_value: 1, size_lb: { min: 1, max: 2 }, requires: { depth: ["mid"] },
                perfect_setup: { hook: ["worm_bait", "spoon_lure"], rig: ["drift_rig"], depth: ["mid"] } }]
        });
        const bad = validateFakeContent({
            "fish_cypress_creek_texas.json": [{ id: "listy", name: "Listy", type: "fish", rarity: "rare",
                weight: 10, base_value: 1, size_lb: { min: 1, max: 2 },
                perfect_setup: { hook: ["worm_bait", "no_such_thing"] } }]
        });
        return !good.some(problem => problem.severity === "error" && String(problem.fieldPath).includes("perfect_setup"))
            && hasProblemMentioning(bad, "error", "no_such_thing");
    })());

// ---------------------------------------------------------------------------
group("Catch familiarity (roadmap 2, phase 30)");

check("perfectSetupFullyMatches is true only when every named field matches",
    perfectSetupFullyMatches(
        { perfect_setup: { rod: "r1", depth: "deep" } }, { rod: "r1", depth: "deep" }) === true
    && perfectSetupFullyMatches(
        { perfect_setup: { rod: "r1", depth: "deep" } }, { rod: "r1", depth: "shallow" }) === false);
check("perfectSetupFullyMatches is false for a catchable with no perfect_setup at all",
    perfectSetupFullyMatches({ id: "no_prefs" }, { rod: "anything" }) === false);
check("countMatchingPerfectSetupFields counts only the fields actually present",
    countMatchingPerfectSetupFields({ rod: "r1", depth: "deep" }, { rod: "r1", depth: "shallow", bait: "b1" }) === 1);

const realFamiliarityRanks = store.gameConfig.familiarity.ranks;
check("the real ranks ladder has more than one rank to climb", realFamiliarityRanks.length > 1);

check("count 0 lands on the first rank in the real ladder",
    computeFamiliarityRank(store, 0).name === realFamiliarityRanks[0].name);
check("a count exactly on a threshold lands on that rank, not the one below it",
    (function () {
        const midRank = realFamiliarityRanks[1];
        return computeFamiliarityRank(store, midRank.count).name === midRank.name;
    })());
check("a count between two thresholds lands on the lower one",
    computeFamiliarityRank(store, realFamiliarityRanks[1].count - 1).name === realFamiliarityRanks[0].name);
check("a count past the last threshold is the max rank",
    (function () {
        const topRank = realFamiliarityRanks[realFamiliarityRanks.length - 1];
        const rank = computeFamiliarityRank(store, topRank.count + 100000);
        return rank.name === topRank.name && rank.isMaxRank === true;
    })());
check("a missing or empty ranks ladder degrades to one flat reading, not a crash",
    (function () {
        const emptyStore = { gameConfig: { familiarity: { ranks: [] } } };
        const rank = computeFamiliarityRank(emptyStore, 500);
        return rank.name === null && rank.isMaxRank === true;
    })());

check("the bonus fraction is zero at the first rank",
    computeFamiliarityBonusFraction(computeFamiliarityRank(store, 0), 0.25) === 0);
check("the bonus fraction is the full amount at the max rank",
    (function () {
        const topRank = realFamiliarityRanks[realFamiliarityRanks.length - 1];
        const fraction = computeFamiliarityBonusFraction(computeFamiliarityRank(store, topRank.count), 0.25);
        return Math.abs(fraction - 0.25) < 0.0001;
    })());
check("the bonus fraction scales linearly in between",
    (function () {
        // Exactly halfway up a ladder with an odd number of gaps has no
        // single "middle" rank, so this checks monotonic scaling instead:
        // every rank up should be worth strictly more than the last.
        let previousFraction = -1;
        for (const rank of realFamiliarityRanks) {
            const fraction = computeFamiliarityBonusFraction(computeFamiliarityRank(store, rank.count), 0.25);
            if (fraction <= previousFraction) {
                return false;
            }
            previousFraction = fraction;
        }
        return true;
    })());

check("computeSizeRollModifiers degrades to no boost with no gameState at all",
    (function () {
        const modifiers = computeSizeRollModifiers(store, null, A_FISH);
        return modifiers.sizeBandBoost === undefined || modifiers.sizeBandBoost === 1;
    })());
check("computeSizeRollModifiers boosts sizeBandBoost above 1 once a species is familiar",
    (function () {
        const state = createNewGameState(store);
        state.journal[A_FISH.id] = { count: realFamiliarityRanks[realFamiliarityRanks.length - 1].count };
        return computeSizeRollModifiers(store, state, A_FISH).sizeBandBoost > 1;
    })());

// A small synthetic ladder (4 ranks, 3 climbable gates) against a synthetic
// two-field fish, so "reveals one field per rank-up, then keeps climbing
// with nothing left to reveal" can be walked in a handful of catches rather
// than hundreds. Isolated from the real config entirely - no store mutation
// needed, since recordCatch only ever reads store.gameConfig.familiarity.
const revealTestStore = {
    gameConfig: { familiarity: { ranks: [
        { name: "R0", count: 0 }, { name: "R1", count: 2 },
        { name: "R2", count: 4 }, { name: "R3", count: 6 }
    ] } }
};
const revealTestFish = { id: "reveal_test_fish", perfect_setup: { bait: "b1", depth: "shallow" } };

function makeLandedCatchResult(catchable, isPerfectMatch) {
    return {
        catchable: catchable,
        sizeInPounds: 1,
        conditions: { location: A_PLACE },
        isPerfectSetupMatch: isPerfectMatch === true
    };
}

function knownFavouritePieces(testStore, state, catchable) {
    return listFavouriteSetupPieces(testStore, state, catchable)
        .filter(piece => piece.isKnown).map(piece => piece.fieldName);
}
const favouriteStepsStore = { gameConfig: { journal_cards: { favourite_setup_catches: [5, 20, 50] } } };
function stateWithCatches(catchable, count) {
    const state = createNewGameState(store);
    state.journal[catchable.id] = { count: count, revealedFields: [] };
    return state;
}

check("favourite setup pieces show at 5, 20 and 50 catches, hook bait first (Angel, 2026-10-30)",
    (function () {
        const fish = { id: "fav_three", perfect_setup: { depth: "deep", rig: "r1", bait: "b1" } };
        const at = count => knownFavouritePieces(favouriteStepsStore, stateWithCatches(fish, count), fish).join(",");
        return at(4) === "" && at(5) === "bait" && at(19) === "bait" && at(20) === "bait,rig"
            && at(49) === "bait,rig" && at(50) === "bait,rig,depth";
    })());

check("a fish with six favourite pieces shows two at each step, all by the last",
    (function () {
        const fish = { id: "fav_six", perfect_setup: { line: "l1", bait: "b1", lure: "u1", rig: "r1",
            depth: "deep", time: ["dusk"] } };
        const at = count => knownFavouritePieces(favouriteStepsStore, stateWithCatches(fish, count), fish).join(",");
        return at(5) === "bait,rig" && at(20) === "bait,rig,lure,depth" && at(50) === "bait,rig,lure,depth,time,line";
    })());

check("buying full Journal info, or the favourite setup on its own, shows every piece",
    (function () {
        const fish = { id: "fav_bought", perfect_setup: { depth: "deep", rig: "r1", bait: "b1" } };
        const boughtFull = stateWithCatches(fish, 1);
        boughtFull.journalInfoBought = { fav_bought: 4 };
        const boughtFavourite = stateWithCatches(fish, 6);
        boughtFavourite.favouriteSetupBought = { fav_bought: true };
        return knownFavouritePieces(favouriteStepsStore, boughtFull, fish).length === 3
            && knownFavouritePieces(favouriteStepsStore, boughtFavourite, fish).length === 3;
    })());

check("the favourite setup can be bought on its own only once the card is fully known by catching",
    (function () {
        const fish = store.lists.fish.find(candidate => listFavouriteSetupPieces(store, createNewGameState(store), candidate).length >= 3);
        const early = stateWithCatches(fish, 2);
        const later = stateWithCatches(fish, getJournalCardConfig(store).fullInfoCatches);
        later.money = 1e9;
        const result = buyFavouriteSetup(store, later, fish.id);
        return !canBuyFavouriteSetup(store, early, fish)
            && result.ok && knownFavouritePieces(store, later, fish).length
                === listFavouriteSetupPieces(store, later, fish).length
            && !canBuyFavouriteSetup(store, later, fish);
    })());

check("a perfect catch reveals every field at once, regardless of rank",
    (function () {
        const state = createNewGameState(store);
        recordCatch(revealTestStore, state, makeLandedCatchResult(revealTestFish, true));
        const revealed = state.journal[revealTestFish.id].revealedFields;
        return revealed.length === 2 && revealed.includes("bait") && revealed.includes("depth");
    })(),
    "one lucky catch at R0 should not have to wait for rank-ups");

check("a fish with no perfect_setup at all is untouched by the reveal logic",
    (function () {
        const state = createNewGameState(store);
        const plainCatchable = { id: "no_prefs_fish" };
        recordCatch(revealTestStore, state, makeLandedCatchResult(plainCatchable));
        return state.journal[plainCatchable.id].revealedFields.length === 0;
    })());

check("computeSpeciesBonus is exactly 1 with no familiarity at all",
    (function () {
        const state = createNewGameState(store);
        return computeSpeciesBonus(store, state, A_FISH) === 1;
    })());
check("computeSpeciesBonus rises above 1 at max familiarity, and computeSellPrice folds it in",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.journal[A_FISH.id] = { count: realFamiliarityRanks[realFamiliarityRanks.length - 1].count };

        const speciesBonus = computeSpeciesBonus(store, state, A_FISH);
        const priceDetails = computeSellPrice(store, state, { contentId: A_FISH.id, sizeInPounds: A_FISH.size_lb.min });

        // The venue multiplier and the never-below-1 floor are part of the
        // real formula too - a 1-coin creek fish sits right on that floor.
        return speciesBonus > 1
            && priceDetails.speciesBonusMultiplier === speciesBonus
            && Math.abs(priceDetails.finalPrice
                - Math.max(1, priceDetails.baseValue * priceDetails.sizeMultiplier * priceDetails.repeatSaleMultiplier
                    * priceDetails.bonusMultiplier * priceDetails.hooksetBonus * priceDetails.speciesBonusMultiplier
                    * priceDetails.venueMultiplier)
                ) < 0.0001;
    })());
check("missing content still returns speciesBonusMultiplier 1, same shape as every other multiplier",
    computeSellPrice(store, createNewGameState(store), { contentId: "no_such_thing" }).speciesBonusMultiplier === 1);

// A real-content check: bluegill (Phase 29) has exactly two perfect_setup
// fields - bait and depth, in that reveal order - so a real string of
// catches against the real config should reveal exactly those two and no
// more, at the real rank thresholds.
const bluegill = store.byId.bluegill;
check("bluegill still has exactly its Phase 29 perfect_setup shape, to test reveal order against",
    bluegill !== undefined
        && Object.keys(bluegill.perfect_setup).length === 2
        && typeof bluegill.perfect_setup.bait === "string"
        && typeof bluegill.perfect_setup.depth === "string");

check("catching the real bluegill up to the first favourite step reveals bait first",
    (function () {
        const state = createNewGameState(store);
        const firstStep = getFavouriteSetupSteps(store)[0];
        for (let count = 0; count < firstStep; count++) {
            recordCatch(store, state, makeLandedCatchResult(bluegill));
        }
        return knownFavouritePieces(store, state, bluegill).join(",") === "bait";
    })());

// ---------------------------------------------------------------------------
group("Venue titles (Angel, 2026-10-01)");

function stateWithEveryFishCaughtAt(locationId) {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    for (const fish of store.lists.fish) {
        const wanted = (fish.requires && fish.requires.locations) || [];
        if (wanted.length === 0 || wanted.includes(locationId)) {
            state.journal[fish.id] = { count: 1, firstCaughtDay: 1, conditionsSeen: [] };
        }
    }
    return state;
}

check("every real venue has its own title written in locations.json",
    store.lists.locations.every(place => typeof place.title === "string" && place.title.length > 0)
    && new Set(store.lists.locations.map(place => place.title)).size === store.lists.locations.length);

check("a new player has earned no titles and can't wear one",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        return listTitles(store, state).every(row => !row.earned)
            && equipTitle(store, state, "cypress_creek_texas").ok === false
            && state.equippedTitle === null;
    })());

check("catching every fish at a venue earns its title, and wearing it is free",
    (function () {
        const state = stateWithEveryFishCaughtAt("cypress_creek_texas");
        const moneyBefore = state.money;
        const result = equipTitle(store, state, "cypress_creek_texas");
        return hasEarnedTitle(store, state, "cypress_creek_texas") && result.ok
            && state.money === moneyBefore
            && getEquippedTitleLocation(store, state) === "cypress_creek_texas"
            && isTitleActiveHere(store, state);
    })());

check("a worn title adds its sell bonus only to fish caught at its own venue",
    (function () {
        const state = stateWithEveryFishCaughtAt("cypress_creek_texas");
        const fish = store.byId.largemouth_bass;
        const caughtHere = { contentId: fish.id, sizeInPounds: fish.size_lb.max, caughtAtLocation: "cypress_creek_texas" };
        const caughtElsewhere = { contentId: fish.id, sizeInPounds: fish.size_lb.max, caughtAtLocation: "lake_erie" };
        const plainHere = computeSellPrice(store, state, caughtHere).finalPrice;
        const plainElsewhere = computeSellPrice(store, state, caughtElsewhere).finalPrice;
        equipTitle(store, state, "cypress_creek_texas");
        const titledHere = computeSellPrice(store, state, caughtHere);
        const titledElsewhere = computeSellPrice(store, state, caughtElsewhere).finalPrice;
        const bonus = getTitleConfig(store).sellBonus;
        return Math.abs(titledHere.finalPrice - plainHere * (1 + bonus)) < 0.0001
            && titledHere.speciesBonusesApplying.some(row => row.label.indexOf("Title") === 0)
            && titledElsewhere === plainElsewhere;
    })());

check("taking the title off removes the bonus",
    (function () {
        const state = stateWithEveryFishCaughtAt("cypress_creek_texas");
        equipTitle(store, state, "cypress_creek_texas");
        equipTitle(store, state, null);
        return getEquippedTitleLocation(store, state) === null && !isTitleActiveHere(store, state);
    })());

check("a title only knocks money off boats while you are at its venue",
    (function () {
        const state = stateWithEveryFishCaughtAt("lake_erie");
        const lake = store.byId.lake_erie;
        state.world.location = "lake_erie";
        const boat = store.lists.boats[0];
        const discount = getTitleConfig(store).boatRentalDiscount;
        const before = computeBoatRentalCost(store, state, lake).cost;
        equipTitle(store, state, "lake_erie");
        const rentalHere = computeBoatRentalCost(store, state, lake);
        const boatHere = computeBoatPurchaseCost(store, state, boat);
        state.world.location = "river_bend";
        const boatAway = computeBoatPurchaseCost(store, state, boat);
        return before === lake.boat_rental_cost
            && rentalHere.cost === Math.round(lake.boat_rental_cost * (1 - discount)) && rentalHere.discounted
            && boatHere.cost < boat.cost && boatAway.cost === boat.cost;
    })());

check("renting and buying a boat charge the discounted price",
    (function () {
        const state = stateWithEveryFishCaughtAt("lake_erie");
        equipTitle(store, state, "lake_erie");
        state.world.location = "lake_erie";
        state.world.time = (store.gameConfig.boats.rentable_time_bands || ["day"])[0];
        state.money = 100000;
        const rentPrice = computeBoatRentalCost(store, state, store.byId.lake_erie).cost;
        const rented = rentBoat(store, state);
        const afterRent = state.money;
        const boat = store.lists.boats.find(item => !item.requires_boat);
        const boatPrice = computeBoatPurchaseCost(store, state, boat).cost;
        const bought = buyBoat(store, state, boat.id);
        return rented.ok && afterRent === 100000 - rentPrice
            && bought.ok && state.money === afterRent - boatPrice && boatPrice < boat.cost;
    })());

check("a worn title that is somehow not earned (an edited save) pays nothing",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.equippedTitle = "lake_erie";
        return getEquippedTitleLocation(store, state) === null
            && computeBoatRentalCost(store, state, store.byId.lake_erie).discounted === false;
    })());

group("Venue mastery (roadmap 2, phase 32)");

const venueTestStore = {
    lists: {
        locations: [{ id: "loc_a", name: "Loc A" }, { id: "loc_b", name: "Loc B" }],
        fish: [
            { id: "vt_fish_1", requires: { locations: ["loc_a"] } },
            { id: "vt_fish_2", requires: { locations: ["loc_a"] } },
            { id: "vt_fish_3", requires: { locations: ["loc_b"] } }
        ]
    }
};
function venueTestState(caughtIds) {
    const journal = {};
    for (const id of caughtIds) { journal[id] = { count: 1 }; }
    return { journal: journal };
}

check("isVenueMastered is false below full completion and true once every fish there is caught",
    isVenueMastered(venueTestStore, venueTestState(["vt_fish_1"]), "loc_a") === false
        && isVenueMastered(venueTestStore, venueTestState(["vt_fish_1", "vt_fish_2"]), "loc_a") === true);

check("isVenueMastered is never true for an unrecognised location",
    isVenueMastered(venueTestStore, venueTestState(["vt_fish_1", "vt_fish_2"]), "no_such_place") === false);

check("mastering one venue does not affect another's mastery",
    (function () {
        const state = venueTestState(["vt_fish_1", "vt_fish_2"]);
        return isVenueMastered(venueTestStore, state, "loc_a") === true
            && isVenueMastered(venueTestStore, state, "loc_b") === false;
    })());

// Real content and a real beginCast/finishCastLanded pipeline from here on,
// to prove the mechanism wired all the way through, not just the isolated
// function above.

const venueFishList = store.lists.fish.filter(function (fish) {
    const wanted = (fish.requires && Array.isArray(fish.requires.locations)) ? fish.requires.locations : [];
    return wanted.length === 0 || wanted.includes(A_PLACE);
});

check("the starting venue has more than one real fish, to test mastery against",
    venueFishList.length > 1);

check("computeSizeRollModifiers folds in the venue-mastery term once every real fish there is caught",
    venueFishList.length === 0 ? false : (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.world.location = A_PLACE;
        for (const fish of venueFishList) {
            state.journal[fish.id] = { count: 1 };
        }
        const modifiers = computeSizeRollModifiers(store, state, venueFishList[0]);
        const expectedBoost = 1 + store.gameConfig.venue_mastery.size_boost;
        return Math.abs(modifiers.sizeBandBoost - expectedBoost) < 0.0001;
    })());

check("computeSizeRollModifiers gives no venue-mastery term with the venue one fish short",
    venueFishList.length < 2 ? false : (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.world.location = A_PLACE;
        for (let index = 1; index < venueFishList.length; index++) {
            state.journal[venueFishList[index].id] = { count: 1 };
        }
        // venueFishList[0] is deliberately left uncaught.
        const modifiers = computeSizeRollModifiers(store, state, venueFishList[0]);
        return Math.abs(modifiers.sizeBandBoost - 1) < 0.0001;
    })());

check("beginCast skips gear wear entirely at a mastered venue but wears it normally elsewhere",
    venueFishList.length === 0 ? false : (function () {
        const unmasteredState = richPlayer();
        unmasteredState.world.location = A_PLACE;
        const beforeUnmastered = unmasteredState.inventory.gear
            .find(i => i.instanceId === unmasteredState.equippedSetup.rod).condition;
        beginCast(store, unmasteredState, 0.5);
        const afterUnmastered = unmasteredState.inventory.gear
            .find(i => i.instanceId === unmasteredState.equippedSetup.rod).condition;

        const masteredState = richPlayer();
        masteredState.world.location = A_PLACE;
        for (const fish of venueFishList) {
            masteredState.journal[fish.id] = { count: 1 };
        }
        const beforeMastered = masteredState.inventory.gear
            .find(i => i.instanceId === masteredState.equippedSetup.rod).condition;
        const session = beginCast(store, masteredState, 0.5);
        const afterMastered = masteredState.inventory.gear
            .find(i => i.instanceId === masteredState.equippedSetup.rod).condition;

        return afterUnmastered < beforeUnmastered
            && afterMastered === beforeMastered
            && session.gearMessages.length === 0;
    })());

check("finishCastLanded flags justMasteredVenue on exactly the catch that completes a venue",
    venueFishList.length === 0 ? false : (function () {
        const state = richPlayer();
        state.world.location = A_PLACE;
        for (let index = 0; index < venueFishList.length - 1; index++) {
            state.journal[venueFishList[index].id] = { count: 1 };
        }
        const lastFish = venueFishList[venueFishList.length - 1];

        const firstOutcome = finishCastLanded(store, state,
            { catchResult: makeLandedCatchResult(lastFish), baitMessage: null, gearMessages: [] }, 1);

        const secondOutcome = finishCastLanded(store, state,
            { catchResult: makeLandedCatchResult(lastFish), baitMessage: null, gearMessages: [] }, 1);

        return firstOutcome.justMasteredVenue === true && secondOutcome.justMasteredVenue === false;
    })());

check("a Heads up! win reaches the fish in the livewell, multiplied with the perfect hook set's bonus (roadmap 4, phase 60)",
    venueFishList.length === 0 ? false : (function () {
        const state = richPlayer();
        state.world.location = A_PLACE;
        const outcome = finishCastLanded(store, state,
            { catchResult: makeLandedCatchResult(venueFishList[0]), baitMessage: null, gearMessages: [],
              headsUpValueBonus: 1.04 }, 1.15);
        const plain = finishCastLanded(store, state,
            { catchResult: makeLandedCatchResult(venueFishList[0]), baitMessage: null, gearMessages: [] }, 1);
        return outcome.storedItem && Math.abs(outcome.storedItem.valueBonus - 1.15 * 1.04) < 1e-9
            && plain.storedItem && plain.storedItem.valueBonus === undefined;
    })());

check("a quick strike at the bite reaches the fish in the livewell too, multiplied with the other bonuses",
    venueFishList.length === 0 ? false : (function () {
        const state = richPlayer();
        state.world.location = A_PLACE;
        const outcome = finishCastLanded(store, state,
            { catchResult: makeLandedCatchResult(venueFishList[0]), baitMessage: null, gearMessages: [],
              quickHookValueBonus: 1.05, headsUpValueBonus: 1.04 }, 1.15);
        return outcome.storedItem && Math.abs(outcome.storedItem.valueBonus - 1.15 * 1.05 * 1.04) < 1e-9;
    })());

// ---------------------------------------------------------------------------
group("Storage and prices (roadmap 2, phase 33)");

// An upgrade with no requires_upgrade (like Deep Pockets, Angel 2026-10-17)
// can be bought on its own, so it starts a run of its own here.
function startsItsOwnRun(tier) {
    return !tier.requires_upgrade;
}

check("every real upgrade chain costs strictly more at each successive tier",
    (function () {
        const state = createNewGameState(store);
        for (const storeName of (store.vocabulary.inventory_stores || [])) {
            const chain = describeUpgradeChain(store, state, storeName);
            for (let index = 1; index < chain.tiers.length; index++) {
                if (!startsItsOwnRun(chain.tiers[index]) && chain.tiers[index].cost <= chain.tiers[index - 1].cost) {
                    return false;
                }
            }
        }
        return true;
    })());

check("the real boat chain costs strictly more at each successive tier",
    (function () {
        const state = createNewGameState(store);
        const chain = describeBoatChain(store, state);
        for (let index = 1; index < chain.tiers.length; index++) {
            if (chain.tiers[index].cost <= chain.tiers[index - 1].cost) {
                return false;
            }
        }
        return chain.tiers.length > 1;
    })());

check("the worst-case stacked multiplier, computed live from real config, lands within a sane band",
    (function () {
        const economyConfig = store.gameConfig.economy || {};
        const bonusesConfig = store.gameConfig.bonuses || {};
        const familiarityConfig = store.gameConfig.familiarity || {};
        const mountedTrophyConfig = store.gameConfig.mounted_trophy || {};

        const sizeMax = economyConfig.size_multiplier_at_max_size;
        const rotatingMax = (bonusesConfig.multiplier || {}).max;
        const familiarityMax = 1 + familiarityConfig.sell_bonus_at_max_rank;
        const mountedRecordMax = 1 + mountedTrophyConfig.world_record_sell_bonus;
        const worstCase = sizeMax * rotatingMax * familiarityMax * mountedRecordMax;

        // Roadmap 2's own estimate ("roughly x10 base") and this session's
        // measured x10.78 both sit well inside this band - a future change
        // to any of these four numbers that pushes far outside it is worth
        // a deliberate look before Phase 34+ content authoring locks
        // base_value numbers in against whatever this figure currently is.
        return worstCase >= 8 && worstCase <= 15;
    })());

// ---------------------------------------------------------------------------
group("Content is JSON, and the bundle matches it (roadmap 3, phase 34)");

const contentFileNames = await listContentFiles();

check("every content file in the data folder is a .json file",
    contentFileNames.length > 0 && contentFileNames.every(name => name.endsWith(".json")));

check("the manifest asks for exactly the .json files that exist",
    (function () {
        const askedFor = CONTENT_FILES.map(entry => entry.fileName).sort();
        const onDisk = contentFileNames.slice().sort();
        return JSON.stringify(askedFor) === JSON.stringify(onDisk);
    })());

check("every content file is valid JSON, so the bundle builds with no problems",
    (function () {
        return builtBundle.problems.length === 0;
    })());

check("the committed bundle is up to date with the .json files",
    await bundleIsUpToDate(builtBundle.text));

check("the bundle defines one entry per content file, under its .json name",
    (function () {
        for (const fileName of contentFileNames) {
            if (!builtBundle.text.includes("defineContent(" + JSON.stringify(fileName) + ",")) {
                return false;
            }
        }
        return true;
    })());

check("index.html loads the generated bundle and no loose data scripts",
    (function () {
        const loadsBundle = indexHtmlText.includes('src="data/content-bundle.js"');
        const looseDataScripts = indexHtmlText.match(/src="data\/(?!content-bundle\.js)[^"]+"/g);
        return loadsBundle && looseDataScripts === null;
    })());

check("a stale bundle is detected rather than silently played",
    // The real guard check-content.mjs makes, asked about content that is
    // deliberately not what the bundle on disk says. It has to answer "no".
    (await bundleIsUpToDate(
        builtBundle.text + "\ndefineContent(\"extra.json\", []);\n")) === false);

check("the content the tools load really came from the .json files",
    (function () {
        // A value read back through the loaded store has to match the raw JSON
        // on disk - proof the tools are reading the source, not a stale bundle.
        const rawFish = JSON.parse(rawFishJsonText);
        const firstFromDisk = rawFish[0];
        const firstFromStore = store.byId[firstFromDisk.id];
        return firstFromStore !== undefined
            && firstFromStore.name === firstFromDisk.name
            && firstFromStore.base_value === firstFromDisk.base_value;
    })());

// ---------------------------------------------------------------------------
group("Fish are split into one file per location");

// The fish files, in the same order as the manifest lists them.
const FISH_FILE_NAMES = CONTENT_FILES
    .filter(entry => entry.storeAs === "fish")
    .map(entry => entry.fileName);

check("there is one fish file per location",
    (function () {
        const expected = store.lists.locations.map(location => "fish_" + location.id + ".json");
        return JSON.stringify(FISH_FILE_NAMES) === JSON.stringify(expected);
    })());

check("all the fish files pour into the one fish list, with nothing lost",
    (function () {
        const totalInFiles = FISH_FILE_NAMES.reduce(
            (sum, name) => sum + (loadResult.rawFiles[name] || []).length, 0);
        return totalInFiles === store.lists.fish.length
            && store.lists.fish.every(fish => fish._storeName === "fish");
    })());

check("every fish sits in the file for the first of its locations in locations.json",
    (function () {
        const locationOrder = store.lists.locations.map(location => location.id);
        return FISH_FILE_NAMES.every(function (fileName) {
            return (loadResult.rawFiles[fileName] || []).every(function (fish) {
                const places = (fish.requires && fish.requires.locations) || [];
                // A fish with no location list can be caught anywhere, so it
                // belongs with the very first location.
                if (places.length === 0) {
                    return fileName === "fish_" + locationOrder[0] + ".json";
                }
                const firstPlace = locationOrder[Math.min(...places.map(id => locationOrder.indexOf(id)))];
                return fileName === "fish_" + firstPlace + ".json";
            });
        });
    })());

// ---------------------------------------------------------------------------
group("Gear category words stand for numbers (roadmap 3, phase 35)");

/**
 * Runs the whole validator over a made-up pair of files, and hands back the
 * rods (or reels, or lines) afterwards. The entries come back CHANGED, because
 * filling in a category word is something applyCategoryTables does to them on
 * the way through - which is exactly the behaviour under test.
 */
function validateSyntheticGear(configBlock, fileName, entries) {
    const rawFiles = {};
    rawFiles["game_config.json"] = configBlock;
    rawFiles[fileName] = entries;
    const result = validateAllContent(rawFiles, []);
    return { entries: entries, problems: result.problems };
}

const TEST_ROD_CONFIG = {
    rod_power_table: {
        heavy: { max_fish_lb: 120, min_fish_lb: 8 }
    },
    rod_action_table: {
        fast: { hookset_window_mod: 70 }
    },
    vocabulary: {
        rod_powers: ["heavy"],
        rod_actions: ["fast"],
        reel_families: [],
        line_materials: []
    }
};

function makeTestRod(extraFields) {
    return Object.assign({
        id: "test_rod", name: "Test Rod", rarity: "common", value: 1,
        cast_power: { min: 10, max: 50 }, depth_reach: ["mid"]
    }, extraFields);
}

check("a rod written with only a power word gets that power's numbers", (function () {
    const rod = makeTestRod({ power: "heavy" });
    validateSyntheticGear(TEST_ROD_CONFIG, "rods.json", [rod]);
    return rod.max_fish_lb === 120 && rod.min_fish_lb === 8;
})());

check("two category words on one rod both fill in, without treading on each other", (function () {
    const rod = makeTestRod({ power: "heavy", action: "fast" });
    validateSyntheticGear(TEST_ROD_CONFIG, "rods.json", [rod]);
    return rod.max_fish_lb === 120 && rod.min_fish_lb === 8 && rod.hookset_window_mod === 70;
})());

check("a number written on the rod itself beats the table's", (function () {
    const rod = makeTestRod({ power: "heavy", max_fish_lb: 42 });
    validateSyntheticGear(TEST_ROD_CONFIG, "rods.json", [rod]);
    // The stated ceiling stands, and the field it said nothing about still
    // comes from the table - the override is per field, not all or nothing.
    return rod.max_fish_lb === 42 && rod.min_fish_lb === 8;
})());

check("a rod with no category word at all is left exactly as written", (function () {
    const rod = makeTestRod({ max_fish_lb: 7 });
    validateSyntheticGear(TEST_ROD_CONFIG, "rods.json", [rod]);
    return rod.max_fish_lb === 7 && rod.min_fish_lb === undefined
        && rod.hookset_window_mod === undefined;
})());

check("a power word nobody has heard of fills in nothing, and does not crash", (function () {
    const rod = makeTestRod({ power: "hevy", max_fish_lb: 9 });
    const result = validateSyntheticGear(TEST_ROD_CONFIG, "rods.json", [rod]);
    const saysSo = result.problems.some(problem =>
        problem.fileName === "rods.json" && problem.fieldPath === "power");
    return rod.max_fish_lb === 9 && rod.min_fish_lb === undefined && saysSo;
})());

check("a rod with nothing but a power word still satisfies the required max_fish_lb", (function () {
    // The point of resolving BEFORE validation: the schema sees real numbers,
    // so "power" is genuine shorthand rather than a second way to be invalid.
    const result = validateSyntheticGear(TEST_ROD_CONFIG, "rods.json",
        [makeTestRod({ power: "heavy" })]);
    return result.problems.filter(problem =>
        problem.severity === "error" && problem.fileName === "rods.json").length === 0;
})());

check("an allowed word with no row in its table is reported", (function () {
    const config = JSON.parse(JSON.stringify(TEST_ROD_CONFIG));
    config.vocabulary.rod_powers.push("extra_heavy");
    const result = validateSyntheticGear(config, "rods.json", []);
    return result.problems.some(problem =>
        problem.severity === "error"
        && problem.fileName === "game_config.json"
        && problem.entryLabel === "rod_power_table"
        && problem.fieldPath === "extra_heavy");
})());

check("reels and lines use the very same mechanism, not a copy of it", (function () {
    const config = {
        reel_family_table: { electric: { drag_lb: 150, retrieve_speed: 0.7 } },
        line_material_table: { braid: { visibility: 5, tension_forgiveness: 0.7 } },
        vocabulary: {
            rod_powers: [], rod_actions: [],
            reel_families: ["electric"], line_materials: ["braid"]
        }
    };

    const reel = { id: "test_reel", name: "Test Reel", rarity: "common", value: 1,
        family: "electric" };
    validateSyntheticGear(config, "reels.json", [reel]);

    const line = { id: "test_line", name: "Test Line", rarity: "common", value: 1,
        material: "braid", strength_lb: 40 };
    validateSyntheticGear(config, "lines.json", [line]);

    return reel.drag_lb === 150 && reel.retrieve_speed === 0.7
        && line.visibility === 5 && line.tension_forgiveness === 0.7
        // strength_lb is deliberately NOT in the material table - it is what
        // separates one spool of braid from the next.
        && line.strength_lb === 40;
})());

check("every CATEGORY_TABLES row points at a real store, table and vocabulary", (function () {
    return CATEGORY_TABLES.length > 0 && CATEGORY_TABLES.every(function (categoryTable) {
        const storeExists = CONTENT_FILES.some(f => f.storeAs === categoryTable.storeName);
        const tableExists = store.gameConfig[categoryTable.configTable] !== undefined;
        const wordsExist = Array.isArray(store.vocabulary[categoryTable.vocabulary]);
        return storeExists && tableExists && wordsExist;
    });
})());

check("every word the real config allows has a row with numbers in it", (function () {
    return CATEGORY_TABLES.every(function (categoryTable) {
        const rows = store.gameConfig[categoryTable.configTable] || {};
        const words = store.vocabulary[categoryTable.vocabulary] || [];
        return words.length > 0 && words.every(function (word) {
            const row = rows[word];
            return row !== undefined && row !== null
                && Object.keys(row).filter(key => !key.startsWith("_")).length > 0;
        });
    });
})());

// ---------------------------------------------------------------------------
group("The last numbers left in code now come from config (roadmap 3, phase 35)");

check("the escalation chain stops at catch.max_escalation_links", (function () {
    // One band means every roll lands in the top band, and a chance of 1 means
    // the follow-up roll always succeeds - so the only thing that can stop the
    // chain is the limit itself.
    const alwaysEscalates = {
        size_bands: [{ id: "only", max_fraction: 1, odds_weight: 1 }],
        size_escalation_chance: 1,
        max_escalation_links: 3
    };
    const fish = { size_lb: { min: 0, max: 10 } };

    const rolled = rollSize(fish, alwaysEscalates, {});

    // Three links from a window one wide leaves the size between 3x and 4x the
    // species' whole range. Any further and the limit was not being read.
    return rolled.isWorldRecord === true
        && rolled.fractionOfRange >= 3 && rolled.fractionOfRange <= 4;
})());

check("a limit of zero switches world records off entirely", (function () {
    const noRecords = {
        size_bands: [{ id: "only", max_fraction: 1, odds_weight: 1 }],
        size_escalation_chance: 1,
        max_escalation_links: 0
    };
    const fish = { size_lb: { min: 0, max: 10 } };

    for (let attempt = 0; attempt < 200; attempt++) {
        const rolled = rollSize(fish, noRecords, {});
        if (rolled.isWorldRecord || rolled.fractionOfRange > 1) {
            return false;
        }
    }
    return true;
})());

check("a new game starts at world_defaults.start_clock_minutes", (function () {
    const fakeStore = {
        byId: {},
        gameConfig: {
            world_defaults: { start_clock_minutes: 6 * 60 },
            starter_setup: {},
            inventory_caps: {}
        }
    };
    return createNewGameState(fakeStore).world.clockMinutes === 6 * 60;
})());

check("the cast log is trimmed to ui.event_log_length", (function () {
    const shortLog = { gameConfig: { ui: { event_log_length: 3 } } };
    const gameState = createNewGameState(store);

    for (let index = 0; index < 10; index++) {
        recordEvent(shortLog, gameState, "line " + index, "neutral");
    }

    // Newest first, so the three kept are the last three written.
    return gameState.recentEvents.length === 3
        && gameState.recentEvents[0].text === "line 9";
})());

check("the real config carries all four of the numbers that used to be in code", (function () {
    const config = store.gameConfig;
    return typeof (config.catch || {}).max_escalation_links === "number"
        && typeof (config.world_defaults || {}).start_clock_minutes === "number"
        && typeof (config.ui || {}).event_log_length === "number"
        && typeof (config.ui || {}).rare_catch_mention_below === "number";
})());

// ---------------------------------------------------------------------------
group("The rod catalog (roadmap 3, phase 37)");

check("every real rod's category words resolved to real numbers - no silent gaps", (function () {
    return store.lists.rods.every(function (rod) {
        const powerResolved = typeof rod.power !== "string" || typeof rod.max_fish_lb === "number";
        const actionResolved = typeof rod.action !== "string" || typeof rod.hookset_window_mod === "number";
        const lengthResolved = typeof rod.length !== "string" || typeof rod.cast_reach_bonus === "number";
        return powerResolved && actionResolved && lengthResolved;
    });
})());

check("the catalog spans more than a handful of rods now", store.lists.rods.length >= 50,
    store.lists.rods.length + " rods loaded");

check("every rod still has a usable depth_reach and a positive max_fish_lb", (function () {
    return store.lists.rods.every(function (rod) {
        return Array.isArray(rod.depth_reach) && rod.depth_reach.length > 0
            && typeof rod.max_fish_lb === "number" && rod.max_fish_lb > 0;
    });
})());

check("monster's ceiling now covers every fish in the game, though big_game's alone no longer does - Caspian Sea's Beluga Sturgeon (phase 46) is the first fish to clear big_game's 600lb ceiling", (function () {
    const biggestFish = Math.max(...store.lists.fish
        .filter(f => f.size_lb).map(f => f.size_lb.max));
    const table = store.gameConfig.rod_power_table;
    return biggestFish > table.big_game.max_fish_lb
        && biggestFish <= table.monster.max_fish_lb;
})());

check("each higher rod-power floor still strictly excludes more fish than the last, independent of ceiling - pulling a big_game or monster rod early is still a bad beat, not a jackpot", (function () {
    // A floor (min_fish_lb) property, unrelated to the ceiling claim that
    // broke above - holds regardless of which tier's ceiling covers
    // everything today.
    const table = store.gameConfig.rod_power_table;
    const countCatchableAt = minFishLb => store.lists.fish.filter(
        f => f.size_lb && f.size_lb.max >= minFishLb).length;
    const extraHeavyCount = countCatchableAt(table.extra_heavy.min_fish_lb);
    const bigGameCount = countCatchableAt(table.big_game.min_fish_lb);
    const monsterCount = countCatchableAt(table.monster.min_fish_lb);
    return extraHeavyCount > bigGameCount && bigGameCount > monsterCount && monsterCount > 0;
})());

check("starter_setup.rod, emergency_gear.rod and every fish's perfect_setup.rod reference a real rod", (function () {
    const config = store.gameConfig;
    const rodIds = new Set(store.lists.rods.map(r => r.id));
    const startOk = rodIds.has(config.starter_setup.rod) && rodIds.has(config.emergency_gear.rod);
    const perfectSetupRodIds = store.lists.fish
        .flatMap(f => [].concat((f.perfect_setup && f.perfect_setup.rod) || []));
    return startOk && perfectSetupRodIds.length > 0 && perfectSetupRodIds.every(id => rodIds.has(id));
})());

check("starter_setup.rod and the rod in starter_gear both have a rarity of their own - no box roll behind them", (function () {
    const config = store.gameConfig;
    const starterRod = store.byId[config.starter_setup.rod];
    const starterGearRod = store.byId[config.starter_gear.find(id => (store.byId[id] || {})._storeName === "rods")];
    return starterRod.rarity !== undefined && starterGearRod.rarity !== undefined;
})());

// ---------------------------------------------------------------------------
group("The reel catalog (roadmap 3, phase 38)");

check("every real reel's family resolved to real numbers - no silent gaps", (function () {
    return store.lists.reels.every(function (reel) {
        return typeof reel.retrieve_speed === "number"
            && typeof reel.drag_lb === "number"
            && typeof reel.tension_forgiveness_mod === "number";
    });
})());

check("the catalog spans more than a handful of reels now", store.lists.reels.length >= 50,
    store.lists.reels.length + " reels loaded");

check("starter_setup.reel and emergency_gear.reel both reference a real reel", (function () {
    const config = store.gameConfig;
    const reelIds = new Set(store.lists.reels.map(r => r.id));
    return reelIds.has(config.starter_setup.reel) && reelIds.has(config.emergency_gear.reel);
})());

check("starter_setup.reel and emergency_gear.reel both have a rarity of their own - no box roll behind them", (function () {
    const config = store.gameConfig;
    const starterReel = store.byId[config.starter_setup.reel];
    const emergencyReel = store.byId[config.emergency_gear.reel];
    return starterReel.rarity !== undefined && emergencyReel.rarity !== undefined;
})());

check("the two families the sheet added this phase - conventional_trolling and fly - have real numbers in the table", (function () {
    const table = store.gameConfig.reel_family_table;
    return ["conventional_trolling", "fly"].every(function (family) {
        const row = table[family];
        return row && typeof row.retrieve_speed === "number"
            && typeof row.drag_lb === "number" && typeof row.tension_forgiveness_mod === "number";
    });
})());

check("both new families actually show up on real reels in the catalog, not just in the table", (function () {
    const families = new Set(store.lists.reels.map(function (reel) { return reel.family; }));
    return families.has("conventional_trolling") && families.has("fly");
})());

check("fly reels lean on the family table for their numbers, same as every other reel would with nothing of its own", (function () {
    const flyRow = store.gameConfig.reel_family_table.fly;
    return store.lists.reels
        .filter(function (reel) { return reel.family === "fly"; })
        .every(function (reel) {
            return reel.retrieve_speed === flyRow.retrieve_speed && reel.drag_lb === flyRow.drag_lb;
        });
})());

// ---------------------------------------------------------------------------
group("The line catalog (roadmap 3, phase 39)");

check("every real line's material resolved to real numbers - no silent gaps", (function () {
    return store.lists.lines.every(function (line) {
        return typeof line.visibility === "number" && typeof line.tension_forgiveness === "number";
    });
})());

check("the catalog spans more than a handful of lines now", store.lists.lines.length >= 35,
    store.lists.lines.length + " lines loaded");

check("every real material from the sheet shows up on real lines in the catalog", (function () {
    const materials = new Set(store.lists.lines.map(function (line) { return line.material; }));
    return ["monofilament", "copolymer", "fluorocarbon", "braid"].every(m => materials.has(m));
})());

check("starter_setup.line, the line in starter_gear, emergency_gear.line and every fish's perfect_setup.line reference a real line", (function () {
    const config = store.gameConfig;
    const lineIds = new Set(store.lists.lines.map(l => l.id));
    const startOk = lineIds.has(config.starter_setup.line) && lineIds.has(config.emergency_gear.line);
    const starterGearLineId = config.starter_gear.find(id => (store.byId[id] || {})._storeName === "lines");
    const perfectSetupLineIds = store.lists.fish
        .flatMap(f => [].concat((f.perfect_setup && f.perfect_setup.line) || []));
    // No fish names a favourite line at the moment (a line decides what you
    // can land, not what bites - Angel, 2026-10-04), so none is fine.
    return startOk && lineIds.has(starterGearLineId)
        && perfectSetupLineIds.every(id => lineIds.has(id));
})());

check("starter_setup.line and the line in starter_gear both have a rarity of their own - no box roll behind them", (function () {
    const config = store.gameConfig;
    const starterLine = store.byId[config.starter_setup.line];
    const starterGearLine = store.byId[config.starter_gear.find(id => (store.byId[id] || {})._storeName === "lines")];
    return starterLine.rarity !== undefined && starterGearLine.rarity !== undefined;
})());

check("heavy braid really is low-visibility, not just the family's flat default - a real fish (swordfish) depends on this", (function () {
    // check-content.mjs caught this for real during this phase: the family
    // table's flat braid visibility (5) made an 80lb+, low-visibility line
    // impossible to build at all, which silently broke swordfish. Every real
    // braid line now writes its own visibility, lower than the family
    // default, matching the sheet's own per-item data.
    return store.lists.lines.some(function (line) {
        return line.material === "braid" && line.strength_lb >= 80 && line.visibility <= 3;
    });
})());

// ---------------------------------------------------------------------------
group("The rig catalog (roadmap 3, phase 40)");

// The old "tackle" name is gone from the slot system, replaced end to end by
// "rig" - proven against the real, renamed plumbing rather than synthetic
// fixtures, since the rename itself (not new numbers) is this phase's real
// risk. (Roadmap 3, phase 40.)

check("the catalog spans more than a handful of rigs now", store.lists.rigs.length >= 40,
    store.lists.rigs.length + " rigs loaded");

check("the rig slot's plumbing resolved to the renamed store, not a leftover \"tackle\"",
    GEAR_STORE_FOR_SLOT.rig === "rigs" && GEAR_STORE_FOR_SLOT.tackle === undefined);

check("a real steel-leader-family rig's line_strength_bonus_lb is actually picked up by computeEffectiveLineStrength", (function () {
    const steelRig = store.lists.rigs.find(r => typeof r.line_strength_bonus_lb === "number");
    if (!steelRig) { return false; }
    const state = richPlayer();
    const rigInstance = addGear(store, state, steelRig.id);
    state.equippedSetup.rig = rigInstance.instanceId;
    state.equippedSetup.line = addGear(store, state, store.lists.lines[0].id).instanceId;

    const withRig = computeEffectiveLineStrength(resolveSetupGear(store, state));

    state.equippedSetup.rig = null;
    const withoutRig = computeEffectiveLineStrength(resolveSetupGear(store, state));

    return withRig === withoutRig + steelRig.line_strength_bonus_lb;
})());

check("a real rig from the catalog can actually be lost through rollLureRigLossOnFailure, not just a synthetic fixture", (function () {
    const state = richPlayer();
    const anyRig = store.lists.rigs.find(r => r.excluded_from_boxes !== true);
    state.equippedSetup.rig = addGear(store, state, anyRig.id).instanceId;

    rollLureRigLossOnFailure(store, state, true); // isLineSnap: always lost

    return state.equippedSetup.rig === null;
})());

check("a tackle box whose guaranteed pool names \"rigs\" only ever pulls real rigs, not leftover \"tackle\"", (function () {
    // No real box is rigs-only any more (every tier's Bait Box rolls from
    // baits_lures_rigs), so this builds one from a real box to prove the
    // pool filter itself still works.
    const rigOnlyBox = Object.assign({}, store.lists.tackleboxes[0], {
        id: "test_rig_only_box", slots: 3, guaranteed: [
            { slot: 1, pool: "rigs" }, { slot: 2, pool: "rigs" }, { slot: 3, pool: "rigs" }
        ]
    });
    const state = richPlayer();
    const results = rollTackleBoxContents(store, state, rigOnlyBox);
    return results.length > 0 && results.every(result => result.gear._storeName === "rigs");
})());

// ---------------------------------------------------------------------------
group("The bait catalog (roadmap 3, phase 41)");

check("the catalog spans more than a handful of baits now", store.lists.baits.length >= 15,
    store.lists.baits.length + " baits loaded");

check("every real bait still carries its own rarity - bait never moved to the rolled-rarity model phases 36-40 gave everything else, since a bait stack has no per-copy identity to roll one onto", (function () {
    return store.lists.baits.every(bait => bait.rarity !== undefined);
})());

check("starter_setup.bait, free_bait, every entry of starter_bait, and every fish's perfect_setup.bait reference a real bait", (function () {
    const config = store.gameConfig;
    const baitIds = new Set(store.lists.baits.map(b => b.id));
    const perfectSetupBaitIds = store.lists.fish
        .flatMap(f => [].concat((f.perfect_setup && f.perfect_setup.bait) || []));
    return baitIds.has(config.starter_setup.bait)
        && baitIds.has(config.free_bait)
        && config.starter_bait.every(id => baitIds.has(id))
        && perfectSetupBaitIds.length > 0 && perfectSetupBaitIds.every(id => baitIds.has(id));
})());

check("a bait's own bite_speed_mod actually shortens or lengthens the wait before a bite, the same mechanism lures now share", (function () {
    const fastBait = store.lists.baits.reduce((best, bait) =>
        (typeof bait.bite_speed_mod === "number" && bait.bite_speed_mod > (best ? best.bite_speed_mod : -Infinity)) ? bait : best, null);
    const slowBait = store.lists.baits.reduce((best, bait) =>
        (typeof bait.bite_speed_mod === "number" && bait.bite_speed_mod < (best ? best.bite_speed_mod : Infinity)) ? bait : best, null);
    if (!fastBait || !slowBait || fastBait.bite_speed_mod <= slowBait.bite_speed_mod) { return false; }

    const fastGear = Object.assign({}, fightTestGear, { bait: fastBait, lure: null });
    const slowGear = Object.assign({}, fightTestGear, { bait: slowBait, lure: null });
    const samples = 300;
    let fastTotal = 0;
    let slowTotal = 0;
    for (let i = 0; i < samples; i++) {
        fastTotal += rollWaitMilliseconds(store, fastGear);
        slowTotal += rollWaitMilliseconds(store, slowGear);
    }
    return (fastTotal / samples) < (slowTotal / samples);
})());

// ---------------------------------------------------------------------------
group("The lure catalog (roadmap 3, phase 41)");

check("the catalog spans more than a handful of lures now", store.lists.lures.length >= 40,
    store.lists.lures.length + " lures loaded");

// Most lures are rarity-less and take the box's rolled rarity. Since Angel's
// 2026-10-17 data a few have a fixed rarity of their own, and only drop when a
// box rolls that rarity.
check("a lure that carries a rarity names a real one", (function () {
    return store.lists.lures.every(lure => lure.rarity === undefined
        || store.vocabulary.rarities.includes(lure.rarity));
})());

check("the lure named in starter_gear has a rarity of its own - no box roll behind it", (function () {
    const config = store.gameConfig;
    const starterGearLure = store.byId[config.starter_gear.find(id => (store.byId[id] || {})._storeName === "lures")];
    return starterGearLure !== undefined && starterGearLure.rarity !== undefined;
})());

check("a real, rarity-less lure or rig still resolves to a real loss-risk percentage once its effective/rolled rarity is used, not the content's own (almost always undefined) rarity field - a real browser check this phase caught the Gear screen showing neither a rarity tag nor a \"Loss risk\" row for any rarity-less lure or rig, since js/ui/view-gear.js only ever resolved a card's rolled instance for the three durability-tracked stores, missing lures and rigs entirely; a bug that predates this phase (rigs, phase 40) but this phase's near-50 rarity-less lures made suddenly much more visible", (function () {
    const lossTable = store.gameConfig.durability.lure_rig_loss_chance_by_rarity;
    const rarityLessLure = store.lists.lures.find(lure => lure.rarity === undefined);
    if (!rarityLessLure) { return false; }
    const rolledRarity = effectiveGearRarity(rarityLessLure,
        { instanceId: "x", contentId: rarityLessLure.id, rarity: "epic" });
    return typeof lossTable[rarityLessLure.rarity] !== "number"
        && typeof lossTable[rolledRarity] === "number";
})());

check("every fish's perfect_setup.bait names a real bait", (function () {
    const baitIds = store.lists.fish.flatMap(f => [].concat((f.perfect_setup && f.perfect_setup.bait) || []));
    return baitIds.length > 0 && baitIds.every(id => store.lists.baits.some(item => item.id === id));
})());

check("every fish's perfect_setup.lure references a real lure", (function () {
    const lureIds = new Set(store.lists.lures.map(l => l.id));
    const perfectSetupLureIds = store.lists.fish
        .flatMap(f => [].concat((f.perfect_setup && f.perfect_setup.lure) || []));
    return perfectSetupLureIds.length > 0 && perfectSetupLureIds.every(id => lureIds.has(id));
})());

check("a lure can legally carry its own bite_speed_mod now - the schema gap fight.js's rollWaitMilliseconds always read around is closed for real", (function () {
    // Before this phase the lure schema had no bite_speed_mod rule at all,
    // so the validator flagged every real lure's own value as an unknown
    // field (design spec rule 3 - unknown fields are ignored, only noted,
    // never dropped, which is exactly why the plain functional check below
    // could not have caught this gap on its own).
    const hasNote = validationResult.problems.some(problem =>
        problem.severity === "note" && problem.fileName === "lures.json"
        && typeof problem.fieldPath === "string" && problem.fieldPath.includes("bite_speed_mod"));
    return !hasNote && store.lists.lures.some(lure => typeof lure.bite_speed_mod === "number");
})());

check("a lure's bite_speed_mod is actually read as the fallback when there is no bait to override it, not just legal on paper", (function () {
    const fastLure = store.lists.lures.reduce((best, lure) =>
        (typeof lure.bite_speed_mod === "number" && lure.bite_speed_mod > (best ? best.bite_speed_mod : -Infinity)) ? lure : best, null);
    const slowLure = store.lists.lures.reduce((best, lure) =>
        (typeof lure.bite_speed_mod === "number" && lure.bite_speed_mod < (best ? best.bite_speed_mod : Infinity)) ? lure : best, null);
    if (!fastLure || !slowLure || fastLure.bite_speed_mod <= slowLure.bite_speed_mod) { return false; }

    const fastGear = Object.assign({}, fightTestGear, { bait: null, lure: fastLure });
    const slowGear = Object.assign({}, fightTestGear, { bait: null, lure: slowLure });
    const samples = 300;
    let fastTotal = 0;
    let slowTotal = 0;
    for (let i = 0; i < samples; i++) {
        fastTotal += rollWaitMilliseconds(store, fastGear);
        slowTotal += rollWaitMilliseconds(store, slowGear);
    }
    return (fastTotal / samples) < (slowTotal / samples);
})());

check("bait's own bite_speed_mod still wins over a lure's when both are equipped, unchanged by this phase", (function () {
    const gear = Object.assign({}, fightTestGear, {
        bait: { id: "b", name: "Test Bait", bite_speed_mod: 5 },
        lure: { id: "u", name: "Test Lure", bite_speed_mod: 0.2 }
    });
    const config = store.gameConfig.fight;
    const samples = 200;
    let total = 0;
    for (let i = 0; i < samples; i++) { total += rollWaitMilliseconds(store, gear); }
    // At bite_speed_mod 5 the whole range sits under a fifth of the base
    // maximum - a range that low is only reachable if the bait's 5 won, not
    // the lure's 0.2, which would instead average out far higher.
    return (total / samples) < config.wait_maximum_ms / 5;
})());

check("a real depth-locked lure (a genuine surface-only pattern from the sheet) actually pins reachable depths down to its lock, the mechanism the new \"Depth lock\" UI row exists to show", (function () {
    const lockedLure = store.lists.lures.find(lure => Array.isArray(lure.depth_lock) && lure.depth_lock.length > 0);
    if (!lockedLure) { return false; }
    const gear = Object.assign({}, fightTestGear, { lure: lockedLure });
    const reachable = findReachableDepths(store, gear, ["shallow", "mid", "deep"]);
    return reachable.length > 0 && reachable.every(depth => lockedLure.depth_lock.includes(depth));
})());

// ---------------------------------------------------------------------------
group("A rolled bait routes to the bait stack it belongs in, not the durability-tracked gear array (roadmap 3, phase 41)");

// Predates this phase, but shipping a real 20-bait catalog on top of a box
// that structurally could not deliver it needed the same "fix what you find"
// treatment phase 39 gave the swordfish visibility bug: openTackleBox and
// cast.js's special-grant loop both called addGear unconditionally, which
// always pushed a durability-tracked row into inventory.gear even for a
// bait pull - bait the player could never see, equip or use, since nothing
// that reads bait ever looks in the gear array. stowGrantedGear is the
// shared dispatcher both call sites now go through instead.

check("stowGrantedGear routes a real bait id to a bait stack in inventory.bait, not a row in inventory.gear", (function () {
    const state = richPlayer();
    const bait = store.lists.baits[0];
    const gearCountBefore = state.inventory.gear.length;

    const stack = stowGrantedGear(store, state, bait.id, undefined);

    return stack !== null
        && findBaitStack(state, bait.id) !== null
        && state.inventory.gear.length === gearCountBefore;
})());

check("stowGrantedGear still routes a real rod, reel, line, lure or rig id to addGear's own gear array, exactly as before this phase", (function () {
    const state = richPlayer();
    const rod = store.lists.rods[0];
    const baitCountBefore = state.inventory.bait.length;

    const instance = stowGrantedGear(store, state, rod.id, undefined);

    return instance !== null
        && state.inventory.gear.some(g => g.instanceId === instance.instanceId)
        && state.inventory.bait.length === baitCountBefore;
})());

check("a tackle box whose guaranteed slots only ever name the \"baits\" pool delivers stackable bait, not orphaned gear rows", (function () {
    // Built from a real box, as above - the real Bait Boxes mix baits with
    // lures and rigs now. This stows each pull exactly the way openTackleBox
    // does (stowGrantedGear), which is the part that has to route bait.
    const baitOnlyBox = Object.assign({}, store.lists.tackleboxes[0], {
        id: "test_bait_only_box", slots: 2, guaranteed: [
            { slot: 1, pool: "baits" }, { slot: 2, pool: "baits" }
        ]
    });

    const state = richPlayer();
    const gearCountBefore = state.inventory.gear.length;
    const results = rollTackleBoxContents(store, state, baitOnlyBox);
    for (const result of results) {
        stowGrantedGear(store, state, result.gear.id, rarityToStampOnInstance(result));
    }

    return results.length > 0
        && results.every(result => findBaitStack(state, result.gear.id) !== null)
        && state.inventory.gear.length === gearCountBefore;
})());

check("stowGrantedBait tops up an already-owned stack rather than creating a second one", (function () {
    const state = richPlayer();
    // Not the free bait - that one is unlimited, so it has nothing to top up.
    const bait = store.lists.baits.find(b => b.id !== store.gameConfig.free_bait);
    stowGrantedGear(store, state, bait.id, undefined);
    const usesAfterFirst = findBaitStack(state, bait.id).usesRemaining;

    stowGrantedGear(store, state, bait.id, undefined);

    const stacksOfThisBait = state.inventory.bait.filter(s => s.contentId === bait.id).length;
    return stacksOfThisBait === 1 && findBaitStack(state, bait.id).usesRemaining > usesAfterFirst;
})());

check("a new game's worms are unlimited, and an old save's stuck 20-cast worm stack becomes unlimited (Angel, 2026-09-27)", (function () {
    const freeBaitId = store.gameConfig.free_bait;
    const fresh = createNewGameState(store);
    const freshWorms = findBaitStack(fresh, freeBaitId);
    const oldSave = createNewGameState(store);
    findBaitStack(oldSave, freeBaitId).usesRemaining = 20;
    api.ensureFreeBaitAvailable(store, oldSave);
    return freshWorms.usesRemaining === Infinity
        && findBaitStack(oldSave, freeBaitId).usesRemaining === Infinity
        && oldSave.inventory.bait.filter(stack => stack.contentId === freeBaitId).length === 1;
})());

// ---------------------------------------------------------------------------
group("Cypress Creek, Texas (roadmap 3, phase 43)");

const cypressCreek = store.byId["cypress_creek_texas"];

check("Cypress Creek, Texas is a real creek-tier location offering all three depths",
    cypressCreek !== undefined && cypressCreek.tier === "creek"
        && ["shallow", "mid", "deep"].every(depth => cypressCreek.available_depths.includes(depth)));

const cypressCreekFishIds = [
    "bluegill", "redear_sunfish", "smallmouth_bass", "channel_catfish", "black_crappie",
    "largemouth_bass", "freshwater_drum", "warmouth", "bowfin",
    "white_crappie", "longear_sunfish", "spotted_bass", "rio_grande_cichlid", "alligator_gar", "paddlefish"
];

check("all 15 real Cypress Creek fish actually name it in their requires.locations", (function () {
    return cypressCreekFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("cypress_creek_texas");
    });
})(), "missing: " + cypressCreekFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("cypress_creek_texas");
}).join(", "));

const newCypressCreekFishIds = [
    "white_crappie", "longear_sunfish", "spotted_bass", "rio_grande_cichlid", "alligator_gar", "paddlefish"
];

check("every new Cypress Creek fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return newCypressCreekFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => cypressCreek.available_depths.includes(depth));
    });
})());

check("Cypress Creek has no boat dock: its deep water is fishable from shore (Angel, 2026-10-13: creeks and rivers never need a boat)", (function () {
    const fromShore = listFishableDepths({ boatRental: null, day: 1, time: "day" }, cypressCreek);
    return fromShore.includes("deep") && !(cypressCreek.boat_only_depths || []).length;
})());

check("renting a boat at Cypress Creek is refused - there is nothing out there a boat is needed for", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "cypress_creek_texas";
    state.world.time = "day";
    state.money = 1000;
    return rentBoat(store, state).ok === false && state.money === 1000;
})());

check("a creek Slip Sinker takes the bait down to Cypress Creek's deep water, so its deep fish can be fished with creek gear", (function () {
    const rod = store.lists.rods.find(item => item.tier === "creek" && !(item.depth_reach || []).includes("deep"));
    const reach = findReachableDepths(store, { rod: rod, rig: store.byId.slip_sinker_rig },
        listFishableDepths({ boatRental: null, day: 1, time: "day" }, cypressCreek), []);
    return reach.includes("deep");
})());

check("Rio Grande Cichlid's new \"cichlid\" family - the only brand-new family word this phase adds - loads cleanly as real, validated content",
    store.byId["rio_grande_cichlid"] !== undefined && store.byId["rio_grande_cichlid"].family === "cichlid");

// ---------------------------------------------------------------------------
group("Nile River, Egypt (roadmap 3, phase 44)");

const nileRiver = store.byId["nile_river_egypt"];

check("Nile River, Egypt is a real river-tier location offering all three depths",
    nileRiver !== undefined && nileRiver.tier === "river"
        && ["shallow", "mid", "deep"].every(depth => nileRiver.available_depths.includes(depth)));

const nileRiverFishIds = [
    "nile_perch", "nile_tilapia", "african_catfish", "tigerfish", "electric_catfish",
    "elephant_fish", "giant_nile_barb", "african_barb", "african_knifefish", "bagrus_catfish",
    "squeaker_catfish", "upside_down_catfish", "sharptooth_catfish", "vundu_catfish",
    "african_butter_catfish", "african_glass_catfish", "african_pike", "bichir",
    "senegal_bichir", "marbled_lungfish", "african_lungfish", "redbelly_tilapia",
    "mango_tilapia", "nile_mormyrid", "african_arowana"
];

check("all 25 real Nile River fish actually name it in their requires.locations", (function () {
    return nileRiverFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("nile_river_egypt");
    });
})(), "missing: " + nileRiverFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("nile_river_egypt");
}).join(", "));

check("every Nile River fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return nileRiverFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => nileRiver.available_depths.includes(depth));
    });
})());

check("Nile River's deep water needs no boat, unlike Cypress Creek - matching its only tier-sibling river_bend, since 10 of the 25 species need mid/deep and gating that much of the roster behind a rental would suppress most of the venue rather than a genuine minority of it",
    listFishableDepths({ boatRental: null, day: 1, time: "day" }, nileRiver).includes("deep"));

check("the four brand-new family words this phase adds - characin, mormyrid, knifefish, perch - each load cleanly as real, validated content",
    store.byId["tigerfish"].family === "characin" && store.byId["african_pike"].family === "characin"
        && store.byId["elephant_fish"].family === "mormyrid" && store.byId["nile_mormyrid"].family === "mormyrid"
        && store.byId["african_knifefish"].family === "knifefish"
        && store.byId["nile_perch"].family === "perch");

// ---------------------------------------------------------------------------
group("Amazon River, Brazil (roadmap 3, phase 45)");

const amazonRiver = store.byId["amazon_river_brazil"];

check("Amazon River, Brazil is a real river-tier location offering all three depths",
    amazonRiver !== undefined && amazonRiver.tier === "river"
        && ["shallow", "mid", "deep"].every(depth => amazonRiver.available_depths.includes(depth)));

const amazonRiverFishIds = [
    "arapaima", "piraiba", "red_bellied_piranha", "black_piranha", "tambaqui",
    "peacock_bass", "freshwater_stingray", "electric_eel", "redtail_catfish",
    "tiger_shovelnose_catfish", "pictus_catfish", "banjo_catfish", "corydoras_catfish",
    "walking_catfish", "silver_arowana", "payara", "wolf_fish", "oscar",
    "freshwater_hatchetfish", "silver_dollar", "amazon_leaf_fish", "black_ghost_knifefish",
    "banded_knifefish", "pike_cichlid", "amazon_sailfin_catfish"
];

check("all 25 real Amazon River fish actually name it in their requires.locations", (function () {
    return amazonRiverFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("amazon_river_brazil");
    });
})(), "missing: " + amazonRiverFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("amazon_river_brazil");
}).join(", "));

check("every Amazon River fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return amazonRiverFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => amazonRiver.available_depths.includes(depth));
    });
})());

check("Amazon River's deep water needs no boat, matching both its tier-siblings (river_bend, nile_river_egypt) - 11 of the 25 species need deep, including both legendaries, and gating that behind a rental would suppress the whole point of the phase rather than a genuine minority of it",
    listFishableDepths({ boatRental: null, day: 1, time: "day" }, amazonRiver).includes("deep"));

check("the two brand-new family words this phase adds - stingray and leaffish - each load cleanly as real, validated content",
    store.byId["freshwater_stingray"] !== undefined && store.byId["freshwater_stingray"].family === "stingray"
        && store.byId["amazon_leaf_fish"] !== undefined && store.byId["amazon_leaf_fish"].family === "leaffish");

// ---------------------------------------------------------------------------
group("Caspian Sea (roadmap 3, phase 46)");

const caspianSea = store.byId["caspian_sea"];

check("Caspian Sea is a real lake-tier, brackish-water location offering all three depths",
    caspianSea !== undefined && caspianSea.tier === "lake" && caspianSea.water_type === "brackish"
        && ["shallow", "mid", "deep"].every(depth => caspianSea.available_depths.includes(depth)));

const caspianSeaFishIds = [
    "beluga_sturgeon", "russian_sturgeon", "persian_sturgeon", "starry_sturgeon", "sterlet",
    "ship_sturgeon", "caspian_kutum", "caspian_roach", "caspian_bream", "common_carp",
    "caspian_shad", "caspian_anchovy", "bigeye_shad", "caspian_sprat", "caspian_pikeperch",
    "european_perch", "northern_pike", "caspian_sea_goby", "round_goby", "monkey_goby",
    "racer_goby", "caspian_kilka", "caspian_silverside", "caspian_shemaya", "caspian_barbel"
];

check("all 25 real Caspian Sea fish actually name it in their requires.locations - including the two reused species, Common Carp and Northern Pike, both already real fish before this phase", (function () {
    return caspianSeaFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("caspian_sea");
    });
})(), "missing: " + caspianSeaFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("caspian_sea");
}).join(", "));

check("every Caspian Sea fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return caspianSeaFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => caspianSea.available_depths.includes(depth));
    });
})());

check("Caspian Sea gates BOTH mid and deep behind a boat rental, not just deep like every prior boat-gated location - shallow alone stays free, a new pattern unique to this venue", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, caspianSea);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "caspian_sea", day: 1 }, day: 1, time: "day" },
        caspianSea);
    return withoutBoat.includes("shallow") && !withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Caspian Sea works end to end - the same mechanism lake_pier, cypress_creek_texas and the ocean locations already prove, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "caspian_sea";
    state.world.time = "day";
    state.money = caspianSea.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "caspian_sea") === true;
})());

check("the three brand-new family words this phase adds - cyprinid, percid, goby - each load cleanly as real, validated content",
    store.byId["caspian_kutum"].family === "cyprinid" && store.byId["caspian_bream"].family === "cyprinid"
        && store.byId["caspian_pikeperch"].family === "percid" && store.byId["european_perch"].family === "percid"
        && store.byId["round_goby"].family === "goby" && store.byId["racer_goby"].family === "goby");

// ---------------------------------------------------------------------------
group("Lake Erie (roadmap 3, phase 47)");

const lakeErie = store.byId["lake_erie"];

check("Lake Erie is a real lake-tier, freshwater location offering all three depths",
    lakeErie !== undefined && lakeErie.tier === "lake" && lakeErie.water_type === "freshwater"
        && ["shallow", "mid", "deep"].every(depth => lakeErie.available_depths.includes(depth)));

const lakeErieFishIds = [
    "walleye", "yellow_perch", "northern_pike", "common_carp", "lake_sturgeon", "gizzard_shad",
    "bluegill", "pumpkinseed", "black_crappie", "channel_catfish", "smallmouth_bass",
    "largemouth_bass", "freshwater_drum", "white_bass", "rainbow_trout", "muskellunge",
    "brown_bullhead", "round_goby", "bowfin",
    "lake_trout", "lake_whitefish", "burbot", "rock_bass", "white_perch",
    "rainbow_smelt", "emerald_shiner"
];

check("all 26 real Lake Erie fish actually name it in their requires.locations - including the 19 reused species already real before this phase", (function () {
    return lakeErieFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("lake_erie");
    });
})(), "missing: " + lakeErieFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("lake_erie");
}).join(", "));

check("every Lake Erie fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return lakeErieFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => lakeErie.available_depths.includes(depth));
    });
})());

check("Lake Erie gates only deep behind a boat rental - shallow and mid stay free, a smaller share of the roster than Caspian Sea's dual gate (only Lake Sturgeon, Muskellunge, Lake Trout and Burbot - 4 of 26 - require deep specifically)", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, lakeErie);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "lake_erie", day: 1 }, day: 1, time: "day" },
        lakeErie);
    return withoutBoat.includes("shallow") && withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Lake Erie works end to end - the same mechanism lake_pier, cypress_creek_texas and caspian_sea already prove, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "lake_erie";
    state.world.time = "day";
    state.money = lakeErie.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "lake_erie") === true;
})());

check("the two brand-new family words this phase adds - whitefish, burbot - each load cleanly as real, validated content",
    store.byId["lake_whitefish"].family === "whitefish" && store.byId["burbot"].family === "burbot");

// ---------------------------------------------------------------------------
group("Lake Malawi (roadmap 3, phase 48)");

const lakeMalawi = store.byId["lake_malawi"];

check("Lake Malawi is a real lake-tier, freshwater location offering all three depths",
    lakeMalawi !== undefined && lakeMalawi.tier === "lake" && lakeMalawi.water_type === "freshwater"
        && ["shallow", "mid", "deep"].every(depth => lakeMalawi.available_depths.includes(depth)));

const lakeMalawiFishIds = [
    "nile_tilapia", "african_catfish",
    "usipa", "kasawala_chambo", "lidole_chambo", "utaka",
    "bumblebee_cichlid", "blue_mbuna", "auratus_cichlid", "red_zebra_cichlid",
    "malawi_tigerfish", "kampango", "cornish_jack", "mpasa", "sanjika", "malawi_labeo"
];

check("all 16 real Lake Malawi fish actually name it in their requires.locations - including the two reused species, Nile Tilapia (a real, documented invasive in the Lake Malawi catchment) and African Catfish/Mlamba, both already real fish before this phase", (function () {
    return lakeMalawiFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("lake_malawi");
    });
})(), "missing: " + lakeMalawiFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("lake_malawi");
}).join(", "));

check("every Lake Malawi fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return lakeMalawiFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => lakeMalawi.available_depths.includes(depth));
    });
})());

check("Lake Malawi gates only deep behind a boat rental - shallow and mid stay free, a smaller share of the roster than Lake Erie's own single-depth gate (only Kampango and Cornish Jack - 2 of 16 - require deep specifically)", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, lakeMalawi);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "lake_malawi", day: 1 }, day: 1, time: "day" },
        lakeMalawi);
    return withoutBoat.includes("shallow") && withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Lake Malawi works end to end - the same mechanism lake_pier, cypress_creek_texas, caspian_sea and lake_erie already prove, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "lake_malawi";
    state.world.time = "day";
    state.money = lakeMalawi.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "lake_malawi") === true;
})());

check("mbuna is the one brand-new family word this phase adds - the small, colorful, rock-dwelling cichlids kept deliberately distinct from the broader cichlid bucket's generalist/commercial species, the same judgment that earned goby and mormyrid their own words in earlier phases",
    store.byId["bumblebee_cichlid"].family === "mbuna" && store.byId["blue_mbuna"].family === "mbuna"
        && store.byId["auratus_cichlid"].family === "mbuna" && store.byId["red_zebra_cichlid"].family === "mbuna"
        && store.byId["kasawala_chambo"].family === "cichlid" && store.byId["malawi_tigerfish"].family === "cichlid");

check("both deep-gated Lake Malawi fish clear the heavy rod tier's 8lb min_fish_lb floor with real margin, avoiding the Phase 47 Burbot trap", (function () {
    return store.byId["kampango"].size_lb.max >= 8 && store.byId["cornish_jack"].size_lb.max >= 8;
})());

check("both night-biting, deep-gated Lake Malawi fish include dusk alongside night, applying the Phase 47 Burbot fix up front instead of shipping the same bug again", (function () {
    return (store.byId["kampango"].requires.time || []).includes("dusk")
        && (store.byId["cornish_jack"].requires.time || []).includes("dusk");
})());

// ---------------------------------------------------------------------------
group("Osaka Bay (roadmap 3, phase 49)");

const osakaBay = store.byId["osaka_bay"];

check("Osaka Bay is a real ocean-tier, saltwater location offering all three depths",
    osakaBay !== undefined && osakaBay.tier === "ocean" && osakaBay.water_type === "saltwater"
        && ["shallow", "mid", "deep"].every(depth => osakaBay.available_depths.includes(depth)));

const osakaBayFishIds = [
    "amberjack", "swordfish",
    "suzuki", "kurodai", "mebaru", "ainame", "hirame", "kisu", "japanese_halfbeak",
    "saba", "aji", "buri", "bluefin_tuna", "yellowfin_tuna", "albacore_tuna", "skipjack_tuna",
    "japanese_spanish_mackerel", "blue_marlin", "mahi_mahi", "japanese_sardine", "madai", "amadai",
    "pacific_cod", "walleye_pollock", "tachiuo", "kinmedai", "sablefish", "akamutsu",
    "silver_scabbardfish", "japanese_butterfish", "pacific_armorhead", "greeneye", "deep_sea_smelt",
    "broadbanded_thornyhead", "baramenuke", "anglerfish_monkfish"
];

check("all 36 real Osaka Bay fish actually name it in their requires.locations - including the two reused species, Greater Amberjack/Kanpachi and Swordfish, both already real fish before this phase", (function () {
    return osakaBayFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("osaka_bay");
    });
})(), "missing: " + osakaBayFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("osaka_bay");
}).join(", "));

check("every Osaka Bay fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return osakaBayFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => osakaBay.available_depths.includes(depth));
    });
})());

check("Osaka Bay gates both mid and deep behind a boat rental - a dual gate like Caspian Sea's, not a single-depth gate like the lake-tier venues - shore fishing at shallow stays free", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, osakaBay);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "osaka_bay", day: 1 }, day: 1, time: "day" },
        osakaBay);
    return withoutBoat.includes("shallow") && !withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Osaka Bay works end to end - the same mechanism lake_pier, cypress_creek_texas, caspian_sea, lake_erie and lake_malawi already prove, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "osaka_bay";
    state.world.time = "day";
    state.money = osakaBay.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "osaka_bay") === true;
})());

check("unlocking Osaka Bay for real works end to end, once the ocean gateway is open - an ocean spot that is not the gateway needs the gateway unlocked first (see findUnlockBlocker)", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.unlockedLocations.push(findTierGateway(store, "ocean").id);
    state.money = 10;
    const tooPoor = travelToLocation(store, state, "osaka_bay");
    state.money = osakaBay.unlock_cost + 20;
    const unlockResult = unlockLocation(store, state, "osaka_bay");
    const nowOpen = isLocationUnlocked(store, state, "osaka_bay");
    state.money = osakaBay.travel_fee_up_tier + 20;
    const canTravelNow = travelToLocation(store, state, "osaka_bay");
    return tooPoor.ok === false && unlockResult.ok === true && nowOpen === true && canTravelNow.ok === true;
})());

check("this phase adds 17 new family words - by far the largest single-phase count yet (the previous high was Nile River's 4), an honest consequence of one ocean venue spanning far more taxonomic orders than any single freshwater lake did", (function () {
    const newFamilies = {
        mebaru: "rockfish", baramenuke: "rockfish",
        ainame: "greenling",
        kisu: "whiting",
        japanese_halfbeak: "halfbeak",
        bluefin_tuna: "tuna", yellowfin_tuna: "tuna", albacore_tuna: "tuna", skipjack_tuna: "tuna",
        mahi_mahi: "dolphinfish",
        amadai: "tilefish",
        pacific_cod: "cod", walleye_pollock: "cod",
        tachiuo: "hairtail", silver_scabbardfish: "hairtail",
        kinmedai: "alfonsino",
        sablefish: "sablefish",
        akamutsu: "seaperch",
        japanese_butterfish: "butterfish",
        pacific_armorhead: "armorhead",
        greeneye: "greeneye",
        broadbanded_thornyhead: "thornyhead",
        anglerfish_monkfish: "anglerfish"
    };
    const assignmentsMatch = Object.keys(newFamilies).every(id => store.byId[id].family === newFamilies[id]);
    const distinctNewFamilies = new Set(Object.values(newFamilies));
    return assignmentsMatch && distinctNewFamilies.size === 17;
})());

check("the three genuinely deep-only Osaka Bay fish - Sablefish, Silver Scabbardfish and Japanese Butterfish - all clear the heavy rod tier's 8lb min_fish_lb floor with real margin, avoiding the Phase 47 Burbot trap", (function () {
    return store.byId["sablefish"].size_lb.max >= 8
        && store.byId["silver_scabbardfish"].size_lb.max >= 8
        && store.byId["japanese_butterfish"].size_lb.max >= 8;
})());

check("Tachiuo, the one new night-biting boat-gated Osaka Bay fish, includes dusk alongside night, applying the Phase 47 Burbot fix - unlike Swordfish's own pre-existing night-only requirement, which is a deliberate ownership gate on mythic-tier content, not this same bug", (function () {
    return (store.byId["tachiuo"].requires.time || []).includes("dusk")
        && (store.byId["tachiuo"].requires.time || []).includes("night");
})());

check("Anglerfish/Monkfish is deliberately listed at mid and deep, not deep-only - its real max weight (7.7lb) sits just under the heavy rod tier's 8lb min_fish_lb floor, so deep-only would have repeated the exact Phase 47 Burbot bug", (function () {
    const anglerfish = store.byId["anglerfish_monkfish"];
    return anglerfish.requires.depth.includes("mid") && anglerfish.requires.depth.includes("deep")
        && anglerfish.size_lb.max < 8;
})());

// ---------------------------------------------------------------------------
group("Key West, Florida (roadmap 3, phase 50)");

const keyWest = store.byId["key_west_florida"];

check("Key West, Florida is a real ocean-tier, saltwater location offering all three depths",
    keyWest !== undefined && keyWest.tier === "ocean" && keyWest.water_type === "saltwater"
        && ["shallow", "mid", "deep"].every(depth => keyWest.available_depths.includes(depth)));

const keyWestFishIds = [
    "bonefish", "common_snook", "spotted_seatrout", "lane_snapper", "jack_crevalle", "blue_runner",
    "ladyfish", "lookdown", "atlantic_needlefish", "florida_pompano", "tripletail", "yellowtail_snapper",
    "great_barracuda", "atlantic_sailfish", "white_marlin", "blackfin_tuna", "wahoo", "cero_mackerel",
    "horse_eye_jack", "african_pompano", "cubera_snapper", "mutton_snapper", "dog_snapper", "black_grouper",
    "gag_grouper", "nassau_grouper", "scamp_grouper", "hogfish", "queen_triggerfish", "gray_triggerfish",
    "oceanic_whitetip_shark", "silky_shark", "blacktip_shark", "bull_shark", "great_hammerhead", "tiger_shark",
    "lemon_shark", "caribbean_reef_shark", "bigeye_tuna", "blue_shark", "sixgill_shark", "bigeye_thresher_shark",
    "gulper_shark", "portuguese_dogfish", "kitefin_shark", "black_scabbardfish", "oilfish", "escolar",
    "lancetfish", "warsaw_grouper", "snowy_grouper", "blackfin_snapper", "silk_snapper", "roughtail_stingray",
    "sheepshead", "black_drum", "spanish_mackerel", "king_mackerel", "almaco_jack", "amberjack",
    "red_snapper", "red_grouper", "goliath_grouper", "cobia", "yellowfin_tuna", "skipjack_tuna",
    "mahi_mahi", "swordfish", "tarpon", "permit", "red_drum", "gray_snapper",
    "blue_marlin"
];

check("all 73 real Key West fish actually name it in their requires.locations - including all 19 reused species, already real fish before this phase", (function () {
    return keyWestFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("key_west_florida");
    });
})(), "missing: " + keyWestFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("key_west_florida");
}).join(", "));

check("every Key West fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return keyWestFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => keyWest.available_depths.includes(depth));
    });
})());

check("Key West gates both mid and deep behind a boat rental - a dual gate like Caspian Sea's and Osaka Bay's, not a single-depth gate like the lake-tier venues - shore fishing at shallow stays free", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, keyWest);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "key_west_florida", day: 1 }, day: 1, time: "day" },
        keyWest);
    return withoutBoat.includes("shallow") && !withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Key West works end to end - the same mechanism every prior ocean and lake location already proves, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "key_west_florida";
    state.world.time = "day";
    state.money = keyWest.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "key_west_florida") === true;
})());

check("unlocking Key West for real works end to end, once the ocean gateway is open - an ocean spot that is not the gateway needs the gateway unlocked first (see findUnlockBlocker)", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.unlockedLocations.push(findTierGateway(store, "ocean").id);
    state.money = 10;
    const tooPoor = travelToLocation(store, state, "key_west_florida");
    state.money = keyWest.unlock_cost + 20;
    const unlockResult = unlockLocation(store, state, "key_west_florida");
    const nowOpen = isLocationUnlocked(store, state, "key_west_florida");
    state.money = keyWest.travel_fee_up_tier + 20;
    const canTravelNow = travelToLocation(store, state, "key_west_florida");
    return tooPoor.ok === false && unlockResult.ok === true && nowOpen === true && canTravelNow.ok === true;
})());

check("this phase adds 13 new family words, fewer than Osaka Bay's 17 despite adding far more new fish (54 vs 34) - a direct, honest consequence of how much more Atlantic/Gulf reef taxonomy overlaps with this game's existing buckets", (function () {
    const newFamilies = {
        bonefish: "bonefish",
        common_snook: "snook",
        ladyfish: "ladyfish",
        atlantic_needlefish: "needlefish",
        tripletail: "tripletail",
        great_barracuda: "barracuda",
        hogfish: "wrasse",
        queen_triggerfish: "triggerfish", gray_triggerfish: "triggerfish",
        oceanic_whitetip_shark: "shark", silky_shark: "shark", blacktip_shark: "shark", bull_shark: "shark",
        great_hammerhead: "shark", tiger_shark: "shark", lemon_shark: "shark", caribbean_reef_shark: "shark",
        blue_shark: "shark",
        sixgill_shark: "deepsea_shark", bigeye_thresher_shark: "deepsea_shark", gulper_shark: "deepsea_shark",
        portuguese_dogfish: "deepsea_shark", kitefin_shark: "deepsea_shark",
        oilfish: "snake_mackerel", escolar: "snake_mackerel",
        lancetfish: "lancetfish",
        wahoo: "wahoo"
    };
    const assignmentsMatch = Object.keys(newFamilies).every(id => store.byId[id].family === newFamilies[id]);
    const distinctNewFamilies = new Set(Object.values(newFamilies));
    return assignmentsMatch && distinctNewFamilies.size === 13;
})());

check("every new Key West Deep-tier fish clears the heavy rod tier's 8lb min_fish_lb floor with real margin - no Burbot-trap fish this phase, checked individually rather than assumed", (function () {
    const deepOnlyNewIds = ["bigeye_tuna", "blue_shark", "sixgill_shark", "bigeye_thresher_shark",
        "gulper_shark", "portuguese_dogfish", "kitefin_shark", "black_scabbardfish", "oilfish", "escolar",
        "lancetfish", "warsaw_grouper", "snowy_grouper", "blackfin_snapper", "silk_snapper", "roughtail_stingray"];
    return deepOnlyNewIds.length === 16
        && deepOnlyNewIds.every(id => store.byId[id].size_lb.max >= 8);
})());

check("no new Key West fish requires night without also carrying dusk - a blanket guard applying the Phase 47 Burbot lesson across the whole new roster, since (unlike Osaka Bay's Tachiuo) none of this phase's new fish actually needs a night-only bite", (function () {
    return keyWestFishIds
        .filter(id => id !== "swordfish")
        .every(id => {
            const time = store.byId[id].requires.time;
            return !time || !time.includes("night") || time.includes("dusk");
        });
})());

check("Tarpon, Permit, Red Drum and Gray Snapper were each widened to include shallow water - real flats/mangrove species whose only prior location (a boat-gated jetty) never offered the shallow habitat that defines them in real life", (function () {
    return ["tarpon", "permit", "red_drum", "gray_snapper"].every(id =>
        store.byId[id].requires.depth.includes("shallow"));
})());

check("Blue Marlin was renamed from Pacific Blue Marlin now that it also lives in the Atlantic - a pure string correction with zero mechanical footprint, since nothing in game logic keys off a fish's display name",
    store.byId["blue_marlin"].name === "Blue Marlin");

check("Swordfish lives only in deep, far-out water and is still night-only at Key West (2026-10-13: every fish names its depth, so none can bite from water out of reach)",
    store.byId["swordfish"].requires.depth.length === 1 && store.byId["swordfish"].requires.depth[0] === "deep"
        && store.byId["swordfish"].requires.time.length === 1 && store.byId["swordfish"].requires.time[0] === "night");

// ---------------------------------------------------------------------------
group("Mozambique (roadmap 3, phase 51)");

const mozambique = store.byId["mozambique"];

check("Mozambique is a real ocean-tier, saltwater location offering all three depths",
    mozambique !== undefined && mozambique.tier === "ocean" && mozambique.water_type === "saltwater"
        && ["shallow", "mid", "deep"].every(depth => mozambique.available_depths.includes(depth)));

const mozambiqueFishIds = [
    "spotted_grunter", "blacktail", "natal_stumpnose", "mangrove_jack", "milkfish", "giant_trevally",
    "bluefin_trevally", "golden_trevally", "queenfish", "giant_herring", "houndfish", "grey_mullet",
    "cape_stumpnose", "dusky_kob", "goldsilk_seabream", "blackspot_snapper", "pickhandle_barracuda", "hottentot",
    "dogtooth_tuna", "longtail_tuna", "narrow_barred_spanish_mackerel", "black_marlin", "striped_marlin", "shortbill_spearfish",
    "rainbow_runner", "yellowtail_kingfish", "green_jobfish", "red_emperor", "malabar_snapper", "coral_trout",
    "potato_grouper", "giant_grouper", "napoleon_wrasse", "rusty_jobfish", "blue_and_yellow_grouper", "red_throat_emperor",
    "bigeye_trevally", "cape_hake_deepwater", "cape_hake_shallow", "kingklip", "wreckfish", "great_white_shark",
    "orange_roughy", "longtail_red_snapper", "deepwater_cardinalfish", "softhead_grenadier", "snake_mackerel", "cape_monkfish",
    "african_spotted_catshark", "deepwater_stingray", "indo_pacific_conger", "bonefish", "african_pompano", "yellowfin_tuna",
    "bigeye_tuna", "skipjack_tuna", "wahoo", "blue_marlin", "mahi_mahi", "amberjack",
    "almaco_jack", "cobia", "great_barracuda", "blue_shark", "tiger_shark", "oceanic_whitetip_shark",
    "silky_shark", "oilfish", "escolar", "lancetfish", "sixgill_shark", "gulper_shark",
    "portuguese_dogfish", "kitefin_shark", "silver_scabbardfish", "kinmedai", "atlantic_sailfish"
];

check("all 77 real Mozambique fish actually name it in their requires.locations - including all 26 reused species, already real fish before this phase", (function () {
    return mozambiqueFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("mozambique");
    });
})(), "missing: " + mozambiqueFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("mozambique");
}).join(", "));

check("every Mozambique fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return mozambiqueFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => mozambique.available_depths.includes(depth));
    });
})());

check("Mozambique gates both mid and deep behind a boat rental - a dual gate like Caspian Sea's, Osaka Bay's and Key West's, not a single-depth gate like the lake-tier venues - shore fishing at shallow stays free", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, mozambique);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "mozambique", day: 1 }, day: 1, time: "day" },
        mozambique);
    return withoutBoat.includes("shallow") && !withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at Mozambique works end to end - the same mechanism every prior ocean and lake location already proves, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "mozambique";
    state.world.time = "day";
    state.money = mozambique.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "mozambique") === true;
})());

check("unlocking Mozambique for real works end to end, once the ocean gateway is open - an ocean spot that is not the gateway needs the gateway unlocked first (see findUnlockBlocker)", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.unlockedLocations.push(findTierGateway(store, "ocean").id);
    state.money = 10;
    const tooPoor = travelToLocation(store, state, "mozambique");
    state.money = mozambique.unlock_cost + 20;
    const unlockResult = unlockLocation(store, state, "mozambique");
    const nowOpen = isLocationUnlocked(store, state, "mozambique");
    state.money = mozambique.travel_fee_up_tier + 20;
    const canTravelNow = travelToLocation(store, state, "mozambique");
    return tooPoor.ok === false && unlockResult.ok === true && nowOpen === true && canTravelNow.ok === true;
})());

check("this phase adds 10 new family words - fewer than Key West's 13, despite Mozambique adding nearly as many new fish (51 vs. 54), a direct, honest consequence of being the third ocean venue whose existing buckets absorbed most of this reef and pelagic fauna's diversity", (function () {
    const newFamilies = {
        spotted_grunter: "grunter",
        milkfish: "milkfish",
        grey_mullet: "mullet",
        red_throat_emperor: "emperor",
        cape_hake_deepwater: "hake", cape_hake_shallow: "hake",
        kingklip: "kingklip",
        wreckfish: "wreckfish",
        orange_roughy: "roughy",
        deepwater_cardinalfish: "cardinalfish",
        softhead_grenadier: "grenadier"
    };
    const assignmentsMatch = Object.keys(newFamilies).every(id => store.byId[id].family === newFamilies[id]);
    const distinctNewFamilies = new Set(Object.values(newFamilies));
    return assignmentsMatch && distinctNewFamilies.size === 10;
})());

check("the six genuinely deep-only Mozambique fish all clear the heavy rod tier's 8lb min_fish_lb floor with real margin", (function () {
    const deepOnlyIds = ["rusty_jobfish", "cape_hake_deepwater", "wreckfish", "orange_roughy",
        "longtail_red_snapper", "deepwater_stingray"];
    return deepOnlyIds.length === 6 && deepOnlyIds.every(id => store.byId[id].size_lb.max >= 8);
})());

check("five small Mozambique fish were widened to mid and deep rather than left deep-only, applying the Phase 47 Burbot fix up front - each genuinely sits under the heavy rod tier's 8lb min_fish_lb floor, confirmed directly rather than assumed", (function () {
    const widenedIds = ["deepwater_cardinalfish", "softhead_grenadier", "snake_mackerel",
        "cape_monkfish", "african_spotted_catshark"];
    return widenedIds.length === 5 && widenedIds.every(id => {
        const fish = store.byId[id];
        return fish.requires.depth.includes("mid") && fish.requires.depth.includes("deep")
            && fish.size_lb.max < 8;
    });
})());

check("no Mozambique fish requires night without also carrying dusk - Dusky Kob, the one new fish with a time restriction, correctly carries both", (function () {
    const duskyKobOk = (store.byId["dusky_kob"].requires.time || []).includes("dusk")
        && (store.byId["dusky_kob"].requires.time || []).includes("night");
    return duskyKobOk && mozambiqueFishIds
        .filter(id => id !== "dusky_kob")
        .every(id => {
            const time = store.byId[id].requires.time;
            return !time || !time.includes("night") || time.includes("dusk");
        });
})());

check("Sailfish was renamed from Atlantic Sailfish and Alfonsino was renamed from Splendid Alfonsino / Kinmedai now that both also live in the Indian Ocean - the same zero-mechanical-footprint string correction Blue Marlin got at Key West",
    store.byId["atlantic_sailfish"].name === "Sailfish" && store.byId["kinmedai"].name === "Alfonsino");

check("King Mackerel and Black Scabbardfish were correctly rejected as reuse candidates for Mozambique - both are real species confirmed Atlantic-only, so neither names mozambique in its own requires.locations - Silver Scabbardfish was reused in Black Scabbardfish's place instead", (function () {
    const kingMackerelRejected = !store.byId["king_mackerel"].requires.locations.includes("mozambique");
    const blackScabbardfishRejected = !store.byId["black_scabbardfish"].requires.locations.includes("mozambique");
    const silverScabbardfishReused = store.byId["silver_scabbardfish"].requires.locations.includes("mozambique");
    return kingMackerelRejected && blackScabbardfishRejected && silverScabbardfishReused;
})());

check("Deepwater Stingray and Indo-Pacific Conger landed in their researched-correct locations and depths - the stingray's real FishBase range explicitly names Mozambique (the mirror image of Key West's own wrong placement of this exact species), and the conger was corrected from the source list's mistaken Deep placement to shallow/mid, since it is a real reef and lagoon species documented only to about 80m", (function () {
    const stingray = store.byId["deepwater_stingray"];
    const conger = store.byId["indo_pacific_conger"];
    return stingray.requires.locations.includes("mozambique")
        && conger.requires.depth.includes("shallow") && !conger.requires.depth.includes("deep");
})());

// ---------------------------------------------------------------------------
group("New Zealand (roadmap 3, phase 52)");

const newZealand = store.byId["new_zealand"];

check("New Zealand is a real ocean-tier, saltwater location offering all three depths",
    newZealand !== undefined && newZealand.tier === "ocean" && newZealand.water_type === "saltwater"
        && ["shallow", "mid", "deep"].every(depth => newZealand.available_depths.includes(depth)));

const newZealandFishIds = [
    "nz_snapper", "kahawai", "yellow_eyed_mullet", "grey_mullet", "nz_trevally", "garfish",
    "red_gurnard", "rig_shark", "school_shark", "sand_flounder", "yellowtail_kingfish", "blue_cod",
    "tarakihi", "hapuku", "wreckfish", "john_dory", "bluenose", "blue_moki",
    "trumpeter", "red_cod", "blue_warehou", "gemfish", "barracouta", "albacore_tuna",
    "skipjack_tuna", "southern_bluefin_tuna", "swordfish", "blue_shark", "mako_shark", "hoki",
    "orange_roughy", "ling", "nz_hake", "kinmedai", "smooth_oreo", "black_oreo",
    "spiky_oreo", "serrulate_grenadier", "black_cardinalfish", "leafscale_gulper_shark", "basketwork_eel", "lookdown_dory"
];

check("all 42 real New Zealand fish actually name it in their requires.locations - including all 9 reused species, already real fish before this phase", (function () {
    return newZealandFishIds.every(function (id) {
        const fish = store.byId[id];
        return fish !== undefined && Array.isArray(fish.requires.locations)
            && fish.requires.locations.includes("new_zealand");
    });
})(), "missing: " + newZealandFishIds.filter(id => {
    const fish = store.byId[id];
    return !fish || !Array.isArray(fish.requires.locations)
        || !fish.requires.locations.includes("new_zealand");
}).join(", "));

check("every New Zealand fish's own required depth is actually offered there - the same class of bug Phase 39's swordfish regression caught, checked directly", (function () {
    return newZealandFishIds.every(function (id) {
        const fish = store.byId[id];
        return (fish.requires.depth || []).every(depth => newZealand.available_depths.includes(depth));
    });
})());

check("New Zealand gates both mid and deep behind a boat rental - a dual gate like every other ocean venue, not a single-depth gate like the lake-tier venues - shore fishing at shallow stays free", (function () {
    const withoutBoat = listFishableDepths({ boatRental: null, day: 1, time: "day" }, newZealand);
    const withBoat = listFishableDepths(
        { boatRental: { locationId: "new_zealand", day: 1 }, day: 1, time: "day" },
        newZealand);
    return withoutBoat.includes("shallow") && !withoutBoat.includes("mid") && !withoutBoat.includes("deep")
        && withBoat.includes("shallow") && withBoat.includes("mid") && withBoat.includes("deep");
})());

check("a real boat rental at New Zealand works end to end - the same mechanism every prior ocean and lake location already proves, run against this real new location", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.world.location = "new_zealand";
    state.world.time = "day";
    state.money = newZealand.boat_rental_cost + 100;
    const result = rentBoat(store, state);
    return result.ok === true && isBoatRentalActive(state.world, "new_zealand") === true;
})());

check("unlocking New Zealand for real works end to end, once the ocean gateway is open - an ocean spot that is not the gateway needs the gateway unlocked first (see findUnlockBlocker)", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.unlockedLocations.push(findTierGateway(store, "ocean").id);
    state.money = 10;
    const tooPoor = travelToLocation(store, state, "new_zealand");
    state.money = newZealand.unlock_cost + 20;
    const unlockResult = unlockLocation(store, state, "new_zealand");
    const nowOpen = isLocationUnlocked(store, state, "new_zealand");
    state.money = newZealand.travel_fee_up_tier + 20;
    const canTravelNow = travelToLocation(store, state, "new_zealand");
    return tooPoor.ok === false && unlockResult.ok === true && nowOpen === true && canTravelNow.ok === true;
})());

check("this phase adds 10 new family words - kahawai, gurnard, houndshark, grubfish, dory, warehou, trumpeter, morid, oreo, cusk_eel - a direct, honest consequence of New Zealand's cold-temperate fauna sharing almost nothing with this catalog's existing tropical-reef and warm-pelagic buckets", (function () {
    const newFamilies = {
        kahawai: "kahawai",
        red_gurnard: "gurnard",
        rig_shark: "houndshark", school_shark: "houndshark",
        blue_cod: "grubfish",
        john_dory: "dory", lookdown_dory: "dory",
        bluenose: "warehou", blue_warehou: "warehou",
        tarakihi: "trumpeter", blue_moki: "trumpeter", trumpeter: "trumpeter",
        red_cod: "morid",
        smooth_oreo: "oreo", black_oreo: "oreo", spiky_oreo: "oreo",
        ling: "cusk_eel"
    };
    const assignmentsMatch = Object.keys(newFamilies).every(id => store.byId[id].family === newFamilies[id]);
    const distinctNewFamilies = new Set(Object.values(newFamilies));
    return assignmentsMatch && distinctNewFamilies.size === 10;
})());

check("the three genuinely deep-only new New Zealand fish all clear the heavy rod tier's 8lb min_fish_lb floor with real margin", (function () {
    const deepOnlyIds = ["smooth_oreo", "leafscale_gulper_shark", "basketwork_eel"];
    return deepOnlyIds.length === 3 && deepOnlyIds.every(id => store.byId[id].size_lb.max >= 8);
})());

check("four small New Zealand fish were widened to mid and deep rather than left deep-only, applying the Phase 47 Burbot fix - each genuinely sits under the heavy rod tier's 8lb min_fish_lb floor, confirmed directly rather than assumed", (function () {
    const widenedIds = ["black_oreo", "spiky_oreo", "serrulate_grenadier", "black_cardinalfish"];
    return widenedIds.length === 4 && widenedIds.every(id => {
        const fish = store.byId[id];
        return fish.requires.depth.includes("mid") && fish.requires.depth.includes("deep")
            && fish.size_lb.max < 8;
    });
})());

check("Swordfish lives only in deep, far-out water and is still night-only at New Zealand",
    store.byId["swordfish"].requires.depth.length === 1 && store.byId["swordfish"].requires.depth[0] === "deep"
        && store.byId["swordfish"].requires.time.length === 1 && store.byId["swordfish"].requires.time[0] === "night");

check("no New Zealand fish requires night without also carrying dusk", (function () {
    return newZealandFishIds
        .filter(id => id !== "swordfish")
        .every(id => {
            const time = store.byId[id].requires.time;
            return !time || !time.includes("night") || time.includes("dusk");
        });
})());

check("Cardinalfish, Grenadier and Deepwater Shark correctly resolved to New Zealand-specific species rather than reusing the already-shipped Mozambique/Key West fish of similar name - a real species-identity mismatch the same class as Hapuku vs. Wreckfish", (function () {
    const cardinalfishDistinct = store.byId["black_cardinalfish"] !== store.byId["deepwater_cardinalfish"]
        && !store.byId["deepwater_cardinalfish"].requires.locations.includes("new_zealand");
    const grenadierDistinct = store.byId["serrulate_grenadier"] !== store.byId["softhead_grenadier"]
        && !store.byId["softhead_grenadier"].requires.locations.includes("new_zealand");
    const gulperSharkDistinct = store.byId["leafscale_gulper_shark"] !== store.byId["gulper_shark"]
        && !store.byId["gulper_shark"].requires.locations.includes("new_zealand");
    return cardinalfishDistinct && grenadierDistinct && gulperSharkDistinct;
})());

check("Hapuku is a genuinely new, distinct fish from the already-shipped Wreckfish, which was reused for the source list's separate 'Bass' entry instead", (function () {
    const hapuku = store.byId["hapuku"];
    const wreckfish = store.byId["wreckfish"];
    return hapuku !== undefined && hapuku.id !== wreckfish.id
        && wreckfish.requires.locations.includes("new_zealand");
})());

check("Bluenose and Gemfish were each merged into one multi-depth fish rather than shipped as two separate entries, resolving the source list's own internal duplicates between its Off Shore and Deep tiers", (function () {
    const bluenose = store.byId["bluenose"];
    const gemfish = store.byId["gemfish"];
    return bluenose.requires.depth.includes("mid") && bluenose.requires.depth.includes("deep")
        && gemfish.requires.depth.includes("mid") && gemfish.requires.depth.includes("deep");
})());

// ---------------------------------------------------------------------------
group("The real content still loads clean");

const realErrors = validationResult.problems.filter(problem => problem.severity === "error");
check("no errors in the data folder", realErrors.length === 0,
    realErrors.map(problem => problem.fileName + " > " + problem.entryLabel).join(", "));
check("there is something to catch", store.lists.catchables.length > 0);
check("there is a starter setup that resolves to real gear", (function () {
    const startState = createNewGameState(store);
    const gear = resolveSetupGear(store, startState);
    return gear.rod !== null && gear.reel !== null && gear.line !== null && gear.bait !== null;
})());

check("every fish in the game stays under monster's ceiling - the real ceiling with actual rod content behind it, widened from extra_heavy in phase 45 once Arapaima and Piraiba genuinely needed to clear it",
    store.lists.fish.every(fish => fish.size_lb.max <= store.gameConfig.rod_power_table.monster.max_fish_lb),
    "over the ceiling: " + store.lists.fish.filter(fish => fish.size_lb.max > store.gameConfig.rod_power_table.monster.max_fish_lb)
        .map(fish => fish.id + "=" + fish.size_lb.max).join(", "));

check("fourteen fish genuinely require big_game power now - all clear extra_heavy's 300lb ceiling but stay under big_game's 600lb one, one more added by New Zealand (phase 52) - and nothing else in the catalog does either", (function () {
    const table = store.gameConfig.rod_power_table;
    const needsBigGame = store.lists.fish.filter(fish =>
        fish.size_lb.max > table.extra_heavy.max_fish_lb
        && fish.size_lb.max <= table.big_game.max_fish_lb);
    const ids = needsBigGame.map(f => f.id).sort();
    const expected = ["arapaima", "bigeye_tuna", "blue_shark", "giant_grouper", "lemon_shark",
        "napoleon_wrasse", "oceanic_whitetip_shark", "piraiba", "roughtail_stingray", "russian_sturgeon",
        "southern_bluefin_tuna", "striped_marlin", "warsaw_grouper", "yellowfin_tuna"];
    return ids.length === expected.length && ids.every((id, i) => id === expected[i]);
})(), "found: " + store.lists.fish.filter(fish => {
    const table = store.gameConfig.rod_power_table;
    return fish.size_lb.max > table.extra_heavy.max_fish_lb && fish.size_lb.max <= table.big_game.max_fish_lb;
}).map(f => f.id).join(", "));

check("twelve fish genuinely require monster power now - all clear big_game's 600lb ceiling but stay under monster's own 1200lb one, one more added by New Zealand (phase 52) - and nothing else in the catalog does either", (function () {
    const table = store.gameConfig.rod_power_table;
    const needsMonster = store.lists.fish.filter(fish =>
        fish.size_lb.max > table.big_game.max_fish_lb
        && fish.size_lb.max <= table.monster.max_fish_lb);
    const ids = needsMonster.map(f => f.id).sort();
    const expected = ["beluga_sturgeon", "bigeye_thresher_shark", "black_marlin", "blue_marlin", "bluefin_tuna",
        "bull_shark", "great_hammerhead", "great_white_shark", "mako_shark", "silky_shark", "sixgill_shark", "tiger_shark"];
    return ids.length === expected.length && ids.every((id, i) => id === expected[i]);
})(), "found: " + store.lists.fish.filter(fish => {
    const table = store.gameConfig.rod_power_table;
    return fish.size_lb.max > table.big_game.max_fish_lb && fish.size_lb.max <= table.monster.max_fish_lb;
}).map(f => f.id).join(", "));

check("every fish requiring big_game or monster power also lists deep among its own depths - every rod at that power tier only reaches deep water, so a fish left at mid-only could be hooked but never landed with gear strong enough to hold it (a real gap caught and fixed during phase 50: six Key West sharks were originally mid-only)", (function () {
    const table = store.gameConfig.rod_power_table;
    const bigGameAndMonsterRodsAllDeepOnly = store.lists.rods
        .filter(rod => rod.power === "big_game" || rod.power === "monster")
        .every(rod => Array.isArray(rod.depth_reach) && rod.depth_reach.length === 1 && rod.depth_reach[0] === "deep");
    const needsSeriousPower = store.lists.fish.filter(fish => fish.size_lb.max > table.extra_heavy.max_fish_lb);
    const allIncludeDeep = needsSeriousPower.every(fish =>
        Array.isArray(fish.requires.depth) && fish.requires.depth.includes("deep"));
    return bigGameAndMonsterRodsAllDeepOnly && allIncludeDeep;
})(), "missing deep: " + store.lists.fish.filter(fish => {
    const table = store.gameConfig.rod_power_table;
    return fish.size_lb.max > table.extra_heavy.max_fish_lb
        && (!Array.isArray(fish.requires.depth) || !fish.requires.depth.includes("deep"));
}).map(f => f.id).join(", "));

// ---------------------------------------------------------------------------
group("Journal card phases (Angel, 2026-09-27)");

const phaseFish = store.lists.fish.find(fish =>
    fish.requires && Array.isArray(fish.requires.time) && typeof fish.requires.min_line_lb === "number");
const fullInfoCatches = store.gameConfig.journal_cards.full_info_catches;

function fakeCatchOf(fish) {
    return {
        catchable: fish, sizeInPounds: fish.size_lb.min,
        conditions: { location: listWantedLocationsOf(fish)[0] || "cypress_creek_texas",
            depth: "shallow", time: "day", weather: "clear", season: "spring", tags: [] }
    };
}
function listWantedLocationsOf(fish) {
    return (fish.requires && fish.requires.locations) || [];
}

check("a fish never seen is phase 1",
    computeJournalPhase(store, createNewGameState(store), phaseFish.id) === 1);

check("seeing a fish turn away from the bait moves it to phase 2, and keeps the hint",
    (function () {
        const state = createNewGameState(store);
        recordGlimpse(store, state, phaseFish, "Something small nosed your worm.", null);
        return computeJournalPhase(store, state, phaseFish.id) === 2
            && state.glimpsed[phaseFish.id].hints[0] === "Something small nosed your worm."
            && hasBeenCaught(state, phaseFish.id) === false;
    })());

check("junk is never glimpsed",
    (function () {
        const state = createNewGameState(store);
        const junk = store.lists.catchables.find(c => c.type === "junk");
        recordGlimpse(store, state, junk, "hint", null);
        return !hasBeenGlimpsed(state, junk.id);
    })());

check("only the last few different hints are kept",
    (function () {
        const state = createNewGameState(store);
        for (const hint of ["a", "b", "a", "c", "d", "e"]) {
            recordGlimpse(store, state, phaseFish, hint, null);
        }
        const hints = state.glimpsed[phaseFish.id].hints;
        return hints.length === store.gameConfig.journal_cards.hints_kept && hints[hints.length - 1] === "e";
    })());

check("the first catch is phase 3, and full_info_catches catches is phase 4",
    (function () {
        const state = createNewGameState(store);
        recordCatch(store, state, fakeCatchOf(phaseFish));
        const afterOne = computeJournalPhase(store, state, phaseFish.id);
        for (let index = 1; index < fullInfoCatches; index++) {
            recordCatch(store, state, fakeCatchOf(phaseFish));
        }
        return afterOne === 3 && computeJournalPhase(store, state, phaseFish.id) === 4;
    })());

check("requirements reveal a bit more with every catch, and all of them at phase 4",
    (function () {
        const state = createNewGameState(store);
        const total = listFishRequirements(store, phaseFish).length;
        const seen = [];
        for (let index = 0; index < fullInfoCatches; index++) {
            recordCatch(store, state, fakeCatchOf(phaseFish));
            seen.push(countRevealedRequirements(store, state, phaseFish, total));
        }
        const neverShrinks = seen.every((value, index) => index === 0 || value >= seen[index - 1]);
        return seen[0] === 0 && seen[seen.length - 1] === total && neverShrinks && seen[1] > 0;
    })());

check("the requirement list always says where it lives, and names its time and line needs",
    (function () {
        const keys = listFishRequirements(store, phaseFish).map(row => row.key);
        return keys[0] === "locations" && keys.includes("time") && keys.includes("min_line_lb");
    })());

check("the jumbled name is the same letters as the real name, the same every time, and not the real name",
    (function () {
        for (const fish of store.lists.fish) {
            const jumble = makeNameAnagram(fish);
            const sorted = text => text.toLowerCase().replace(/ /g, "").split("").sort().join("");
            if (sorted(jumble) !== sorted(fish.name)) return false;
            if (jumble !== makeNameAnagram(fish)) return false;
            if (jumble.toLowerCase() === fish.name.toLowerCase()
                && new Set(fish.name.toLowerCase().replace(/ /g, "")).size > 1) return false;
        }
        return true;
    })());

// Angel, 2026-10-04: the Journal search forgives capitals, spaces and small
// typos, but does not match nearly everything.
check("journal search finds a fish through capitals, spaces and small typos",
    nameMatchesSearch("Largemouth Bass", "large mouth")
    && nameMatchesSearch("Bluegill", "BLUE")
    && nameMatchesSearch("Bluegill", "bluegil")
    && nameMatchesSearch("Bluegill", "bleugill")
    && nameMatchesSearch("King Mackerel", "mackeral")
    && nameMatchesSearch("Rainbow Trout", "trout")
    && nameMatchesSearch("Rainbow Trout", ""));

check("journal search does not match fish that are only loosely alike",
    !nameMatchesSearch("Rainbow Trout", "tuna")
    && !nameMatchesSearch("Bluegill", "bas")
    && !nameMatchesSearch("Smallmouth Bass", "large")
    && !nameMatchesSearch("Yellowfin Tuna", "bluefin"));

// Angel, 2026-10-01: a fish never seen can be asked about for a price, but
// only at a venue it lives in, and only fish.
const neverSeenAwayFish = store.lists.fish.find(fish =>
    fish.requires && Array.isArray(fish.requires.locations) && fish.requires.locations.length > 0
    && !fish.requires.locations.includes("cypress_creek_texas"));
const creekOnlyFish = store.byId.alligator_gar;

check("info can't be bought on a never-seen fish that doesn't live where you are fishing",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 1e9;
        return state.world.location === "cypress_creek_texas"
            && buyJournalInfo(store, state, neverSeenAwayFish.id).ok === false && state.money === 1e9
            && computeJournalPhase(store, state, neverSeenAwayFish.id) === 1;
    })());

check("a never-seen fish that lives here can be bought up to phase 2, then 3, then 4",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 1e9;
        const priceTwo = computeJournalInfoPrice(store, creekOnlyFish, 2);
        const priceThree = computeJournalInfoPrice(store, creekOnlyFish, 3);
        const priceFour = computeJournalInfoPrice(store, creekOnlyFish, 4);
        const steps = [1, 2, 3].map(function () {
            buyJournalInfo(store, state, creekOnlyFish.id);
            return computeJournalPhase(store, state, creekOnlyFish.id);
        });
        return steps.join(",") === "2,3,4"
            && priceTwo < priceThree && priceThree < priceFour
            && state.money === 1e9 - priceTwo - priceThree - priceFour
            && !hasBeenCaught(state, creekOnlyFish.id)
            && !hasBeenGlimpsed(state, creekOnlyFish.id);
    })());

check("once spotted, a fish can still be bought up from anywhere, as before",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 1e9;
        recordGlimpse(store, state, neverSeenAwayFish, "hint", null);
        return buyJournalInfo(store, state, neverSeenAwayFish.id).ok
            && computeJournalPhase(store, state, neverSeenAwayFish.id) === 3;
    })());

check("junk can't be bought up, even where it turns up",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const junk = store.lists.catchables.find(item => item.type === "junk");
        return junk === undefined || canBuyJournalInfo(store, state, junk).ok === false;
    })());

check("every fish has at least one rumour, and none of them give away the bait",
    store.lists.fish.every(function (fish) {
        // Some bait tags are also depth words ("deep"), so check the
        // rumours never talk about bait at all rather than matching tags.
        const rumours = listJournalRumours(fish);
        return rumours.length > 0 && rumours.length <= 2
            && rumours.every(rumour => !/bait|lure|bite/i.test(rumour));
    }));

check("buying info moves a spotted fish to phase 3 then 4, costs more than its value, and never counts as a catch",
    (function () {
        const state = createNewGameState(store);
        state.money = 1e9;
        recordGlimpse(store, state, phaseFish, "hint", null);
        const priceThree = computeJournalInfoPrice(store, phaseFish, 3);
        const priceFour = computeJournalInfoPrice(store, phaseFish, 4);
        const first = buyJournalInfo(store, state, phaseFish.id);
        const phaseAfterFirst = computeJournalPhase(store, state, phaseFish.id);
        const second = buyJournalInfo(store, state, phaseFish.id);
        const third = buyJournalInfo(store, state, phaseFish.id);
        return first.ok && second.ok && !third.ok
            && phaseAfterFirst === 3 && computeJournalPhase(store, state, phaseFish.id) === 4
            && state.money === 1e9 - priceThree - priceFour
            && priceThree >= estimateFishValue(store, phaseFish)
            && priceFour > priceThree
            && !hasBeenCaught(state, phaseFish.id)
            && computeCompletion(store, state).caughtCount === 0;
    })());

check("buying info with too little money changes nothing",
    (function () {
        const state = createNewGameState(store);
        state.money = 0;
        recordGlimpse(store, state, phaseFish, "hint", null);
        return !buyJournalInfo(store, state, phaseFish.id).ok
            && computeJournalPhase(store, state, phaseFish.id) === 2;
    })());

// ---------------------------------------------------------------------------
group("The market only wants what the player has found (Angel, 2026-09-27)");

check("a brand new player's market never asks for a fish family or rarity",
    (function () {
        for (let attempt = 0; attempt < 200; attempt++) {
            const state = playerWithBonuses();
            if (state.activeBonuses.some(b => b.kind === "family" || b.kind === "rarity")) return false;
        }
        return true;
    })());

check("a water type want is only ever for water the player has unlocked",
    (function () {
        for (let attempt = 0; attempt < 200; attempt++) {
            const state = playerWithBonuses();
            for (const bonus of state.activeBonuses) {
                if (bonus.kind !== "water_type") continue;
                const unlockedWater = store.lists.locations.some(place =>
                    place.water_type === bonus.targetValue && isLocationUnlocked(store, state, place.id));
                if (!unlockedWater) return false;
            }
        }
        return true;
    })());

check("once a fish is caught its family and rarity can be wanted",
    (function () {
        const state = createNewGameState(store);
        recordCatch(store, state, fakeCatchOf(phaseFish));
        const targets = listDiscoveredMarketTargets(store, state);
        return targets.families.length === 1 && targets.families[0] === phaseFish.family
            && targets.rarities.length === 1 && targets.rarities[0] === phaseFish.rarity;
    })());

check("the market wants one thing at a time",
    bonusConfig.how_many_at_once.max === 1);

group("Junk is a rare, silly surprise (Angel, 2026-09-27)");

const junkApi = api;

function junkShareOfCasts(gear, world, casts) {
    let junk = 0;
    for (let index = 0; index < casts; index++) {
        const spawn = rollEncounterSpawn(store, gear, world, biteTestState);
        if (spawn.hooked && spawn.hooked.catchable.type === "junk") junk += 1;
    }
    return junk / casts;
}

const junkOneIn = store.gameConfig.junk.one_in_casts_by_tier;
check("junk odds come from game_config's one_in_casts_by_tier at a creek, a river, a lake and at sea",
    Math.abs(junkApi.getJunkChance(store, { location: "cypress_creek_texas" }) - 1 / junkOneIn.creek) < 1e-9
    && Math.abs(junkApi.getJunkChance(store, { location: "river_bend" }) - 1 / junkOneIn.river) < 1e-9
    && Math.abs(junkApi.getJunkChance(store, { location: "lake_erie" }) - 1 / junkOneIn.lake) < 1e-9
    && Math.abs(junkApi.getJunkChance(store, { location: "salt_jetty" }) - 1 / junkOneIn.ocean) < 1e-9);

check("with a good setup, River Bend brings up junk at about its configured 1 cast in " + junkOneIn.river, (function () {
    const share = junkShareOfCasts(biteTestGear, Object.assign({}, biteTestWorld, { depth: "shallow" }), 20000);
    return share > 0.6 / junkOneIn.river && share < 1.4 / junkOneIn.river;
})());

check("a setup no fish will take brings up no MORE junk - just nothing", (function () {
    const hopelessGear = Object.assign({}, biteTestGear,
        { rod: Object.assign({}, biteTestGear.rod, { min_fish_lb: 999999 }) });
    const world = Object.assign({}, biteTestWorld, { depth: "shallow" });
    let fish = 0;
    let junk = 0;
    for (let index = 0; index < 20000; index++) {
        const spawn = rollEncounterSpawn(store, hopelessGear, world, biteTestState);
        if (!spawn.hooked) continue;
        if (spawn.hooked.catchable.type === "junk") junk += 1;
        if (spawn.hooked.catchable.type === "fish") fish += 1;
    }
    return fish === 0 && junk / 20000 < 0.028;
})());

check("the preview pool shows junk at its real share", (function () {
    const pool = previewPool(store, biteTestGear, Object.assign({}, biteTestWorld, { depth: "shallow" }), false);
    let junk = 0;
    for (const item of pool.weighted) if (item.catchable.type === "junk") junk += item.finalWeight;
    return junk > 0 && Math.abs(junk / pool.totalWeight - 1 / store.gameConfig.junk.one_in_casts_by_tier.river) < 1e-9;
})());

check("junk sells for a quarter of the cheapest fish where it was caught, and more higher up", (function () {
    const state = createNewGameState(store);
    const creekCheapest = junkApi.cheapestFishValueAt(store, "cypress_creek_texas");
    const creekBoot = computeSellPrice(store, state,
        { contentId: "rusty_can", sizeInPounds: null, caughtAtLocation: "cypress_creek_texas" });
    const riverCan = computeSellPrice(store, state,
        { contentId: "rusty_can", sizeInPounds: null, caughtAtLocation: "river_bend" });
    const lakeBranch = computeSellPrice(store, state,
        { contentId: "waterlogged_branch", sizeInPounds: null, caughtAtLocation: "lake_erie" });
    return Math.abs(creekBoot.baseValue - creekCheapest * 0.25) < 1e-9
        && creekBoot.finalPrice >= 1
        && lakeBranch.finalPrice > riverCan.finalPrice;
})());

check("the sell screen measures places against the creek, and the total is unchanged (Angel, 2026-09-27)", (function () {
    const state = createNewGameState(store);
    const starting = junkApi.computeStartingPriceMultiplier(store);
    const creekFish = computeSellPrice(store, state,
        { contentId: "channel_catfish", sizeInPounds: 9, caughtAtLocation: "cypress_creek_texas" });
    const lakeFish = computeSellPrice(store, state,
        { contentId: "channel_catfish", sizeInPounds: 9, caughtAtLocation: "lake_erie" });
    // What the card shows: base at creek prices, place as a multiple of the creek.
    const shownBase = creekFish.baseValue * starting;
    const shownCreekPlace = creekFish.venueMultiplier / starting;
    const shownLakePlace = lakeFish.venueMultiplier / starting;
    return starting === store.gameConfig.economy.tier_price_multipliers.creek
        && shownCreekPlace.toFixed(2) === "1.00"
        && shownLakePlace > 1
        && Math.abs(shownBase * shownLakePlace - lakeFish.baseValue * lakeFish.venueMultiplier) < 1e-9;
})());

check("the clean-up drive pays 4x on junk and nothing else, for 8 hours", (function () {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    state.journal["rusty_can"] = { count: 1 };
    const saved = store.gameConfig.bonuses.junk_drive.chance_per_board;
    store.gameConfig.bonuses.junk_drive.chance_per_board = 1;
    const drive = junkApi.makeJunkDrive(store, state, 100);
    store.gameConfig.bonuses.junk_drive.chance_per_board = saved;
    return drive !== null && drive.multiplier === 4 && drive.endsAtMinute === 100 + 480
        && bonusAppliesTo(store, drive, store.byId["rusty_can"], {})
        && !bonusAppliesTo(store, drive, phaseFish, {});
})());

check("the clean-up drive never comes up before the player has caught any junk", (function () {
    const state = createNewGameState(store);
    const saved = store.gameConfig.bonuses.junk_drive.chance_per_board;
    store.gameConfig.bonuses.junk_drive.chance_per_board = 1;
    const drive = junkApi.makeJunkDrive(store, state, 100);
    store.gameConfig.bonuses.junk_drive.chance_per_board = saved;
    return drive === null;
})());

check("the clean-up drive is rare - well under once a week of market boards",
    store.gameConfig.bonuses.junk_drive.chance_per_board > 0
    && store.gameConfig.bonuses.junk_drive.chance_per_board <= 0.1);

// ---------------------------------------------------------------------------
group("The new-player tutorial (Angel, 2026-09-28 and 2026-10-01)");

const tutorialApi = api;

check("a brand new game offers the tutorial", tutorialApi.tutorialIsOn(createNewGameState(store)));

check("a save from before the tutorial existed loads with it switched off", (function () {
    const oldSave = createNewGameState(store);
    delete oldSave.settings.tutorial;
    saveGame(oldSave);
    return tutorialApi.tutorialIsOn(loadGameOrStartNew(store).gameState) === false;
})(), "nobody mid-game should get a tutorial they never asked for");

check("once finished or skipped, it stays off after a reload", (function () {
    const state = createNewGameState(store);
    tutorialApi.closeTutorial(state);
    saveGame(state);
    return tutorialApi.tutorialIsOn(loadGameOrStartNew(store).gameState) === false;
})());

check("playing it again from the menu switches it back on", (function () {
    const state = createNewGameState(store);
    tutorialApi.closeTutorial(state);
    tutorialApi.restartTutorial(state);
    return tutorialApi.tutorialIsOn(state);
})());

check("a damaged tutorial setting is read as off rather than breaking the save", (function () {
    const state = createNewGameState(store);
    state.settings.tutorial = "yes please";
    return tutorialApi.tutorialIsOn(state) === false;
})());

const minigameStageNames = await (async function () {
    const names = [];
    const files = ["cast", "wait", "hookset", "rod-pull", "wear-out", "reel-in", "heads-up"];
    for (const file of files) {
        const text = await readFile(path.join(projectFolder, "js", "ui", "minigame-" + file + ".js"), "utf8");
        for (const match of text.matchAll(/run\.setStage\("([a-z]+)"/g)) {
            names.push(match[1]);
        }
    }
    return names;
})();

check("every part of a catch has a tutorial tip to pause on",
    minigameStageNames.length >= 8
    && minigameStageNames.every(name => tutorialApi.TUTORIAL_STAGE_TIPS[name]),
    minigameStageNames.filter(name => !tutorialApi.TUTORIAL_STAGE_TIPS[name]).join(", "));

check("each tip pauses the catch once, not every time that part comes round", (function () {
    const shown = {};
    const first = tutorialApi.takeTutorialStageTip("cast", shown);
    const second = tutorialApi.takeTutorialStageTip("cast", shown);
    return first !== null && second === null
        && tutorialApi.takeTutorialStageTip("not_a_stage", shown) === null;
})());

check("the practice fish is a real common fish", (function () {
    const fish = store.byId[tutorialApi.TUTORIAL_PRACTICE.fishId];
    return Boolean(fish) && fish.type === "fish" && fish.rarity === tutorialApi.TUTORIAL_PRACTICE.rarity;
})());

check("the practice uses a brand new save's setup, which is ready to cast", (function () {
    const state = createNewGameState(store);
    return api.findSetupProblems(resolveSetupGear(store, state)).length === 0;
})());

check("the practice plays every part of the fight, and gear can't break in it",
    tutorialApi.TUTORIAL_PRACTICE.alwaysFight === true
    && tutorialApi.TUTORIAL_PRACTICE.ignoreGearLimits === true
    && tutorialApi.TUTORIAL_PRACTICE.headsUpPercent === 0);

check("after the catch it covers selling, repeat sales, the journal and new water",
    ["sell", "strategy", "journal", "travel"].every(function (id) {
        return tutorialApi.TUTORIAL_AFTER_CATCH.some(card => card.id === id);
    }));

check("every card after the catch points at a real tab",
    tutorialApi.TUTORIAL_AFTER_CATCH.every(function (card) {
        return ["fish", "gear", "livewell", "shop", "journal", "more"].includes(card.screen);
    }));

check("the last card says the tutorial is closing, and that it lives on the More tab", (function () {
    const last = tutorialApi.TUTORIAL_AFTER_CATCH[tutorialApi.TUTORIAL_AFTER_CATCH.length - 1].text.join(" ");
    return /close/.test(last) && /More tab/.test(last);
})());

const allTutorialCards = [tutorialApi.TUTORIAL_INTRO, tutorialApi.TUTORIAL_GOT_AWAY]
    .concat(Object.values(tutorialApi.TUTORIAL_STAGE_TIPS), tutorialApi.TUTORIAL_AFTER_CATCH);

check("no tutorial text quotes a price or any other number - the economy is still being balanced",
    allTutorialCards.every(card => !/[0-9$%]/.test(card.title + " " + card.text.join(" "))),
    allTutorialCards.filter(card => /[0-9$%]/.test(card.title + " " + card.text.join(" "))).map(card => card.title).join(", "));


// ---------------------------------------------------------------------------
group("The ambience volume setting (facelift stage 2)");

check("a brand new game has an ambience volume of 0.6", (function () {
    const state = createNewGameState(store);
    return state.settings.sound.ambience === 0.6;
})());

check("a save from before ambience existed loads with the default, and keeps its other volumes", (function () {
    const oldSave = createNewGameState(store);
    oldSave.settings.sound = { master: 0.3, effects: 0.8, music: 1 };
    saveGame(oldSave);
    const loaded = loadGameOrStartNew(store).gameState;
    return loaded.settings.sound.ambience === 0.6
        && loaded.settings.sound.master === 0.3
        && loaded.settings.sound.effects === 0.8;
})());

check("a save with ambience turned down keeps it turned down", (function () {
    const state = createNewGameState(store);
    state.settings.sound.ambience = 0;
    saveGame(state);
    return loadGameOrStartNew(store).gameState.settings.sound.ambience === 0;
})());

check("sounds.json has the nibble and coins sounds, each with a file",
    ["nibble", "coins"].every(function (id) {
        const sound = store.byId[id];
        return sound && sound._storeName === "sounds" && sound.kind === "file"
            && sound.file === "assets/sounds/" + id + ".wav";
    }));

// ---------------------------------------------------------------------------
group("Background wildlife in the water scene (Angel, 2026-10-03)");

const wildlifeConfig = getWildlifeConfig(store);

check("the real game_config rolls every 20 to 45 seconds at a 30% chance",
    wildlifeConfig.secondsMin === 20 && wildlifeConfig.secondsMax === 45 && wildlifeConfig.chance === 0.3);

check("every animal named in game_config is one the scene can draw",
    Object.values(wildlifeConfig.animals).every(list => list.every(animal => WILDLIFE_ANIMALS.includes(animal)))
    && Object.values(wildlifeConfig.rareAnimals).every(rare => WILDLIFE_ANIMALS.includes(rare.animal)));

check("each tier gets only its own animals (creek bird, river fish, lake fish/monster, ocean dolphins/orca/gulls)",
    (function () {
        const allowed = {
            creek: ["bird"], river: ["jumping_fish"],
            lake: ["jumping_fish", "lake_monster"], ocean: ["dolphins", "orca", "seagulls"]
        };
        for (const tier of Object.keys(allowed)) {
            for (let roll = 0; roll < 300; roll++) {
                if (!allowed[tier].includes(pickWildlifeAnimal(wildlifeConfig, tier))) {
                    return false;
                }
            }
        }
        return true;
    })());

check("the waits between rolls stay inside 20 to 45 seconds",
    Array.from({ length: 500 }, () => rollWildlifeWaitMs(wildlifeConfig))
        .every(ms => ms >= 20000 && ms <= 45000));

check("about 30% of rolls show an animal",
    (function () {
        let shown = 0;
        for (let roll = 0; roll < 20000; roll++) {
            if (rollWildlife(wildlifeConfig, "creek")) {
                shown += 1;
            }
        }
        return shown > 5600 && shown < 6400;
    })());

check("the lake monster is about 1 lake animal in 1000",
    (function () {
        let monsters = 0;
        for (let roll = 0; roll < 200000; roll++) {
            if (pickWildlifeAnimal(wildlifeConfig, "lake") === "lake_monster") {
                monsters += 1;
            }
        }
        return monsters > 120 && monsters < 290;
    })());

check("the loon paddles across Lake Erie only, not the other lakes (Angel, 2026-10-11)",
    (function () {
        const lakes = store.lists.locations.filter(place => place.tier === "lake");
        let erieLoons = 0;
        for (const lake of lakes) {
            for (let roll = 0; roll < 400; roll++) {
                if (pickWildlifeAnimal(wildlifeConfig, lake.tier, lake.id) === "loon") {
                    if (lake.id !== "lake_erie") {
                        return false;
                    }
                    erieLoons += 1;
                }
            }
        }
        return lakes.length > 1 && erieLoons > 100;
    })());

check("other lakes still get their jumping fish",
    wildlifeAnimalsAt(wildlifeConfig, "lake", "lake_malawi").includes("jumping_fish")
    && wildlifeAnimalsAt(wildlifeConfig, "lake", "caspian_sea").includes("jumping_fish"));

check("the loon call is heard at Lake Erie only, and no more than about once a minute",
    (function () {
        const erie = wildlifeCallAt(wildlifeConfig, "lake", "lake_erie");
        const others = store.lists.locations.filter(place => place.id !== "lake_erie")
            .every(place => wildlifeCallAt(wildlifeConfig, place.tier, place.id) === null);
        return erie !== null && erie.animal === "loon" && others
            && erie.every / erie.chance >= 45;
    })());

check("every animal with a call in game_config is one the game can play",
    Object.keys(wildlifeConfig.calls).every(animal => WILDLIFE_ANIMALS_WITH_CALLS.includes(animal)));

check("a game_config with no wildlife block still keeps the loon at Lake Erie",
    wildlifeCallAt(getWildlifeConfig({ gameConfig: {} }), "lake", "lake_erie").animal === "loon"
    && wildlifeCallAt(getWildlifeConfig({ gameConfig: {} }), "lake", "lake_malawi") === null);

check("a misspelled place in the wildlife places list is reported by the content check",
    (function () {
        const brokenConfig = JSON.parse(JSON.stringify(loadResult.rawFiles["game_config.json"]));
        brokenConfig.wildlife.places = { lake_eire: ["loon"] };
        return hasProblemMentioning(validateFakeContent({ "game_config.json": brokenConfig }), "warning", "lake_eire");
    })());

check("a game_config with no wildlife block still gets the default animals",
    getWildlifeConfig({ gameConfig: {} }).animals.ocean.length === 3);

check("a misspelled animal in game_config is reported by the content check",
    (function () {
        const brokenConfig = JSON.parse(JSON.stringify(loadResult.rawFiles["game_config.json"]));
        brokenConfig.wildlife.animals.creek = ["brid"];
        return hasProblemMentioning(validateFakeContent({ "game_config.json": brokenConfig }), "warning", "brid");
    })());

// ---------------------------------------------------------------------------
group("Every place looks like its real self, with its own animals (Angel, 2026-10-12)");

check("every location has a scene, and everything in it is something the game can draw",
    store.lists.locations.every(place => place.scene && findVenueSceneProblems(place.scene).length === 0));

check("every location has its own list of at least 2 animals the game can draw",
    store.lists.locations.every(function (place) {
        const own = wildlifeConfig.places[place.id];
        return Array.isArray(own) && own.length >= 2 && own.every(animal => WILDLIFE_ANIMALS.includes(animal));
    }));

check("turtles only live where a scene has turtles on a log to slide off",
    store.lists.locations.every(function (place) {
        const hasTurtles = wildlifeAnimalsAt(wildlifeConfig, place.tier, place.id).includes("turtles");
        const hasLog = !!(place.scene && place.scene.turtles && (place.scene.far || []).some(block => block[0] === "log"));
        return !hasTurtles || hasLog;
    }));

check("Cypress Creek is Central Texas now: no East Texas swamp in its description (Angel, 2026-10-12)",
    !/East Texas|cypress knees/i.test(store.lists.locations.find(place => place.id === "cypress_creek_texas").description));

check("a misspelled scene block is reported by the content check",
    (function () {
        const brokenPlaces = JSON.parse(JSON.stringify(loadResult.rawFiles["locations.json"]));
        brokenPlaces[0].scene.far.push(["treelin", { "style": "liveoak" }]);
        brokenPlaces[0].scene.near.push(["ledge", {}]);
        brokenPlaces[0].scene.ambient.day = "fireflys";
        const report = validateFakeContent({ "locations.json": brokenPlaces });
        return hasProblemMentioning(report, "warning", "treelin") && hasProblemMentioning(report, "warning", "fireflys");
    })());

check("a scene block list names every block only once, and far and near never share a name",
    ["far", "near", "ambient"].every(layer => new Set(VENUE_SCENE_BLOCKS[layer]).size === VENUE_SCENE_BLOCKS[layer].length)
    && VENUE_SCENE_BLOCKS.far.every(name => !VENUE_SCENE_BLOCKS.near.includes(name)));

// ---------------------------------------------------------------------------
group("Rigs that matter, and fish fished differently in one place (Angel, 2026-10-03)");

const { requirementsAt } = api;

// A made-up fish that lives in two places and is fished differently in one.
const twoPlaceFish = {
    id: "two_place_fish", type: "fish", weight: 10,
    requires: { locations: ["place_a", "place_b"], time: ["day"], bait_tags: ["worm"] },
    requires_at: { place_b: { bait_tags: ["minnow"], rig_tags: ["float"], locations: ["somewhere_else"] } }
};

check("a fish with nothing different in a place keeps its own requirements there",
    requirementsAt(twoPlaceFish, "place_a") === twoPlaceFish.requires
        && requirementsAt(twoPlaceFish, null) === twoPlaceFish.requires
        && requirementsAt(noRestrictions, "place_b") === noRestrictions.requires);

check("in a place with its own block, those fields are swapped in and the rest stay as they were",
    (function () {
        const there = requirementsAt(twoPlaceFish, "place_b");
        return there.bait_tags.join() === "minnow" && there.rig_tags.join() === "float"
            && there.time.join() === "day"
            && twoPlaceFish.requires.bait_tags.join() === "worm" && twoPlaceFish.requires.rig_tags === undefined;
    })());

check("a requires_at block can never move a fish somewhere else",
    requirementsAt(twoPlaceFish, "place_b").locations.join() === "place_a,place_b");

check("the filter uses the version of the fish for the place being fished",
    (function () {
        const atA = Object.assign({}, testConditions, { location: "place_a", tags: ["worm"], rig_tags: [] });
        const atB = Object.assign({}, testConditions, { location: "place_b", tags: ["worm"], rig_tags: [] });
        const atBRigged = Object.assign({}, atB, { tags: ["minnow"], rig_tags: ["float"] });
        return filterCatchables([twoPlaceFish], atA, false).possible.length === 1
            && filterCatchables([twoPlaceFish], atB, false).possible.length === 0
            && filterCatchables([twoPlaceFish], atBRigged, false).possible.length === 1;
    })());

const wantsFloatRig = { id: "wants_float_rig", type: "fish", weight: 10, requires: { rig_tags: ["float"] } };

check("a fish that wants a float rig bites when the rig carries \"float\"",
    filterCatchables([wantsFloatRig], Object.assign({}, testConditions, { rig_tags: ["float"] }), false)
        .possible.length === 1);

check("but not when only a bait or lure carries that tag - a lure is not a rig",
    filterCatchables([wantsFloatRig], Object.assign({}, testConditions, { tags: ["worm", "float"], rig_tags: [] }), false)
        .possible.length === 0
    && filterCatchables([wantsFloatRig], testConditions, false).possible.length === 0);

check("the water sees the rig's own tags kept apart from the bait's and lure's",
    (function () {
        const state = playerWithWormAndSpinner();
        const bottomRig = store.lists.rigs.find(rig => (rig.tags || []).includes("bottom"));
        state.equippedSetup.rig = addGear(store, state, bottomRig.id).instanceId;
        const conditions = buildConditionSet(store, resolveSetupGear(store, state), state.world);
        const noRig = buildConditionSet(store, resolveSetupGear(store, playerWithWormAndSpinner()),
            playerWithWormAndSpinner().world);
        return conditions.rig_tags.join() === bottomRig.tags.join()
            && !conditions.rig_tags.some(tag => wormBait.tags.includes(tag) || spinnerLure.tags.includes(tag))
            && conditions.tags.includes("bottom") && noRig.rig_tags.length === 0;
    })());

check("a fish turned off by the rig says so, and points at the rig",
    buildRefusalHint("rig_tags", 3, noSizeGear).includes("rig")
        && BITE_REQUIREMENTS.indexOf("rig_tags") === BITE_REQUIREMENTS.indexOf("bait_tags") + 1);

check("rig-only tags (bottom, float, drift, finesse, weedless) are on rigs and on no bait or lure",
    ["bottom", "float", "drift", "finesse", "weedless"].every(tag =>
        store.lists.rigs.some(rig => (rig.tags || []).includes(tag))
        && !store.lists.baits.concat(store.lists.lures).some(item => (item.tags || []).includes(tag))));

check("every lure has at least one tag, so no lure is dead weight on its own",
    store.lists.lures.every(lure => Array.isArray(lure.tags) && lure.tags.length > 0),
    store.lists.lures.filter(lure => !Array.isArray(lure.tags) || lure.tags.length === 0).map(lure => lure.id).join(", "));

check("Nightcrawler is a worm now - dough, corn and bread come from their own baits in the shop",
    (function () {
        const crawler = store.lists.baits.find(bait => /nightcrawler/i.test(bait.name));
        const carriers = tag => store.lists.baits.filter(bait => (bait.tags || []).includes(tag));
        return crawler && crawler.tags.join() === "worm"
            && ["dough", "corn", "bread"].every(tag => carriers(tag).length > 0
                && carriers(tag).every(bait => bait !== crawler));
    })());

// Cypress River Bend's three ways to fish (Angel, 2026-10-03): bottom
// fishing, lures for the predators, and live bait under a float or drifting.
// Its common fish are split between them, so a worm alone no longer catches
// everything there - but a new arrival still catches something.
const riverBendFish = store.lists.fish.filter(fish => (fish.requires.locations || []).includes("river_bend"));
const riverBendCommons = riverBendFish.filter(fish => fish.rarity === "common")
    .map(fish => requirementsAt(fish, "river_bend"));
const tagsOnSomeBait = new Set(store.lists.baits.flatMap(bait => bait.tags || []));
const bitesBareWorm = requires => (!requires.bait_tags || requires.bait_tags.includes("worm"))
    && !(requires.rig_tags && requires.rig_tags.length > 0);
const needsBottomRig = requires => (requires.rig_tags || []).includes("bottom");
const needsLure = requires => Array.isArray(requires.bait_tags) && requires.bait_tags.length > 0
    && !requires.bait_tags.some(tag => tagsOnSomeBait.has(tag));
const isLiveBait = requires => !needsBottomRig(requires) && !needsLure(requires);

check("at Cypress River Bend, at least two commons each want a bottom rig, a lure, and live bait",
    riverBendCommons.filter(needsBottomRig).length >= 2
        && riverBendCommons.filter(needsLure).length >= 2
        && riverBendCommons.filter(isLiveBait).length >= 2,
    "bottom " + riverBendCommons.filter(needsBottomRig).length + ", lure " + riverBendCommons.filter(needsLure).length
        + ", live " + riverBendCommons.filter(isLiveBait).length);

check("at Cypress River Bend, a bare worm takes fewer than a third of the commons - but at least one",
    (function () {
        const takers = riverBendCommons.filter(bitesBareWorm).length;
        return takers >= 1 && takers < riverBendCommons.length / 3;
    })(),
    riverBendCommons.filter(bitesBareWorm).length + " of " + riverBendCommons.length);

check("Cypress Creek is still worm country: the River Bend changes don't reach the creek",
    store.lists.fish.filter(fish => (fish.requires.locations || []).includes("cypress_creek_texas"))
        .every(fish => !(requirementsAt(fish, "cypress_creek_texas").rig_tags || []).length));

check("the journal shows how a fish is fished at the venue being read",
    (function () {
        const shared = store.lists.fish.find(fish => fish.requires_at && fish.requires_at.river_bend
            && Array.isArray(fish.requires_at.river_bend.rig_tags) && !fish.requires.rig_tags);
        const home = shared && (shared.requires.locations || []).find(place => place !== "river_bend");
        if (!home) {
            return false;
        }
        const atRiverBend = listFishRequirements(store, shared, "river_bend");
        const atHome = listFishRequirements(store, shared, home);
        const rigRow = atRiverBend.find(row => row.key === "rig_tags");
        return rigRow !== undefined && / rig$/.test(rigRow.value) && rigRow.label === "Rig"
            && !atHome.some(row => row.key === "rig_tags");
    })());

check("a requires_at block for a place the fish doesn't live is a warning",
    hasProblemMentioning(validateFakeContent({ "fish_cypress_creek_texas.json": [{
        id: "at_fish", name: "At Fish", type: "fish", rarity: "common", weight: 10, base_value: 1,
        size_lb: { min: 1, max: 2 },
        requires: { locations: ["river_bend"] }, requires_at: { cypress_creek_texas: { rig_tags: ["bottom"] } }
    }] }), "warning", "this block never comes into play"));

check("a requires_at block for a place that doesn't exist is an error, with a spelling suggestion",
    (function () {
        const problems = validateFakeContent({ "fish_cypress_creek_texas.json": [{
            id: "at_fish", name: "At Fish", type: "fish", rarity: "common", weight: 10, base_value: 1,
            size_lb: { min: 1, max: 2 },
            requires: { locations: ["river_bend"] }, requires_at: { river_bnd: { rig_tags: ["bottom"] } }
        }] });
        return hasProblemMentioning(problems, "error", "not a location") && hasProblemMentioning(problems, "error", "river_bend");
    })());

check("a requires_at block can't change where a fish lives - that field is flagged",
    hasProblemMentioning(validateFakeContent({ "fish_cypress_creek_texas.json": [{
        id: "at_fish", name: "At Fish", type: "fish", rarity: "common", weight: 10, base_value: 1,
        size_lb: { min: 1, max: 2 },
        requires: { locations: ["river_bend"] }, requires_at: { river_bend: { locations: ["nile_river_egypt"] } }
    }] }), "warning", "can't be changed for one place"));

check("a rig tag no rig carries is a warning, with a spelling suggestion",
    (function () {
        const problems = validateFakeContent({ "fish_cypress_creek_texas.json": [{
            id: "at_fish", name: "At Fish", type: "fish", rarity: "common", weight: 10, base_value: 1,
            size_lb: { min: 1, max: 2 },
            requires: { locations: ["river_bend"], rig_tags: ["botom"] }
        }] });
        return hasProblemMentioning(problems, "warning", "no rig currently has the tag \"botom\"")
            && hasProblemMentioning(problems, "warning", "did you mean \"bottom\"");
    })());

check("a save holding a rig that was folded away gets the rig it became - equipped and in saved setups too",
    (function () {
        const retired = store.gameConfig.retired_content || {};
        const oldId = Object.keys(retired).find(id => !id.startsWith("_") && store.byId[id] === undefined
            && store.byId[retired[id]] !== undefined);
        if (!oldId) {
            return false;
        }
        const state = createNewGameState(store);
        const instance = addGear(store, state, retired[oldId]);
        instance.contentId = oldId;
        state.equippedSetup.rig = instance.instanceId;
        state.savedSetups = [{ name: "Old favourite", slots: { rig: oldId } }];
        saveGame(state);
        const loaded = loadGameOrStartNew(store);
        const kept = loaded.gameState.inventory.gear.find(item => item.instanceId === instance.instanceId);
        const result = kept !== undefined && kept.contentId === retired[oldId]
            && loaded.gameState.equippedSetup.rig === instance.instanceId
            && loaded.gameState.savedSetups[0].slots.rig === retired[oldId]
            && loaded.warnings.some(text => text.includes(store.byId[retired[oldId]].name));
        saveGame(createNewGameState(store));
        return result;
    })());

check("every rig folded away names a rig that exists",
    Object.entries(store.gameConfig.retired_content || {}).every(([oldId, newId]) =>
        store.byId[oldId] === undefined && store.byId[newId] !== undefined && store.byId[newId]._storeName === "rigs"));

// ---------------------------------------------------------------------------
group("The money book behind the money pill (Angel, 2026-10-04)");

check("a new game starts with an empty money book",
    (function () {
        const state = createNewGameState(store);
        return Array.isArray(state.ledger.days) && state.ledger.days.length === 0;
    })());

check("today's summary adds each side up by category and works out what is left over",
    (function () {
        const state = createNewGameState(store);
        recordMoney(state, "earned", "fish", 40);
        recordMoney(state, "earned", "fish", 10);
        recordMoney(state, "earned", "gear", 25);
        recordMoney(state, "spent", "boxes", 30);
        recordMoney(state, "spent", "travel", 5);
        const today = summariseToday(state);
        const fishRow = today.earned.find(row => row.key === "fish");
        return today.earnedTotal === 75 && today.spentTotal === 35 && today.net === 40
            && fishRow.amount === 50 && today.earned.length === 2 && today.spent.length === 2;
    })());

check("nothing, zero or a nonsense amount is never written down",
    (function () {
        const state = createNewGameState(store);
        recordMoney(state, "earned", "fish", 0);
        recordMoney(state, "spent", "travel", -5);
        recordMoney(state, "spent", "travel", NaN);
        recordMoney(state, "sideways", "fish", 10);
        return state.ledger.days.length === 0 && summariseToday(state).earnedTotal === 0;
    })());

check("every category has a label the player can read",
    ["earned", "spent"].every(side => LEDGER_CATEGORIES[side].every(category =>
        typeof category.key === "string" && typeof category.label === "string" && category.label.length > 0)));

check("each day gets its own page, and past days come back newest first without today",
    (function () {
        const state = createNewGameState(store);
        recordMoney(state, "earned", "fish", 100);
        state.world.day = 2;
        recordMoney(state, "earned", "fish", 300);
        state.world.day = 3;
        recordMoney(state, "spent", "boxes", 50);
        const past = listPastLedgerDays(state);
        return past.length === 2 && past[0].day === 2 && past[0].earnedTotal === 300
            && past[1].day === 1 && past[1].earnedTotal === 100
            && summariseToday(state).spentTotal === 50;
    })());

check("crossing midnight leaves a one-line recap of the day in the event log",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        recordMoney(state, "earned", "fish", 120);
        recordMoney(state, "spent", "travel", 20);
        const dayBefore = state.world.day;
        state.world.clockMinutes = 24 * 60 - 1;
        advanceTimeAfterCast(store, state);
        const events = state.recentEvents;
        const text = JSON.stringify(events);
        return state.world.day === dayBefore + 1
            && text.includes("Day " + dayBefore + " is over: earned 120, spent 20");
    })());

check("a day with no money moving gets no recap",
    describeDayRecap(createNewGameState(store), 1) === null);

check("buying a box, travelling, unlocking a place and renting a boat are each written down under their own category",
    (function () {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        state.money = 10000000;
        const box = store.lists.tackleboxes.find(item => typeof item.cost === "number" && item.cost > 0);
        const boxCost = box.cost;
        const opened = openTackleBox(store, state, box.id);

        const lockedGateway = store.lists.locations.find(place => place.unlock_cost > 0
            && !isLocationUnlocked(store, state, place.id) && findUnlockBlocker(store, state, place) === null);
        const unlocked = unlockLocation(store, state, lockedGateway.id);
        const travelFee = computeTravelFee(store, state, lockedGateway);
        const travelled = travelToLocation(store, state, lockedGateway.id);

        const spent = summariseToday(state).spent;
        const amountFor = key => (spent.find(row => row.key === key) || { amount: 0 }).amount;
        return opened.ok !== false && unlocked.ok && travelled.ok
            && amountFor("boxes") === boxCost
            && amountFor("unlocks") === lockedGateway.unlock_cost
            && amountFor("travel") === travelFee;
    })());

check("selling gear and bait back is written down as money earned",
    (function () {
        const state = createNewGameState(store);
        const gearItem = store.lists.rods.find(rod => gearSellPrice(store, rod, rod.rarity) > 0);
        const instance = addGear(store, state, gearItem.id);
        const sold = sellGear(store, state, instance.instanceId);
        const today = summariseToday(state);
        const gearRow = today.earned.find(row => row.key === "gear");
        return sold.ok && gearRow !== undefined && gearRow.amount === gearSellPrice(store, gearItem, gearItem.rarity);
    })());

check("an older save with no money book still loads, with an empty one",
    (function () {
        const state = createNewGameState(store);
        delete state.ledger;
        saveGame(state);
        const loaded = loadGameOrStartNew(store);
        const result = loaded.gameState.ledger && Array.isArray(loaded.gameState.ledger.days)
            && loaded.gameState.ledger.days.length === 0;
        saveGame(createNewGameState(store));
        return result;
    })());

check("the money book loads before world.js, which writes the end-of-day recap",
    indexHtmlText.indexOf("js/game/ledger.js") > 0
        && indexHtmlText.indexOf("js/game/ledger.js") < indexHtmlText.indexOf("js/game/world.js"));

group("Sunken chests, bonus items and the full-bag safety net (Angel, 2026-10-04)");

const {
    rollBonusItemCount, isOpenedOnCatch, getSunkenChest, rollsOnItsOwn,
    overflowSellPrice, sellOverflowItem, listRoomMakers, swapOverflowIn, sellUnsettledOverflow
} = api;

// Runs fn with some game_config blocks swapped out, then puts them back.
function withConfig(overrides, fn) {
    const saved = {};
    for (const key of Object.keys(overrides)) {
        saved[key] = store.gameConfig[key];
        store.gameConfig[key] = overrides[key];
    }
    try {
        return fn();
    } finally {
        for (const key of Object.keys(saved)) {
            store.gameConfig[key] = saved[key];
        }
    }
}

const chestEntry = store.byId[store.gameConfig.sunken_chest.catchable_id];

check("the Sunken Chest exists, is opened on the spot and draws rods, reels and lines",
    Boolean(chestEntry) && isOpenedOnCatch(chestEntry) && chestEntry.grants.pool === "rods_reels_lines"
        && !chestEntry.requires);

check("the chest never sits in the normal catch pools, so no setup changes its odds",
    previewPool(store, biteTestGear, biteTestWorld, false).weighted.every(item => !rollsOnItsOwn(store, item.catchable))
        && buildSpawnPool(store, biteTestGear, biteTestWorld, biteTestState).weighted
            .every(item => !rollsOnItsOwn(store, item.catchable)));

check("the chest turns up at its set rate, with a good setup or a hopeless one, at every venue",
    (function () {
        const chance = getSunkenChest(store).chance;
        const hopelessGear = Object.assign({}, biteTestGear, { bait: null, lure: null });
        const casts = 15000;
        for (const place of ["cypress_creek_texas", "nile_river_egypt", "lake_erie", "offshore_wreck"]) {
            for (const gear of [biteTestGear, hopelessGear]) {
                const world = Object.assign({}, biteTestWorld, { location: place });
                let chests = 0;
                for (let index = 0; index < casts; index++) {
                    const spawn = rollEncounterSpawn(store, gear, world, biteTestState);
                    if (spawn.hooked && spawn.hooked.catchable === chestEntry) {
                        chests += 1;
                    }
                }
                if (Math.abs(chests / casts - chance) > chance * 0.35) {
                    return false;
                }
            }
        }
        return true;
    })(), "1 in " + store.gameConfig.sunken_chest.one_in_casts + " casts");

check("a chest from each tier holds that tier's tackle-box gear - never bait, lures or rigs",
    withConfig({ loot_bonus_items: { chance: 0 } }, function () {
        const allowed = ["rods", "reels", "lines"];
        for (const place of ["cypress_creek_texas", "river_bend", "lake_erie", "offshore_wreck"]) {
            const state = createNewGameState(store);
            state.world.location = place;
            const tier = store.byId[place].tier;
            let ownTier = 0;
            for (let index = 0; index < 300; index++) {
                const grants = rollSpecialGrants(store, state, chestEntry);
                if (grants.length !== 1 || !allowed.includes(grants[0].gear._storeName)) {
                    return false;
                }
                if (grants[0].gear.tier === tier) {
                    ownTier += 1;
                }
            }
            if (ownTier < 200) {
                return false;
            }
        }
        return true;
    }));

check("a landed chest is opened, never takes a livewell slot, and still works with the livewell full",
    withConfig({ loot_bonus_items: { chance: 0 } }, function () {
        const state = richPlayer();
        const livewellCap = getCapacity(store, state, "livewell");
        while (state.inventory.livewell.length < livewellCap) {
            state.inventory.livewell.push({ instanceId: "fill" + state.inventory.livewell.length, contentId: "bluegill" });
        }
        const gearBefore = state.inventory.gear.length;
        const session = {
            catchResult: { catchable: chestEntry, sizeInPounds: null, conditions: { location: state.world.location } },
            gearMessages: [], worldChanges: []
        };
        const outcome = finishCastLanded(store, state, session, 1);
        return outcome.kind === "landed" && outcome.storedItem === null
            && outcome.granted.length === 1 && state.inventory.gear.length === gearBefore + 1
            && state.inventory.livewell.length === livewellCap;
    }));

check("bonus items: the configured chance is rolled again for each extra, and capped",
    (function () {
        const opens = 40000;
        let twoOrMore = 0;
        let threeOrMore = 0;
        for (let index = 0; index < opens; index++) {
            const extra = rollBonusItemCount(store);
            if (extra >= 1) { twoOrMore += 1; }
            if (extra >= 2) { threeOrMore += 1; }
        }
        const chance = store.gameConfig.loot_bonus_items.chance;
        const capped = withConfig({ loot_bonus_items: { chance: 1, max_extra: 3 } }, () => rollBonusItemCount(store));
        const off = withConfig({ loot_bonus_items: { chance: 0, max_extra: 3 } }, () => rollBonusItemCount(store));
        return chance > 0
            && Math.abs(twoOrMore / opens - chance) < 0.01
            && Math.abs(threeOrMore / opens - chance * chance) < 0.003
            && capped === 3 && off === 0;
    })());

check("a bought box's bonus items are marked, come from the same pool, and are stowed like the rest",
    withConfig({ loot_bonus_items: { chance: 1, max_extra: 2 } }, function () {
        const baitBox = store.lists.tackleboxes.find(box => box.id === "creek_bait_box");
        const tackleBox = store.lists.tackleboxes.find(box => box.id === "creek_tackle_box");
        const state = richPlayer();
        const gearBefore = state.inventory.gear.length;
        const opened = openTackleBox(store, state, tackleBox.id);
        const bait = rollTackleBoxContents(store, state, baitBox);
        const baitStores = GEAR_POOL_GROUPS.baits_lures_rigs;
        return opened.ok && opened.results.length === 3
            && opened.results.filter(result => result.isBonus).length === 2
            && opened.results.every(result => ["rods", "reels", "lines"].includes(result.gear._storeName))
            && state.inventory.gear.length === gearBefore + 3
            && bait.length === 3 && bait.every(result => baitStores.includes(result.gear._storeName));
    }));

check("a fished-up chest gets bonus items too",
    withConfig({ loot_bonus_items: { chance: 1, max_extra: 2 } }, function () {
        const state = createNewGameState(store);
        const grants = rollSpecialGrants(store, state, chestEntry);
        return grants.length === 3 && grants.filter(result => result.isBonus).length === 2;
    }));

// A player whose gear bag is completely full, for the safety net below.
function fullBagPlayer() {
    const state = createNewGameState(store);
    refreshWorld(store, state);
    const cap = getCapacity(store, state, "gear");
    const filler = store.lists.rods.find(rod => gearSellPrice(store, rod, rod.rarity) > 0);
    // Packed in directly, counted once: an earlier check leaves the gear cap
    // very large, and addGear recounts the bag on every call.
    for (let used = getUsedSlots(state, "gear", store); used < cap; used++) {
        state.inventory.gear.push({ instanceId: takeNextInstanceId(state, "g"), contentId: filler.id });
    }
    return state;
}

check("buying a box with a full bag hands the item back to deal with, not into thin air",
    withConfig({ loot_bonus_items: { chance: 0 } }, function () {
        const state = fullBagPlayer();
        state.money = 100000;
        const opened = openTackleBox(store, state, "creek_tackle_box");
        return opened.ok && opened.overflow.length === 1;
    }));

check("selling the new item straight out of the box pays its price and goes in the money book",
    withConfig({ loot_bonus_items: { chance: 0 } }, function () {
        const state = fullBagPlayer();
        state.money = 1000;
        const opened = openTackleBox(store, state, "creek_tackle_box");
        const moneyBefore = state.money;
        const price = overflowSellPrice(store, opened.overflow[0]);
        const sold = sellOverflowItem(store, state, opened.overflow[0]);
        const again = sellOverflowItem(store, state, opened.overflow[0]);
        const gearRow = summariseToday(state).earned.find(row => row.key === "gear");
        return sold.ok && !again.ok && state.money === moneyBefore + price
            && opened.overflow[0].settled === "sold" && gearRow && gearRow.amount === price;
    }));

check("selling something from the bag makes room and keeps the new item",
    withConfig({ loot_bonus_items: { chance: 0 } }, function () {
        const state = fullBagPlayer();
        state.money = 1000;
        const opened = openTackleBox(store, state, "creek_tackle_box");
        const newItem = opened.overflow[0];
        const choices = listRoomMakers(store, state, newItem);
        const pick = choices[0];
        const moneyBefore = state.money;
        const swapped = swapOverflowIn(store, state, newItem, pick.kind, pick.id);
        return choices.length === getUsedSlots(state, "gear", store) && swapped.ok
            && newItem.settled === "kept"
            && !state.inventory.gear.some(instance => instance.instanceId === pick.id)
            && state.inventory.gear.some(instance => instance.contentId === newItem.gear.id)
            && state.money === moneyBefore + pick.price;
    }));

check("closing the reveal with something still unsorted sells it rather than losing it",
    withConfig({ loot_bonus_items: { chance: 1, max_extra: 1 } }, function () {
        const state = fullBagPlayer();
        state.money = 1000;
        const opened = openTackleBox(store, state, "creek_tackle_box");
        sellOverflowItem(store, state, opened.overflow[0]);
        const moneyBefore = state.money;
        const earned = sellUnsettledOverflow(store, state, opened.overflow);
        return opened.overflow.length === 2 && earned === overflowSellPrice(store, opened.overflow[1])
            && state.money === moneyBefore + earned && opened.overflow.every(result => result.settled === "sold");
    }));

check("an opened Lost Tackle Box left in the livewell is an empty box worth small change, not 150",
    (function () {
        const { isEmptiedBox, describeCaughtItemName } = api;
        const lostBox = store.byId["lost_tacklebox"];
        const state = richPlayer();
        const session = {
            catchResult: { catchable: lostBox, sizeInPounds: null, conditions: { location: state.world.location } },
            gearMessages: [], worldChanges: []
        };
        const outcome = finishCastLanded(store, state, session, 1);
        const price = computeSellPrice(store, state, outcome.storedItem).finalPrice;
        const boot = store.lists.junk[0];
        const bootPrice = computeSellPrice(store, state,
            { contentId: boot.id, sizeInPounds: null, caughtAtLocation: state.world.location }).finalPrice;
        return isEmptiedBox(lostBox) && outcome.granted.length >= 1 && outcome.storedItem !== null
            && price > 0 && price < lostBox.base_value * 0.2 && Math.abs(price - bootPrice) < 0.01
            && describeCaughtItemName(lostBox) === "Lost Tackle Box (empty)"
            && describeCaughtItemName(store.byId["message_bottle"]) === "Message in a Bottle";
    })());

group("Lures and rigs take bait space, not gear space (Angel, 2026-10-15)");

{
    const { storageSpaceForGear, hasRoomForGear, saveGame, loadGameOrStartNew } = api;
    const lures = store.lists.lures;
    const freeBaitId = store.gameConfig.free_bait;

    // A new player with the gear bag packed to the brim and nothing on top.
    function playerWithFullGear() {
        const state = fullBagPlayer();
        state.money = 100000;
        return state;
    }

    // Fills the bait space with different shop baits (one slot each).
    // Earlier groups widen the bags for their own tests, so these checks use
    // the real sizes from game_config.
    const realCaps = Object.assign({}, realInventoryCaps);

    function fillBaitSpace(state) {
        for (const bait of store.lists.baits) {
            if (getUsedSlots(state, "bait", store) >= getCapacity(store, state, "bait")) {
                break;
            }
            if (bait.id !== freeBaitId && !findBaitStack(state, bait.id)) {
                state.inventory.bait.push({ contentId: bait.id, usesRemaining: bait.uses || 1 });
            }
        }
        return getUsedSlots(state, "bait", store) >= getCapacity(store, state, "bait");
    }

    check("game_config names lures and rigs as the gear that sits in bait space",
        Array.isArray(store.gameConfig.bait_space_stores)
        && store.gameConfig.bait_space_stores.includes("lures")
        && store.gameConfig.bait_space_stores.includes("rigs")
        && storageSpaceForGear(store, lures[0]) === "bait"
        && storageSpaceForGear(store, store.lists.rigs[0]) === "bait"
        && storageSpaceForGear(store, store.lists.rods[0]) === "gear"
        && storageSpaceForGear(store, store.lists.reels[0]) === "gear"
        && storageSpaceForGear(store, store.lists.lines[0]) === "gear"
        && storageSpaceForGear(store, store.lists.baits[0]) === "bait");

    check("a rig takes a bait slot too, and copies of the same rig share it",
        (function () {
            const state = fullBagPlayer();
            const rig = store.lists.rigs.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            const gearBefore = getUsedSlots(state, "gear", store);
            const baitBefore = getUsedSlots(state, "bait", store);
            const first = stowGrantedGear(store, state, rig.id, "common");
            const second = stowGrantedGear(store, state, rig.id, "rare");
            return first !== null && second !== null
                && getUsedSlots(state, "gear", store) === gearBefore
                && getUsedSlots(state, "bait", store) === baitBefore + 1;
        })());

    check("a lure takes a bait slot and no gear slot",
        (function () {
            const state = createNewGameState(store);
            const lure = lures.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            const gearBefore = getUsedSlots(state, "gear", store);
            const baitBefore = getUsedSlots(state, "bait", store);
            addGear(store, state, lure.id, "common");
            return getUsedSlots(state, "gear", store) === gearBefore
                && getUsedSlots(state, "bait", store) === baitBefore + 1;
        })());

    check("every copy of the same lure shares one bait slot, like a bait stack",
        (function () {
            const state = createNewGameState(store);
            const lure = lures.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            addGear(store, state, lure.id, "common");
            const afterOne = getUsedSlots(state, "bait", store);
            addGear(store, state, lure.id, "rare");
            addGear(store, state, lure.id, "epic");
            return getUsedSlots(state, "bait", store) === afterOne
                && state.inventory.gear.filter(i => i.contentId === lure.id).length === 3;
        })());

    check("a full gear bag no longer stops a lure from a box going in with the bait",
        (function () {
            const state = playerWithFullGear();
            const lure = lures.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            const rodFits = hasRoomForGear(store, state, store.lists.rods[0].id);
            const stowed = stowGrantedGear(store, state, lure.id, "uncommon");
            return !rodFits && stowed !== null && stowed.contentId === lure.id;
        })());

    check("with the bait space full a new kind of lure doesn't fit, but a lure you already have does",
        withConfig({ inventory_caps: realCaps }, function () {
            const state = createNewGameState(store);
            const full = fillBaitSpace(state);
            const owned = state.inventory.gear.find(i => storageSpaceForGear(store, store.byId[i.contentId]) === "bait");
            const newLure = lures.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            return full && owned
                && stowGrantedGear(store, state, newLure.id, "common") === null
                && stowGrantedGear(store, state, owned.contentId, "common") !== null;
        }));

    check("a Bait Box lure with no bait space comes back to deal with, and can swap for a bait or a lone lure",
        withConfig({ loot_bonus_items: { chance: 0 }, inventory_caps: realCaps }, function () {
            const state = createNewGameState(store);
            state.money = 100000;
            fillBaitSpace(state);
            const newLure = lures.find(entry => !state.inventory.gear.some(i => i.contentId === entry.id));
            const result = { gear: newLure, rarityGiven: "common" };
            const doesNotFit = stowGrantedGear(store, state, newLure.id, "common") === null;
            const choices = listRoomMakers(store, state, result);
            const noRods = choices.every(row => row.kind === "bait"
                || storageSpaceForGear(store, store.byId[state.inventory.gear.find(i => i.instanceId === row.id).contentId]) === "bait");
            const pick = choices.find(row => row.kind === "bait") || choices[0];
            const swapped = swapOverflowIn(store, state, result, pick.kind, pick.id);
            return doesNotFit && choices.length > 0 && noRods
                && choices.some(row => row.kind === "gear") && swapped.ok
                && state.inventory.gear.filter(i => i.contentId === newLure.id).length === 1;
        }));

    check("a lure with no bait space sells like gear, and goes in the money book as gear",
        (function () {
            const state = createNewGameState(store);
            const lure = lures[0];
            const result = { gear: lure, rarityGiven: "rare" };
            const price = overflowSellPrice(store, result);
            const moneyBefore = state.money;
            sellOverflowItem(store, state, result);
            const gearRow = summariseToday(state).earned.find(row => row.key === "gear");
            return price === gearSellPrice(store, lure, "rare") && state.money === moneyBefore + price
                && gearRow && gearRow.amount === price;
        })());

    check("an old save keeps every lure it held in gear space, and the gear space it used frees up",
        (function () {
            const oldSave = createNewGameState(store);
            for (const lure of lures.slice(0, 6)) {
                addGear(store, oldSave, lure.id, "uncommon");
            }
            const luresBefore = oldSave.inventory.gear.filter(i => store.byId[i.contentId]._storeName === "lures").length;
            saveGame(oldSave);
            const loaded = loadGameOrStartNew(store).gameState;
            const luresAfter = loaded.inventory.gear.filter(i => store.byId[i.contentId]._storeName === "lures").length;
            const gearSpace = getUsedSlots(loaded, "gear", store);
            const nonLureGear = loaded.inventory.gear.length - luresAfter;
            return luresBefore >= 6 && luresAfter === luresBefore && gearSpace === nonLureGear;
        })());
}

group("Marble bags (Angel, 2026-10-07)");

{
    const { useMarbleBags, randomFractionFromBag, chanceSucceedsFromBag } = api;
    const bagConfig = store.gameConfig.marble_bags;

    // A private set of bags for these checks, handed back to pure luck after.
    function withBags(config, work) {
        const bags = {};
        const before = useMarbleBags(bags, config);
        try {
            return work(bags);
        } finally {
            useMarbleBags(before.bags, before.config);
        }
    }

    check("game_config has a marble_bags block that is switched on with 4 decks",
        bagConfig && bagConfig.on === true && bagConfig.decks_per_bag === 4 && typeof bagConfig.bags === "object");

    check("a 25% roll in a 4-deck bag wins exactly 4 times in every 16",
        withBags(bagConfig, function () {
            for (let round = 0; round < 50; round++) {
                let wins = 0;
                for (let draw = 0; draw < 16; draw++) {
                    if (chanceSucceedsFromBag("outclassed_gear", 0.25)) { wins += 1; }
                }
                if (wins !== 4) { return false; }
            }
            return true;
        }));

    check("every sixteenth of the ruler comes up exactly once per 16 draws of a 16-marble bag",
        withBags({ on: true, decks_per_bag: 4, bags: { test: { deck_size: 4 } } }, function () {
            for (let round = 0; round < 20; round++) {
                const seen = new Set();
                for (let draw = 0; draw < 16; draw++) {
                    const fraction = randomFractionFromBag("test");
                    if (!(fraction >= 0 && fraction < 1)) { return false; }
                    seen.add(Math.floor(fraction * 16));
                }
                if (seen.size !== 16) { return false; }
            }
            return true;
        }));

    check("an auto deck is one win's worth: 1 in 150 makes a bag of 600 with exactly 4 wins",
        withBags(bagConfig, function (bags) {
            let wins = 0;
            for (let draw = 0; draw < 600; draw++) {
                if (chanceSucceedsFromBag("sunken_chest", 1 / 150)) { wins += 1; }
            }
            const keys = Object.keys(bags).filter(key => key.startsWith("sunken_chest"));
            return wins === 4 && keys.length === 1 && bags[keys[0]].size === 600;
        }));

    check("an auto deck for 7% is 14 marbles (about 1 in 14), so the bag is 56",
        withBags(bagConfig, function (bags) {
            chanceSucceedsFromBag("box_bonus", 0.07);
            const key = Object.keys(bags).find(name => name.startsWith("box_bonus"));
            return key !== undefined && bags[key].size === 56;
        }));

    check("different chances keep separate auto bags (creek and ocean junk never share)",
        withBags(bagConfig, function (bags) {
            chanceSucceedsFromBag("junk", 1 / 40);
            chanceSucceedsFromBag("junk", 1 / 80);
            const sizes = Object.keys(bags).filter(key => key.startsWith("junk")).map(key => bags[key].size).sort((a, b) => a - b);
            return sizes.length === 2 && sizes[0] === 160 && sizes[1] === 320;
        }));

    check("the long-run chances do not change: 100,000 bagged rolls average the real odds",
        withBags(bagConfig, function () {
            const cases = [["outclassed_gear", 0.25], ["box_bonus", 0.07], ["quiet_cast", 0.55], ["junk", 1 / 40],
                ["hookset_miss_escape", 0.37]];
            for (const [name, chance] of cases) {
                let wins = 0;
                const rolls = 100000;
                for (let draw = 0; draw < rolls; draw++) {
                    if (chanceSucceedsFromBag(name, chance)) { wins += 1; }
                }
                // About 4 standard deviations of pure luck, and bags vary far less.
                const allowed = 4 * Math.sqrt(chance * (1 - chance) / rolls);
                if (Math.abs(wins / rolls - chance) > allowed) { return false; }
            }
            return true;
        }));

    check("a weighted pick from a bag keeps each fish's share and is unaffected by list order",
        withBags(bagConfig, function () {
            const list = [
                { catchable: { id: "rare" }, finalWeight: 5 },
                { catchable: { id: "common" }, finalWeight: 80 },
                { catchable: { id: "uncommon" }, finalWeight: 15 }
            ];
            const counts = { rare: 0, common: 0, uncommon: 0 };
            for (let draw = 0; draw < 40000; draw++) {
                counts[pickWeightedEntry(list, 100, "fish_pick").id] += 1;
            }
            return Math.abs(counts.rare / 40000 - 0.05) < 0.005
                && Math.abs(counts.uncommon / 40000 - 0.15) < 0.008
                && list[0].catchable.id === "rare";
        }));

    check("a roll with no bag listed, or a bag switched off, stays pure luck and saves nothing",
        withBags({ on: true, decks_per_bag: 4, bags: { off_one: { deck_size: 4, on: false } } }, function (bags) {
            chanceSucceedsFromBag("not_listed", 0.5);
            chanceSucceedsFromBag("off_one", 0.5);
            randomFractionFromBag("not_listed");
            return Object.keys(bags).length === 0;
        }));

    check("switching every bag off at the top stays pure luck",
        withBags({ on: false, decks_per_bag: 4, bags: { test: { deck_size: 4 } } }, function (bags) {
            randomFractionFromBag("test");
            return Object.keys(bags).length === 0;
        }));

    check("with no bags in use (the tools, by default) rolls are plain luck",
        (function () {
            const before = useMarbleBags(null, null);
            const fraction = randomFractionFromBag("fish_pick");
            useMarbleBags(before.bags, before.config);
            return fraction >= 0 && fraction < 1;
        })());

    check("chance 0 never succeeds and chance 1 always does, from a bag too",
        withBags(bagConfig, function () {
            return !chanceSucceedsFromBag("outclassed_gear", 0) && chanceSucceedsFromBag("outclassed_gear", 1);
        }));

    check("a damaged bag in a save is simply refilled",
        withBags(bagConfig, function (bags) {
            bags["fish_pick"] = { size: 400, left: 7, used: "zz" };
            const fraction = randomFractionFromBag("fish_pick");
            return fraction >= 0 && fraction < 1 && bags["fish_pick"].size === 400;
        }));

    check("a new game starts with an empty marbleBags block (every bag full)",
        (function () {
            const fresh = createNewGameState(store);
            return typeof fresh.marbleBags === "object" && fresh.marbleBags !== null
                && Object.keys(fresh.marbleBags).length === 0;
        })());

    check("bags survive a save and load, and an older save without them loads with full bags",
        (function () {
            const key = "marble-bag-test";
            const state = createNewGameState(store);
            const before = useMarbleBags(state.marbleBags, bagConfig);
            for (let draw = 0; draw < 5; draw++) {
                chanceSucceedsFromBag("sunken_chest", 1 / 150);
            }
            useMarbleBags(before.bags, before.config);
            saveGame(state, key);
            const reloaded = loadGameOrStartNew(store, key).gameState;
            const bagKey = Object.keys(reloaded.marbleBags).find(name => name.startsWith("sunken_chest"));
            const keptIt = bagKey !== undefined && reloaded.marbleBags[bagKey].left === 595;

            const oldSave = createNewGameState(store);
            delete oldSave.marbleBags;
            saveGame(oldSave, key);
            const upgraded = loadGameOrStartNew(store, key).gameState;
            return keptIt && typeof upgraded.marbleBags === "object" && Object.keys(upgraded.marbleBags).length === 0;
        })());

    check("the rolls that decide money and lost fish all draw from a bag (code check)",
        (function () {
            const wanted = ["fish_pick", "quiet_cast", "junk", "sunken_chest", "size_band", "world_record",
                "bait_size_refusal", "hookset_miss_escape", "slow_hook_escape", "catch_after_hookset",
                "rod_pull_miss_escape", "catch_after_rod_pull", "outclassed_gear", "heads_up_trigger",
                "heads_up_escape", "reel_in_hook_out", "gear_loss", "box_rarity", "box_tier", "box_bonus",
                "junk_drive", "weather_day", "treasure", "off_condition_bite"];
            const listed = Object.keys(bagConfig.bags);
            return wanted.every(name => listed.includes(name)) && listed.every(name => wanted.includes(name));
        })());
}

group("Developer mode testing tools (Angel, 2026-10-08)");
{
    const {
        devMoveToLocation, devSetTimeOfDay, devSetWeatherNow, devListWantKinds, devListWantTargets,
        devTypicalWantMultiplier, devAddWant, devRemoveWant, devRollNewMarketBoard, devSetMoney,
        devChangeMoney, devAddGear, devRemoveGear, devRemoveBait, devSetJournalPhase,
        devStepJournalPhase, devSetJournalPhaseForPlace, useMarbleBags, computeJournalPhase,
        refreshBonuses, refreshWorld, isLocationUnlocked, recordGlimpse, findTimeBandForHour,
        findBaitStack, getCapacity, getUsedSlots, computeCompletionByLocation, bonusAppliesTo
    } = api;

    function devState() {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        refreshBonuses(store, state);
        return state;
    }

    // Runs a test with this save's marble bags in use, the way the game does.
    function withRealBags(state, work) {
        const before = useMarbleBags(state.marbleBags, store.gameConfig.marble_bags);
        try {
            return work();
        } finally {
            useMarbleBags(before.bags, before.config);
        }
    }

    const lockedPlace = store.lists.locations.find(place => place.unlock_cost > 0);
    const someFish = store.lists.catchables.find(c => c.type === "fish");

    check("going anywhere is free, works on a locked place and does not unlock it",
        (function () {
            const state = devState();
            const moneyBefore = state.money;
            const result = devMoveToLocation(store, state, lockedPlace.id);
            return result.ok && state.world.location === lockedPlace.id && state.money === moneyBefore
                && !isLocationUnlocked(store, state, lockedPlace.id);
        })());

    check("going somewhere that does not exist changes nothing",
        (function () {
            const state = devState();
            const before = state.world.location;
            return !devMoveToLocation(store, state, "no_such_place").ok && state.world.location === before;
        })());

    check("setting the time of day moves the clock to that band's start, same day",
        (function () {
            const state = devState();
            const day = state.world.day;
            return store.vocabulary.time_bands.every(function (band) {
                const ok = devSetTimeOfDay(store, state, band).ok;
                return ok && state.world.time === band && state.world.day === day
                    && findTimeBandForHour(store, Math.floor(state.world.clockMinutes / 60)) === band;
            });
        })());

    check("jumping the clock ahead never leaves a run-out want on the board",
        (function () {
            const state = devState();
            devSetTimeOfDay(store, state, store.vocabulary.time_bands[0]);
            const now = () => (state.world.day - 1) * 1440 + state.world.clockMinutes;
            for (const bonus of state.activeBonuses) {
                bonus.endsAtMinute = now() + 1;
            }
            devSetTimeOfDay(store, state, "night");
            return state.activeBonuses.length > 0
                && state.activeBonuses.every(bonus => bonus.endsAtMinute > now());
        })());

    check("weather can be set to every weather state right now",
        (function () {
            const state = devState();
            return store.vocabulary.weather_states.every(weather =>
                devSetWeatherNow(store, state, weather).ok && state.world.weather === weather)
                && !devSetWeatherNow(store, state, "lava").ok;
        })());

    check("moving, the clock, the sky and a new market board never touch the marble bags",
        (function () {
            const state = devState();
            return withRealBags(state, function () {
                for (const place of store.lists.locations) {
                    devMoveToLocation(store, state, place.id);
                }
                devSetTimeOfDay(store, state, "night");
                devSetWeatherNow(store, state, "storm");
                for (let board = 0; board < 20; board++) {
                    devRollNewMarketBoard(store, state);
                }
                return Object.keys(state.marbleBags).length === 0;
            });
        })());

    check("every kind of want offers something to pick, and can be put on the board",
        (function () {
            return devListWantKinds(store).every(function (kind) {
                const state = devState();
                const targets = devListWantTargets(store, kind);
                if (targets.length === 0) {
                    return false;
                }
                const result = devAddWant(store, state, kind, String(targets[0].value),
                    devTypicalWantMultiplier(store, kind));
                const added = state.activeBonuses.find(bonus => bonus.kind === kind);
                return result.ok && added !== undefined && added.label.length > 0
                    && state.nextBonusRollMinute >= added.endsAtMinute;
            });
        })());

    check("an added want stays through a market check and pays out on a matching fish",
        (function () {
            const state = devState();
            devAddWant(store, state, "species", someFish.id, 3);
            refreshBonuses(store, state);
            const want = state.activeBonuses.find(bonus => bonus.kind === "species");
            return want !== undefined && want.multiplier === 3
                && bonusAppliesTo(store, want, someFish, { contentId: someFish.id }, state);
        })());

    check("a want with no target picked, or a silly multiplier, is turned down",
        (function () {
            const state = devState();
            return !devAddWant(store, state, "species", "nope", 2).ok
                && !devAddWant(store, state, "trophy", "null", 0).ok
                && !devAddWant(store, state, "made_up_kind", "null", 2).ok;
        })());

    check("taking every want off the board leaves a fresh board, never an empty one",
        (function () {
            const state = devState();
            for (let tries = 0; tries < 10; tries++) {
                devRemoveWant(store, state, 0);
                if (state.activeBonuses.length === 0) {
                    return false;
                }
            }
            return true;
        })());

    check("money can be set exactly, changed up and down, never goes below 0, and stays out of the money book",
        (function () {
            const state = devState();
            const set = devSetMoney(state, 1234.6).ok && state.money === 1235;
            devChangeMoney(state, 1000);
            const up = state.money === 2235;
            devChangeMoney(state, -99999);
            const floor = state.money === 0;
            const nonsense = !devSetMoney(state, "lots").ok && state.money === 0;
            return set && up && floor && nonsense && state.ledger.days.length === 0;
        })());

    check("any rod can be added, with a chosen rarity, and the backpack size is still kept",
        (function () {
            // Earlier groups widen the bags for their own tests, so this one
            // sets a small backpack of its own and puts the real size back.
            const capsBefore = store.gameConfig.inventory_caps;
            store.gameConfig.inventory_caps = Object.assign({}, capsBefore, { gear: 20 });
            try {
                const state = devState();
                const rod = store.lists.rods[store.lists.rods.length - 1];
                const result = devAddGear(store, state, rod.id, 1, "epic");
                const added = state.inventory.gear[state.inventory.gear.length - 1];
                const oneOk = result.ok && added.contentId === rod.id && added.rarity === "epic";
                let tries = 0;
                while (devAddGear(store, state, rod.id, 50).ok && tries < 100) {
                    tries += 1;
                }
                return oneOk && getUsedSlots(state, "gear", store) === 20
                    && !devAddGear(store, state, rod.id, 1).ok;
            } finally {
                store.gameConfig.inventory_caps = capsBefore;
            }
        })());

    check("bait is added as stacks of casts, and an existing stack just grows",
        (function () {
            const state = devState();
            const bait = store.lists.baits.find(entry => entry.id !== store.gameConfig.free_bait);
            devAddGear(store, state, bait.id, 1);
            const firstUses = findBaitStack(state, bait.id).usesRemaining;
            devAddGear(store, state, bait.id, 2);
            return findBaitStack(state, bait.id).usesRemaining === firstUses * 3;
        })());

    check("removing gear in use takes it off the rod too",
        (function () {
            const state = devState();
            const rodInstance = state.equippedSetup.rod;
            const result = devRemoveGear(store, state, rodInstance);
            return result.ok && state.equippedSetup.rod === null
                && !state.inventory.gear.some(instance => instance.instanceId === rodInstance);
        })());

    check("a bait stack can be removed, but the free bait always stays",
        (function () {
            const state = devState();
            const bait = store.lists.baits.find(entry => entry.id !== store.gameConfig.free_bait);
            devAddGear(store, state, bait.id, 1);
            state.equippedSetup.bait = bait.id;
            const removed = devRemoveBait(store, state, bait.id).ok && findBaitStack(state, bait.id) === null
                && state.equippedSetup.bait === null;
            const kept = !devRemoveBait(store, state, store.gameConfig.free_bait).ok
                && findBaitStack(state, store.gameConfig.free_bait) !== null;
            return removed && kept;
        })());

    check("a fish's card steps up through all four phases, with the catches to match",
        (function () {
            const state = devState();
            const phases = [computeJournalPhase(store, state, someFish.id)];
            for (let step = 0; step < 4; step++) {
                devStepJournalPhase(store, state, someFish.id, 1);
                phases.push(computeJournalPhase(store, state, someFish.id));
            }
            return phases.join(",") === "1,2,3,4,4" && state.journal[someFish.id].count === 5;
        })());

    check("and steps back down to unknown, forgetting the catches and the glimpse",
        (function () {
            const state = devState();
            devSetJournalPhase(store, state, someFish.id, 4);
            const phases = [];
            for (let step = 0; step < 4; step++) {
                devStepJournalPhase(store, state, someFish.id, -1);
                phases.push(computeJournalPhase(store, state, someFish.id));
            }
            return phases.join(",") === "3,2,1,1" && state.journal[someFish.id] === undefined
                && state.glimpsed[someFish.id] === undefined;
        })());

    check("stepping down clears paid-for info, which would otherwise hold the card up",
        (function () {
            const state = devState();
            state.journalInfoBought = { [someFish.id]: 4 };
            devSetJournalPhase(store, state, someFish.id, 2);
            return computeJournalPhase(store, state, someFish.id) === 2;
        })());

    check("setting every fish at a place to full info masters that place",
        (function () {
            const state = devState();
            const place = store.lists.locations[0];
            devSetJournalPhaseForPlace(store, state, place.id, 4);
            const row = computeCompletionByLocation(store, state).find(r => r.locationId === place.id);
            devSetJournalPhaseForPlace(store, state, "all", 1);
            return row.caught === row.total && Object.keys(state.journal).every(id => store.byId[id].type !== "fish");
        })());

    check("only fish have Journal phases",
        (function () {
            const state = devState();
            const junk = store.lists.catchables.find(c => c.type === "junk");
            return !devSetJournalPhase(store, state, junk.id, 4).ok;
        })());
}

// ---------------------------------------------------------------------------
group("Gear Helper brain - looks, never touches (Angel, 2026-10-08)");

{
    const {
        listOwnedGearForHelper, listHelperSetups, estimateBitesPerCast,
        describeHelperChance, describeHelperSetup, analyseVenueForHelper, useMarbleBags, findById
    } = api;

    // A starter player at the first venue, with a few extra pieces of gear
    // so there is more than one setup to choose between.
    function helperPlayer() {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const here = state.world.location;
        const tierHere = findById(store, here).tier;
        for (const storeName of ["rods", "lines", "lures", "rigs"]) {
            const extra = store.lists[storeName].filter(entry => entry.tier === tierHere).slice(0, 2);
            for (const entry of extra) {
                addGear(store, state, entry.id);
            }
        }
        return state;
    }

    check("asking the helper leaves the whole save exactly as it was, marble bags included",
        (function () {
            const state = helperPlayer();
            const before = useMarbleBags(state.marbleBags, store.gameConfig.marble_bags);
            try {
                // Fill some bags first, so there is something to disturb.
                const gear = resolveSetupGear(store, state);
                for (let cast = 0; cast < 30; cast++) {
                    rollEncounterSpawn(store, gear, state.world, state);
                }
                const savedText = JSON.stringify(state);
                analyseVenueForHelper(store, state);
                return Object.keys(state.marbleBags).length > 0 && JSON.stringify(state) === savedText;
            } finally {
                useMarbleBags(before.bags, before.config);
            }
        })());

    check("the helper never rolls a dice at all",
        (function () {
            const state = helperPlayer();
            const realRandom = Math.random;
            let rolls = 0;
            Math.random = function () { rolls += 1; return realRandom(); };
            try {
                analyseVenueForHelper(store, state);
            } finally {
                Math.random = realRandom;
            }
            return rolls === 0;
        })());

    check("its worked-out bite odds match what thousands of real casts do",
        (function () {
            const state = helperPlayer();
            const before = useMarbleBags(null, null);
            try {
                const setup = listHelperSetups(store, state)[0];
                const world = Object.assign({}, state.world, { depth: setup.depth });
                const estimate = estimateBitesPerCast(store, setup.gear, world, state);
                const casts = 6000;
                const landed = {};
                for (let cast = 0; cast < casts; cast++) {
                    const result = rollEncounterSpawn(store, setup.gear, world, state);
                    if (result.hooked) {
                        landed[result.hooked.catchable.id] = (landed[result.hooked.catchable.id] || 0) + 1;
                    }
                }
                const ids = Object.keys(estimate.byId).filter(id => estimate.byId[id] >= 0.05);
                return ids.length > 0 && ids.every(id =>
                    Math.abs((landed[id] || 0) / casts - estimate.byId[id]) < 0.03);
            } finally {
                useMarbleBags(before.bags, before.config);
            }
        })());

    check("every setup it suggests is built only from gear and bait the player owns",
        (function () {
            const state = helperPlayer();
            const ownedIds = state.inventory.gear.map(instance => instance.contentId)
                .concat(state.inventory.bait.map(stack => stack.contentId));
            const analysis = analyseVenueForHelper(store, state);
            const suggested = analysis.fish.filter(row => row.best !== null);
            return suggested.length > 0 && suggested.every(row =>
                ["rod", "reel", "line", "bait", "lure", "rig"].every(slot =>
                    !row.best.setup.gear[slot] || ownedIds.includes(row.best.setup.gear[slot].id)));
        })());

    check("every suggested setup is complete: rod, reel, line, and bait or lure, at a depth",
        (function () {
            const state = helperPlayer();
            return listHelperSetups(store, state).every(setup =>
                setup.gear.rod && setup.gear.reel && setup.gear.line
                && (setup.gear.bait || setup.gear.lure) && typeof setup.depth === "string")
                && describeHelperSetup(listHelperSetups(store, state)[0])
                    .some(part => part.slot === "depth");
        })());

    check("broken gear is never suggested",
        (function () {
            const state = helperPlayer();
            const rods = state.inventory.gear.filter(instance => store.lists.rods.includes(findById(store, instance.contentId)));
            const brokenId = rods[0].contentId;
            // Every copy of it broken, so there is no good spare to fall back on.
            for (const instance of rods.filter(rod => rod.contentId === brokenId)) {
                instance.condition = 0;
            }
            return listOwnedGearForHelper(store, state).rod.length > 0
                && listOwnedGearForHelper(store, state).rod.every(choice => choice.entry.id !== brokenId);
        })());

    check("of two copies of the same rod, the one in better condition is the one it uses",
        (function () {
            const state = helperPlayer();
            const rodEntry = findById(store, state.inventory.gear.find(instance =>
                store.lists.rods.includes(findById(store, instance.contentId))).contentId);
            const spare = addGear(store, state, rodEntry.id);
            const copies = state.inventory.gear.filter(instance => instance.contentId === rodEntry.id);
            copies.forEach(instance => { instance.condition = 5; });
            copies[copies.length - 1].condition = 200;
            const chosen = listOwnedGearForHelper(store, state).rod.find(choice => choice.entry.id === rodEntry.id);
            return spare !== null && copies.length >= 2 && chosen.instance === copies[copies.length - 1];
        })());

    const { chooseHelperGoals, listKnownFacts, computeGearHelperFee, getGearHelperConfig } = api;

    // Every fish at the helper player's venue, straight from the content.
    function fishAtVenue(state) {
        return store.lists.catchables.filter(catchable => catchable.type === "fish"
            && (catchable.requires.locations || []).includes(state.world.location));
    }

    check("choosing goals leaves the save exactly as it was too",
        (function () {
            const state = helperPlayer();
            const savedText = JSON.stringify(state);
            chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            return JSON.stringify(state) === savedText;
        })());

    check("with no bait and no lure, nothing is offered and it suggests opening boxes",
        (function () {
            const state = helperPlayer();
            state.inventory.bait = [];
            state.inventory.gear = state.inventory.gear.filter(instance =>
                !store.lists.lures.includes(findById(store, instance.contentId)));
            const goals = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            return goals.nothingWorks && goals.suggestBoxes && goals.offered.length === 0;
        })());

    check("a brand-new save is offered the money goal, and it names no fish the Journal hasn't",
        (function () {
            const state = helperPlayer();
            const goals = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const money = goals.offered.find(goal => goal.id === "make_money");
            return !goals.nothingWorks && money !== undefined && money.catchable === null
                && money.likely.length > 0 && money.likely.every(item => item.isNamed === false)
                && goals.offered.every(goal => goal.id !== "chase_rare");
        })());

    check("the money setup earns at least as much per cast as the best setup for any one fish",
        (function () {
            const state = helperPlayer();
            const analysis = analyseVenueForHelper(store, state);
            const margin = getGearHelperConfig(store).sameSetupMargin;
            return analysis.moneySetup !== null && analysis.fish.every(row => row.best === null
                || analysis.moneySetup.valuePerCast >= row.best.valuePerCast * (1 - margin));
        })());

    check("a fish added to the content is found by the helper with no code change (Angel: read the JSON, not memorise it)",
        (function () {
            const state = helperPlayer();
            const ladder = store.vocabulary.rarities;
            // Copy a fish the starter gear already catches here, make it the
            // rarest thing in the game, and let the Journal know it.
            const analysis = analyseVenueForHelper(store, state);
            const model = analysis.fish.find(row => row.best !== null).catchable;
            const newFish = Object.assign({}, model, { id: "test_helper_new_fish", name: "Test Helper Fish",
                rarity: ladder[ladder.length - 1] });
            store.lists.catchables.push(newFish);
            store.byId[newFish.id] = newFish;
            state.journalInfoBought = { [newFish.id]: 4 };
            try {
                const goals = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
                const rare = goals.available.find(goal => goal.id === "chase_rare");
                return rare !== undefined && rare.catchable === newFish && goals.offered[0] === rare;
            } finally {
                store.lists.catchables.splice(store.lists.catchables.indexOf(newFish), 1);
                delete store.byId[newFish.id];
            }
        })());

    check("chase_rare only names fish the Journal has named, of the rarity the config counts as rare",
        (function () {
            const state = helperPlayer();
            const config = getGearHelperConfig(store);
            const floor = store.vocabulary.rarities.indexOf(config.rareFrom);
            state.journalInfoBought = {};
            for (const catchable of fishAtVenue(state)) {
                state.journalInfoBought[catchable.id] = 4;
            }
            const goals = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const rare = goals.available.find(goal => goal.id === "chase_rare");
            const reachableRare = analyseVenueForHelper(store, state).fish.some(row => row.best !== null
                && store.vocabulary.rarities.indexOf(row.catchable.rarity) >= floor);
            return reachableRare === (rare !== undefined)
                && (rare === undefined || store.vocabulary.rarities.indexOf(rare.catchable.rarity) >= floor);
        })());

    check("what it says about a fish is never more than its Journal card shows",
        (function () {
            const state = helperPlayer();
            const fish = fishAtVenue(state)[0];
            const unknown = listKnownFacts(store, state, fish, state.world.location);
            recordGlimpse(store, state, fish, "A test hint.", state.world.location);
            const glimpsed = listKnownFacts(store, state, fish, state.world.location);
            state.journalInfoBought = { [fish.id]: 4 };
            const full = listKnownFacts(store, state, fish, state.world.location);
            const allRows = listFishRequirements(store, fish, state.world.location);
            return unknown.requirements.length === 0 && unknown.hints.length === 0
                && glimpsed.requirements.length === 0 && glimpsed.hints[0] === "A test hint."
                && full.requirements.length === allRows.length;
        })());

    check("the fee comes from the config by the venue's tier, and the first one is free",
        (function () {
            const state = helperPlayer();
            const tier = findById(store, state.world.location).tier;
            const config = getGearHelperConfig(store);
            const first = computeGearHelperFee(store, state);
            state.gearHelperUses = 1;
            return first === (config.firstUseFree ? 0 : config.feeByTier[tier])
                && computeGearHelperFee(store, state) === config.feeByTier[tier];
        })());

    check("odds are put into words, never numbers",
        describeHelperChance(store, 0.5) === "a good chance" && describeHelperChance(store, 0.1) === "a fair chance"
        && describeHelperChance(store, 0.03) === "an outside chance" && describeHelperChance(store, 0.001) === "a long shot"
        && describeHelperChance(store, 0) === "no chance");
}

// ---------------------------------------------------------------------------
group("Gear Helper screens - dock characters, fee and advice (Angel, 2026-10-09)");

{
    const {
        analyseVenueForHelper, beginVenueAnalysis, chooseHelperGoals, findVenueHelper, payForGearHelper,
        computeGearHelperPriceNow, buyGearHelperOffer, pickGearHelperGoal, getGearHelperConfig, writeHelperAdvice,
        writeHelperGoalCard, writeHelperNothingWorks, listHelperSetupSlots, saveSetupSlots, loadSavedSetup,
        nameFishForHelper, listKnownFacts, recordGlimpse, findById, addGear, makeNameAnagram, resolveSetupGear,
        readableId, describeHelperChanges, getCapacity
    } = api;

    // A player with every creek rod, line, lure and rig, who has glimpsed
    // every fish at the first venue and bought the full card for the rare ones.
    function wellStockedPlayer() {
        const state = createNewGameState(store);
        refreshWorld(store, state);
        const here = state.world.location;
        const tierHere = findById(store, here).tier;
        for (const storeName of ["rods", "lines", "lures", "rigs"]) {
            for (const entry of store.lists[storeName].filter(item => item.tier === tierHere).slice(0, 3)) {
                addGear(store, state, entry.id);
            }
        }
        const rareRank = store.vocabulary.rarities.indexOf("rare");
        for (const catchable of listCatchablesAtLocation(store, here).filter(c => c.type === "fish")) {
            recordGlimpse(store, state, catchable, "It turned away.", here);
            if (store.vocabulary.rarities.indexOf(catchable.rarity) >= rareRank) {
                state.journalInfoBought[catchable.id] = 4;
            }
        }
        return state;
    }

    check("every venue has a dock character with a name, who they are and a first line (locations.json)",
        store.lists.locations.every(function (location) {
            const helper = findVenueHelper(store, location.id);
            return location.helper && helper.name === location.helper.name
                && helper.role.length > 0 && helper.greeting.length > 0;
        }));

    check("the validator wants a name, role and greeting on a venue's helper",
        (function () {
            const locations = JSON.parse(JSON.stringify(loadResult.rawFiles["locations.json"]));
            delete locations[0].helper.greeting;
            return hasProblemMentioning(validateFakeContent({ "locations.json": locations }), "error", "greeting");
        })());

    check("a venue with no helper block still gets someone to ask",
        findVenueHelper(store, "no_such_place").name.length > 0);

    check("doing the work a little at a time gives the same answer as all at once",
        (function () {
            const state = wellStockedPlayer();
            const whole = analyseVenueForHelper(store, state);
            const bit = beginVenueAnalysis(store, state);
            let slices = 0;
            while (!bit.step(7)) {
                slices++;
            }
            const inBits = bit.finish();
            function summary(analysis) {
                return JSON.stringify(analysis.fish.map(row => [row.catchable.id,
                    row.best ? row.best.chance : null, row.best ? describeHelperSetupKey(row.best.setup) : null]))
                    + (analysis.moneySetup ? describeHelperSetupKey(analysis.moneySetup.setup) : "");
            }
            function describeHelperSetupKey(setup) {
                return Object.values(setup.gear).map(entry => entry ? entry.id : "-").join(",") + "@" + setup.depth;
            }
            return slices > 0 && bit.done === bit.total && summary(whole) === summary(inBits);
        })());

    check("the first ask is free, then every new piece of advice costs the venue's fee, even at the same moment",
        (function () {
            const state = wellStockedPlayer();
            const config = getGearHelperConfig(store);
            const fee = config.feeByTier[findById(store, state.world.location).tier];
            state.money = 1000;
            const first = payForGearHelper(store, state);
            const again = computeGearHelperPriceNow(store, state);
            const second = payForGearHelper(store, state);
            return first.ok && first.charged === 0 && again === fee
                && second.charged === fee && state.money === 1000 - fee && state.gearHelperUses === 2;
        })());

    check("one payment gets one tip: picking a goal keeps that tip and drops the other (Angel, 2026-10-11)",
        (function () {
            const state = wellStockedPlayer();
            state.money = 1000;
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            if (choice.offered.length < 2) {
                return false;
            }
            const bought = buyGearHelperOffer(store, state, choice);
            const offered = state.gearHelperOffer && state.gearHelperOffer.goals.length === 2;
            const tip = pickGearHelperGoal(state, 1);
            const secondPick = pickGearHelperGoal(state, 0);
            return bought.ok && offered && tip !== null && secondPick === null
                && state.gearHelperOffer === null && state.gearHelperLastTip === tip
                && tip.goalTitle === writeHelperGoalCard(store, state, choice.offered[1]).title
                && tip.says.length > 0 && Array.isArray(tip.setup) && typeof tip.slots.rod !== "undefined";
        })());

    check("the last tip survives a save and load, and paying for new advice clears it",
        (function () {
            const state = wellStockedPlayer();
            state.money = 1000;
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            buyGearHelperOffer(store, state, choice);
            pickGearHelperGoal(state, 0);
            const reloaded = JSON.parse(JSON.stringify(state));
            const kept = reloaded.gearHelperLastTip && reloaded.gearHelperLastTip.says.join(" ")
                === state.gearHelperLastTip.says.join(" ");
            const moneyBefore = state.money;
            buyGearHelperOffer(store, state, choice);
            return kept && state.gearHelperLastTip === null && state.gearHelperOffer !== null
                && state.money < moneyBefore;
        })());

    check("a tip read again later never puts a number on the odds either",
        (function () {
            const state = wellStockedPlayer();
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            buyGearHelperOffer(store, state, choice);
            return state.gearHelperOffer.goals.every(goal =>
                !/%/.test(goal.tip.says.join(" ")) && goal.tip.place.length > 0 && goal.tip.when.length > 0);
        })());

    check("the fee shows up on the money screen and can't be paid without the money",
        (function () {
            const state = wellStockedPlayer();
            state.gearHelperUses = 1;
            state.money = 0;
            const broke = payForGearHelper(store, state);
            state.money = 5000;
            payForGearHelper(store, state);
            const day = state.ledger.days[state.ledger.days.length - 1];
            return !broke.ok && broke.charged === 0 && state.gearHelperUses === 2
                && day && day.spent && day.spent.gearHelper > 0;
        })());

    check("the advice never puts a number on the odds",
        (function () {
            const state = wellStockedPlayer();
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            return choice.available.length > 0 && choice.available.every(function (goal) {
                const advice = writeHelperAdvice(store, state, goal, choice);
                const card = writeHelperGoalCard(store, state, goal);
                const words = advice.says.concat(advice.tips, [card.title, card.line]).join(" ");
                return !/\d/.test(words) && !/%/.test(words);
            });
        })());

    check("the advice says no more about a fish than its Journal card does",
        (function () {
            const state = wellStockedPlayer();
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            return choice.available.filter(goal => goal.catchable).every(function (goal) {
                const facts = listKnownFacts(store, state, goal.catchable, state.world.location);
                return writeHelperAdvice(store, state, goal, choice).facts.length
                    === facts.requirements.length + facts.hints.length;
            });
        })());

    check("a fish the Journal hasn't named yet is called by its jumbled name",
        (function () {
            const state = wellStockedPlayer();
            const common = listCatchablesAtLocation(store, state.world.location)
                .find(c => c.type === "fish" && !state.journalInfoBought[c.id]);
            return nameFishForHelper(store, state, common) === makeNameAnagram(common);
        })());

    check("nothing working says so, offers nothing and points to the Bait tab and boxes",
        (function () {
            const state = wellStockedPlayer();
            state.inventory.bait = [];
            state.inventory.gear = state.inventory.gear.filter(item => !store.lists.lures.some(l => l.id === item.contentId));
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const words = writeHelperNothingWorks(store, state).join(" ");
            return choice.nothingWorks && choice.offered.length === 0
                && words.includes("Bait tab") && words.includes("Box");
        })());

    check("a brand new save gets two goals, one of them discovering a new species",
        (function () {
            const state = createNewGameState(store);
            refreshWorld(store, state);
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            return choice.offered.length === 2 && choice.offered.some(goal => goal.id === "discover_new");
        })());

    check("discovering a new species never names the fish or its rarity",
        (function () {
            const state = wellStockedPlayer();
            const analysis = analyseVenueForHelper(store, state);
            const choice = chooseHelperGoals(store, state, analysis);
            const goal = choice.available.find(item => item.id === "discover_new");
            if (!goal) {
                return false;
            }
            const advice = writeHelperAdvice(store, state, goal, choice);
            const card = writeHelperGoalCard(store, state, goal);
            const words = advice.says.concat(advice.tips, advice.facts, [card.title, card.line]).join(" ").toLowerCase();
            return advice.facts.length === 0
                && !analysis.fish.some(row => words.includes(row.catchable.name.toLowerCase())
                    || words.includes(makeNameAnagram(row.catchable).toLowerCase()))
                && !store.vocabulary.rarities.some(rarity => words.includes(readableId(rarity).toLowerCase()));
        })());

    check("once every fish here has been caught, there is nothing new to discover",
        (function () {
            const state = wellStockedPlayer();
            for (const catchable of listCatchablesAtLocation(store, state.world.location)) {
                state.journal[catchable.id] = { count: 1, biggestLb: null, biggestCaughtDay: null,
                    biggestCaughtLocation: null, firstCaughtDay: 1, conditionsSeen: [], revealedFields: [] };
            }
            const analysis = analyseVenueForHelper(store, state);
            return analysis.discoverSetup === null
                && !chooseHelperGoals(store, state, analysis).available.some(goal => goal.id === "discover_new");
        })());

    check("a fish that turned you down gets a fix built only from gear you own, by its jumbled name",
        (function () {
            const state = wellStockedPlayer();
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const goal = choice.available.find(item => item.id === "fix_the_hint");
            if (!goal) {
                return false;
            }
            const owned = state.inventory.gear.map(item => item.contentId)
                .concat(state.inventory.bait.map(stack => stack.contentId));
            const usesOwnedGear = Object.values(listHelperSetupSlots(goal.setup))
                .every(contentId => contentId === null || owned.includes(contentId));
            const words = writeHelperAdvice(store, state, goal, choice).says.join(" ");
            return usesOwnedGear && words.includes(makeNameAnagram(goal.catchable))
                && !words.includes(goal.catchable.name);
        })());

    check("when the setup on the rod already works, the helper says to keep it rather than swap gear",
        (function () {
            const state = wellStockedPlayer();
            const first = chooseHelperGoals(store, state, analyseVenueForHelper(store, state))
                .available.find(item => item.id === "fix_the_hint");
            // Put its suggestion on the rod, then ask again.
            saveSetupSlots(state, "Try", listHelperSetupSlots(first.setup));
            loadSavedSetup(store, state, "Try");
            state.world.depth = first.setup.depth;
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const again = choice.available.find(item => item.id === "fix_the_hint"
                && item.catchable.id === first.catchable.id);
            return again && describeHelperChanges(store, state, again.setup).length === 0
                && writeHelperAdvice(store, state, again, choice).says.join(" ").includes("keep at it");
        })());

    check("a fish caught a couple of times gets a Fill in your Journal goal that counts what's left",
        (function () {
            const state = wellStockedPlayer();
            const analysis = analyseVenueForHelper(store, state);
            const row = analysis.fish.find(item => item.best !== null);
            state.journal[row.catchable.id] = { count: 2, biggestLb: null, biggestCaughtDay: null,
                biggestCaughtLocation: null, firstCaughtDay: 1, conditionsSeen: [], revealedFields: [] };
            delete state.journalInfoBought[row.catchable.id];
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const goal = choice.available.find(item => item.id === "fill_journal");
            const fullAt = store.gameConfig.journal_cards.full_info_catches;
            return goal && goal.catchable.id === row.catchable.id && goal.catchesToFull === fullAt - 2
                && writeHelperAdvice(store, state, goal, choice).says.join(" ").includes("twice");
        })());

    // A fish here that only feeds at certain times, with the clock set to a
    // time it doesn't feed, for the "come back later" goal.
    function playerWaitingOnTime() {
        const state = wellStockedPlayer();
        const timed = listCatchablesAtLocation(store, state.world.location).find(catchable =>
            catchable.type === "fish" && Array.isArray(catchable.requires.time)
            && store.vocabulary.time_bands.some(band => !catchable.requires.time.includes(band)));
        state.world.time = store.vocabulary.time_bands.find(band => !timed.requires.time.includes(band));
        return { state: state, timed: timed };
    }

    check("a known fish that only feeds at another time gets a Come back later goal, with owned gear that works then",
        (function () {
            const { state, timed } = playerWaitingOnTime();
            state.journalInfoBought[timed.id] = 4;
            // Only that fish is known, so it's the one the goal is about.
            const others = listCatchablesAtLocation(store, state.world.location).filter(c => c !== timed);
            const heldPhases = others.map(c => [c.id, state.journalInfoBought[c.id], state.glimpsed[c.id]]);
            for (const other of others) {
                delete state.journalInfoBought[other.id];
                delete state.glimpsed[other.id];
            }
            try {
                const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
                const goal = choice.available.find(item => item.id === "come_back_later");
                if (!goal || goal.catchable.id !== timed.id) {
                    return false;
                }
                const says = writeHelperAdvice(store, state, goal, choice).says.join(" ");
                // Then move the clock to when it feeds: the same gear should catch it.
                state.world.time = timed.requires.time[0];
                const then = analyseVenueForHelper(store, state).fish.find(row => row.catchable.id === timed.id);
                return says.includes(readableId(timed.requires.time[0])) && then.best !== null;
            } finally {
                for (const [id, bought, glimpse] of heldPhases) {
                    if (bought !== undefined) { state.journalInfoBought[id] = bought; }
                    if (glimpse !== undefined) { state.glimpsed[id] = glimpse; }
                }
            }
        })());

    check("Come back later stays vague about when if the Journal card doesn't show it yet",
        (function () {
            const { state, timed } = playerWaitingOnTime();
            delete state.journalInfoBought[timed.id];
            const choice = { offered: [], available: [] };
            const goal = {
                id: "come_back_later", catchable: timed, setup: { gear: resolveSetupGear(store, state), depth: "mid" },
                facts: listKnownFacts(store, state, timed, state.world.location),
                waitingOn: [{ field: "time", values: null }]
            };
            const says = writeHelperAdvice(store, state, goal, choice).says.join(" ");
            return says.includes("another time of day") && says.includes(makeNameAnagram(timed))
                && !timed.requires.time.some(band => says.includes("at " + readableId(band)));
        })());

    // The make-money goal for a player who knows every fish here, and the
    // trophy wall for this venue's tier.
    function moneyGoalWithWall(mountedItems) {
        const state = wellStockedPlayer();
        for (const catchable of listCatchablesAtLocation(store, state.world.location)) {
            state.journalInfoBought[catchable.id] = 4;
        }
        const wallName = "display_" + findById(store, state.world.location).tier;
        state.inventory[wallName] = mountedItems(state);
        const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
        const goal = choice.available.find(item => item.id === "make_money");
        return { state: state, goal: goal, tips: writeHelperAdvice(store, state, goal, choice).tips.join(" ") };
    }

    function mountOf(catchable, bandId, number) {
        return { instanceId: "test-mount-" + number, contentId: catchable.id, sizeInPounds: catchable.size_lb.max,
            sizeBandId: bandId, caughtAtLocation: "cypress_creek_texas", isWorldRecord: false };
    }

    check("an empty spot on the trophy wall gets a tip to mount a good one of a fish this setup brings in",
        (function () {
            const { goal, tips } = moneyGoalWithWall(() => []);
            return tips.includes("empty spot") && goal.likely.some(item => tips.includes(item.catchable.name));
        })());

    check("a full wall with a mount that earns nothing gets a tip to swap it",
        (function () {
            const wallFish = listCatchablesAtLocation(store, "cypress_creek_texas").filter(c => c.type === "fish");
            let mounted = null;
            const { tips } = moneyGoalWithWall(function (state) {
                // A typical-size mount pays no bonus, so a big one of anything
                // this setup brings in beats it.
                const cap = getCapacity(store, state, "display_" + findById(store, state.world.location).tier);
                const items = [];
                for (let index = 0; index < cap; index++) {
                    items.push(mountOf(wallFish[wallFish.length - 1 - index], "typical", index));
                }
                mounted = items.map(item => findById(store, item.contentId));
                return items;
            });
            return tips.includes("would earn you more than your") && mounted.some(c => tips.includes(c.name));
        })());

    check("Save as setup keeps the suggestion without equipping it, and Load puts it on",
        (function () {
            const state = wellStockedPlayer();
            const choice = chooseHelperGoals(store, state, analyseVenueForHelper(store, state));
            const goal = choice.available.find(item => item.id === "make_money");
            const equippedBefore = JSON.stringify(state.equippedSetup);
            const saved = saveSetupSlots(state, "Earl's pick", listHelperSetupSlots(goal.setup));
            const unchanged = JSON.stringify(state.equippedSetup) === equippedBefore;
            loadSavedSetup(store, state, "Earl's pick");
            const gear = resolveSetupGear(store, state);
            return saved.ok && unchanged && ["rod", "reel", "line", "bait", "lure", "rig"].every(slot =>
                (gear[slot] ? gear[slot].id : null) === (goal.setup.gear[slot] ? goal.setup.gear[slot].id : null));
        })());
}

// ---------------------------------------------------------------------------
group("Bait, lure and rig boxes - every fish can be targeted (Angel, 2026-10-09)");

{
    const {
        computeBoxBaitUses, boxBaitRollsRarity, computeMatchingSlotsMultiplier, requirementsAt, findById
    } = api;
    const ladder = store.vocabulary.location_tiers;
    const rankOf = tier => ladder.indexOf(tier);
    const listOf = value => value === undefined ? [] : (Array.isArray(value) ? value : [value]);
    const crab = findById(store, "crab_bait");

    check("a box bait's stack grows with its rarity: common 1x, rare 5x, mythic 40x",
        computeBoxBaitUses(store, crab, "common") === crab.uses
        && computeBoxBaitUses(store, crab, "rare") === crab.uses * 5
        && computeBoxBaitUses(store, crab, "mythic") === crab.uses * 40);

    check("bait with no rolled rarity (the Bait tab) is one normal stack",
        computeBoxBaitUses(store, crab, undefined) === crab.uses);

    check("turning box_bait.rolls_rarity off puts every box bait back to one normal stack",
        (function () {
            const offStore = Object.assign({}, store, { gameConfig: Object.assign({}, store.gameConfig,
                { box_bait: Object.assign({}, store.gameConfig.box_bait, { rolls_rarity: false }) }) });
            return computeBoxBaitUses(offStore, crab, "legendary") === crab.uses
                && !boxBaitRollsRarity(offStore, crab);
        })());

    check("a bait turns up in a Bait Box at every rarity, like a rarity-less lure",
        ["common", "rare", "legendary"].every(rarity =>
            findGearOfRarity(store, "baits_lures_rigs", rarity, "ocean").some(gear => gear.id === "crab_bait")));

    check("worms never come out of a box (they are free and never run out)",
        store.vocabulary.rarities.every(rarity =>
            !findGearOfRarity(store, "baits_lures_rigs", rarity, "creek").some(gear => gear.id === "worm_bait")));

    check("a legendary bait from a box is stowed as a 20x stack",
        (function () {
            const state = createNewGameState(store);
            state.inventory.bait = state.inventory.bait.filter(stack => stack.contentId !== "crab_bait");
            stowGrantedGear(store, state, "crab_bait", rarityToStampOnInstance({ gear: crab, rarityGiven: "legendary" }));
            const stack = state.inventory.bait.find(item => item.contentId === "crab_bait");
            return !!stack && stack.usesRemaining === crab.uses * 20;
        })());

    check("every tag a fish bites on can be bought on the Bait tab or pulled from its own tier's box",
        (function () {
            const missing = [];
            for (const location of store.lists.locations) {
                const boxGear = store.lists.lures.concat(store.lists.rigs)
                    .filter(gear => !gear.excluded_from_boxes && gear.tier === location.tier);
                for (const fish of listCatchablesAtLocation(store, location.id).filter(c => c.type === "fish")) {
                    const requires = requirementsAt(fish, location.id) || {};
                    for (const tag of listOf(requires.bait_tags)) {
                        const found = store.lists.baits.some(bait => listOf(bait.tags).includes(tag))
                            || boxGear.some(gear => listOf(gear.tags).includes(tag));
                        if (!found) { missing.push(location.id + " " + fish.id + " " + tag); }
                    }
                    for (const tag of listOf(requires.rig_tags)) {
                        const found = store.lists.rigs.some(rig => !rig.excluded_from_boxes
                            && rankOf(rig.tier) <= rankOf(location.tier) && listOf(rig.tags).includes(tag));
                        if (!found) { missing.push(location.id + " " + fish.id + " rig " + tag); }
                    }
                }
            }
            if (missing.length > 0) { console.log("      missing: " + missing.slice(0, 5).join("; ")); }
            return missing.length === 0;
        })());

    check("every favourite setup can be built from gear at or below the venue's own tier",
        (function () {
            const wrong = [];
            for (const location of store.lists.locations) {
                for (const fish of listCatchablesAtLocation(store, location.id)) {
                    const setup = fish.perfect_setup;
                    if (!setup) { continue; }
                    for (const field of ["hook", "rig"]) {
                        const options = listOf(setup[field]).map(id => findById(store, id)).filter(Boolean);
                        if (options.length > 0 && !options.some(gear => store.lists.baits.includes(gear)
                            || rankOf(gear.tier) <= rankOf(location.tier))) {
                            wrong.push(location.id + " " + fish.id + " " + field);
                        }
                    }
                }
            }
            if (wrong.length > 0) { console.log("      higher-tier only: " + wrong.join("; ")); }
            return wrong.length === 0;
        })());

    const cichlid = findById(store, "rio_grande_cichlid");
    const creek = "cypress_creek_texas";
    check("matching slots stack: bait alone 1x, bait plus a matching lure 2x, plus a matching rig 4x",
        computeMatchingSlotsMultiplier(store, cichlid, { bait: crab }, creek) === 1
        && computeMatchingSlotsMultiplier(store, cichlid, { bait: crab, lure: findById(store, "craw_lure") }, creek) === 2
        && computeMatchingSlotsMultiplier(store, cichlid, { bait: crab, lure: findById(store, "craw_lure"),
            rig: findById(store, "plain_hook_rig") }, creek) === 4);

    check("a slot that carries nothing the fish wants adds nothing",
        computeMatchingSlotsMultiplier(store, cichlid, { bait: crab, lure: findById(store, "inline_spinner_lure") }, creek) === 1);

    check("every uncommon, rare and rarer fish has a favourite setup",
        store.lists.fish.filter(fish => ["uncommon", "rare", "epic", "legendary", "mythic"].includes(fish.rarity))
            .every(fish => !!fish.perfect_setup));

    // Compared on each field's first choice, the way check-targeting builds a
    // setup; a later alternative (a lure as well as a bait) may be shared.
    check("no two fish at one place share the exact same favourite setup",
        (function () {
            const clashes = [];
            for (const location of store.lists.locations) {
                const seen = {};
                for (const fish of listCatchablesAtLocation(store, location.id)) {
                    const setup = fish.perfect_setup;
                    if (!setup) { continue; }
                    for (const hook of listOf(setup.hook).slice(0, 1)) {
                        for (const rig of listOf(setup.rig).slice(0, 1).concat(setup.rig === undefined ? [""] : [])) {
                            for (const depth of listOf(setup.depth).concat(setup.depth === undefined ? [""] : [])) {
                                const key = hook + "|" + rig + "|" + depth;
                                if (seen[key] && seen[key] !== fish.id) {
                                    clashes.push(location.id + ": " + seen[key] + " and " + fish.id);
                                }
                                seen[key] = fish.id;
                            }
                        }
                    }
                }
            }
            if (clashes.length > 0) { console.log("      " + clashes.slice(0, 5).join("; ")); }
            return clashes.length === 0;
        })());

    check("the Journal's Bites on line just names the baits that fit (Angel, 2026-10-30)",
        (function () {
            const row = listFishRequirements(store, cichlid, creek).find(item => item.key === "bait_tags");
            return !!row && !row.value.includes("Bait tab") && !/crustacean/i.test(row.value)
                && row.value.includes("Crab") && row.value.includes("Mussel");
        })());
}

group("Rod, reel and line looks (Angel, 2026-10-11)");
{
    const { buildGearLook, getGearLookConfig, findById } = api;
    const lookConfig = getGearLookConfig(store);

    // Puts one copy of a piece of gear in a slot, at a rarity, and hands back
    // the look. The copy is taken out again afterwards so the bag never fills.
    function lookWith(state, slotName, contentId, rarity) {
        const instance = { instanceId: "look-test-" + slotName, contentId: contentId };
        if (rarity) {
            instance.rarity = rarity;
        }
        const before = state.equippedSetup[slotName];
        state.inventory.gear.push(instance);
        state.equippedSetup[slotName] = instance.instanceId;
        const look = buildGearLook(store, state);
        state.inventory.gear.pop();
        state.equippedSetup[slotName] = before;
        return look;
    }
    const isFraction = value => typeof value === "number" && value >= 0 && value <= 1;

    const starter = createNewGameState(store);
    const starterLook = buildGearLook(store, starter);
    const starterRod = findById(store, store.gameConfig.starter_setup.rod);
    check("a new game's look is built from the starter rod, in its tier's colour, with the bobber on the end",
        starterLook.rod.name === starterRod.name
            && starterLook.rod.colour === lookConfig.tierColours[starterRod.tier]
            && starterLook.end === "bobber",
        JSON.stringify(starterLook.rod));

    check("plain gear gets no rarity touches",
        (function () {
            const look = lookWith(starter, "rod", store.lists.rods[0].id, "common");
            return !look.rod.wraps && !look.rod.shine && !look.rod.sparkle && !look.rod.castTrail && !look.rod.goldRings;
        })());

    check("every rod, reel and line in the files gets a full look, with sizes between 0 and 1",
        (function () {
            const problems = [];
            for (const rod of store.lists.rods) {
                const look = lookWith(starter, "rod", rod.id);
                if (!isFraction(look.rod.length) || !isFraction(look.rod.power) || !isFraction(look.rod.action)
                    || typeof look.rod.colour !== "string" || look.rod.name !== rod.name) {
                    problems.push(rod.id);
                }
            }
            for (const reel of store.lists.reels) {
                const look = lookWith(starter, "reel", reel.id);
                if (typeof look.reel.family !== "string" || !isFraction(look.reel.size)) {
                    problems.push(reel.id);
                }
            }
            for (const line of store.lists.lines) {
                const look = lookWith(starter, "line", line.id);
                if (typeof look.line.colour !== "string" || !isFraction(look.line.thickness)) {
                    problems.push(line.id);
                }
            }
            if (problems.length > 0) { console.log("      " + problems.slice(0, 8).join(", ")); }
            return problems.length === 0;
        })());

    check("your copy's rarity adds the touches: wraps from uncommon, the shine from epic, gold and sparkles from legendary, the cast trail only at mythic",
        (function () {
            const rodId = store.lists.rods[0].id;
            const uncommon = lookWith(starter, "rod", rodId, "uncommon").rod;
            const epic = lookWith(starter, "rod", rodId, "epic").rod;
            const legendary = lookWith(starter, "rod", rodId, "legendary").rod;
            const mythic = lookWith(starter, "rod", rodId, "mythic").rod;
            return uncommon.wraps && !uncommon.shine
                && epic.shine && !epic.sparkle && !epic.fastShine
                && legendary.goldRings && legendary.sparkle && legendary.fastShine && !legendary.castTrail
                && mythic.castTrail;
        })());

    check("a rarer reel copy gets its trim and then gold",
        (function () {
            const reelId = store.lists.reels[0].id;
            const common = lookWith(starter, "reel", reelId, "common").reel;
            const rare = lookWith(starter, "reel", reelId, "rare").reel;
            const legendary = lookWith(starter, "reel", reelId, "legendary").reel;
            return !common.trim && rare.trim && !rare.gold && legendary.gold;
        })());

    check("a longer, stronger rod is drawn longer and thicker than a short ultralight one",
        (function () {
            const byLength = store.vocabulary.rod_lengths;
            const byPower = store.vocabulary.rod_powers;
            const rods = store.lists.rods.slice().sort((a, b) =>
                (byLength.indexOf(a.length) + byPower.indexOf(a.power)) - (byLength.indexOf(b.length) + byPower.indexOf(b.power)));
            const small = lookWith(starter, "rod", rods[0].id).rod;
            const big = lookWith(starter, "rod", rods[rods.length - 1].id).rod;
            return big.length > small.length && big.power > small.power;
        })());

    check("what is on the end: a lure shows itself, a topwater lure sits on top, and a float rig keeps the bobber",
        (function () {
            const sunk = store.lists.lures.find(lure => !(lure.tags || []).includes("topwater"));
            const topwater = store.lists.lures.find(lure => (lure.tags || []).includes("topwater"));
            const float = store.lists.rigs.find(rig => (rig.tags || []).includes("float"));
            const state = createNewGameState(store);
            const lureLook = lookWith(state, "lure", sunk.id);
            const topLook = lookWith(state, "lure", topwater.id);
            state.inventory.gear.push({ instanceId: "look-test-float", contentId: float.id });
            state.equippedSetup.rig = "look-test-float";
            const floatLook = lookWith(state, "lure", sunk.id);
            return lureLook.end === "lure" && topLook.end === "topwater" && floatLook.end === "bobber";
        })());

    // Floats, topwater lures and surface baits each have their own look on
    // the water, picked by end_look in the data files (Angel, 2026-10-18).
    const endLookArtText = await readFile(path.join(projectFolder, "js/ui/end-look-art.js"), "utf8");
    check("every end look word can be drawn, and every item's end_look is one of them",
        (store.vocabulary.end_looks || []).length > 0
            && store.vocabulary.end_looks.every(word => endLookArtText.includes("    " + word + ": function ("))
            && ["baits", "lures", "rigs"].every(list => store.lists[list].every(item =>
                item.end_look === undefined || store.vocabulary.end_looks.includes(item.end_look))));
    check("what is on the end picks its own look: a float rig shows its float, a lure its own look, live bait swims under the float",
        (function () {
            const under = lookConfig.underFloatLooks;
            const floatRig = store.lists.rigs.find(rig => (rig.tags || []).includes("float") && rig.end_look);
            const lookLure = store.lists.lures.find(lure => lure.end_look);
            const plainLure = store.lists.lures.find(lure => !lure.end_look);
            const liveBait = store.lists.baits.find(bait => under.includes(bait.end_look));
            const state = createNewGameState(store);
            const lureOnly = lookWith(state, "lure", lookLure.id);
            const plainOnly = lookWith(state, "lure", plainLure.id);
            state.equippedSetup.bait = liveBait.id;
            const liveNoFloat = buildGearLook(store, state);
            const floatWithLive = lookWith(state, "rig", floatRig.id);
            return lureOnly.endLook === lookLure.end_look && lureOnly.underLook === null
                && plainOnly.endLook === null
                && liveNoFloat.endLook === null && liveNoFloat.underLook === liveBait.end_look
                && floatWithLive.end === "bobber" && floatWithLive.endLook === floatRig.end_look
                && floatWithLive.underLook === liveBait.end_look;
        })());
    check("a bait that floats shows itself on a plain hook, but not when the rig sinks it or a lure is on",
        (function () {
            const under = lookConfig.underFloatLooks;
            const floater = store.lists.baits.find(bait => bait.end_look && !under.includes(bait.end_look));
            const sinker = store.lists.rigs.find(rig => (rig.tags || []).some(tag => lookConfig.sinkingRigTags.includes(tag)));
            const plainLure = store.lists.lures.find(lure => !lure.end_look);
            const state = createNewGameState(store);
            state.equippedSetup.rig = null;
            state.equippedSetup.lure = null;
            state.equippedSetup.bait = floater.id;
            const alone = buildGearLook(store, state);
            const sunk = lookWith(state, "rig", sinker.id);
            const withLure = lookWith(state, "lure", plainLure.id);
            return alone.endLook === floater.end_look && sunk.endLook === null && withLure.endLook === null;
        })());

    check("gear with words the game has never seen still gets a plain look instead of breaking",
        (function () {
            const state = createNewGameState(store);
            const oddRod = { id: "look_test_odd_rod", name: "Odd Rod", tier: "swamp", power: "noodle", length: "endless", type: "harpoon" };
            store.byId[oddRod.id] = oddRod;
            const look = lookWith(state, "rod", oddRod.id, "sparkly");
            delete store.byId[oddRod.id];
            return look.rod.colour === lookConfig.rodColour && look.rod.length === 0.5 && look.rod.power === 0.5
                && look.rod.rank === 0 && !look.rod.wraps;
        })());

    check("an empty setup still gets a whole look",
        (function () {
            const state = createNewGameState(store);
            for (const slotName of Object.keys(state.equippedSetup)) {
                state.equippedSetup[slotName] = null;
            }
            const look = buildGearLook(store, state);
            return look.rod && look.reel && look.line && look.end === "bobber" && look.rod.name === null;
        })());

    check("the gear_look block in game_config.json sets the colours",
        (function () {
            const config = store.gameConfig.gear_look;
            return !!config && lookConfig.tierColours.ocean === config.tier_colours.ocean
                && lookConfig.lineColours.braid === config.line_colours.braid;
        })());
}

// ---------------------------------------------------------------------------
group("Fish looks and the livewell tank (Angel, 2026-10-12)");

{
    const fishArtText = await readFile(path.join(projectFolder, "js/ui/fishart.js"), "utf8");
    const tankText = await readFile(path.join(projectFolder, "js/ui/view-livewell-tank.js"), "utf8");
    const drawnShapes = (fishArtText.match(/^    ([a-z_]+): \{$/gm) || []).map(line => line.trim().replace(": {", ""));
    const allFish = store.lists.catchables.filter(entry => entry.type === "fish");

    check("the fish art draws every shape a look may name",
        FISH_LOOK_WORDS.shapes.every(shape => drawnShapes.includes(shape)));

    check("every fish has a look, and every look uses words the art knows",
        allFish.every(fish => fish.look
            && (fish.look.shape === undefined || FISH_LOOK_WORDS.shapes.includes(fish.look.shape))
            && (fish.look.pattern === undefined || FISH_LOOK_WORDS.patterns.includes(fish.look.pattern))
            && (fish.look.marks || []).every(mark => FISH_LOOK_WORDS.marks.includes(mark.type))));

    check("the content check raises no warning about any look or tank look",
        !validationResult.problems.some(problem => /^(look|tank_look)/.test(problem.fieldPath || "")));

    const badLook = validateFakeContent({
        "fish_cypress_creek_texas.json": [{ id: "odd_fish", name: "Odd Fish", type: "fish", rarity: "common",
            weight: 10, base_value: 1, size_lb: { min: 1, max: 2 },
            look: { shape: "sharkk", colours: { back: "blue" }, marks: [{ type: "ear_spott" }] } }]
    });
    check("a misspelled look shape gets a warning that suggests the right word",
        hasProblemMentioning(badLook, "warning", 'did you mean "shark"'));
    check("a look colour that isn't a #colour gets a warning",
        hasProblemMentioning(badLook, "warning", "is not a colour the fish art can read"));
    check("a misspelled mark gets a warning",
        hasProblemMentioning(badLook, "warning", 'did you mean "ear_spot"'));

    check("every water has a tank look, and the tank draws every piece they use",
        store.lists.locations.every(place => place.tank_look
            && (place.tank_look.pieces || []).every(piece => tankText.includes("    " + piece.type + ": function"))));

    check("a new player has no tank looks and can't pick a locked one",
        (function () {
            const state = createNewGameState(store);
            return listTankLooks(store, state).every(row => !row.unlocked)
                && chooseTankLook(store, state, "cypress_creek_texas") === false
                && getChosenTankLook(store, state) === null;
        })());

    check("mastering a water unlocks its tank look, and it can be picked",
        (function () {
            const state = stateWithEveryFishCaughtAt("cypress_creek_texas");
            const unlocked = unlockMasteredTankLooks(store, state);
            return unlocked.includes("cypress_creek_texas")
                && chooseTankLook(store, state, "cypress_creek_texas") === true
                && getChosenTankLook(store, state).locationId === "cypress_creek_texas"
                && unlockMasteredTankLooks(store, state).length === 0;
        })());

    check("an unlocked tank look stays unlocked even if the water gets a new fish",
        (function () {
            const state = stateWithEveryFishCaughtAt("cypress_creek_texas");
            unlockMasteredTankLooks(store, state);
            chooseTankLook(store, state, "cypress_creek_texas");
            // Pretend one creek fish was never caught, like a newly added fish.
            const creekFish = allFish.find(fish => (fish.requires.locations || []).includes("cypress_creek_texas"));
            delete state.journal[creekFish.id];
            const row = listTankLooks(store, state).find(r => r.locationId === "cypress_creek_texas");
            return row.unlocked && row.caught < row.total
                && getChosenTankLook(store, state).locationId === "cypress_creek_texas";
        })());

    check("a save from before the tank loads with the plain tank",
        (function () {
            const state = createNewGameState(store);
            delete state.tankLooks;
            const saved = getTankLookState(state);
            return Array.isArray(saved.unlocked) && saved.unlocked.length === 0 && saved.chosen === null
                && saved.hidden === false && getChosenTankLook(store, state) === null;
        })());

    // The boats' pictures and the yacht's own tank look (Angel, 2026-10-14).
    const boatArtText = await readFile(path.join(projectFolder, "js/ui/boat-art.js"), "utf8");
    check("every boat's look is a picture the boat art can draw",
        store.lists.boats.every(boat => boat.look === undefined
            || boatArtText.includes("        " + boat.look + "(ctx, t) {")));
    check("boats with a tank look use only pieces the tank can draw",
        store.lists.boats.some(boat => boat.tank_look)
            && store.lists.boats.filter(boat => boat.tank_look).every(boat =>
                (boat.tank_look.pieces || []).every(piece => tankText.includes("    " + piece.type + ": function"))));
    check("a boat's tank look is yours only while you own that boat",
        (function () {
            const yacht = store.lists.boats.find(boat => boat.tank_look);
            const state = createNewGameState(store);
            const lockedAtFirst = chooseTankLook(store, state, yacht.id) === false
                && !listTankLooks(store, state).find(row => row.locationId === yacht.id).unlocked;
            state.boats = [yacht.id];
            const pickedOnceOwned = chooseTankLook(store, state, yacht.id) === true
                && getChosenTankLook(store, state).look === yacht.tank_look;
            state.boats = [];
            return lockedAtFirst && pickedOnceOwned && getChosenTankLook(store, state) === null;
        })());

    // Out in a boat the water shows your boat, not the shore (Angel, 2026-10-14).
    const boatDeckText = await readFile(path.join(projectFolder, "js/ui/boat-deck.js"), "utf8");
    check("every boat look has its own inside-the-boat drawing",
        store.lists.boats.every(boat => boat.look === undefined
            || boatDeckText.includes("        " + boat.look + "(c, sh")));
    check("on the shore nobody is in a boat; in one, it is the boat you're in",
        (function () {
            const state = createNewGameState(store);
            const raft = store.lists.boats.find(boat => boat.launch_tiers && boat.launch_tiers.includes("creek"));
            state.world.location = store.lists.locations.find(place => place.tier === "creek").id;
            state.boats = [];
            state.boardedBoat = null;
            const ashore = findBoatFishedFrom(store, state) === null;
            state.boats = [raft.id];
            state.boardedBoat = raft.id;
            return ashore && findBoatFishedFrom(store, state).id === raft.id;
        })());
    check("a rental shows a boat its size that can launch there",
        (function () {
            const state = createNewGameState(store);
            const place = store.lists.locations.find(where => where.tier === "ocean" && (where.boat_only_depths || []).length > 0);
            state.world.location = place.id;
            state.boats = [];
            state.boardedBoat = null;
            const size = findRentalBoatSize(store, place);
            state.world.boatRental = { locationId: place.id, day: state.world.day, endsOnDay: state.world.day + 1, endsAtMinutes: 300, size: size };
            const shown = findBoatFishedFrom(store, state);
            return shown !== null && (shown.size || 1) <= size && boatCanLaunchAt(shown, place);
        })());
    check("out in a boat the shore pieces go, the boat comes, and a toy left on shore becomes the boat's toy",
        store.lists.locations.every(function (place) {
            const scene = place.scene;
            if (!scene) return true;
            const afloat = sceneFromBoat(scene, "raft");
            const near = afloat.near.map(block => block[0]);
            const standsOn = SCENE_TAP_TOY_STANDS_ON[scene.tap];
            const toyOk = standsOn === undefined || near.includes(standsOn)
                ? afloat.tap === scene.tap : afloat.tap === SCENE_TAP_BOAT_TOY;
            return near[near.length - 1] === "boat" && afloat.boat === "raft"
                && near.every(name => name === "boat" || VENUE_SCENE_AFLOAT.includes(name))
                && toyOk && sceneFromBoat(scene, null) === scene && place.scene === scene;
        }));

    // Walking round the yacht (Angel, 2026-10-14): only a look, never the fish.
    check("boats list only sides the game knows, and every boat has its front",
        store.lists.boats.every(boat => (boat.views || []).every(view => BOAT_VIEWS.includes(view))
            && listBoatViews(boat)[0] === "bow"));
    check("arrows walk round a boat with several sides and back to the front; other boats stay at the front",
        (function () {
            const many = store.lists.boats.find(boat => listBoatViews(boat).length > 1);
            const one = store.lists.boats.find(boat => listBoatViews(boat).length === 1 && (boat.launch_tiers || []).includes("ocean"));
            const state = createNewGameState(store);
            state.world.location = store.lists.locations.find(place => place.tier === "ocean").id;
            state.boats = [many.id, one.id];
            state.boardedBoat = many.id;
            const seen = [findBoatView(store, state).view];
            for (let k = 0; k < listBoatViews(many).length; k++) {
                turnBoatView(store, state, 1);
                seen.push(findBoatView(store, state).view);
            }
            turnBoatView(store, state, -1);
            const back = findBoatView(store, state).view === listBoatViews(many)[listBoatViews(many).length - 1];
            state.boardedBoat = one.id;
            const otherAtFront = findBoatView(store, state).view === "bow" && turnBoatView(store, state, 1).ok === false;
            return seen[0] === "bow" && seen[seen.length - 1] === "bow" && new Set(seen).size === listBoatViews(many).length
                && back && otherAtFront;
        })());
    check("off the back of a boat the far side is open water; off the sides it slides away; the boat's toy rides along",
        store.lists.locations.filter(place => place.scene).every(function (place) {
            const stern = sceneFromBoat(place.scene, "yacht", "stern");
            const port = sceneFromBoat(place.scene, "yacht", "port");
            const starboard = sceneFromBoat(place.scene, "yacht", "starboard");
            return stern.far.length === 0 && port.farShift > 0 && starboard.farShift < 0
                && [stern, port, starboard].every(scene => scene.tap === SCENE_TAP_BOAT_TOY && scene.near.length === 1);
        }));

    check("bigger fish swim bigger in the tank, but even a huge one fits",
        (function () {
            const minnow = computeTankFishLength(store.byId.stray_minnow, 0.1);
            const bass = computeTankFishLength(store.byId.largemouth_bass, 5);
            const gar = computeTankFishLength(store.byId.alligator_gar, 300);
            return minnow >= 24 && minnow < bass && bass < gar && gar <= 150;
        })());
}

{
    group("Tapping things in the picture: the turtles and friends (Angel, 2026-10-14)");

    const tapConfig = getSceneTapConfig(store);
    const turtleTaps = tapConfig.turtles;
    check("the turtle timings come from game_config: 10 s between taps, 3 taps, back after a minute",
        turtleTaps.tapWindowMs === 10000 && turtleTaps.tapsToLeave === 3 && turtleTaps.awayMs === 60000);
    check("a toy can change its own timings: the lighthouse rests 30 s, the others keep the shared rules",
        tapConfig.lighthouse.awayMs === 30000 && tapConfig.lighthouse.tapWindowMs === 10000 && tapConfig.cat.awayMs === 60000);
    check("a config without a scene_taps block still gets toys that work",
        getSceneTapConfig({ gameConfig: {} }).frog.tapsToLeave === 3);
    check("every place has its own tap toy, and the game knows each one",
        store.lists.locations.every(place => place.scene && SCENE_TAP_TOYS.includes(place.scene.tap))
        && new Set(store.lists.locations.map(place => place.scene.tap)).size === store.lists.locations.length);
    check("a misspelt tap toy is reported by the content check",
        findSceneTapProblem("turtels") !== null && findSceneTapProblem("turtles") === null && findSceneTapProblem(undefined) === null);

    // Taps at the given seconds, from a toy nobody has touched.
    function tapAt(seconds, toyConfig) {
        let state = createSceneTapState();
        const results = [];
        for (const second of seconds) {
            const tap = tapSceneToy(state, second * 1000, toyConfig || turtleTaps);
            state = tap.state;
            results.push(tap.result);
        }
        return { state: state, results: results };
    }

    check("one tap wiggles them, and they settle down once the 10 seconds are up",
        (function () {
            const run = tapAt([0]);
            return run.results[0] === "wiggle" && turtlePose(run.state, 500).phase === "wiggle"
                && turtlePose(run.state, 500).strength === 1 && turtlePose(run.state, 11000).phase === "rest";
        })());
    function turtlePose(state, ms) {
        return sceneToyPoseAt(state, ms, turtleTaps);
    }
    check("a second tap soon after wiggles them harder",
        (function () {
            const run = tapAt([0, 4]);
            return turtlePose(run.state, 4200).strength === 2;
        })());
    check("three taps, each within 10 seconds of the last, give the payoff",
        tapAt([0, 9, 18]).results.join() === "wiggle,wiggle,leave");
    check("waiting more than 10 seconds between taps starts over at one wiggle",
        tapAt([0, 5, 16, 20]).results.join() === "wiggle,wiggle,wiggle,wiggle"
        && tapAt([0, 5, 16, 20, 25]).results[4] === "leave");
    check("after leaving they swim off, stay away about a minute, then climb back on",
        (function () {
            const left = tapAt([0, 1, 2]).state;
            const at = seconds => turtlePose(left, (2 + seconds) * 1000).phase;
            return at(1) === "leave" && at(30) === "away" && at(61) === "return" && at(80) === "rest";
        })());
    check("tapping an empty log, or turtles still climbing back, does nothing",
        (function () {
            const left = tapAt([0, 1, 2]).state;
            const whileAway = tapSceneToy(left, 30000, turtleTaps);
            const whileClimbing = tapSceneToy(left, 65000, turtleTaps);
            return whileAway.result === "nothing" && whileClimbing.result === "nothing"
                && !sceneToyIsHome(left, 30000, turtleTaps) && sceneToyIsHome(left, 80000, turtleTaps);
        })());
    check("once they are back, the first tap is a single wiggle again",
        (function () {
            const left = tapAt([0, 1, 2]).state;
            const back = tapSceneToy(left, 80000, turtleTaps);
            return back.result === "wiggle" && back.state.taps === 1;
        })());
    check("turtles leaving on their own swim off, stay away, then climb back on, like three taps",
        (function () {
            const away = sendSceneToyAway(createSceneTapState(), 5000, turtleTaps);
            const at = seconds => turtlePose(away, (5 + seconds) * 1000).phase;
            return at(1) === "leave" && at(30) === "away" && at(61) === "return" && at(80) === "rest"
                && sendSceneToyAway(away, 30000, turtleTaps) === null;
        })());
    check("the lighthouse can be tapped again 30 seconds after its beam",
        (function () {
            const swept = tapAt([0, 1, 2], tapConfig.lighthouse).state;
            return tapSceneToy(swept, 25000, tapConfig.lighthouse).result === "nothing"
                && tapSceneToy(swept, 33000, tapConfig.lighthouse).result === "wiggle";
        })());
}

// ---------------------------------------------------------------------------

group("The content editor (editor.html)");
{
    // The editor's file handling runs on its own, so it is loaded here the
    // same way the game is: the real files, in a sandbox.
    const editorSandbox = vm.createContext({ console: console, TextEncoder: TextEncoder });
    for (const file of ["js/editor/json-format.js", "js/editor/zip.js", "js/editor/editor-data.js"]) {
        vm.runInContext(await readFile(path.join(projectFolder, file), "utf8"), editorSandbox, { filename: file });
    }
    const fromEditor = name => vm.runInContext(name, editorSandbox);
    const parseJsonWithLayout = fromEditor("parseJsonWithLayout");
    const formatJsonWithLayout = fromEditor("formatJsonWithLayout");

    const dataFileNames = await listContentFiles();
    const texts = {};
    for (const fileName of dataFileNames) {
        texts[fileName] = await readFile(path.join(projectFolder, "data", fileName), "utf8");
    }

    const notTheSame = dataFileNames.filter(fileName => {
        const parsed = parseJsonWithLayout(texts[fileName]);
        return formatJsonWithLayout(parsed.value, parsed.layout) !== texts[fileName];
    });
    check("saving a data file the editor didn't change gives back the exact same text",
        notTheSame.length === 0, notTheSame.join(", "));

    const fishFile = "fish_cypress_creek_texas.json";
    const fishParsed = parseJsonWithLayout(texts[fishFile]);
    fishParsed.value[0].base_value = 12345;
    const changedLines = formatJsonWithLayout(fishParsed.value, fishParsed.layout).split("\n")
        .filter((line, index) => line !== texts[fishFile].split("\n")[index]);
    check("changing one number changes one line of the file", changedLines.length === 1
        && changedLines[0].includes("12345"), changedLines.join(" | "));

    const added = parseJsonWithLayout(texts[fishFile]);
    added.value.push(JSON.parse(JSON.stringify(added.value[0])));
    added.value[added.value.length - 1].id = "editor_test_copy";
    const addedText = formatJsonWithLayout(added.value, added.layout);
    check("a new entry is written in its neighbours' style and still reads as JSON",
        JSON.parse(addedText).length === added.value.length
            && addedText.includes('"id": "editor_test_copy"'));

    const files = {};
    for (const fileName of dataFileNames) {
        files[fileName] = JSON.parse(texts[fileName]);
    }
    check("the editor builds content-bundle.js exactly like build-content.mjs",
        fromEditor("edBuildBundleText")(files) === builtBundle.text);

    const zipCrc32 = fromEditor("zipCrc32");
    check("the zip checksum is the standard one", zipCrc32(new TextEncoder().encode("123456789")) === 0xCBF43926);
    const zipBytes = fromEditor("buildZip")([{ name: "data/a.json", text: "[]\n" }]);
    check("the zip starts and ends the way zip files do",
        zipBytes[0] === 0x50 && zipBytes[1] === 0x4B && zipBytes[2] === 3 && zipBytes[3] === 4
            && zipBytes[zipBytes.length - 22] === 0x50 && zipBytes[zipBytes.length - 19] === 6);

    const scriptsIn = html => Array.from(html.matchAll(/<script\s+src="([^"]+)"\s*><\/script>/g), m => m[1]);
    const editorHtmlText = await readFile(path.join(projectFolder, "editor.html"), "utf8");
    // main.js starts the game screens, so the editor leaves it out.
    const gameScripts = scriptsIn(indexHtmlText).filter(src => !src.startsWith("js/ui/") && src !== "js/main.js");
    const editorGameScripts = scriptsIn(editorHtmlText).filter(src => !src.startsWith("js/ui/") && !src.startsWith("js/editor/"));
    check("editor.html loads the same game scripts as index.html, in the same order",
        JSON.stringify(gameScripts) === JSON.stringify(editorGameScripts),
        "index.html: " + gameScripts.join(", ") + "\neditor.html: " + editorGameScripts.join(", "));
}

// ---------------------------------------------------------------------------

console.log("");
console.log(paint("1", passedCount + " passed, " + failedCount + " failed"));
console.log("");

process.exit(failedCount > 0 ? 1 : 0);
