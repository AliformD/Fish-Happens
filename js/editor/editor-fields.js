// ---------------------------------------------------------------------------
// editor-fields.js
// The boxes, drop-downs and buttons for changing one entry.
//
// Which fields an entry CAN have comes from the game's own rules in
// js/data/schemas.js - not from what this one entry happens to have. So a
// plain common fish with five fields still offers every other field a fish
// could have (seasons, weather, rigs, a favourite setup...) as an "Add"
// button. Pick one and it appears, ready to fill in.
//
// Every choice list is read from the data files: tags from the baits, lures
// and rigs, places from locations.json, words from game_config's vocabulary.
// ---------------------------------------------------------------------------

// Friendlier names for field names. Anything not listed is shown with its
// underscores turned into spaces.
const EDITOR_FIELD_LABELS = {
    id: "Id (the hidden name saves use)",
    base_value: "Base value",
    weight: "How common (weight)",
    size_lb: "Size in pounds",
    requires: "What it needs",
    requires_at: "Different at one place",
    perfect_setup: "Favourite setup",
    fight_override: "Fight changes",
    bait_tags: "Bites on (bait and lure tags)",
    rig_tags: "Rig styles it needs",
    min_line_lb: "Line at least (lb)",
    max_line_visibility: "Line visibility at most (1 to 5)",
    locations: "Places",
    depth: "Depths",
    time: "Times of day",
    weather: "Weather",
    seasons: "Seasons",
    hook: "Bait or lure on the hook",
    predator: "Hunts in bad weather",
    artwork: "Picture file",
    look: "How it is drawn",
    grants: "Gives items",
    value: "Value",
    excluded_from_boxes: "Never in boxes",
    tags: "Tags",
    family_weight_mods: "Boosts fish families",
    type_weight_mods: "Boosts kinds of catch",
    bite_speed_mod: "Bite speed",
    uses: "Uses",
    consumable: "Gets used up",
    depth_bonus: "Better at depths",
    depth_lock: "Only fishes depths",
    line_strength_bonus_lb: "Adds line strength (lb)",
    max_fish_lb: "Biggest fish (lb)",
    min_fish_lb: "Smallest fish (lb)",
    depth_reach: "Reaches depths",
    unlock_cost: "Unlock cost",
    travel_fee_same_tier: "Travel fee, same water",
    travel_fee_up_tier: "Travel fee, moving up",
    sell_price_multiplier: "Sell price nudge",
    boat_rental_cost: "Boat rental cost",
    boat_only_depths: "Depths only a boat reaches",
    boat_size_needed: "Boat size needed",
    available_depths: "Depths here",
    gateway: "First stop of its water",
    water_type: "Water",
    weather_profile: "Weather pattern",
    helper: "Gear Helper character",
    scene: "Scenery",
    tank_look: "Livewell tank look",
    rarity_odds: "Rarity odds (should add to 100)",
    pity: "Guarantee",
    guaranteed: "Promised slots",
    grows_store: "Grows",
    extra_slots: "Extra slots",
    requires_upgrade: "Needs upgrade first",
    grows: "Adds space",
    launch_tiers: "Can launch at",
    requires_boat: "Needs boat first",
    views: "Sides you can fish from"
};

// One line of help for the fields where the name alone is not enough.
const EDITOR_FIELD_HELP = {
    weight: "Bigger means it turns up more often. Compared against the other fish at the same place.",
    base_value: "Its price before the place, the size and bonuses change it.",
    requires: "Anything left out means \"no limit\". A fish with no seasons bites all year.",
    bait_tags: "It bites when the bait or lure on the hook has one of these tags.",
    rig_tags: "On top of that, the rig must have one of these.",
    perfect_setup: "Matching this makes the fish much more likely to bite. Nothing here is a must.",
    requires_at: "For a fish that lives in several places, change what it needs at one of them.",
    fight_override: "Change how hard this one fish fights, instead of using its rarity's row.",
    predator: "Left out, its family decides.",
    family_weight_mods: "A fish of this family is this many times more likely to bite. 1 means no change.",
    sell_price_multiplier: "1 is normal. 1.1 pays 10% more for fish caught here.",
    gateway: "The one place in its water you must unlock first.",
    excluded_from_boxes: "Only handed out by name, never from a box.",
    look: "Colours and marks for its picture. Anything left out is picked for you.",
    grants: "Makes this a chest: catching it hands the player gear.",
    guaranteed: "Make a slot always hold one kind of gear, or at least a rarity. Slots with no promise roll from all gear.",
    slots: "How many items come out of one box."
};

