// ---------------------------------------------------------------------------
// view-livewell.js
// The Livewell screen: what you have caught and not yet sold.
//
// The price breakdown is shown in full rather than as a single number, because
// price decay only teaches the player anything if they can see it happening.
// ---------------------------------------------------------------------------

// Which half of the screen is showing.
let livewellSection = "livewell";

/**
 * Sells one item and adds the money.
 */
function sellOneItem(app, storedItem) {
    const priceDetails = computeSellPrice(app.store, app.gameState, storedItem);
    const roundedPrice = Math.round(priceDetails.finalPrice);

    removeFromLivewell(app.gameState, storedItem.instanceId);
    app.gameState.money += roundedPrice;
    recordSale(app.store, app.gameState, storedItem.contentId);

    const catchable = app.store.byId[storedItem.contentId];
    const displayName = catchable ? catchable.name : storedItem.contentId;

    recordEvent(app.gameState, "Sold a " + displayName + " for " + formatMoney(roundedPrice) + ".", "good");

    return roundedPrice;
}

/**
 * One row in the livewell, with the whole price calculation laid out.
 */
function makeLivewellCard(app, storedItem) {
    const store = app.store;
    const catchable = store.byId[storedItem.contentId];

    const card = makeElement("div", "catch-card");

    // The save refers to content that has been removed or renamed.
    if (!catchable) {
        card.appendChild(makeElement("div", "gear-heading",
            "Unknown catch (\"" + storedItem.contentId + "\")"));
        card.appendChild(makeElement("p", "hint",
            "This is no longer in your content files. You can still throw it back."));
        card.appendChild(makeButton("Release", "secondary-button", function () {
            removeFromLivewell(app.gameState, storedItem.instanceId);
            app.save();
            app.refresh();
        }));
        return card;
    }

    const priceDetails = computeSellPrice(store, app.gameState, storedItem);
    const roundedPrice = Math.round(priceDetails.finalPrice);

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    if (storedItem.isTrophy) {
        heading.appendChild(makeTag("Trophy", "trophy"));
    }
    card.appendChild(heading);

    if (typeof storedItem.sizeInPounds === "number") {
        card.appendChild(makeElement("div", "catch-size", formatWeightInPounds(storedItem.sizeInPounds)));
    }

    // The breakdown. Each line is one multiplier from design spec section 8.1.
    const breakdownRows = [
        makeStatRow("Base value", formatMoney(priceDetails.baseValue))
    ];

    if (priceDetails.sizeMultiplier !== 1) {
        breakdownRows.push(makeStatRow("Size", "x" + priceDetails.sizeMultiplier.toFixed(2)));
    }
    if (priceDetails.decayMultiplier !== 1) {
        breakdownRows.push(makeStatRow(
            "Market (sold " + priceDetails.timesSold + " before)",
            "x" + priceDetails.decayMultiplier.toFixed(2),
            "stat-decay"
        ));
    }
    // Name each bonus that is paying out, rather than showing one number the
    // player has to work backwards from.
    for (const bonus of (priceDetails.bonusesApplying || [])) {
        breakdownRows.push(makeStatRow(bonus.label, "x" + bonus.multiplier, "stat-bonus"));
    }

    if (priceDetails.hooksetBonus !== 1) {
        breakdownRows.push(makeStatRow("Perfect hookset",
            "x" + priceDetails.hooksetBonus.toFixed(2), "stat-bonus"));
    }

    breakdownRows.push(makeStatRow("Sells for", formatMoney(roundedPrice), "stat-total"));

    card.appendChild(makeBox("div", "stat-list", breakdownRows));

    // When the market will start paying properly for this species again.
    if (typeof priceDetails.daysUntilRecovery === "number") {
        card.appendChild(makeElement("p", "recovery-note",
            "The market forgets one sale of these in "
            + priceDetails.daysUntilRecovery
            + (priceDetails.daysUntilRecovery === 1 ? " day." : " days.")));
    }

    const buttonRow = makeBox("div", "button-row", [
        makeButton("Sell for " + formatMoney(roundedPrice), "primary-button", function () {
            sellOneItem(app, storedItem);
            app.save();
            app.refresh();
        }),
        makeButton("Release", "secondary-button", function () {
            removeFromLivewell(app.gameState, storedItem.instanceId);
            recordEvent(app.gameState, "Released a " + catchable.name + ".", "neutral");
            app.save();
            app.refresh();
        })
    ]);

    card.appendChild(buttonRow);

    // Keeping one costs you exactly what it was worth, which is what makes the
    // decision mean anything.
    card.appendChild(makeButton("Keep it for the display case", "secondary-button", function () {
        const result = moveToDisplayCase(app.store, app.gameState, storedItem.instanceId);
        if (!result.ok) {
            window.alert(result.message);
        }
        app.save();
        app.refresh();
    }));

    return card;
}

