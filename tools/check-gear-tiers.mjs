// ---------------------------------------------------------------------------
// check-gear-tiers.mjs
// Checks that each tier's fish need that tier's gear.
//
// HOW TO RUN IT:
//   node tools/check-gear-tiers.mjs            the problems only
//   node tools/check-gear-tiers.mjs --all      every fish, one line each
//
// Every piece of gear names a tier (creek, river, lake or ocean), and a tackle
// box mostly hands out its own tier's gear. There are two kinds of venue:
//
//   Lake and ocean venues have outclassed_gear switched on in game_config:
//   a rod, reel or line from a lower tier loses fish there. So the question
//   is "can a player land a typical one of this fish with a rod, reel and
//   line BUILT FOR this water?" (bait, lures and rigs can come from anywhere
//   at or below it).
//
//   Creek and river venues have it switched off, so the question is "with
//   only the gear from THIS tier and the ones below it, can a player land a
//   typical one?" - and the lowest tier that can is what the fish needs.
//
// Landing a fish means:
//   - a rod that reaches one of its depths, can hold it and can feel it,
//     and a reel that fits that rod,
//   - a line that meets its min_line_lb and is quiet enough,
//   - one of the bait_tags it wants (from a bait, lure or rig),
//   - and one of the rig_tags it wants, if any (from a rig only).
// A fish that is fished differently at one venue (a "requires_at" entry,
// see requirementsAt in js/engine/filter.js) is checked with that venue's
// version of its requirements.
// "A typical one" means the top of the typical size band in game_config's
// catch.size_bands - most catches are that size or smaller.
//
// Then it flags two things:
//   NEEDS HIGHER GEAR - a common, uncommon, rare or epic fish that a player
//     cannot land with their own tier's gear. Legendary and mythic fish are
//     allowed to need gear from one tier up - they are the "come back later"
//     trophies - but not two.
//   TOO EASY - a rare or better fish at a creek or river venue that creek
//     gear alone can land, outside the creek. Not a bug, just worth a look.
//
// This is a quick check that treats each requirement on its own. It does not
// run the fight minigames - tools/simulate.mjs is the real test.
// ---------------------------------------------------------------------------

import { loadGameForTools } from "./node-environment.mjs";

const { api, dataFileProblems } = await loadGameForTools();
const { loadAllContentFiles, validateAllContent, buildContentStore, findById, requirementsAt } = api;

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

const outclassedConfig = store.gameConfig.outclassed_gear || {};
const outclassedRates = outclassedConfig.chance_per_piece_per_tier_below || {};
const ruleIsOn = (tierName) => typeof outclassedRates[tierName] === "number" && outclassedRates[tierName] > 0;
const fitTable = store.gameConfig.rod_type_fit_table || {};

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
 * Every piece of boxable gear from minRank up to maxRank.
 */
function gearInTiers(storeName, minRank, maxRank) {
    return (store.lists[storeName] || []).filter(gearItem =>
        gearItem.excluded_from_boxes !== true
        && gearItem.tier !== undefined
        && tierRank(gearItem.tier) >= minRank
        && tierRank(gearItem.tier) <= maxRank);
}

/**
 * Does this reel fit this rod? (computeSetupFitness in conditions.js.)
 */
function reelFitsRod(rod, reel) {
    if (typeof rod.type !== "string" || typeof reel.family !== "string") {
        return true;
    }
    const families = Array.isArray(rod.fits_reel_families) ? rod.fits_reel_families : fitTable[rod.type];
    return !Array.isArray(families) || families.includes(reel.family);
}

/**
 * Why this fish cannot be landed, or null if it can. The rod, reel and line
 * come from tiers minRank to maxRank; bait, lures and rigs from any tier up
 * to maxRank.
 */
function whyNotLandable(fish, location, minRank, maxRank) {
    const requires = requirementsAt(fish, location ? location.id : null) || {};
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
        for (const gearItem of gearInTiers(storeName, 0, maxRank)) {
            for (const depth of gearItem.depth_bonus || []) {
                bonusDepths.add(depth);
            }
        }
    }

    // A rod that reaches one of its depths, holds it, will bother with it,
    // and has a reel to go with it.
    const reels = gearInTiers("reels", minRank, maxRank);
    const rods = gearInTiers("rods", minRank, maxRank).filter(rod =>
        (rod.depth_reach || []).concat(Array.from(bonusDepths)).some(depth => fishDepths.includes(depth))
        && (typeof rod.max_fish_lb !== "number" || rod.max_fish_lb >= size)
        && (typeof rod.min_fish_lb !== "number" || !fish.size_lb || fish.size_lb.max >= rod.min_fish_lb));
    if (rods.length === 0) {
        return "rod";
    }
    if (!rods.some(rod => reels.some(reel => reelFitsRod(rod, reel)))) {
        return "reel";
    }

    // The best line strength boost any rig at this tier gives.
    let rigBonus = 0;
    for (const rig of gearInTiers("rigs", 0, maxRank)) {
        if (typeof rig.line_strength_bonus_lb === "number" && rig.line_strength_bonus_lb > rigBonus) {
            rigBonus = rig.line_strength_bonus_lb;
        }
    }

    const lines = gearInTiers("lines", minRank, maxRank).filter(line => {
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
            for (const gearItem of gearInTiers(storeName, 0, maxRank)) {
                for (const tag of gearItem.tags || []) {
                    tags.add(tag);
                }
            }
        }
        if (!requires.bait_tags.some(tag => tags.has(tag))) {
            return "bait";
        }
    }

    // Rig tags only count when they are on a rig.
    if (Array.isArray(requires.rig_tags) && requires.rig_tags.length > 0) {
        const rigTags = new Set();
        for (const rig of gearInTiers("rigs", 0, maxRank)) {
            for (const tag of rig.tags || []) {
                rigTags.add(tag);
            }
        }
        if (!requires.rig_tags.some(tag => rigTags.has(tag))) {
            return "rig";
        }
    }

    return null;
}

/**
 * The lowest gear tier that can land this fish here, and what stopped each
 * tier below it. At a venue with outclassed_gear on, the rod, reel and line
 * must be built for this water or better, so the search starts at the
 * venue's own tier.
 */
function lowestLandingTier(fish, location) {
    const ownRank = tierRank(location.tier);
    const minRank = ruleIsOn(location.tier) ? ownRank : 0;
    const blockers = [];
    for (let rank = minRank; rank < tierLadder.length; rank++) {
        const problem = whyNotLandable(fish, location, minRank, rank);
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
        } else if (ownRank > 0 && !ruleIsOn(location.tier) && result.rank === 0
            && rarityRankOf >= rarityLadder.indexOf("rare")) {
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

console.log("TOO EASY (" + tooEasy.length + ") - rare or better at a river venue, but creek gear lands it:");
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
console.log("What each tier's venues ask for:");
for (const tierName of tierLadder) {
    const c = counts[tierName];
    if (ruleIsOn(tierName)) {
        console.log("  " + tierName.padEnd(8) + "gear from a lower tier loses "
            + Math.round(outclassedRates[tierName] * 100) + "% of fish per piece, per tier below ("
            + c.total + " fish)");
    } else {
        console.log("  " + tierName.padEnd(8) + c.needsOwn + " of " + c.total + " fish need exactly this tier's gear");
    }
}
console.log("");
