// ---------------------------------------------------------------------------
// view-gear.js
// The Gear screen: what you own, and what is currently on the rod.
//
// PHASE 1 SCOPE NOTE: the build order only asks for "basic inventory and a
// single hardcoded starter setup" here. Simple swapping is included anyway,
// because the central design idea is that different setups reach different
// fish - and there is no way to judge whether that is fun without being able
// to change the setup. The Phase 4 pieces (saved named setups, capacity
// upgrades, tackle box integration) are deliberately not here yet.
// ---------------------------------------------------------------------------

import { makeElement, makeBox, makeDropdown, makePanel, makeStatRow, makeTag, clearChildren } from "./dom.js";
import { SETUP_SLOTS } from "../data/manifest.js";
import { getCapacity, getUsedSlots } from "../game/inventory.js";
import { capitaliseFirstLetter, formatMoney } from "../util/text.js";

/**
 * Builds the dropdown for one setup slot.
 *
 * The options come from whatever the player owns of that gear type. There is
 * no hardcoded gear list anywhere - SETUP_SLOTS says which store feeds which
 * slot, and the store came from the JSON files.
 */
function makeSlotDropdown(app, slotDefinition) {
    const store = app.store;
    const gameState = app.gameState;

    // Which ids does the player actually own for this slot?
    const ownedIds = [];

    if (slotDefinition.slotName === "bait") {
        for (const stack of gameState.inventory.bait) {
            if (!ownedIds.includes(stack.contentId)) {
                ownedIds.push(stack.contentId);
            }
        }
    } else {
        for (const instance of gameState.inventory.gear) {
            const entry = store.byId[instance.contentId];
            if (entry && entry._storeName === slotDefinition.storeName && !ownedIds.includes(instance.contentId)) {
                ownedIds.push(instance.contentId);
            }
        }
    }

    const options = [];

    if (!slotDefinition.required) {
        options.push({ value: null, label: "- none -" });
    }

    for (const contentId of ownedIds) {
        const entry = store.byId[contentId];
        if (!entry) {
            continue;
        }

        let label = entry.name;

        // Show how much bait is left, since that is the thing that runs out.
        if (slotDefinition.slotName === "bait") {
            for (const stack of gameState.inventory.bait) {
                if (stack.contentId === contentId) {
                    label += stack.usesRemaining === Infinity
                        ? " (unlimited)"
                        : " (" + stack.usesRemaining + " left)";
                }
            }
        }

        options.push({ value: contentId, label: label });
    }

    if (options.length === 0 || (options.length === 1 && options[0].value === null)) {
        const emptyRow = makeElement("div", "field");
        emptyRow.appendChild(makeElement("span", "field-label", slotDefinition.label));
        emptyRow.appendChild(makeElement("span", "field-empty", "You do not own one yet."));
        return emptyRow;
    }

    return makeDropdown(
        slotDefinition.label,
        options,
        gameState.equippedSetup[slotDefinition.slotName],
        function (newValue) {
            gameState.equippedSetup[slotDefinition.slotName] = newValue;
            app.save();
            app.refresh();
        }
    );
}

/**
 * Shows the interesting numbers on one piece of gear, without needing to know
 * in advance which fields that gear type has.
 */
function describeGearStats(entry) {
    const rows = [];

    function addIfPresent(labelText, value, suffix) {
        if (value === undefined || value === null) {
            return;
        }
        rows.push(makeStatRow(labelText, String(value) + (suffix || "")));
    }

    addIfPresent("Holds up to", entry.max_fish_lb, " lb");
    addIfPresent("Strength", entry.strength_lb, " lb");
    addIfPresent("Visibility", entry.visibility, " of 5");
    addIfPresent("Forgiveness", entry.tension_forgiveness, "");
    addIfPresent("Drag", entry.drag_lb, " lb");
    addIfPresent("Bite speed", entry.bite_speed_mod, "x");
    addIfPresent("Adds line strength", entry.line_strength_bonus_lb, " lb");

    if (Array.isArray(entry.depth_reach) && entry.depth_reach.length > 0) {
        rows.push(makeStatRow("Reaches", entry.depth_reach.map(capitaliseFirstLetter).join(", ")));
    }
    if (Array.isArray(entry.depth_bonus) && entry.depth_bonus.length > 0) {
        rows.push(makeStatRow("Also reaches", entry.depth_bonus.map(capitaliseFirstLetter).join(", ")));
    }
    if (Array.isArray(entry.tags) && entry.tags.length > 0) {
        rows.push(makeStatRow("Tags", entry.tags.join(", ")));
    }

    if (entry.family_weight_mods) {
        for (const familyName of Object.keys(entry.family_weight_mods)) {
            rows.push(makeStatRow("Attracts " + familyName, entry.family_weight_mods[familyName] + "x"));
        }
    }
    if (entry.type_weight_mods) {
        for (const typeName of Object.keys(entry.type_weight_mods)) {
            rows.push(makeStatRow(capitaliseFirstLetter(typeName) + " chance",
                entry.type_weight_mods[typeName] + "x"));
        }
    }

    return rows;
}

