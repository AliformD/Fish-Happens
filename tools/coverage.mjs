// ---------------------------------------------------------------------------
// coverage.mjs
// Shows where your content is thin.
//
// HOW TO RUN IT:  node tools/coverage.mjs
//
// check-content.mjs tells you what is BROKEN. This tells you what is MISSING -
// the time band nothing bites in, the family with no rare, the location with
// half as much to catch as the others. Those gaps are invisible when you are
// looking at one fish entry at a time, and glaring when you count them up.
//
// Nothing here is an error. Every line is a question worth asking.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const { loadAllContentFiles, validateAllContent, buildContentStore,
        createNewGameState, refreshWorld, resolveSetupGear, previewPool,
        findReachableDepths, listFishableDepths, listBoatDepths, findById, requirementsAt } = api;

const ESCAPE = String.fromCharCode(27);
const useColour = process.stdout.isTTY;
const paint = (code, text) => useColour ? ESCAPE + "[" + code + "m" + text + ESCAPE + "[0m" : text;
const bold = (t) => paint("1", t);
const grey = (t) => paint("90", t);
const red = (t) => paint("31", t);
const yellow = (t) => paint("33", t);
const green = (t) => paint("32", t);

const loadResult = loadAllContentFiles();
const validation = validateAllContent(loadResult.rawFiles,
    dataFileProblems.concat(loadResult.loadProblems));
const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);

const fish = store.lists.catchables.filter(entry => entry.type === "fish");

console.log("");
console.log(bold("Fish Happens - content coverage"));
console.log(grey("  Nothing here is an error. These are the gaps worth a look."));
console.log("");

/**
 * Draws a labelled count with a little bar, so thin rows stand out by shape
 * rather than by having to compare numbers.
 */
function drawRow(label, count, biggest, warnUnder) {
    const barWidth = biggest > 0 ? Math.round((count / biggest) * 26) : 0;
    const bar = "#".repeat(barWidth) + grey(".".repeat(26 - barWidth));

    let shown = String(count).padStart(4);
    if (count === 0) {
        shown = red(shown);
    } else if (warnUnder !== undefined && count < warnUnder) {
        shown = yellow(shown);
    }

    console.log("  " + String(label).padEnd(16) + shown + "  " + bar);
}

/**
 * Counts how many fish are allowed under each value of a requirement.
 * A fish with no restriction counts toward every value, because that is
 * exactly what an absent field means.
 */
function countByRequirement(requirementName, allowedValues) {
    const counts = {};
    for (const value of allowedValues) {
        counts[value] = 0;
    }

    for (const entry of fish) {
        const requires = entry.requires || {};
        const restriction = requires[requirementName];

        if (!Array.isArray(restriction) || restriction.length === 0) {
            for (const value of allowedValues) {
                counts[value] += 1;
            }
        } else {
            for (const value of restriction) {
                if (counts[value] !== undefined) {
                    counts[value] += 1;
                }
            }
        }
    }

    return counts;
}

function reportSpread(title, requirementName, allowedValues, warnUnder) {
    console.log(bold(title));
    const counts = countByRequirement(requirementName, allowedValues);
    const biggest = Math.max(...Object.values(counts), 1);

    for (const value of allowedValues) {
        drawRow(value, counts[value], biggest, warnUnder);
    }
    console.log("");
}

// --- The headline ----------------------------------------------------------
console.log(bold("What you have"));
console.log("  " + fish.length + " fish, "
    + store.lists.junk.length + " junk, "
    + store.lists.special.length + " special"
    + grey("   (" + store.lists.catchables.length + " catchable in total)"));
console.log("  " + store.lists.locations.length + " locations, "
    + store.lists.allGear.length + " pieces of gear");
console.log("");

// --- Rarity ----------------------------------------------------------------
console.log(bold("Fish by rarity"));
const rarityCounts = {};
for (const rarity of store.vocabulary.rarities) {
    rarityCounts[rarity] = 0;
}
for (const entry of fish) {
    if (rarityCounts[entry.rarity] !== undefined) {
        rarityCounts[entry.rarity] += 1;
    }
}
const biggestRarity = Math.max(...Object.values(rarityCounts), 1);
for (const rarity of store.vocabulary.rarities) {
    drawRow(rarity, rarityCounts[rarity], biggestRarity, 1);
}
console.log(grey("  A rarity with nothing in it can still be rolled by a tackle box -"));
console.log(grey("  the box steps down a tier instead, so that slot pays out lower."));
console.log("");

// --- Families --------------------------------------------------------------
console.log(bold("Fish by family"));
const familyCounts = {};
for (const entry of fish) {
    const family = entry.family || "unsorted";
    familyCounts[family] = (familyCounts[family] || 0) + 1;
}
const familyNames = Object.keys(familyCounts).sort((a, b) => familyCounts[b] - familyCounts[a]);
const biggestFamily = Math.max(...Object.values(familyCounts), 1);
for (const family of familyNames) {
    drawRow(family, familyCounts[family], biggestFamily);
}
console.log(grey("  Families are what the rotating sale bonuses target, so a family with"));
console.log(grey("  one fish in it makes for a thin afternoon when the market wants it."));
console.log("");

