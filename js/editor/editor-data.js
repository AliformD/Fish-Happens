// ---------------------------------------------------------------------------
// editor-data.js
// The editor's copy of the content: what is on disk, what you have changed,
// undo, and the game's own checks run against your changes.
//
// Two copies of every data file are kept:
//   base  - the file as it is in your game folder right now
//   files - your working copy, with every edit you have made
// A file is "changed" when the two differ. Export writes only those.
//
// Nothing about fish, gear or places is written in here. Every list, field
// and choice the editor shows comes from the data files and the game's own
// rules (js/data/schemas.js, manifest.js and the vocabulary in
// game_config.json), so new content shows up in the editor by itself.
// ---------------------------------------------------------------------------

const EDITOR_DRAFT_KEY = "fishHappensEditor.draft";

const ED = {
    files: {},
    base: {},
    layouts: {},
    source: "bundle",
    dataFolder: null,
    undoStack: [],
    redoStack: [],
    newIds: new Set(),
    version: 0,
    listeners: [],
    storeCache: { working: null, base: null }
};

function edClone(value) {
    return value === undefined ? undefined : JSON.parse(JSON.stringify(value));
}

function edSame(a, b) {
    return JSON.stringify(a) === JSON.stringify(b);
}

/** A short fingerprint of a file, so a saved draft knows what it was based on. */
function edFingerprint(value) {
    const text = JSON.stringify(value);
    let hash = 5381;
    for (let i = 0; i < text.length; i++) {
        hash = ((hash * 33) ^ text.charCodeAt(i)) >>> 0;
    }
    return hash.toString(36) + "-" + text.length;
}

function edOnChange(listener) {
    ED.listeners.push(listener);
}

function edNotify(reason) {
    ED.version += 1;
    ED.storeCache.working = null;
    for (const listener of ED.listeners) {
        listener(reason);
    }
}

// ---------------------------------------------------------------------------
// Loading
// ---------------------------------------------------------------------------

/** Starts from the content bundle the game itself plays. */
function edLoadFromBundle() {
    ED.base = edClone(GameContent.files);
    ED.files = edClone(ED.base);
    ED.layouts = {};
    ED.source = "bundle";
    ED.undoStack = [];
    ED.redoStack = [];
    ED.storeCache.base = null;
}

/**
 * Starts from the real .json files, read out of your data folder. These are
 * the true source (the bundle can be out of date), and reading the text lets
 * the editor save each file back in its own layout.
 *
 * texts is { "rods.json": "...file text..." }. Returns a list of
 * { fileName, problem } for any file that is not valid JSON; those files
 * keep the bundle's copy so the editor still opens.
 */
function edLoadFromTexts(texts) {
    const problems = [];
    const base = edClone(GameContent.files);
    const layouts = {};
    for (const fileName of Object.keys(texts)) {
        try {
            const parsed = parseJsonWithLayout(texts[fileName]);
            base[fileName] = parsed.value;
            layouts[fileName] = parsed.layout;
        } catch (error) {
            problems.push({ fileName: fileName, problem: "This file is not valid JSON, so the editor is"
                + " showing the copy the game last built instead. " + error.message });
        }
    }
    ED.base = base;
    ED.files = edClone(base);
    ED.layouts = layouts;
    ED.source = "folder";
    ED.undoStack = [];
    ED.redoStack = [];
    ED.newIds = new Set();
    ED.storeCache.base = null;
    return problems;
}

// ---------------------------------------------------------------------------
// The kinds of content, worked out from the game's own file list
// ---------------------------------------------------------------------------

const EDITOR_SECTION_NAMES = {
    fish: "Fish", junk: "Junk", special: "Treasure and specials",
    rods: "Rods", reels: "Reels", lines: "Lines", baits: "Bait", lures: "Lures", rigs: "Rigs",
    locations: "Places", tackleboxes: "Boxes", upgrades: "Storage upgrades", boats: "Boats",
    weatherProfiles: "Weather", sounds: "Sounds",
    gameConfig: "Game settings", difficultyTiers: "Fight difficulty"
};

/**
 * One entry per kind of content: { key, label, schemaName, fileNames, isList }.
 * Built from CONTENT_FILES (js/data/manifest.js), so a new data file shows up
 * here as soon as the game knows about it.
 */
