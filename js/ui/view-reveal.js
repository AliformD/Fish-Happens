// ---------------------------------------------------------------------------
// view-reveal.js
// Opening a tackle box: a real build-up, then one slot at a time.
//
// This is the first of the game's two random pulls, and it is the one that
// needs drama. Showing four items at once turns a loot crate into a receipt.
// So there is a beat before anything happens at all - the box shakes, the
// latches let go, a breath of nothing while the rarity bleeds through as
// light and sound before it is ever read as text, then the lid opens - and
// only then do the slots come out one at a time, the rarer the item the
// longer the pause before it lands. (Design spec 14, item 10.)
//
// Nothing in here decides anything. crates.js has already rolled the whole
// box before the first card appears - this only reveals what is already
// true, with the ceremony the moment deserves.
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
 * The best rarity anywhere in the box - what the build-up escalates toward.
 * Felt before it is read: a box with something rare in it glows harder and
 * holds the pause longer, before a single card has appeared.
 */
function bestRarityInBox(store, results) {
    const ladder = store.vocabulary.rarities || [];
    let best = results[0].rarityGiven;

    for (const result of results) {
        if (ladder.indexOf(result.rarityGiven) > ladder.indexOf(best)) {
            best = result.rarityGiven;
        }
    }
    return best;
}

/**
 * Shows the contents of an opened box.
 *
 * results comes from crates.js. overflow lists anything that would not fit in
 * the gear inventory - those get a Sell button rather than being lost.
 */
function showRevealOverlay(app, headlineText, results, overflow, whenClosed) {

    const store = app.store;
    const ladder = store.vocabulary.rarities || [];
    const bestRarity = bestRarityInBox(store, results);

    const overlay = makeElement("div", "reveal");
    const panel = makeElement("div", "reveal-panel");

    panel.appendChild(makeElement("h2", "reveal-headline", headlineText));

    const subtitle = makeElement("p", "reveal-subtitle", "Hold on...");
    panel.appendChild(subtitle);

    // --- The crate, before anything is revealed -----------------------------
    const stage = makeElement("div", "crate-stage");
    // Rays of light that spill out as the lid goes, in the colour of the
    // best thing inside (facelift concept C).
    const rays = makeElement("div", "light-rays light-rays-" + bestRarity);
    stage.appendChild(rays);

    const glow = makeElement("div", "crate-glow crate-glow-" + bestRarity);
    stage.appendChild(glow);

    const iconWrap = makeElement("div", "crate-icon-wrap");
    const crate = makeCrateIcon(120);
    iconWrap.appendChild(crate.svg);
    stage.appendChild(iconWrap);

    panel.appendChild(stage);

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

        // rarityGiven, not gearEntry.rarity - it is already resolved for
        // both an ordinary rarity-bearing entry (where it is exactly
        // gearEntry.rarity) and a rarity-less one whose copy just had a
        // rarity rolled onto it (roadmap 3). See crates.js's pickGearOfRarity.
        const rarity = result.rarityGiven;

        // The pity slot gets its own class alongside the usual rarity one,
        // which css/components.css uses to swap out the bouncy entrance for
        // something steadier - it was owed, not lucky.
        const card = makeElement("div", "reveal-card reveal-" + rarity
            + (result.wasPity ? " reveal-card-pity" : ""));

        const heading = makeElement("div", "gear-heading");
        heading.appendChild(makeElement("span", "gear-name", gearEntry.name));
        heading.appendChild(makeTag(capitaliseFirstLetter(rarity), rarity));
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

            const price = gearSellPrice(store, gearEntry, result.rarityGiven);
            const sellButton = makeButton("Sell it for " + formatMoney(price),
                "secondary-button", function () {
                    app.gameState.money += price;
                    recordMoney(app.gameState, "earned", "gear", price);
                    recordEvent(app.store, app.gameState,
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
     * Reveals the next slot, then queues the one after it. The sound is the
     * same rarity ladder the pause and the card's glow already use - a
     * plain chime for a common, a bigger one for anything rarer, and a
     * separate, steadier sound for the pity slot. (Design spec 14, item 10 -
     * "sound doing the heavy lifting.")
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

        playSound(app, result.wasPity ? "crate_pity" : "crate_reveal_" + result.rarityGiven);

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

    /**
     * Skips whatever is currently happening - the build-up or the card
     * reveal, it does not matter which - straight to every card being
     * shown. Available and instant from the very first frame, because
     * nobody wants to sit through the ceremony on the fortieth box.
     * (Design spec 14, item 10 - "never punish the fortieth box.")
     */
    function skipToEnd() {
        if (pendingTimer !== null) {
            window.clearTimeout(pendingTimer);
            pendingTimer = null;
        }
        if (stage.parentNode) {
            stage.parentNode.removeChild(stage);
        }
        while (revealedCount < results.length) {
            cardArea.appendChild(makeRevealCard(results[revealedCount]));
            revealedCount += 1;
        }
        finishRevealing();
    }

    clearChildren(footer);
    footer.appendChild(makeButton("Show me everything", "secondary-button", skipToEnd));

    // --- The build-up --------------------------------------------------------
    // Shake, then the latches let go, then a beat of nothing while the glow
    // builds - longer for a better box - then the lid opens. Every step here
    // is timed through the same pendingTimer skipToEnd already knows how to
    // cancel, so skipping mid-shake or mid-glow works exactly like skipping
    // mid-reveal. (Design spec 14, item 10 - "anticipation is most of what
    // makes a reveal land," and "the rarity is felt before it is read.")
    playSound(app, "crate_shake");
    iconWrap.classList.add("crate-shaking");

    pendingTimer = window.setTimeout(function () {
        playSound(app, "crate_latch");
        crate.latchesGroup.classList.add("crate-latches-open");
        glow.classList.add("crate-glow-lit");
        rays.classList.add("light-rays-on");

        const holdMs = 260 + (Math.max(0, ladder.indexOf(bestRarity)) * 90);

        pendingTimer = window.setTimeout(function () {
            playSound(app, "crate_open");
            crate.lidGroup.classList.add("crate-lid-open");
            stage.classList.add("crate-stage-done");

            pendingTimer = window.setTimeout(function () {
                if (stage.parentNode) {
                    stage.parentNode.removeChild(stage);
                }
                pendingTimer = window.setTimeout(revealNext, pauseBeforeRevealing(store, results[0].rarityGiven));
            }, 420);

        }, holdMs);
    }, 500);
}