function edLabelFor(key) {
    if (EDITOR_FIELD_LABELS[key]) {
        return EDITOR_FIELD_LABELS[key];
    }
    return capitaliseFirstLetter(String(key).replace(/_/g, " "));
}

// A few blocks the schema only calls "object" have a known shape. Giving the
// shape here turns them into proper boxes instead of the free-form editor.
function edExtraShapes() {
    return {
        "location.helper": {
            name: { required: true, kind: "text" },
            role: { required: false, kind: "text" },
            greeting: { required: true, kind: "text" }
        },
        "tacklebox.pity": {
            rarity: { required: true, kind: "rarity" },
            after_boxes: { required: true, kind: "number", minimum: 1 }
        },
        "catchable.fight_override": edOptionalCopy(SCHEMAS.difficultyTiers.fields),
        // What a chest hands over - read by rollSpecialGrants in crates.js.
        "catchable.grants": {
            pool: { required: true, kind: "pool", label: "What kind of gear",
                help: "It rolls like one pull from that water's own box, but only from this kind of gear." },
            count: { required: true, kind: "number", minimum: 1, label: "How many items" },
            min_rarity: { required: false, kind: "rarity", label: "At least this rarity",
                help: "Left out, any rarity can come out." },
            opened_on_catch: { required: false, kind: "boolean", label: "Opens the moment it is caught",
                help: "Yes: the gear comes out and the chest is gone, so it never takes livewell space. Left out: the player keeps the empty box too, to sell for its Base value." }
        }
    };
}

/**
 * The shape of each item in a list of blocks, like a box's promised slots.
 * Lists with a shape here get the friendly list editor (a card per item with
 * move up, move down and remove) instead of the free-form one.
 */
function edListItemShapes() {
    return {
        "tacklebox.guaranteed": {
            itemName: "Promised slot",
            fields: {
                slot: { required: true, kind: "number", minimum: 1, label: "Which slot",
                    help: "1 is the first item in the box. Must not be more than the box's Slots." },
                pool: { required: true, kind: "pool", label: "What kind of gear" },
                min_rarity: { required: false, kind: "rarity", label: "At least this rarity",
                    help: "Left out, the slot can be any rarity." }
            },
            // A new promise goes on the first slot that has none yet.
            starter: list => {
                const used = new Set(list.map(item => item && item.slot));
                let slot = 1;
                while (used.has(slot)) { slot++; }
                return { slot: slot };
            }
        }
    };
}

/** A new block with every field it must have already filled in. */
function edStarterFor(fieldRules, extra) {
    const start = {};
    for (const key of Object.keys(fieldRules)) {
        const rule = fieldRules[key];
        if (rule.required) {
            const value = edDefaultFor(rule, key);
            if (value !== undefined) {
                start[key] = value;
            }
        }
    }
    return Object.assign(start, extra || {});
}

/** "rods" -> "Rods only", "rods_reels_lines" -> "Rods, reels and lines". */
function edPoolOptions() {
    const storeLabel = store => (EDITOR_SECTION_NAMES[store] || readableId(store)).toLowerCase();
    const joinWords = words => words.length < 2 ? words.join("")
        : words.slice(0, -1).join(", ") + " and " + words[words.length - 1];
    return GEAR_POOL_NAMES.map(pool => {
        let label;
        if (pool === "any_gear") {
            label = "Any gear at all";
        } else if (GEAR_POOL_GROUPS[pool]) {
            label = capitaliseFirstLetter(joinWords(GEAR_POOL_GROUPS[pool].map(storeLabel)));
        } else {
            label = capitaliseFirstLetter(storeLabel(pool)) + " only";
        }
        return { value: pool, label: label };
    });
}

