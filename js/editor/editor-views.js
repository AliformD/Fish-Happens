// ---------------------------------------------------------------------------
// editor-views.js
// The tables of fish, gear, places and so on, and the panel that opens when
// you tap one.
// ---------------------------------------------------------------------------

const EDV = {
    filters: {},       // per section: { text, place, rarity, tier }
    sort: {},          // per section: { column, descending }
    extraColumns: {},  // per section: [attribute keys]
    open: null,        // { fileName, id } of the entry in the side panel
    openSettings: new Set()
};

try {
    const savedColumns = JSON.parse(window.localStorage.getItem("fishHappensEditor.columns") || "{}");
    if (savedColumns && typeof savedColumns === "object") {
        EDV.extraColumns = savedColumns;
    }
} catch (error) {
    // Starts with the usual columns.
}

function edvSaveColumns() {
    try {
        window.localStorage.setItem("fishHappensEditor.columns", JSON.stringify(EDV.extraColumns));
    } catch (error) {
        // Not kept between visits, that's all.
    }
}

// ---------------------------------------------------------------------------
// Short descriptions of an entry, for the table
// ---------------------------------------------------------------------------

/** "deep · night · fog · cutbait, minnow" - what a fish needs, in a few words. */
function edvNeedsSummary(record) {
    const requires = record.requires || {};
    const vocabulary = edVocabulary();
    const parts = [];
    for (const key of ["depth", "time", "weather", "seasons"]) {
        const list = requires[key];
        const all = vocabulary[{ depth: "depths", time: "time_bands", weather: "weather_states", seasons: "seasons" }[key]] || [];
        if (Array.isArray(list) && list.length > 0 && list.length < all.length) {
            parts.push(list.join("/"));
        }
    }
    if (Array.isArray(requires.bait_tags) && requires.bait_tags.length) {
        parts.push(requires.bait_tags.slice(0, 3).join(", ") + (requires.bait_tags.length > 3 ? "…" : ""));
    }
    if (Array.isArray(requires.rig_tags) && requires.rig_tags.length) {
        parts.push("rig: " + requires.rig_tags.join("/"));
    }
    return parts.length ? parts.join(" · ") : "anything";
}

function edvCount(value) {
    if (Array.isArray(value)) { return value.join(", "); }
    if (value && typeof value === "object") {
        return Object.keys(value).map(key => key + " " + (typeof value[key] === "object" ? "…" : value[key])).join(", ");
    }
    return value;
}

/** The columns each kind of content starts with. */
function edvColumnsFor(section) {
    const name = { label: "Name", get: e => e.record.name || e.record.id, kind: "text" };
    const rarity = { label: "Rarity", get: e => e.record.rarity || "", kind: "rarity" };
    const tier = { label: "Water", get: e => e.record.tier || "", kind: "tier" };
    const field = (label, key, kind) => ({ label: label, get: e => edvCount(e.record[key]), kind: kind || "num" });

    switch (section.schemaName) {
        case "catchable":
            return [name,
                { label: "Lives at", get: e => (e.record.requires && e.record.requires.locations || []).map(edShortName).join(", ") || "anywhere", kind: "text" },
                rarity,
                field("Family", "family", "text"),
                field("How common", "weight"),
                field("Base value", "base_value"),
                { label: "Price at home", get: e => { const p = edPriceAt(e.record, edHomeOf(e.record, e.fileName)); return p ? edRound(p.price) : ""; }, kind: "num",
                    title: "Base value x the price multiplier of the place whose file it is in, before size and bonuses" },
                { label: "Needs", get: e => edvNeedsSummary(e.record), kind: "text" }];
        case "rod":
            return [name, tier, rarity, field("Value", "value"), field("Power", "power", "text"), field("Biggest fish", "max_fish_lb"), field("Reaches", "depth_reach", "text")];
        case "reel":
            return [name, tier, rarity, field("Value", "value"), field("Family", "family", "text"), field("Drag (lb)", "drag_lb")];
        case "line":
            return [name, tier, rarity, field("Value", "value"), field("Material", "material", "text"), field("Strength (lb)", "strength_lb"), field("Visibility", "visibility")];
        case "bait":
        case "lure":
        case "rig":
            return [name, tier, rarity, field("Value", "value"), field("Tags", "tags", "text"), field("Boosts", "family_weight_mods", "text")];
        case "location":
            return [name, tier, field("Unlock", "unlock_cost"), field("Travel, same water", "travel_fee_same_tier"),
                field("Travel, moving up", "travel_fee_up_tier"),
                { label: "First stop", get: e => e.record.gateway ? "yes" : "", kind: "text" },
                field("Boat rental", "boat_rental_cost"),
                { label: "Helper", get: e => e.record.helper ? e.record.helper.name : "", kind: "text" }];
        case "tacklebox":
            return [name, tier, field("Cost", "cost"), field("Slots", "slots"),
                { label: "Odds add up to", get: e => edTidyNumber(Object.values(e.record.rarity_odds || {}).reduce((a, b) => a + (Number(b) || 0), 0)), kind: "num" }];
        case "upgrade":
            return [name, field("Cost", "cost"), field("Grows", "grows_store", "text"), field("Extra slots", "extra_slots"),
                { label: "Needs first", get: e => e.record.requires_upgrade ? edNameOf(e.record.requires_upgrade) : "", kind: "text" }];
        case "boat":
            return [name, field("Cost", "cost"), field("Size", "size"), field("Adds space", "grows", "text"), field("Launches at", "launch_tiers", "text")];
        default:
            return [name, field("Description", "description", "text")];
    }
}

