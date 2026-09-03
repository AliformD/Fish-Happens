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

import "./node-environment.mjs";

const { loadAllContentFiles } = await import("../js/data/loader.js");
const { validateAllContent } = await import("../js/data/validator.js");
const { buildContentStore, getFightSettings } = await import("../js/data/content.js");
const { filterCatchables } = await import("../js/engine/filter.js");
const { applyWeightModifiers, sumWeights } = await import("../js/engine/weights.js");
const { pickWeightedEntry, rollSize } = await import("../js/engine/roll.js");
const { resolveCatch } = await import("../js/engine/catch-engine.js");
const { resolveSetupGear } = await import("../js/engine/conditions.js");
const { computeSizeMultiplier, computeDecayMultiplier } = await import("../js/game/economy.js");
const { createNewGameState } = await import("../js/game/state.js");
const { saveGame, loadGameOrStartNew } = await import("../js/game/save.js");
const { suggestClosestWord } = await import("../js/util/text.js");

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

const loadResult = await loadAllContentFiles();
const validationResult = validateAllContent(loadResult.rawFiles, loadResult.loadProblems);
const store = buildContentStore(validationResult.acceptedByFile, validationResult.vocabulary);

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
    location: "lake_pier",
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
const rightLocation  = { id: "test_loc2", type: "fish", weight: 10, requires: { locations: ["lake_pier"] } };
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
group("Size rolls (design spec 5.1 step 5)");

const sizedFish = { id: "s", size_lb: { min: 1, max: 11 } };
const catchConfig = { size_low_skew: 2.2, trophy_chance: 0.03, trophy_min_fraction: 0.9 };

let sizeTotal = 0;
let belowHalfway = 0;
let outOfRange = 0;
const sizeAttempts = 20000;

for (let attempt = 0; attempt < sizeAttempts; attempt++) {
    const result = rollSize(sizedFish, catchConfig);
    sizeTotal += result.sizeInPounds;
    if (result.sizeInPounds < 6) { belowHalfway += 1; }
    if (result.sizeInPounds < 1 || result.sizeInPounds > 11) { outOfRange += 1; }
}

check("every rolled size stays inside min and max", outOfRange === 0, outOfRange + " were outside");
check("sizes lean small - most are under the halfway point",
    (belowHalfway / sizeAttempts) > 0.7,
    (100 * belowHalfway / sizeAttempts).toFixed(1) + "% were under halfway");
check("an entry with no size range rolls a null size, not a crash",
    rollSize({ id: "nosize" }, catchConfig).sizeInPounds === null);

// ---------------------------------------------------------------------------
group("The fallback rule (design spec 5.2)");

const impossibleWorld = {
    location: "lake_pier",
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
    tackle: null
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
    decay_step_per_sale: 0.05,
    decay_floor: 0.25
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

check("price decays 5% per sale", Math.abs(computeDecayMultiplier(4, economyConfig) - 0.8) < 0.0001);
check("price floors at 25% and never goes lower",
    computeDecayMultiplier(100, economyConfig) === 0.25);
check("the floor is reached after 15 sales (spec 8.1)",
    Math.abs(computeDecayMultiplier(15, economyConfig) - 0.25) < 0.0001);

// ---------------------------------------------------------------------------
group("Fight settings inherit from rarity (design spec 4.1 and 4.5)");

const plainCommon = { rarity: "common", fight_override: null };
const inherited = getFightSettings(store, plainCommon);
const commonTier = store.difficultyTiers.common;

check("a fish with no override inherits the whole tier",
    inherited.stamina === commonTier.stamina && inherited.erratic === commonTier.erratic);

const overridden = getFightSettings(store, { rarity: "common", fight_override: { erratic: 9 } });
check("an override replaces only the field it names", overridden.erratic === 9);
check("unlisted fields still inherit alongside an override",
    overridden.stamina === commonTier.stamina,
    "stamina came back as " + overridden.stamina);

check("every rarity in the vocabulary has a difficulty tier",
    store.vocabulary.rarities.every(rarityName => store.difficultyTiers[rarityName] !== undefined));

// ---------------------------------------------------------------------------
group("Saving and loading (design spec 11)");

const freshGame = createNewGameState(store);
freshGame.money = 4321;
freshGame.journal.some_fish = { count: 3, biggestLb: 5.5, firstCaughtDay: 2, conditionsSeen: [] };
saveGame(freshGame);

const reloaded = loadGameOrStartNew(store);
check("money survives a save and load", reloaded.gameState.money === 4321);
check("the journal survives a save and load", reloaded.gameState.journal.some_fish.count === 3);
check("the save is not treated as a new game", reloaded.isNewGame === false);

// A save that refers to content which no longer exists must not crash.
const brokenSave = createNewGameState(store);
brokenSave.inventory.gear.push({ instanceId: "gX", contentId: "a_rod_that_was_deleted" });
brokenSave.inventory.livewell.push({ instanceId: "cX", contentId: "a_fish_that_was_deleted", sizeInPounds: 3 });
brokenSave.equippedSetup.rod = "a_rod_that_was_deleted";
brokenSave.world.location = "a_lake_that_was_deleted";
saveGame(brokenSave);

const cleaned = loadGameOrStartNew(store);
check("missing gear is dropped rather than crashing",
    !cleaned.gameState.inventory.gear.some(item => item.contentId === "a_rod_that_was_deleted"));
check("a missing catch is dropped from the livewell",
    cleaned.gameState.inventory.livewell.length === 0);
check("an equipped slot pointing at missing content is emptied",
    cleaned.gameState.equippedSetup.rod === null);
check("a missing location falls back to the starting location",
    cleaned.gameState.world.location === store.gameConfig.starting_location);
check("the player is told what was dropped", cleaned.warnings.length >= 4,
    "got " + cleaned.warnings.length + " warnings");

// Clear the fake save so it does not affect later runs.
window.localStorage.removeItem("fish_happens_save_v1");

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
    "fish.json": [{ id: "typo_fish", name: "Typo Fish", type: "fish", rarity: "commmon", weight: 10, base_value: 1 }]
});
check("a misspelled rarity is an error", hasProblemMentioning(misspelledRarity, "error", "not one of the allowed words"));
check("and it suggests the right spelling", hasProblemMentioning(misspelledRarity, "error", 'did you mean "common"'));

