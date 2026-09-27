// ---------------------------------------------------------------------------
// check-gear-tiers.mjs
// Checks that each tier's fish need that tier's gear.
//
// HOW TO RUN IT:
//   node tools/check-gear-tiers.mjs            the problems only
//   node tools/check-gear-tiers.mjs --all      every fish, one line each
//
// Every piece of gear names a tier (creek, river, lake or ocean), and a tackle
// box mostly hands out its own tier's gear. So the question this answers is:
// "with only the gear from THIS tier and the ones below it, can a player land
// a typical one of this fish?"
//
// For every fish it works out the LOWEST gear tier that can:
//   - reach one of its depths with a rod that can also hold it,
//   - hold it on a line that meets its min_line_lb and is quiet enough,
//   - offer one of the bait_tags it wants (from a bait, lure or rig).
// "A typical one" means the top of the typical size band in game_config's
// catch.size_bands - most catches are that size or smaller.
//
// Then it flags two things:
//   NEEDS HIGHER GEAR - a common, uncommon, rare or epic fish that a player
//     cannot land with their own tier's gear. Legendary and mythic fish are
//     allowed to need gear from one tier up - they are the "come back later"
//     trophies - but not two.
//   TOO EASY - a rare or better fish that creek gear alone can land, outside
//     the creek. Not a bug, just worth a look.
//
// This is a quick check that treats each requirement on its own. It does not
// run the fight minigames - tools/simulate.mjs is the real test.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const { loadAllContentFiles, validateAllContent, buildContentStore, findById } = api;

const showAll = process.argv.includes("--all");

const loadResult = loadAllContentFiles();
const validation = validateAllContent(loadResult.rawFiles,
    dataFileProblems.concat(loadResult.loadProblems));
const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);

const tierLadder = store.vocabulary.location_tiers;
const rarityLadder = store.vocabulary.rarities;
const sizeBands = (store.gameConfig.catch || {}).size_bands || [];
const typicalBand = sizeBands.find(band => band.id === "typical");
const TYPICAL_FRACTION = typicalBand ? typicalBand.max_fraction : 0.45;
const LINE_MULTIPLE = ((store.gameConfig.fight || {}).heavy_fish_line_multiple) || 2;

const tierRank = (tierName) => tierLadder.indexOf(tierName);

// ---- Gear with no tier ------------------------------------------------------

const gearStores = ["rods", "reels", "lines", "baits", "lures", "rigs"];
const untagged = [];
for (const storeName of gearStores) {
    for (const gearItem of store.lists[storeName] || []) {
        if (gearItem.tier === undefined && gearItem.excluded_from_boxes !== true) {
            untagged.push(storeName + ": " + gearItem.id);
        }
    }
}

/**
 * Every piece of boxable gear from this tier and every tier below it.
 */
function gearUpToTier(storeName, maxRank) {
    return (store.lists[storeName] || []).filter(gearItem =>
        gearItem.excluded_from_boxes !== true
        && gearItem.tier !== undefined
        && tierRank(gearItem.tier) <= maxRank);
}

/**
 * Why this fish cannot be landed with gear up to this tier, or null if it can.
 */
function whyNotLandable(fish, maxRank, location) {
    const requires = fish.requires || {};
    const size = fish.size_lb
        ? fish.size_lb.min + TYPICAL_FRACTION * (fish.size_lb.max - fish.size_lb.min)
        : 0;

    const offered = location && Array.isArray(location.available_depths)
        ? location.available_depths
        : ["shallow", "mid", "deep"];
    const fishDepths = (Array.isArray(requires.depth) ? requires.depth : offered)
        .filter(depth => offered.includes(depth));

    // A lure or rig with a depth_bonus opens up a depth the rod can't reach
    // on its own (see findReachableDepths in js/engine/conditions.js).
    const bonusDepths = new Set();
    for (const storeName of ["lures", "rigs"]) {
        for (const gearItem of gearUpToTier(storeName, maxRank)) {
            for (const depth of gearItem.depth_bonus || []) {
                bonusDepths.add(depth);
            }
        }
    }

    // A rod that reaches one of its depths, holds it, and will bother with it.
    const rods = gearUpToTier("rods", maxRank).filter(rod =>
        (rod.depth_reach || []).concat(Array.from(bonusDepths)).some(depth => fishDepths.includes(depth))
        && (typeof rod.max_fish_lb !== "number" || rod.max_fish_lb >= size)
        && (typeof rod.min_fish_lb !== "number" || !fish.size_lb || fish.size_lb.max >= rod.min_fish_lb));
    if (rods.length === 0) {
        return "rod";
    }

    // The best line strength boost any rig at this tier gives.
    let rigBonus = 0;
    for (const rig of gearUpToTier("rigs", maxRank)) {
        if (typeof rig.line_strength_bonus_lb === "number" && rig.line_strength_bonus_lb > rigBonus) {
            rigBonus = rig.line_strength_bonus_lb;
        }
    }

    const lines = gearUpToTier("lines", maxRank).filter(line => {
        const strength = line.strength_lb + rigBonus;
        if (typeof requires.min_line_lb === "number" && strength < requires.min_line_lb) {
            return false;
        }
        if (strength * LINE_MULTIPLE < size) {
            return false;
        }
        if (typeof requires.max_line_visibility === "number" && line.visibility > requires.max_line_visibility) {
            return false;
        }
        return true;
    });
    if (lines.length === 0) {
        return "line";
    }

    if (Array.isArray(requires.bait_tags) && requires.bait_tags.length > 0) {
        const tags = new Set();
        for (const storeName of ["baits", "lures", "rigs"]) {
            for (const gearItem of gearUpToTier(storeName, maxRank)) {
                for (const tag of gearItem.tags || []) {
                    tags.add(tag);
                }
            }
        }
        if (!requires.bait_tags.some(tag => tags.has(tag))) {
            return "bait";
        }
    }

    return null;
}

