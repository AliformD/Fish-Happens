// ---------------------------------------------------------------------------
// view-catch-popup.js
// The card that pops up front and centre the moment something is landed,
// plus the two small pieces it shares with the Fish screen's last-catch card
// and the Livewell: how big this one is next to the biggest of its kind, and
// how many of them you have caught.
//
// Angel, 2026-09-27: a catch should be a moment the player stops and looks
// at, not a line of text under the Cast button - and the size only means
// something next to how big that species can get.
// ---------------------------------------------------------------------------

/**
 * The picture of a caught thing: the full fish art for a fish, the plain
 * icon for junk and special items (the same choice the Livewell makes).
 */
function makeCatchArt(catchable, sizeInPixels) {
    const art = makeElement("div", "catch-art");
    if (isOpenedOnCatch(catchable)) {
        // A sunken chest is drawn as the same box the reveal opens.
        const chest = makeCrateIcon(Math.round(sizeInPixels * 0.67));
        chest.svg.classList.add("crate-icon-sunken");
        art.appendChild(chest.svg);
        return art;
    }
    art.appendChild(catchable.type === "fish"
        ? makeFishArt(catchable, sizeInPixels)
        : makeSilhouette(catchable, true, Math.round(sizeInPixels * 0.67)));
    return art;
}

/**
 * "0.26 lb of a 1.50 lb max" with a bar underneath showing how far along
 * the way to the biggest of its species this one is. Null for anything with
 * no size (junk, most special items).
 */
function makeSizeGauge(catchable, sizeInPounds) {
    const range = catchable.size_lb;
    if (!range || typeof range.max !== "number" || range.max <= 0 || typeof sizeInPounds !== "number") {
        return null;
    }

    const share = sizeInPounds / range.max;
    const percent = Math.round(share * 100);
    const beatTheRecord = sizeInPounds > range.max;

    const gauge = makeElement("div", beatTheRecord ? "size-gauge size-gauge-record" : "size-gauge");

    gauge.appendChild(makeElement("div", "size-gauge-label",
        beatTheRecord
            ? "Bigger than the biggest known (" + formatWeightInPounds(range.max) + ")!"
            : formatWeightInPounds(sizeInPounds) + " of a " + formatWeightInPounds(range.max)
                + " max · " + percent + "% of the biggest"));

    const track = makeElement("div", "size-gauge-track");
    const fill = makeElement("div", "size-gauge-fill");
    fill.style.width = Math.max(2, Math.min(100, percent)) + "%";
    track.appendChild(fill);
    gauge.appendChild(track);

    return gauge;
}

/**
 * How many of this species the player has caught, ever - the number in the
 * card's bottom-right corner.
 */
function countCatchesOf(gameState, contentId) {
    const entry = getJournalEntry(gameState, contentId);
    return entry && typeof entry.count === "number" ? entry.count : 0;
}

function makeCatchCountBadge(gameState, contentId) {
    const count = countCatchesOf(gameState, contentId);
    const badge = makeElement("div", "catch-count-badge", "x" + count);
    badge.title = "You have caught " + count + " of these";
    return badge;
}

/**
 * Pops the catch up in the middle of the screen. Closes on its button, a
 * click outside it, or Space / Enter / Escape. whenClosed is optional.
 */
