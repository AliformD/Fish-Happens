// ---------------------------------------------------------------------------
// editor-export.js
// Checking your changes, and getting them into your game folder.
//
// The check is the game's own content checker (js/data/validator.js) - the
// same one play.bat runs - plus a few plain money heads-ups. Export stays
// locked while anything says "Must fix", so a broken file can't reach the
// game.
//
// Saving: Chrome and Edge can write straight into your data folder once you
// pick it. Every browser can download a zip of the changed files instead.
// Either way content-bundle.js is rebuilt too, exactly the way
// tools/build-content.mjs builds it, so the game plays your changes at once.
// ---------------------------------------------------------------------------

function edxCanUseFolders() {
    return typeof window.showDirectoryPicker === "function";
}

/** Reads every .json file in a folder handle: { "rods.json": "text" }. */
async function edxReadJsonFiles(directory) {
    const texts = {};
    for await (const [name, handle] of directory.entries()) {
        if (handle.kind === "file" && name.endsWith(".json")) {
            texts[name] = await (await handle.getFile()).text();
        }
    }
    return texts;
}

/**
 * Asks for your game folder (or its data folder) and reads the real files.
 * Returns the problems list from edLoadFromTexts, or null if cancelled.
 */
async function edxConnectFolder() {
    let picked;
    try {
        picked = await window.showDirectoryPicker({ id: "fish-happens-data", mode: "readwrite" });
    } catch (error) {
        return null;
    }
    let dataFolder = picked;
    try {
        dataFolder = await picked.getDirectoryHandle("data");
    } catch (error) {
        // They picked the data folder itself. That works too.
    }
    const texts = await edxReadJsonFiles(dataFolder);
    if (!texts["game_config.json"]) {
        throw new Error("That folder has no game_config.json. Pick the Fish Happens folder, or the data folder inside it.");
    }
    const keep = edReadDraft();
    const problems = edLoadFromTexts(texts);
    ED.dataFolder = dataFolder;
    edNotify("loaded");
    return { problems: problems, draft: keep };
}

/** For browsers without folder saving: pick the data folder to read it. */
async function edxReadPickedFiles(fileList) {
    const texts = {};
    for (const file of fileList) {
        // Only files sitting directly in a folder called "data", so other
        // .json files elsewhere in the game folder are left alone.
        const parts = (file.webkitRelativePath || file.name).split("/");
        const parent = parts.length >= 2 ? parts[parts.length - 2] : "data";
        if (file.name.endsWith(".json") && parent === "data") {
            texts[file.name] = await file.text();
        }
    }
    if (!texts["game_config.json"]) {
        throw new Error("Those files don't include game_config.json. Pick the data folder inside the game folder.");
    }
    const problems = edLoadFromTexts(texts);
    edNotify("loaded");
    return problems;
}

// ---------------------------------------------------------------------------
// The check
// ---------------------------------------------------------------------------

/** Extra plain-English heads-ups about money that the game's checker doesn't make. */
function edxMoneyHeadsUps() {
    const notes = [];
    const rarities = edVocabulary().rarities || [];
    const fish = edRecordsInStore("fish").filter(record => record.type === "fish");
    for (const place of ED.files["locations.json"] || []) {
        const here = fish.filter(record => record.requires && Array.isArray(record.requires.locations)
            && record.requires.locations.includes(place.id));
        for (const record of here) {
            const rank = rarities.indexOf(record.rarity);
            const rarer = here.filter(other => rarities.indexOf(other.rarity) > rank);
            if (rarer.length === 0 || typeof record.base_value !== "number") { continue; }
            const cheapestRarer = Math.min(...rarer.map(other => other.base_value || 0));
            if (record.base_value > cheapestRarer * 1.5 && edIsChanged(record.id)) {
                notes.push({ severity: "warning", entryLabel: record.id, fileName: (edFindEntry(record.id) || {}).fileName,
                    fieldPath: "base_value",
                    message: record.name + " (" + record.rarity + ") is worth more than some rarer fish at " + place.name
                        + " (base value " + record.base_value + " against " + cheapestRarer + ").",
                    suggestion: "Fine if that is on purpose." });
            }
        }
    }
    return notes;
}

/** True when this entry differs from what is on disk. */
function edIsChanged(recordId) {
    const found = edFindEntry(recordId);
    if (!found) { return false; }
    const base = (ED.base[found.fileName] || []).find(record => record && record.id === recordId);
    return !edSame(found.record, base);
}