function edOptionalCopy(fieldRules) {
    const copy = {};
    for (const key of Object.keys(fieldRules)) {
        copy[key] = Object.assign({}, fieldRules[key], { required: false });
    }
    return copy;
}

// ---------------------------------------------------------------------------
// Small building helpers
// ---------------------------------------------------------------------------

/** h("button", { class: "x", onclick: f }, "Text", child...) */
function h(tag, attributes, ...children) {
    const element = document.createElement(tag);
    for (const name of Object.keys(attributes || {})) {
        const value = attributes[name];
        if (value === undefined || value === null || value === false) {
            continue;
        }
        if (name.startsWith("on")) {
            element.addEventListener(name.slice(2), value);
        } else if (name === "class") {
            element.className = value;
        } else if (name === "value") {
            element.value = value;
        } else {
            element.setAttribute(name, value === true ? "" : value);
        }
    }
    for (const child of children.flat()) {
        if (child === null || child === undefined || child === false) {
            continue;
        }
        element.appendChild(typeof child === "string" || typeof child === "number"
            ? document.createTextNode(String(child)) : child);
    }
    return element;
}

function edSelect(options, selected, onChange, attributes) {
    const select = h("select", Object.assign({ onchange: () => onChange(select.value) }, attributes || {}));
    for (const option of options) {
        const value = typeof option === "string" ? option : option.value;
        const label = typeof option === "string" ? option : option.label;
        const node = h("option", { value: value }, label);
        if (value === selected) {
            node.selected = true;
        }
        select.appendChild(node);
    }
    return select;
}

/** A tidy number: no 0.30000000000000004. */
function edTidyNumber(value) {
    return Math.round(value * 10000) / 10000;
}

function edNiceStep(value) {
    const size = Math.abs(value);
    if (size >= 1000) { return 100; }
    if (size >= 100) { return 10; }
    if (size >= 10) { return 1; }
    if (size >= 1) { return 0.5; }
    return 0.05;
}

function edNumberBox(value, rule, onChange) {
    const input = h("input", { type: "number", step: "any", class: "num", value: String(value),
        min: rule && typeof rule.minimum === "number" ? rule.minimum : null,
        max: rule && typeof rule.maximum === "number" ? rule.maximum : null });
    function send(next) {
        if (!Number.isFinite(next)) {
            return;
        }
        if (rule && typeof rule.minimum === "number") { next = Math.max(rule.minimum, next); }
        if (rule && typeof rule.maximum === "number") { next = Math.min(rule.maximum, next); }
        onChange(edTidyNumber(next));
    }
    input.addEventListener("change", () => send(Number(input.value)));
    const current = Number(value) || 0;
    return h("span", { class: "number-box" },
        h("button", { class: "step", type: "button", title: "Smaller", onclick: () => send(current - edNiceStep(current)) }, "−"),
        input,
        h("button", { class: "step", type: "button", title: "Bigger", onclick: () => send(current + edNiceStep(current || 1)) }, "+"));
}

function edTextBox(value, onChange, options) {
    const long = options && options.long;
    const input = long
        ? h("textarea", { rows: 3 })
        : h("input", { type: "text", list: options && options.listId ? options.listId : null });
    input.value = value === undefined || value === null ? "" : String(value);
    input.addEventListener("change", () => onChange(input.value));
    if (options && options.readOnly) {
        input.readOnly = true;
    }
    if (!long && /^#[0-9a-fA-F]{6}$/.test(input.value)) {
        const colour = h("input", { type: "color", value: input.value });
        colour.addEventListener("change", () => onChange(colour.value));
        return h("span", { class: "colour-box" }, colour, input);
    }
    return input;
}