function edSections() {
    const byKey = {};
    const order = [];
    for (const entry of CONTENT_FILES) {
        if (!byKey[entry.storeAs]) {
            byKey[entry.storeAs] = {
                key: entry.storeAs,
                label: EDITOR_SECTION_NAMES[entry.storeAs] || readableId(entry.storeAs),
                schemaName: entry.schemaName,
                fileNames: [],
                isList: entry.shape === "list"
            };
            order.push(entry.storeAs);
        }
        byKey[entry.storeAs].fileNames.push(entry.fileName);
    }
    return order.map(key => byKey[key]);
}

function edSection(key) {
    return edSections().find(section => section.key === key) || null;
}

/** Every entry in one kind of content: [{ fileName, index, record }]. */
function edEntries(sectionKey) {
    const section = edSection(sectionKey);
    if (!section || !section.isList) {
        return [];
    }
    const entries = [];
    for (const fileName of section.fileNames) {
        const list = ED.files[fileName];
        if (!Array.isArray(list)) {
            continue;
        }
        list.forEach((record, index) => entries.push({ fileName: fileName, index: index, record: record }));
    }
    return entries;
}

/** Which kind of content a file belongs to. */
function edSectionForFile(fileName) {
    return edSections().find(section => section.fileNames.includes(fileName)) || null;
}

/** Finds an entry by id anywhere in the editor's working copy. */
function edFindEntry(recordId) {
    for (const section of edSections()) {
        for (const entry of edEntries(section.key)) {
            if (entry.record && entry.record.id === recordId) {
                return Object.assign({ sectionKey: section.key }, entry);
            }
        }
    }
    return null;
}

/** All records in a store, by the store name schemas.js uses ("locations", "baits"...). */
function edRecordsInStore(storeName) {
    const names = Array.isArray(storeName) ? storeName : [storeName];
    const records = [];
    for (const name of names) {
        for (const entry of CONTENT_FILES) {
            if ((entry.storeAs === name || entry.mergeInto === name) && Array.isArray(ED.files[entry.fileName])) {
                for (const record of ED.files[entry.fileName]) {
                    if (record && typeof record.id === "string") {
                        records.push(record);
                    }
                }
            }
        }
    }
    return records;
}

function edNameOf(recordId) {
    const found = edFindEntry(recordId);
    return found && found.record.name ? found.record.name : readableId(recordId);
}

// ---------------------------------------------------------------------------
// Changing things
// ---------------------------------------------------------------------------

/**
 * Makes one change to one file. change(fileData) edits the file in place.
 * Every call is one step of Undo.
 */
function edChange(fileName, label, change) {
    ED.undoStack.push({ fileName: fileName, label: label, before: edClone(ED.files[fileName]) });
    if (ED.undoStack.length > 300) {
        ED.undoStack.shift();
    }
    ED.redoStack = [];
    change(ED.files[fileName]);
    edSaveDraft();
    edNotify("edit");
}

/** Changes several files as one Undo step (moving a fish between files). */
function edChangeMany(fileNames, label, change) {
    const before = {};
    for (const fileName of fileNames) {
        before[fileName] = edClone(ED.files[fileName]);
    }
    ED.undoStack.push({ many: before, label: label });
    ED.redoStack = [];
    change();
    edSaveDraft();
    edNotify("edit");
}

function edUndo() {
    const step = ED.undoStack.pop();
    if (!step) {
        return null;
    }
    if (step.many) {
        const now = {};
        for (const fileName of Object.keys(step.many)) {
            now[fileName] = ED.files[fileName];
            ED.files[fileName] = step.many[fileName];
        }
        ED.redoStack.push({ many: now, label: step.label });
    } else {
        ED.redoStack.push({ fileName: step.fileName, label: step.label, before: ED.files[step.fileName] });
        ED.files[step.fileName] = step.before;
    }
    edSaveDraft();
    edNotify("undo");
    return step.label;
}

function edRedo() {
    const step = ED.redoStack.pop();
    if (!step) {
        return null;
    }
    if (step.many) {
        const now = {};
        for (const fileName of Object.keys(step.many)) {
            now[fileName] = ED.files[fileName];
            ED.files[fileName] = step.many[fileName];
        }
        ED.undoStack.push({ many: now, label: step.label });
    } else {
        ED.undoStack.push({ fileName: step.fileName, label: step.label, before: ED.files[step.fileName] });
        ED.files[step.fileName] = step.before;
    }
    edSaveDraft();
    edNotify("redo");
    return step.label;
}

