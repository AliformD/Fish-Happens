// ---------------------------------------------------------------------------
// view-livewell.js
// The Livewell screen: what you have caught and not yet sold.
//
// The price breakdown is shown in full rather than as a single number, because
// price decay only teaches the player anything if they can see it happening.
// ---------------------------------------------------------------------------

import { makeElement, makeBox, makeButton, makePanel, makeStatRow, makeTag, clearChildren } from "./dom.js";
import { computeSellPrice, recordSale } from "../game/economy.js";
import { removeFromLivewell, getCapacity, getUsedSlots } from "../game/inventory.js";
import { recordEvent } from "../game/state.js";
import { formatMoney, formatWeightInPounds, capitaliseFirstLetter } from "../util/text.js";

/**
 * Sells one item and adds the money.
 */
function sellOneItem(app, storedItem) {
    const priceDetails = computeSellPrice(app.store, app.gameState, storedItem);
    const roundedPrice = Math.round(priceDetails.finalPrice);

    removeFromLivewell(app.gameState, storedItem.instanceId);
    app.gameState.money += roundedPrice;
    recordSale(app.gameState, storedItem.contentId);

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
    if (priceDetails.bonusMultiplier !== 1) {
        breakdownRows.push(makeStatRow("Bonus", "x" + priceDetails.bonusMultiplier.toFixed(2)));
    }

    breakdownRows.push(makeStatRow("Sells for", formatMoney(roundedPrice), "stat-total"));

    card.appendChild(makeBox("div", "stat-list", breakdownRows));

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
    return card;
}

/**
 * Draws the whole Livewell screen.
 */
export function renderLivewellScreen(app, container) {
    clearChildren(container);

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

    // Sell everything at once, which matters once the livewell holds ten fish.
    const totalIfSoldAll = livewell.reduce(function (runningTotal, storedItem) {
        return runningTotal + Math.round(computeSellPrice(app.store, gameState, storedItem).finalPrice);
    }, 0);

    const sellAllButton = makeButton(
        "Sell everything (" + formatMoney(totalIfSoldAll) + ")",
        "primary-button",
        function () {
            // Copy the list first, because selling changes the list we walk.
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
            "Selling the same species over and over drops its price. It recovers over time"
            + " once Phase 5 adds decay recovery - for now, variety pays.")
    ]));

    const cards = livewell.map(storedItem => makeLivewellCard(app, storedItem));
    container.appendChild(makeBox("div", "catch-list", cards));
}
