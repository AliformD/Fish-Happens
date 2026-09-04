// ---------------------------------------------------------------------------
// view-reveal.js
// Opening a tackle box, one slot at a time.
//
// This is the first of the game's two random pulls, and it is the one that
// needs drama. Showing four items at once turns a loot crate into a receipt.
// So the slots come out one at a time, and the rarer the item the longer the
// pause before it lands.
//
// Nothing in here decides anything. crates.js has already rolled the whole box
// before the first card appears - this only reveals what is already true.
// ---------------------------------------------------------------------------

/**
 * How long to hold before showing a slot, by how rare it turned out to be.
 * Rarer things get a longer beat, which is the whole trick.
 */
function pauseBeforeRevealing(store, rarityName) {
    const rank = (store.vocabulary.rarities || []).indexOf(rarityName);
    const basePause = 420;
    const extraPerRank = 170;
    return basePause + (Math.max(0, rank) * extraPerRank);
}

/**
 * Shows the contents of an opened box.
 *
 * results comes from crates.js. overflow lists anything that would not fit in
 * the gear inventory - those get a Sell button rather than being lost.
 */
function showRevealOverlay(app, headlineText, results, overflow, whenClosed) {

    const store = app.store;

    const overlay = makeElement("div", "reveal");
    const panel = makeElement("div", "reveal-panel");

    panel.appendChild(makeElement("h2", "reveal-headline", headlineText));

    const subtitle = makeElement("p", "reveal-subtitle", "");
    panel.appendChild(subtitle);

    const cardArea = makeElement("div", "reveal-cards");
    panel.appendChild(cardArea);

    const footer = makeElement("div", "reveal-footer");
    panel.appendChild(footer);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    let revealedCount = 0;
    let pendingTimer = null;

    function closeOverlay() {
        if (pendingTimer !== null) {
            window.clearTimeout(pendingTimer);
        }
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        whenClosed();
    }

    /**
     * Builds the card for one slot.
     */
    function makeRevealCard(result) {
        const gearEntry = result.gear;

        const card = makeElement("div", "reveal-card reveal-" + gearEntry.rarity);

        const heading = makeElement("div", "gear-heading");
        heading.appendChild(makeElement("span", "gear-name", gearEntry.name));
        heading.appendChild(makeTag(capitaliseFirstLetter(gearEntry.rarity), gearEntry.rarity));
        card.appendChild(heading);

        card.appendChild(makeElement("div", "reveal-kind",
            describeStoreName(gearEntry._storeName)));

        if (result.wasPity) {
            card.appendChild(makeElement("div", "reveal-flag",
                "Owed to you - the counter came due"));
        } else if (result.wasGuaranteed) {
            card.appendChild(makeElement("div", "reveal-flag", "Guaranteed slot"));
        }

        if (gearEntry.description) {
            card.appendChild(makeElement("p", "gear-flavour", gearEntry.description));
        }

        // Anything that did not fit gets a way out, so nothing is ever lost
        // silently to a full inventory.
        const didNotFit = overflow.indexOf(result) >= 0;
        if (didNotFit) {
            card.appendChild(makeElement("p", "warn-line",
                "No room in your gear inventory."));

            const price = gearSellPrice(store, gearEntry);
            const sellButton = makeButton("Sell it for " + formatMoney(price),
                "secondary-button", function () {
                    app.gameState.money += price;
                    recordEvent(app.gameState,
                        "Sold a " + gearEntry.name + " straight out of the box.", "neutral");
                    sellButton.disabled = true;
                    sellButton.textContent = "Sold for " + formatMoney(price);
                    app.save();
                });
            card.appendChild(sellButton);
        }

        return card;
    }

    /**
     * Reveals the next slot, then queues the one after it.
     */
    function revealNext() {
        if (revealedCount >= results.length) {
            finishRevealing();
            return;
        }

        const result = results[revealedCount];
        revealedCount += 1;

        cardArea.appendChild(makeRevealCard(result));
        subtitle.textContent = revealedCount + " of " + results.length;

        pendingTimer = window.setTimeout(revealNext,
            revealedCount < results.length
                ? pauseBeforeRevealing(store, results[revealedCount].rarityGiven)
                : 300);
    }

    function finishRevealing() {
        pendingTimer = null;
        subtitle.textContent = overflow.length > 0
            ? "Some of it would not fit. Sell it above, or it stays in the box."
            : "All of it is in your gear inventory.";

        clearChildren(footer);
        footer.appendChild(makeButton("Done", "primary-button", closeOverlay));
    }

    // A way to skip straight to the end, because nobody wants to sit through
    // the animation on their fortieth box.
    clearChildren(footer);
    footer.appendChild(makeButton("Show me everything", "secondary-button", function () {
        if (pendingTimer !== null) {
            window.clearTimeout(pendingTimer);
            pendingTimer = null;
        }
        while (revealedCount < results.length) {
            cardArea.appendChild(makeRevealCard(results[revealedCount]));
            revealedCount += 1;
        }
        finishRevealing();
    }));

    pendingTimer = window.setTimeout(revealNext, pauseBeforeRevealing(store, results[0].rarityGiven));
}
