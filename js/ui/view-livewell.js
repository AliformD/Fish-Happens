// ---------------------------------------------------------------------------
// view-livewell.js
// The Livewell screen: what you have caught and not yet sold.
//
// The price breakdown is shown in full rather than as a single number, because
// a price bonus only teaches the player anything if they can see it happening.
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
    recordMoney(app.gameState, "earned", !catchable || catchable.type === "fish" ? "fish" : "junk", roundedPrice);
    const displayName = catchable ? catchable.name : storedItem.contentId;

    recordEvent(app.store, app.gameState, "Sold a " + displayName + " for " + formatMoney(roundedPrice) + ".", "good");

    return roundedPrice;
}

/**
 * A base value at creek prices is often a part-coin (a base of 1 at x0.75 is
 * 0.75), so show up to two decimals rather than rounding it to a "0.8" the
 * rest of the sum does not add up to (Angel, 2026-10-02). Trailing zeros are
 * dropped, so 1.50 reads 1.5 and 2.00 reads 2.
 */
function formatBaseValue(amount) {
    const twoPlaces = Math.round(amount * 100) / 100;
    return Number.isInteger(twoPlaces) ? formatMoney(twoPlaces) : String(twoPlaces);
}

/**
 * The hover text for the Size line: where this fish sits between the smallest
 * and biggest of its kind, and what that does to the price.
 */
