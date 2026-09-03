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
export function randomFraction() {
    return Math.random();
}

/**
 * A random decimal between minimum and maximum.
 */
export function randomBetween(minimum, maximum) {
    return minimum + (randomFraction() * (maximum - minimum));
}

/**
 * A random whole number from minimum up to and including maximum.
 */
export function randomWholeNumber(minimum, maximum) {
    const span = (maximum - minimum) + 1;
    return minimum + Math.floor(randomFraction() * span);
}

/**
 * Returns true with the given probability.
 * A chance of 0.03 means "true about 3 times in 100".
 */
export function chanceSucceeds(chance) {
    return randomFraction() < chance;
}

/**
 * Picks one item out of a plain list. Returns null for an empty list.
 */
export function pickOneFrom(list) {
    if (!list || list.length === 0) {
        return null;
    }
    return list[randomWholeNumber(0, list.length - 1)];
}
