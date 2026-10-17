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
// Since 2026-10-14 (Angel) the build-up is longer and louder: the box rattles
// harder and harder, the latches pop, then the light runs through every
// rarity colour - one note each - slowing down until it settles on the best
// thing inside. Rare or better gets one extra lap. Since 2026-10-17 it goes
// round two more quick laps first, at the same speed. A bonus item gets its
// own show: the box shakes again under a drum roll, then a gold flash, a
// BONUS! stamp, confetti and a fanfare.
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
function showRevealOverlay(app, headlineText, results, overflow, whenClosed, options) {
    const settings = options || {};
    const stillScreen = app.gameState.settings && app.gameState.settings.reduceMotion === true;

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

    // Sparks and confetti, drawn on one canvas over the box.
    const sparkCanvas = makeElement("canvas", "crate-sparks");
    sparkCanvas.width = 420;
    sparkCanvas.height = 420;
    stage.appendChild(sparkCanvas);

    const iconWrap = makeElement("div", "crate-icon-wrap");
    // The box's own drawing (js/ui/box-art.js), or the plain crate.
    const crate = settings.tackleBox ? makeBoxArt(settings.tackleBox, 132) : makeCrateIcon(132);
    if (settings.crateClass) {
        crate.svg.classList.add(settings.crateClass);
    }
    iconWrap.appendChild(crate.svg);
    stage.appendChild(iconWrap);

    panel.appendChild(stage);

    // The rarity name, flicking through the colours while the light cycles.
    const rarityWord = makeElement("div", "crate-rarity-word");
    rarityWord.setAttribute("aria-live", "polite");
    panel.appendChild(rarityWord);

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
        stopSparks();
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
        const isBait = overflowStoreName(result, store) === "bait";

        function settledLine(text) {
            clearChildren(block);
            block.appendChild(makeElement("p", "overflow-settled", text));
            updateFinishText();
        }

        function drawChoices() {
            clearChildren(block);
            block.appendChild(makeElement("p", "warn-line",
                isBait ? "No room for more bait, lures or rigs." : "No room in your gear inventory."));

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

    // --- Sparks and confetti -------------------------------------------------
    let sparks = [];
    let sparkFrame = null;

    function throwSparks(colours, count, style) {
        if (stillScreen) {
            return;
        }
        const how = style || {};
        for (let index = 0; index < count; index++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = (how.speed || 4) * (0.4 + Math.random());
            sparks.push({
                x: how.rain ? Math.random() * 420 : 210,
                y: how.rain ? -10 - Math.random() * 80 : 210,
                vx: how.rain ? (Math.random() - 0.5) * 3 : Math.cos(angle) * speed,
                vy: how.rain ? 1 + Math.random() * 2.5 : Math.sin(angle) * speed - 1.5,
                life: how.life || 60 + Math.random() * 30,
                age: 0,
                colour: colours[index % colours.length],
                size: how.size || 2 + Math.random() * 2.5,
                spin: Math.random() * 6,
                confetti: how.rain === true
            });
        }
        if (sparkFrame === null) {
            sparkFrame = window.requestAnimationFrame(drawSparks);
        }
    }

    function drawSparks() {
        const context = sparkCanvas.getContext("2d");
        context.clearRect(0, 0, 420, 420);
        sparks = sparks.filter(spark => spark.age < spark.life);
        for (const spark of sparks) {
            spark.age += 1;
            spark.x += spark.vx;
            spark.y += spark.vy;
            spark.vy += spark.confetti ? 0.03 : 0.12;
            spark.vx *= 0.99;
            spark.spin += 0.2;
            context.globalAlpha = Math.max(0, 1 - spark.age / spark.life);
            context.fillStyle = spark.colour;
            if (spark.confetti) {
                context.save();
                context.translate(spark.x, spark.y);
                context.rotate(spark.spin);
                context.fillRect(-spark.size, -spark.size / 2, spark.size * 2, spark.size);
                context.restore();
            } else {
                context.beginPath();
                context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
                context.fill();
            }
        }
        context.globalAlpha = 1;
        sparkFrame = sparks.length > 0 ? window.requestAnimationFrame(drawSparks) : null;
    }

    function stopSparks() {
        sparks = [];
        if (sparkFrame !== null) {
            window.cancelAnimationFrame(sparkFrame);
            sparkFrame = null;
        }
    }

    /**
     * The colour of a rarity, read from the CSS (css/base.css), so the
     * sparks always match the rest of the game.
     */
    function rarityColour(rarityName) {
        const value = window.getComputedStyle(document.documentElement)
            .getPropertyValue("--rarity-" + rarityName).trim();
        return value || "#d7a544";
    }

    function restartAnimation(element, className) {
        element.classList.remove(className);
        void element.offsetWidth;
        element.classList.add(className);
    }

    function showRarityColour(rarityName) {
        for (const name of ladder) {
            glow.classList.remove("crate-glow-" + name);
            rays.classList.remove("light-rays-" + name);
            rarityWord.classList.remove("rarity-text-" + name);
        }
        glow.classList.add("crate-glow-" + rarityName);
        rays.classList.add("light-rays-" + rarityName);
        rarityWord.classList.add("rarity-text-" + rarityName);
        rarityWord.textContent = capitaliseFirstLetter(rarityName);
    }

    /**
     * A bonus item is its own big event (Angel, 2026-10-04, made much bigger
     * 2026-10-14): the open box starts shaking again under a growing drum
     * roll while the screen darkens and gold leaks out, then a gold flash,
     * a shake of the whole panel, a BONUS! stamp with a ring of light, gold
     * confetti and a fanfare - and only then does the card flip in.
     */
    function buildUpToBonus(thenReveal) {
        subtitle.textContent = "Wait... it's shaking again!";
        subtitle.classList.add("reveal-subtitle-gold");
        rarityWord.textContent = "";
        stage.classList.add("crate-stage-bonus");
        overlay.classList.add("reveal-dimmed");
        if (!stillScreen) {
            iconWrap.classList.add("crate-humming");
        }
        playSound(app, "crate_bonus_drumroll");
        for (let puff = 0; puff < 6; puff++) {
            window.setTimeout(function () {
                throwSparks([rarityColour("legendary"), "#ffe39a"], 6, { speed: 2, life: 40 });
            }, puff * 220);
        }

        pendingTimer = window.setTimeout(function () {
            iconWrap.classList.remove("crate-humming");
            overlay.classList.remove("reveal-dimmed");
            celebrateBonus();
            pendingTimer = window.setTimeout(thenReveal, 850);
        }, 1450);
    }

    function celebrateBonus() {
        playSound(app, "crate_bonus_fanfare");
        restartAnimation(overlay, "reveal-gold-flash");
        if (!stillScreen) {
            restartAnimation(panel, "reveal-panel-quake");
        }
        const burst = makeElement("div", "bonus-burst");
        burst.appendChild(makeElement("span", "bonus-burst-text", "BONUS!"));
        panel.appendChild(burst);
        const ring = makeElement("div", "bonus-ring");
        panel.appendChild(ring);
        panel.classList.remove("reveal-panel-bonus");
        void panel.offsetWidth;
        panel.classList.add("reveal-panel-bonus");
        rays.classList.add("light-rays-on", "light-rays-fast");
        const gold = rarityColour("legendary");
        throwSparks([gold, "#ffe39a", "#fff3c4"], 90, { rain: true, life: 200, size: 3 });
        throwSparks([gold, "#ffe39a"], 50, { speed: 6 });
        subtitle.textContent = "Bonus item!";
        window.setTimeout(function () {
            for (const piece of [burst, ring]) {
                if (piece.parentNode) {
                    piece.parentNode.removeChild(piece);
                }
            }
        }, 2000);
    }

    // The "1 of 2" count covers the box's own slots only, so a bonus item is
    // a real surprise rather than something the counter gave away.
    const ownSlotCount = results.filter(result => !result.isBonus).length;

    /**
     * Reveals the next slot, then queues the one after it. The sound is the
     * same rarity ladder the pause and the card's glow already use - a
     * plain chime for a common, a bigger one for anything rarer, and a
     * separate, steadier sound for the pity slot. (Design spec 14, item 10 -
     * "sound doing the heavy lifting.") A bonus slot gets its build-up first.
     */
    function revealNext() {
        if (revealedCount >= results.length) {
            finishRevealing();
            return;
        }

        const result = results[revealedCount];
        if (result.isBonus && !result.builtUp) {
            result.builtUp = true;
            buildUpToBonus(revealNext);
            return;
        }
        revealedCount += 1;

        cardArea.appendChild(makeRevealCard(result));

        if (result.isBonus) {
            playSound(app, "crate_reveal_" + result.rarityGiven);
            subtitle.textContent = "A bonus item on top!";
        } else {
            subtitle.textContent = Math.min(revealedCount, ownSlotCount) + " of " + ownSlotCount;
            playSound(app, result.wasPity ? "crate_pity" : "crate_reveal_" + result.rarityGiven);
        }

        const nextResult = results[revealedCount];
        pendingTimer = window.setTimeout(revealNext,
            nextResult
                ? (nextResult.isBonus ? 900 : pauseBeforeRevealing(store, nextResult.rarityGiven))
                : 300);
    }

    let finished = false;

    function finishRevealing() {
        pendingTimer = null;
        finished = true;
        stage.classList.add("crate-stage-small");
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
        for (const timer of buildUpTimers) {
            window.clearTimeout(timer);
        }
        stopSparks();
        overlay.classList.remove("reveal-dimmed");
        if (stage.parentNode) {
            stage.parentNode.removeChild(stage);
        }
        if (rarityWord.parentNode) {
            rarityWord.parentNode.removeChild(rarityWord);
        }
        let skippedPastBonus = false;
        while (revealedCount < results.length) {
            skippedPastBonus = skippedPastBonus || results[revealedCount].isBonus === true;
            cardArea.appendChild(makeRevealCard(results[revealedCount]));
            revealedCount += 1;
        }
        if (skippedPastBonus) {
            playSound(app, "crate_bonus");
            restartAnimation(overlay, "reveal-gold-flash");
        }
        finishRevealing();
    }

    clearChildren(footer);
    footer.appendChild(makeButton("Show me everything", "secondary-button", skipToEnd));

    // --- The build-up --------------------------------------------------------
    // About five to seven seconds, every step cancellable by skipToEnd:
    //   rattle (1.4s, faster and harder) -> latches pop -> the colours cycle,
    //   two quick laps, then fast then slowing, an extra lap for rare or
    //   better -> it settles on the best rarity inside with a thump and a
    //   flash -> the lid bursts off in sparks of that colour -> the cards.
    // The colour lands on the best thing in the box, not counting bonus
    // items, so the bonus stays a surprise. (Design spec 14, item 10 -
    // "anticipation is most of what makes a reveal land," and "the rarity
    // is felt before it is read.")
    const ownResults = results.filter(result => !result.isBonus);
    const settleRarity = bestRarityInBox(store, ownResults.length > 0 ? ownResults : results);
    const settleRank = Math.max(0, ladder.indexOf(settleRarity));
    const buildUpTimers = [];

    function atTime(milliseconds, action) {
        buildUpTimers.push(window.setTimeout(action, milliseconds));
    }

    playSound(app, "crate_rattle_long");
    if (!stillScreen) {
        iconWrap.classList.add("crate-rattling");
    }

    atTime(1400, function () {
        iconWrap.classList.remove("crate-rattling");
        playSound(app, "crate_latch");
        crate.latchesGroup.classList.add("crate-latches-open");
        // Start the light on the first colour, so the best rarity inside
        // never shows before the cycle gets there.
        showRarityColour(ladder[0]);
        rarityWord.textContent = "";
        glow.classList.add("crate-glow-lit");
        rays.classList.add("light-rays-on");
        if (!stillScreen) {
            iconWrap.classList.add("crate-humming");
        }
    });

    // Since 2026-10-17 (Angel) the light goes round more times before it
    // settles: two quick extra laps at a steady pace, then the same run it
    // always had - one lap (two for rare or better) that eases off a little
    // and lands on the best thing inside. The speed of each colour is the
    // same as before; only the number of laps went up.
    const quickLaps = 2;
    const quickStepMilliseconds = 80;
    const quickSteps = quickLaps * ladder.length;
    const finalLaps = settleRank >= ladder.indexOf("rare") ? 2 : 1;
    const finalSteps = finalLaps * ladder.length + settleRank + 1;
    const steps = quickSteps + finalSteps;
    let stepTime = 1700;
    for (let step = 0; step < steps; step++) {
        const stepRarity = ladder[step % ladder.length];
        const finalStep = step - quickSteps;
        const startsExtraLap = finalLaps === 2 && finalStep === ladder.length;
        atTime(stepTime, function () {
            showRarityColour(stepRarity);
            playSound(app, "crate_tick_" + stepRarity);
            if (startsExtraLap) {
                subtitle.textContent = "Still going...";
                playSound(app, "crate_extra_lap");
            }
        });
        if (finalStep < 0) {
            stepTime += quickStepMilliseconds;
        } else {
            const progress = finalStep / Math.max(1, finalSteps - 1);
            stepTime += 70 + Math.pow(progress, 2.2) * 330;
        }
    }

    const settleTime = stepTime + 120;
    atTime(settleTime, function () {
        iconWrap.classList.remove("crate-humming");
        if (!stillScreen) {
            restartAnimation(iconWrap, "crate-jump");
        }
        restartAnimation(overlay, "reveal-white-flash");
        showRarityColour(settleRarity);
        rarityWord.textContent = capitaliseFirstLetter(settleRarity) + "!";
        restartAnimation(rarityWord, "crate-rarity-word-pop");
        subtitle.textContent = settleRank >= ladder.indexOf("epic") ? "Oh, this is a good one." : "Here it comes.";
        rays.classList.add("light-rays-fast");
        playSound(app, "crate_settle");
    });

    atTime(settleTime + 600, function () {
        playSound(app, "crate_burst_open");
        crate.lidGroup.classList.add("crate-lid-open");
        crate.svg.classList.add("box-art-opened");
        throwSparks([rarityColour(settleRarity)], 24 + settleRank * 18, { speed: 3.5 + settleRank * 0.6 });
    });

    atTime(settleTime + 1150, function () {
        rarityWord.classList.remove("crate-rarity-word-pop");
        revealNext();
    });
}
