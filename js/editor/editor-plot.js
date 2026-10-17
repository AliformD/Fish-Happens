// ---------------------------------------------------------------------------
// editor-plot.js
// The fish plot: pick any two things about the fish and see them all at once.
//
// Choose what goes across (X) and what goes up (Y). Some examples:
//   X = Bites on,  Y = How many   -> how many fish at a place take each tag
//   X = Times of day, Y = How many -> are most of them night fish?
//   X = Rarity, Y = Base value    -> does every rare pay more than the commons?
//   X = Depths, Y = Times of day  -> a grid of which fish sit where and when
// The list of things you can pick is found by looking through the fish
// themselves and the game's rules, so a new field shows up here by itself.
// ---------------------------------------------------------------------------

const EDPLOT = {
    section: "fish",
    place: "",
    rarity: "",
    x: "requires.bait_tags",
    y: "__count",
    spreadAny: false,
    logScale: false,
    picked: null
};

const EDPLOT_RARITY_COLOURS = {
    common: "#8a949c", uncommon: "#4f8a3c", rare: "#2f6fb0",
    epic: "#7a4fb0", legendary: "#d9752b", mythic: "#c0392b"
};

// Fields that are pictures, long text or one-of-a-kind, so not worth plotting.
const EDPLOT_SKIP = ["id", "name", "description", "look", "scene", "tank_look", "artwork", "helper", "synth", "file", "art"];

/**
 * Every attribute of a kind of content that can be plotted or shown as a
 * table column: [{ key, label, type: "number" | "category" | "list", read, anyMeansAll }]
 */
function edplotAttributes(sectionKey) {
    const section = edSection(sectionKey);
    if (!section || !section.isList) {
        return [];
    }
    const records = edEntries(sectionKey).map(entry => entry.record).filter(Boolean);
    const schema = SCHEMAS[section.schemaName];
    const vocabulary = edVocabulary();
    const found = new Map();

    function note(pathParts, value) {
        const key = pathParts.join(".");
        if (!found.has(key)) {
            found.set(key, { path: pathParts, values: [] });
        }
        if (value !== undefined) {
            found.get(key).values.push(value);
        }
    }

    function walk(value, pathParts, rules) {
        if (pathParts.length > 0 && EDPLOT_SKIP.includes(pathParts[pathParts.length - 1])) {
            return;
        }
        if (value !== null && typeof value === "object" && !Array.isArray(value)) {
            const isMap = Object.values(value).every(item => typeof item === "number");
            if (isMap && pathParts.length > 0) {
                // A list of numbers by name, like family_weight_mods: plot which
                // names it has, and each name's number on its own.
                note(pathParts.concat("__keys"), Object.keys(value));
                for (const key of Object.keys(value)) {
                    note(pathParts.concat(key), value[key]);
                }
                return;
            }
            for (const key of Object.keys(value)) {
                if (key.startsWith("_comment")) { continue; }
                const rule = rules && rules[key];
                walk(value[key], pathParts.concat(key), rule && rule.nestedFields);
            }
            return;
        }
        if (Array.isArray(value) && value.some(item => item !== null && typeof item === "object")) {
            return;
        }
        note(pathParts, value);
    }

    for (const record of records) {
        walk(record, [], schema.fields);
    }
    // Fields the rules allow but nothing uses yet are still worth offering
    // (nothing needs "seasons" yet? You can still plot it and see that).
    (function addRules(rules, pathParts) {
        for (const key of Object.keys(rules || {})) {
            const rule = rules[key];
            if (EDPLOT_SKIP.includes(key) || pathParts.length > 1) { continue; }
            if (rule.kind === "nested") {
                addRules(rule.nestedFields, pathParts.concat(key));
            } else if (!["object", "objectOrNull", "objectList", "requiresByLocation", "numberMapOfRanges", "numberMap"].includes(rule.kind)) {
                note(pathParts.concat(key), undefined);
            }
        }
    })(schema.fields, []);

    const attributes = [];
    for (const [key, info] of found) {
        const values = info.values;
        const ruleAt = edplotRuleAt(schema.fields, info.path);
        let type;
        if (values.some(Array.isArray) || (ruleAt && /List|oneOrMore/.test(ruleAt.kind))) {
            type = "list";
        } else if (values.length > 0 && values.every(v => typeof v === "number")) {
            type = "number";
        } else if (values.length === 0 && ruleAt && ruleAt.kind === "number") {
            type = "number";
        } else {
            type = "category";
            const distinct = new Set(values.map(String));
            if (distinct.size > Math.max(12, records.length * 0.6)) {
                continue;
            }
        }
        const isRequirement = info.path[0] === "requires" && info.path.length === 2;
        const vocabName = ruleAt && ruleAt.vocabulary;
        const pathParts = info.path;
        const keysOnly = pathParts[pathParts.length - 1] === "__keys";
        const realPath = keysOnly ? pathParts.slice(0, -1) : pathParts;
        attributes.push({
            key: key,
            label: edplotLabel(pathParts),
            type: type,
            vocabulary: vocabName && vocabulary[vocabName] ? vocabulary[vocabName] : (ruleAt && ruleAt.kind === "rarity" ? vocabulary.rarities : null),
            anyMeansAll: isRequirement,
            read: record => {
                const value = edGetAt(record, realPath);
                if (keysOnly) {
                    return value && typeof value === "object" ? Object.keys(value) : undefined;
                }
                if (type === "list" && value !== undefined && !Array.isArray(value)) {
                    return [value];
                }
                return value;
            }
        });
    }

    if (section.schemaName === "catchable") {
        attributes.push(
            { key: "__price_home", label: "Price at home (base x place)", type: "number",
                read: (record, fileName) => { const p = edPriceAt(record, edHomeOf(record, fileName)); return p ? edRound(p.price) : undefined; } },
            { key: "__place_count", label: "Number of places it lives", type: "number",
                read: record => ((record.requires && record.requires.locations) || []).length },
            { key: "__need_count", label: "Number of things it needs", type: "number",
                read: record => Object.keys(record.requires || {}).filter(k => k !== "locations").length });
    }
    return attributes.sort((a, b) => a.label.localeCompare(b.label));
}

