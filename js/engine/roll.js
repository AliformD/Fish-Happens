// ---------------------------------------------------------------------------
// roll.js
// Steps 4 and 5 of the catch engine: pick the winner, then roll its size.
// ---------------------------------------------------------------------------

/**
 * STEP 4 OF THE CATCH ENGINE - the weighted roll.
 *
 * Imagine laying every survivor end to end on a ruler, each taking up as much
 * space as its final weight. Then throw a dart at the ruler. Whichever entry
 * the dart lands on is the catch.
 *
 * A common fish with weight 100 takes up a lot of ruler. A legendary with
 * weight 0.6 takes up a sliver. Both are possible on every single cast, which
 * is the "one more cast" pillar in design spec section 1.
 *
 * bagName (optional) throws the dart from that marble bag instead of pure
 * luck (see js/util/random.js). The ruler is then laid out biggest share
 * first, so the bag's slices line up with rarity: the commons share the
 * start of the ruler and the rare ones its far end, and each gets its fair
 * turn. The odds of every entry are exactly the same either way.
 */
function pickWeightedEntry(weightedList, totalWeight, bagName) {
    if (weightedList.length === 0) {
        return null;
    }

    const ruler = bagName
        ? weightedList.slice().sort((first, second) => second.finalWeight - first.finalWeight)
        : weightedList;
    const dartPosition = (bagName ? randomFractionFromBag(bagName) : randomFraction()) * totalWeight;

    let runningTotal = 0;
    for (const item of ruler) {
        runningTotal += item.finalWeight;
        if (dartPosition < runningTotal) {
            return item.catchable;
        }
    }

    // Floating point arithmetic can very occasionally leave the dart a hair
    // past the end of the ruler. Landing on the last entry is correct there.
    return ruler[ruler.length - 1].catchable;
}

/**
 * STEP 5 OF THE CATCH ENGINE - roll the size (roadmap 2, phase 22).
 *
 * A species' size_lb.max is its reference maximum - the biggest that species
 * is known to get. It never changes. A roll picks a BAND first (typical,
 * solid, big, huge, giant - each further from the minimum than the last),
 * heavily favouring the first one, then rolls a size evenly somewhere inside
 * whichever band came up. Every fish uses the same bands; only the pounds
 * they translate to differ, since a band is a fraction of that species' own
 * min-max span.
 *
 * Landing in the top band earns one more roll of the dice - see
 * rollEscalation() below - which is what makes a genuine world record
 * possible without making it common.
 */

/**
 * Picks one size band by weight - the same "dart on a ruler" idea
 * pickWeightedEntry uses for picking which fish bites, just applied to which
 * slice of ITS size range this particular catch falls into.
 *
 * boostFactor scales every band's odds except the first, so a future bonus
 * (familiarity, venue mastery, a mounted trophy) can lean a roll toward
 * something bigger just by handing in a number above 1 - nothing else about
 * this function has to change for that to work.
 */
function pickSizeBand(sizeBands, boostFactor) {
    const weights = sizeBands.map(function (band, index) {
        const baseWeight = typeof band.odds_weight === "number" ? band.odds_weight : 0;
        return index === 0 ? baseWeight : baseWeight * boostFactor;
    });

    const totalWeight = weights.reduce(function (sum, weight) { return sum + weight; }, 0);
    if (totalWeight <= 0) {
        return sizeBands[0];
    }

    const dartPosition = randomFractionFromBag("size_band") * totalWeight;
    let runningTotal = 0;
    for (let index = 0; index < sizeBands.length; index++) {
        runningTotal += weights[index];
        if (dartPosition < runningTotal) {
            return sizeBands[index];
        }
    }
    return sizeBands[sizeBands.length - 1];
}

/**
 * The top band's follow-up roll. Usually nothing - the size stands as
 * rolled, somewhere in [floorFraction, ceilingFraction]. On a success, that
 * same-width window slides one step further out and the dice is rolled
 * again. Each extra link is exactly as unlikely as the last, so a chain long
 * enough to push the final size past 1.0 - beyond the species' known
 * maximum, a world record - is possible but genuinely rare, not just "a
 * slightly bigger roll".
 *
 * Returns { fractionOfRange, escalationLinks }. escalationLinks is how many
 * times the dice came up in the roll's favour - 0 means it never left the
 * band it started in.
 *
 * maxLinks is the ceiling on that chain. At any sane chance it is never
 * reached in practice, but it is the number that decides how far past its
 * known maximum the biggest possible fish in the game can go - so it lives in
 * game_config.json as catch.max_escalation_links rather than in here. It also
 * stops a chance of 1 looping forever. (Roadmap 3, phase 35.)
 */