const missingField = validateFakeContent({
    "fish.json": [{ id: "no_weight", name: "No Weight", type: "fish", rarity: "common", base_value: 1 }]
});
check("a missing required field is an error", hasProblemMentioning(missingField, "error", "required and it is missing"));

const badLocation = validateFakeContent({
    "fish.json": [{ id: "bad_loc", name: "Bad Loc", type: "fish", rarity: "common", weight: 10, base_value: 1,
        requires: { locations: ["lake_peir"] } }]
});
check("a misspelled location reference is an error", hasProblemMentioning(badLocation, "error", "there is no locations with the id"));
check("and it suggests the real location", hasProblemMentioning(badLocation, "error", 'did you mean "lake_pier"'));

const quotedNumber = validateFakeContent({
    "fish.json": [{ id: "quoted", name: "Quoted", type: "fish", rarity: "common", weight: "10", base_value: 1 }]
});
check("a number wrapped in quotes is caught and explained",
    hasProblemMentioning(quotedNumber, "error", "remove the quotes"));

const duplicateIds = validateFakeContent({
    "fish.json": [
        { id: "twice", name: "One", type: "fish", rarity: "common", weight: 10, base_value: 1 },
        { id: "twice", name: "Two", type: "fish", rarity: "common", weight: 10, base_value: 1 }
    ]
});
check("a duplicate id in one file is an error", hasProblemMentioning(duplicateIds, "error", "used more than once"));

const strayField = validateFakeContent({
    "fish.json": [{ id: "stray", name: "Stray", type: "fish", rarity: "common", weight: 10, base_value: 1, raritty: "rare" }]
});
check("a stray field is a note, not an error", hasProblemMentioning(strayField, "note", "does not use a field called"));
check("and the stray field suggests the field it looks like",
    hasProblemMentioning(strayField, "note", 'did you mean "rarity"'));

const badTag = validateFakeContent({
    "fish.json": [{ id: "bad_tag", name: "Bad Tag", type: "fish", rarity: "common", weight: 10, base_value: 1,
        requires: { bait_tags: ["wrom"] } }]
});
check("a misspelled bait tag is a warning", hasProblemMentioning(badTag, "warning", "no bait, lure or tackle currently has the tag"));
check("and it suggests the real tag", hasProblemMentioning(badTag, "warning", 'did you mean "worm"'));

const impossibleLine = validateFakeContent({
    "fish.json": [{ id: "impossible", name: "Impossible", type: "fish", rarity: "legendary", weight: 1, base_value: 1,
        requires: { min_line_lb: 500, max_line_visibility: 1 } }]
});
check("a fish demanding line that does not exist is a warning",
    hasProblemMentioning(impossibleLine, "warning", "no line in lines.json"));

const backwardsRange = validateFakeContent({
    "fish.json": [{ id: "backwards", name: "Backwards", type: "fish", rarity: "common", weight: 10, base_value: 1,
        size_lb: { min: 20, max: 2 } }]
});
check("a min larger than a max is caught",
    hasProblemMentioning(backwardsRange, "error", "wrong way round"));

const brokenJson = validateAllContent({}, [{ fileName: "fish.json", problem: "This file is not valid JSON." }]).problems;
check("a file that failed to load is reported as an error",
    hasProblemMentioning(brokenJson, "error", "not valid json"));

// ---------------------------------------------------------------------------
group("The real content still loads clean");

const realErrors = validationResult.problems.filter(problem => problem.severity === "error");
check("no errors in the data folder", realErrors.length === 0,
    realErrors.map(problem => problem.fileName + " > " + problem.entryLabel).join(", "));
check("there is something to catch", store.lists.catchables.length > 0);
check("there is a starter setup that resolves to real gear", (function () {
    const startState = createNewGameState(store);
    const gear = resolveSetupGear(store, startState.equippedSetup);
    return gear.rod !== null && gear.reel !== null && gear.line !== null && gear.bait !== null;
})());

// ---------------------------------------------------------------------------

console.log("");
console.log(paint("1", passedCount + " passed, " + failedCount + " failed"));
console.log("");

process.exit(failedCount > 0 ? 1 : 0);