/** The extra columns you added, from the same list the fish plot uses. */
function edvExtraColumns(section) {
    const wanted = EDV.extraColumns[section.key] || [];
    const attributes = edplotAttributes(section.key);
    return wanted.map(key => attributes.find(a => a.key === key)).filter(Boolean).map(attribute => ({
        label: attribute.label,
        get: e => {
            const value = attribute.read(e.record, e.fileName);
            return Array.isArray(value) ? value.join(", ") : value === undefined ? "" : value;
        },
        kind: attribute.type === "number" ? "num" : "text",
        extraKey: attribute.key
    }));
}

// ---------------------------------------------------------------------------
// One kind of content as a table
// ---------------------------------------------------------------------------

function edvRenderSection(main, sectionKey) {
    const section = edSection(sectionKey);
    if (!section) {
        main.appendChild(h("p", {}, "Nothing here."));
        return;
    }
    if (!section.isList) {
        edvRenderSingleObject(main, section);
        return;
    }

    const filters = EDV.filters[sectionKey] = EDV.filters[sectionKey] || { text: "", place: "", rarity: "", tier: "" };
    const entries = edEntries(sectionKey);
    const hasRarity = entries.some(e => e.record && e.record.rarity);
    const hasTier = entries.some(e => e.record && e.record.tier);
    const vocabulary = edVocabulary();

    const searchBox = h("input", { type: "search", placeholder: "Find by name (typos are fine)", value: filters.text });
    searchBox.addEventListener("input", () => {
        filters.text = searchBox.value;
        edvRefreshTable();
    });

    const controls = h("div", { class: "toolbar" }, searchBox);
    if (section.schemaName === "catchable") {
        controls.appendChild(edSelect([{ value: "", label: "All places" }].concat(edRecordOptions("locations")),
            filters.place, value => { filters.place = value; edvRefreshTable(); }));
    }
    if (hasRarity) {
        controls.appendChild(edSelect([{ value: "", label: "Every rarity" }].concat(vocabulary.rarities || []),
            filters.rarity, value => { filters.rarity = value; edvRefreshTable(); }));
    }
    if (hasTier) {
        controls.appendChild(edSelect([{ value: "", label: "Every water" }].concat(vocabulary.location_tiers || []),
            filters.tier, value => { filters.tier = value; edvRefreshTable(); }));
    }

    const attributes = edplotAttributes(sectionKey);
    controls.appendChild(edSelect([{ value: "", label: "+ Column…" }].concat(attributes.map(a => ({ value: a.key, label: a.label }))),
        "", value => {
            if (!value) { return; }
            const list = EDV.extraColumns[sectionKey] = EDV.extraColumns[sectionKey] || [];
            if (!list.includes(value)) {
                list.push(value);
                edvSaveColumns();
            }
            edvRefreshTable();
        }, { title: "Show any field as a column" }));
    controls.appendChild(h("span", { class: "spacer" }));
    controls.appendChild(h("button", { class: "primary", onclick: () => edvAddNew(section) }, "+ Add new"));

    main.appendChild(h("div", { class: "section-head" },
        h("h1", {}, section.label),
        h("span", { class: "count", id: "row-count" }, "")));
    main.appendChild(controls);
    main.appendChild(h("div", { class: "table-wrap", id: "table-wrap" }));
    edvRefreshTable();
}