/** Chips you tap on and off, for "pick any of these" lists. */
function edToggleChips(allOptions, selectedList, onChange) {
    const selected = new Set(selectedList || []);
    const row = h("div", { class: "chips" });
    const extras = (selectedList || []).filter(value => !allOptions.some(option => (option.value || option) === value));
    for (const option of allOptions.concat(extras)) {
        const value = typeof option === "string" ? option : option.value;
        const label = typeof option === "string" ? option : option.label;
        const isOn = selected.has(value);
        const unknown = extras.includes(value);
        row.appendChild(h("button", {
            type: "button",
            class: "chip" + (isOn ? " on" : "") + (unknown ? " unknown" : ""),
            title: unknown ? "Not a known word - the check will say more" : null,
            "aria-pressed": isOn ? "true" : "false",
            onclick: () => {
                if (isOn) { selected.delete(value); } else { selected.add(value); }
                // Keep the game's own order, not the order you tapped.
                const order = allOptions.map(o => (typeof o === "string" ? o : o.value)).concat(extras);
                onChange(order.filter(v => selected.has(v)));
            }
        }, (isOn ? "✓ " : "") + label));
    }
    return row;
}

/**
 * Chips for a list picked from a long set of choices: the chosen ones each
 * have an ×, and an Add drop-down offers the rest. allowNew lets you type a
 * brand new word (a new tag, say).
 */
function edPickChips(allOptions, selectedList, onChange, allowNew) {
    const selected = (selectedList || []).slice();
    const row = h("div", { class: "chips" });
    const labelFor = value => {
        const found = allOptions.find(option => (option.value || option) === value);
        return found ? (found.label || found) : value;
    };
    selected.forEach((value, index) => {
        const known = allOptions.some(option => (option.value || option) === value);
        row.appendChild(h("span", { class: "chip on" + (known ? "" : " unknown"),
            title: known ? null : "Nothing in the game has this yet - the check will say more" },
            labelFor(value) + " ",
            h("button", { type: "button", class: "chip-x", title: "Take this off", onclick: () => {
                const next = selected.slice();
                next.splice(index, 1);
                onChange(next);
            } }, "×")));
    });
    const left = allOptions.filter(option => !selected.includes(option.value || option));
    const choices = [{ value: "", label: "+ Add…" }].concat(left.map(option =>
        typeof option === "string" ? { value: option, label: option } : option));
    if (allowNew) {
        choices.push({ value: "__new__", label: "A new one I'll type…" });
    }
    row.appendChild(edSelect(choices, "", value => {
        if (value === "__new__") {
            const typed = window.prompt("Type the new one (lower case, no spaces works best):");
            if (typed && typed.trim()) {
                onChange(selected.concat(typed.trim().toLowerCase().replace(/\s+/g, "_")));
            } else {
                onChange(selected);
            }
            return;
        }
        if (value) {
            onChange(selected.concat(value));
        }
    }, { class: "add-select" }));
    return row;
}

function edRecordOptions(storeName) {
    return edRecordsInStore(storeName)
        .map(record => ({ value: record.id, label: record.name ? record.name : record.id }))
        .sort((a, b) => a.label.localeCompare(b.label));
}

// ---------------------------------------------------------------------------
// One field
// ---------------------------------------------------------------------------

/**
 * Builds the editor for one value.
 *   value   - what is there now
 *   rule    - the field's rule from schemas.js ({ kind, vocabulary, ... })
 *   ctx     - { sectionKey, schemaName, record, key, path, shapeKey }
 *   send(v) - call with the new value
 */