/**
 * One fish on display. These cannot be sold - that is the whole point.
 */
function makeDisplayCard(app, storedItem) {
    const catchable = app.store.byId[storedItem.contentId];

    const card = makeElement("div", "catch-card display-card");

    if (!catchable) {
        card.appendChild(makeElement("div", "gear-heading",
            "Unknown catch (\"" + storedItem.contentId + "\")"));
        return card;
    }

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    if (storedItem.isTrophy) {
        heading.appendChild(makeTag("Trophy", "trophy"));
    }
    card.appendChild(heading);

    if (typeof storedItem.sizeInPounds === "number") {
        card.appendChild(makeElement("div", "catch-size", formatWeightInPounds(storedItem.sizeInPounds)));
    }

    const location = findById(app.store, storedItem.caughtAtLocation);
    card.appendChild(makeBox("div", "stat-list", [
        makeStatRow("Caught", "day " + storedItem.caughtOnDay),
        makeStatRow("At", location ? location.name : "somewhere")
    ]));

    card.appendChild(makeButton("Take it down", "secondary-button", function () {
        const result = takeOffDisplay(app.store, app.gameState, storedItem.instanceId);
        if (!result.ok) {
            window.alert(result.message);
        }
        app.save();
        app.refresh();
    }));

    return card;
}

/**
 * Draws the livewell half of the screen.
 */
function renderLivewellSection(app, container) {
    const gameState = app.gameState;
    const livewell = gameState.inventory.livewell;

    const used = getUsedSlots(gameState, "livewell");
    const capacity = getCapacity(app.store, gameState, "livewell");

    if (livewell.length === 0) {
        container.appendChild(makePanel("Livewell (0 of " + capacity + ")", [
            makeElement("p", "hint", "Nothing in here yet. Go catch something.")
        ]));
        return;
    }

    const totalIfSoldAll = livewell.reduce(function (runningTotal, storedItem) {
        return runningTotal + Math.round(computeSellPrice(app.store, gameState, storedItem).finalPrice);
    }, 0);

    const sellAllButton = makeButton(
        "Sell everything (" + formatMoney(totalIfSoldAll) + ")",
        "primary-button",
        function () {
            const itemsToSell = livewell.slice();
            let earned = 0;
            for (const storedItem of itemsToSell) {
                earned += sellOneItem(app, storedItem);
            }
            recordEvent(gameState, "Sold the whole livewell for " + formatMoney(earned) + ".", "good");
            app.save();
            app.refresh();
        }
    );

    container.appendChild(makePanel("Livewell (" + used + " of " + capacity + ")", [
        sellAllButton,
        makeElement("p", "hint",
            "Selling the same species over and over drops its price, and the market wins"
            + " one step of that back every few days. Variety pays either way.")
    ]));

    const cards = livewell.map(storedItem => makeLivewellCard(app, storedItem));
    container.appendChild(makeBox("div", "catch-list", cards));
}

/**
 * Draws the display case half of the screen.
 */
function renderDisplaySection(app, container) {
    const gameState = app.gameState;
    const displayCase = gameState.inventory.display;

    const used = getUsedSlots(gameState, "display");
    const capacity = getCapacity(app.store, gameState, "display");

    container.appendChild(makePanel("Display case (" + used + " of " + capacity + ")", [
        makeElement("p", "hint",
            "Fish kept here are never sold. Keeping one costs you exactly what it was"
            + " worth, which is what makes choosing to keep it mean something.")
    ]));

    if (displayCase.length === 0) {
        container.appendChild(makeElement("p", "display-empty",
            "Nothing on display yet. Land something worth keeping."));
        return;
    }

    const cards = displayCase.map(storedItem => makeDisplayCard(app, storedItem));
    container.appendChild(makeBox("div", "catch-list", cards));
}

/**
 * Draws the whole Livewell screen: what you caught, and what you kept.
 */
function renderLivewellScreen(app, container) {
    clearChildren(container);

    const sections = [
        { name: "livewell", label: "Livewell" },
        { name: "display",  label: "Display case" }
    ];

    const chips = sections.map(function (section) {
        return makeButton(section.label,
            livewellSection === section.name ? "chip chip-on" : "chip",
            function () {
                livewellSection = section.name;
                app.refresh();
            });
    });
    container.appendChild(makeBox("div", "chip-row", chips));

    // The board matters most here - this is where the player decides what to
    // sell and what to hold on to.
    const bonusBoard = makeBonusBoard(app, true);
    if (bonusBoard) {
        container.appendChild(bonusBoard);
    }

    if (livewellSection === "display") {
        renderDisplaySection(app, container);
    } else {
        renderLivewellSection(app, container);
    }
}