function edxRunCheck() {
    const result = edBuildStore("working");
    const problems = result.problems.slice();
    if (result.crashed) {
        problems.unshift({ severity: "error", fileName: "", entryLabel: "", fieldPath: "",
            message: "The game's checker stopped part-way: " + result.crashed.message,
            suggestion: "Undo your last change and try again, or tell Claude what you changed." });
    }
    return problems.concat(edxMoneyHeadsUps());
}

/** What changed in one file, in words: [{ name, lines: [...] }] */
function edxDescribeChanges(fileName) {
    const before = ED.base[fileName];
    const after = ED.files[fileName];
    const out = [];
    function describe(a, b, path, lines) {
        if (edSame(a, b)) { return; }
        const isBlock = v => v !== null && typeof v === "object" && !Array.isArray(v);
        if (isBlock(a) && isBlock(b)) {
            for (const key of new Set(Object.keys(a).concat(Object.keys(b)))) {
                describe(a[key], b[key], path.concat(key), lines);
            }
            return;
        }
        const label = path.map(edLabelFor).join(" › ") || "value";
        const show = v => v === undefined ? "nothing" : Array.isArray(v) ? (v.length ? v.join(", ") : "an empty list")
            : isBlock(v) ? "a block" : String(v);
        if (a === undefined) {
            lines.push("added " + label + ": " + show(b));
        } else if (b === undefined) {
            lines.push("removed " + label);
        } else {
            lines.push(label + ": " + show(a) + " → " + show(b));
        }
    }
    if (Array.isArray(before) && Array.isArray(after)) {
        const beforeById = new Map(before.filter(r => r && r.id).map(r => [r.id, r]));
        const afterById = new Map(after.filter(r => r && r.id).map(r => [r.id, r]));
        for (const record of after) {
            if (!record || !record.id) { continue; }
            const old = beforeById.get(record.id);
            if (!old) {
                out.push({ name: record.name || record.id, lines: ["new"] });
            } else if (!edSame(old, record)) {
                const lines = [];
                describe(old, record, [], lines);
                out.push({ name: record.name || record.id, lines: lines });
            }
        }
        for (const record of before) {
            if (record && record.id && !afterById.has(record.id)) {
                out.push({ name: record.name || record.id, lines: ["deleted"] });
            }
        }
        if (out.length === 0) {
            out.push({ name: "Order", lines: ["entries moved around"] });
        }
    } else {
        const lines = [];
        describe(before, after, [], lines);
        out.push({ name: fileName, lines: lines });
    }
    return out;
}

function edxSummaryText(changed) {
    const parts = [];
    for (const fileName of changed) {
        parts.push(fileName + ":");
        for (const item of edxDescribeChanges(fileName)) {
            parts.push("  " + item.name + ": " + item.lines.join("; "));
        }
    }
    return parts.join("\n");
}

// ---------------------------------------------------------------------------
// Saving
// ---------------------------------------------------------------------------

async function edxSaveToFolder(changed) {
    for (const fileName of changed) {
        const handle = await ED.dataFolder.getFileHandle(fileName, { create: true });
        const writable = await handle.createWritable();
        await writable.write(edFileText(fileName));
        await writable.close();
    }
    const bundle = await ED.dataFolder.getFileHandle("content-bundle.js", { create: true });
    const writable = await bundle.createWritable();
    await writable.write(edBuildBundleText(ED.files));
    await writable.close();
    edMarkSaved(changed);
}

function edxDownload(bytes, fileName, type) {
    const blob = new Blob([bytes], { type: type });
    const link = h("a", { href: URL.createObjectURL(blob), download: fileName });
    document.body.appendChild(link);
    link.click();
    setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 2000);
}

function edxDownloadZip(changed) {
    const files = changed.map(fileName => ({ name: "data/" + fileName, text: edFileText(fileName) }));
    files.push({ name: "data/content-bundle.js", text: edBuildBundleText(ED.files) });
    const stamp = new Date().toISOString().slice(0, 16).replace(/[-:T]/g, "");
    edxDownload(buildZip(files), "fish-happens-changes-" + stamp + ".zip", "application/zip");
}

// ---------------------------------------------------------------------------
// The screen
// ---------------------------------------------------------------------------

