// ---------------------------------------------------------------------------
// text.js
// Text and number formatting helpers, plus the "did you mean...?" spell check
// used by the validator.
// ---------------------------------------------------------------------------

/**
 * Turns 1234.5 into "1,235". Used for money.
 */
function formatMoney(amount) {
    const rounded = Math.round(amount);
    return rounded.toLocaleString("en-US");
}

/**
 * Turns 6.234 into "6.23 lb".
 */
function formatWeightInPounds(pounds) {
    return pounds.toFixed(2) + " lb";
}

/**
 * Turns "largemouth_bass" into "largemouth bass".
 * Only used when we have an ID and no proper name to show.
 */
function readableId(identifier) {
    return String(identifier).split("_").join(" ");
}

/**
 * Turns "common" into "Common".
 */
function capitaliseFirstLetter(word) {
    if (!word || word.length === 0) {
        return "";
    }
    return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Joins a list into readable English: "worm", "worm or minnow",
 * "worm, minnow or shrimp".
 *
 * Used by the filter's explanations and by the journal's hints - both of which
 * exist to tell the player something in words they would actually say.
 */
function joinWithOr(items) {
    if (items.length === 0) {
        return "nothing";
    }
    if (items.length === 1) {
        return String(items[0]);
    }

    const allButLast = items.slice(0, items.length - 1);
    const last = items[items.length - 1];
    return allButLast.join(", ") + " or " + last;
}

/**
 * The same as joinWithOr, with "and": "worm, minnow and shrimp".
 */
function joinWithAnd(items) {
    if (items.length <= 1) {
        return items.length === 1 ? String(items[0]) : "nothing";
    }
    return items.slice(0, items.length - 1).join(", ") + " and " + items[items.length - 1];
}

/**
 * Puts "a" or "an" in front of a word, whichever sounds right.
 *
 * Rarity names get shown in sentences all over the game, and "a Uncommon"
 * reads as a bug even though nothing is broken.
 */
function addArticle(word) {
    const text = String(word);
    const startsWithVowelSound = "aeiouAEIOU".indexOf(text.charAt(0)) >= 0;
    return (startsWithVowelSound ? "an " : "a ") + text;
}

/**
 * Counts how many single-character changes turn one word into another.
 *
 * Four kinds of change each count as one:
 *   - swapping two letters that are next to each other  ("wrom" -> "worm")
 *   - changing one letter                               ("worn" -> "worm")
 *   - adding a letter                                   ("wrm"  -> "worm")
 *   - removing a letter                                 ("woorm"-> "worm")
 *
 * Counting an adjacent swap as ONE change rather than two matters a great
 * deal here. Swapped letters are the single most common kind of typo, and
 * without this rule "wrom" scores as far from "worm" as a completely
 * unrelated word would, so the validator would never suggest the fix.
 *
 * (For anyone who wants the name: this is the Damerau-Levenshtein distance,
 * optimal string alignment variant. You do not need to follow the maths. It
 * fills in a grid, comparing every letter of one word against every letter of
 * the other, and each square holds the cheapest way to get that far.)
 */
function countEditsBetween(firstWord, secondWord) {
    const first = String(firstWord).toLowerCase();
    const second = String(secondWord).toLowerCase();

    // grid[row][column] = the cheapest number of changes that turns the first
    // "row" letters of one word into the first "column" letters of the other.
    const grid = [];

    for (let row = 0; row <= first.length; row++) {
        grid[row] = [];
        for (let column = 0; column <= second.length; column++) {
            grid[row][column] = 0;
        }
    }

    // Turning any word into an empty word costs one deletion per letter.
    for (let row = 0; row <= first.length; row++) {
        grid[row][0] = row;
    }
    for (let column = 0; column <= second.length; column++) {
        grid[0][column] = column;
    }

    for (let row = 1; row <= first.length; row++) {
        for (let column = 1; column <= second.length; column++) {

            const lettersMatch = first.charAt(row - 1) === second.charAt(column - 1);

            const costToSubstitute = grid[row - 1][column - 1] + (lettersMatch ? 0 : 1);
            const costToDelete = grid[row - 1][column] + 1;
            const costToInsert = grid[row][column - 1] + 1;

            let cheapest = Math.min(costToSubstitute, costToDelete, costToInsert);

            // The swap rule: are these two letters the previous two, but the
            // other way round? If so, one swap gets us here.
            const canSwap = row > 1
                && column > 1
                && first.charAt(row - 1) === second.charAt(column - 2)
                && first.charAt(row - 2) === second.charAt(column - 1);

            if (canSwap) {
                const costToSwap = grid[row - 2][column - 2] + 1;
                cheapest = Math.min(cheapest, costToSwap);
            }

            grid[row][column] = cheapest;
        }
    }

    return grid[first.length][second.length];
}

/**
 * Looks through a list of correct words and returns the closest match to a
 * misspelled one, or null if nothing is close enough to be a likely typo.
 *
 * This is what powers messages like:
 *   'rarity "commmon" is not a known rarity. Did you mean "common"?'
 */
function suggestClosestWord(misspelledWord, listOfCorrectWords) {
    let bestWord = null;
    let bestEditCount = Infinity;

    for (const correctWord of listOfCorrectWords) {
        const editCount = countEditsBetween(misspelledWord, correctWord);
        if (editCount < bestEditCount) {
            bestEditCount = editCount;
            bestWord = correctWord;
        }
    }

    // Only suggest when the words are genuinely close. Without this rule we
    // would suggest "worm" for "helicopter" and that helps nobody.
    const longestLength = Math.max(String(misspelledWord).length, bestWord ? bestWord.length : 0);
    const allowedEdits = longestLength <= 4 ? 1 : Math.floor(longestLength / 3) + 1;

    if (bestEditCount <= allowedEdits) {
        return bestWord;
    }
    return null;
}

/**
 * Does a fish's name match what the player typed into a search box?
 *
 * Capitals, spaces and punctuation are ignored, so "large mouth" finds
 * "Largemouth Bass" and "kingmackerel" finds "King Mackerel". Small typos
 * are forgiven too (Angel, 2026-10-04 - "I make frequent typos"): once you
 * have typed four letters, one wrong, missing, extra or swapped letter
 * still counts, and two once you have typed seven. So "bluegil",
 * "bleugill" and "mackeral" all still find their fish.
 *
 * The typo check compares what you typed against the start of each word in
 * the name - typing "trout" matches "Rainbow Trout" - rather than anywhere
 * in the middle, which would match nearly everything.
 */
function nameMatchesSearch(name, searchText) {
    const squash = text => String(text).toLowerCase().replace(/[^a-z0-9]/g, "");
    const typed = squash(searchText);
    if (typed === "") {
        return true;
    }

    const squashedName = squash(name);
    if (squashedName.includes(typed)) {
        return true;
    }

    const allowedEdits = typed.length >= 7 ? 2 : typed.length >= 4 ? 1 : 0;
    if (allowedEdits === 0) {
        return false;
    }

    // Where each word of the name starts, counted in the squashed name.
    const wordStarts = [];
    let position = 0;
    for (const word of String(name).toLowerCase().split(/[^a-z0-9]+/)) {
        if (word !== "") {
            wordStarts.push(position);
            position += word.length;
        }
    }

    for (const start of wordStarts) {
        // A typo can make what you typed a letter or two longer or shorter
        // than the bit of the name it is meant to be, so try a few lengths.
        for (let length = typed.length - allowedEdits; length <= typed.length + allowedEdits; length++) {
            if (length < 1 || start + length > squashedName.length) {
                continue;
            }
            if (countEditsBetween(typed, squashedName.slice(start, start + length)) <= allowedEdits) {
                return true;
            }
        }
    }

    return false;
}