function showCatchPopup(app, outcome, whenClosed) {
    if (!outcome || !outcome.catchResult || (outcome.kind !== "landed" && outcome.kind !== "released")) {
        return;
    }

    const store = app.store;
    const catchResult = outcome.catchResult;
    const catchable = catchResult.catchable;
    const count = countCatchesOf(app.gameState, catchable.id);

    const overlay = makeElement("div", "catch-popup");
    const panel = makeElement("div", "catch-popup-panel catch-popup-" + catchLookRarity(catchable));

    // Flags first - the news, if there is any.
    const flags = makeElement("div", "catch-popup-flags");
    if (outcome.isFirstEver) {
        flags.appendChild(makeElement("span", "outcome-flag", "New discovery"));
    }
    if (outcome.isPersonalBest && !outcome.isFirstEver) {
        flags.appendChild(makeElement("span", "outcome-flag", "Personal best"));
    }
    if (outcome.justMasteredVenue) {
        flags.appendChild(makeElement("span", "outcome-flag", "Venue mastered - title earned!"));
    }
    // Caught outside its usual time, weather or season (Angel, 2026-10-17).
    // It never says what is usual - that is for the Journal to teach.
    if (catchResult.isOffConditionCatch) {
        flags.appendChild(makeElement("span", "outcome-flag", LUCKY_CATCH_TEXT));
    }
    if (flags.childNodes.length > 0) {
        panel.appendChild(flags);
    }

    // Gear inside (a sunken chest, a lost tackle box...) is opened the
    // moment the card is closed, with the full box-opening reveal.
    // (Angel, 2026-10-04.)
    const granted = Array.isArray(outcome.granted) ? outcome.granted : [];
    const hasSomethingInside = granted.length > 0;

    panel.appendChild(makeElement("p", "catch-popup-kicker",
        catchable.type === "junk" ? "Well, that's not a fish..."
            : hasSomethingInside ? "You hauled up" : "You caught"));

    // Light rays behind the catch, in its rarity's colour - soft for a
    // common fish, bright and turning for a rare one (facelift concept C).
    const artWrap = makeElement("div", "catch-popup-art");
    if (catchable.type !== "junk") {
        artWrap.appendChild(makeElement("div", "light-rays light-rays-on light-rays-" + catchLookRarity(catchable)));
    }
    artWrap.appendChild(makeCatchArt(catchable, 180));
    panel.appendChild(artWrap);

    panel.appendChild(makeElement("h2", "catch-popup-name", catchable.name));

    const tagRow = makeElement("div", "tag-row catch-popup-tags");
    tagRow.appendChild(makeCatchKindTag(catchable));
    if (catchable.family) {
        tagRow.appendChild(makeTag(capitaliseFirstLetter(readableId(catchable.family)), "family"));
    }
    if (catchResult.isTrophy) {
        tagRow.appendChild(makeTag("Trophy", "trophy"));
    }
    if (catchResult.isWorldRecord) {
        tagRow.appendChild(makeTag("World Record", "trophy"));
    }
    panel.appendChild(tagRow);

    // Three numbers: weight, what it sells for, and how many you have
    // caught. (Angel, 2026-09-30: the species max used to sit in the middle,
    // but the size bar underneath already shows it - the price is what you
    // want to see at a glance.)
    const stats = makeElement("div", "catch-popup-stats");
    if (typeof catchResult.sizeInPounds === "number") {
        const weightBox = makeElement("div", "catch-popup-stat");
        weightBox.appendChild(makeElement("div", "catch-popup-stat-value", formatWeightInPounds(catchResult.sizeInPounds)));
        weightBox.appendChild(makeElement("div", "catch-popup-stat-label", "Weight"));
        stats.appendChild(weightBox);
    }
    // Only something that went into the livewell has a price - one released
    // because the livewell was full was never yours to sell.
    if (outcome.storedItem) {
        const price = Math.round(computeSellPrice(store, app.gameState, outcome.storedItem).finalPrice);
        if (price > 0) {
            const priceBox = makeElement("div", "catch-popup-stat catch-popup-stat-price");
            const priceValue = makeElement("div", "catch-popup-stat-value");
            priceValue.appendChild(makeCoinIcon(18));
            priceValue.appendChild(document.createTextNode(formatMoney(price)));
            priceBox.appendChild(priceValue);
            priceBox.appendChild(makeElement("div", "catch-popup-stat-label", "Sells for"));
            priceBox.title = "What it sells for right now. Prices can change before you sell"
                + " - see the Livewell for the full breakdown.";
            stats.appendChild(priceBox);
        }
    }
    const countBox = makeElement("div", "catch-popup-stat");
    countBox.appendChild(makeElement("div", "catch-popup-stat-value", String(count)));
    countBox.appendChild(makeElement("div", "catch-popup-stat-label", "Caught so far"));
    stats.appendChild(countBox);
    panel.appendChild(stats);

    const gauge = makeSizeGauge(catchable, catchResult.sizeInPounds);
    if (gauge) {
        panel.appendChild(gauge);
    }

    if (catchable.description) {
        panel.appendChild(makeElement("p", "outcome-flavour catch-popup-flavour", catchable.description));
    }

    if (outcome.kind === "released") {
        panel.appendChild(makeElement("p", "outcome-hint",
            "Your livewell is full, so it went back in the water. It is still in your journal."));
    }

    if (hasSomethingInside) {
        panel.appendChild(makeElement("p", "outcome-hint catch-popup-inside",
            "There's something inside. Open it up!"));
    }

    const closeButton = makeButton(
        hasSomethingInside ? "Open it!" : catchable.type === "junk" ? "Ha. Okay." : "Nice!",
        "primary-button catch-popup-close", closeIt);
    panel.appendChild(closeButton);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    // A short grace period, so the tap that finished reeling in cannot also
    // shut the card before the player has seen it.
    const openedAt = Date.now();
    const graceMs = 450;

    function onKeyDown(event) {
        if (event.key !== " " && event.key !== "Enter" && event.key !== "Escape") {
            return;
        }
        event.preventDefault();
        if (event.repeat || Date.now() - openedAt < graceMs) {
            return;
        }
        closeIt();
    }

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay && Date.now() - openedAt >= graceMs) {
            closeIt();
        }
    });
    window.addEventListener("keydown", onKeyDown);

    let closed = false;
    function closeIt() {
        if (closed) {
            return;
        }
        closed = true;
        window.removeEventListener("keydown", onKeyDown);
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        if (hasSomethingInside) {
            const overflow = Array.isArray(outcome.grantOverflow) ? outcome.grantOverflow : [];
            showRevealOverlay(app, catchable.name, granted, overflow, function () {
                app.save();
                app.refresh();
                if (typeof whenClosed === "function") {
                    whenClosed();
                }
            }, { crateClass: isOpenedOnCatch(catchable) ? "crate-icon-sunken" : null });
            return;
        }
        if (typeof whenClosed === "function") {
            whenClosed();
        }
    }
}