function edplotRuleAt(fields, pathParts) {
    let rules = fields;
    let rule = null;
    for (const part of pathParts) {
        if (!rules) { return null; }
        rule = rules[part];
        if (!rule) { return null; }
        rules = rule.nestedFields;
    }
    return rule;
}

function edplotLabel(pathParts) {
    const parts = pathParts.filter(part => part !== "__keys");
    const last = edLabelFor(parts[parts.length - 1]);
    let label;
    if (parts.length === 1) {
        label = last;
    } else if (parts[0] === "requires") {
        label = last;
    } else {
        label = edLabelFor(parts[0]) + ": " + last;
    }
    if (pathParts[pathParts.length - 1] === "__keys") {
        label += " (which)";
    }
    return label;
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

function edplotRender(main) {
    const listSections = edSections().filter(section => section.isList);
    if (!edSection(EDPLOT.section)) {
        EDPLOT.section = listSections[0].key;
    }
    const section = edSection(EDPLOT.section);
    const attributes = edplotAttributes(section.key);
    if (!attributes.some(a => a.key === EDPLOT.x)) {
        EDPLOT.x = attributes.length ? attributes[0].key : "";
    }
    if (EDPLOT.y !== "__count" && !attributes.some(a => a.key === EDPLOT.y)) {
        EDPLOT.y = "__count";
    }
    const vocabulary = edVocabulary();
    const redraw = () => edAppRender();

    const controls = h("div", { class: "toolbar wrap" },
        h("label", {}, "Show ", edSelect(listSections.map(s => ({ value: s.key, label: s.label })), section.key,
            value => { EDPLOT.section = value; EDPLOT.picked = null; redraw(); })),
        section.schemaName === "catchable"
            ? h("label", {}, "at ", edSelect([{ value: "", label: "every place" }].concat(edRecordOptions("locations")),
                EDPLOT.place, value => { EDPLOT.place = value; EDPLOT.picked = null; redraw(); }))
            : null,
        h("label", {}, "rarity ", edSelect([{ value: "", label: "any" }].concat(vocabulary.rarities || []),
            EDPLOT.rarity, value => { EDPLOT.rarity = value; EDPLOT.picked = null; redraw(); })));

    const axes = h("div", { class: "toolbar wrap" },
        h("label", {}, "Across (X) ", edSelect(attributes.map(a => ({ value: a.key, label: a.label })), EDPLOT.x,
            value => { EDPLOT.x = value; EDPLOT.picked = null; redraw(); })),
        h("label", {}, "Up (Y) ", edSelect([{ value: "__count", label: "How many" }].concat(attributes.map(a => ({ value: a.key, label: a.label }))),
            EDPLOT.y, value => { EDPLOT.y = value; EDPLOT.picked = null; redraw(); })),
        edplotCheckbox("No limit counts as every choice", EDPLOT.spreadAny,
            on => { EDPLOT.spreadAny = on; redraw(); },
            "A fish with no time limit bites at every time. Tick to count it under each time, untick to show it as (any)."),
        edplotCheckbox("Spread out small numbers", EDPLOT.logScale, on => { EDPLOT.logScale = on; redraw(); },
            "A log scale: useful when a few fish are worth far more than the rest."));

    main.appendChild(h("div", { class: "section-head" }, h("h1", {}, "Fish plot")));
    main.appendChild(h("p", { class: "hint" }, "Pick any two things to compare. Tap a dot, bar or name to open it."));
    main.appendChild(controls);
    main.appendChild(axes);

    const records = edEntries(section.key).filter(entry => {
        const record = entry.record || {};
        if (EDPLOT.rarity && record.rarity !== EDPLOT.rarity) { return false; }
        if (EDPLOT.place) {
            const places = record.requires && record.requires.locations;
            if (Array.isArray(places) && !places.includes(EDPLOT.place)) { return false; }
        }
        return true;
    });
    const xAttribute = attributes.find(a => a.key === EDPLOT.x);
    const yAttribute = EDPLOT.y === "__count" ? null : attributes.find(a => a.key === EDPLOT.y);
    const area = h("div", { class: "plot-area" });
    main.appendChild(area);
    if (!xAttribute) {
        area.appendChild(h("p", {}, "Nothing to plot here."));
        return;
    }
    area.appendChild(h("p", { class: "count" }, records.length + " " + section.label.toLowerCase()));

    if (!yAttribute) {
        edplotBars(area, records, xAttribute);
    } else if (xAttribute.type === "number" && yAttribute.type === "number") {
        edplotScatter(area, records, xAttribute, yAttribute);
    } else if (xAttribute.type === "number" || yAttribute.type === "number") {
        const numberAttribute = xAttribute.type === "number" ? xAttribute : yAttribute;
        const groupAttribute = xAttribute.type === "number" ? yAttribute : xAttribute;
        edplotStrips(area, records, groupAttribute, numberAttribute);
    } else {
        edplotGrid(area, records, xAttribute, yAttribute);
    }

    if (EDPLOT.picked) {
        area.appendChild(EDPLOT.picked);
    }
}

function edplotCheckbox(label, checked, onChange, title) {
    const box = h("input", { type: "checkbox" });
    box.checked = checked;
    box.addEventListener("change", () => onChange(box.checked));
    return h("label", { class: "check", title: title }, box, " " + label);
}

/** Which group(s) an entry falls in for a category or list attribute. */
function edplotGroupsOf(entry, attribute) {
    const value = attribute.read(entry.record, entry.fileName);
    if (value === undefined || value === null || (Array.isArray(value) && value.length === 0)) {
        if (attribute.anyMeansAll && EDPLOT.spreadAny && attribute.vocabulary) {
            return attribute.vocabulary.slice();
        }
        return [attribute.anyMeansAll ? "(any)" : "(not set)"];
    }
    if (Array.isArray(value)) {
        return value.map(String);
    }
    if (typeof value === "boolean") {
        return [value ? "yes" : "no"];
    }
    return [String(value)];
}

/** Puts groups in a sensible order: the game's own word order, else most first. */
function edplotOrderGroups(groups, attribute, counts) {
    const order = attribute.vocabulary || [];
    return groups.sort((a, b) => {
        const ia = order.indexOf(a);
        const ib = order.indexOf(b);
        if (a.startsWith("(") !== b.startsWith("(")) { return a.startsWith("(") ? 1 : -1; }
        if (ia >= 0 && ib >= 0) { return ia - ib; }
        if (ia >= 0 || ib >= 0) { return ia >= 0 ? -1 : 1; }
        return (counts ? counts[b] - counts[a] : 0) || a.localeCompare(b, undefined, { numeric: true });
    });
}

/** Number groups for a number attribute: each value if few, else ranges. */
function edplotNumberGroups(records, attribute) {
    const values = records.map(e => attribute.read(e.record, e.fileName)).filter(v => typeof v === "number");
    const distinct = Array.from(new Set(values)).sort((a, b) => a - b);
    if (distinct.length <= 12) {
        return { labels: distinct.map(String), of: entry => {
            const value = attribute.read(entry.record, entry.fileName);
            return typeof value === "number" ? [String(value)] : ["(not set)"];
        } };
    }
    const low = distinct[0];
    const high = distinct[distinct.length - 1];
    const useLog = EDPLOT.logScale && low > 0;
    const edges = [];
    for (let i = 0; i <= 8; i++) {
        edges.push(useLog ? low * Math.pow(high / low, i / 8) : low + (high - low) * i / 8);
    }
    const nice = n => n >= 100 ? Math.round(n) : n >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100;
    const labels = [];
    for (let i = 0; i < 8; i++) {
        labels.push(nice(edges[i]) + " to " + nice(edges[i + 1]));
    }
    return { labels: labels, of: entry => {
        const value = attribute.read(entry.record, entry.fileName);
        if (typeof value !== "number") { return ["(not set)"]; }
        let index = edges.findIndex((edge, i) => i > 0 && value <= edge) - 1;
        if (index < 0) { index = 0; }
        return [labels[Math.min(7, index)]];
    } };
}

function edplotColourOf(record) {
    return EDPLOT_RARITY_COLOURS[record.rarity] || "#8a949c";
}

function edplotPickList(title, entries) {
    EDPLOT.picked = h("div", { class: "picked" }, h("h3", {}, title),
        h("div", { class: "chips" }, entries.map(entry => h("button", {
            type: "button", class: "chip", style: "border-left: 6px solid " + edplotColourOf(entry.record),
            onclick: () => edvOpenRecord(entry.fileName, entry.record.id)
        }, entry.record.name || entry.record.id))));
    edAppRender();
}

function edplotLegend() {
    const rarities = edVocabulary().rarities || [];
    return h("div", { class: "legend" }, rarities.map(rarity =>
        h("span", {}, h("i", { style: "background:" + (EDPLOT_RARITY_COLOURS[rarity] || "#8a949c") }), rarity)));
}

/** "How many" bars, split by rarity. */
function edplotBars(area, records, attribute) {
    const numberGroups = attribute.type === "number" ? edplotNumberGroups(records, attribute) : null;
    const groupsOf = entry => numberGroups ? numberGroups.of(entry) : edplotGroupsOf(entry, attribute);
    const buckets = {};
    for (const entry of records) {
        for (const group of new Set(groupsOf(entry))) {
            (buckets[group] = buckets[group] || []).push(entry);
        }
    }
    const counts = {};
    Object.keys(buckets).forEach(group => { counts[group] = buckets[group].length; });
    let groups = Object.keys(buckets);
    if (numberGroups) {
        groups = numberGroups.labels.filter(label => buckets[label]).concat(buckets["(not set)"] ? ["(not set)"] : []);
    } else {
        // Choices nobody uses still show, as an empty bar: that is useful too.
        for (const word of attribute.vocabulary || []) {
            if (!buckets[word]) { buckets[word] = []; counts[word] = 0; groups.push(word); }
        }
        groups = edplotOrderGroups(groups, attribute, counts);
    }
    const most = Math.max(1, ...groups.map(group => buckets[group].length));
    const rarities = edVocabulary().rarities || [];
    const chart = h("div", { class: "bars" });
    for (const group of groups) {
        const list = buckets[group];
        const bar = h("div", { class: "bar", style: "width:" + (100 * list.length / most) + "%" });
        for (const rarity of rarities.concat([undefined])) {
            const part = list.filter(e => rarity === undefined ? !rarities.includes(e.record.rarity) : e.record.rarity === rarity);
            if (part.length) {
                bar.appendChild(h("span", { style: "flex:" + part.length + ";background:" + (EDPLOT_RARITY_COLOURS[rarity] || "#8a949c"),
                    title: part.length + " " + (rarity || "other") }));
            }
        }
        chart.appendChild(h("button", { type: "button", class: "bar-row", title: "See which",
            onclick: () => edplotPickList(attribute.label + ": " + group + " (" + list.length + ")", list) },
            h("span", { class: "bar-label" }, group),
            h("span", { class: "bar-track" }, bar),
            h("span", { class: "bar-count" }, String(list.length))));
    }
    area.appendChild(chart);
    area.appendChild(edplotLegend());
}

function edplotScale(values, size, padStart) {
    const finite = values.filter(v => typeof v === "number");
    let low = Math.min(...finite);
    let high = Math.max(...finite);
    const useLog = EDPLOT.logScale && low > 0;
    if (useLog) { low = Math.log10(low); high = Math.log10(high); }
    if (low === high) { low -= 1; high += 1; }
    const position = value => padStart + ((useLog ? Math.log10(value) : value) - low) / (high - low) * size;
    const ticks = [];
    for (let i = 0; i <= 4; i++) {
        const raw = low + (high - low) * i / 4;
        const value = useLog ? Math.pow(10, raw) : raw;
        ticks.push(value >= 100 ? Math.round(value) : value >= 1 ? Math.round(value * 10) / 10 : Math.round(value * 100) / 100);
    }
    return { position: position, ticks: ticks };
}

function svg(tag, attributes, ...children) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const name of Object.keys(attributes || {})) {
        if (name.startsWith("on")) {
            node.addEventListener(name.slice(2), attributes[name]);
        } else {
            node.setAttribute(name, attributes[name]);
        }
    }
    for (const child of children.flat()) {
        if (child === null || child === undefined) { continue; }
        node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    }
    return node;
}