function rollEscalation(floorFraction, ceilingFraction, chance, maxLinks) {
    const windowWidth = ceilingFraction - floorFraction;
    let windowFloor = floorFraction;
    let windowCeiling = ceilingFraction;
    let linkCount = 0;

    const linkLimit = typeof maxLinks === "number" ? maxLinks : 8;

    while (linkCount < linkLimit && chanceSucceedsFromBag("world_record", chance)) {
        linkCount += 1;
        windowFloor = windowCeiling;
        windowCeiling = windowFloor + (windowWidth > 0 ? windowWidth : 0.01);
    }

    return {
        fractionOfRange: randomBetween(windowFloor, windowCeiling),
        escalationLinks: linkCount
    };
}

/**
 * Rolls one catch's size.
 *
 * rollModifiers is optional - {} or omitted means "no change". Later phases
 * (familiarity, venue mastery, a mounted trophy) hand in
 * { sizeBandBoost: <number above 1> } to lean the roll toward a bigger band;
 * this function does not otherwise need to change for that to work.
 *
 * Returns { sizeInPounds, isTrophy, isWorldRecord, fractionOfRange, bandId }.
 * An entry with no size_lb block (junk, usually) comes back with a null size.
 * isTrophy is true for the top band or better - a world record is always
 * also a trophy, which is what lets the existing Trophy tag and sound keep
 * working unchanged for both.
 */
function rollSize(catchable, catchConfig, rollModifiers) {
    const sizeRange = catchable.size_lb;

    if (!sizeRange || typeof sizeRange.min !== "number" || typeof sizeRange.max !== "number") {
        return { sizeInPounds: null, isTrophy: false, isWorldRecord: false, fractionOfRange: 0, bandId: null };
    }

    const sizeBands = (Array.isArray(catchConfig.size_bands) && catchConfig.size_bands.length > 0)
        ? catchConfig.size_bands
        : null;
    const escalationChance = typeof catchConfig.size_escalation_chance === "number"
        ? catchConfig.size_escalation_chance : 0.12;
    const maxEscalationLinks = typeof catchConfig.max_escalation_links === "number"
        ? catchConfig.max_escalation_links : 8;
    const boostFactor = (rollModifiers && typeof rollModifiers.sizeBandBoost === "number")
        ? rollModifiers.sizeBandBoost : 1;

    let fractionOfRange;
    let bandId = null;
    let isWorldRecord = false;

    if (!sizeBands) {
        // No bands configured at all - a crash-proof fallback, not the real
        // shape of the roll. A plain, unskewed roll across the whole range.
        fractionOfRange = randomFraction();
    } else {
        const chosenBand = pickSizeBand(sizeBands, boostFactor);
        const bandIndex = sizeBands.indexOf(chosenBand);
        const bandFloor = bandIndex === 0 ? 0 : sizeBands[bandIndex - 1].max_fraction;
        const bandCeiling = chosenBand.max_fraction;
        const isTopBand = bandIndex === sizeBands.length - 1;

        if (isTopBand) {
            const escalation = rollEscalation(bandFloor, bandCeiling, escalationChance,
                maxEscalationLinks);
            fractionOfRange = escalation.fractionOfRange;
            isWorldRecord = escalation.escalationLinks > 0;
        } else {
            fractionOfRange = randomBetween(bandFloor, bandCeiling);
        }
        bandId = chosenBand.id;
    }

    const span = sizeRange.max - sizeRange.min;
    const sizeInPounds = sizeRange.min + (fractionOfRange * span);

    const isTrophy = sizeBands !== null
        && (bandId === sizeBands[sizeBands.length - 1].id || isWorldRecord);

    return {
        sizeInPounds: sizeInPounds,
        isTrophy: isTrophy,
        isWorldRecord: isWorldRecord,
        fractionOfRange: fractionOfRange,
        bandId: bandId
    };
}
