// ---------------------------------------------------------------------------
// editor-app.js
// Starts the editor and draws the frame around everything: the list on the
// left, the bar along the top, messages, and switching between screens.
// ---------------------------------------------------------------------------

const EDAPP = {
    view: "fish",
    banners: [],
    renderQueued: false
};

const EDAPP_TOOLS = [
    { key: "__plot", label: "Fish plot" },
    { key: "__sim", label: "Cast simulator" },
    { key: "__check", label: "Check and export" }
];

const EDAPP_GROUPS = [
    { label: "Catch", keys: ["fish", "junk", "special"] },
    { label: "Gear", keys: ["rods", "reels", "lines", "baits", "lures", "rigs"] },
    { label: "World", keys: ["locations", "weatherProfiles", "boats", "upgrades", "tackleboxes"] },
    { label: "Rules", keys: ["gameConfig", "difficultyTiers", "sounds"] }
];

function edAppToast(text) {
    const toast = h("div", { class: "toast", role: "status" }, text);
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add("show"), 10);
    setTimeout(() => { toast.classList.remove("show"); setTimeout(() => toast.remove(), 400); }, 3800);
}

function edAppBanner(kind, content, buttons) {
    const banner = { kind: kind, content: content, buttons: buttons || [] };
    EDAPP.banners.push(banner);
    edAppRender();
    return banner;
}

function edAppDropBanner(banner) {
    EDAPP.banners = EDAPP.banners.filter(item => item !== banner);
    edAppRender();
}

// ---------------------------------------------------------------------------
// The frame
// ---------------------------------------------------------------------------

function edAppNav() {
    const nav = document.getElementById("nav");
    const sections = edSections();
    const changedFiles = edChangedFiles();
    const counted = new Set();
    const items = [];

    function link(key, label, extra) {
        const isOn = EDAPP.view === key;
        return h("button", { class: "nav-item" + (isOn ? " on" : ""), "aria-current": isOn ? "page" : null,
            onclick: () => { EDAPP.view = key; window.location.hash = key; EDV.open = null; edAppRender(); } },
            label, extra ? h("span", { class: "nav-extra" }, extra) : null);
    }

    function sectionLink(section) {
        counted.add(section.key);
        const changed = section.fileNames.some(fileName => changedFiles.includes(fileName));
        const count = section.isList ? String(edEntries(section.key).length) : "";
        return link(section.key, section.label, (changed ? "● " : "") + count);
    }

    for (const group of EDAPP_GROUPS) {
        const inGroup = group.keys.map(edSection).filter(Boolean);
        if (inGroup.length === 0) { continue; }
        items.push(h("p", { class: "nav-group" }, group.label));
        inGroup.forEach(section => items.push(sectionLink(section)));
    }
    // Any kind of content added to the game later still gets a place here.
    const leftover = sections.filter(section => !counted.has(section.key));
    if (leftover.length) {
        items.push(h("p", { class: "nav-group" }, "More"));
        leftover.forEach(section => items.push(sectionLink(section)));
    }
    items.push(h("p", { class: "nav-group" }, "Tools"));
    for (const tool of EDAPP_TOOLS) {
        items.push(link(tool.key, tool.label, tool.key === "__check" && changedFiles.length ? String(changedFiles.length) : null));
    }
    nav.replaceChildren(...items);
}