function edFieldEditor(value, rule, ctx, send) {
    const vocabulary = edVocabulary();
    const kind = rule ? rule.kind : "object";

    switch (kind) {
        case "identifier":
            return edTextBox(value, text => send(text.trim()), { readOnly: !ED.newIds.has(ctx.record && ctx.record.id) });

        case "text": {
            const long = ctx.key === "description" || ctx.key === "greeting" || (typeof value === "string" && value.length > 60);
            let listId = null;
            if (!long && ctx.sectionKey && ctx.path && ctx.path.length === 1) {
                // Offer the values other entries use, like the fish families.
                const seen = edValuesSeen(ctx.sectionKey, ctx.key);
                const entries = edEntries(ctx.sectionKey).length;
                if (seen.length > 0 && seen.length < entries * 0.8) {
                    listId = "seen-" + ctx.sectionKey + "-" + ctx.key;
                    if (!document.getElementById(listId)) {
                        document.body.appendChild(h("datalist", { id: listId },
                            seen.map(word => h("option", { value: word }))));
                    }
                }
            }
            return edTextBox(value, send, { long: long, listId: listId });
        }

        case "number":
            return edNumberBox(value, rule, send);

        case "boolean":
            return edSelect([{ value: "true", label: "Yes" }, { value: "false", label: "No" }],
                String(Boolean(value)), choice => send(choice === "true"));

        case "rarity":
        case "word": {
            const words = (kind === "rarity" ? vocabulary.rarities : vocabulary[rule.vocabulary]) || [];
            const options = words.slice();
            if (value !== undefined && !words.includes(value)) {
                options.push({ value: value, label: value + " (not a known word)" });
            }
            return edSelect(options, value, send);
        }

        case "wordList":
            return edToggleChips(vocabulary[rule.vocabulary] || [], value, send);

        case "oneOrMoreWords":
            return edToggleChips(vocabulary[rule.vocabulary] || [], [].concat(value || []),
                list => send(list.length === 1 ? list[0] : list));

        case "textList": {
            let options;
            if (ctx.key === "tags" && ctx.sectionKey) {
                options = edValuesSeen(ctx.sectionKey, "tags").sort();
            } else if (ctx.sectionKey) {
                options = edValuesSeen(ctx.sectionKey, ctx.key).sort();
            } else {
                options = [];
            }
            return edPickChips(options, value, send, true);
        }

        case "baitTagList":
            return edPickChips(edKnownTags(["baits.json", "lures.json", "rigs.json"]), value, send, true);

        case "rigTagList":
            return edPickChips(edKnownTags(["rigs.json"]), value, send, true);

        case "id": {
            const options = [{ value: "", label: "(none)" }].concat(edRecordOptions(rule.references));
            return edSelect(options, value || "", choice => send(choice === "" ? undefined : choice));
        }

        case "idList":
            return edToggleChips(edRecordOptions(rule.references), value, send);

        case "oneOrMoreIds":
            return edPickChips(edRecordOptions(rule.references), [].concat(value || []),
                list => send(list.length === 0 ? undefined : list.length === 1 ? list[0] : list), false);

        case "range": {
            const range = value && typeof value === "object" ? value : { min: 0, max: 0 };
            return h("span", { class: "range-box" },
                "from ", edNumberBox(range.min, { minimum: 0 }, next => send(Object.assign({}, range, { min: next }))),
                " to ", edNumberBox(range.max, { minimum: 0 }, next => send(Object.assign({}, range, { max: next }))));
        }

        case "pool": {
            const options = edPoolOptions();
            if (value !== undefined && !options.some(option => option.value === value)) {
                options.push({ value: value, label: value + " (not a known kind)" });
            }
            return edSelect(options, value, send);
        }

        case "objectList": {
            const itemShape = edListItemShapes()[ctx.shapeKey];
            if (itemShape && (value === undefined || Array.isArray(value))) {
                return edObjectListEditor(value || [], itemShape, ctx, send);
            }
            return edTreeEditor(value, send, ctx);
        }

        case "numberMap":
            return edNumberMapEditor(value || {}, rule, ctx, send);

        case "requiresByLocation":
            return edRequiresAtEditor(value || {}, rule, ctx, send);

        case "nested":
            return edFieldGroup(value || {}, rule.nestedFields, ctx, send);

        default: {
            const shape = edExtraShapes()[ctx.shapeKey];
            if (shape && (value === undefined || value === null || (typeof value === "object" && !Array.isArray(value)))) {
                return edFieldGroup(value || {}, shape, ctx, send);
            }
            return edTreeEditor(value, send, ctx);
        }
    }
}

