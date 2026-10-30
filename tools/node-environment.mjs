// ---------------------------------------------------------------------------
// node-environment.mjs
// Lets the game's own code run outside a browser, for the command line tools.
//
// The tools deliberately load THE EXACT SAME CODE the browser loads, in the
// same order, taken straight out of index.html. If they had their own copy of
// the loader or the validator, the two could drift apart, and then the
// terminal would tell you your content is fine while the game disagreed.
//
// The content is the one deliberate difference: the tools read the data/*.json
// files, while the browser reads the generated data/content-bundle.js built
// from them. The JSON is the source of truth, so this is what makes a stale
// bundle impossible to hide - check-content.mjs compares the two and says so.
//
// The user interface files are skipped, because there is no screen out here.
// ---------------------------------------------------------------------------

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { buildBundleText } from "./build-content.mjs";

const toolsFolder = path.dirname(fileURLToPath(import.meta.url));
export const projectFolder = path.resolve(toolsFolder, "..");

/**
 * Reads the list of script files out of index.html, in order.
 * This is what keeps the tools and the browser loading the same thing.
 */
async function readScriptListFromIndexHtml() {
    const html = await readFile(path.join(projectFolder, "index.html"), "utf8");
    const found = [];

    const scriptTagPattern = /<script\s+src="([^"]+)"\s*><\/script>/g;
    let match = scriptTagPattern.exec(html);

    while (match !== null) {
        found.push(match[1]);
        match = scriptTagPattern.exec(html);
    }

    return found;
}

/**
 * Every name the tools need to reach. Anything not listed here stays private
 * to the game code, exactly as it is in the browser.
 */