/** Number against number: one dot per fish. */
function edplotScatter(area, records, xAttribute, yAttribute) {
    const points = records.map(entry => ({ entry: entry, x: xAttribute.read(entry.record, entry.fileName), y: yAttribute.read(entry.record, entry.fileName) }))
        .filter(point => typeof point.x === "number" && typeof point.y === "number");
    if (points.length === 0) {
        area.appendChild(h("p", {}, "None of these have both numbers yet."));
        return;
    }
    const width = 960;
    const height = 480;
    const left = 70;
    const bottom = 50;
    const xScale = edplotScale(points.map(p => p.x), width - left - 30, left);
    const yScaleRaw = edplotScale(points.map(p => p.y), height - bottom - 20, 0);
    const yPos = value => height - bottom - yScaleRaw.position(value);
    const chart = svg("svg", { viewBox: "0 0 " + width + " " + height, class: "scatter", role: "img",
        "aria-label": yAttribute.label + " against " + xAttribute.label });
    for (const tick of xScale.ticks) {
        const x = xScale.position(tick);
        chart.appendChild(svg("line", { x1: x, x2: x, y1: 20, y2: height - bottom, class: "gridline" }));
        chart.appendChild(svg("text", { x: x, y: height - bottom + 22, "text-anchor": "middle", class: "tick" }, String(tick)));
    }
    for (const tick of yScaleRaw.ticks) {
        const y = yPos(tick);
        chart.appendChild(svg("line", { x1: left, x2: width - 30, y1: y, y2: y, class: "gridline" }));
        chart.appendChild(svg("text", { x: left - 8, y: y + 5, "text-anchor": "end", class: "tick" }, String(tick)));
    }
    chart.appendChild(svg("text", { x: left + (width - left) / 2, y: height - 6, "text-anchor": "middle", class: "axis-label" }, xAttribute.label));
    chart.appendChild(svg("text", { x: 16, y: height / 2, transform: "rotate(-90 16 " + height / 2 + ")", "text-anchor": "middle", class: "axis-label" }, yAttribute.label));
    // Names go next to the dots where there is room; a name that would sit
    // on top of another is left off (hover or tap the dot to see it).
    const placedNames = [];
    for (const point of points) {
        const x = xScale.position(point.x);
        const y = yPos(point.y);
        const name = point.entry.record.name || point.entry.record.id;
        const nameWidth = name.length * 7;
        const onLeft = x + 10 + nameWidth > width - 10;
        const box = { left: onLeft ? x - 10 - nameWidth : x + 10, top: y - 8 };
        const fits = !placedNames.some(other => Math.abs(other.top - box.top) < 15
            && box.left < other.left + other.width && other.left < box.left + nameWidth);
        if (fits) {
            placedNames.push({ left: box.left, top: box.top, width: nameWidth });
        }
        const dot = svg("g", { class: "dot", tabindex: "0", onclick: () => edvOpenRecord(point.entry.fileName, point.entry.record.id) },
            svg("title", {}, name + ": " + xAttribute.label + " " + point.x + ", " + yAttribute.label + " " + point.y),
            svg("circle", { cx: x, cy: y, r: 7, fill: edplotColourOf(point.entry.record) }),
            fits ? svg("text", { x: onLeft ? x - 10 : x + 10, y: y + 4, class: "dot-name",
                "text-anchor": onLeft ? "end" : "start" }, name) : null);
        chart.appendChild(dot);
    }
    area.appendChild(h("div", { class: "chart-box" }, chart));
    area.appendChild(edplotLegend());
}