function edNumberMapEditor(map, rule, ctx, send) {
    const box = h("div", { class: "map-box" });
    for (const key of Object.keys(map)) {
        box.appendChild(h("div", { class: "map-row" },
            h("span", { class: "map-key" }, key),
            edNumberBox(map[key], null, next => send(Object.assign({}, map, { [key]: next }))),
            h("button", { type: "button", class: "chip-x", title: "Take this off", onclick: () => {
                const next = Object.assign({}, map);
                delete next[key];
                send(next);
            } }, "×")));
    }
    let keyOptions;
    if (rule.vocabulary) {
        keyOptions = edVocabulary()[rule.vocabulary] || [];
    } else if (ctx.key === "family_weight_mods") {
        keyOptions = Array.from(new Set(edRecordsInStore("catchables").map(r => r.family).filter(Boolean))).sort();
    } else {
        keyOptions = [];
    }
    const left = keyOptions.filter(option => !(option in map));
    const choices = [{ value: "", label: "+ Add…" }].concat(left.map(word => ({ value: word, label: word })),
        [{ value: "__new__", label: "A new one I'll type…" }]);
    box.appendChild(edSelect(choices, "", choice => {
        let key = choice;
        if (choice === "__new__") {
            key = (window.prompt("Type its name:") || "").trim().toLowerCase().replace(/\s+/g, "_");
        }
        if (key) {
            send(Object.assign({}, map, { [key]: 1 }));
        }
    }, { class: "add-select" }));
    return box;
}

function edRequiresAtEditor(map, rule, ctx, send) {
    const box = h("div", { class: "group-list" });
    const places = (ctx.record && ctx.record.requires && ctx.record.requires.locations) || [];
    for (const placeId of Object.keys(map)) {
        const inner = edFieldGroup(map[placeId] || {}, rule.nestedFields,
            Object.assign({}, ctx, { path: (ctx.path || []).concat(placeId) }),
            next => send(Object.assign({}, map, { [placeId]: next })));
        box.appendChild(h("fieldset", { class: "group" },
            h("legend", {}, "At " + edNameOf(placeId) + " ",
                h("button", { type: "button", class: "link danger", onclick: () => {
                    const next = Object.assign({}, map);
                    delete next[placeId];
                    send(next);
                } }, "remove")),
            inner));
    }
    const left = places.filter(placeId => !(placeId in map));
    if (left.length > 0) {
        box.appendChild(edSelect([{ value: "", label: "+ Add a place…" }].concat(left.map(placeId =>
            ({ value: placeId, label: edNameOf(placeId) }))), "", choice => {
            if (choice) {
                send(Object.assign({}, map, { [choice]: {} }));
            }
        }, { class: "add-select" }));
    } else if (places.length < 2) {
        box.appendChild(h("p", { class: "hint" }, "Only useful for a fish that lives in more than one place."));
    }
    return box;
}

/** Move up, move down and remove, for one item of a list. */
function edListItemButtons(list, index, send) {
    const move = by => {
        const copy = list.slice();
        const [item] = copy.splice(index, 1);
        copy.splice(index + by, 0, item);
        send(copy);
    };
    return h("span", { class: "list-buttons" },
        h("button", { type: "button", class: "step", title: "Move up", disabled: index === 0, onclick: () => move(-1) }, "↑"),
        h("button", { type: "button", class: "step", title: "Move down", disabled: index === list.length - 1, onclick: () => move(1) }, "↓"),
        h("button", { type: "button", class: "link danger", title: "Take this one off", onclick: () => {
            const copy = list.slice();
            copy.splice(index, 1);
            send(copy);
        } }, "remove"));
}

/** A card per item, each with proper boxes, and one button to add another. */
function edObjectListEditor(list, itemShape, ctx, send) {
    const box = h("div", { class: "group-list" });
    list.forEach((item, index) => {
        const inner = edFieldGroup(item && typeof item === "object" ? item : {}, itemShape.fields,
            Object.assign({}, ctx, { path: (ctx.path || []).concat(String(index)) }),
            next => {
                const copy = list.slice();
                copy[index] = next;
                send(copy);
            });
        box.appendChild(h("fieldset", { class: "group" },
            h("legend", {}, itemShape.itemName + " " + (index + 1) + " ", edListItemButtons(list, index, send)),
            inner));
    });
    if (list.length === 0) {
        box.appendChild(h("p", { class: "hint" }, "None yet."));
    }
    box.appendChild(h("button", { type: "button", class: "adder", onclick: () => {
        const extra = itemShape.starter ? itemShape.starter(list) : {};
        send(list.concat([edStarterFor(itemShape.fields, extra)]));
    } }, "+ Add a " + itemShape.itemName.toLowerCase()));
    return box;
}

