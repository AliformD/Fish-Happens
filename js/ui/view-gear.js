// ---------------------------------------------------------------------------
// view-gear.js
// The Gear screen: what you own, and what is currently on the rod.
//
// The setup is the heart of the game: a rod, a reel, a line, and either a bait
// or a lure, with an optional tackle slot. Swapping costs nothing, so this
// screen is meant to be fiddled with constantly.
//
// The condition preview under the slots is the important part. It shows what
// the current setup actually presents to the water - which tags, how strong
// and how visible the line is, how deep it reaches - because that is the whole
// mechanism by which gear decides what you can catch. (Design spec 9.2.)
// ---------------------------------------------------------------------------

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

function makeGearCard(app, entry, countOwned, extraLabel, sellableInstanceId) {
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

    // Gear is sellable, at a fraction of its value. (Design spec section 14,
    // question 1.) That is what keeps a full inventory from becoming a dead
    // end. Set shop.gear_sells_for_fraction to 0 in game_config to turn this
    // off entirely.
    if (sellableInstanceId && gearCanBeSold(app.store)) {
        const price = gearSellPrice(app.store, entry);

        card.appendChild(makeButton("Sell one for " + formatMoney(price),
            "secondary-button", function () {
                // Selling your only rod, reel or line is not like selling a
                // spare - it can leave you unable to fish at all. The Shop
                // has a free loaner for exactly that, but the warning belongs
                // here, before the sale, not after.
                //
                // Counted across every rod (or reel, or line) the player
                // owns, not just this card's stack - owning a Fiberglass
                // Starter Rod AND a Medium Spinning Rod is two rods, and
                // selling one of them is not the dead end this warns about.
                const essentialSingular = { rods: "rod", reels: "reel", lines: "line" };
                const storeName = entry._storeName;
                const totalOfThisKind = app.gameState.inventory.gear.filter(function (instance) {
                    const other = app.store.byId[instance.contentId];
                    return other && other._storeName === storeName;
                }).length;
                const isLastEssential = totalOfThisKind <= 1 && essentialSingular[storeName];

                const question = isLastEssential
                    ? "This is your only " + essentialSingular[entry._storeName] + ". Selling it means"
                        + " you can't fish until you get another one - there's a free loaner in the"
                        + " Shop if you need it. Sell anyway?"
                    : "Sell one " + entry.name + " for " + formatMoney(price) + "?";

                const confirmed = window.confirm(question);
                if (!confirmed) {
                    return;
                }
                const result = sellGear(app.store, app.gameState, sellableInstanceId);
                if (!result.ok) {
                    window.alert(result.message);
                }
                app.save();
                app.refresh();
            }));
    }

    return card;
}

/**
 * What this setup actually presents to the water.
 *
 * This is the live preview the spec asks for. Everything on it is a direct
 * input to the catch engine's filter, so a player who reads this can work out
 * why a fish is or is not biting.
 */
function makeConditionPreview(app) {
    const store = app.store;
    const gameState = app.gameState;

    const gear = resolveSetupGear(store, gameState.equippedSetup);
    const problems = findSetupProblems(gear);

    if (problems.length > 0) {
        const lines = problems.map(problem => makeElement("p", "warn-line", problem));
        lines.push(makeElement("p", "hint",
            "Fill those slots and this panel will show what the setup can reach."));
        return makePanel("What this setup presents", lines);
    }

    const location = findById(store, gameState.world.location);
    const reachableDepths = findReachableDepths(store, gear, location);
    const lineStrength = computeEffectiveLineStrength(gear);

    // Every tag the setup shows the water, from bait, lure and tackle together.
    const tags = [];
    for (const source of listModifierSources(gear)) {
        for (const tag of (source.tags || [])) {
            if (!tags.includes(tag)) {
                tags.push(tag);
            }
        }
    }

    const rows = [
        makeStatRow("Presents tags", tags.length > 0 ? tags.join(", ") : "nothing - fish need a reason to bite"),
        makeStatRow("Line strength", lineStrength + " lb"),
        makeStatRow("Line visibility", (gear.line ? gear.line.visibility : "?") + " of 5"),
        makeStatRow("Can reach", reachableDepths.length > 0
            ? reachableDepths.map(capitaliseFirstLetter).join(", ")
            : "nowhere at this location")
    ];

    // How many different things this setup can actually reach, per depth.
    const children = [makeBox("div", "stat-list", rows)];

    for (const depthName of reachableDepths) {
        const previewWorld = Object.assign({}, gameState.world, { depth: depthName });
        const pool = previewPool(store, gear, previewWorld, false);

        children.push(makeStatRow(
            "In " + depthName + " water",
            pool.weighted.length + (pool.weighted.length === 1 ? " thing bites" : " things bite")));
    }

    children.push(makeElement("p", "hint",
        "Counts are for right now, at " + (location ? location.name : "this spot")
        + ". Change the time, the sky or the season and they change with it."));

    return makePanel("What this setup presents", children);
}