/**
 * The calm card for one that got away (facelift concept C): the water, the
 * line hanging loose, and a plain note on what went wrong - the same words
 * the card under the Cast button keeps afterwards. Closes the same ways the
 * catch card does. whenClosed is optional.
 */
function showLostPopup(app, outcome, whenClosed) {
    if (!outcome || (outcome.kind !== "lost" && outcome.kind !== "escaped") || !outcome.failure) {
        return;
    }

    const overlay = makeElement("div", "catch-popup lost-popup");
    const panel = makeElement("div", "catch-popup-panel lost-popup-panel");

    // A small window onto the water, with the line whipping back if it
    // snapped or just hanging slack if the fish shook the hook.
    const sceneWindow = makeElement("div", "lost-popup-scene");
    const canvas = makeElement("canvas", "scene-canvas");
    canvas.setAttribute("aria-hidden", "true");
    sceneWindow.appendChild(canvas);
    panel.appendChild(sceneWindow);
    const scene = createWaterScene(canvas, { still: prefersStillWater(app) });
    scene.setLook(sceneLookFromGame(app));
    scene.setAction({ mode: "snap" });

    panel.appendChild(makeElement("h2", "catch-popup-name lost-popup-headline", outcome.failure.headline));
    panel.appendChild(makeElement("p", "lost-popup-explanation", outcome.failure.explanation));

    for (const message of (outcome.gearMessages || [])) {
        panel.appendChild(makeElement("p", "outcome-hint", message));
    }

    const closeButton = makeButton("Try again", "secondary-button catch-popup-close", closeIt);
    panel.appendChild(closeButton);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);
    window.requestAnimationFrame(function () {
        scene.start();
    });

    const openedAt = Date.now();
    const graceMs = 450;

    function onKeyDown(event) {
        if (event.key !== " " && event.key !== "Enter" && event.key !== "Escape") {
            return;
        }
        event.preventDefault();
        if (event.repeat || Date.now() - openedAt < graceMs) {
            return;
        }
        closeIt();
    }

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay && Date.now() - openedAt >= graceMs) {
            closeIt();
        }
    });
    window.addEventListener("keydown", onKeyDown);

    let closed = false;
    function closeIt() {
        if (closed) {
            return;
        }
        closed = true;
        scene.stop();
        window.removeEventListener("keydown", onKeyDown);
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        if (typeof whenClosed === "function") {
            whenClosed();
        }
    }
}

/**
 * A small message card in the catch pop-up's style, for quick heads ups like
 * a full livewell or worn-out gear (Angel, 2026-10-18).
 *
 * options: { headline, lines, primary: { label, whenPressed },
 *            secondary: { label, whenPressed } (optional), whenDismissed }
 * Enter or Space presses the primary button. Escape, or a tap outside the
 * card, dismisses it without pressing either button.
 */
function showNoticePopup(app, options) {
    const overlay = makeElement("div", "catch-popup notice-popup");
    const panel = makeElement("div", "catch-popup-panel notice-popup-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", options.headline);

    panel.appendChild(makeElement("h2", "notice-popup-headline", options.headline));
    for (const line of (options.lines || [])) {
        panel.appendChild(makeElement("p", "notice-popup-line", line));
    }

    panel.appendChild(makeButton(options.primary.label, "primary-button catch-popup-close", function () {
        closeIt(options.primary.whenPressed);
    }));
    if (options.secondary) {
        panel.appendChild(makeButton(options.secondary.label, "secondary-button catch-popup-close", function () {
            closeIt(options.secondary.whenPressed);
        }));
    }

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    // Same short grace period as the catch card, so a tap or key press that
    // was meant for whatever came before cannot answer this one by accident.
    const openedAt = Date.now();
    const graceMs = 450;

    function onKeyDown(event) {
        if (event.key !== " " && event.key !== "Enter" && event.key !== "Escape") {
            return;
        }
        event.preventDefault();
        if (event.repeat || Date.now() - openedAt < graceMs) {
            return;
        }
        closeIt(event.key === "Escape" ? options.whenDismissed : options.primary.whenPressed);
    }

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay && Date.now() - openedAt >= graceMs) {
            closeIt(options.whenDismissed);
        }
    });
    window.addEventListener("keydown", onKeyDown);

    let closed = false;
    function closeIt(then) {
        if (closed) {
            return;
        }
        closed = true;
        window.removeEventListener("keydown", onKeyDown);
        if (overlay.parentNode) {
            overlay.parentNode.removeChild(overlay);
        }
        if (typeof then === "function") {
            then();
        }
    }
}