function describeSizeMultiplier(store, catchable, sizeInPounds) {
    const range = catchable.size_lb;
    const economyConfig = store.gameConfig.economy || {};
    const low = typeof economyConfig.size_multiplier_at_min_size === "number"
        ? economyConfig.size_multiplier_at_min_size : 0.7;
    const high = typeof economyConfig.size_multiplier_at_max_size === "number"
        ? economyConfig.size_multiplier_at_max_size : 2.5;

    let text = "Bigger fish are worth more. The smallest " + catchable.name
        + " sells at x" + low.toFixed(2) + " and the biggest at x" + high.toFixed(2) + ".";

    if (range && typeof range.min === "number" && typeof range.max === "number"
            && range.max > range.min && typeof sizeInPounds === "number") {
        const percent = Math.max(0, Math.round((sizeInPounds - range.min) / (range.max - range.min) * 100));
        text += " They run from " + formatWeightInPounds(range.min) + " to "
            + formatWeightInPounds(range.max) + ". This one sits " + percent
            + "% of the way from the smallest to the biggest, so its price sits"
            + " that far along too. Anything past about "
            + Math.round((1 - low) / (high - low) * 100) + "% of the way beats x1.00.";
    }
    return text;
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

    // The fish itself, drawn the same way the journal and the trophy wall
    // draw it, so one fish looks like one fish everywhere in the game rather
    // than being a picture in two places and a line of text here. Safe by
    // construction: fishart.js may only ever draw a caught fish, and
    // everything in the livewell has by definition just been caught.
    const top = makeElement("div", "catch-card-top");

    top.appendChild(makeCatchArt(catchable, 96));

    const titleBlock = makeElement("div", "catch-title");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    if (storedItem.isTrophy) {
        heading.appendChild(makeTag("Trophy", "trophy"));
    }
    if (storedItem.isWorldRecord) {
        heading.appendChild(makeTag("World Record", "trophy"));
    }
    titleBlock.appendChild(heading);

    if (typeof storedItem.sizeInPounds === "number") {
        titleBlock.appendChild(makeElement("div", "catch-size",
            formatWeightInPounds(storedItem.sizeInPounds)));
    }
    const sizeGauge = makeSizeGauge(catchable, storedItem.sizeInPounds);
    if (sizeGauge) {
        titleBlock.appendChild(sizeGauge);
    }

    top.appendChild(titleBlock);
    card.appendChild(top);
    card.appendChild(makeCatchCountBadge(app.gameState, catchable.id));

    // The breakdown. Each line is one multiplier from design spec section 8.1.
    //
    // A fish's base value is shown at creek prices, and "Caught at" as how
    // much more that place pays than the creek - so the starting creek never
    // shows a scary x0.50, and the multiplied-out total is unchanged.
    // See computeStartingPriceMultiplier in economy.js.
    const isPricedByPlace = catchable.type === "fish" && Boolean(priceDetails.venueName);
    const startingMultiplier = isPricedByPlace ? computeStartingPriceMultiplier(store) : 1;
    const shownBaseValue = priceDetails.baseValue * startingMultiplier;
    const shownPlaceMultiplier = priceDetails.venueMultiplier / startingMultiplier;

    const breakdownRows = [
        makeStatRowWithTip("Base value", formatBaseValue(shownBaseValue),
            "What an ordinary-sized " + catchable.name + " is worth at Cypress Creek."
            + " Rarer and heavier kinds of fish start higher.")
    ];

    // Hidden when the place pays the same as the creek (it rounds to x1.00).
    if (isPricedByPlace && shownPlaceMultiplier.toFixed(2) !== "1.00") {
        breakdownRows.push(makeStatRowWithTip("Caught at " + priceDetails.venueName,
            "x" + shownPlaceMultiplier.toFixed(2),
            "Fish sell for more the further you travel: rivers, then lakes, then the ocean."
            + " It is where you CAUGHT the fish that counts, so the same kind of fish"
            + " pulled out of a lake sells for lake money.",
            shownPlaceMultiplier > 1 ? "stat-bonus" : ""));
    }
    if (priceDetails.sizeMultiplier !== 1) {
        breakdownRows.push(makeStatRowWithTip("Size", "x" + priceDetails.sizeMultiplier.toFixed(2),
            describeSizeMultiplier(store, catchable, storedItem.sizeInPounds)));
    }
    if (priceDetails.repeatSaleMultiplier !== 1) {
        breakdownRows.push(makeStatRow(
            "Regular buyer (sold " + priceDetails.timesSold + " before)",
            "x" + priceDetails.repeatSaleMultiplier.toFixed(2),
            "stat-bonus"
        ));
    }
    // Name each bonus that is paying out, rather than showing one number the
    // player has to work backwards from.
    for (const bonus of (priceDetails.bonusesApplying || [])) {
        breakdownRows.push(makeStatRowWithTip(bonus.label, "x" + bonus.multiplier,
            describeBonusDetails(app.store, app.gameState, bonus), "stat-bonus"));
    }

    // A quick hook, a perfect hook set and a won Heads up! all land in this
    // one number (finishCastLanded, js/game/cast.js).
    if (priceDetails.hooksetBonus !== 1) {
        breakdownRows.push(makeStatRow("Skill bonus",
            "x" + priceDetails.hooksetBonus.toFixed(2), "stat-bonus"));
    }

    // Every permanent per-species bonus paying out on this catch - familiarity,
    // a mounted trophy, venue mastery in a later phase - shown as one row
    // each rather than a single combined number, so two active at once are
    // both readable. See listSpeciesBonusesApplying in economy.js.
    // (Roadmap 2, phases 30 and 31.)
    for (const bonus of (priceDetails.speciesBonusesApplying || [])) {
        breakdownRows.push(makeStatRow(bonus.label, "x" + bonus.multiplier.toFixed(2), "stat-bonus"));
    }

    breakdownRows.push(makeStatRow("Sells for", formatMoney(roundedPrice), "stat-total"));

    card.appendChild(makeBox("div", "stat-list", breakdownRows));

    // How long the repeat-sale bonus lasts without selling another one.
    if (typeof priceDetails.daysUntilRecovery === "number") {
        card.appendChild(makeElement("p", "recovery-note",
            "Sell another within "
            + priceDetails.daysUntilRecovery
            + (priceDetails.daysUntilRecovery === 1 ? " day" : " days")
            + " or the buyer forgets one sale and the bonus drops a step."));
    }

    const buttonRow = makeBox("div", "button-row", [
        makeButton("Sell for " + formatMoney(roundedPrice), "primary-button money-button", function () {
            sellOneItem(app, storedItem);
            playSound(app, "coins");
            playCoinBurst(this);
            app.save();
            app.refresh();
        }),
        makeButton("Release", "secondary-button", function () {
            removeFromLivewell(app.gameState, storedItem.instanceId);
            recordEvent(app.store, app.gameState, "Released a " + catchable.name + ".", "neutral");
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
            return;
        }

        // Jump straight to the wall so placing one is a real moment rather
        // than the fish just vanishing from this list - and flag which slot
        // it landed in, so that one card (and only that one) gets the
        // "going up" entrance instead of every card replaying it on every
        // redraw. (Design spec 14, item 12.)
        livewellSection = "display";
        app.justMountedInstanceId = storedItem.instanceId;

        app.save();
        app.refresh();
    }));

    return card;
}