/**
 * The lowest gear tier that can land this fish, and what stopped each tier
 * below it.
 */
function lowestLandingTier(fish, location) {
    const blockers = [];
    for (let rank = 0; rank < tierLadder.length; rank++) {
        const problem = whyNotLandable(fish, rank, location);
        if (problem === null) {
            return { rank: rank, blockers: blockers };
        }
        blockers.push(tierLadder[rank] + " " + problem);
    }
    return { rank: tierLadder.length, blockers: blockers };
}

// ---- Walk every fish at every location --------------------------------------

const fish = store.lists.catchables.filter(entry => entry.type === "fish");
const needsHigher = [];
const tooEasy = [];
const everyLine = [];

for (const location of store.lists.locations) {
    const ownRank = tierRank(location.tier);

    for (const entry of fish) {
        const places = (entry.requires || {}).locations;
        if (Array.isArray(places) && !places.includes(location.id)) {
            continue;
        }

        const result = lowestLandingTier(entry, location);
        const rarityRankOf = rarityLadder.indexOf(entry.rarity);
        const isTrophy = rarityRankOf >= rarityLadder.indexOf("legendary");
        const allowedRank = isTrophy ? ownRank + 1 : ownRank;
        const needs = result.rank < tierLadder.length ? tierLadder[result.rank] : "nothing in the game";

        const row = {
            location: location.name,
            tier: location.tier,
            fish: entry.name,
            rarity: entry.rarity,
            needs: needs,
            blockers: result.blockers
        };
        everyLine.push(row);

        if (result.rank > allowedRank) {
            needsHigher.push(row);
        } else if (ownRank > 0 && result.rank === 0 && rarityRankOf >= rarityLadder.indexOf("rare")) {
            tooEasy.push(row);
        }
    }
}

// ---- Report -----------------------------------------------------------------

function printRow(row) {
    const why = row.blockers.length > 0 ? "  (" + row.blockers.join(", ") + ")" : "";
    console.log("  " + row.location.padEnd(24) + row.fish.padEnd(28) + row.rarity.padEnd(11)
        + "needs " + row.needs + " gear" + why);
}

console.log("");
console.log("Fish Happens - gear tier check");
console.log("");

if (untagged.length > 0) {
    console.log("Gear with no tier (it can come out of any tier's box):");
    for (const line of untagged) {
        console.log("  " + line);
    }
    console.log("");
}

if (showAll) {
    console.log("Every fish at every location:");
    for (const row of everyLine) {
        printRow(row);
    }
    console.log("");
}

console.log("NEEDS HIGHER GEAR (" + needsHigher.length + ") - a player can't land a typical one with their own tier's gear:");
for (const row of needsHigher) {
    printRow(row);
}
console.log("");

console.log("TOO EASY (" + tooEasy.length + ") - rare or better, but creek gear lands it:");
for (const row of tooEasy) {
    printRow(row);
}
console.log("");

const counts = {};
for (const tierName of tierLadder) {
    counts[tierName] = { total: 0, needsOwn: 0 };
}
for (const row of everyLine) {
    counts[row.tier].total += 1;
    if (row.needs === row.tier) {
        counts[row.tier].needsOwn += 1;
    }
}
console.log("How many fish at each tier's venues need exactly that tier's gear:");
for (const tierName of tierLadder) {
    const c = counts[tierName];
    console.log("  " + tierName.padEnd(8) + c.needsOwn + " of " + c.total);
}
console.log("");