function edvFilteredEntries(section) {
    const filters = EDV.filters[section.key] || {};
    return edEntries(section.key).filter(entry => {
        const record = entry.record || {};
        if (filters.text && !nameMatchesSearch(record.name || record.id || "", filters.text)
            && !nameMatchesSearch(record.id || "", filters.text)) {
            return false;
        }
        if (filters.place) {
            const places = record.requires && record.requires.locations;
            if (Array.isArray(places) && !places.includes(filters.place)) {
                return false;
            }
        }
        if (filters.rarity && record.rarity !== filters.rarity) {
            return false;
        }
        if (filters.tier && record.tier !== filters.tier) {
            return false;
        }
        return true;
    });
}

function edvRefreshTable() {
    const wrap = document.getElementById("table-wrap");
    const sectionKey = EDAPP.view;
    const section = edSection(sectionKey);
    if (!wrap || !section) {
        return;
    }
    const columns = edvColumnsFor(section).concat(edvExtraColumns(section));
    const rows = edvFilteredEntries(section).map(entry => ({ entry: entry, values: columns.map(column => column.get(entry)) }));
    const sort = EDV.sort[section.key];
    if (sort) {
        const index = columns.findIndex(column => column.label === sort.column);
        if (index >= 0) {
            const rarityOrder = edVocabulary().rarities || [];
            const tierOrder = edVocabulary().location_tiers || [];
            rows.sort((a, b) => {
                let x = a.values[index];
                let y = b.values[index];
                if (columns[index].kind === "rarity") { x = rarityOrder.indexOf(x); y = rarityOrder.indexOf(y); }
                if (columns[index].kind === "tier") { x = tierOrder.indexOf(x); y = tierOrder.indexOf(y); }
                let result;
                if (typeof x === "number" && typeof y === "number") {
                    result = x - y;
                } else if (x === "" || x === undefined) {
                    result = 1;
                } else if (y === "" || y === undefined) {
                    result = -1;
                } else {
                    result = String(x).localeCompare(String(y), undefined, { numeric: true });
                }
                return sort.descending ? -result : result;
            });
        }
    }

    const head = h("tr", {}, columns.map(column => {
        const isSorted = sort && sort.column === column.label;
        return h("th", { class: column.kind === "num" ? "num" : "", title: column.title || "Tap to sort",
            onclick: () => {
                EDV.sort[section.key] = { column: column.label, descending: isSorted ? !sort.descending : column.kind === "num" };
                edvRefreshTable();
            } },
            column.label + (isSorted ? (sort.descending ? " ▼" : " ▲") : ""),
            column.extraKey ? h("button", { class: "chip-x", title: "Hide this column", onclick: event => {
                event.stopPropagation();
                EDV.extraColumns[section.key] = (EDV.extraColumns[section.key] || []).filter(k => k !== column.extraKey);
                edvSaveColumns();
                edvRefreshTable();
            } }, "×") : null);
    }));

    const body = h("tbody", {});
    for (const row of rows) {
        const record = row.entry.record || {};
        const isOpen = EDV.open && EDV.open.id === record.id && EDV.open.fileName === row.entry.fileName;
        const changed = !edSame(record, edvBaseRecord(row.entry.fileName, record.id));
        body.appendChild(h("tr", { class: (isOpen ? "open " : "") + (changed ? "changed" : ""), tabindex: "0",
            onclick: () => edvOpenRecord(row.entry.fileName, record.id),
            onkeydown: event => { if (event.key === "Enter") { edvOpenRecord(row.entry.fileName, record.id); } } },
            row.values.map((value, index) => {
                const column = columns[index];
                if (column.kind === "rarity" && value) {
                    return h("td", {}, h("span", { class: "rarity r-" + value }, value));
                }
                return h("td", { class: column.kind === "num" ? "num" : "" }, value === undefined ? "" : String(value));
            })));
    }
    wrap.replaceChildren(h("table", { class: "grid" }, h("thead", {}, head), body));
    const count = document.getElementById("row-count");
    if (count) {
        count.textContent = rows.length + " of " + edEntries(section.key).length;
    }
}

