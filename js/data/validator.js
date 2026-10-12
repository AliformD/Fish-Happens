// ---------------------------------------------------------------------------
// validator.js
// Checks every loaded content file and produces a readable list of problems.
//
// The design spec calls this a core feature rather than a nicety, and it is
// written that way. Every message names the file, the entry, the field, and
// says in plain words what to do about it. Where a value looks like a typo,
// it suggests the word you probably meant.
//
// THREE SEVERITY LEVELS:
//   error   - the game cannot use this entry. It is skipped.
//   warning - the entry loads, but it will probably not behave as intended.
//   note    - almost certainly fine, but worth a glance (usually a stray field).
// ---------------------------------------------------------------------------

// If game_config.json itself is broken we still need words to check against,
// so these are the fallbacks. They match the vocabulary block in game_config.
const FALLBACK_VOCABULARY = {
    types: ["fish", "junk", "special"],
    rarities: ["common", "uncommon", "rare", "epic", "legendary", "mythic"],
    depths: ["shallow", "mid", "deep"],
    time_bands: ["dawn", "day", "dusk", "night"],
    weather_states: ["clear", "cloudy", "rain", "storm", "fog"],
    seasons: ["spring", "summer", "fall", "winter"],
    water_types: ["freshwater", "saltwater", "brackish"],
    inventory_stores: ["gear", "bait", "livewell", "display_creek", "display_river", "display_lake", "display_ocean"],

    // The gear category words. These matter here more than most: gear is
    // checked against them, so a game_config.json that failed to load would
    // otherwise turn every rod, reel and line in the game into an error.
    rod_powers: ["ultralight", "light", "medium_light", "medium", "medium_heavy", "heavy", "extra_heavy"],
    rod_actions: ["slow", "moderate", "moderate_fast", "fast", "extra_fast"],
    reel_families: ["spincast", "spinning", "baitcast", "conventional", "electric"],
    line_materials: ["monofilament", "copolymer", "fluorocarbon", "braid", "wire"]
};

/**
 * Collects problems as we go. Keeping this in one small object means every
 * message comes out in the same shape, which is what lets the startup screen
 * group and sort them.
 */
/**
 * Turns an internal store name into something worth reading in an error.
 * "weatherProfiles" is what the code calls it; "weather profile" is what you
 * called it when you wrote the file.
 */
function describeReferenceTarget(storeName) {
    const friendly = {
        locations: "location",
        weatherProfiles: "weather profile",
        rods: "rod",
        reels: "reel",
        lines: "line",
        baits: "bait",
        lures: "lure",
        rigs: "rig",
        allGear: "piece of gear",
        catchables: "catchable",
        tackleboxes: "tackle box"
    };
    return friendly[storeName] || storeName;
}

function createProblemList() {
    const problems = [];

    function add(severity, fileName, entryLabel, fieldPath, message, suggestion) {
        problems.push({
            severity: severity,
            fileName: fileName,
            entryLabel: entryLabel,
            fieldPath: fieldPath || "",
            message: message,
            suggestion: suggestion || ""
        });
    }

    return {
        problems: problems,
        error:   (f, e, p, m, s) => add("error", f, e, p, m, s),
        warning: (f, e, p, m, s) => add("warning", f, e, p, m, s),
        note:    (f, e, p, m, s) => add("note", f, e, p, m, s)
    };
}

/**
 * Works out a human label for an entry so error messages can point at it.
 */
function labelForEntry(entry, indexInFile) {
    if (entry && typeof entry.id === "string" && entry.id.length > 0) {
        return entry.id;
    }
    // Entry number is 1-based because that is how a person counts.
    return "entry number " + (indexInFile + 1) + " (it has no id yet)";
}

function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

// ---------------------------------------------------------------------------
// Checking one field value against one rule
// ---------------------------------------------------------------------------