function makeGearCard(app, entry, countOwned, extraLabel) {
    const card = makeElement("div", "gear-card");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", entry.name
        + (countOwned > 1 ? " x" + countOwned : "")));
    heading.appendChild(makeTag(capitaliseFirstLetter(entry.rarity), entry.rarity));
    card.appendChild(heading);

    if (extraLabel) {
        card.appendChild(makeElement("div", "gear-extra", extraLabel));
    }

    if (entry.description) {
        card.appendChild(makeElement("p", "gear-flavour", entry.description));
    }

    const statRows = describeGearStats(entry);
    if (statRows.length > 0) {
        card.appendChild(makeBox("div", "stat-list", statRows));
    }

    return card;
}

/**
 * Draws the whole Gear screen.
 */
export function renderGearScreen(app, container) {
    clearChildren(container);

    const store = app.store;
    const gameState = app.gameState;

    // --- The rod setup ----------------------------------------------------
    const slotFields = SETUP_SLOTS.map(slotDefinition => makeSlotDropdown(app, slotDefinition));

    container.appendChild(makePanel("On the rod", [
        makeBox("div", "field-grid", slotFields),
        makeElement("p", "hint",
            "A setup needs a rod, a reel, a line, and either a bait or a lure."
            + " Tackle is optional. Swapping costs nothing.")
    ]));

    // --- Gear inventory ---------------------------------------------------
    const gearUsed = getUsedSlots(gameState, "gear");
    const gearCap = getCapacity(store, gameState, "gear");

    // Group identical gear so owning three of the same line reads as one row.
    const countsByContentId = {};
    for (const instance of gameState.inventory.gear) {
        countsByContentId[instance.contentId] = (countsByContentId[instance.contentId] || 0) + 1;
    }

    const gearCards = [];
    for (const contentId of Object.keys(countsByContentId)) {
        const entry = store.byId[contentId];
        if (entry) {
            gearCards.push(makeGearCard(app, entry, countsByContentId[contentId], null));
        }
    }

    container.appendChild(makePanel(
        "Gear (" + gearUsed + " of " + gearCap + ")",
        gearCards.length > 0
            ? [makeBox("div", "gear-list", gearCards)]
            : [makeElement("p", "hint", "You own no gear.")]
    ));

    // --- Bait inventory ---------------------------------------------------
    const baitCards = [];
    for (const stack of gameState.inventory.bait) {
        const entry = store.byId[stack.contentId];
        if (!entry) {
            continue;
        }
        const remainingLabel = stack.usesRemaining === Infinity
            ? "Never runs out"
            : stack.usesRemaining + " casts left";
        baitCards.push(makeGearCard(app, entry, 1, remainingLabel));
    }

    const baitUsed = getUsedSlots(gameState, "bait");
    const baitCap = getCapacity(store, gameState, "bait");

    container.appendChild(makePanel(
        "Bait (" + baitUsed + " of " + baitCap + " stacks)",
        baitCards.length > 0
            ? [makeBox("div", "gear-list", baitCards)]
            : [makeElement("p", "hint", "You have no bait.")]
    ));

    container.appendChild(makePanel("Coming in Phase 4", [
        makeElement("p", "hint",
            "Tackle boxes, saved named setups and capacity upgrades all live on this screen"
            + " once the crate loop is built. You currently have "
            + formatMoney(gameState.money) + " and nothing to spend it on but bait.")
    ]));
}