function edAppTopBar() {
    const bar = document.getElementById("topbar");
    const changed = edChangedFiles();

    const search = h("input", { type: "search", id: "global-search", placeholder: "Search everything… (typos are fine)",
        autocomplete: "off" });
    const results = h("div", { class: "search-results", hidden: true });
    search.addEventListener("input", () => {
        const text = search.value.trim();
        if (text.length < 2) {
            results.hidden = true;
            return;
        }
        const found = [];
        for (const section of edSections()) {
            for (const entry of edEntries(section.key)) {
                const record = entry.record || {};
                if (nameMatchesSearch(record.name || "", text) || nameMatchesSearch(record.id || "", text)) {
                    found.push({ section: section, entry: entry });
                }
            }
        }
        results.replaceChildren(...(found.length ? found.slice(0, 30).map(item => h("button", {
            class: "search-hit", onclick: () => {
                results.hidden = true;
                search.value = "";
                EDAPP.view = item.section.key;
                window.location.hash = item.section.key;
                edAppRender();
                edvOpenRecord(item.entry.fileName, item.entry.record.id);
            } }, h("b", {}, item.entry.record.name || item.entry.record.id), " ",
            h("span", { class: "hint" }, item.section.label))) : [h("p", { class: "hint" }, "Nothing called that.")]));
        results.hidden = false;
    });
    search.addEventListener("keydown", event => {
        if (event.key === "Escape") { results.hidden = true; search.value = ""; }
        if (event.key === "Enter") {
            const first = results.querySelector(".search-hit");
            if (first) { first.click(); }
        }
    });

    const folderButton = ED.dataFolder
        ? h("span", { class: "pill good", title: "Reading and saving the real files in your data folder" }, "✓ Game folder connected")
        : edxCanUseFolders()
            ? h("button", { class: "pill", onclick: edAppConnect }, "Connect game folder")
            : edAppFolderReader();

    bar.replaceChildren(
        h("div", { class: "brand" }, "Fish Happens ", h("span", {}, "Editor")),
        h("div", { class: "search-box" }, search, results),
        h("button", { class: "pill" + (changed.length ? " warn" : ""), title: "See and save your changes",
            onclick: () => { EDAPP.view = "__check"; window.location.hash = "__check"; edAppRender(); } },
            changed.length ? changed.length + " file" + (changed.length === 1 ? "" : "s") + " changed" : "No changes"),
        h("button", { class: "icon", title: "Undo (Ctrl+Z)" + (ED.undoStack.length ? ": " + ED.undoStack[ED.undoStack.length - 1].label : ""),
            disabled: ED.undoStack.length === 0, onclick: edAppUndo }, "↶ Undo"),
        h("button", { class: "icon", title: "Redo (Ctrl+Y)", disabled: ED.redoStack.length === 0, onclick: edAppRedo }, "↷ Redo"),
        folderButton);
}

/** For browsers that can't save into folders: read the data folder at least. */
function edAppFolderReader() {
    const input = h("input", { type: "file", webkitdirectory: true, multiple: true, hidden: true });
    input.addEventListener("change", async () => {
        try {
            const problems = await edxReadPickedFiles(Array.from(input.files));
            edAppAfterLoad(problems, null);
            edAppToast("Read the files in your data folder.");
        } catch (error) {
            edAppToast(error.message);
        }
    });
    return h("span", {}, input, h("button", { class: "pill", title: "Pick the data folder inside your game folder",
        onclick: () => input.click() }, "Read my data folder"));
}

async function edAppConnect() {
    try {
        const result = await edxConnectFolder();
        if (result) {
            edAppAfterLoad(result.problems, result.draft);
            edAppToast("Connected. The editor is now reading and saving your real files.");
        }
    } catch (error) {
        edAppToast(error.message);
    }
}

function edAppAfterLoad(problems, draftBefore) {
    EDAPP.banners = EDAPP.banners.filter(banner => banner.kind !== "source" && banner.kind !== "draft");
    for (const problem of problems || []) {
        edAppBanner("error", problem.fileName + ": " + problem.problem);
    }
    edAppOfferDraft();
    edAppRender();
}

/** If there were unsaved changes last time, offer them back. */
function edAppOfferDraft() {
    const found = edReadDraft();
    if (!found) {
        return;
    }
    const when = new Date(found.savedAt).toLocaleString();
    const names = found.matching.concat(found.outdated);
    const banner = edAppBanner("draft", h("span", {}, "You have unsaved changes from " + when + " in " + names.join(", ") + ".",
        found.outdated.length ? h("span", {}, " " + found.outdated.join(", ")
            + (found.outdated.length === 1 ? " has" : " have") + " changed in your folder since then, so bringing those back would undo the newer version.") : null),
    [
        { label: "Bring them back", className: "primary", action: () => { edApplyDraft(found, true); edAppDropBanner(banner); } },
        found.outdated.length && found.matching.length
            ? { label: "Only the safe ones", action: () => { edApplyDraft(found, false); edAppDropBanner(banner); } } : null,
        { label: "Throw them away", action: () => { edClearDraft(); edAppDropBanner(banner); } }
    ].filter(Boolean));
}