function edvBaseRecord(fileName, recordId) {
    const list = ED.base[fileName];
    return Array.isArray(list) ? list.find(record => record && record.id === recordId) : undefined;
}

// ---------------------------------------------------------------------------
// The side panel for one entry
// ---------------------------------------------------------------------------

function edvOpenRecord(fileName, recordId) {
    EDV.open = { fileName: fileName, id: recordId };
    edvRenderPanel();
    edvRefreshTable();
}

function edvClosePanel() {
    EDV.open = null;
    edvRenderPanel();
    edvRefreshTable();
}

function edvCurrentRecord() {
    if (!EDV.open) {
        return null;
    }
    const list = ED.files[EDV.open.fileName];
    if (!Array.isArray(list)) {
        return null;
    }
    return list.find(record => record && record.id === EDV.open.id) || null;
}

function edvRenderPanel() {
    const panel = document.getElementById("panel");
    const record = edvCurrentRecord();
    if (!record) {
        EDV.open = null;
        panel.hidden = true;
        panel.replaceChildren();
        document.body.classList.remove("panel-open");
        return;
    }
    const scroller = panel.querySelector(".panel-body");
    const keepScroll = scroller ? scroller.scrollTop : 0;

    const fileName = EDV.open.fileName;
    const section = edSectionForFile(fileName);
    const schema = SCHEMAS[section.schemaName];

    function replaceRecord(next, label) {
        edChange(fileName, label || "Change " + (record.name || record.id), list => {
            const index = list.findIndex(item => item && item.id === EDV.open.id);
            if (index >= 0) {
                list[index] = next;
            }
        });
        if (next.id !== EDV.open.id) {
            if (ED.newIds.has(EDV.open.id)) {
                ED.newIds.delete(EDV.open.id);
                ED.newIds.add(next.id);
            }
            EDV.open.id = next.id;
            edvRenderPanel();
        }
    }

    const header = h("div", { class: "panel-head" },
        h("div", {},
            h("h2", {}, record.name || record.id),
            h("p", { class: "sub" }, edvOneOf(section) + " · " + record.id
                + (ED.newIds.has(record.id) ? " · new" : ""))),
        h("div", { class: "panel-buttons" },
            h("button", { onclick: () => edvDuplicate(section, fileName, record) }, "Copy"),
            h("button", { class: "danger", onclick: () => edvDelete(section, fileName, record) }, "Delete"),
            h("button", { class: "close", title: "Close", onclick: edvClosePanel }, "×")));

    const body = h("div", { class: "panel-body" });

    if (section.schemaName === "catchable") {
        body.appendChild(edvCatchableSummary(record, section, fileName));
    }

    body.appendChild(edFieldGroup(record, schema.fields,
        { sectionKey: section.key, schemaName: section.schemaName, record: record, path: [] },
        next => replaceRecord(next)));

    if (section.schemaName === "tacklebox") {
        body.appendChild(edsimBoxTryOut(record));
    }

    panel.replaceChildren(header, body);
    panel.hidden = false;
    document.body.classList.add("panel-open");
    body.scrollTop = keepScroll;
}

/** The picture, prices and file of a fish, at the top of its panel. */
function edvCatchableSummary(record, section, fileName) {
    const box = h("div", { class: "summary" });
    if (typeof drawProceduralFishArt === "function" && record.type === "fish") {
        try {
            box.appendChild(h("div", { class: "fish-picture" }, drawProceduralFishArt(record, 220)));
        } catch (error) {
            // A half-written look can't be drawn yet. The check will say why.
        }
    }
    const lines = h("div", { class: "summary-lines" });
    const places = (record.requires && record.requires.locations) || [];
    for (const placeId of places) {
        const price = edPriceAt(record, placeId);
        if (!price) { continue; }
        const rank = edvPriceRank(record, placeId);
        lines.appendChild(h("p", {}, h("b", {}, price.location.name + ": "),
            "sells for about " + edRound(price.price) + " (" + edRound(price.smallest) + " small to "
            + edRound(price.biggest) + " big)" + (rank ? " · " + rank : "")));
    }
    if (places.length === 0) {
        lines.appendChild(h("p", {}, "No place chosen, so it can turn up anywhere."));
    }
    if (section.fileNames.length > 1) {
        lines.appendChild(h("p", { class: "file-line" }, "Kept in file ",
            edSelect(section.fileNames, fileName, target => edvMoveToFile(fileName, target, record.id)),
            h("span", { class: "hint" }, " (which file changes nothing in the game)")));
    }
    box.appendChild(lines);
    return box;
}

