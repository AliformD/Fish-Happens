// ---------------------------------------------------------------------------
// view-gear.js
// The Gear screen: what you own, and what is currently on the rod.
//
// The setup is the heart of the game: a rod, a reel, a line, and either a bait
// or a lure, with an optional rig slot. Swapping costs nothing, so this
// screen is meant to be fiddled with constantly.
//
// The condition preview under the slots is the important part. It shows what
// the current setup actually presents to the water - which tags, how strong
// and how visible the line is, how deep it reaches - because that is the whole
// mechanism by which gear decides what you can catch. (Design spec 9.2.)
//
// What you own is sorted into labelled compartments, one per gear type, with
// a chip row to jump straight to one. A backpack, not a pile: rods live with
// rods, and finding a particular line never means scrolling past every lure
// you have ever picked up. (Roadmap 2, Phase 19.)
// ---------------------------------------------------------------------------

// Which compartment of the backpack is showing. "all" stacks every one of
// them. Screen-local, like every other chip state in the game - it is a view
// preference, not progress, so it never goes in the save.
let gearSection = "all";

// How the cards inside each compartment are ordered: "default", "rarity" or
// "name" (js/ui/card-fold.js). Also screen-local, never saved.
let gearSort = "default";

/**
 * The one number that matters most about a piece of gear, short enough to sit
 * in a dropdown next to its name.
 *
 * This is what makes a dropdown a comparison rather than a list of names: the
 * whole reason to pick one rod over another is the number, so the number has
 * to be visible at the moment you choose. Fields are duck-typed in the same
 * order describeGearStats uses, so a gear type with none of them just gets no
 * suffix rather than a wrong one.
 */
function headlineStatFor(entry) {
    if (typeof entry.max_fish_lb === "number") {
        return typeof entry.min_fish_lb === "number"
            ? entry.min_fish_lb + "-" + entry.max_fish_lb + " lb"
            : "holds " + entry.max_fish_lb + " lb";
    }
    if (typeof entry.strength_lb === "number") {
        return entry.strength_lb + " lb, visibility " + entry.visibility;
    }
    if (typeof entry.drag_lb === "number") {
        return "drag " + entry.drag_lb + " lb";
    }
    if (Array.isArray(entry.tags) && entry.tags.length > 0) {
        return entry.tags.join(", ");
    }
    return null;
}

/**
 * Is this exact piece of gear the one currently on the rod?
 *
 * Read through SETUP_SLOTS rather than a hardcoded slot list, so a new gear
 * type added later needs no change here.
 */
function isEquippedGear(gameState, entry) {
    for (const slotDefinition of SETUP_SLOTS) {
        if (slotDefinition.storeName === entry._storeName
            && contentIdForEquippedSlot(gameState, slotDefinition.slotName) === entry.id) {
            return true;
        }
    }
    return false;
}

/**
 * Is this exact physical instance the one on the rod - not just "do I own an
 * equipped one of this kind", but this specific copy. Used when picking which
 * instance a "Sell one" button should target: selling should reach for a
 * spare first, never the one you are actually fishing with.
 */
function isEquippedInstance(gameState, instanceId) {
    for (const slotName of Object.keys(gameState.equippedSetup)) {
        if (gameState.equippedSetup[slotName] === instanceId) {
            return true;
        }
    }
    return false;
}

/**
 * Builds the dropdown for one setup slot.
 *
 * The options come from whatever the player owns of that gear type. There is
 * no hardcoded gear list anywhere - SETUP_SLOTS says which store feeds which
 * slot, and the store came from the JSON files.
 *
 * Rod, reel and line are keyed by INSTANCE rather than by kind - once two
 * identical copies can be at different condition, "a" medium spinning rod is
 * not a real choice any more, and the player has to be able to pick the
 * fresh one over the nearly-broken one.
 */