/** Throws away every change and goes back to what is on disk. */
function edDiscardAll() {
    ED.files = edClone(ED.base);
    ED.undoStack = [];
    ED.redoStack = [];
    ED.newIds = new Set();
    edClearDraft();
    edNotify("discard");
}

function edChangedFiles() {
    return Object.keys(ED.files).filter(fileName => !edSame(ED.files[fileName], ED.base[fileName])).sort();
}

// Reading and writing a value deep inside a record, by a path like
// ["requires", "bait_tags"].
function edGetAt(root, pathParts) {
    let at = root;
    for (const part of pathParts) {
        if (at === null || at === undefined) {
            return undefined;
        }
        at = at[part];
    }
    return at;
}

/** Sets a value at a path, making any blocks on the way. undefined removes it. */
function edSetAt(root, pathParts, value, fieldOrder) {
    let at = root;
    for (let i = 0; i < pathParts.length - 1; i++) {
        const part = pathParts[i];
        if (at[part] === null || typeof at[part] !== "object") {
            at[part] = {};
        }
        at = at[part];
    }
    const last = pathParts[pathParts.length - 1];
    if (value === undefined) {
        if (Array.isArray(at)) {
            at.splice(last, 1);
        } else {
            delete at[last];
        }
        return;
    }
    if (Array.isArray(at) || Object.prototype.hasOwnProperty.call(at, last) || !fieldOrder) {
        at[last] = value;
        return;
    }
    // A new field goes where the game's rules list it, not at the very end,
    // so the file reads in the usual order.
    const wanted = fieldOrder.indexOf(last);
    const keys = Object.keys(at);
    let insertBefore = null;
    if (wanted >= 0) {
        insertBefore = keys.find(key => fieldOrder.indexOf(key) > wanted) || null;
    }
    if (insertBefore === null) {
        at[last] = value;
        return;
    }
    const rebuilt = {};
    for (const key of keys) {
        if (key === insertBefore) {
            rebuilt[last] = value;
        }
        rebuilt[key] = at[key];
    }
    for (const key of keys) {
        delete at[key];
    }
    Object.assign(at, rebuilt);
}

/** Turns a name like "Alligator Gar" into a free id like "alligator_gar". */
function edMakeId(name, suffix) {
    const base = String(name || "new").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "new";
    let id = suffix ? base + "_" + suffix : base;
    let counter = 2;
    while (edFindEntry(id)) {
        id = (suffix ? base + "_" + suffix : base) + "_" + counter;
        counter += 1;
    }
    return id;
}

/** Every place anything else in the files mentions this id (for deleting). */
function edFindMentions(recordId) {
    const mentions = [];
    function look(value, fileName, where) {
        if (typeof value === "string") {
            if (value === recordId) {
                mentions.push({ fileName: fileName, where: where });
            }
            return;
        }
        if (value === null || typeof value !== "object") {
            return;
        }
        if (Array.isArray(value)) {
            value.forEach(item => look(item, fileName, where));
            return;
        }
        for (const key of Object.keys(value)) {
            if (key === recordId) {
                mentions.push({ fileName: fileName, where: where });
            }
            look(value[key], fileName, where);
        }
    }
    for (const fileName of Object.keys(ED.files)) {
        const data = ED.files[fileName];
        if (Array.isArray(data)) {
            for (const record of data) {
                if (record && record.id !== recordId) {
                    look(record, fileName, record && record.name ? record.name : fileName);
                }
            }
        } else {
            look(data, fileName, fileName);
        }
    }
    return mentions;
}

// ---------------------------------------------------------------------------
// Running the game's own rules on your changes
// ---------------------------------------------------------------------------

/**
 * Checks a set of files with the game's own validator and builds the same
 * content store the game builds. which is "working" (your changes) or
 * "base" (what is on disk). Cached until the next edit.
 */