/** A default value for a field you have just added. */
function edDefaultFor(rule, key) {
    switch (rule ? rule.kind : "object") {
        case "identifier":
        case "text": return "";
        case "number": return typeof rule.minimum === "number" ? Math.max(rule.minimum, key === "max_line_visibility" ? 3 : 1) : 1;
        case "boolean": return true;
        case "rarity": return (edVocabulary().rarities || ["common"])[0];
        case "word": return ((edVocabulary()[rule.vocabulary]) || [""])[0];
        case "pool": return GEAR_POOL_NAMES[0];
        case "range": return { min: 1, max: 2 };
        case "oneOrMoreIds":
        case "oneOrMoreWords":
        case "wordList":
        case "textList":
        case "baitTagList":
        case "rigTagList":
        case "idList":
        case "objectList": return [];
        case "id": return undefined;
        default: return {};
    }
}

/**
 * Every field of a block: the ones it has (with a Remove button when the
 * game can do without them) and an Add button for each one it could have.
 */
function edFieldGroup(object, fieldRules, ctx, send) {
    const group = h("div", { class: "field-group" });
    const order = Object.keys(fieldRules);
    const shapes = edExtraShapes();

    function sendField(key, next) {
        const copy = edClone(object);
        edSetAt(copy, [key], next, order);
        send(copy);
    }

    function row(key, rule) {
        const childPath = (ctx.path || []).concat(key);
        const childCtx = Object.assign({}, ctx, {
            key: key,
            path: childPath,
            shapeKey: (ctx.schemaName || "") + "." + childPath.join(".")
        });
        const editor = edFieldEditor(object[key], rule, childCtx, next => sendField(key, next));
        const flatKinds = ["range", "wordList", "idList", "textList", "baitTagList", "rigTagList",
            "oneOrMoreIds", "oneOrMoreWords"];
        const isBlock = object[key] !== null && typeof object[key] === "object"
            && !(rule && flatKinds.includes(rule.kind));
        const removable = !(rule && rule.required);
        const help = (rule && rule.help) || EDITOR_FIELD_HELP[key];
        const label = h("div", { class: "field-label" },
            h("span", { class: "field-name" }, (rule && rule.label) || edLabelFor(key)),
            help ? h("span", { class: "field-help" }, help) : null);
        const remove = removable
            ? h("button", { type: "button", class: "link danger", title: "Take this field off",
                onclick: () => sendField(key, undefined) }, "remove")
            : null;
        return h("div", { class: "field" + (isBlock ? " block" : "") }, label, h("div", { class: "field-value" }, editor), remove);
    }

    for (const key of order) {
        if (Object.prototype.hasOwnProperty.call(object, key)) {
            group.appendChild(row(key, fieldRules[key]));
        }
    }
    // Fields the rules do not know about are still shown and editable.
    for (const key of Object.keys(object)) {
        if (!fieldRules[key] && !key.startsWith("_comment")) {
            const unknownRow = row(key, null);
            unknownRow.classList.add("unknown-field");
            unknownRow.querySelector(".field-name").textContent += " (not in the game's rules)";
            group.appendChild(unknownRow);
        }
    }

    const missing = order.filter(key => !Object.prototype.hasOwnProperty.call(object, key));
    if (missing.length > 0) {
        const adders = h("div", { class: "adders" }, h("span", { class: "adders-label" }, "Add:"));
        for (const key of missing) {
            const rule = fieldRules[key];
            const name = (rule && rule.label) || edLabelFor(key);
            adders.appendChild(h("button", { type: "button", class: "adder",
                title: (rule && rule.help) || EDITOR_FIELD_HELP[key] || "Add " + name,
                onclick: () => {
                    const shape = shapes[(ctx.schemaName || "") + "." + (ctx.path || []).concat(key).join(".")];
                    let start = shape ? edStarterFor(shape) : edDefaultFor(rule, key);
                    // fight_override and the known shapes start empty so you pick the parts.
                    if (start === undefined) {
                        const options = edRecordOptions(rule.references);
                        start = options.length ? options[0].value : "";
                    }
                    sendField(key, start);
                } }, "+ " + name));
        }
        group.appendChild(adders);
    }
    return group;
}

