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
 * the gear inventory - those get a choice (sell it, or sell something else to
 * make room) rather than being lost. A result marked isBonus is an extra item
 * on top of the box's own (loot_bonus_items) and gets its own celebration.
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
        // Nothing that did not fit is ever lost: whatever is still waiting
        // is sold on the way out. (Angel, 2026-10-04.)
        if (sellUnsettledOverflow(store, app.gameState, overflow) > 0) {
            app.save();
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
            + (result.wasPity ? " reveal-card-pity" : "")
            + (result.isBonus ? " reveal-card-bonus" : ""));

        const heading = makeElement("div", "gear-heading");
        heading.appendChild(makeElement("span", "gear-name", gearEntry.name));
        heading.appendChild(makeTag(capitaliseFirstLetter(rarity), rarity));
        card.appendChild(heading);

        card.appendChild(makeElement("div", "reveal-kind",
            describeStoreName(gearEntry._storeName)));

        // A box bait's rarity is how much of it you got (box_bait in
        // game_config), so say how many casts are in the stack.
        if (gearEntry._storeName === "baits") {
            card.appendChild(makeElement("div", "reveal-kind",
                computeBoxBaitUses(store, gearEntry, rarity) + " casts"));
        }

        if (result.isBonus) {
            card.appendChild(makeElement("div", "reveal-flag reveal-flag-bonus", "Bonus item!"));
        } else if (result.wasPity) {
            card.appendChild(makeElement("div", "reveal-flag",
                "Owed to you - the counter came due"));
        } else if (result.wasGuaranteed) {
            card.appendChild(makeElement("div", "reveal-flag", "Guaranteed slot"));
        }

        if (gearEntry.description) {
            card.appendChild(makeElement("p", "gear-flavour", gearEntry.description));
        }

        // Anything that did not fit gets a way out, so nothing is ever lost
        // to a full inventory (Angel, 2026-10-04): sell the new item, or sell
        // something already in the bag to make room for it.
        if (overflow.indexOf(result) >= 0) {
            card.appendChild(makeOverflowChoices(result));
        }

        return card;
    }

    /**
     * The two ways out for one item that did not fit: sell it, or pick
     * something from the bag to sell in its place. The block redraws itself
     * once the player has chosen.
     */
    function makeOverflowChoices(result) {
        const block = makeElement("div", "overflow-choices");
        const isBait = overflowStoreName(result) === "bait";

        function settledLine(text) {
            clearChildren(block);
            block.appendChild(makeElement("p", "overflow-settled", text));
            updateFinishText();
        }

        function drawChoices() {
            clearChildren(block);
            block.appendChild(makeElement("p", "warn-line",
                isBait ? "No room in your bait box." : "No room in your gear inventory."));

            const price = overflowSellPrice(store, result);
            const buttons = makeElement("div", "overflow-buttons");
            buttons.appendChild(makeButton("Sell it for " + formatMoney(price), "secondary-button", function () {
                const sold = sellOverflowItem(store, app.gameState, result);
                if (sold.ok) {
                    app.save();
                    settledLine("Sold for " + formatMoney(sold.earned) + ".");
                }
            }));

            const roomMakers = listRoomMakers(store, app.gameState, result);
            if (roomMakers.length > 0) {
                buttons.appendChild(makeButton("Keep it - sell something else", "primary-button", drawRoomMakers));
            }
            block.appendChild(buttons);
        }

        function drawRoomMakers() {
            clearChildren(block);
            block.appendChild(makeElement("p", "overflow-pick-title",
                "Pick one to sell. " + result.gear.name + " takes its place."));

            const list = makeElement("div", "overflow-pick-list");
            for (const row of listRoomMakers(store, app.gameState, result)) {
                const button = makeElement("button", "overflow-pick-row overflow-pick-" + row.rarity);
                button.type = "button";
                const nameLine = makeElement("span", "overflow-pick-name", row.name);
                if (row.inUse) {
                    nameLine.appendChild(makeElement("span", "overflow-pick-inuse", " (in use)"));
                }
                button.appendChild(nameLine);
                const ownedEntry = row.kind === "bait" ? store.byId[row.id] : null;
                const kindText = row.kind === "bait"
                    ? describeStoreName(ownedEntry ? ownedEntry._storeName : "baits")
                    : describeStoreName((store.byId[(app.gameState.inventory.gear
                        .find(instance => instance.instanceId === row.id) || {}).contentId] || {})._storeName);
                button.appendChild(makeElement("span", "overflow-pick-kind", kindText));
                button.appendChild(makeTag(capitaliseFirstLetter(row.rarity), row.rarity));
                button.appendChild(makeElement("span", "overflow-pick-price", formatMoney(row.price)));
                button.addEventListener("click", function () {
                    const swapped = swapOverflowIn(store, app.gameState, result, row.kind, row.id);
                    app.save();
                    if (swapped.ok) {
                        settledLine("Kept! Sold your " + row.name + " for " + formatMoney(swapped.earned)
                            + " to make room.");
                    } else if (result.settled === "sold") {
                        settledLine(swapped.message);
                    } else {
                        drawRoomMakers();
                    }
                });
                list.appendChild(button);
            }
            block.appendChild(list);
            block.appendChild(makeButton("Back", "secondary-button overflow-back", drawChoices));
        }

        drawChoices();
        return block;
    }

    /**
     * A bonus item is its own little event (Angel, 2026-10-04): its own
     * sound, a flash across the box and a "Bonus!" that bursts out over it.
     */
    function celebrateBonus() {
        playSound(app, "crate_bonus");
        const burst = makeElement("div", "bonus-burst");
        burst.appendChild(makeElement("span", "bonus-burst-text", "Bonus!"));
        panel.appendChild(burst);
        panel.classList.remove("reveal-panel-bonus");
        void panel.offsetWidth;
        panel.classList.add("reveal-panel-bonus");
        window.setTimeout(function () {
            if (burst.parentNode) {
                burst.parentNode.removeChild(burst);
            }
        }, 1600);
    }

    // The "1 of 2" count covers the box's own slots only, so a bonus item is
    // a real surprise rather than something the counter gave away.
    const ownSlotCount = results.filter(result => !result.isBonus).length;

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

        if (result.isBonus) {
            subtitle.textContent = "Bonus item!";
            celebrateBonus();
        } else {
            subtitle.textContent = Math.min(revealedCount, ownSlotCount) + " of " + ownSlotCount;
            playSound(app, result.wasPity ? "crate_pity" : "crate_reveal_" + result.rarityGiven);
        }

        // A bonus item still to come gets a held breath first, and a hint
        // that the box is not empty yet.
        const nextResult = results[revealedCount];
        if (nextResult && nextResult.isBonus) {
            subtitle.textContent = "Wait... there's something else in here!";
        }
        pendingTimer = window.setTimeout(revealNext,
            nextResult
                ? pauseBeforeRevealing(store, nextResult.rarityGiven) + (nextResult.isBonus ? 650 : 0)
                : 300);
    }

    let finished = false;

    function finishRevealing() {
        pendingTimer = null;
        finished = true;
        updateFinishText();
    }

    /**
     * The closing line and the Done button, redrawn whenever an item that
     * did not fit gets sorted out. Pressing Done with anything still waiting
     * sells it, so nothing is ever thrown away.
     */
    function updateFinishText() {
        if (!finished) {
            return;
        }
        const waiting = overflow.filter(result => !result.settled);
        const bonusCount = results.filter(result => result.isBonus).length;
        const bonusText = bonusCount === 0 ? ""
            : bonusCount === 1 ? "A bonus item on top! " : bonusCount + " bonus items on top! ";

        subtitle.textContent = bonusText + (waiting.length > 0
            ? "Your bag is full. Sell the new item, or sell something you have to keep it."
                + " Anything left when you press Done is sold for you."
            : overflow.length > 0 ? "All sorted." : "All of it is in your gear inventory.");

        clearChildren(footer);
        footer.appendChild(makeButton(waiting.length > 0 ? "Done (sell the rest)" : "Done",
            "primary-button", closeOverlay));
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
        let skippedPastBonus = false;
        while (revealedCount < results.length) {
            skippedPastBonus = skippedPastBonus || results[revealedCount].isBonus === true;
            cardArea.appendChild(makeRevealCard(results[revealedCount]));
            revealedCount += 1;
        }
        if (skippedPastBonus) {
            celebrateBonus();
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
