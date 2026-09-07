// ---------------------------------------------------------------------------
// save-slots.js
// Multiple named save files, layered on top of save.js's single-save engine.
//
// Every slot is its own independent save, at its own storage key, with its
// own version number - save.js's migration steps run per slot exactly the
// same way they always have (design spec section 11). This file only
// decides WHICH key a save reads from and writes to, and keeps a small index
// of what slots exist. (Roadmap Phase 18, your item 11.)
// ---------------------------------------------------------------------------

const SAVE_SLOT_PREFIX = "fish_happens_save_slot_";
const SAVE_SLOT_INDEX_KEY = "fish_happens_save_slots_index";
const FORCE_PICKER_KEY = "fish_happens_force_slot_picker";

function slotStorageKey(slotId) {
    return SAVE_SLOT_PREFIX + slotId;
}

function loadSlotIndex() {
    try {
        const raw = window.localStorage.getItem(SAVE_SLOT_INDEX_KEY);
        if (!raw) {
            return null;
        }
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.slots) || typeof parsed.nextSlotNumber !== "number") {
            return null;
        }
        return parsed;
    } catch (storageError) {
        return null;
    }
}

function saveSlotIndex(index) {
    try {
        window.localStorage.setItem(SAVE_SLOT_INDEX_KEY, JSON.stringify(index));
        return true;
    } catch (storageError) {
        return false;
    }
}

/**
 * Makes sure a slot index exists, creating one the first time this runs.
 *
 * A save from before slots existed is copied into Slot 1 automatically -
 * nobody loses a game to this feature. The old save is left exactly where it
 * was, at its own key; only a copy of it moves into the new slot layer, so
 * even a failure partway through this leaves the original untouched.
 */
function ensureSlotIndex() {
    const existing = loadSlotIndex();
    if (existing) {
        return existing;
    }

    const freshIndex = { nextSlotNumber: 1, slots: [] };

    if (hasSavedGame(STORAGE_KEY)) {
        const legacyText = window.localStorage.getItem(STORAGE_KEY);
        const slotNumber = freshIndex.nextSlotNumber;

        try {
            window.localStorage.setItem(slotStorageKey("slot-" + slotNumber), legacyText);
            freshIndex.slots.push({ slotId: "slot-" + slotNumber, name: "Slot 1" });
            freshIndex.nextSlotNumber += 1;
        } catch (storageError) {
            // Storage would not take the copy. The legacy save is still
            // sitting untouched at its own key, so nothing has been lost -
            // the index is just left empty, same as a brand new browser.
        }
    }

    saveSlotIndex(freshIndex);
    return freshIndex;
}

function listSlots() {
    return ensureSlotIndex().slots.slice();
}

/**
 * A quick look at what is in a slot, without fully loading or migrating it -
 * for the picker screen, which needs to show something before deciding which
 * save to actually open.
 *
 * Returns null when the slot cannot be read at all (corrupted storage).
 */
function peekSlotSummary(store, slotId) {
    try {
        const raw = window.localStorage.getItem(slotStorageKey(slotId));
        if (!raw) {
            return null;
        }
        const parsed = JSON.parse(raw);
        const location = findById(store, parsed.world && parsed.world.location);

        return {
            day: (parsed.world && typeof parsed.world.day === "number") ? parsed.world.day : null,
            money: typeof parsed.money === "number" ? parsed.money : null,
            locationName: location ? location.name : null
        };
    } catch (parseError) {
        return null;
    }
}

/**
 * Starts a brand new slot with a fresh game in it.
 * desiredName defaults to "Slot <n>" using the slot's own ever-increasing
 * number, so a default name is never reused even after earlier slots are
 * deleted.
 */
function createNewSlot(store, desiredName) {
    const index = ensureSlotIndex();
    const slotNumber = index.nextSlotNumber;
    index.nextSlotNumber += 1;

    const slotId = "slot-" + slotNumber;
    const name = (desiredName && desiredName.trim()) ? desiredName.trim() : ("Slot " + slotNumber);

    const freshState = createNewGameState(store);
    ensureFreeBaitAvailable(store, freshState);
    saveGame(freshState, slotStorageKey(slotId));

    index.slots.push({ slotId: slotId, name: name });
    saveSlotIndex(index);

    return slotId;
}

/**
 * Duplicates a slot's save exactly as it stands into a new slot. Returns the
 * new slot's id, or null if the source slot could not be found or read.
 */
function copySlot(sourceSlotId, desiredName) {
    const index = ensureSlotIndex();
    const sourceRecord = index.slots.find(function (record) { return record.slotId === sourceSlotId; });
    if (!sourceRecord) {
        return null;
    }

    const sourceText = window.localStorage.getItem(slotStorageKey(sourceSlotId));
    if (sourceText === null) {
        return null;
    }

    const slotNumber = index.nextSlotNumber;
    const newSlotId = "slot-" + slotNumber;
    const name = (desiredName && desiredName.trim()) ? desiredName.trim() : ("Copy of " + sourceRecord.name);

    try {
        window.localStorage.setItem(slotStorageKey(newSlotId), sourceText);
    } catch (storageError) {
        return null;
    }

    index.nextSlotNumber += 1;
    index.slots.push({ slotId: newSlotId, name: name });
    saveSlotIndex(index);

    return newSlotId;
}