/**
 * A simple wall mount for an empty slot - a plate and a peg, nothing more
 * elaborate than that. The point is "something could hang here", not a
 * detailed drawing. Drawn in code rather than loaded from a file, the same
 * as every other icon in the game.
 */
function makeTrophyHookIcon(sizeInPixels) {
    const svg = makeSvgNode("svg", {
        viewBox: "0 0 40 40",
        width: sizeInPixels,
        height: sizeInPixels,
        class: "trophy-hook-icon",
        "aria-hidden": "true"
    });

    svg.appendChild(makeSvgNode("rect", { x: 16, y: 4, width: 8, height: 6, rx: 2, class: "trophy-hook-part" }));
    svg.appendChild(makeSvgNode("path",
        { d: "M20,10 L20,30", class: "trophy-hook-part", "stroke-width": 3, "stroke-linecap": "round" }));
    svg.appendChild(makeSvgNode("circle", { cx: 20, cy: 10, r: 4.5, class: "trophy-hook-part" }));

    return svg;
}

/**
 * One mounted fish, or one open spot waiting for one. A wall rather than a
 * list: each catch sits on its own plaque with its weight, and where and
 * when it happened. (Design spec 14, item 12.)
 */
function makeTrophySlot(app, storedItem) {
    if (!storedItem) {
        const emptySlot = makeElement("div", "trophy-slot trophy-slot-empty");
        emptySlot.appendChild(makeTrophyHookIcon(32));
        emptySlot.appendChild(makeElement("div", "trophy-plaque-empty", "Empty"));
        return emptySlot;
    }

    const catchable = app.store.byId[storedItem.contentId];

    const isNew = app.justMountedInstanceId === storedItem.instanceId;
    const slot = makeElement("div", "trophy-slot trophy-slot-filled" + (isNew ? " trophy-slot-new" : ""));

    // The save refers to content that has been removed or renamed.
    if (!catchable) {
        slot.appendChild(makeElement("div", "trophy-plaque-name",
            "Unknown catch (\"" + storedItem.contentId + "\")"));
        return slot;
    }

    const mount = makeElement("div", "trophy-fish-mount");
    mount.appendChild(catchable.type === "fish"
        ? makeFishArt(catchable, 110)
        : makeSilhouette(catchable, true, 76));
    slot.appendChild(mount);

    const plaque = makeElement("div", "trophy-plaque");

    const heading = makeElement("div", "trophy-plaque-heading");
    heading.appendChild(makeElement("span", "trophy-plaque-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    if (storedItem.isTrophy) {
        heading.appendChild(makeTag("Trophy", "trophy"));
    }
    if (storedItem.isWorldRecord) {
        heading.appendChild(makeTag("World Record", "trophy"));
    }
    plaque.appendChild(heading);

    if (typeof storedItem.sizeInPounds === "number") {
        plaque.appendChild(makeElement("div", "trophy-plaque-weight",
            formatWeightInPounds(storedItem.sizeInPounds)));
    }

    const location = findById(app.store, storedItem.caughtAtLocation);
    plaque.appendChild(makeElement("div", "trophy-plaque-when",
        "Day " + storedItem.caughtOnDay + (location ? " at " + location.name : "")));

    plaque.appendChild(makeButton("Take it down", "link-button", function () {
        const result = takeOffDisplay(app.store, app.gameState, storedItem.instanceId);
        if (!result.ok) {
            window.alert(result.message);
        }
        app.save();
        app.refresh();
    }));

    slot.appendChild(plaque);
    return slot;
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

    // Selling the lot at once pays a little extra (computeSellAllBonus,
    // js/game/economy.js) - shown on the button, so it is never a surprise.
    const sellAllBonus = computeSellAllBonus(app.store, gameState, totalIfSoldAll);

    const sellAllButton = makeButton(
        "Sell everything (" + formatMoney(totalIfSoldAll + sellAllBonus.bonusAmount) + ")",
        "primary-button money-button",
        function () {
            const itemsToSell = livewell.slice();
            // Worked out before anything leaves the livewell - selling empties
            // it, and an empty livewell earns no bonus.
            const bonusAtSale = computeSellAllBonus(app.store, gameState, totalIfSoldAll);
            let earned = 0;
            for (const storedItem of itemsToSell) {
                earned += sellOneItem(app, storedItem);
            }
            const bonusAmount = Math.round(earned * bonusAtSale.totalPercent / 100);
            if (bonusAmount > 0) {
                gameState.money += bonusAmount;
                recordMoney(gameState, "earned", "sellAll", bonusAmount);
                recordEvent(app.store, gameState, "Sold the whole livewell for " + formatMoney(earned)
                    + ", plus a " + formatMoney(bonusAmount) + " sell-all bonus.", "good");
            } else {
                recordEvent(app.store, gameState, "Sold the whole livewell for " + formatMoney(earned) + ".", "good");
            }
            // One jingle for the whole sale, not one per fish.
            playSound(app, "coins");
            playCoinBurst(this);
            app.save();
            app.refresh();
        }
    );

    container.appendChild(makePanel("Livewell (" + used + " of " + capacity + ")", [
        sellAllButton,
        makeSellAllBonusLine(app.store, sellAllBonus),
        makeElement("p", "hint",
            describeRepeatSaleRule(app.store.gameConfig.economy))
    ]));

    const cards = livewell.map(storedItem => makeLivewellCard(app, storedItem));
    container.appendChild(makeBox("div", "catch-list", cards));
}

/**
 * The line under Sell everything saying what bonus it pays right now and
 * why, or how full the livewell needs to be to earn one. Hover or tap it for
 * the full rule.
 */
function makeSellAllBonusLine(store, bonus) {
    const config = ((store.gameConfig || {}).economy || {}).sell_all_bonus || {};
    const startPercent = typeof config.same_rarity_start_percent === "number" ? config.same_rarity_start_percent : 4;
    const stepPercent = typeof config.same_rarity_step_percent === "number" ? config.same_rarity_step_percent : 2;
    const lowest = typeof config.size_min_percent === "number" ? config.size_min_percent : 2;
    const highest = typeof config.size_max_percent === "number" ? config.size_max_percent : 6;

    let text;
    if (!bonus.eligible) {
        text = "Sell-all bonus: fill your livewell to at least " + bonus.itemsNeeded + " of "
            + bonus.capacity + " to earn extra for selling it all at once.";
    } else {
        text = "Sell-all bonus: +" + bonus.sizePercent + "% for a " + bonus.capacity + "-slot livewell";
        if (bonus.sharedRarity) {
            text += ", +" + bonus.rarityPercent + "% because every fish is " + bonus.sharedRarity;
        }
        text += " (+" + formatMoney(bonus.bonusAmount) + ").";
    }

    const tip = "Selling your whole livewell at once pays extra, as long as it is at least half full."
        + " A bigger livewell pays more: +" + lowest + "% to start, up to +" + highest
        + "% with every livewell upgrade and boat. If every fish is the same rarity you get more on top:"
        + " +" + startPercent + "% for all uncommon, and +" + stepPercent
        + "% more for each rarity above that. Junk does not spoil it.";

    const line = makeElement("p", "hint sell-all-bonus" + (bonus.eligible ? " sell-all-bonus-on" : ""));
    const label = makeElement("span", "has-tip", text);
    label.setAttribute("data-tip", tip);
    label.setAttribute("tabindex", "0");
    label.setAttribute("aria-label", text + " " + tip);
    line.appendChild(label);
    return line;
}

/**
 * The one-line rule under the Sell all button. Commons climb slowly to their
 * cap; rarer fish snowball to a higher one (repeat_sale_by_rarity), and the
 * player should know that targeting a rare fish is where it pays.
 */
function describeRepeatSaleRule(economyConfig) {
    const commonCap = economyConfig.repeat_sale_cap || 1.5;
    const curves = economyConfig.repeat_sale_by_rarity || {};
    const rareCaps = ["uncommon", "rare"]
        .filter(rarity => curves[rarity] && typeof curves[rarity].cap === "number")
        .map(rarity => "x" + curves[rarity].cap + " for " + rarity);

    let text = "The more of one fish you sell, the more the buyer pays for it - up to x"
        + commonCap + " for a common fish.";
    if (rareCaps.length > 0) {
        text += " Rarer fish climb faster the more you sell (up to " + rareCaps.join(", ")
            + ", more above that), so a rare fish you can catch on purpose is worth chasing.";
    }
    return text + " Stop selling a fish for a few days and the buyer starts to forget.";
}

/**
 * The four walls, one per location tier - a mounted fish lands on whichever
 * one matches where it was caught (see moveToDisplayCase, js/game/
 * inventory.js), not a wall the player picks. (Roadmap 2, phase 31.)
 */
const DISPLAY_TIERS = [
    { storeName: "display_creek", label: "Creek wall" },
    { storeName: "display_river", label: "River wall" },
    { storeName: "display_lake",  label: "Lake wall" },
    { storeName: "display_ocean", label: "Ocean wall" }
];

/**
 * Draws one wall: a slot for everything on display, plus an empty mount for
 * every slot not yet filled, so it reads as something you are filling in
 * rather than a short list. (Design spec 14, item 12.)
 */
function renderOneTrophyWall(app, container, tier) {
    const gameState = app.gameState;
    const displayCase = gameState.inventory[tier.storeName];

    const used = getUsedSlots(gameState, tier.storeName);
    const capacity = getCapacity(app.store, gameState, tier.storeName);

    container.appendChild(makePanel(tier.label + " (" + used + " of " + capacity + ")", [
        makeElement("p", "hint",
            "Hang your best catches here. A big one on the wall makes the rest of its kind"
            + " sell for more, grow bigger and bite more often.")
    ]));

    const slots = displayCase.map(storedItem => makeTrophySlot(app, storedItem));
    for (let index = displayCase.length; index < capacity; index++) {
        slots.push(makeTrophySlot(app, null));
    }

    container.appendChild(makeBox("div", "trophy-wall", slots));
}

/**
 * Draws all four walls, creek through ocean.
 */
function renderDisplaySection(app, container) {
    for (const tier of DISPLAY_TIERS) {
        renderOneTrophyWall(app, container, tier);
    }

    // The "just placed" flag is one-shot - consumed the moment it has been
    // read, so the entrance animation never replays on some later,
    // unrelated redraw of this same wall.
    app.justMountedInstanceId = null;
}

/**
 * One title placard on the wall: a wooden board with a brass plate, the
 * title engraved on it and the venue it came from underneath. Earned ones
 * can be worn; the worn one glows. Ones not earned yet hang dark, with how
 * many of that venue's fish are still missing. (Angel, 2026-10-01.)
 */
function makeTitlePlacard(app, titleRow) {
    const classes = ["title-placard", "title-tier-" + (titleRow.location.tier || "creek")];
    if (!titleRow.earned) { classes.push("title-placard-locked"); }
    if (titleRow.equipped && titleRow.earned) { classes.push("title-placard-worn"); }

    const placard = makeElement("div", classes.join(" "));

    // Two little screws hold the brass plate to the board.
    const plate = makeElement("div", "title-plate");
    plate.appendChild(makeElement("span", "title-screw title-screw-left"));
    plate.appendChild(makeElement("span", "title-screw title-screw-right"));
    plate.appendChild(makeElement("div", "title-plate-name", titleRow.title));
    placard.appendChild(plate);

    placard.appendChild(makeElement("div", "title-placard-venue", titleRow.location.name));

    if (!titleRow.earned) {
        const track = makeElement("div", "title-progress-track");
        const fill = makeElement("div", "title-progress-fill");
        fill.style.width = (titleRow.total > 0 ? Math.round(titleRow.caught / titleRow.total * 100) : 0) + "%";
        track.appendChild(fill);
        placard.appendChild(track);
        placard.appendChild(makeElement("div", "title-placard-status",
            titleRow.caught + " of " + titleRow.total + " fish caught"));
        return placard;
    }

    if (titleRow.equipped) {
        placard.appendChild(makeElement("div", "title-placard-status title-placard-status-worn", "Wearing this"));
        placard.appendChild(makeButton("Take it off", "secondary-button title-button", function () {
            equipTitle(app.store, app.gameState, null);
            app.save();
            app.refresh();
        }));
    } else {
        placard.appendChild(makeButton("Wear this title", "primary-button title-button", function () {
            const result = equipTitle(app.store, app.gameState, titleRow.locationId);
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            playSound(app, "coins");
            app.save();
            app.refresh();
        }));
    }
    return placard;
}

/**
 * The Titles wall: one placard per venue, creek to ocean.
 */
function renderTitlesSection(app, container) {
    const store = app.store;
    const gameState = app.gameState;
    const config = getTitleConfig(store);
    const titles = listTitles(store, gameState);
    const earnedCount = titles.filter(row => row.earned).length;

    const intro = [
        makeElement("p", "hint",
            "Catch every fish at a place to earn its title. Wear one at a time - changing is free."
            + " A title only works at its own place: fish caught there sell for "
            + Math.round(config.sellBonus * 100) + "% more, and while you're fishing there boat rentals"
            + " and boats cost " + Math.round(config.boatRentalDiscount * 100) + "% less.")
    ];

    const wornLocationId = getEquippedTitleLocation(store, gameState);
    if (wornLocationId) {
        const wornLocation = findById(store, wornLocationId);
        intro.push(makeElement("p", isTitleActiveHere(store, gameState) ? "hint title-active-note" : "hint",
            isTitleActiveHere(store, gameState)
                ? "Your title is working - you're fishing at " + wornLocation.name + "."
                : "Your title only works at " + wornLocation.name + ". Travel there to use it."));
    }

    container.appendChild(makePanel("Titles (" + earnedCount + " of " + titles.length + ")", intro));
    container.appendChild(makeBox("div", "title-wall", titles.map(row => makeTitlePlacard(app, row))));
}

/**
 * Draws the whole Livewell screen: what you caught, and what you kept.
 */
function renderLivewellScreen(app, container) {
    clearChildren(container);

    const sections = [
        { name: "livewell", label: "Livewell" },
        { name: "display",  label: "Display case" },
        { name: "titles",   label: "Titles" }
    ];

    container.appendChild(makeChipRow(sections, livewellSection, function (chosenName) {
        livewellSection = chosenName;
        app.refresh();
    }));

    // The board matters most here - this is where the player decides what to
    // sell and what to hold on to.
    const bonusBoard = makeBonusBoard(app, true);
    if (bonusBoard) {
        container.appendChild(bonusBoard);
    }

    if (livewellSection === "display") {
        renderDisplaySection(app, container);
    } else if (livewellSection === "titles") {
        renderTitlesSection(app, container);
    } else {
        renderLivewellSection(app, container);
    }
}
