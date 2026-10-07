// ---------------------------------------------------------------------------
// random.js
// Small wrappers around Math.random().
//
// Everything random in the game goes through this file. That means if we ever
// want repeatable "seeded" randomness for testing, we only change it here.
// ---------------------------------------------------------------------------

/**
 * A random decimal from 0 (included) up to 1 (not included).
 * This is the one place Math.random is actually called.
 */
function randomFraction() {
    return Math.random();
}

/**
 * A random decimal between minimum and maximum.
 */
function randomBetween(minimum, maximum) {
    return minimum + (randomFraction() * (maximum - minimum));
}

/**
 * A random whole number from minimum up to and including maximum.
 */
function randomWholeNumber(minimum, maximum) {
    const span = (maximum - minimum) + 1;
    return minimum + Math.floor(randomFraction() * span);
}

/**
 * Returns true with the given probability.
 * A chance of 0.03 means "true about 3 times in 100".
 */
function chanceSucceeds(chance) {
    return randomFraction() < chance;
}

/**
 * Picks one item out of a plain list. Returns null for an empty list.
 */
function pickOneFrom(list) {
    if (!list || list.length === 0) {
        return null;
    }
    return list[randomWholeNumber(0, list.length - 1)];
}

// ---------------------------------------------------------------------------
// Marble bags (Angel, 2026-10-07)
//
// Pure luck has no memory, so it can hand a player ten lost fish in a row
// even at a 25% chance, or a thousand casts without a Sunken Chest at 1 in
// 150. A marble bag gives luck a short memory without changing any chance.
//
// Think of the dart-on-a-ruler roll every chance in the game already uses: a
// random spot from 0 up to 1, and "junk" if it lands below 1/40. A bag holds
// numbered marbles, each standing for one equal slice of that ruler. Drawing
// a marble says which slice the dart lands in (still a random spot inside
// it), and the marble stays out until the bag is empty and refilled. So in a
// bag of 16, every sixteenth of the ruler is hit exactly once per 16 draws -
// at a 25% chance, exactly 4 wins in every 16 - while each single draw is
// still as likely to land anywhere as before. The long-run odds are exactly
// the same; only the bunching up is gone.
//
// Bag size works like decks of cards in a casino: the more decks shuffled
// together, the longer luck can run one way before it evens out. A deck is
// one win's worth of marbles (4 for 25%, 150 for 1 in 150), and a bag holds
// game_config's marble_bags.decks_per_bag of them. Each kind of roll has its
// own bag, listed in marble_bags.bags; a roll with no entry there stays pure
// luck. The bags live in the save (gameState.marbleBags), so they carry over
// between sessions. Players are never told about any of this.
// ---------------------------------------------------------------------------

// The bags in use right now and their settings. Null means pure luck - the
// command line tools and a game that never called useMarbleBags.
let activeMarbleBags = null;
let activeMarbleBagConfig = null;

/**
 * Points every bagged roll at this set of bags (a save's gameState.marbleBags)
 * and these settings (game_config's marble_bags). Returns what was in use
 * before, so a practice catch can borrow its own throwaway bags and hand the
 * real ones back afterwards. Pass null to go back to pure luck.
 */
function useMarbleBags(bags, config) {
    const previous = { bags: activeMarbleBags, config: activeMarbleBagConfig };
    activeMarbleBags = bags || null;
    activeMarbleBagConfig = config || null;
    return previous;
}

/**
 * How many marbles one deck of this roll holds, or null for pure luck.
 *
 * A bag's deck_size is either a number, for a roll whose chance moves around
 * (a fish's odds, an escape chance that depends on how you played), or
 * "auto", for a roll with a set chance: one win's worth of marbles, taken
 * from the less likely side - 7% is about 1 in 14, so 14. Anything 25% or
 * more uses a deck of 4, so its bag is 16 at four decks.
 */