/** A group (like rarity) against a number (like base value): one row of dots per group. */
function edplotStrips(area, records, groupAttribute, numberAttribute) {
    const rows = {};
    for (const entry of records) {
        const value = numberAttribute.read(entry.record, entry.fileName);
        if (typeof value !== "number") { continue; }
        for (const group of new Set(edplotGroupsOf(entry, groupAttribute))) {
            (rows[group] = rows[group] || []).push({ entry: entry, value: value });
        }
    }
    const groups = edplotOrderGroups(Object.keys(rows), groupAttribute, null);
    if (groups.length === 0) {
        area.appendChild(h("p", {}, "Nothing to show yet."));
        return;
    }
    const width = 960;
    const left = 190;
    const rowHeight = 44;
    const height = groups.length * rowHeight + 60;
    const all = [].concat(...groups.map(group => rows[group].map(item => item.value)));
    const scale = edplotScale(all, width - left - 30, left);
    const chart = svg("svg", { viewBox: "0 0 " + width + " " + height, class: "scatter", role: "img",
        "aria-label": numberAttribute.label + " by " + groupAttribute.label });
    for (const tick of scale.ticks) {
        const x = scale.position(tick);
        chart.appendChild(svg("line", { x1: x, x2: x, y1: 10, y2: height - 50, class: "gridline" }));
        chart.appendChild(svg("text", { x: x, y: height - 28, "text-anchor": "middle", class: "tick" }, String(tick)));
    }
    chart.appendChild(svg("text", { x: left + (width - left) / 2, y: height - 6, "text-anchor": "middle", class: "axis-label" }, numberAttribute.label));
    groups.forEach((group, index) => {
        const y = 10 + index * rowHeight + rowHeight / 2;
        chart.appendChild(svg("text", { x: left - 12, y: y + 5, "text-anchor": "end", class: "group-label" }, group));
        chart.appendChild(svg("line", { x1: left, x2: width - 30, y1: y, y2: y, class: "rowline" }));
        rows[group].forEach((item, i) => {
            const name = item.entry.record.name || item.entry.record.id;
            const jitter = ((i * 7) % 5 - 2) * 4;
            chart.appendChild(svg("g", { class: "dot", tabindex: "0", onclick: () => edvOpenRecord(item.entry.fileName, item.entry.record.id) },
                svg("title", {}, name + ": " + item.value),
                svg("circle", { cx: scale.position(item.value), cy: y + jitter, r: 7, fill: edplotColourOf(item.entry.record) })));
        });
    });
    area.appendChild(h("div", { class: "chart-box" }, chart));
    area.appendChild(edplotLegend());
}