function edAppBanners() {
    const area = document.getElementById("banners");
    const list = EDAPP.banners.slice();
    if (ED.source === "bundle" && !list.some(b => b.kind === "source")) {
        list.unshift({ kind: "source", content: "Showing the content the game last built. Connect your game folder "
            + "(top right) to read the real files and save straight into them." });
    }
    area.replaceChildren(...list.map(banner => h("div", { class: "banner " + banner.kind },
        h("div", { class: "banner-text" }, banner.content),
        (banner.buttons || []).map(button => h("button", { class: button.className || "", onclick: button.action }, button.label)),
        banner.kind === "source" || banner.kind === "draft" ? null
            : h("button", { class: "close", onclick: () => edAppDropBanner(banner) }, "×"))));
}

function edAppRender() {
    if (EDAPP.renderQueued) {
        return;
    }
    EDAPP.renderQueued = true;
    requestAnimationFrame(() => {
        EDAPP.renderQueued = false;
        edAppRenderNow();
    });
}

function edAppRenderNow() {
    const main = document.getElementById("main");
    const scroll = main.scrollTop;
    const keepView = main.dataset.view === EDAPP.view;
    // A search box that had focus keeps it, so typing isn't interrupted.
    const focused = document.activeElement && main.contains(document.activeElement) && document.activeElement.type === "search"
        ? { selectionStart: document.activeElement.selectionStart } : null;

    edAppNav();
    edAppTopBar();
    edAppBanners();
    main.replaceChildren();
    main.dataset.view = EDAPP.view;

    if (EDAPP.view === "__plot") {
        edplotRender(main);
    } else if (EDAPP.view === "__sim") {
        edsimRender(main);
    } else if (EDAPP.view === "__check") {
        edxRender(main);
    } else {
        if (!edSection(EDAPP.view)) {
            EDAPP.view = "fish";
        }
        edvRenderSection(main, EDAPP.view);
    }
    if (keepView) {
        main.scrollTop = scroll;
    }
    if (focused) {
        const box = main.querySelector("input[type=search]");
        if (box) {
            box.focus();
            box.setSelectionRange(focused.selectionStart, focused.selectionStart);
        }
    }
    edvRenderPanel();
}

function edAppUndo() {
    const label = edUndo();
    if (label) { edAppToast("Undid: " + label); }
}

function edAppRedo() {
    const label = edRedo();
    if (label) { edAppToast("Redid: " + label); }
}

// ---------------------------------------------------------------------------
// Start
// ---------------------------------------------------------------------------

function edAppStart() {
    if (typeof GameContent === "undefined" || !GameContent.files || !GameContent.files["game_config.json"]) {
        document.getElementById("main").replaceChildren(h("div", { class: "problem error" },
            h("p", {}, "The game's content didn't load, so there is nothing to edit."),
            h("p", {}, "Open editor.html from inside the Fish Happens folder, next to index.html. "
                + "If you just changed the .json files by hand, run play.bat once to rebuild data/content-bundle.js.")));
        return;
    }
    edLoadFromBundle();
    const fromHash = decodeURIComponent((window.location.hash || "").slice(1));
    if (fromHash && (edSection(fromHash) || EDAPP_TOOLS.some(tool => tool.key === fromHash))) {
        EDAPP.view = fromHash;
    }
    edOnChange(() => edAppRender());
    window.addEventListener("hashchange", () => {
        const key = decodeURIComponent((window.location.hash || "").slice(1));
        if (key !== EDAPP.view && (edSection(key) || EDAPP_TOOLS.some(tool => tool.key === key))) {
            EDAPP.view = key;
            EDV.open = null;
            edAppRender();
        }
    });
    edAppOfferDraft();

    document.addEventListener("keydown", event => {
        const typing = event.target && /INPUT|TEXTAREA|SELECT/.test(event.target.tagName);
        if (typing || !(event.ctrlKey || event.metaKey)) {
            if (event.key === "Escape" && EDV.open && !document.querySelector(".modal-layer")) {
                edvClosePanel();
            }
            return;
        }
        if (event.key.toLowerCase() === "z" && !event.shiftKey) { event.preventDefault(); edAppUndo(); }
        if (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey)) { event.preventDefault(); edAppRedo(); }
    });
    window.addEventListener("beforeunload", event => {
        // Your changes are kept in the browser anyway, but a reminder helps.
        if (edChangedFiles().length > 0 && ED.dataFolder) {
            event.preventDefault();
            event.returnValue = "";
        }
    });
    edAppRenderNow();
}

window.addEventListener("DOMContentLoaded", edAppStart);
