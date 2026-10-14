// ---------------------------------------------------------------------------
// save.js
// Saving to and loading from the browser's local storage.
//
// Two rules from design spec section 11 drive this whole file:
//
//   1. Every save carries a version number, and old saves are UPGRADED rather
//      than thrown away. Content will change constantly; saves must survive it.
//   2. If a save refers to content that no longer exists, that one entry is
//      skipped with a warning. Never crash on load.
// ---------------------------------------------------------------------------

const STORAGE_KEY = "fish_happens_save_v1";

/**
 * Writes the game state to local storage.
 * Returns true when it worked, false when the browser refused (private mode,
 * storage full, or storage disabled entirely).
 *
 * storageKey defaults to the single legacy save slot, so every call site from
 * before save-slots.js existed keeps working unchanged. A specific save slot
 * passes its own key instead - see js/game/save-slots.js.
 */
function saveGame(gameState, storageKey) {
    try {
        const asText = JSON.stringify(gameState, replaceInfinityForSaving);
        window.localStorage.setItem(storageKey || STORAGE_KEY, asText);
        return true;
    } catch (storageError) {
        console.warn("Could not save the game:", storageError);
        return false;
    }
}

/**
 * JSON has no way to write Infinity, and the free bait stack uses it for
 * "never runs out". This swaps it for a marker on the way out.
 */
function replaceInfinityForSaving(keyName, value) {
    if (value === Infinity) {
        return "__infinity__";
    }
    return value;
}

function restoreInfinityAfterLoading(keyName, value) {
    if (value === "__infinity__") {
        return Infinity;
    }
    return value;
}

function hasSavedGame(storageKey) {
    try {
        return window.localStorage.getItem(storageKey || STORAGE_KEY) !== null;
    } catch (storageError) {
        return false;
    }
}

function deleteSavedGame(storageKey) {
    try {
        window.localStorage.removeItem(storageKey || STORAGE_KEY);
        return true;
    } catch (storageError) {
        return false;
    }
}

/**
 * Brings an older save up to the current version, one step at a time.
 *
 * WHEN YOU CHANGE THE SAVE SHAPE:
 *   1. Raise CURRENT_SAVE_VERSION in state.js by one.
 *   2. Add a step below that turns the old shape into the new one.
 * Each step only has to handle going up by one version, which keeps them small.
 */
const MIGRATION_STEPS = {

    /**
     * Version 1 to 2 - Phase 5, when price decay learned to recover over time.
     *
     * Version 1 stored sold counts as a plain number:
     *     soldCounts: { "largemouth_bass": 4 }
     *
     * Version 2 needs to know WHEN each was last sold, so the market can
     * forget about it over the following days:
     *     soldCounts: { "largemouth_bass": { count: 4, lastSoldDay: 12 } }
     *
     * Old counts are kept and dated to the current day, so nobody loses their
     * sales history - the recovery clock simply starts now.
     */
    1: function upgradeFromOneToTwo(oldSave) {
        const rebuiltCounts = {};
        const today = (oldSave.world && typeof oldSave.world.day === "number")
            ? oldSave.world.day : 1;

        for (const contentId of Object.keys(oldSave.soldCounts || {})) {
            const oldValue = oldSave.soldCounts[contentId];

            rebuiltCounts[contentId] = (typeof oldValue === "number")
                ? { count: oldValue, lastSoldDay: today }
                : oldValue;
        }

        oldSave.soldCounts = rebuiltCounts;

        // Rotating bonuses did not exist in version 1. An empty board and a
        // roll due immediately means the first one appears on the next cast.
        oldSave.activeBonuses = [];
        oldSave.nextBonusRollMinute = 0;

        oldSave.saveVersion = 2;
        return oldSave;
    }
};

function migrateSave(loadedSave, warnings) {
    let workingSave = loadedSave;
    let safetyCounter = 0;

    while (workingSave.saveVersion < CURRENT_SAVE_VERSION) {
        const step = MIGRATION_STEPS[workingSave.saveVersion];

        if (!step) {
            warnings.push("This save is from version " + workingSave.saveVersion
                + " and there is no upgrade step to version " + (workingSave.saveVersion + 1)
                + ". Loading it as-is, which may behave oddly.");
            workingSave.saveVersion = CURRENT_SAVE_VERSION;
            break;
        }

        workingSave = step(workingSave);

        // A broken migration step could loop forever. Bail out rather than
        // freeze the browser tab.
        safetyCounter += 1;
        if (safetyCounter > 50) {
            warnings.push("Stopped upgrading this save after 50 steps - something is wrong"
                + " with the migration steps in save.js.");
            break;
        }
    }

    return workingSave;
}