/** Group against group: a grid, with the fish named in each square. */
function edplotGrid(area, records, xAttribute, yAttribute) {
    const cells = {};
    const xGroups = new Set();
    const yGroups = new Set();
    for (const entry of records) {
        for (const x of new Set(edplotGroupsOf(entry, xAttribute))) {
            xGroups.add(x);
            for (const y of new Set(edplotGroupsOf(entry, yAttribute))) {
                yGroups.add(y);
                (cells[y + "\u0001" + x] = cells[y + "\u0001" + x] || []).push(entry);
            }
        }
    }
    for (const word of xAttribute.vocabulary || []) { xGroups.add(word); }
    for (const word of yAttribute.vocabulary || []) { yGroups.add(word); }
    const columns = edplotOrderGroups(Array.from(xGroups), xAttribute, null);
    const rowsList = edplotOrderGroups(Array.from(yGroups), yAttribute, null);
    const table = h("table", { class: "grid matrix" },
        h("thead", {}, h("tr", {}, h("th", {}, yAttribute.label + " ↓  " + xAttribute.label + " →"),
            columns.map(column => h("th", {}, column)))),
        h("tbody", {}, rowsList.map(row => h("tr", {}, h("th", {}, row), columns.map(column => {
            const list = cells[row + "\u0001" + column] || [];
            return h("td", { class: list.length ? "" : "empty" },
                list.length > 8
                    ? h("button", { type: "button", class: "link", onclick: () => edplotPickList(row + " and " + column, list) }, list.length + " fish")
                    : list.map(entry => h("button", { type: "button", class: "mini-chip",
                        style: "border-left: 5px solid " + edplotColourOf(entry.record),
                        onclick: () => edvOpenRecord(entry.fileName, entry.record.id) }, entry.record.name || entry.record.id)));
        })))));
    area.appendChild(h("div", { class: "table-wrap" }, table));
    area.appendChild(edplotLegend());
}