/**
 * Saving and reloading named setups. (Design spec 9.2.)
 */
function makeSavedSetupsPanel(app) {
    const gameState = app.gameState;
    const children = [];

    const nameField = makeElement("input", "field-input");
    nameField.type = "text";
    nameField.placeholder = "Name this setup, e.g. Deep Night Rig";
    nameField.maxLength = 40;

    const nameWrapper = makeElement("label", "field");
    nameWrapper.appendChild(makeElement("span", "field-label", "Save the current setup"));
    nameWrapper.appendChild(nameField);
    children.push(nameWrapper);

    children.push(makeButton("Save", "secondary-button", function () {
        const result = saveCurrentSetup(gameState, nameField.value);
        if (!result.ok) {
            window.alert(result.message);
            return;
        }
        nameField.value = "";
        app.save();
        app.refresh();
    }));

    const saved = gameState.savedSetups || [];

    if (saved.length === 0) {
        children.push(makeElement("p", "hint",
            "Nothing saved yet. Once you have a rig that works for night fishing, save it"
            + " here and you can put it back on in one tap."));
        return makePanel("Saved setups", children);
    }

    for (const entry of saved) {
        const row = makeElement("div", "saved-setup");
        row.appendChild(makeElement("span", "saved-name", entry.name));

        const buttons = makeElement("div", "button-row");
        buttons.appendChild(makeButton("Load", "secondary-button", function () {
            const result = loadSavedSetup(app.store, gameState, entry.name);
            if (result.message.indexOf("no longer have") >= 0) {
                window.alert(result.message);
            }
            app.save();
            app.refresh();
        }));
        buttons.appendChild(makeButton("Delete", "secondary-button", function () {
            deleteSavedSetup(gameState, entry.name);
            app.save();
            app.refresh();
        }));

        row.appendChild(buttons);
        children.push(row);
    }

    return makePanel("Saved setups", children);
}

/**
 * Draws the whole Gear screen.
 */
function renderGearScreen(app, container) {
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

    container.appendChild(makeConditionPreview(app));
    container.appendChild(makeSavedSetupsPanel(app));

    // --- Gear inventory ---------------------------------------------------
    const gearUsed = getUsedSlots(gameState, "gear");
    const gearCap = getCapacity(store, gameState, "gear");

    // Group identical gear so owning three of the same line reads as one row,
    // remembering one instance id per group so a card knows which copy to sell.
    const countsByContentId = {};
    const oneInstancePerContentId = {};

    for (const instance of gameState.inventory.gear) {
        countsByContentId[instance.contentId] = (countsByContentId[instance.contentId] || 0) + 1;
        if (!oneInstancePerContentId[instance.contentId]) {
            oneInstancePerContentId[instance.contentId] = instance.instanceId;
        }
    }

    const gearCards = [];
    for (const contentId of Object.keys(countsByContentId)) {
        const entry = store.byId[contentId];
        if (entry) {
            gearCards.push(makeGearCard(app, entry, countsByContentId[contentId], null,
                oneInstancePerContentId[contentId]));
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

    container.appendChild(makePanel("Need more of it?", [
        makeElement("p", "hint",
            "Tackle boxes, bait and more storage are all on the Shop screen.")
    ]));
}