/**
 * Removes anything that points at content which no longer exists.
 * Collects a plain-language warning for each one so the player (and you) can
 * see what was dropped and why.
 */
function removeMissingContent(store, gameState, warnings) {

    function contentExists(contentId) {
        return contentId !== null && contentId !== undefined && store.byId[contentId] !== undefined;
    }

    // Content that was folded into something else carries over as what it
    // became, instead of vanishing from the save. game_config's
    // retired_content block maps each old id to its replacement - the five
    // finesse rigs that became one Finesse Rig, say. (Angel, 2026-10-03.)
    const retiredContent = (store.gameConfig && store.gameConfig.retired_content) || {};
    function replacementFor(contentId) {
        const replacement = retiredContent[contentId];
        return typeof replacement === "string" && contentExists(replacement) ? replacement : null;
    }
    for (const storeName of Object.keys(gameState.inventory || {})) {
        const list = gameState.inventory[storeName];
        if (!Array.isArray(list)) {
            continue;
        }
        for (const item of list) {
            if (item && !contentExists(item.contentId) && replacementFor(item.contentId)) {
                const replacement = replacementFor(item.contentId);
                warnings.push("Your " + capitaliseFirstLetter(readableId(item.contentId)) + " is now a "
                    + store.byId[replacement].name + " - it was folded into that.");
                item.contentId = replacement;
            }
        }
    }
    for (const saved of gameState.savedSetups || []) {
        for (const slotName of Object.keys((saved && saved.slots) || {})) {
            const contentId = saved.slots[slotName];
            if (!contentExists(contentId) && replacementFor(contentId)) {
                saved.slots[slotName] = replacementFor(contentId);
            }
        }
    }

    // Gear, bait, livewell and all four trophy walls hold contentIds. This has to run
    // BEFORE the equipped-setup check below, because that check needs to know
    // the final, pruned gear inventory to tell "instance sold" apart from
    // "instance still owned".
    const storesToClean = ["gear", "bait", "livewell",
        "display_creek", "display_river", "display_lake", "display_ocean"];
    for (const storeName of storesToClean) {
        const list = gameState.inventory[storeName];
        if (!Array.isArray(list)) {
            gameState.inventory[storeName] = [];
            continue;
        }

        const kept = [];
        for (const item of list) {
            if (item && contentExists(item.contentId)) {
                kept.push(item);
            } else if (item) {
                warnings.push("Removed \"" + item.contentId + "\" from your " + storeName
                    + " because it is no longer in the content files.");
            }
        }
        gameState.inventory[storeName] = kept;
    }

    // Equipped setup. Bait still stores a content id; every other slot stores
    // an instance id, which is valid only while that instance is still in the
    // (now-pruned) gear inventory above.
    for (const slotName of Object.keys(gameState.equippedSetup || {})) {
        const storedValue = gameState.equippedSetup[slotName];
        if (storedValue === null || storedValue === undefined) {
            continue;
        }

        if (slotName === "bait") {
            if (!contentExists(storedValue)) {
                warnings.push("Your equipped bait (\"" + storedValue + "\") is no longer in the"
                    + " content files, so that slot has been emptied.");
                gameState.equippedSetup[slotName] = null;
            }
            continue;
        }

        const stillOwned = gameState.inventory.gear.some(item => item.instanceId === storedValue);
        if (!stillOwned) {
            warnings.push("Your equipped " + slotName + " is no longer in your gear, so that slot"
                + " has been emptied.");
            gameState.equippedSetup[slotName] = null;
        }
    }

    // Journal and sale history. These are kept even when the content is gone,
    // because deleting somebody's collection record over a renamed id would be
    // far worse than a stale row. They are just hidden from the journal screen.
    for (const contentId of Object.keys(gameState.journal || {})) {
        if (!contentExists(contentId)) {
            warnings.push("Your journal has a record for \"" + contentId + "\", which is not in the"
                + " content files any more. The record is kept but hidden.");
        }
    }

    // The world has to point at a real location.
    if (!contentExists(gameState.world.location)) {
        const fallbackLocation = store.gameConfig.starting_location;
        warnings.push("Your current location (\"" + gameState.world.location + "\") no longer exists."
            + " Moved you to \"" + fallbackLocation + "\".");
        gameState.world.location = fallbackLocation;
    }

    // A boat rented at a location that has since been deleted from the
    // content files points nowhere useful. Clear it rather than leave it
    // dangling.
    if (gameState.world.boatRental && !contentExists(gameState.world.boatRental.locationId)) {
        gameState.world.boatRental = null;
    }
}