function checkFieldValue(report, context, fileName, entryLabel, fieldPath, value, rule) {

    switch (rule.kind) {

        case "identifier": {
            if (typeof value !== "string" || value.length === 0) {
                report.error(fileName, entryLabel, fieldPath,
                    "An id must be a piece of text in quotes, for example \"largemouth_bass\".");
                return;
            }
            if (!/^[a-z0-9_]+$/.test(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "The id \"" + value + "\" can only use lower case letters, numbers and underscores."
                    + " No spaces, capitals or dashes. Try \"" + value.toLowerCase().replace(/[^a-z0-9]+/g, "_") + "\".");
            }
            return;
        }

        case "text": {
            if (typeof value !== "string" || value.trim().length === 0) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be text inside quotes, and it cannot be empty.");
            }
            return;
        }

        case "number": {
            if (typeof value !== "number" || !isFinite(value)) {
                const looksLikeQuotedNumber = typeof value === "string" && value.trim() !== "" && isFinite(Number(value));
                report.error(fileName, entryLabel, fieldPath,
                    looksLikeQuotedNumber
                        ? "This is a number wrapped in quotes. Remove the quotes: write " + value + " not \"" + value + "\"."
                        : "This needs to be a plain number, for example 12 or 0.5.");
                return;
            }
            if (rule.minimum !== undefined && value < rule.minimum) {
                report.error(fileName, entryLabel, fieldPath,
                    "The value " + value + " is below the lowest allowed value of " + rule.minimum + ".");
            }
            if (rule.maximum !== undefined && value > rule.maximum) {
                report.error(fileName, entryLabel, fieldPath,
                    "The value " + value + " is above the highest allowed value of " + rule.maximum + ".");
            }
            return;
        }

        case "boolean": {
            if (typeof value !== "boolean") {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be true or false, with no quotes around it.");
            }
            return;
        }

        case "rarity":
        case "word": {
            const allowedWords = rule.kind === "rarity"
                ? context.vocabulary.rarities
                : (context.vocabulary[rule.vocabulary] || []);

            if (typeof value !== "string") {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be one of these words in quotes: " + allowedWords.join(", ") + ".");
                return;
            }
            if (!allowedWords.includes(value)) {
                const suggestion = suggestClosestWord(value, allowedWords);
                report.error(fileName, entryLabel, fieldPath,
                    "\"" + value + "\" is not one of the allowed words. Allowed: " + allowedWords.join(", ") + ".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
            return;
        }

        case "wordList": {
            const allowedWords = context.vocabulary[rule.vocabulary] || [];
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a list in square brackets, for example [\"" + (allowedWords[0] || "value") + "\"].");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (typeof item !== "string" || !allowedWords.includes(item)) {
                    const suggestion = typeof item === "string" ? suggestClosestWord(item, allowedWords) : null;
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "\"" + item + "\" is not allowed here. Allowed: " + allowedWords.join(", ") + ".",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                }
            });
            return;
        }

        case "textList": {
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a list in square brackets, for example [\"worm\", \"insect\"].");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (typeof item !== "string") {
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "Every item in this list needs to be text in quotes.");
                }
            });
            return;
        }

        case "id": {
            const knownIdsForField = context.idsByStore[rule.references] || [];
            if (typeof value !== "string") {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be the id of a " + describeReferenceTarget(rule.references)
                    + ", in quotes - for example \"" + (knownIdsForField[0] || "some_id") + "\".");
                return;
            }
            if (!knownIdsForField.includes(value)) {
                const suggestion = suggestClosestWord(value, knownIdsForField);
                report.error(fileName, entryLabel, fieldPath,
                    "There is no " + describeReferenceTarget(rule.references) + " with the id \"" + value + "\".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
            return;
        }

        // One id, or a list of ids where any one will do - a perfect_setup
        // field. rule.references can name several stores ("a bait or a
        // lure"). (Angel, 2026-10-04.)
        case "oneOrMoreIds": {
            const storeNames = Array.isArray(rule.references) ? rule.references : [rule.references];
            const knownIds = [];
            for (const storeName of storeNames) {
                knownIds.push(...(context.idsByStore[storeName] || []));
            }
            const describe = storeNames.map(describeReferenceTarget).join(" or ");
            const items = Array.isArray(value) ? value : [value];
            if (items.length === 0) {
                report.error(fileName, entryLabel, fieldPath,
                    "This list is empty. Name at least one " + describe + ", or remove the field.");
                return;
            }
            items.forEach(function (item) {
                if (typeof item !== "string") {
                    report.error(fileName, entryLabel, fieldPath,
                        "This needs to be the id of a " + describe + " in quotes, or a list of them in"
                        + " square brackets - for example \"" + (knownIds[0] || "some_id") + "\".");
                    return;
                }
                if (!knownIds.includes(item)) {
                    const suggestion = suggestClosestWord(item, knownIds);
                    report.error(fileName, entryLabel, fieldPath,
                        "There is no " + describe + " with the id \"" + item + "\".",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                }
            });
            return;
        }

        // One word, or a list of words where any one will do.
        case "oneOrMoreWords": {
            const items = Array.isArray(value) ? value : [value];
            checkFieldValue(report, context, fileName, entryLabel, fieldPath, items,
                { kind: "wordList", vocabulary: rule.vocabulary });
            return;
        }

        case "numberMapOfRanges": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to look like { \"rain\": { \"min\": 1, \"max\": 2 } }.");
                return;
            }
            const allowedRangeKeys = rule.vocabulary ? (context.vocabulary[rule.vocabulary] || []) : null;
            for (const keyName of Object.keys(value)) {
                if (allowedRangeKeys && !allowedRangeKeys.includes(keyName)) {
                    const suggestion = suggestClosestWord(keyName, allowedRangeKeys);
                    report.error(fileName, entryLabel, fieldPath + "." + keyName,
                        "\"" + keyName + "\" is not one of the allowed names here. Allowed: "
                        + allowedRangeKeys.join(", ") + ".",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                    continue;
                }
                checkFieldValue(report, context, fileName, entryLabel,
                    fieldPath + "." + keyName, value[keyName], { kind: "range" });
            }
            return;
        }

        case "idList": {
            const knownIds = context.idsByStore[rule.references] || [];
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a list of ids in square brackets, for example [\"" + (knownIds[0] || "some_id") + "\"].");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (typeof item !== "string") {
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "Every item in this list needs to be an id in quotes.");
                    return;
                }
                if (!knownIds.includes(item)) {
                    const suggestion = suggestClosestWord(item, knownIds);
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "There is no " + describeReferenceTarget(rule.references) + " with the id \"" + item + "\"."
                        + " This entry will never be reachable until that is fixed.",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                }
            });
            return;
        }

        case "baitTagList": {
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a list of tags in square brackets, for example [\"worm\", \"minnow\"].");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (typeof item !== "string") {
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "Every bait tag needs to be text in quotes.");
                    return;
                }
                // Not an error: you are allowed to write a tag before the bait
                // that carries it exists. But it is worth flagging, because a
                // misspelled tag makes a fish silently uncatchable forever.
                if (!context.allKnownTags.includes(item)) {
                    const suggestion = suggestClosestWord(item, context.allKnownTags);
                    report.warning(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "No bait, lure or rig currently has the tag \"" + item + "\","
                        + " so nothing you own can catch this yet.",
                        suggestion
                            ? "Did you mean \"" + suggestion + "\"? If not, add the tag to a bait or lure."
                            : "Add this tag to a bait or lure, or remove it here.");
                }
            });
            return;
        }

        case "rigTagList": {
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a list of rig tags in square brackets, for example [\"bottom\", \"float\"].");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (typeof item !== "string") {
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "Every rig tag needs to be text in quotes.");
                    return;
                }
                // Same reasoning as baitTagList: a misspelled rig tag makes a
                // fish silently uncatchable, so it is worth a warning.
                if (!context.allRigTags.includes(item)) {
                    const suggestion = suggestClosestWord(item, context.allRigTags);
                    report.warning(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "No rig currently has the tag \"" + item + "\","
                        + " so nothing you own can catch this yet.",
                        suggestion
                            ? "Did you mean \"" + suggestion + "\"? If not, add the tag to a rig."
                            : "Add this tag to a rig in rigs.json, or remove it here.");
                }
            });
            return;
        }

        case "requiresByLocation": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a block inside curly brackets, with a location id for each"
                    + " place this fish is fished differently, for example"
                    + " { \"river_bend\": { \"rig_tags\": [\"bottom\"] } }.");
                return;
            }
            const knownLocations = context.idsByStore.locations || [];
            for (const locationId of Object.keys(value)) {
                if (locationId.startsWith("_")) {
                    continue;
                }
                if (!knownLocations.includes(locationId)) {
                    const suggestion = suggestClosestWord(locationId, knownLocations);
                    report.error(fileName, entryLabel, fieldPath + "." + locationId,
                        "\"" + locationId + "\" is not a location in locations.json.",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                    continue;
                }
                if (!isPlainObject(value[locationId])) {
                    report.error(fileName, entryLabel, fieldPath + "." + locationId,
                        "This needs to be a block inside curly brackets listing what is different there.");
                    continue;
                }
                // Where a fish lives is the one thing a place can't change -
                // requirementsAt skips it - so say so plainly rather than
                // with the general "unknown field" note.
                const changes = Object.assign({}, value[locationId]);
                if (changes.locations !== undefined) {
                    report.warning(fileName, entryLabel, fieldPath + "." + locationId + ".locations",
                        "Where a fish lives can't be changed for one place, so this is ignored.",
                        "List every place it lives in requires.locations instead.");
                    delete changes.locations;
                }
                checkFieldsAgainstRules(report, context, fileName, entryLabel, changes,
                    rule.nestedFields, fieldPath + "." + locationId + ".");
            }
            return;
        }

        case "range": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to look like { \"min\": 1.0, \"max\": 8.0 }.");
                return;
            }
            if (typeof value.min !== "number" || typeof value.max !== "number") {
                report.error(fileName, entryLabel, fieldPath,
                    "Both \"min\" and \"max\" need to be plain numbers, for example { \"min\": 1.0, \"max\": 8.0 }.");
                return;
            }
            if (value.min > value.max) {
                report.error(fileName, entryLabel, fieldPath,
                    "The minimum (" + value.min + ") is larger than the maximum (" + value.max + ")."
                    + " These two are probably the wrong way round.");
            }
            return;
        }

        case "numberMap": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to look like { \"fish\": 1.2, \"junk\": 0.7 }.");
                return;
            }
            const allowedKeys = rule.vocabulary ? (context.vocabulary[rule.vocabulary] || []) : null;
            for (const keyName of Object.keys(value)) {
                if (typeof value[keyName] !== "number" || !isFinite(value[keyName])) {
                    report.error(fileName, entryLabel, fieldPath + "." + keyName,
                        "This needs to be a plain number, for example 1.5.");
                }
                if (allowedKeys && !allowedKeys.includes(keyName)) {
                    const suggestion = suggestClosestWord(keyName, allowedKeys);
                    report.error(fileName, entryLabel, fieldPath + "." + keyName,
                        "\"" + keyName + "\" is not one of the allowed names here. Allowed: " + allowedKeys.join(", ") + ".",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                }
            }
            return;
        }

        case "object": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath, "This needs to be a block inside curly brackets.");
            }
            return;
        }

        case "objectOrNull": {
            if (value !== null && !isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be either null, or a block inside curly brackets.");
            }
            return;
        }

        case "objectList": {
            if (!Array.isArray(value)) {
                report.error(fileName, entryLabel, fieldPath, "This needs to be a list in square brackets.");
                return;
            }
            value.forEach(function (item, itemIndex) {
                if (!isPlainObject(item)) {
                    report.error(fileName, entryLabel, fieldPath + "[" + itemIndex + "]",
                        "Every item in this list needs to be a block inside curly brackets.");
                }
            });
            return;
        }

        case "nested": {
            if (!isPlainObject(value)) {
                report.error(fileName, entryLabel, fieldPath,
                    "This needs to be a block inside curly brackets. Use {} if there are no restrictions.");
                return;
            }
            checkFieldsAgainstRules(report, context, fileName, entryLabel, value, rule.nestedFields, fieldPath + ".");
            return;
        }

        default: {
            // A schema referenced a kind we have not written a check for.
            // That is a code bug rather than a content bug, so say so clearly.
            report.warning(fileName, entryLabel, fieldPath,
                "Internal note: no validation rule exists for the field kind \"" + rule.kind + "\".");
        }
    }
}

/**
 * Walks one object's fields against a set of rules.
 * Handles three things at once: missing required fields, wrong values, and
 * fields that are not in the schema at all (which are usually typos).
 */
function checkFieldsAgainstRules(report, context, fileName, entryLabel, entry, fieldRules, pathPrefix) {
    const knownFieldNames = Object.keys(fieldRules);

    // 1. Required fields that are not there.
    for (const fieldName of knownFieldNames) {
        const rule = fieldRules[fieldName];
        const valueIsMissing = entry[fieldName] === undefined;

        if (rule.required && valueIsMissing) {
            report.error(fileName, entryLabel, pathPrefix + fieldName,
                "This field is required and it is missing.");
        }
    }

    // 2. Fields that are there - check the value is the right sort of thing.
    for (const fieldName of Object.keys(entry)) {
        // Anything starting with an underscore is a note to yourself. Ignored.
        if (fieldName.startsWith("_")) {
            continue;
        }

        const rule = fieldRules[fieldName];

        if (rule === undefined) {
            // Design spec rule 3: unknown fields are ignored, not errors.
            // We still mention them, because nine times out of ten it is a typo
            // and the field silently doing nothing is far worse than a note.
            const suggestion = suggestClosestWord(fieldName, knownFieldNames);
            report.note(fileName, entryLabel, pathPrefix + fieldName,
                "The game does not use a field called \"" + fieldName + "\", so it is being ignored.",
                suggestion
                    ? "Did you mean \"" + suggestion + "\"?"
                    : "That is fine if you added it on purpose for a feature you have not built yet.");
            continue;
        }

        if (entry[fieldName] === undefined) {
            continue;
        }

        // An optional field written as null means "not set". That is allowed.
        if (entry[fieldName] === null && !rule.required && rule.kind !== "objectOrNull") {
            continue;
        }

        checkFieldValue(report, context, fileName, entryLabel,
            pathPrefix + fieldName, entry[fieldName], rule);
    }
}