// ---------------------------------------------------------------------------
// The free-form editor, for blocks with no fixed shape
// ---------------------------------------------------------------------------

/**
 * Edits any JSON value: blocks, lists, text, numbers, yes/no. Used for the
 * scenery, the fish pictures, game settings and anything else the rules only
 * call "a block". Notes written as "_comment" fields are shown as help.
 */
function edTreeEditor(value, send, ctx) {
    if (Array.isArray(value)) {
        const box = h("div", { class: "tree-list" });
        value.forEach((item, index) => {
            box.appendChild(h("div", { class: "tree-row" },
                h("span", { class: "tree-key" }, String(index + 1) + "."),
                h("div", { class: "tree-value" }, edTreeEditor(item, next => {
                    const copy = value.slice();
                    copy[index] = next;
                    send(copy);
                }, ctx)),
                edListItemButtons(value, index, send)));
        });
        // An empty list asks what to put in it; otherwise it adds another
        // of whatever it already holds.
        box.appendChild(edAddValueButton(value.length ? "+ Add another" : "+ Add to the list…",
            value.length ? value[value.length - 1] : "", next => send(value.concat([next])), value.length === 0));
        return box;
    }
    if (value !== null && typeof value === "object") {
        const box = h("div", { class: "tree-block" });
        if (typeof value._comment === "string") {
            box.appendChild(h("p", { class: "comment" }, value._comment));
        }
        for (const key of Object.keys(value)) {
            if (key.startsWith("_comment")) {
                continue;
            }
            const note = value["_comment_" + key];
            box.appendChild(h("div", { class: "tree-row" },
                h("span", { class: "tree-key" }, edLabelFor(key)),
                h("div", { class: "tree-value" },
                    note ? h("p", { class: "comment" }, note) : null,
                    edTreeEditor(value[key], next => {
                        const copy = Object.assign({}, value);
                        copy[key] = next;
                        send(copy);
                    }, ctx)),
                h("button", { type: "button", class: "chip-x", title: "Take this off", onclick: () => {
                    const copy = Object.assign({}, value);
                    delete copy[key];
                    send(copy);
                } }, "×")));
        }
        box.appendChild(edAddValueButton("+ Add a field…", "", next => {
            const key = (window.prompt("Name of the new field (lower case, use _ for spaces):") || "")
                .trim().toLowerCase().replace(/\s+/g, "_");
            if (key && !(key in value)) {
                send(Object.assign({}, value, { [key]: next }));
            }
        }, true));
        return box;
    }
    if (typeof value === "number") {
        return edNumberBox(value, null, send);
    }
    if (typeof value === "boolean") {
        return edSelect([{ value: "true", label: "Yes" }, { value: "false", label: "No" }], String(value),
            choice => send(choice === "true"));
    }
    if (value === null) {
        return h("span", { class: "hint" }, "(empty) ",
            h("button", { type: "button", class: "link", onclick: () => send("") }, "fill in"));
    }
    return edTextBox(value, send, { long: typeof value === "string" && value.length > 60 });
}

/** "+ Add" with a choice of what kind of value to add. */
function edAddValueButton(label, example, onAdd, askKind) {
    const kinds = [
        { value: "", label: label },
        { value: "text", label: "…that holds words (text)" },
        { value: "number", label: "…that holds a number" },
        { value: "yesno", label: "…that is yes or no" },
        { value: "list", label: "…that holds a list" },
        { value: "block", label: "…that holds its own fields (a block)" }
    ];
    const starters = { text: "", number: 0, yesno: true, list: [], block: {} };
    if (!askKind) {
        // A list adds another of whatever it already holds.
        const like = example;
        const fresh = Array.isArray(like) ? [] : (like !== null && typeof like === "object") ? edClone(like)
            : typeof like === "number" ? like : typeof like === "boolean" ? like : "";
        return h("button", { type: "button", class: "adder", onclick: () => onAdd(fresh) }, label);
    }
    return edSelect(kinds, "", choice => {
        if (choice) {
            onAdd(starters[choice]);
        }
    }, { class: "add-select" });
}