function edBuildStore(which) {
    if (ED.storeCache[which]) {
        return ED.storeCache[which];
    }
    const source = which === "base" ? ED.base : ED.files;
    // The validator fills category numbers into gear as it goes, so it gets
    // its own copy to work on.
    const rawFiles = {};
    const loadProblems = [];
    for (const entry of CONTENT_FILES) {
        const data = source[entry.fileName];
        if (data === undefined) {
            loadProblems.push({ fileName: entry.fileName, problem: "This file is missing." });
            continue;
        }
        if ((entry.shape === "list") !== Array.isArray(data)) {
            loadProblems.push({ fileName: entry.fileName, problem: entry.shape === "list"
                ? "This file should hold a list." : "This file should hold a single block." });
            continue;
        }
        rawFiles[entry.fileName] = edClone(data);
    }
    let result;
    try {
        const validation = validateAllContent(rawFiles, loadProblems);
        const store = buildContentStore(validation.acceptedByFile, validation.vocabulary);
        result = { store: store, problems: validation.problems, vocabulary: validation.vocabulary, crashed: null };
    } catch (error) {
        result = { store: null, problems: [], vocabulary: edVocabulary(), crashed: error };
    }
    ED.storeCache[which] = result;
    return result;
}

/** The game's word lists (depths, seasons, rarities...), from game_config.json. */
function edVocabulary() {
    const config = ED.files["game_config.json"] || {};
    return Object.assign({}, FALLBACK_VOCABULARY, config.vocabulary || {});
}

/** Every tag any bait, lure or rig carries - what a fish's "bites on" can use. */
function edKnownTags(fromFiles) {
    const tags = [];
    for (const fileName of fromFiles) {
        for (const record of ED.files[fileName] || []) {
            for (const tag of (record && record.tags) || []) {
                if (!tags.includes(tag)) {
                    tags.push(tag);
                }
            }
        }
    }
    return tags.sort();
}

/** Every value one field has across a kind of content, most common first. */
function edValuesSeen(sectionKey, fieldName) {
    const counts = {};
    for (const entry of edEntries(sectionKey)) {
        const value = entry.record ? entry.record[fieldName] : undefined;
        const list = Array.isArray(value) ? value : [value];
        for (const item of list) {
            if (typeof item === "string" && item !== "") {
                counts[item] = (counts[item] || 0) + 1;
            }
        }
    }
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b));
}

// ---------------------------------------------------------------------------
// Prices, the same way the game works them out
// ---------------------------------------------------------------------------

/**
 * What a fish sells for at one place before size and bonuses:
 * base value x the water's price multiplier x the place's own nudge.
 * Also hands back the smallest and biggest size prices.
 */
function edPriceAt(record, locationId) {
    const config = ED.files["game_config.json"] || {};
    const economy = config.economy || {};
    const location = (ED.files["locations.json"] || []).find(place => place.id === locationId);
    if (!location || typeof record.base_value !== "number") {
        return null;
    }
    const tierMultipliers = economy.tier_price_multipliers || {};
    const tier = typeof tierMultipliers[location.tier] === "number" ? tierMultipliers[location.tier] : 1;
    const nudge = typeof location.sell_price_multiplier === "number" ? location.sell_price_multiplier : 1;
    const price = record.type === "fish" ? record.base_value * tier * nudge : record.base_value;
    const small = typeof economy.size_multiplier_at_min_size === "number" ? economy.size_multiplier_at_min_size : 1;
    const big = typeof economy.size_multiplier_at_max_size === "number" ? economy.size_multiplier_at_max_size : 1;
    return { price: price, smallest: price * small, biggest: price * big, location: location };
}

/**
 * The place a fish calls home, used as "here" in the fish table: the place
 * whose fish file it is kept in, if it lives there, else its first place.
 */
function edHomeOf(record, fileName) {
    const places = record && record.requires && Array.isArray(record.requires.locations) ? record.requires.locations : [];
    const fromFile = fileName ? (fileName.match(/^fish_(.+)\.json$/) || [])[1] : null;
    if (fromFile && places.includes(fromFile)) {
        return fromFile;
    }
    return places[0] || null;
}

/** "Cypress Creek" rather than "Cypress Creek, Texas", for tight spaces. */
function edShortName(recordId) {
    return edNameOf(recordId).split(",")[0];
}

/** Money and odds rounded for reading: 1.0005 shows as 1, 17.2 as 17.2. */
function edRound(value) {
    if (typeof value !== "number") { return value; }
    return Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 100) / 100;
}