/** "3rd most valuable of 17 fish here". */
function edvPriceRank(record, placeId) {
    const here = edRecordsInStore("fish").filter(fish => fish.requires && Array.isArray(fish.requires.locations)
        && fish.requires.locations.includes(placeId));
    const sorted = here.map(fish => ({ id: fish.id, value: fish.base_value || 0 })).sort((a, b) => b.value - a.value);
    const position = sorted.findIndex(item => item.id === record.id);
    if (position < 0) {
        return "";
    }
    const ordinal = n => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
    return position === 0 ? "most valuable of " + here.length + " here" : ordinal(position + 1) + " most valuable of " + here.length;
}

function edvMoveToFile(fromFile, toFile, recordId) {
    if (fromFile === toFile) { return; }
    edChangeMany([fromFile, toFile], "Move to " + toFile, () => {
        const from = ED.files[fromFile];
        const index = from.findIndex(record => record && record.id === recordId);
        const [record] = from.splice(index, 1);
        ED.files[toFile].push(record);
    });
    EDV.open = { fileName: toFile, id: recordId };
    edvRenderPanel();
}

// ---------------------------------------------------------------------------
// Adding, copying and deleting
// ---------------------------------------------------------------------------

/** "Fish" -> "Fish", "Boxes" -> "Box", "Storage upgrades" -> "Storage upgrade". */
function edvOneOf(section) {
    const label = section.label;
    if (/(x|ch|sh)es$/.test(label)) {
        return label.slice(0, -2);
    }
    return label.replace(/s$/, "");
}

function edvModal(title, content, buttons) {
    const layer = h("div", { class: "modal-layer", onclick: event => { if (event.target === layer) { layer.remove(); } } });
    const close = () => layer.remove();
    layer.appendChild(h("div", { class: "modal", role: "dialog", "aria-label": title },
        h("h2", {}, title), content,
        h("div", { class: "modal-buttons" }, buttons.map(button => h("button", {
            class: button.className || "",
            onclick: () => { if (button.action() !== false) { close(); } }
        }, button.label)))));
    document.body.appendChild(layer);
    const first = layer.querySelector("input, select");
    if (first) { first.focus(); }
    return close;
}

/** A blank entry with every field the game insists on. */
function edvBlankRecord(section, name) {
    const schema = SCHEMAS[section.schemaName];
    const record = {};
    for (const key of Object.keys(schema.fields)) {
        const rule = schema.fields[key];
        if (rule.required) {
            const start = edDefaultFor(rule, key);
            if (start !== undefined) {
                record[key] = start;
            }
        }
    }
    record.name = name;
    // A blank box starts with the same rarity odds as the first box there
    // is, so it adds to 100 straight away.
    for (const key of Object.keys(schema.fields)) {
        const rule = schema.fields[key];
        if (rule.required && rule.kind === "numberMap" && rule.vocabulary
            && record[key] && Object.keys(record[key]).length === 0) {
            const first = edEntries(section.key).map(entry => entry.record[key]).find(value => value && typeof value === "object");
            const words = edVocabulary()[rule.vocabulary] || [];
            record[key] = first ? edClone(first) : Object.fromEntries(words.map(word => [word, 0]));
        }
    }
    if (section.schemaName === "catchable") {
        record.type = { fish: "fish", junk: "junk", special: "special" }[section.key] || "fish";
        record.weight = 10;
        if (record.type === "fish") {
            record.size_lb = { min: 0.5, max: 2 };
        }
        const place = (EDV.filters[section.key] || {}).place;
        record.requires = { locations: place ? [place] : [] };
    }
    return record;
}

/**
 * A blank entry plus a filled-in "Gives items" block. The family is the one
 * most chests already use, so it groups with them in the Journal.
 */