const NAMES_THE_TOOLS_USE = [
    "GameContent", "CONTENT_FILES", "CATEGORY_TABLES",
    "useMarbleBags", "randomFractionFromBag", "chanceSucceedsFromBag",
    "loadAllContentFiles", "validateAllContent", "buildContentStore",
    "recordEvent",
    "LEDGER_CATEGORIES", "recordMoney", "findLedgerDay", "summariseLedgerDay", "summariseToday",
    "listPastLedgerDays", "describeDayRecap",
    "devMoveToLocation", "devSetTimeOfDay", "devSetWeatherNow", "devListWantKinds", "devListWantTargets",
    "devTypicalWantMultiplier", "devAddWant", "devRemoveWant", "devRollNewMarketBoard", "devSetMoney",
    "devChangeMoney", "devAddGear", "devRemoveGear", "devRemoveBait", "devSetJournalPhase",
    "devStepJournalPhase", "devSetJournalPhaseForPlace",
    "buildGearLook", "getGearLookConfig",
    "recordGlimpse", "hasBeenGlimpsed", "computeJournalPhase", "makeNameAnagram",
    "computeJournalInfoPrice", "buyJournalInfo", "listFishRequirements",
    "canBuyJournalInfo", "listJournalRumours", "livesAtCurrentLocation",
    "WILDLIFE_ANIMALS", "WILDLIFE_ANIMALS_WITH_CALLS", "VENUE_SCENE_BLOCKS", "VENUE_TREE_STYLES", "findVenueSceneProblems", "getWildlifeConfig", "wildlifeAnimalsAt", "wildlifeCallAt", "rollWildlifeWaitMs", "pickWildlifeAnimal", "rollWildlife",
    "SCENE_TAP_TOYS", "getSceneTapConfig", "createSceneTapState", "sceneToyIsHome", "tapSceneToy", "sendSceneToyAway", "sceneToyPoseAt", "findSceneTapProblem", "SCENE_TAP_TOY_STANDS_ON", "SCENE_TAP_BOAT_TOY", "sceneFromBoat", "VENUE_SCENE_AFLOAT",
    "getTitleConfig", "describeTitleName", "listTitles", "hasEarnedTitle", "getEquippedTitleLocation",
    "getTankLookState", "unlockMasteredTankLooks", "listTankLooks", "chooseTankLook", "getChosenTankLook",
    "computeTankFishLength", "FISH_LOOK_WORDS",
    "isTitleActiveHere", "equipTitle", "computeTitleSellBonus", "computeBoatRentalCost", "computeBoatPurchaseCost",
    "countRevealedRequirements", "estimateFishValue", "listDiscoveredMarketTargets",
    "describeBonusLabel", "describeBonusDetails", "computeSellAllBonus", "computeLargestLivewellCapacity",
    "findById", "getFightSettings",
    "filterCatchables", "requirementsAt", "applyWeightModifiers", "sumWeights",
    "pickWeightedEntry", "rollSize",
    "resolveCatch", "previewPool",
    "resolveSetupGear", "contentIdForEquippedSlot", "findSetupProblems", "computeEffectiveLineStrength",
    "collectTags", "buildConditionSet", "listModifierSources",
    "computeSetupFitness",
    "computeSizeMultiplier", "computeRepeatSaleMultiplier", "computeSellPrice",
    "createNewGameState", "ensureFreeBaitAvailable", "performCast",
    "saveGame", "loadGameOrStartNew", "hasSavedGame", "deleteSavedGame", "STORAGE_KEY",
    "slotStorageKey", "listSlots", "createNewSlot", "copySlot", "deleteSlot",
    "renameSlot", "loadSlot", "peekSlotSummary", "looksLikeASave", "importSlotFromText",
    "decideStartupSlot", "requestSlotPickerOnNextLoad", "consumeForcedSlotPickerRequest",
    "suggestClosestWord", "countEditsBetween", "nameMatchesSearch",
    "planFightStages", "buildHooksetBar", "judgeHooksetBar", "computeHooksetGrace", "computeHooksetPerfectShare",
    "computeHooksetMissEscapeChance", "rollHooksetMissEscape", "computeCatchAfterHooksetChance",
    "judgeBiteReaction", "applyQuickHook", "computeSlowReactionEscapeChance", "rollSlowReactionEscape",
    "decideCatchAfterHookset", "finishCastEscaped",
    "buildRodPullPattern", "computeRodPullRhythm", "judgeRodPullPress", "findMissedRodPullBeats", "getRodPullConfig",
    "computeRodPullMissEscapeChance", "computeCatchAfterRodPullChance", "decideCatchAfterRodPull", "computeRodPullHitPitchStep",
    "computeMaxDragLb", "getDragFraction", "setDragFraction", "computeDragSettingLb",
    "computeDragEffects",
    "computeRetrieveSpeed", "getReelInConfig", "createReelInSession", "computeReelInDragDrift", "computeReelInBaseSeconds", "advanceReelIn", "reelInTap",
    "computeReelInHookOutChance", "computeReelInFillRate", "isReelInEventActive",
    "getHeadsUpConfig", "shouldTriggerHeadsUp", "computeHeadsUpTarget", "createHeadsUpSession",
    "computeHeadsUpRate", "isHeadsUpRateInTarget", "headsUpTap", "advanceHeadsUp",
    "awardHeadsUpWin", "rollHeadsUpLoseEscape",
    "createFightSession", "advanceFight", "describeFightLoss",
    "depthFromCastPower", "rollWaitMilliseconds", "findReachableDepths",
    "beginCast", "finishCastLanded", "finishCastLost", "findGearFailure",
    "computeOutclassedGear", "OUTCLASSED_GEAR_SLOTS", "nameGearPiece",
    "findReachableDepths", "getFightSettings",
    "refreshWorld", "advanceTimeAfterCast", "findTimeBandForHour", "formatClock",
    "rollDayType", "rollWeatherBlock", "findWeatherProfile", "describeWeather",
    "isLocationUnlocked", "unlockLocation", "findTierGateway", "findUnlockBlocker", "travelToLocation", "computeTravelFee", "describeSeasonProgress",
    "isBoatRentalActive", "listFishableDepths", "listBoatDepths", "refreshBoatRental", "refreshBoatOwnership", "rentBoat",
    "openTackleBox", "rollTackleBoxContents", "boxesUntilPity", "rollSpecialGrants",
    "rollBonusItemCount", "isOpenedOnCatch", "getSunkenChest", "rollsOnItsOwn",
    "isEmptiedBox", "describeCaughtItemName", "overflowSellPrice", "sellOverflowItem", "listRoomMakers", "swapOverflowIn", "sellUnsettledOverflow",
    "findGearOfRarity", "pickGearOfRarity", "rollRarity", "rarityToStampOnInstance",
    "rollGearTier", "listGearInPool", "tierChoicesFor", "GEAR_POOL_GROUPS",
    "buyUpgrade", "playerOwnsUpgrade", "upgradeIsAvailable", "describeUpgradeChain",
    "buyBoat", "playerOwnsBoat", "boatIsAvailable", "describeBoatChain", "hasReachedOceanTier",
    "boardBoat", "leaveBoat", "sellBoat", "computeBoatSellPrice", "findBoatSizeNeeded", "findBoatSizeHere",
    "boatCanLaunchAt", "findRentalBoatSize", "findBoatFishedFrom", "BOAT_VIEWS", "BOAT_VIEW_NAMES", "listBoatViews", "findBoatView", "turnBoatView",
    "buyBait", "baitShelfPrice", "baitSellPrice", "baitCanBeSold", "sellBaitStack", "sellGear", "gearSellPrice", "gearCanBeSold", "gearSellChoicesByRarity",
    "claimEmergencyGear", "takeNextInstanceId",
    "saveCurrentSetup", "loadSavedSetup", "deleteSavedSetup",
    "getCapacity", "getUsedSlots", "storageSpaceForGear", "hasRoomForGear", "addGear", "findBaitStack", "stowGrantedBait", "stowGrantedGear",
    "boxBaitRollsRarity", "computeBoxBaitUses", "computeMatchingSlotsMultiplier",
    "computeMaxDurability", "startingConditionFor", "getGearCondition", "describeConditionFraction",
    "repairSparesNeeded", "repairMaxRarityStepsBelow", "listRepairSpareRarities", "listRepairSpares", "describeRepair", "repairGear", "scaleSavedGearCondition",
    "tierIsUnlocked", "describeTackleBoxLock",
    "effectiveGearRarity",
    "tickWearForCast", "rollLureRigLossOnFailure", "GEAR_STORE_FOR_SLOT",
    "refreshBonuses", "bonusAppliesTo", "makeJunkDrive",
    "getJunkChance", "getTreasureChance", "chanceOfReachingTheFish", "applyJunkShare", "computeJunkValueAt", "cheapestFishValueAt", "computeStartingPriceMultiplier", "describeTimeLeft", "minutesLeftOnBonus",
    "worldMinutesSinceStart", "listFamiliesInContent", "listWaterTypesInContent",
    "effectiveTimesSold", "daysUntilNextRecovery", "recordSale",
    "moveToDisplayCase", "takeOffDisplay", "addToLivewell", "removeFromLivewell",
    "CURRENT_SAVE_VERSION",
    "TUTORIAL_PRACTICE", "TUTORIAL_INTRO", "TUTORIAL_STAGE_TIPS", "TUTORIAL_GOT_AWAY",
    "TUTORIAL_AFTER_CATCH", "getTutorialState", "tutorialIsOn", "closeTutorial",
    "restartTutorial", "takeTutorialStageTip",
    "recordCastAtLocation", "joinWithOr", "computeCompletion",
    "computeCompletionByLocation", "groupCatchablesByLocation", "canTurnUpAtLocation",
    "hasBeenCaught", "recordCatch", "listFavouriteSetupPieces", "getFavouriteSetupSteps", "getJournalCardConfig", "canBuyFavouriteSetup", "buyFavouriteSetup",
    "countMatchingPerfectSetupFields", "perfectSetupFullyMatches",
    "computeFamiliarityRank", "computeFamiliarityBonusFraction",
    "computeSizeRollModifiers", "computeSpeciesBonus",
    "listMountedItemsForSpecies", "computeMountedTrophyBonus",
    "listSpeciesBonusesApplying", "isVenueMastered",
    "listCatchablesAtLocation", "computeCatchHistoryAtLocation",
    "hasVisitedLocation", "orderVenueSectionsForJournal",
    "rollStagePauseMs", "computeEncounterPause", "computeRarityScore", "computeFightDifficulty", "readAlongRarityLadder", "getCatchFightSettings", "computeFightSteps", "computeBandMotion", "computeBandDriftOffset", "placeMovingBand", "computeSizeScore", "getCastBarSettings", "computeCastBarPosition",
    "computeCastReachBonus", "listCastDepthZones", "equippedGearRarity",
    "isSpawnable", "computeSpawnBoost", "buildSpawnPool", "rollAggression",
    "getPresentationSize", "computePresentationBiteChance", "findBiteRefusal",
    "buildRefusalHint", "rollEncounterSpawn",
    "getTargetingConfig", "computeInterestMultiplier", "getWeatherMood", "isSmallFish", "isPredatorFish",
    "computeWeatherMoodMultiplier", "computeWeatherAggressionBonus", "computeTargetShare", "applyTargeting", "estimateTakeChance", "computeBiteLeniency", "isOffConditionCatch", "computeLadderFraction", "getQuietCastChance", "wouldTakeThisSetup",
    "perfectSetupFieldMatches", "perfectSetupMatchFraction", "listPerfectSetupFields", "finishCastNoBite", "SPAWN_REQUIREMENTS",
    "BITE_REQUIREMENTS",
    "listOwnedGearForHelper", "listHelperSetups", "estimateBitesPerCast", "estimateHelperFishValue",
    "describeHelperChance", "describeHelperSetup", "analyseVenueForHelper",
    "getGearHelperConfig", "chooseHelperGoals", "listKnownFacts", "computeGearHelperFee",
    "beginVenueAnalysis", "findVenueHelper", "buyGearHelperOffer", "pickGearHelperGoal", "writeHelperTip",
    "computeGearHelperPriceNow", "payForGearHelper", "writeHelperGoalCard", "writeHelperAdvice",
    "writeHelperNothingWorks", "listHelperSetupSlots", "saveSetupSlots", "joinWithAnd", "nameFishForHelper",
    "readableId", "describeHelperChanges"
];