// ---------------------------------------------------------------------------
// Saving your work in the browser as you go
// ---------------------------------------------------------------------------

function edSaveDraft() {
    try {
        const draft = { savedAt: Date.now(), files: {}, newIds: Array.from(ED.newIds) };
        for (const fileName of edChangedFiles()) {
            draft.files[fileName] = { base: edFingerprint(ED.base[fileName]), data: ED.files[fileName] };
        }
        if (Object.keys(draft.files).length === 0) {
            window.localStorage.removeItem(EDITOR_DRAFT_KEY);
        } else {
            window.localStorage.setItem(EDITOR_DRAFT_KEY, JSON.stringify(draft));
        }
    } catch (error) {
        // Private windows and full storage can refuse. The editor still works;
        // it just cannot bring your changes back after the tab closes.
    }
}

function edClearDraft() {
    try {
        window.localStorage.removeItem(EDITOR_DRAFT_KEY);
    } catch (error) {
        // Nothing to clear.
    }
}

/**
 * Looks for changes left over from last time. Returns
 * { matching: [fileNames], outdated: [fileNames], savedAt } or null.
 * "outdated" files changed on disk since the edits were made.
 */
function edReadDraft() {
    let draft = null;
    try {
        draft = JSON.parse(window.localStorage.getItem(EDITOR_DRAFT_KEY) || "null");
    } catch (error) {
        return null;
    }
    if (!draft || !draft.files || Object.keys(draft.files).length === 0) {
        return null;
    }
    const matching = [];
    const outdated = [];
    for (const fileName of Object.keys(draft.files)) {
        if (ED.base[fileName] !== undefined && edFingerprint(ED.base[fileName]) === draft.files[fileName].base) {
            matching.push(fileName);
        } else {
            outdated.push(fileName);
        }
    }
    return { draft: draft, matching: matching, outdated: outdated, savedAt: draft.savedAt };
}

/** Puts leftover changes back. includeOutdated also restores files that changed on disk since. */
function edApplyDraft(found, includeOutdated) {
    const names = found.matching.concat(includeOutdated ? found.outdated : []);
    for (const fileName of names) {
        ED.files[fileName] = edClone(found.draft.files[fileName].data);
    }
    ED.newIds = new Set(found.draft.newIds || []);
    edSaveDraft();
    edNotify("draft");
}

// ---------------------------------------------------------------------------
// Writing the files out
// ---------------------------------------------------------------------------

/** One file as text, in its original layout when the editor read the real file. */
function edFileText(fileName) {
    return formatJsonWithLayout(ED.files[fileName], ED.layouts[fileName] || null);
}

// The same header tools/build-content.mjs writes. The self-test checks the
// two bundles match, so a game built either way is identical.
const EDITOR_BUNDLE_HEADER = [
    "// -------------------------------------------------------------------------",
    "// content-bundle.js",
    "// GENERATED FILE - DO NOT EDIT. Your changes here would be overwritten.",
    "//",
    "// Every file in the data folder, packed into one script so that the browser",
    "// can read it straight off your hard drive. Edit the .json files instead,",
    "// then run:",
    "//",
    "//     node tools/build-content.mjs",
    "//",
    "// See docs/adding-content.md.",
    "// -------------------------------------------------------------------------",
    ""
].join("\n");

/** data/content-bundle.js for a set of files, exactly as build-content.mjs makes it. */
function edBuildBundleText(files) {
    const parts = [EDITOR_BUNDLE_HEADER];
    for (const fileName of Object.keys(files).sort()) {
        parts.push("defineContent(" + JSON.stringify(fileName) + ", "
            + JSON.stringify(files[fileName], null, 2) + ");\n");
    }
    return parts.join("\n");
}

/** After a save, what is on disk is what you had. */
function edMarkSaved(fileNames) {
    for (const fileName of fileNames) {
        const text = edFileText(fileName);
        const parsed = parseJsonWithLayout(text);
        ED.base[fileName] = parsed.value;
        ED.layouts[fileName] = parsed.layout;
    }
    ED.storeCache.base = null;
    if (edChangedFiles().length === 0) {
        ED.newIds = new Set();
        edClearDraft();
    } else {
        edSaveDraft();
    }
    edNotify("saved");
}