function edvBlankChest(section, name, chests) {
    const record = edvBlankRecord(section, name);
    const families = {};
    for (const entry of chests) {
        if (entry.record.family) {
            families[entry.record.family] = (families[entry.record.family] || 0) + 1;
        }
    }
    const family = Object.keys(families).sort((a, b) => families[b] - families[a])[0];
    const withFamily = {};
    for (const key of Object.keys(record)) {
        withFamily[key] = record[key];
        if (key === "type" && family) {
            withFamily.family = family;
        }
    }
    withFamily.grants = edStarterFor(edExtraShapes()["catchable.grants"]);
    // Chests are rare finds: start as common as a typical chest, and with no
    // place picked, turn up anywhere (an empty Places list means nowhere).
    withFamily.weight = 1;
    if (withFamily.requires && Array.isArray(withFamily.requires.locations)
        && withFamily.requires.locations.length === 0) {
        delete withFamily.requires;
    }
    // Keep "What it needs" last, like the chests already in the file.
    if (withFamily.requires) {
        const requires = withFamily.requires;
        delete withFamily.requires;
        withFamily.requires = requires;
    }
    return withFamily;
}

function edvAddNew(section) {
    const nameBox = h("input", { type: "text", placeholder: "Name players will see" });
    const entries = edEntries(section.key);
    const startOptions = [{ value: "", label: "A blank one (just the must-have fields)" }];
    // Where chests live (anything with a "grants" block), offer a blank chest
    // that already has its "Gives items" part filled in.
    const chests = entries.filter(e => e.record && e.record.grants);
    if (chests.length > 0) {
        startOptions.push({ value: "__chest__", label: "A blank chest that gives gear" });
    }
    startOptions.push(...entries.map(e => ({ value: e.fileName + "|" + e.record.id, label: "A copy of " + (e.record.name || e.record.id) })));
    const startSelect = edSelect(startOptions, "", () => {});
    const place = (EDV.filters[section.key] || {}).place;
    let defaultFile = section.fileNames[0];
    if (place && section.fileNames.includes("fish_" + place + ".json")) {
        defaultFile = "fish_" + place + ".json";
    }
    const fileSelect = section.fileNames.length > 1 ? edSelect(section.fileNames, defaultFile, () => {}) : null;

    edvModal("Add a new " + edvOneOf(section).toLowerCase(), h("div", { class: "form" },
        h("label", {}, "Name", nameBox),
        h("label", {}, "Start from", startSelect),
        fileSelect ? h("label", {}, "Keep it in file", fileSelect) : null,
        h("p", { class: "hint" }, "Copying something close to what you want is quickest. You can change every field after.")),
    [
        { label: "Cancel", action: () => {} },
        { label: "Add it", className: "primary", action: () => {
            const name = nameBox.value.trim();
            if (!name) {
                nameBox.focus();
                return false;
            }
            let record;
            if (startSelect.value === "__chest__") {
                record = edvBlankChest(section, name, chests);
            } else if (startSelect.value) {
                const [fromFile, fromId] = startSelect.value.split("|");
                record = edClone(ED.files[fromFile].find(item => item && item.id === fromId));
                record.name = name;
                delete record.artwork;
            } else {
                record = edvBlankRecord(section, name);
            }
            record = Object.assign({ id: edMakeId(name) }, record, { id: edMakeId(name) });
            const target = fileSelect ? fileSelect.value : section.fileNames[0];
            // A blank fish starts at the place its file is named after.
            const fromFile = /^fish_(.+)\.json$/.exec(target);
            if ((!startSelect.value || startSelect.value === "__chest__") && record.requires && record.requires.locations
                && record.requires.locations.length === 0 && fromFile
                && edRecordsInStore("locations").some(loc => loc && loc.id === fromFile[1])) {
                record.requires.locations = [fromFile[1]];
            }
            ED.newIds.add(record.id);
            edChange(target, "Add " + name, list => list.push(record));
            edvOpenRecord(target, record.id);
            return true;
        } }
    ]);
}