function makeSlotDropdown(app, slotDefinition) {
    if (WEARABLE_STORES.includes(slotDefinition.storeName)) {
        return makeWearableSlotDropdown(app, slotDefinition);
    }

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
        // Everything else shows the number you would actually compare two of
        // them on, so choosing between two rods does not mean closing this
        // dropdown and going to read their cards.
        if (slotDefinition.slotName === "bait") {
            for (const stack of gameState.inventory.bait) {
                if (stack.contentId === contentId) {
                    label += stack.usesRemaining === Infinity
                        ? " (\u221E)"
                        : " (" + stack.usesRemaining + " left)";
                }
            }
        } else {
            const matchingInstance = gameState.inventory.gear.find(item => item.contentId === contentId);
            const rarity = effectiveGearRarity(entry, matchingInstance);
            if (rarity) {
                label += " - " + capitaliseFirstLetter(rarity);
            }
            const headline = headlineStatFor(entry);
            if (headline) {
                label += " (" + headline + ")";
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

    return colourDropdownByRarity(makeDropdown(
        slotDefinition.label,
        options,
        contentIdForEquippedSlot(gameState, slotDefinition.slotName),
        function (newContentId) {
            // The dropdown deals in content ids (there is only ever one
            // option per kind of gear owned), but bait aside, equippedSetup
            // stores an instance id. Pick any owned instance of the chosen
            // content id - which physical copy does not matter here, only
            // which one is currently equipped does (see isEquippedInstance).
            if (slotDefinition.slotName === "bait" || newContentId === null) {
                gameState.equippedSetup[slotDefinition.slotName] = newContentId;
            } else {
                const matchingInstance = gameState.inventory.gear.find(
                    item => item.contentId === newContentId);
                gameState.equippedSetup[slotDefinition.slotName] =
                    matchingInstance ? matchingInstance.instanceId : null;
            }
            app.save();
            app.refresh();
        }
    ), equippedGearRarity(store, gameState, slotDefinition.slotName));
}

/**
 * The rod/reel/line version of makeSlotDropdown - see its comment for why
 * this one is instance-keyed instead of content-id-keyed.
 */
function makeWearableSlotDropdown(app, slotDefinition) {
    const store = app.store;
    const gameState = app.gameState;

    const owned = gameState.inventory.gear.filter(function (instance) {
        const entry = store.byId[instance.contentId];
        return entry && entry._storeName === slotDefinition.storeName;
    });

    const options = [];
    if (!slotDefinition.required) {
        options.push({ value: null, label: "- none -" });
    }

    for (const instance of owned) {
        const entry = store.byId[instance.contentId];
        const conditionPercent = Math.round(describeConditionFraction(store, instance, entry).fraction * 100);
        const rarity = effectiveGearRarity(entry, instance);
        options.push({
            value: instance.instanceId,
            label: entry.name + (rarity ? " - " + capitaliseFirstLetter(rarity) : "")
                + " (" + conditionPercent + "% condition)"
        });
    }

    if (options.length === 0 || (options.length === 1 && options[0].value === null)) {
        const emptyRow = makeElement("div", "field");
        emptyRow.appendChild(makeElement("span", "field-label", slotDefinition.label));
        emptyRow.appendChild(makeElement("span", "field-empty", "You do not own one yet."));
        return emptyRow;
    }

    return colourDropdownByRarity(makeDropdown(
        slotDefinition.label,
        options,
        gameState.equippedSetup[slotDefinition.slotName],
        function (newInstanceId) {
            gameState.equippedSetup[slotDefinition.slotName] = newInstanceId;
            app.save();
            app.refresh();
        }
    ), equippedGearRarity(store, gameState, slotDefinition.slotName));
}

/**
 * Tints the chosen item's name in a slot dropdown with its rarity colour, the
 * same colours the rarity tags use. The open list stays plain - browsers
 * mostly ignore colours inside it - which is why each option also spells its
 * rarity out in words.
 */
function colourDropdownByRarity(dropdownField, rarity) {
    const select = dropdownField.querySelector("select");
    if (select && rarity) {
        select.classList.add("rarity-text-" + rarity);
    }
    return dropdownField;
}

/**
 * The plain-words explanation that pops up when the player hovers (or taps)
 * a stat's name on a gear card. Keyed by the label the card shows. Each one
 * says what the stat does in the game, not just what the word means.
 */
const GEAR_STAT_TIPS = {
    "Power": "How heavy a fish this rod can land. More power lifts bigger fish,"
        + " but a very strong rod can't feel small fish nibbling, so they never bite.",
    "Action": "Where the rod bends, which is how well you feel a bite. A fast action"
        + " gives you more time to set the hook when the bar comes up. A slow action"
        + " gives you less time.",
    "Length": "How far your cast goes. A long rod pushes every cast further out, so"
        + " even an OK cast can reach deeper water. A short rod makes casts fall short.",
    "Type": "Which kind of reel this rod is built for. A matching reel (a spinning reel"
        + " on a spinning rod) works at full strength. A reel that doesn't match still"
        + " works, but it reels in slower and holds less drag in a fight.",
    "Family": "What kind of reel this is. It decides how fast it reels in, how much"
        + " drag it holds, and which rods it fits best.",
    "Material": "What the line is made of. It decides how easy the line is for fish"
        + " to see, how much it stretches in a fight, and how far it casts.",
    "Holds up to": "The heaviest fish this rod can land. A fish heavier than this can"
        + " break the rod and get away.",
    "Needs at least": "The smallest fish this rod can feel. Anything lighter just"
        + " picks at the bait without you noticing, so it never bites.",
    "Strength": "How many pounds of pull the line takes before it snaps. With a light"
        + " drag and a careful fight you can land a fish up to about twice this.",
    "Visibility": "How easy the line is for fish to see, from 1 (almost invisible)"
        + " to 5 (easy to spot). Shy fish swim off from a line they can see, and some"
        + " fish only bite on line this low or lower.",
    "Forgiveness": "How much the line stretches in a fight. Above 1 is forgiving, so"
        + " small mistakes don't snap it. Below 1 is stiff and punishes mistakes.",
    "Retrieve speed": "How fast the reel brings line in. Higher is faster, so a tired"
        + " fish gets landed sooner.",
    "Drag": "How hard the reel can hold back a pulling fish before it lets line out."
        + " More drag tires a fish faster, as long as the line can take it.",
    "Bite speed": "How much sooner fish come to the bait. Below 1x means you wait"
        + " less for a bite.",
    "Adds line strength": "Extra pounds this rig adds to your line's strength, so it"
        + " can hold bigger fish.",
    "Reaches": "Which water depths this rod can cast to at all.",
    "Boat rod": "This rod only reaches deep water. On the big lakes and the ocean the deep"
        + " water is far out, so you'll need a boat to fish with it there.",
    "Tags": "What the fish see on your hook. Each fish only bites on certain tags,"
        + " like worm or minnow. A rig's tags also say how it's fished (bottom, float,"
        + " drift, finesse or weedless), and some fish only bite on the right kind of rig."
};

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
        rows.push(makeStatRowWithTip(labelText, String(value) + (suffix || ""), GEAR_STAT_TIPS[labelText]));
    }

    function addWord(labelText, word) {
        rows.push(makeStatRowWithTip(labelText, capitaliseFirstLetter(readableId(word)),
            GEAR_STAT_TIPS[labelText]));
    }

    // The category words themselves (roadmap 3, phases 35-37) - the numbers
    // above already say what a "medium_heavy" or "fast" MEANS, but the word
    // is what lets the player recognise it again on the next rod they pull,
    // and type has no number at all to stand in for it yet.
    // Which tier's water it was built for. At lakes and oceans, a rod, reel
    // or line from a lower tier loses fish (outclassed_gear in game_config).
    if (typeof entry.tier === "string") {
        rows.push(makeStatRow("Built for", capitaliseFirstLetter(entry.tier) + " fishing"));
    }
    if (typeof entry.power === "string") {
        addWord("Power", entry.power);
    }
    if (typeof entry.action === "string") {
        addWord("Action", entry.action);
    }
    if (typeof entry.length === "string") {
        addWord("Length", entry.length);
    }
    if (typeof entry.type === "string") {
        addWord("Type", entry.type);
    }
    if (typeof entry.family === "string") {
        addWord("Family", entry.family);
    }
    if (typeof entry.material === "string") {
        addWord("Material", entry.material);
    }

    addIfPresent("Holds up to", entry.max_fish_lb, " lb");
    addIfPresent("Needs at least", entry.min_fish_lb, " lb");
    addIfPresent("Strength", entry.strength_lb, " lb");
    addIfPresent("Visibility", entry.visibility, " of 5");
    addIfPresent("Forgiveness", entry.tension_forgiveness, "");
    addIfPresent("Retrieve speed", entry.retrieve_speed, "x");
    addIfPresent("Drag", entry.drag_lb, " lb");
    addIfPresent("Bite speed", entry.bite_speed_mod, "x");
    addIfPresent("Adds line strength", entry.line_strength_bonus_lb, " lb");

    if (Array.isArray(entry.depth_reach) && entry.depth_reach.length > 0) {
        rows.push(makeStatRowWithTip("Reaches", entry.depth_reach.map(capitaliseFirstLetter).join(", "),
            GEAR_STAT_TIPS["Reaches"]));
        // A rod that only reaches deep water is a boat rod: on big lakes and
        // the ocean the deep water is far out, where only a boat gets you.
        if (entry.depth_reach.every(depth => depth === "deep")) {
            rows.push(makeStatRowWithTip("Boat rod", "Yes", GEAR_STAT_TIPS["Boat rod"]));
        }
    }
    if (Array.isArray(entry.depth_bonus) && entry.depth_bonus.length > 0) {
        rows.push(makeStatRow("Also reaches", entry.depth_bonus.map(capitaliseFirstLetter).join(", ")));
    }
    if (Array.isArray(entry.depth_lock) && entry.depth_lock.length > 0) {
        rows.push(makeStatRow("Depth lock", entry.depth_lock.map(capitaliseFirstLetter).join(", ")));
    }
    if (Array.isArray(entry.tags) && entry.tags.length > 0) {
        rows.push(makeStatRowWithTip("Tags", entry.tags.join(", "), GEAR_STAT_TIPS["Tags"]));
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

/**
 * A rod/reel/line's remaining condition, reusing the pool panel's bar - one
 * fraction, one track, one fill, a warning colour once it is running low.
 */
function makeConditionBar(store, instance, contentEntry) {
    const condition = describeConditionFraction(store, instance, contentEntry);

    const track = makeElement("div", "pool-bar-track condition-bar-track");
    const fill = makeElement("div", "pool-bar-fill condition-bar-fill"
        + (condition.isLow ? " condition-bar-low" : ""));
    fill.style.width = Math.max(1, condition.fraction * 100) + "%";
    track.appendChild(fill);

    const wrapper = makeElement("div", "condition-bar");
    wrapper.appendChild(makeElement("div", "condition-bar-label",
        "Condition - " + Math.round(condition.fraction * 100) + "%"));
    wrapper.appendChild(track);
    return wrapper;
}

function makeGearCard(app, entry, countOwned, extraLabel, sellableInstanceId, sellChoices) {
    // For a rod, reel or line, sellableInstanceId names the exact physical
    // copy this card is for (one card per instance - see makeWearableCompartment),
    // so equip state has to be checked instance-precise rather than "do I own
    // an equipped one of this kind" - two identical rods can now disagree.
    const isWearable = WEARABLE_STORES.includes(entry._storeName);
    const isOnTheRod = isWearable && sellableInstanceId
        ? isEquippedInstance(app.gameState, sellableInstanceId)
        : isEquippedGear(app.gameState, entry);

    // The exact physical copy, when this card is precise to one - a rod
    // whose content entry carries no rarity of its own gets one rolled onto
    // each instance separately (roadmap 3), so the card has to show what
    // THIS copy actually is, not just what the content says. Rolled rarity
    // is not limited to the three durability-tracked stores - lures and
    // rigs roll one too (phases 40-41) - so this is resolved off
    // sellableInstanceId alone. wearableInstance stays gated on isWearable
    // below, since only rods/reels/lines get a condition bar.
    const instanceForThisCard = sellableInstanceId
        ? app.gameState.inventory.gear.find(item => item.instanceId === sellableInstanceId)
        : null;
    const wearableInstance = isWearable ? instanceForThisCard : null;
    const displayRarity = effectiveGearRarity(entry, instanceForThisCard);

    const card = makeElement("div", "gear-card" + (isOnTheRod ? " gear-card-equipped" : "")
        + (displayRarity ? " rarity-edge-" + displayRarity : "")
        + (isGearHelperPick(entry, sellableInstanceId, app.gameState) ? " gear-helper-pick" : ""));

    const heading = makeElement("div", "gear-heading");

    // A small drawn tile for what kind of gear this is, tinted by rarity.
    const kindTile = makeGearKindTile(entry._storeName, displayRarity);
    if (kindTile) {
        heading.appendChild(kindTile);
    }

    heading.appendChild(makeElement("span",
        displayRarity ? "gear-name rarity-text-" + displayRarity : "gear-name",
        entry.name + (countOwned > 1 ? " x" + countOwned : "")));
    heading.appendChild(makeTag(capitaliseFirstLetter(displayRarity), displayRarity));

    // Which of these is actually on the rod was only visible in the dropdowns
    // at the top of the screen before. Marking the card means you can scroll
    // the compartment and see it without scrolling back up.
    if (isOnTheRod) {
        heading.appendChild(makeTag("Equipped", "here"));
    }
    card.appendChild(heading);

    if (extraLabel) {
        card.appendChild(makeElement("div", "gear-extra", extraLabel));
    }

    if (entry.description) {
        card.appendChild(makeElement("p", "gear-flavour", entry.description));
    }

    const statRows = describeGearStats(entry);

    // Lures and rigs do not wear down - instead a failed cast risks losing
    // them outright. Naming the real configured number here means the risk
    // the player sees is the risk actually being used - read off displayRarity
    // (the resolved, possibly-rolled rarity), not entry.rarity, since most
    // lures and every rig carry no rarity of their own at all (roadmap 3,
    // phases 40-41) and rollLureRigLossOnFailure itself always rolls or
    // resolves one the same way (js/game/durability.js).
    if (entry._storeName === "lures" || entry._storeName === "rigs") {
        const lossTable = (app.store.gameConfig.durability || {}).lure_rig_loss_chance_by_rarity || {};
        const chance = lossTable[displayRarity];
        if (typeof chance === "number") {
            statRows.push(makeStatRow("Loss risk", Math.round(chance * 100) + "% if you fail to land the catch"));
        }
    }

    if (statRows.length > 0) {
        card.appendChild(makeBox("div", "stat-list", statRows));
    }

    if (wearableInstance) {
        card.appendChild(makeConditionBar(app.store, wearableInstance, entry));
        const repairRow = makeRepairRow(app, entry, wearableInstance, displayRarity);
        if (repairRow) {
            card.appendChild(repairRow);
        }
    }

    // Gear is sellable, at a fraction of its value. (Design spec section 14,
    // question 1.) That is what keeps a full inventory from becoming a dead
    // end. Set shop.gear_sells_for_fraction to 0 in game_config to turn this
    // off entirely.
    // A stack holding more than one rarity (lures and rigs roll one per copy)
    // lets the player pick which copy goes instead of the game choosing.
    if (sellChoices && sellChoices.length > 1 && gearCanBeSold(app.store)) {
        card.appendChild(makeRaritySellPicker(app, entry, sellChoices));
    } else if (sellableInstanceId && gearCanBeSold(app.store)) {
        const price = gearSellPrice(app.store, entry, displayRarity);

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
 * Repair for one worn rod, reel or line (Angel, 2026-10-14): trade in spare
 * copies of the exact same piece, at the same rarity or lower, to bring it
 * back to full. A button when the spares are there; a short hint when it is
 * worn and you own at least one spare or it is running low; nothing at all
 * on gear in full condition, so cards stay tidy.
 */
function makeRepairRow(app, entry, instance, rarity) {
    const repair = describeRepair(app.store, app.gameState, instance.instanceId);
    if (repair.reason === "off" || repair.reason === "full" || repair.reason === "not_wearable") {
        return null;
    }

    if (repair.canRepair) {
        return makeButton("Repair with " + repair.needed + " spares", "primary-button repair-button", function () {
            const spares = listRepairSpares(app.store, app.gameState, instance.instanceId).slice(0, repair.needed);
            const spareWords = spares.map(spare => capitaliseFirstLetter(effectiveGearRarity(entry, spare) || "")).join(" and ");
            const confirmed = window.confirm("Trade in " + repair.needed + " spare " + entry.name
                + " (" + spareWords + ") to repair this one to full condition? The spares are used up.");
            if (!confirmed) {
                return;
            }
            const result = repairGear(app.store, app.gameState, instance.instanceId);
            if (!result.ok) {
                window.alert(result.message);
            } else {
                playSound(app, "ui_confirm");
            }
            app.save();
            app.refresh();
        });
    }

    const isLow = describeConditionFraction(app.store, instance, entry).isLow;
    if (repair.sparesOwned === 0 && !isLow) {
        return null;
    }
    return makeElement("p", "hint repair-hint",
        "Repair needs " + repair.needed + " spare " + entry.name + " at "
        + (rarity ? capitaliseFirstLetter(rarity) : "this rarity") + " or lower. You have "
        + repair.sparesOwned + ".");
}

/**
 * The Sell button for a stack that holds more than one rarity. Tapping it
 * opens one row per rarity - how many you have and what one sells for - and
 * tapping a row sells one copy of that rarity. sellChoices comes from
 * gearSellChoicesByRarity (js/game/shop.js).
 */
function makeRaritySellPicker(app, entry, sellChoices) {
    const wrapper = makeElement("div", "rarity-sell");
    const choiceList = makeElement("div", "rarity-sell-list");
    choiceList.hidden = true;

    const toggle = makeButton("Sell one\u2026", "secondary-button", function () {
        choiceList.hidden = !choiceList.hidden;
        toggle.textContent = choiceList.hidden ? "Sell one\u2026" : "Cancel";
    });

    choiceList.appendChild(makeElement("p", "hint", "Which one do you want to sell?"));

    for (const choice of sellChoices) {
        const rarityLabel = choice.rarity ? capitaliseFirstLetter(choice.rarity) : "Plain";
        const row = makeButton("", "secondary-button rarity-sell-choice"
            + (choice.rarity ? " rarity-edge-" + choice.rarity : ""), function () {
                const question = "Sell one " + rarityLabel + " " + entry.name + " for "
                    + formatMoney(choice.price) + "?"
                    + (choice.isEquipped ? " It's the one on your rod, so it comes off." : "");
                if (!window.confirm(question)) {
                    return;
                }
                const result = sellGear(app.store, app.gameState, choice.instanceId);
                if (!result.ok) {
                    window.alert(result.message);
                }
                app.save();
                app.refresh();
            });
        row.appendChild(makeElement("span",
            choice.rarity ? "rarity-sell-name rarity-text-" + choice.rarity : "rarity-sell-name",
            rarityLabel + " x" + choice.count));
        row.appendChild(makeElement("span", "rarity-sell-price", formatMoney(choice.price)));
        choiceList.appendChild(row);
    }

    wrapper.appendChild(toggle);
    wrapper.appendChild(choiceList);
    return wrapper;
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

    const gear = resolveSetupGear(store, gameState);
    const problems = findSetupProblems(gear);

    if (problems.length > 0) {
        const lines = problems.map(problem => makeElement("p", "warn-line", problem));
        lines.push(makeElement("p", "hint",
            "Fill those slots and this panel will show what the setup can reach."));
        return makePanel("What this setup presents", lines);
    }

    const location = findById(store, gameState.world.location);
    const fishableDepths = listFishableDepths(gameState.world, location);
    const reachableDepths = findReachableDepths(store, gear, fishableDepths, listBoatDepths(gameState.world, location));
    const lineStrength = computeEffectiveLineStrength(gear);
    const fitness = computeSetupFitness(store, gear);

    // Every tag the setup shows the water, from bait, lure and rig together.
    const tags = [];
    for (const source of listModifierSources(gear)) {
        for (const tag of (source.tags || [])) {
            if (!tags.includes(tag)) {
                tags.push(tag);
            }
        }
    }

    // Bait, lure and rig all go on the hook together - naming each one makes
    // it plain that equipping a lure did not take the bait off, or the other
    // way round.
    const onTheHook = listModifierSources(gear).map(source => source.name);

    const rows = [
        makeStatRow("On the hook", onTheHook.join(" + ")),
        makeStatRow("Rod holds", describeRodWeightRange(gear.rod)),
        makeStatRow("Presents tags", tags.length > 0 ? tags.join(", ") : "nothing - fish need a reason to bite"),
        makeStatRow("Line strength", lineStrength + " lb"),
        makeStatRowWithTip("Line visibility", (gear.line ? gear.line.visibility : "?") + " of 5",
            GEAR_STAT_TIPS["Visibility"]),
        makeStatRow("Can reach", reachableDepths.length > 0
            ? reachableDepths.map(capitaliseFirstLetter).join(", ")
            : "nowhere at this location")
    ];

    // Only worth a row once there is an actual pair to judge - a rod or reel
    // with no type/family at all has nothing to compare. (Roadmap 3, phase 42.)
    if (fitness.rodType !== null && fitness.reelFamily !== null) {
        rows.push(makeStatRow("Reel fit", fitness.fits
            ? "Matched"
            : "Mismatched (" + capitaliseFirstLetter(readableId(fitness.reelFamily)) + " reel on a "
                + capitaliseFirstLetter(readableId(fitness.rodType)) + " rod)"));
    }

    // How many different things this setup can actually reach, per depth.
    const children = [makeBox("div", "stat-list", rows)];

    if (fitness.rodType !== null && fitness.reelFamily !== null && !fitness.fits) {
        children.push(makeElement("p", "hint",
            "This reel is working less efficiently on this rod - retrieve speed and drag both run at "
            + Math.round(store.gameConfig.fight.mismatched_reel_penalty * 100) + "% in a fight."));
    }

    // Moved here from the Fish tab with the rest of the setup details.
    const outclassedWarning = describeOutclassedGear(store, gear, gameState.world.location);
    if (outclassedWarning !== null) {
        children.push(makeElement("p", "warn-line", outclassedWarning));
    }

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
/**
 * A small still picture of your rod, reel and line as they look on the
 * water (js/ui/rod-art.js), so a new rod shows the moment you equip it.
 * Drawn once, after it is on the page and has a size - never every frame.
 */
function makeGearPreview(app) {
    const canvas = makeElement("canvas", "gear-preview");
    canvas.setAttribute("role", "img");
    const look = buildGearLook(app.store, app.gameState);
    canvas.setAttribute("aria-label", look.rod.name
        ? "Your " + look.rod.name + (look.reel.name ? " with the " + look.reel.name : "")
        : "No rod on");
    window.requestAnimationFrame(function () {
        if (canvas.isConnected) {
            paintGearPreview(canvas, look);
        }
    });
    return canvas;
}

function renderGearScreen(app, container) {
    clearChildren(container);

    const store = app.store;
    const gameState = app.gameState;

    // --- The rod setup ----------------------------------------------------
    const slotFields = SETUP_SLOTS.map(slotDefinition => makeSlotDropdown(app, slotDefinition));

    // The drag slider is on the Fish tab too, so it can be changed between
    // casts; here it comes with the full explanation.
    const setupGear = resolveSetupGear(store, gameState);
    container.appendChild(makePanel("On the rod", [
        makeGearPreview(app),
        makeBox("div", "field-grid", slotFields),
        makeElement("p", "hint",
            "A setup needs a rod, a reel, a line, and either a bait or a lure."
            + " A rig is optional. Swapping costs nothing."),
        findSetupProblems(setupGear).length === 0 ? makeDragControl(app, setupGear, false) : null
    ]));

    container.appendChild(makeGearHelperPanel(app));
    container.appendChild(makeConditionPreview(app));
    container.appendChild(makeSavedSetupsPanel(app));

    // --- The backpack -----------------------------------------------------
    const gearUsed = getUsedSlots(gameState, "gear", store);
    const gearCap = getCapacity(store, gameState, "gear");
    const baitUsed = getUsedSlots(gameState, "bait", store);
    const baitCap = getCapacity(store, gameState, "bait");

    container.appendChild(makePanel("Backpack", [
        makeBox("div", "stat-list", [
            makeStatRow("Gear space", gearUsed + " of " + gearCap),
            makeStatRow("Bait and lures", baitUsed + " of " + baitCap)
        ]),
        makeElement("p", "hint",
            "Rods, reels, lines and rigs share the gear space. Bait and lures"
            + " share the bait space: each bait is one slot, and all your copies"
            + " of the same lure share one slot."),
        // An older save can hold more lures than the bait space has room for
        // now that they count there. Nothing is taken away; it only stops new
        // kinds coming in until there is room.
        baitUsed > baitCap
            ? makeElement("p", "warn-line",
                "Your bait space is over by " + (baitUsed - baitCap) + ". You keep everything,"
                + " but new bait or a new kind of lure won't fit until you sell or use some up.")
            : null
    ]));

    // Bait sits alongside the gear compartments here even though it is a
    // different inventory store underneath, because to the player it is just
    // another thing in the bag.
    // Plurals rather than describeStoreName's singular, because these label a
    // shelf rather than one item. "Bait" has no plural worth printing, so it
    // stays as it is.
    const compartmentLabels = {
        rods: "Rods", reels: "Reels", lines: "Lines",
        baits: "Bait", lures: "Lures", rigs: "Rigs"
    };

    const compartments = SETUP_SLOTS.map(function (slotDefinition) {
        return {
            name: slotDefinition.storeName,
            label: compartmentLabels[slotDefinition.storeName]
                || describeStoreName(slotDefinition.storeName)
        };
    });

    container.appendChild(makeChipRow(
        [{ name: "all", label: "All" }].concat(compartments),
        gearSection,
        function (chosenName) {
            gearSection = chosenName;
            app.refresh();
        }
    ));

    // Each compartment is built first, so the toolbar above them knows every
    // card it can minimize.
    const shownCompartments = [];
    for (const compartment of compartments) {
        if (gearSection !== "all" && gearSection !== compartment.name) {
            continue;
        }
        const contents = makeCompartment(app, compartment.name);
        shownCompartments.push({ compartment: compartment, contents: contents, keys: listFoldKeys(contents) });
    }

    const everyFoldKey = [].concat(...shownCompartments.map(shown => shown.keys));
    container.appendChild(makeBox("div", "venue-toolbar", [
        makeSortPicker(gearSort, function (chosen) {
            gearSort = chosen;
            app.refresh();
        }),
        makeFoldAllButton(everyFoldKey, { fold: "Minimize all cards", unfold: "Expand all cards" })
    ]));

    for (const shown of shownCompartments) {
        const header = makeSectionHeader(shown.compartment.label,
            String(countInCompartment(app, shown.compartment.name)));
        // Minimize or expand just this compartment's cards.
        if (shown.keys.length > 0) {
            header.insertBefore(makeFoldAllButton(shown.keys), header.querySelector(".section-header-count"));
        }
        container.appendChild(header);
        container.appendChild(shown.contents);
    }

    container.appendChild(makePanel("Need more of it?", [
        makeElement("p", "hint",
            "Tackle boxes, bait and more storage are all on the Shop screen.")
    ]));

    // Tap any panel to fold it down to its title, like the gear cards
    // below (js/ui/card-fold.js).
    makePanelsFoldable(container, "gear-panel:");
}

/**
 * The fold key of every foldable card inside one built compartment.
 */
function listFoldKeys(element) {
    return Array.from(element.querySelectorAll("[data-fold-key]"))
        .map(card => card.getAttribute("data-fold-key"));
}

/**
 * Re-orders a compartment's cards for the "rarity" or "name" sort; leaves
 * them alone for "default". items is a list of { name, rarity, ... }.
 */
function sortForGear(app, items) {
    if (gearSort === "default") {
        return items;
    }
    const rarityLadder = app.store.vocabulary.rarities || [];
    return items.slice().sort((first, second) => compareForSort(gearSort, rarityLadder, first, second));
}

/**
 * Makes a finished gear card foldable (js/ui/card-fold.js).
 */
function foldableGearCard(card, key) {
    return makeFoldableCard(card, key, card.querySelector(".gear-heading"));
}

/**
 * How many things are in one compartment. Counts every copy, so owning three
 * of the same line reads as three - the header is answering "how much of this
 * am I carrying", not "how many different kinds".
 */
function countInCompartment(app, storeName) {
    if (storeName === "baits") {
        return app.gameState.inventory.bait.length;
    }

    return app.gameState.inventory.gear.filter(function (instance) {
        const entry = app.store.byId[instance.contentId];
        return entry && entry._storeName === storeName;
    }).length;
}

/**
 * One compartment of the backpack: every card of a single gear type.
 *
 * Identical gear is grouped so owning three of the same line reads as one row,
 * remembering one instance id per group so a card knows which copy to sell.
 * Within a compartment the order is deliberate rather than whatever order
 * things happened to be picked up in: what is on the rod first, then the best
 * of what is spare, then alphabetically.
 *
 * Rods, reels and lines are the exception - see makeWearableCompartment.
 */
function makeCompartment(app, storeName) {
    const store = app.store;
    const gameState = app.gameState;

    if (storeName === "baits") {
        const baitStacks = sortForGear(app, gameState.inventory.bait
            .filter(stack => store.byId[stack.contentId])
            .map(function (stack) {
                const entry = store.byId[stack.contentId];
                return { name: entry.name, rarity: entry.rarity, stack: stack };
            }));

        const baitCards = baitStacks.map(function (item) {
            const stack = item.stack;
            const entry = store.byId[stack.contentId];
            const card = makeGearCard(app, entry, 1, stack.usesRemaining === Infinity
                ? "\u221E Never runs out"
                : stack.usesRemaining + " casts left");

            // Bait from a tackle box you have no use for can be sold, so it
            // is never stuck in the bait box. Worms (the free bait) never
            // sell - baitCanBeSold says no to them.
            if (baitCanBeSold(store, stack)) {
                const price = baitSellPrice(store, entry, stack);
                card.appendChild(makeButton("Sell all " + stack.usesRemaining + " for " + formatMoney(price),
                    "secondary-button", function () {
                        const confirmed = window.confirm("Sell your " + entry.name + " ("
                            + stack.usesRemaining + " casts left) for " + formatMoney(price) + "?");
                        if (!confirmed) {
                            return;
                        }
                        const result = sellBaitStack(store, gameState, stack.contentId);
                        if (!result.ok) {
                            window.alert(result.message);
                        }
                        app.save();
                        app.refresh();
                    }));
            }
            return foldableGearCard(card, "bait:" + stack.contentId);
        });

        return baitCards.length > 0
            ? makeBox("div", "gear-list", baitCards)
            : makeElement("p", "display-empty", "No bait in here.");
    }

    if (WEARABLE_STORES.includes(storeName)) {
        return makeWearableCompartment(app, storeName);
    }

    const countsByContentId = {};
    const oneInstancePerContentId = {};

    // Which instance a "Sell one" card targets when several identical copies
    // are owned: prefer a spare over the one actually on the rod, so selling
    // a duplicate never yanks equipped gear out from under the player. Falls
    // back to the equipped copy only when it is the sole one owned.
    for (const instance of gameState.inventory.gear) {
        const entry = store.byId[instance.contentId];
        if (!entry || entry._storeName !== storeName) {
            continue;
        }
        countsByContentId[instance.contentId] = (countsByContentId[instance.contentId] || 0) + 1;

        const chosenSoFar = oneInstancePerContentId[instance.contentId];
        if (!chosenSoFar) {
            oneInstancePerContentId[instance.contentId] = instance.instanceId;
        } else if (isEquippedInstance(gameState, chosenSoFar) && !isEquippedInstance(gameState, instance.instanceId)) {
            oneInstancePerContentId[instance.contentId] = instance.instanceId;
        }
    }

    const rarityLadder = store.vocabulary.rarities || [];

    const sortedIds = Object.keys(countsByContentId).sort(function (leftId, rightId) {
        const left = store.byId[leftId];
        const right = store.byId[rightId];

        const leftEquipped = isEquippedGear(gameState, left) ? 0 : 1;
        const rightEquipped = isEquippedGear(gameState, right) ? 0 : 1;
        if (leftEquipped !== rightEquipped) {
            return leftEquipped - rightEquipped;
        }

        const rarityGap = rarityLadder.indexOf(right.rarity) - rarityLadder.indexOf(left.rarity);
        if (rarityGap !== 0) {
            return rarityGap;
        }

        return left.name.localeCompare(right.name);
    });

    const sortedItems = sortForGear(app, sortedIds.map(function (contentId) {
        const entry = store.byId[contentId];
        const instance = gameState.inventory.gear.find(item => item.instanceId === oneInstancePerContentId[contentId]);
        return { name: entry.name, rarity: effectiveGearRarity(entry, instance), contentId: contentId };
    }));

    const cards = sortedItems.map(function (item) {
        // When copies of this gear rolled different rarities, say how many of
        // each, and let the Sell button ask which one goes.
        const sellChoices = gearSellChoicesByRarity(store, gameState, item.contentId);
        const mixLabel = sellChoices.length > 1
            ? sellChoices.map(choice => choice.count + " "
                + (choice.rarity ? capitaliseFirstLetter(choice.rarity) : "Plain")).join(", ")
            : null;
        const card = makeGearCard(app, store.byId[item.contentId], countsByContentId[item.contentId], mixLabel,
            oneInstancePerContentId[item.contentId], sellChoices);
        return foldableGearCard(card, "gear:" + storeName + ":" + item.contentId);
    });

    return cards.length > 0
        ? makeBox("div", "gear-list", cards)
        : makeElement("p", "display-empty", "Nothing in here yet.");
}

/**
 * The rod/reel/line compartment: one card per physical instance rather than
 * grouped by kind. Once two identical copies can be worn to a different
 * condition, "x3" stops being enough information - the player has to be able
 * to tell a fresh one from a nearly-broken one apart, and pick between them.
 *
 * Order: equipped first, then rarity, then worst condition first within the
 * same kind (so what needs attention surfaces), then name.
 */
function makeWearableCompartment(app, storeName) {
    const store = app.store;
    const gameState = app.gameState;

    const instances = gameState.inventory.gear.filter(function (instance) {
        const entry = store.byId[instance.contentId];
        return entry && entry._storeName === storeName;
    });

    const rarityLadder = store.vocabulary.rarities || [];

    instances.sort(function (left, right) {
        const leftEquipped = isEquippedInstance(gameState, left.instanceId) ? 0 : 1;
        const rightEquipped = isEquippedInstance(gameState, right.instanceId) ? 0 : 1;
        if (leftEquipped !== rightEquipped) {
            return leftEquipped - rightEquipped;
        }

        const leftEntry = store.byId[left.contentId];
        const rightEntry = store.byId[right.contentId];

        // Per instance, not per content entry - two copies of the same
        // rarity-less rod can have rolled two different rarities.
        const leftRarity = effectiveGearRarity(leftEntry, left);
        const rightRarity = effectiveGearRarity(rightEntry, right);
        const rarityGap = rarityLadder.indexOf(rightRarity) - rarityLadder.indexOf(leftRarity);
        if (rarityGap !== 0) {
            return rarityGap;
        }

        const leftFraction = describeConditionFraction(store, left, leftEntry).fraction;
        const rightFraction = describeConditionFraction(store, right, rightEntry).fraction;
        if (leftFraction !== rightFraction) {
            return leftFraction - rightFraction;
        }

        return leftEntry.name.localeCompare(rightEntry.name);
    });

    const sortedItems = sortForGear(app, instances.map(function (instance) {
        const entry = store.byId[instance.contentId];
        return { name: entry.name, rarity: effectiveGearRarity(entry, instance), instance: instance };
    }));

    const cards = sortedItems.map(function (item) {
        const card = makeGearCard(app, store.byId[item.instance.contentId], 1, null, item.instance.instanceId);
        return foldableGearCard(card, "gear:" + item.instance.instanceId);
    });

    return cards.length > 0
        ? makeBox("div", "gear-list", cards)
        : makeElement("p", "display-empty", "Nothing in here yet.");
}