// --- Conditions ------------------------------------------------------------
reportSpread("What bites at each time of day", "time", store.vocabulary.time_bands, 3);
reportSpread("What bites in each sky", "weather", store.vocabulary.weather_states, 3);
reportSpread("What bites in each season", "seasons", store.vocabulary.seasons, 3);
reportSpread("What bites at each depth", "depth", store.vocabulary.depths, 3);

// --- Locations -------------------------------------------------------------
console.log(bold("What lives at each location"));
const locationIds = store.lists.locations.map(place => place.id);
const locationCounts = countByRequirement("locations", locationIds);
const biggestLocation = Math.max(...Object.values(locationCounts), 1);
for (const place of store.lists.locations) {
    drawRow(place.name, locationCounts[place.id], biggestLocation, 5);
}
console.log("");

// --- Bait tags -------------------------------------------------------------
console.log(bold("What each bait, lure and rig tag is worth"));
const tagsOnGear = [];
for (const gearItem of store.lists.allGear) {
    for (const tag of (gearItem.tags || [])) {
        if (!tagsOnGear.includes(tag)) {
            tagsOnGear.push(tag);
        }
    }
}
const tagCounts = {};
for (const tag of tagsOnGear) {
    tagCounts[tag] = 0;
}
let fishWithNoTagNeed = 0;
for (const entry of fish) {
    // A fish can want other tags in one of its places (requires_at), and a
    // rig tag is as much a reason to own a piece of gear as a bait tag.
    const versions = [entry.requires || {}].concat(Object.keys(entry.requires_at || {})
        .map(placeId => requirementsAt(entry, placeId) || {}));
    const wanted = [];
    for (const requires of versions) {
        for (const tag of (requires.bait_tags || []).concat(requires.rig_tags || [])) {
            if (!wanted.includes(tag)) {
                wanted.push(tag);
            }
        }
    }
    if (wanted.length === 0) {
        fishWithNoTagNeed += 1;
        continue;
    }
    for (const tag of wanted) {
        if (tagCounts[tag] !== undefined) {
            tagCounts[tag] += 1;
        }
    }
}
const sortedTags = tagsOnGear.slice().sort((a, b) => tagCounts[b] - tagCounts[a]);
const biggestTag = Math.max(...Object.values(tagCounts), 1);
for (const tag of sortedTags) {
    drawRow(tag, tagCounts[tag], biggestTag);
}
console.log(grey("  " + fishWithNoTagNeed + " fish will take anything at all."));
console.log(grey("  A tag no fish wants is a bait nobody has a reason to buy."));
console.log("");

// --- What a new player can actually reach ----------------------------------
console.log(bold("What a brand new player can reach"));
const starterState = createNewGameState(store);
refreshWorld(store, starterState);
const starterGear = resolveSetupGear(store, starterState);
const starterPlace = findById(store, starterState.world.location);

const reachableIds = [];
const starterFishableDepths = listFishableDepths(starterState.world, starterPlace);
for (const depth of findReachableDepths(store, starterGear, starterFishableDepths,
    listBoatDepths(starterState.world, starterPlace))) {
    const world = Object.assign({}, starterState.world, { depth: depth });
    for (const item of previewPool(store, starterGear, world, false).weighted) {
        if (!reachableIds.includes(item.catchable.id)) {
            reachableIds.push(item.catchable.id);
        }
    }
}
console.log("  " + reachableIds.length + " of " + store.lists.catchables.length
    + " catchables, on the starter setup at " + (starterPlace ? starterPlace.name : "the start")
    + grey("  (in the weather and season a new game opens in)"));

if (reachableIds.length < 8) {
    console.log(yellow("  That is thin for a first session. A new player needs enough"));
    console.log(yellow("  variety in the first twenty casts to believe the game has depth."));
} else {
    console.log(green("  That is a reasonable first session."));
}
console.log("");

// --- Things nothing can currently catch ------------------------------------
const neverReachable = [];
for (const entry of store.lists.catchables) {
    let everCatchable = false;

    for (const place of store.lists.locations) {
        const requires = requirementsAt(entry, place.id) || {};
        if (Array.isArray(requires.locations) && !requires.locations.includes(place.id)) {
            continue;
        }
        const depths = Array.isArray(requires.depth) ? requires.depth : place.available_depths;
        for (const depth of depths) {
            if (place.available_depths.includes(depth)) {
                everCatchable = true;
            }
        }
    }

    if (!everCatchable) {
        neverReachable.push(entry.id);
    }
}

if (neverReachable.length > 0) {
    console.log(bold(red("Nothing can ever reach these")));
    for (const id of neverReachable) {
        console.log("  " + id);
    }
    console.log(grey("  Usually a depth no allowed location actually has."));
    console.log("");
}

console.log(grey("  Run node tools/simulate.mjs --days=360 to see what a year of this"));
console.log(grey("  content actually produces."));
console.log("");
