// ---------------------------------------------------------------------------
// content.js
// The content store: one place that holds every loaded fish, gear item,
// location and tuning number, with fast lookup by id.
//
// Nothing in here knows anything about specific content. It never mentions a
// fish name or a gear id. It just holds what the JSON files provided.
// ---------------------------------------------------------------------------

/**
 * Builds the store from the entries that survived validation.
 *
 * The store looks like this:
 *   store.lists.fish          -> [ every fish entry ]
 *   store.lists.catchables    -> [ fish + junk + special, all together ]
 *   store.lists.allGear       -> [ every rod, reel, line, bait, lure, rig ]
 *   store.byId.largemouth_bass -> the fish entry itself
 *   store.difficultyTiers     -> the whole tiers object
 *   store.gameConfig          -> the whole config object
 */
function buildContentStore(acceptedByFile, vocabulary) {

    const store = {
        lists: {},
        byId: {},
        difficultyTiers: {},
        gameConfig: {},
        vocabulary: vocabulary
    };

    for (const fileEntry of CONTENT_FILES) {
        const accepted = acceptedByFile[fileEntry.fileName];

        if (fileEntry.schemaName === "difficultyTiers") {
            store.difficultyTiers = accepted || {};
            continue;
        }
        if (fileEntry.schemaName === "gameConfig") {
            store.gameConfig = accepted || {};
            continue;
        }

        const entries = Array.isArray(accepted) ? accepted : [];

        // Its own named list, for example store.lists.rods. Added to rather
        // than replaced, because several files can share one list - the four
        // fish files all fill store.lists.fish.
        if (!store.lists[fileEntry.storeAs]) {
            store.lists[fileEntry.storeAs] = [];
        }
        for (const entry of entries) {
            store.lists[fileEntry.storeAs].push(entry);
        }

        // The shared pool it feeds, for example store.lists.catchables
        if (fileEntry.mergeInto) {
            if (!store.lists[fileEntry.mergeInto]) {
                store.lists[fileEntry.mergeInto] = [];
            }
            for (const entry of entries) {
                store.lists[fileEntry.mergeInto].push(entry);
            }
        }

        // Global lookup by id. Validation has already rejected duplicates.
        for (const entry of entries) {
            store.byId[entry.id] = entry;

            // Remember which kind of thing this is, so the UI can tell a rod
            // from a line without being told. Written under an underscore so it
            // is obviously added by the code rather than by you in the JSON.
            entry._storeName = fileEntry.storeAs;
        }
    }

    // Make sure every expected list exists even when its file was empty or
    // broken, so the rest of the code never has to check for undefined.
    const expectedLists = ["fish", "junk", "special", "catchables", "rods", "reels",
        "lines", "baits", "lures", "rigs", "allGear", "locations", "tackleboxes", "sounds",
        "upgrades", "boats"];
    for (const listName of expectedLists) {
        if (!store.lists[listName]) {
            store.lists[listName] = [];
        }
    }

    return store;
}

/**
 * Looks up any content entry by its id. Returns null rather than throwing,
 * because a save file can easily refer to content that has since been renamed.
 * (Design spec section 11: never crash on load.)
 */
function findById(store, contentId) {
    if (!contentId) {
        return null;
    }
    const entry = store.byId[contentId];
    return entry === undefined ? null : entry;
}

/**
 * Returns the fight settings for a catchable.
 *
 * The settings are inherited from the rarity tier. If the entry has a
 * fight_override block, any field in that block replaces the inherited value
 * while unlisted fields still inherit. (Design spec section 4.1.)
 */
function getFightSettings(store, catchable) {
    const inheritedTier = store.difficultyTiers[catchable.rarity];

    // A missing tier should already have been reported by the validator, but
    // never crash over it - fall back to an empty set of settings.
    const baseSettings = inheritedTier ? inheritedTier : {};

    if (!catchable.fight_override) {
        return Object.assign({}, baseSettings);
    }

    return Object.assign({}, baseSettings, catchable.fight_override);
}

/**
 * A short human description of what kind of thing an entry is, for the UI.
 */
function describeStoreName(storeName) {
    const friendlyNames = {
        rods: "Rod",
        reels: "Reel",
        lines: "Line",
        baits: "Bait",
        lures: "Lure",
        rigs: "Rig",
        fish: "Fish",
        junk: "Junk",
        special: "Special",
        locations: "Location",
        tackleboxes: "Tackle Box",
        sounds: "Sound",
        upgrades: "Upgrade",
        boats: "Boat"
    };
    return friendlyNames[storeName] || storeName;
}