/**
 * Loads the whole game (minus the screens) and hands back its functions.
 *
 * Returns { api, dataFileProblems } where dataFileProblems lists any content
 * file that could not be read at all.
 */
export async function loadGameForTools() {

    const fakeLocalStorage = {
        contents: {},
        getItem(key) { return this.contents[key] === undefined ? null : this.contents[key]; },
        setItem(key, value) { this.contents[key] = String(value); },
        removeItem(key) { delete this.contents[key]; }
    };

    const sandbox = {
        console: console,
        Math: Math,
        JSON: JSON,
        Date: Date,
        window: {
            location: { protocol: "file:" },
            localStorage: fakeLocalStorage
        }
    };
    sandbox.globalThis = sandbox;
    vm.createContext(sandbox);

    const scriptFiles = await readScriptListFromIndexHtml();
    const dataFileProblems = [];

    // boot.js first: it creates GameContent and defineContent, which the
    // content below pours itself into.
    const bootText = await readFile(path.join(projectFolder, "js/boot.js"), "utf8");
    vm.runInContext(bootText, sandbox, { filename: "boot.js" });

    // The tools read the .json files THEMSELVES rather than the generated
    // data/content-bundle.js the browser reads. That is deliberate: the JSON
    // is the source of truth, so a stale bundle can never make the tools
    // report on content the files no longer say. check-content.mjs compares
    // the two separately and says so out loud.
    //
    // It runs as generated script text rather than by handing parsed objects
    // across the VM boundary, so that what the tools load is built exactly
    // the way the browser's bundle is built - one shared function, no second
    // path to drift.
    const built = await buildBundleText();
    for (const problem of built.problems) {
        dataFileProblems.push(problem);
    }
    vm.runInContext(built.text, sandbox, { filename: "content (from data/*.json)" });

    // The game code is run as one piece, because the files share values with
    // each other exactly as they do inside a browser page.
    const codeFiles = scriptFiles.filter(function (name) {
        return !name.startsWith("data/")
            && name !== "js/boot.js"
            && !name.startsWith("js/ui/")
            && name !== "js/main.js";
    });

    const combinedCode = [];
    for (const relativePath of codeFiles) {
        combinedCode.push("// ===== " + relativePath + " =====");
        combinedCode.push(await readFile(path.join(projectFolder, relativePath), "utf8"));
    }

    // Hand the named functions back out of the shared scope.
    combinedCode.push("globalThis.__gameApi = {"
        + NAMES_THE_TOOLS_USE.map(name => name + ": typeof " + name + " === \"undefined\" ? undefined : " + name).join(", ")
        + "};");

    vm.runInContext(combinedCode.join("\n"), sandbox, { filename: "game-code" });

    return { api: sandbox.__gameApi, dataFileProblems: dataFileProblems, sandbox: sandbox };
}