function marbleDeckSize(entry, chance) {
    if (!entry || entry.on === false) {
        return null;
    }
    if (typeof entry.deck_size === "number") {
        return entry.deck_size >= 1 ? Math.round(entry.deck_size) : null;
    }
    if (entry.deck_size !== "auto" || typeof chance !== "number") {
        return null;
    }
    const lessLikely = Math.min(chance, 1 - chance);
    if (lessLikely <= 0) {
        return null;
    }
    const maxDeck = typeof activeMarbleBagConfig.max_deck_size === "number"
        ? activeMarbleBagConfig.max_deck_size : 1000;
    return lessLikely >= 0.25 ? 4 : Math.min(maxDeck, Math.round(1 / lessLikely));
}

/**
 * A fresh, full bag of this many marbles. used is one hex digit per four
 * marbles, a 1 bit for each marble already drawn - small enough that every
 * bag in a save together is only a few hundred characters.
 */
function makeFullMarbleBag(size) {
    return { size: size, left: size, used: "0".repeat(Math.ceil(size / 4)) };
}

/**
 * Takes one random marble still in the bag out of it and returns its number
 * (0 up to size - 1).
 */
function drawMarble(bag) {
    let skip = randomWholeNumber(0, bag.left - 1);
    const digits = bag.used.split("");
    for (let digitIndex = 0; digitIndex < digits.length; digitIndex++) {
        let bits = parseInt(digits[digitIndex], 16);
        for (let bit = 0; bit < 4; bit++) {
            const marble = digitIndex * 4 + bit;
            if (marble >= bag.size || (bits & (1 << bit)) !== 0) {
                continue;
            }
            if (skip > 0) {
                skip -= 1;
                continue;
            }
            bits |= (1 << bit);
            digits[digitIndex] = bits.toString(16);
            bag.used = digits.join("");
            bag.left -= 1;
            return marble;
        }
    }
    // Only reachable if a save's bag was tampered with. Start it over.
    Object.assign(bag, makeFullMarbleBag(bag.size));
    return drawMarble(bag);
}

/**
 * The marble-bag version of randomFraction: a spot from 0 up to 1, drawn
 * from the named bag. bagName is a key of marble_bags.bags, optionally
 * followed by ":" and something that splits it into separate bags (one per
 * tackle box, one per weather profile). chance is only needed for an "auto"
 * bag. Falls back to plain randomFraction whenever there is no bag for it.
 */
function randomFractionFromBag(bagName, chance) {
    if (!activeMarbleBags || !activeMarbleBagConfig || activeMarbleBagConfig.on === false) {
        return randomFraction();
    }
    const baseName = bagName.split(":")[0];
    const entry = (activeMarbleBagConfig.bags || {})[baseName];
    const deckSize = marbleDeckSize(entry, chance);
    if (deckSize === null) {
        return randomFraction();
    }

    // An "auto" bag is kept per chance, so a creek's 1 in 40 junk and an
    // ocean's 1 in 80 each keep a bag of the right size and never empty
    // each other's.
    const key = entry.deck_size === "auto" ? bagName + "@" + Number(chance.toPrecision(4)) : bagName;
    const decks = typeof activeMarbleBagConfig.decks_per_bag === "number"
        ? Math.max(1, Math.round(activeMarbleBagConfig.decks_per_bag)) : 4;
    const size = deckSize * decks;

    let bag = activeMarbleBags[key];
    if (!bag || bag.size !== size || typeof bag.used !== "string" || !(bag.left > 0)) {
        bag = makeFullMarbleBag(size);
        activeMarbleBags[key] = bag;
    }
    return (drawMarble(bag) + randomFraction()) / size;
}

/**
 * The marble-bag version of chanceSucceeds - true with the given chance,
 * drawn from the named bag.
 */
function chanceSucceedsFromBag(bagName, chance) {
    if (!(chance > 0)) {
        return false;
    }
    if (chance >= 1) {
        return true;
    }
    return randomFractionFromBag(bagName, chance) < chance;
}