function edxRender(main) {
    main.appendChild(h("div", { class: "section-head" }, h("h1", {}, "Check and export")));
    const problems = edxRunCheck();
    const errors = problems.filter(p => p.severity === "error");
    const warnings = problems.filter(p => p.severity === "warning");
    const notes = problems.filter(p => p.severity === "note");
    const changed = edChangedFiles();

    // 1. The check
    const check = h("div", { class: "check" });
    if (errors.length === 0) {
        check.appendChild(h("p", { class: "problem good" }, "✓ Nothing must be fixed. The game can load all of this."));
    }
    for (const problem of errors) {
        check.appendChild(edxProblemRow(problem, "Must fix"));
    }
    for (const problem of warnings) {
        check.appendChild(edxProblemRow(problem, "Heads-up"));
    }
    if (notes.length) {
        check.appendChild(h("details", {}, h("summary", {}, notes.length + " small notes"),
            notes.map(problem => edxProblemRow(problem, "Note"))));
    }
    main.appendChild(h("h2", {}, "1. Check"));
    main.appendChild(check);

    // 2. What changed
    main.appendChild(h("h2", {}, "2. What changed"));
    if (changed.length === 0) {
        main.appendChild(h("p", {}, "Nothing yet. Every file matches your game folder."));
    } else {
        const list = h("div", { class: "changes" });
        for (const fileName of changed) {
            const items = edxDescribeChanges(fileName);
            list.appendChild(h("details", { class: "change-file" }, h("summary", {}, fileName + " · " + items.length
                + (items.length === 1 ? " entry" : " entries")),
            h("ul", {}, items.map(item => h("li", {}, h("b", {}, item.name + ": "), item.lines.join("; "))))));
        }
        main.appendChild(list);
        main.appendChild(h("button", { onclick: async () => {
            try {
                await navigator.clipboard.writeText(edxSummaryText(changed));
                edAppToast("Copied. You can paste it to Claude or into GitHub.");
            } catch (error) {
                edAppToast("Couldn't copy here. Select the list above instead.");
            }
        } }, "Copy this list"));
    }

    // 3. Save
    main.appendChild(h("h2", {}, "3. Save"));
    const locked = errors.length > 0;
    const saveBox = h("div", { class: "save-box" });
    if (locked) {
        saveBox.appendChild(h("p", { class: "problem error" }, "Saving is locked until everything under Must fix is fixed."));
    }
    if (ED.source !== "folder") {
        saveBox.appendChild(h("p", { class: "hint" }, "Tip: connect your game folder first (button at the top). "
            + "Then files are saved in the same layout they were written in, so GitHub only shows the lines you changed."));
    }
    if (ED.dataFolder) {
        saveBox.appendChild(h("button", { class: "primary", disabled: locked || changed.length === 0, onclick: async () => {
            try {
                await edxSaveToFolder(changed);
                edAppToast("Saved " + changed.length + " file" + (changed.length === 1 ? "" : "s") + " and rebuilt content-bundle.js.");
            } catch (error) {
                edAppToast("Couldn't save: " + error.message);
            }
        } }, "Save into my game folder"));
    }
    saveBox.appendChild(h("button", { class: ED.dataFolder ? "" : "primary", disabled: locked || changed.length === 0,
        onclick: () => edxDownloadZip(changed) }, "Download as zip"));
    saveBox.appendChild(h("button", { class: "danger", disabled: changed.length === 0, onclick: () => {
        edvModal("Throw away every change?", h("p", {}, "This puts everything back to how it is in your game folder."), [
            { label: "Keep my changes", action: () => {} },
            { label: "Throw them away", className: "danger", action: () => { edDiscardAll(); } }
        ]);
    } }, "Throw away all changes"));
    main.appendChild(saveBox);
    main.appendChild(h("div", { class: "steps" },
        h("p", {}, h("b", {}, "Saved into the folder: "), "the game already has your changes. Open it with play.bat to try them."),
        h("p", {}, h("b", {}, "Downloaded a zip: "), "unzip it into your game folder (it holds a data folder) and say yes to replacing files. "
            + "Then run play.bat."),
        h("p", {}, "Then upload the changed files to GitHub the way you usually do.")));
}

function edxProblemRow(problem, word) {
    const found = problem.entryLabel ? edFindEntry(problem.entryLabel) : null;
    const where = [problem.fileName, found ? (found.record.name || problem.entryLabel) : problem.entryLabel,
        problem.fieldPath].filter(Boolean).join(" › ");
    return h("div", { class: "problem " + problem.severity },
        h("div", {}, h("b", {}, word + ": "), h("span", { class: "where" }, where)),
        h("p", {}, problem.message),
        problem.suggestion ? h("p", { class: "hint" }, problem.suggestion) : null,
        found ? h("button", { class: "link", onclick: () => {
            EDAPP.view = found.sectionKey;
            edAppRender();
            edvOpenRecord(found.fileName, found.record.id);
        } }, "Take me there") : null);
}