// ---------------------------------------------------------------------------
// Checks that need to look at a whole entry at once
// ---------------------------------------------------------------------------

const WHOLE_ENTRY_CHECKS = {

    fishLookUsesKnownWords: function (report, context, fileName, entryLabel, entry) {
        const look = entry.look;
        if (look === undefined) {
            return;
        }
        if (!isPlainObject(look)) {
            report.warning(fileName, entryLabel, "look", "This needs to be a block in curly brackets { }.",
                "For example \"look\": { \"shape\": \"bass\" }.");
            return;
        }
        const colourPattern = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
        function checkWord(fieldPath, value, allowed) {
            if (value !== undefined && !allowed.includes(value)) {
                const suggestion = typeof value === "string" ? suggestClosestWord(value, allowed) : null;
                report.warning(fileName, entryLabel, fieldPath,
                    "\"" + value + "\" is not a word the fish art knows, so it is ignored. Allowed: " + allowed.join(", ") + ".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "Pick one of the allowed words.");
            }
        }
        function checkColour(fieldPath, value) {
            if (value !== undefined && (typeof value !== "string" || !colourPattern.test(value))) {
                report.warning(fileName, entryLabel, fieldPath,
                    "\"" + value + "\" is not a colour the fish art can read.",
                    "Write colours like \"#4b5a2c\" (a # and six letters or numbers).");
            }
        }
        checkWord("look.shape", look.shape, FISH_LOOK_WORDS.shapes);
        checkWord("look.pattern", look.pattern, FISH_LOOK_WORDS.patterns);
        checkColour("look.pattern_colour", look.pattern_colour);
        if (look.colours !== undefined) {
            if (!isPlainObject(look.colours)) {
                report.warning(fileName, entryLabel, "look.colours", "This needs to be a block in curly brackets { }.",
                    "For example \"colours\": { \"back\": \"#4b5a2c\" }.");
            } else {
                for (const key of Object.keys(look.colours)) {
                    checkWord("look.colours." + key, key, FISH_LOOK_WORDS.colours);
                    checkColour("look.colours." + key, look.colours[key]);
                }
            }
        }
        if (look.marks !== undefined) {
            if (!Array.isArray(look.marks)) {
                report.warning(fileName, entryLabel, "look.marks", "This needs to be a list in square brackets [ ].",
                    "For example \"marks\": [ { \"type\": \"ear_spot\", \"colour\": \"#1d2018\" } ].");
            } else {
                look.marks.forEach(function (mark, index) {
                    const where = "look.marks[" + index + "]";
                    if (!isPlainObject(mark)) {
                        report.warning(fileName, entryLabel, where, "Each mark needs to be a block in curly brackets { }.",
                            "For example { \"type\": \"ear_spot\", \"colour\": \"#1d2018\" }.");
                        return;
                    }
                    checkWord(where + ".type", mark.type, FISH_LOOK_WORDS.marks);
                    checkColour(where + ".colour", mark.colour);
                    checkColour(where + ".edge", mark.edge);
                });
            }
        }
    },

    fishNeedsSizeRange: function (report, context, fileName, entryLabel, entry) {
        if (entry.type === "fish" && entry.size_lb === undefined) {
            report.warning(fileName, entryLabel, "size_lb",
                "This is a fish with no size range, so it will be caught with no recorded"
                + " weight at all and its sell price will never vary.",
                "Add something like \"size_lb\": { \"min\": 1.0, \"max\": 8.0 }.");
        }
    },

    requiresAtMustBeItsOwnPlaces: function (report, context, fileName, entryLabel, entry) {
        if (!isPlainObject(entry.requires_at)) {
            return;
        }
        const places = entry.requires && Array.isArray(entry.requires.locations)
            ? entry.requires.locations : null;
        if (places === null) {
            return;
        }
        for (const locationId of Object.keys(entry.requires_at)) {
            if (locationId.startsWith("_") || places.includes(locationId)) {
                continue;
            }
            report.warning(fileName, entryLabel, "requires_at." + locationId,
                "This fish doesn't live at \"" + locationId + "\" (it isn't in requires.locations),"
                + " so this block never comes into play.",
                "Add \"" + locationId + "\" to requires.locations, or remove this block.");
        }
    },

    perfectSetupDepthMustBeReachable: function (report, context, fileName, entryLabel, entry) {
        if (!entry.perfect_setup || entry.perfect_setup.depth === undefined) {
            return;
        }
        const requiredDepths = entry.requires && Array.isArray(entry.requires.depth)
            ? entry.requires.depth : null;
        const wantedDepths = Array.isArray(entry.perfect_setup.depth)
            ? entry.perfect_setup.depth : [entry.perfect_setup.depth];
        for (const depth of wantedDepths) {
            if (typeof depth === "string" && requiredDepths && !requiredDepths.includes(depth)) {
                report.error(fileName, entryLabel, "perfect_setup.depth",
                    "\"" + depth + "\" is not one of this fish's own requires.depth"
                    + " values, so the perfect setup could never actually apply.",
                    "Pick a depth from requires.depth, or drop this fish's depth restriction.");
            }
        }
    },

    boatDepthsMustBeOffered: function (report, context, fileName, entryLabel, entry) {
        if (!Array.isArray(entry.boat_only_depths)) {
            return;
        }
        const available = Array.isArray(entry.available_depths) ? entry.available_depths : [];
        for (const depth of entry.boat_only_depths) {
            if (!available.includes(depth)) {
                report.error(fileName, entryLabel, "boat_only_depths",
                    "\"" + depth + "\" is marked boat-only but this location's available_depths"
                    + " does not offer it at all.",
                    "Add it to available_depths, or remove it from boat_only_depths.");
            }
        }
    },

    tankLookUsesKnownPieces: function (report, context, fileName, entryLabel, entry) {
        const look = entry.tank_look;
        if (look === undefined) {
            return;
        }
        const colourPattern = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
        function warnColour(fieldPath, value) {
            if (value !== undefined && (typeof value !== "string" || !colourPattern.test(value))) {
                report.warning(fileName, entryLabel, fieldPath,
                    "\"" + value + "\" is not a colour the tank can read.",
                    "Write colours like \"#3f8f80\" (a # and six letters or numbers).");
            }
        }
        if (!isPlainObject(look)) {
            report.warning(fileName, entryLabel, "tank_look", "This needs to be a block in curly brackets { }.",
                "See cypress_creek_texas in locations.json for an example.");
            return;
        }
        if (look.water !== undefined) {
            if (!Array.isArray(look.water) || look.water.length !== 3) {
                report.warning(fileName, entryLabel, "tank_look.water",
                    "This needs three colours: the top of the water, the middle and the bottom.",
                    "For example \"water\": [\"#7cc4b0\", \"#3f8f80\", \"#225a50\"].");
            } else {
                look.water.forEach(function (colour, index) { warnColour("tank_look.water[" + index + "]", colour); });
            }
        }
        warnColour("tank_look.floor", look.floor);
        if (Array.isArray(look.floor_dots)) {
            look.floor_dots.forEach(function (colour, index) { warnColour("tank_look.floor_dots[" + index + "]", colour); });
        }
        if (look.pieces !== undefined && !Array.isArray(look.pieces)) {
            report.warning(fileName, entryLabel, "tank_look.pieces", "This needs to be a list in square brackets [ ].",
                "For example \"pieces\": [ { \"type\": \"rocks\", \"x\": 0.7 } ].");
            return;
        }
        (look.pieces || []).forEach(function (piece, index) {
            const where = "tank_look.pieces[" + index + "]";
            if (!isPlainObject(piece)) {
                report.warning(fileName, entryLabel, where, "Each piece needs to be a block in curly brackets { }.",
                    "For example { \"type\": \"rocks\", \"x\": 0.7 }.");
                return;
            }
            if (!TANK_LOOK_PIECES.includes(piece.type)) {
                const suggestion = typeof piece.type === "string" ? suggestClosestWord(piece.type, TANK_LOOK_PIECES) : null;
                report.warning(fileName, entryLabel, where + ".type",
                    "\"" + piece.type + "\" is not a piece the tank knows how to draw, so it is left out."
                    + " Allowed: " + TANK_LOOK_PIECES.join(", ") + ".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "Pick one of the allowed words.");
            }
            if (piece.x !== undefined && (typeof piece.x !== "number" || piece.x < 0 || piece.x > 1)) {
                report.warning(fileName, entryLabel, where + ".x",
                    "x is how far across the tank the piece sits, from 0 (left) to 1 (right).",
                    "Use a number like 0.25.");
            }
            warnColour(where + ".colour", piece.colour);
        });
    },

    helperNeedsNameAndLine: function (report, context, fileName, entryLabel, entry) {
        if (entry.helper === undefined) {
            return;
        }
        for (const fieldName of ["name", "role", "greeting"]) {
            const value = entry.helper ? entry.helper[fieldName] : undefined;
            if (typeof value !== "string" || value.trim().length === 0) {
                report.error(fileName, entryLabel, "helper." + fieldName,
                    "The Gear Helper character here needs a \"" + fieldName + "\" written as text.",
                    "Give helper a name, a role (who they are) and a greeting (what they say first).");
            }
        }
    },

    sceneMustBeDrawable: function (report, context, fileName, entryLabel, entry) {
        if (entry.scene === undefined || typeof findVenueSceneProblems !== "function") {
            return;
        }
        for (const found of findVenueSceneProblems(entry.scene)) {
            report.warning(fileName, entryLabel, "scene" + (found.path ? "." + found.path : ""), found.problem);
        }
    },

    weatherStatesMustBeReal: function (report, context, fileName, entryLabel, entry) {
        const allowedStates = context.vocabulary.weather_states || [];
        const allowedDayTypes = Object.keys(entry.day_types || {});

        // Every day type named in the odds must actually be described below.
        for (const dayTypeName of Object.keys(entry.day_type_odds || {})) {
            if (!allowedDayTypes.includes(dayTypeName)) {
                const suggestion = suggestClosestWord(dayTypeName, allowedDayTypes);
                report.error(fileName, entryLabel, "day_type_odds." + dayTypeName,
                    "This day type can be rolled but there is no \"" + dayTypeName
                    + "\" block under day_types, so the sky would have no idea what to do.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
        }

        // And every sky state inside them has to be a real one.
        for (const dayTypeName of allowedDayTypes) {
            const dayTypeBlock = entry.day_types[dayTypeName];
            if (!isPlainObject(dayTypeBlock) || !isPlainObject(dayTypeBlock.states)) {
                report.error(fileName, entryLabel, "day_types." + dayTypeName,
                    "Every day type needs a \"states\" block saying what the sky can do,"
                    + " for example { \"clear\": 70, \"cloudy\": 30 }.");
                continue;
            }
            for (const stateName of Object.keys(dayTypeBlock.states)) {
                if (!allowedStates.includes(stateName)) {
                    const suggestion = suggestClosestWord(stateName, allowedStates);
                    report.error(fileName, entryLabel, "day_types." + dayTypeName + ".states." + stateName,
                        "\"" + stateName + "\" is not a weather state, so no fish could ever require it."
                        + " Allowed: " + allowedStates.join(", ") + ".",
                        suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
                }
                if (typeof dayTypeBlock.states[stateName] !== "number") {
                    report.error(fileName, entryLabel,
                        "day_types." + dayTypeName + ".states." + stateName,
                        "This needs to be a plain number - how likely this sky is, relative to the others.");
                }
            }
        }
    },

    upgradeCannotRequireItself: function (report, context, fileName, entryLabel, entry) {
        if (entry.requires_upgrade === entry.id) {
            report.error(fileName, entryLabel, "requires_upgrade",
                "This upgrade requires itself, so it could never be bought.");
        }
    },

    boatCannotRequireItself: function (report, context, fileName, entryLabel, entry) {
        if (entry.requires_boat === entry.id) {
            report.error(fileName, entryLabel, "requires_boat",
                "This boat requires itself, so it could never be bought.");
        }
    },

    rarityOddsShouldTotalOneHundred: function (report, context, fileName, entryLabel, entry) {
        if (!isPlainObject(entry.rarity_odds)) {
            return;
        }
        let total = 0;
        for (const rarityName of Object.keys(entry.rarity_odds)) {
            const oddsValue = entry.rarity_odds[rarityName];
            if (typeof oddsValue === "number") {
                total += oddsValue;
            }
        }
        // A small rounding gap is fine. Anything bigger is almost always a slip.
        if (Math.abs(total - 100) > 0.01) {
            report.warning(fileName, entryLabel, "rarity_odds",
                "These odds add up to " + total + " instead of 100.",
                "The game will still work (it treats them as relative shares), but the"
                + " numbers will not mean what you think they mean.");
        }
    },

    pityRarityMustExist: function (report, context, fileName, entryLabel, entry) {
        if (!isPlainObject(entry.pity)) {
            return;
        }
        if (typeof entry.pity.rarity === "string" && !context.vocabulary.rarities.includes(entry.pity.rarity)) {
            const suggestion = suggestClosestWord(entry.pity.rarity, context.vocabulary.rarities);
            report.error(fileName, entryLabel, "pity.rarity",
                "\"" + entry.pity.rarity + "\" is not a known rarity.",
                suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
        }
        if (typeof entry.pity.after_boxes !== "number") {
            report.error(fileName, entryLabel, "pity.after_boxes",
                "This needs to be a plain number - how many boxes without a hit before one is forced.");
        }
    },

    guaranteedSlotsMustBeValid: function (report, context, fileName, entryLabel, entry) {
        if (!Array.isArray(entry.guaranteed)) {
            return;
        }
        for (const promise of entry.guaranteed) {
            if (!isPlainObject(promise)) {
                continue;
            }
            if (typeof promise.pool === "string" && !GEAR_POOL_NAMES.includes(promise.pool)) {
                const suggestion = suggestClosestWord(promise.pool, GEAR_POOL_NAMES);
                report.error(fileName, entryLabel, "guaranteed.pool",
                    "\"" + promise.pool + "\" is not a pool this game knows about."
                    + " The pools are: " + GEAR_POOL_NAMES.join(", ") + ".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
            if (typeof promise.min_rarity === "string"
                && !context.vocabulary.rarities.includes(promise.min_rarity)) {
                const suggestion = suggestClosestWord(promise.min_rarity, context.vocabulary.rarities);
                report.error(fileName, entryLabel, "guaranteed.min_rarity",
                    "\"" + promise.min_rarity + "\" is not a known rarity, so this slot would quietly"
                    + " promise nothing instead of what you wrote.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
        }
    },

    soundNeedsFileOrSynth: function (report, context, fileName, entryLabel, entry) {
        if (entry.kind === "file" && (typeof entry.file !== "string" || entry.file.trim().length === 0)) {
            report.error(fileName, entryLabel, "file",
                "A \"file\" sound needs a file path, or there is nothing for it to play.");
        }
        if (entry.kind === "synth" && !isPlainObject(entry.synth)) {
            report.error(fileName, entryLabel, "synth",
                "A \"synth\" sound needs a synth block describing the tone to generate"
                + " - for example { \"wave\": \"sine\", \"frequency\": 440, \"duration_ms\": 60 }.");
        }
    }
};

// ---------------------------------------------------------------------------
// Building the shared knowledge the checks need
// ---------------------------------------------------------------------------

/**
 * Gathers the vocabulary, the list of valid IDs per content store, and every
 * tag any bait, lure or rig provides. The per-entry checks then compare
 * against these.
 */
function buildValidationContext(rawFiles) {
    const gameConfig = rawFiles["game_config.json"];

    let vocabulary = FALLBACK_VOCABULARY;
    if (isPlainObject(gameConfig) && isPlainObject(gameConfig.vocabulary)) {
        // Start from the fallback so a half-written vocabulary block still works.
        vocabulary = Object.assign({}, FALLBACK_VOCABULARY, gameConfig.vocabulary);
    }

    // Which IDs exist in each store, so cross-references can be checked.
    const idsByStore = {};
    for (const fileEntry of CONTENT_FILES) {
        if (fileEntry.shape !== "list") {
            continue;
        }
        const fileData = rawFiles[fileEntry.fileName];
        const ids = [];
        if (Array.isArray(fileData)) {
            for (const entry of fileData) {
                if (isPlainObject(entry) && typeof entry.id === "string") {
                    ids.push(entry.id);
                }
            }
        }
        // Added to rather than replaced, because several files can share one
        // store (the fish files, one per location, all fill "fish").
        idsByStore[fileEntry.storeAs] = (idsByStore[fileEntry.storeAs] || []).concat(ids);

        if (fileEntry.mergeInto) {
            if (!idsByStore[fileEntry.mergeInto]) {
                idsByStore[fileEntry.mergeInto] = [];
            }
            idsByStore[fileEntry.mergeInto] = idsByStore[fileEntry.mergeInto].concat(ids);
        }
    }

    // Every tag the player could ever present to a fish.
    const allKnownTags = [];
    for (const tagCarryingFile of ["baits.json", "lures.json", "rigs.json"]) {
        const fileData = rawFiles[tagCarryingFile];
        if (!Array.isArray(fileData)) {
            continue;
        }
        for (const entry of fileData) {
            if (isPlainObject(entry) && Array.isArray(entry.tags)) {
                for (const tag of entry.tags) {
                    if (typeof tag === "string" && !allKnownTags.includes(tag)) {
                        allKnownTags.push(tag);
                    }
                }
            }
        }
    }

    // The tags only rigs carry - what a fish's rig_tags is checked against.
    const allRigTags = [];
    const rigFile = rawFiles["rigs.json"];
    if (Array.isArray(rigFile)) {
        for (const entry of rigFile) {
            if (isPlainObject(entry) && Array.isArray(entry.tags)) {
                for (const tag of entry.tags) {
                    if (typeof tag === "string" && !allRigTags.includes(tag)) {
                        allRigTags.push(tag);
                    }
                }
            }
        }
    }

    return {
        vocabulary: vocabulary,
        idsByStore: idsByStore,
        allKnownTags: allKnownTags,
        allRigTags: allRigTags,
        gameConfig: isPlainObject(gameConfig) ? gameConfig : null
    };
}

// ---------------------------------------------------------------------------
// The whole-file checks
// ---------------------------------------------------------------------------

function validateListFile(report, context, fileEntry, fileData) {
    const fileName = fileEntry.fileName;
    const schema = SCHEMAS[fileEntry.schemaName];

    if (!Array.isArray(fileData)) {
        report.error(fileName, "the whole file", "",
            "This file needs to hold a list, so it must start with [ and end with ]."
            + " At the moment it starts with something else.");
        return [];
    }

    const acceptedEntries = [];
    const idsSeenInThisFile = {};

    fileData.forEach(function (entry, indexInFile) {
        const entryLabel = labelForEntry(entry, indexInFile);

        if (!isPlainObject(entry)) {
            report.error(fileName, entryLabel, "",
                "Every item in this file needs to be a block inside curly brackets.");
            return;
        }

        const problemCountBefore = report.problems.filter(p => p.severity === "error").length;

        checkFieldsAgainstRules(report, context, fileName, entryLabel, entry, schema.fields, "");

        for (const checkName of (schema.wholeEntryChecks || [])) {
            const checkFunction = WHOLE_ENTRY_CHECKS[checkName];
            if (checkFunction) {
                checkFunction(report, context, fileName, entryLabel, entry);
            }
        }

        // Duplicate ids inside the same file.
        if (typeof entry.id === "string") {
            if (idsSeenInThisFile[entry.id]) {
                report.error(fileName, entryLabel, "id",
                    "This id is used more than once in this file (first seen at entry number "
                    + idsSeenInThisFile[entry.id] + ")."
                    + " Ids must be unique or one entry will quietly hide the other.");
            } else {
                idsSeenInThisFile[entry.id] = indexInFile + 1;
            }
        }

        const problemCountAfter = report.problems.filter(p => p.severity === "error").length;
        const entryIsUsable = problemCountAfter === problemCountBefore;

        if (entryIsUsable) {
            acceptedEntries.push(entry);
        }
    });

    return acceptedEntries;
}

function validateDifficultyTiers(report, context, fileData) {
    const fileName = "difficulty_tiers.json";
    const schema = SCHEMAS.difficultyTiers;

    if (!isPlainObject(fileData)) {
        report.error(fileName, "the whole file", "",
            "This file needs to hold a block inside curly brackets, with one entry per rarity.");
        return {};
    }

    const acceptedTiers = {};

    for (const rarityName of Object.keys(fileData)) {
        if (rarityName.startsWith("_")) {
            continue;
        }
        if (!context.vocabulary.rarities.includes(rarityName)) {
            const suggestion = suggestClosestWord(rarityName, context.vocabulary.rarities);
            report.error(fileName, rarityName, "",
                "\"" + rarityName + "\" is not a known rarity, so no fish will ever use this tier.",
                suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            continue;
        }
        checkFieldsAgainstRules(report, context, fileName, rarityName, fileData[rarityName], schema.fields, "");
        acceptedTiers[rarityName] = fileData[rarityName];
    }

    // Every rarity in the vocabulary must have a tier, or fish of that rarity
    // have no fight settings at all.
    for (const rarityName of context.vocabulary.rarities) {
        if (acceptedTiers[rarityName] === undefined) {
            report.error(fileName, rarityName, "",
                "There is no difficulty tier for the rarity \"" + rarityName + "\","
                + " but fish are allowed to use that rarity.",
                "Add a \"" + rarityName + "\" block to difficulty_tiers.json.");
        }
    }

    return acceptedTiers;
}

/**
 * Looks a gear id up in its RAW file data - the built content store does not
 * exist yet while validation runs, so this is the only way to see whether an
 * entry carries a "rarity" field of its own.
 *
 * Pass storeName to search one specific gear file (rods.json, say); omit it
 * to search every file that feeds the shared allGear pool, which is what
 * starter_gear draws from.
 */
function findRawGearEntry(rawFiles, gearId, storeName) {
    const filesToSearch = storeName
        ? CONTENT_FILES.filter(f => f.storeAs === storeName)
        : CONTENT_FILES.filter(f => f.mergeInto === "allGear");

    for (const fileEntry of filesToSearch) {
        const fileData = rawFiles[fileEntry.fileName];
        if (!Array.isArray(fileData)) {
            continue;
        }
        const found = fileData.find(entry => isPlainObject(entry) && entry.id === gearId);
        if (found) {
            return found;
        }
    }
    return undefined;
}

/**
 * Starter and emergency gear is fixed, named content with no box roll behind
 * it - unlike anything a box hands out, there is no moment a rarity gets
 * rolled onto it (see effectiveGearRarity, js/game/durability.js). So it
 * needs a rarity of its own, or it silently reads as indestructible.
 */
function warnIfGearHasNoRarity(report, rawFiles, fileName, fieldPath, slotOrIndex, gearId, storeName) {
    const entry = findRawGearEntry(rawFiles, gearId, storeName);
    if (entry && entry.rarity === undefined) {
        report.warning(fileName, fieldPath, slotOrIndex,
            "\"" + gearId + "\" has no rarity of its own. Gear normally gets one rolled onto it"
            + " when a tackle box hands it out, but " + fieldPath + " gives it directly, with no"
            + " roll behind it - so right now it would be treated as indestructible.",
            "Add a \"rarity\" field to it in its own file.");
    }
}

function validateGameConfig(report, context, fileData, rawFiles) {
    const fileName = "game_config.json";

    if (!isPlainObject(fileData)) {
        report.error(fileName, "the whole file", "",
            "This file needs to hold a block inside curly brackets.");
        return;
    }

    // The starter setup must point at gear that actually exists, or a brand
    // new player starts the game holding nothing.
    if (isPlainObject(fileData.starter_setup)) {
        for (const slotName of Object.keys(fileData.starter_setup)) {
            const gearId = fileData.starter_setup[slotName];
            if (gearId === null || gearId === undefined) {
                continue;
            }
            const storeName = GEAR_STORE_FOR_SLOT[slotName];
            if (!storeName) {
                report.warning(fileName, "starter_setup", slotName,
                    "\"" + slotName + "\" is not a setup slot, so this line does nothing.",
                    "The slots are: " + Object.keys(GEAR_STORE_FOR_SLOT).join(", ") + ".");
                continue;
            }
            const knownIds = context.idsByStore[storeName] || [];
            if (!knownIds.includes(gearId)) {
                const suggestion = suggestClosestWord(gearId, knownIds);
                report.error(fileName, "starter_setup", slotName,
                    "There is no " + slotName + " with the id \"" + gearId + "\","
                    + " so the player would start the game without one.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            } else {
                warnIfGearHasNoRarity(report, rawFiles, fileName, "starter_setup", slotName, gearId, storeName);
            }
        }
    } else {
        report.error(fileName, "starter_setup", "",
            "A starter_setup block is required, or a new player has nothing to fish with.");
    }

    // The rescue gear offered when the player owns none of a slot at all.
    // Optional, unlike starter_setup above - a game_config.json without this
    // block simply never offers the rescue, rather than failing to load.
    if (isPlainObject(fileData.emergency_gear)) {
        for (const slotName of Object.keys(fileData.emergency_gear)) {
            const gearId = fileData.emergency_gear[slotName];
            if (gearId === null || gearId === undefined) {
                continue;
            }
            const storeName = GEAR_STORE_FOR_SLOT[slotName];
            if (!storeName) {
                report.warning(fileName, "emergency_gear", slotName,
                    "\"" + slotName + "\" is not a setup slot, so this line does nothing.",
                    "The slots are: " + Object.keys(GEAR_STORE_FOR_SLOT).join(", ") + ".");
                continue;
            }
            const knownIds = context.idsByStore[storeName] || [];
            if (!knownIds.includes(gearId)) {
                const suggestion = suggestClosestWord(gearId, knownIds);
                report.error(fileName, "emergency_gear", slotName,
                    "There is no " + slotName + " with the id \"" + gearId + "\","
                    + " so a player who sold every " + slotName + " they own would have no rescue.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            } else {
                warnIfGearHasNoRarity(report, rawFiles, fileName, "emergency_gear", slotName, gearId, storeName);
            }
        }
    }

    // Extra starting gear and bait.
    checkIdListAgainstStores(report, context, fileName, "starter_gear", fileData.starter_gear, "allGear");
    checkIdListAgainstStores(report, context, fileName, "starter_bait", fileData.starter_bait, "baits");

    if (Array.isArray(fileData.starter_gear)) {
        const knownGearIds = context.idsByStore.allGear || [];
        fileData.starter_gear.forEach(function (gearId, indexInList) {
            if (knownGearIds.includes(gearId)) {
                warnIfGearHasNoRarity(report, rawFiles, fileName, "starter_gear",
                    "[" + indexInList + "]", gearId);
            }
        });
    }

    if (typeof fileData.free_bait === "string") {
        const knownBaitIds = context.idsByStore.baits || [];
        if (!knownBaitIds.includes(fileData.free_bait)) {
            const suggestion = suggestClosestWord(fileData.free_bait, knownBaitIds);
            report.error(fileName, "free_bait", "",
                "There is no bait with the id \"" + fileData.free_bait + "\","
                + " so the player could run out of bait with no way to recover.",
                suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
        }
    }

    // The starting location has to exist.
    const knownLocationIds = context.idsByStore.locations || [];
    if (typeof fileData.starting_location === "string" && !knownLocationIds.includes(fileData.starting_location)) {
        const suggestion = suggestClosestWord(fileData.starting_location, knownLocationIds);
        report.error(fileName, "starting_location", "",
            "There is no location with the id \"" + fileData.starting_location + "\".",
            suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
    }

    // The Phase 1 fixed world values have to be real words.
    if (isPlainObject(fileData.world_defaults)) {
        const defaultsToCheck = [
            { fieldName: "time",    vocabularyName: "time_bands" },
            { fieldName: "weather", vocabularyName: "weather_states" },
            { fieldName: "season",  vocabularyName: "seasons" },
            { fieldName: "depth",   vocabularyName: "depths" }
        ];
        for (const check of defaultsToCheck) {
            const value = fileData.world_defaults[check.fieldName];
            const allowedWords = context.vocabulary[check.vocabularyName] || [];
            if (typeof value === "string" && !allowedWords.includes(value)) {
                const suggestion = suggestClosestWord(value, allowedWords);
                report.error(fileName, "world_defaults", check.fieldName,
                    "\"" + value + "\" is not an allowed value. Allowed: " + allowedWords.join(", ") + ".",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
        }
    }

    validateWildlifeBlock(report, fileData.wildlife, knownLocationIds);
}

/**
 * The background animals in game_config.json (js/game/wildlife.js). Only
 * for looks, so a mistake is a warning: the animal is just never shown.
 */
function validateWildlifeBlock(report, wildlife, knownLocationIds) {
    const fileName = "game_config.json";
    if (wildlife === undefined || typeof WILDLIFE_ANIMALS === "undefined") {
        return;
    }
    if (!isPlainObject(wildlife)) {
        report.warning(fileName, "wildlife", "",
            "This needs to be a block inside curly brackets, so the default animals are used instead.");
        return;
    }
    function checkAnimal(fieldPath, animal) {
        if (!WILDLIFE_ANIMALS.includes(animal)) {
            const suggestion = suggestClosestWord(String(animal), WILDLIFE_ANIMALS);
            report.warning(fileName, "wildlife", fieldPath,
                "\"" + animal + "\" is not an animal the water scene can draw, so it is never shown."
                + " The animals are: " + WILDLIFE_ANIMALS.join(", ") + ".",
                suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
        }
    }
    if (isPlainObject(wildlife.animals)) {
        for (const tier of Object.keys(wildlife.animals)) {
            const list = wildlife.animals[tier];
            if (!Array.isArray(list)) {
                report.warning(fileName, "wildlife", "animals." + tier,
                    "This needs to be a list of animals in square brackets.");
                continue;
            }
            list.forEach(function (animal, index) {
                checkAnimal("animals." + tier + "[" + index + "]", animal);
            });
        }
    }
    if (isPlainObject(wildlife.places)) {
        for (const placeId of Object.keys(wildlife.places)) {
            if (!knownLocationIds.includes(placeId)) {
                const suggestion = suggestClosestWord(placeId, knownLocationIds);
                report.warning(fileName, "wildlife", "places." + placeId,
                    "There is no location with the id \"" + placeId + "\", so this list is never used.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
            const list = wildlife.places[placeId];
            if (!Array.isArray(list)) {
                report.warning(fileName, "wildlife", "places." + placeId,
                    "This needs to be a list of animals in square brackets.");
                continue;
            }
            list.forEach(function (animal, index) {
                checkAnimal("places." + placeId + "[" + index + "]", animal);
            });
        }
    }
    if (isPlainObject(wildlife.calls)) {
        for (const animal of Object.keys(wildlife.calls)) {
            if (!WILDLIFE_ANIMALS_WITH_CALLS.includes(animal)) {
                report.warning(fileName, "wildlife", "calls." + animal,
                    "\"" + animal + "\" has no call the game can play, so it is never heard."
                    + " Animals with a call: " + WILDLIFE_ANIMALS_WITH_CALLS.join(", ") + ".");
            }
            const call = wildlife.calls[animal];
            if (!isPlainObject(call) || typeof call.seconds_between_chances !== "number"
                    || call.seconds_between_chances <= 0
                    || typeof call.chance !== "number" || call.chance < 0 || call.chance > 1) {
                report.warning(fileName, "wildlife", "calls." + animal,
                    "This needs seconds_between_chances (a number above 0) and chance (0 to 1),"
                    + " or the call is never heard.");
            }
        }
    }
    if (isPlainObject(wildlife.rare_animals)) {
        for (const tier of Object.keys(wildlife.rare_animals)) {
            const rare = wildlife.rare_animals[tier];
            if (!isPlainObject(rare)) {
                continue;
            }
            checkAnimal("rare_animals." + tier + ".animal", rare.animal);
            if (typeof rare.one_in !== "number" || rare.one_in < 1) {
                report.warning(fileName, "wildlife", "rare_animals." + tier + ".one_in",
                    "This needs to be a number of 1 or more (1000 means 1 time in 1000).");
            }
        }
    }
    const minimum = wildlife.seconds_between_checks_min;
    const maximum = wildlife.seconds_between_checks_max;
    if (typeof minimum === "number" && typeof maximum === "number" && maximum < minimum) {
        report.warning(fileName, "wildlife", "seconds_between_checks_max",
            "This is smaller than seconds_between_checks_min, so the minimum is used for both.");
    }
}

function checkIdListAgainstStores(report, context, fileName, fieldName, value, storeName) {
    if (value === undefined || value === null) {
        return;
    }
    if (!Array.isArray(value)) {
        report.error(fileName, fieldName, "", "This needs to be a list of ids in square brackets.");
        return;
    }
    const knownIds = context.idsByStore[storeName] || [];
    value.forEach(function (gearId, indexInList) {
        if (!knownIds.includes(gearId)) {
            const suggestion = suggestClosestWord(gearId, knownIds);
            report.error(fileName, fieldName, "[" + indexInList + "]",
                "There is no entry with the id \"" + gearId + "\".",
                suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
        }
    });
}

/**
 * Checks for the same id used in two different files that share a pool.
 * For example a fish and a junk item both called "old_boot" - the second one
 * would quietly overwrite the first.
 */
function checkForDuplicateIdsAcrossFiles(report, acceptedByFile) {
    const seenIds = {};

    for (const fileEntry of CONTENT_FILES) {
        if (!fileEntry.mergeInto) {
            continue;
        }
        const entries = acceptedByFile[fileEntry.fileName] || [];
        for (const entry of entries) {
            const key = fileEntry.mergeInto + "::" + entry.id;
            if (seenIds[key]) {
                report.error(fileEntry.fileName, entry.id, "id",
                    "This id is already used in " + seenIds[key] + "."
                    + " Both files feed the same pool, so one entry will hide the other.",
                    "Give one of them a different id.");
            } else {
                seenIds[key] = fileEntry.fileName;
            }
        }
    }
}

/**
 * A last sanity pass over the finished world: is anything unreachable?
 * These are warnings, never errors - an unreachable fish is a valid thing to
 * have while you are half way through building a location.
 */
function checkForUnreachableContent(report, context, acceptedByFile) {
    const catchableFiles = CONTENT_FILES.filter(f => f.mergeInto === "catchables");
    const knownLocationIds = context.idsByStore.locations || [];
    const lineOptions = collectLineOptions(acceptedByFile);
    const strongestRod = findStrongestRod(acceptedByFile);

    for (const fileEntry of catchableFiles) {
        const entries = acceptedByFile[fileEntry.fileName] || [];
        for (const entry of entries) {
            const requires = isPlainObject(entry.requires) ? entry.requires : {};

            if (typeof entry.weight === "number" && entry.weight <= 0) {
                report.warning(fileEntry.fileName, entry.id, "weight",
                    "A weight of " + entry.weight + " means this can never be rolled.",
                    "Weights are relative frequencies. Use 1 for very rare and 100 for common.");
            }

            if (Array.isArray(requires.locations) && requires.locations.length === 0) {
                report.warning(fileEntry.fileName, entry.id, "requires.locations",
                    "An empty list here means no location matches, so this can never be caught.",
                    "Remove the line entirely to allow every location.");
            }

            // Does any location offer the depths this entry needs?
            if (Array.isArray(requires.depth) && requires.depth.length > 0) {
                const locationsToCheck = Array.isArray(requires.locations) && requires.locations.length > 0
                    ? requires.locations
                    : knownLocationIds;

                let someLocationOffersTheDepth = false;
                for (const locationId of locationsToCheck) {
                    const location = findEntryById(acceptedByFile["locations.json"], locationId);
                    if (!location || !Array.isArray(location.available_depths)) {
                        continue;
                    }
                    for (const depth of requires.depth) {
                        if (location.available_depths.includes(depth)) {
                            someLocationOffersTheDepth = true;
                        }
                    }
                }
                if (!someLocationOffersTheDepth && locationsToCheck.length > 0) {
                    report.warning(fileEntry.fileName, entry.id, "requires.depth",
                        "None of the locations this entry allows have the depth "
                        + requires.depth.join(" or ") + ", so it can never be caught.",
                        "Either widen requires.depth, or add that depth to a location in locations.json.");
                }
            }

            checkLineDemandsCanBeMet(report, fileEntry.fileName, entry, lineOptions);
            checkSomeRodCanHoldIt(report, fileEntry.fileName, entry, strongestRod);
        }
    }
}

/**
 * Works out every line strength and visibility pairing the player could ever
 * put together, including the boost from the best strength-adding rig.
 *
 * This exists to catch a mistake that is otherwise completely silent: writing
 * a fish that wants BOTH heavy line AND nearly invisible line, when no line in
 * lines.json is both. The fish looks perfectly correct in the file, passes
 * every other check, and can never be caught by anybody.
 */
function collectLineOptions(acceptedByFile) {
    const lines = Array.isArray(acceptedByFile["lines.json"]) ? acceptedByFile["lines.json"] : [];
    const rigList = Array.isArray(acceptedByFile["rigs.json"]) ? acceptedByFile["rigs.json"] : [];

    // The biggest strength bonus any single rig can add.
    let bestRigBonus = 0;
    let bestRigName = null;
    for (const rigEntry of rigList) {
        if (typeof rigEntry.line_strength_bonus_lb === "number"
            && rigEntry.line_strength_bonus_lb > bestRigBonus) {
            bestRigBonus = rigEntry.line_strength_bonus_lb;
            bestRigName = rigEntry.name || rigEntry.id;
        }
    }

    const options = [];
    for (const lineEntry of lines) {
        const strength = typeof lineEntry.strength_lb === "number" ? lineEntry.strength_lb : 0;
        const visibility = typeof lineEntry.visibility === "number" ? lineEntry.visibility : 5;

        options.push({ name: lineEntry.name || lineEntry.id, strength: strength, visibility: visibility });

        if (bestRigBonus > 0) {
            options.push({
                name: (lineEntry.name || lineEntry.id) + " plus " + bestRigName,
                strength: strength + bestRigBonus,
                visibility: visibility
            });
        }
    }

    return options;
}

/**
 * Checks that some rod in the game could actually hold this fish.
 *
 * The line check below catches a fish that demands line nobody has. This
 * catches the other half of the same mistake: a fish whose SMALLEST possible
 * size is heavier than the strongest rod, which means every single one hooked
 * snaps the rod and it can never be landed at all.
 *
 * Only the minimum is checked. A fish that can grow past what your rods hold
 * is good design - that is the whole point of the gear axis - but one whose
 * smallest example already breaks everything is a typo.
 */
function checkSomeRodCanHoldIt(report, fileName, entry, strongestRod) {
    const sizeRange = entry.size_lb;

    if (!sizeRange || typeof sizeRange.min !== "number" || strongestRod === null) {
        return;
    }

    if (sizeRange.min > strongestRod.maximumPounds) {
        report.warning(fileName, entry.id, "size_lb.min",
            "Even the smallest of these weighs " + sizeRange.min + "lb, and the strongest rod in"
            + " the game (" + strongestRod.name + ") holds " + strongestRod.maximumPounds + "lb."
            + " Every single one hooked would break the rod, so it could never be landed.",
            "Lower size_lb.min, or add a stronger rod to rods.json.");
    }
}

/**
 * The most a rod can hold, across every rod in the game.
 */
function findStrongestRod(acceptedByFile) {
    const rods = Array.isArray(acceptedByFile["rods.json"]) ? acceptedByFile["rods.json"] : [];

    let strongest = null;
    for (const rod of rods) {
        if (typeof rod.max_fish_lb !== "number") {
            continue;
        }
        if (strongest === null || rod.max_fish_lb > strongest.maximumPounds) {
            strongest = { name: rod.name || rod.id, maximumPounds: rod.max_fish_lb };
        }
    }
    return strongest;
}

/**
 * Checks that at least one line setup can satisfy an entry's line demands.
 */
function checkLineDemandsCanBeMet(report, fileName, entry, lineOptions) {
    checkOneLineDemand(report, fileName, entry.id, "requires", entry.requires, lineOptions);

    // A location that changes the line demands is checked the same way.
    if (isPlainObject(entry.requires_at)) {
        for (const locationId of Object.keys(entry.requires_at)) {
            if (!locationId.startsWith("_") && isPlainObject(entry.requires_at[locationId])) {
                checkOneLineDemand(report, fileName, entry.id, "requires_at." + locationId,
                    requirementsAt(entry, locationId), lineOptions);
            }
        }
    }
}

function checkOneLineDemand(report, fileName, entryId, fieldPath, requires, lineOptions) {
    if (!requires || typeof requires !== "object") {
        return;
    }

    const wantsStrength = typeof requires.min_line_lb === "number";
    const wantsStealth = typeof requires.max_line_visibility === "number";

    if (!wantsStrength && !wantsStealth) {
        return;
    }
    if (lineOptions.length === 0) {
        return;
    }

    let somethingWorks = false;
    for (const option of lineOptions) {
        const strongEnough = !wantsStrength || option.strength >= requires.min_line_lb;
        const quietEnough = !wantsStealth || option.visibility <= requires.max_line_visibility;
        if (strongEnough && quietEnough) {
            somethingWorks = true;
        }
    }

    if (somethingWorks) {
        return;
    }

    // Say which half of the demand is the problem, because that is the part
    // that tells you what to write next.
    const demands = [];
    if (wantsStrength) { demands.push("at least " + requires.min_line_lb + "lb"); }
    if (wantsStealth)  { demands.push("visibility " + requires.max_line_visibility + " or lower"); }

    report.warning(fileName, entryId, fieldPath,
        "No line in lines.json is " + demands.join(" AND ") + ", even with the best rig bonus,"
        + " so nothing the player can build will ever catch this.",
        "Add a line to lines.json that meets both, or relax one of these two numbers.");
}

function findEntryById(entryList, wantedId) {
    if (!Array.isArray(entryList)) {
        return null;
    }
    for (const entry of entryList) {
        if (entry && entry.id === wantedId) {
            return entry;
        }
    }
    return null;
}

// ---------------------------------------------------------------------------
// Gear category words
// ---------------------------------------------------------------------------

/**
 * Turns every gear category word into the numbers it stands for.
 *
 * A rod written as { "power": "medium_heavy" } comes out of here carrying the
 * max_fish_lb and min_fish_lb from that row of rod_power_table, exactly as if
 * you had typed them on the rod yourself. Which field reads which table is
 * listed once in CATEGORY_TABLES (js/data/manifest.js).
 *
 * Two rules, and both matter:
 *
 *   A number the item states itself always wins. That is the same
 *   "inherit from the tier, override per entry" rule getFightSettings uses for
 *   fight settings, so one odd rod can still break the pattern.
 *
 *   This runs BEFORE anything is validated, on the raw entries. So by the time
 *   the schema looks at a rod, its numbers are really there - which is what
 *   lets a rod be written with nothing but a power word and still satisfy a
 *   required field, and what lets every later check work on the numbers the
 *   game will actually use.
 *
 * Nothing in the engine ever learns that a table existed. It reads
 * rod.max_fish_lb exactly as it always has. (Roadmap 3, phase 35.)
 */
function applyCategoryTables(report, context, rawFiles) {
    const gameConfig = context.gameConfig;

    // A game_config.json that failed to load at all is already reported as its
    // own error. Filling nothing in is the right thing to do here.
    if (!isPlainObject(gameConfig)) {
        return;
    }

    for (const categoryTable of CATEGORY_TABLES) {
        const fileEntry = CONTENT_FILES.find(f => f.storeAs === categoryTable.storeName);
        const tableRows = gameConfig[categoryTable.configTable];
        const tableIsUsable = isPlainObject(tableRows);

        // Every word in the vocabulary needs a row, or an item using that word
        // would quietly stand for nothing. The same check difficulty_tiers gets
        // for its rarities.
        for (const word of (context.vocabulary[categoryTable.vocabulary] || [])) {
            if (!tableIsUsable || !isPlainObject(tableRows[word])) {
                report.error("game_config.json", categoryTable.configTable, word,
                    "\"" + word + "\" is an allowed " + categoryTable.field + " but there is no row"
                    + " for it in " + categoryTable.configTable + ", so any "
                    + describeReferenceTarget(categoryTable.storeName) + " using that word would get"
                    + " no numbers from it at all.",
                    "Add a \"" + word + "\" block to " + categoryTable.configTable + ".");
            }
        }

        const fileData = fileEntry ? rawFiles[fileEntry.fileName] : undefined;
        if (!Array.isArray(fileData)) {
            continue;
        }

        for (const entry of fileData) {
            if (!isPlainObject(entry) || typeof entry[categoryTable.field] !== "string") {
                continue;
            }

            const row = tableIsUsable ? tableRows[entry[categoryTable.field]] : undefined;

            // An unknown word is left exactly as written rather than guessed
            // at. The schema reports the word itself; the loop above reports a
            // missing row. Either way nothing is filled in and nothing crashes.
            if (!isPlainObject(row)) {
                continue;
            }

            for (const fieldName of Object.keys(row)) {
                if (fieldName.startsWith("_")) {
                    continue;
                }
                if (entry[fieldName] === undefined) {
                    entry[fieldName] = row[fieldName];
                }
            }
        }
    }
}

/**
 * Checks rod_type_fit_table (game_config.json) is complete and typo-free.
 *
 * Unlike applyCategoryTables, this table is never filled onto a content
 * entry - it only ever gets read at runtime, once a rod and a reel are
 * actually equipped together (computeSetupFitness, js/engine/conditions.js).
 * So it needs its own small check rather than a CATEGORY_TABLES entry:
 * every rod type needs a row, or a rod using that type would have nothing to
 * compare against, and every reel family named inside a row has to be a real
 * word or it would silently never match anything. (Roadmap 3, phase 42.)
 */
function validateRodTypeFitTable(report, context) {
    const gameConfig = context.gameConfig;
    if (!isPlainObject(gameConfig)) {
        return;
    }

    const fitTable = gameConfig.rod_type_fit_table;
    const tableIsUsable = isPlainObject(fitTable);
    const realReelFamilies = context.vocabulary.reel_families || [];

    for (const rodType of (context.vocabulary.rod_types || [])) {
        const row = tableIsUsable ? fitTable[rodType] : undefined;

        if (!Array.isArray(row)) {
            report.error("game_config.json", "rod_type_fit_table", rodType,
                "\"" + rodType + "\" is an allowed rod type but there is no row for it in"
                + " rod_type_fit_table, so any rod using that type would fit no reel at all"
                + " (and no reel would ever come up as mismatched on it either).",
                "Add a \"" + rodType + "\": [...] row to rod_type_fit_table.");
            continue;
        }

        for (const reelFamily of row) {
            if (!realReelFamilies.includes(reelFamily)) {
                const suggestion = suggestClosestWord(reelFamily, realReelFamilies);
                report.error("game_config.json", "rod_type_fit_table", rodType,
                    "rod_type_fit_table." + rodType + " names \"" + reelFamily + "\", which is not"
                    + " a real reel family, so it would never actually match anything.",
                    suggestion ? "Did you mean \"" + suggestion + "\"?" : "");
            }
        }
    }
}

/**
 * Checks presentation_size_table (game_config.json) has a row for every
 * size word a bait or lure is allowed to use. Like rod_type_fit_table it is
 * only ever read at runtime (computePresentationBiteChance, js/game/bite.js),
 * so a missing row would not crash anything - it would just quietly mean
 * "any size of fish takes it", which is worth saying out loud. (Roadmap 4,
 * phase 55.)
 */
function validatePresentationSizeTable(report, context) {
    const gameConfig = context.gameConfig;
    if (!isPlainObject(gameConfig)) {
        return;
    }

    const sizeTable = gameConfig.presentation_size_table;
    for (const sizeWord of (context.vocabulary.presentation_sizes || [])) {
        const row = isPlainObject(sizeTable) ? sizeTable[sizeWord] : undefined;
        if (!isPlainObject(row)) {
            report.error("game_config.json", "presentation_size_table", sizeWord,
                "\"" + sizeWord + "\" is an allowed bait/lure size but there is no row for it in"
                + " presentation_size_table, so a bait of that size would suit every fish.",
                "Add a \"" + sizeWord + "\": { \"min_fish_lb\": ..., \"max_fish_lb\": ... } row.");
            continue;
        }
        for (const fieldName of ["min_fish_lb", "max_fish_lb"]) {
            if (row[fieldName] !== undefined && (typeof row[fieldName] !== "number" || row[fieldName] < 0)) {
                report.error("game_config.json", "presentation_size_table", sizeWord + "." + fieldName,
                    "This needs to be a plain number of pounds, 0 or more.");
            }
        }
    }
}

// ---------------------------------------------------------------------------
// The one function the rest of the game calls
// ---------------------------------------------------------------------------

/**
 * Validates everything that loaded.
 *
 * Returns:
 *   {
 *     problems: [ { severity, fileName, entryLabel, fieldPath, message, suggestion } ],
 *     acceptedByFile: { "fish_cypress_creek_texas.json": [ ...entries that passed... ], ... },
 *     vocabulary: { ... }
 *   }
 */
function validateAllContent(rawFiles, loadProblems) {
    const report = createProblemList();

    // Files that failed to load at all come through as errors first, because
    // nothing else will make sense until those are fixed.
    for (const loadProblem of loadProblems) {
        report.error(loadProblem.fileName, "the whole file", "", loadProblem.problem);
    }

    const context = buildValidationContext(rawFiles);

    // Fill in the numbers behind every gear category word BEFORE anything is
    // checked, so that from here down a rod written as { "power": "heavy" } is
    // indistinguishable from one with the numbers typed out by hand.
    applyCategoryTables(report, context, rawFiles);

    // rod_type_fit_table fills nothing onto any entry (it is only ever read
    // at runtime, once a rod and reel are equipped together), so it does not
    // need to run before anything else - only its presence here matters.
    validateRodTypeFitTable(report, context);
    validatePresentationSizeTable(report, context);

    const acceptedByFile = {};

    for (const fileEntry of CONTENT_FILES) {
        const fileData = rawFiles[fileEntry.fileName];

        // Already reported as a load failure above.
        if (fileData === undefined) {
            acceptedByFile[fileEntry.fileName] = fileEntry.shape === "list" ? [] : {};
            continue;
        }

        if (fileEntry.schemaName === "difficultyTiers") {
            acceptedByFile[fileEntry.fileName] = validateDifficultyTiers(report, context, fileData);
        } else if (fileEntry.schemaName === "gameConfig") {
            validateGameConfig(report, context, fileData, rawFiles);
            acceptedByFile[fileEntry.fileName] = fileData;
        } else {
            acceptedByFile[fileEntry.fileName] = validateListFile(report, context, fileEntry, fileData);
        }
    }

    checkForDuplicateIdsAcrossFiles(report, acceptedByFile);
    checkForUnreachableContent(report, context, acceptedByFile);

    return {
        problems: report.problems,
        acceptedByFile: acceptedByFile,
        vocabulary: context.vocabulary
    };
}