/**
 * Fills in anything a save is missing, so that a save written before a feature
 * existed still loads once that feature is added.
 */
function fillInMissingFields(gameState, freshState) {
    for (const fieldName of Object.keys(freshState)) {
        if (gameState[fieldName] === undefined) {
            gameState[fieldName] = freshState[fieldName];
        }
    }

    // Nested blocks need the same treatment one level down.
    const nestedBlocks = ["world", "inventory", "settings", "equippedSetup"];
    for (const blockName of nestedBlocks) {
        if (typeof gameState[blockName] !== "object" || gameState[blockName] === null) {
            gameState[blockName] = freshState[blockName];
            continue;
        }
        for (const fieldName of Object.keys(freshState[blockName])) {
            if (gameState[blockName][fieldName] === undefined) {
                gameState[blockName][fieldName] = freshState[blockName][fieldName];
            }
        }
    }

    // The volume settings sit one level deeper still, and gain new sliders
    // over time (ambience came after master, effects and music). An older
    // save already has a "sound" block, so the loop above leaves it alone -
    // this fills in any volume it is missing with the new-game default.
    const savedSound = gameState.settings.sound;
    const freshSound = freshState.settings.sound;
    if (typeof savedSound !== "object" || savedSound === null) {
        gameState.settings.sound = freshSound;
    } else {
        for (const fieldName of Object.keys(freshSound)) {
            if (typeof savedSound[fieldName] !== "number") {
                savedSound[fieldName] = freshSound[fieldName];
            }
        }
    }
}

/**
 * Loads the saved game, or starts a new one when there is nothing saved.
 *
 * storageKey defaults to the single legacy save slot; a specific save slot
 * passes its own key instead - see js/game/save-slots.js.
 *
 * Returns { gameState, isNewGame, warnings }.
 */
function loadGameOrStartNew(store, storageKey) {
    const warnings = [];
    const key = storageKey || STORAGE_KEY;
    let savedText = null;

    try {
        savedText = window.localStorage.getItem(key);
    } catch (storageError) {
        warnings.push("This browser will not let the game use local storage, so your progress"
            + " cannot be saved this session.");
    }

    if (!savedText) {
        const freshState = createNewGameState(store);
        ensureFreeBaitAvailable(store, freshState);
        return { gameState: freshState, isNewGame: true, warnings: warnings };
    }

    let loadedSave = null;
    try {
        loadedSave = JSON.parse(savedText, restoreInfinityAfterLoading);
    } catch (parseError) {
        warnings.push("Your saved game could not be read and has been set aside."
            + " A new game has been started. (The old save is still in browser storage.)");
        const freshState = createNewGameState(store);
        ensureFreeBaitAvailable(store, freshState);
        return { gameState: freshState, isNewGame: true, warnings: warnings };
    }

    if (typeof loadedSave.saveVersion !== "number") {
        loadedSave.saveVersion = 1;
    }

    const migrated = migrateSave(loadedSave, warnings);

    // A save from before the tutorial existed belongs to someone already
    // playing, so it gets the tutorial switched off rather than the "on"
    // a new game starts with. They can still turn it on from the More tab.
    if (migrated.settings && typeof migrated.settings === "object"
        && migrated.settings.tutorial === undefined) {
        migrated.settings.tutorial = { on: false, step: 0 };
    }

    // Before fillInMissingFields, which would stamp an old save with the
    // current version and skip the scaling.
    scaleSavedGearCondition(store, migrated);

    const freshState = createNewGameState(store);
    fillInMissingFields(migrated, freshState);
    removeMissingContent(store, migrated, warnings);
    ensureFreeBaitAvailable(store, migrated);

    for (const warningText of warnings) {
        console.warn("Save load:", warningText);
    }

    return { gameState: migrated, isNewGame: false, warnings: warnings };
}