/**
 * Removes a slot for good - its save data and its entry in the index. Its
 * slotId is never reused, since nextSlotNumber only ever counts up.
 */
function deleteSlot(slotId) {
    const index = ensureSlotIndex();
    const remaining = index.slots.filter(function (record) { return record.slotId !== slotId; });
    if (remaining.length === index.slots.length) {
        return false;
    }

    index.slots = remaining;
    saveSlotIndex(index);
    deleteSavedGame(slotStorageKey(slotId));
    return true;
}

function renameSlot(slotId, newName) {
    const trimmed = (newName || "").trim();
    if (!trimmed) {
        return false;
    }

    const index = ensureSlotIndex();
    const record = index.slots.find(function (entry) { return entry.slotId === slotId; });
    if (!record) {
        return false;
    }

    record.name = trimmed;
    saveSlotIndex(index);
    return true;
}

/**
 * Reads a slot's save exactly as save.js would for a single-save game - same
 * version migration, same missing-content cleanup, same "start fresh if it
 * cannot be read" fallback - just pointed at this slot's own storage key.
 */
function loadSlot(store, slotId) {
    return loadGameOrStartNew(store, slotStorageKey(slotId));
}

/**
 * Checks that a piece of parsed JSON at least looks like a Fish Happens save,
 * without fully loading it. An imported file can be anything at all, and a
 * garbled or unrelated file should be rejected with a clear reason rather
 * than silently doing something strange with it.
 */
function looksLikeASave(parsedJson) {
    return Boolean(parsedJson)
        && typeof parsedJson === "object"
        && typeof parsedJson.saveVersion === "number"
        && typeof parsedJson.world === "object" && parsedJson.world !== null
        && typeof parsedJson.inventory === "object" && parsedJson.inventory !== null;
}

/**
 * Creates a new slot from an imported save file's raw text.
 * Returns { ok: true, slotId } or { ok: false, message }.
 */
function importSlotFromText(fileText, desiredName) {
    let parsed = null;
    try {
        parsed = JSON.parse(fileText, restoreInfinityAfterLoading);
    } catch (parseError) {
        return { ok: false, message: "That file is not readable JSON, so it cannot be a Fish Happens save." };
    }

    if (!looksLikeASave(parsed)) {
        return { ok: false, message: "That file does not look like a Fish Happens save." };
    }

    const index = ensureSlotIndex();
    const slotNumber = index.nextSlotNumber;
    const slotId = "slot-" + slotNumber;
    const name = (desiredName && desiredName.trim()) ? desiredName.trim() : "Imported save";

    try {
        window.localStorage.setItem(slotStorageKey(slotId), JSON.stringify(parsed, replaceInfinityForSaving));
    } catch (storageError) {
        return { ok: false, message: "Your browser would not let the game store the imported save." };
    }

    index.nextSlotNumber += 1;
    index.slots.push({ slotId: slotId, name: name });
    saveSlotIndex(index);

    return { ok: true, slotId: slotId };
}

/**
 * Works out how the game should start: straight into one slot with no menu
 * at all, or into the picker so the player can choose.
 *
 * There is nothing to choose between when there is at most one slot, so the
 * menu only appears once a second save actually exists - the same "no added
 * friction until there is a real decision to make" rule the rest of the
 * game follows. A brand new browser (zero slots, nothing to migrate either)
 * gets Slot 1 created and played immediately, exactly as the game has
 * always behaved before this phase.
 *
 * Returns { mode: "play", slotId } or { mode: "picker" }.
 */
function decideStartupSlot(store) {
    const forced = consumeForcedSlotPickerRequest();
    const index = ensureSlotIndex();

    if (!forced && index.slots.length === 0) {
        return { mode: "play", slotId: createNewSlot(store) };
    }

    if (!forced && index.slots.length === 1) {
        return { mode: "play", slotId: index.slots[0].slotId };
    }

    return { mode: "picker" };
}

/**
 * Asks for the slot picker to show on the very next load, even in the
 * common one-slot case where it would otherwise be skipped. Used by the
 * "Switch to another save" button, which has to reach the menu somehow even
 * when there is currently only one save to show in it.
 */
function requestSlotPickerOnNextLoad() {
    try {
        window.localStorage.setItem(FORCE_PICKER_KEY, "1");
    } catch (storageError) {
        // Worst case the picker just does not force itself open next time,
        // and the player lands back in whatever slot they were already in.
    }
}

function consumeForcedSlotPickerRequest() {
    try {
        const wasRequested = window.localStorage.getItem(FORCE_PICKER_KEY) === "1";
        window.localStorage.removeItem(FORCE_PICKER_KEY);
        return wasRequested;
    } catch (storageError) {
        return false;
    }
}