function edvDuplicate(section, fileName, record) {
    const copy = edClone(record);
    copy.name = (record.name || record.id) + " copy";
    copy.id = edMakeId(copy.name);
    ED.newIds.add(copy.id);
    edChange(fileName, "Copy " + (record.name || record.id), list => {
        const index = list.findIndex(item => item && item.id === record.id);
        list.splice(index + 1, 0, copy);
    });
    edvOpenRecord(fileName, copy.id);
}

function edvDelete(section, fileName, record) {
    const mentions = edFindMentions(record.id);
    const places = Array.from(new Set(mentions.map(m => m.where)));
    edvModal("Delete " + (record.name || record.id) + "?", h("div", {},
        mentions.length
            ? h("div", {}, h("p", {}, "Other things still mention it. After deleting, the check will show what to fix:"),
                h("ul", {}, places.slice(0, 12).map(place => h("li", {}, place))),
                places.length > 12 ? h("p", { class: "hint" }, "…and " + (places.length - 12) + " more.") : null)
            : h("p", {}, "Nothing else mentions it."),
        h("p", { class: "hint" }, "You can Undo this.")),
    [
        { label: "Keep it", action: () => {} },
        { label: "Delete", className: "danger", action: () => {
            edChange(fileName, "Delete " + (record.name || record.id), list => {
                const index = list.findIndex(item => item && item.id === record.id);
                if (index >= 0) { list.splice(index, 1); }
            });
            ED.newIds.delete(record.id);
            edvClosePanel();
        } }
    ]);
}

// ---------------------------------------------------------------------------
// Game settings and fight difficulty: one big block each
// ---------------------------------------------------------------------------

function edvRenderSingleObject(main, section) {
    const fileName = section.fileNames[0];
    const data = ED.files[fileName] || {};
    const filters = EDV.filters[section.key] = EDV.filters[section.key] || { text: "" };
    const searchBox = h("input", { type: "search", placeholder: "Find a setting (typos are fine)", value: filters.text });
    const list = h("div", { class: "settings" });

    function draw() {
        list.replaceChildren();
        if (typeof data._comment === "string") {
            list.appendChild(h("p", { class: "comment" }, data._comment));
        }
        for (const key of Object.keys(data)) {
            if (key.startsWith("_comment")) {
                continue;
            }
            const note = data["_comment_" + key];
            if (filters.text && !nameMatchesSearch(key.replace(/_/g, " "), filters.text)
                && !(note && note.toLowerCase().includes(filters.text.toLowerCase()))) {
                continue;
            }
            const openKey = fileName + "/" + key;
            const details = h("details", { class: "setting" });
            details.open = EDV.openSettings.has(openKey);
            const changed = !edSame(data[key], (ED.base[fileName] || {})[key]);
            details.appendChild(h("summary", {}, edLabelFor(key), changed ? h("span", { class: "dot", title: "Changed" }, " ●") : null,
                typeof data[key] !== "object" ? h("span", { class: "summary-value" }, " " + String(data[key])) : null));
            const fill = () => {
                if (details.querySelector(".setting-body")) { return; }
                const send = next => edChange(fileName, "Change " + edLabelFor(key), file => { file[key] = next; });
                let editor;
                if (section.schemaName === "difficultyTiers" && data[key] && typeof data[key] === "object") {
                    editor = edFieldGroup(data[key], SCHEMAS.difficultyTiers.fields,
                        { sectionKey: section.key, schemaName: "difficultyTiers", record: data[key], path: [] }, send);
                } else {
                    editor = edTreeEditor(data[key], send, { sectionKey: section.key });
                }
                details.appendChild(h("div", { class: "setting-body" }, note ? h("p", { class: "comment" }, note) : null, editor));
            };
            details.addEventListener("toggle", () => {
                if (details.open) { EDV.openSettings.add(openKey); fill(); } else { EDV.openSettings.delete(openKey); }
            });
            if (details.open) { fill(); }
            list.appendChild(details);
        }
    }
    searchBox.addEventListener("input", () => { filters.text = searchBox.value; draw(); });

    main.appendChild(h("div", { class: "section-head" }, h("h1", {}, section.label),
        h("span", { class: "count" }, fileName)));
    main.appendChild(h("p", { class: "hint" }, "Tap a setting to open it. The grey notes are the explanations written in the file."));
    main.appendChild(h("div", { class: "toolbar" }, searchBox));
    main.appendChild(list);
    draw();
}
