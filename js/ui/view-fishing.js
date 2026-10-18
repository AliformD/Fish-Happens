// ---------------------------------------------------------------------------
// view-fishing.js
// The Fish screen: where you cast, and where the result is shown.
//
// It also carries the "What's out there" panel: what the player has caught at
// this venue so far and how often, built only from their own catches, so it
// never gives away anything they have not found for themselves.
// ---------------------------------------------------------------------------

// Screen state that does not belong in the save file.
let lastOutcome = null;
let poolIsExpanded = false;
let travelIsOpen = false;

// The title of the panel that holds the map. Its fold key is built from it
// (card-fold.js), so openTravelMap uses the same words to unfold it.
const WORLD_PANEL_TITLE = "Where you're fishing";

/**
 * Takes the player straight to the map: the Fish tab, the "Where you're
 * fishing" panel unfolded with the map open, scrolled into view. The place
 * name at the top left of the screen calls this (Angel, 2026-10-15).
 */
function openTravelMap(app) {
    travelIsOpen = true;
    foldedCardKeys.delete("fish-panel:" + WORLD_PANEL_TITLE);
    app.showScreen("fish");
    const panel = byId("world-panel");
    if (panel) {
        const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
}

/**
 * The places in one tier, its gateway first - the place that unlocks the
 * rest of the tier is the first one you reach on the map and in the list.
 * The others keep their order from locations.json.
 */
function listTierPlacesGatewayFirst(store, tier) {
    const places = store.lists.locations.filter(place => place.tier === tier);
    return places.filter(place => place.gateway === true)
        .concat(places.filter(place => place.gateway !== true));
}

/**
 * Prints whatever the rod/reel/line wear, or a lost lure/rig, had to say
 * about this cast - one line per message, same treatment as baitMessage.
 */
function appendGearMessages(card, outcome) {
    for (const message of (outcome.gearMessages || [])) {
        card.appendChild(makeElement("p", "outcome-hint", message));
    }
}

/**
 * The card that shows what just happened on the last cast.
 */
function makeOutcomeCard(app, outcome) {
    if (!outcome) {
        return makeElement("div", "outcome outcome-idle",
            "Tap CAST to put a line in the water.");
    }

    if (outcome.kind === "invalid_setup") {
        const card = makeElement("div", "outcome outcome-bad");
        card.appendChild(makeElement("h3", "outcome-headline", "You can't cast yet."));
        for (const problem of outcome.setupProblems) {
            card.appendChild(makeElement("p", "outcome-line", problem));
        }

        // Owning nothing at all to fill a slot is a different problem from
        // just not having equipped what you own - the Gear screen has
        // nothing to offer in the first case, so send the player past it.
        const missing = listMissingEssentialGear(app.store, app.gameState);
        if (missing.length > 0) {
            card.appendChild(makeElement("p", "outcome-hint",
                "You don't own a " + joinWithOr(missing) + " at all. The Shop has a free"
                + " loaner for exactly this."));
            card.appendChild(makeButton("Go to the Shop", "link-button", function () {
                app.showScreen("shop");
            }));
        } else {
            card.appendChild(makeElement("p", "outcome-hint",
                "Head to the Gear screen to finish the setup."));
            card.appendChild(makeButton("Go to Gear", "link-button", function () {
                app.showScreen("gear");
            }));
        }
        return card;
    }

    // Nothing bit, or the player reeled in first. Every hint the fish that
    // swam off left behind is repeated here - that is the whole lesson of an
    // empty cast. (Roadmap 4, phase 55.)
    if (outcome.kind === "no_bite") {
        const card = makeElement("div", "outcome outcome-bad");
        const hints = outcome.hints || [];

        card.appendChild(makeElement("h3", "outcome-headline",
            outcome.reeledIn ? "You brought your line in." : "Nothing bit."));

        if (hints.length > 0) {
            for (const hint of hints) {
                card.appendChild(makeElement("p", "outcome-line outcome-hint-line", hint));
            }
            card.appendChild(makeElement("p", "outcome-hint",
                "Something was down there. Try a different bait, depth or time of day."));
        } else {
            card.appendChild(makeElement("p", "outcome-line",
                outcome.reeledIn
                    ? "Nothing had come near the bait yet."
                    : "Nothing even came near the bait."));
        }

        if (outcome.baitMessage) {
            card.appendChild(makeElement("p", "outcome-hint", outcome.baitMessage));
        }
        appendGearMessages(card, outcome);
        return card;
    }

    // Lost to the fight or the gear, or simply got away off the hook (roadmap
    // 4, phase 56) - either way it was never landed, so never seen.
    if (outcome.kind === "lost" || outcome.kind === "escaped") {
        const card = makeElement("div", "outcome outcome-bad");
        card.appendChild(makeElement("h3", "outcome-headline", outcome.failure.headline));
        card.appendChild(makeElement("p", "outcome-line", outcome.failure.explanation));
        card.appendChild(makeElement("p", "outcome-hint",
            "You never got a good look at the fish."));

        // Losing a fight is a different thing from the gear giving way, and
        // there is a setting for people who would rather not play that part.
        const wasGearFailure = outcome.failure.componentThatFailed !== undefined;
        if (outcome.kind === "lost" && !wasGearFailure && !app.gameState.settings.simplifiedFights
            && app.gameState.settings.devMode === true) {
            const link = makeButton("Fights feel too twitchy? Turn on Simplified Fights",
                "link-button", function () {
                    app.showScreen("more");
                });
            card.appendChild(link);
        }

        appendGearMessages(card, outcome);
        return card;
    }

    // Landed or released - both mean the catch was identified.
    const catchResult = outcome.catchResult;
    const catchable = catchResult.catchable;

    const toneClass = outcome.isFirstEver ? "outcome outcome-new" : "outcome outcome-good";
    const card = makeElement("div", toneClass + " outcome-with-count");

    if (catchResult.wasFallback) {
        card.appendChild(makeElement("h3", "outcome-headline", "Nothing's biting here."));
        card.appendChild(makeElement("p", "outcome-line",
            "You dragged up a " + catchable.name.toLowerCase() + " instead."));
        card.appendChild(makeElement("p", "outcome-hint",
            "Nothing in the water matches this setup right now. Change the depth, the bait,"
            + " or the time of day and try again."));
        return card;
    }

    if (outcome.isFirstEver) {
        card.appendChild(makeElement("div", "outcome-flag", "New discovery"));
    }
    if (outcome.justMasteredVenue) {
        card.appendChild(makeElement("div", "outcome-flag", "Venue mastered - title earned!"));
    }
    if (outcome.catchResult && outcome.catchResult.isOffConditionCatch) {
        card.appendChild(makeElement("div", "outcome-flag", LUCKY_CATCH_TEXT));
    }

    // The fish itself beside its name, the same picture the Livewell and
    // the journal draw (Angel, 2026-09-27).
    const top = makeElement("div", "outcome-catch-top");
    top.appendChild(makeCatchArt(catchable, 72));
    const titleBlock = makeElement("div", "outcome-catch-title");
    titleBlock.appendChild(makeElement("h3", "outcome-headline", catchable.name));
    top.appendChild(titleBlock);
    card.appendChild(top);

    const tagRow = makeElement("div", "tag-row");
    tagRow.appendChild(makeCatchKindTag(catchable));
    if (catchable.type === "fish") {
        tagRow.appendChild(makeTag("Fish", "type"));
    }
    if (catchable.family) {
        tagRow.appendChild(makeTag(capitaliseFirstLetter(readableId(catchable.family)), "family"));
    }
    if (catchResult.isTrophy) {
        tagRow.appendChild(makeTag("Trophy", "trophy"));
    }
    if (catchResult.isWorldRecord) {
        tagRow.appendChild(makeTag("World Record", "trophy"));
    }
    titleBlock.appendChild(tagRow);

    if (typeof catchResult.sizeInPounds === "number") {
        card.appendChild(makeElement("p", "outcome-size", formatWeightInPounds(catchResult.sizeInPounds)));
    }
    const sizeGauge = makeSizeGauge(catchable, catchResult.sizeInPounds);
    if (sizeGauge) {
        card.appendChild(sizeGauge);
    }

    if (catchable.description) {
        card.appendChild(makeElement("p", "outcome-flavour", catchable.description));
    }

    // How unlikely was that? A rare catch lands much harder when the game says so.
    // The cut-off is ui.rare_catch_mention_below in game_config.json, and it is
    // deliberately low - saying "1 cast in 12" about a bluegill makes the line
    // meaningless by the time something genuinely rare turns up.
    const uiConfig = (app.store.gameConfig || {}).ui || {};
    const rareEnoughToMention = typeof uiConfig.rare_catch_mention_below === "number"
        ? uiConfig.rare_catch_mention_below
        : 0.02;
    if (catchResult.chanceOfThisCatch > 0 && catchResult.chanceOfThisCatch < rareEnoughToMention) {
        const oneIn = Math.round(1 / catchResult.chanceOfThisCatch);
        card.appendChild(makeElement("p", "outcome-odds",
            "About 1 cast in " + oneIn + " with this setup."));
    }

    // What came out of a chest or a lost tackle box, as a reminder once the
    // reveal is closed.
    if (Array.isArray(outcome.granted) && outcome.granted.length > 0) {
        card.appendChild(makeElement("p", "outcome-line",
            "Inside: " + outcome.granted.map(result => result.gear.name
                + (result.isBonus ? " (bonus!)" : "")).join(", ") + "."));
    }

    if (outcome.kind === "released") {
        card.appendChild(makeElement("p", "outcome-hint",
            "Your livewell is full, so it went back in the water. It is recorded in your journal."
            + " Sell something to make room."));
    }

    if (outcome.baitMessage) {
        card.appendChild(makeElement("p", "outcome-hint", outcome.baitMessage));
    }
    appendGearMessages(card, outcome);

    // How many of these you have caught, at a glance, in the corner.
    card.appendChild(makeCatchCountBadge(app.gameState, catchable.id));

    return card;
}

/**
 * Where you are, what time it is, and what the sky is doing.
 *
 * This replaces the hand-set Conditions panel from Phases 1 and 2. All four of
 * these move on their own now - the clock after every cast, the sky when a
 * block runs out, the season every fifteen days.
 */
function makeWorldPanel(app) {
    const store = app.store;
    const gameState = app.gameState;
    const world = gameState.world;

    const location = findById(store, world.location);
    const venueMastered = isVenueMastered(store, gameState, world.location);

    const rows = [
        makeStatRow("Where", location ? location.name : "nowhere", venueMastered ? "stat-bonus" : undefined),
        makeStatRow("Time", formatClock(world.clockMinutes)
            + "  (" + capitaliseFirstLetter(world.time || "?") + ")"),
        makeStatRow("Sky", describeWeather(store, gameState)),
        makeStatRow("Season", capitaliseFirstLetter(world.season || "?")
            + ",  " + describeSeasonProgress(store, gameState)),
        makeStatRow("Day", String(world.day))
    ];

    // The way to the map, as big as "Change gear" and at the top so it is
    // the first thing seen here (Angel, 2026-10-15).
    const travelButton = makeButton(
        travelIsOpen ? "Close the map" : "Travel somewhere else",
        "secondary-button travel-button",
        function () {
            travelIsOpen = !travelIsOpen;
            app.refresh();
        }
    );
    travelButton.prepend(makeIcon("map", 20));
    travelButton.setAttribute("aria-expanded", travelIsOpen ? "true" : "false");

    const children = [travelButton];
    if (travelIsOpen) {
        children.push(makeTravelMap(app));
    }
    children.push(makeBox("div", "stat-list", rows));

    // A mastered venue's payoff is worth explaining before the player ever
    // casts, not just discovering after the fact. (Roadmap 2, phase 32.)
    if (venueMastered) {
        children.push(makeElement("p", "hint",
            "You've mastered this water. Gear never wears out here, and every catch"
            + " rolls a little bigger."));
    }
    if (isTitleActiveHere(store, gameState)) {
        children.push(makeElement("p", "hint title-active-note",
            "Wearing \"" + describeTitleName(location) + "\" - fish from here sell for more,"
            + " and boats cost less while you're here."));
    } else if (venueMastered && getEquippedTitleLocation(store, gameState) !== world.location) {
        children.push(makeElement("p", "hint",
            "You've earned this place's title. Wear it from Livewell > Titles."));
    }

    const panel = makePanel(WORLD_PANEL_TITLE, children);
    panel.id = "world-panel";
    return panel;
}

// Which boat's Sell button has been tapped once and is waiting for the
// second tap that confirms it. Cleared whenever another dock button is used.
let boatAwaitingSellConfirm = null;

/**
 * The Dock: the boats you own (get in one, head back to shore, or sell one)
 * and boat rental for far-out water here. (Angel, 2026-10-14.)
 *
 * Returns null (rendered as nothing) when this place has no far-out water and
 * you own no boats, so the panel only shows up where it's relevant.
 */
function makeBoatPanel(app) {
    const store = app.store;
    const gameState = app.gameState;
    const world = gameState.world;

    const location = findById(store, world.location);
    if (!location) {
        return null;
    }
    const farOut = Array.isArray(location.boat_only_depths) ? location.boat_only_depths : [];
    const owned = (gameState.boats || []).map(id => findById(store, id)).filter(Boolean)
        .sort((first, second) => (first.size || 0) - (second.size || 0));
    if (farOut.length === 0 && owned.length === 0) {
        return null;
    }

    const children = [];
    const boardedBoat = gameState.boardedBoat ? findById(store, gameState.boardedBoat) : null;

    // Where you are and what it gets you. The picture of the boat you're in
    // is a still one, since the fishing water is already painting.
    if (boardedBoat) {
        const picture = makeBoatPicture(app, boardedBoat);
        if (picture) {
            children.push(picture);
        }
        children.push(makeElement("p", "hint", "You're in the " + boardedBoat.name + "."
            + describeBoatReachHere(store, location, boardedBoat)));
    } else {
        children.push(makeElement("p", "hint", farOut.length > 0
            ? "You're fishing from shore. Lots of fish here only live in " + describeFarOutWater(location) + "."
            : "You're fishing from shore. Nothing here needs a boat."));
    }

    // Your boats.
    if (owned.length > 0) {
        const rows = owned.map(function (boat) {
            const row = makeElement("div", "dock-row");
            const thumbnail = makeBoatPicture(app, boat, { small: true });
            if (thumbnail) {
                row.appendChild(thumbnail);
            }
            const label = makeElement("div", "dock-boat");
            label.appendChild(makeElement("span", "gear-name", boat.name));
            label.appendChild(makeElement("span", "hint", "Size " + (boat.size || 1)));
            row.appendChild(label);

            const buttons = makeElement("div", "dock-buttons");
            if (boardedBoat && boardedBoat.id === boat.id) {
                buttons.appendChild(makeButton("Back to shore", "secondary-button", function () {
                    boatAwaitingSellConfirm = null;
                    leaveBoat(store, gameState);
                    app.save();
                    app.refresh();
                }));
            } else if (boatCanLaunchAt(boat, location)) {
                buttons.appendChild(makeButton("Get in", "primary-button", function () {
                    boatAwaitingSellConfirm = null;
                    const result = boardBoat(store, gameState, boat.id);
                    if (!result.ok) {
                        window.alert(result.message);
                        return;
                    }
                    app.save();
                    app.refresh();
                }));
            } else {
                buttons.appendChild(makeElement("span", "hint", "Too big for " + describeTierPlace(location.tier)));
            }

            const price = computeBoatSellPrice(store, boat);
            const confirming = boatAwaitingSellConfirm === boat.id;
            buttons.appendChild(makeButton(
                confirming ? "Tap again to sell for " + formatMoney(price) : "Sell",
                confirming ? "secondary-button sell-confirm" : "link-button",
                function () {
                    if (!confirming) {
                        boatAwaitingSellConfirm = boat.id;
                        app.refresh();
                        return;
                    }
                    boatAwaitingSellConfirm = null;
                    const result = sellBoat(store, gameState, boat.id);
                    if (!result.ok) {
                        window.alert(result.message);
                        app.refresh();
                        return;
                    }
                    app.save();
                    app.refresh();
                }));
            row.appendChild(buttons);
            return row;
        });
        children.push(makeBox("div", "dock-list", rows));
    }

    // Renting, for far-out water the boat you're in doesn't reach.
    const mySize = typeof world.boatSize === "number" ? world.boatSize : 0;
    const beyondMyBoat = farOut.filter(depth => mySize < findBoatSizeNeeded(location, depth));
    if (beyondMyBoat.length > 0) {
        children.push(makeRentalPart(app, location, beyondMyBoat));
    }

    return makePanel("Dock", children);
}

/**
 * "the far-out mid and deep water"
 */
function describeFarOutWater(location) {
    return "the far-out " + joinWithAnd(location.boat_only_depths) + " water";
}

function describeTierPlace(tier) {
    return { creek: "a creek", river: "a river", lake: "a lake", ocean: "the ocean" }[tier] || "here";
}

/**
 * What the boat you're in reaches here, and what it is too small for.
 */
function describeBoatReachHere(store, location, boat) {
    const farOut = Array.isArray(location.boat_only_depths) ? location.boat_only_depths : [];
    if (farOut.length === 0) {
        return " Nothing here needs a boat, but its room still comes in handy.";
    }
    const size = boat.size || 1;
    const reached = farOut.filter(depth => size >= findBoatSizeNeeded(location, depth));
    const missed = farOut.filter(depth => size < findBoatSizeNeeded(location, depth));
    let text = reached.length > 0
        ? " It gets you out to the far-out " + joinWithAnd(reached) + " water."
        : "";
    if (missed.length > 0) {
        const needed = Math.max.apply(null, missed.map(depth => findBoatSizeNeeded(location, depth)));
        const bigEnough = store.lists.boats.filter(other => (other.size || 1) >= needed)
            .sort((first, second) => (first.size || 0) - (second.size || 0))[0];
        text += " It's too small for the far-out " + joinWithAnd(missed) + " water"
            + (bigEnough ? " - that needs the " + bigEnough.name + " or bigger." : ".");
    }
    return text;
}

/**
 * The rental part of the Dock: rent, already rented, or closed. depths is the
 * far-out water the boat you're in doesn't reach.
 */
function makeRentalPart(app, location, depths) {
    const store = app.store;
    const gameState = app.gameState;
    const world = gameState.world;
    const box = makeElement("div", "dock-rental");
    const water = "the far-out " + joinWithAnd(depths) + " water";

    if (isBoatRentalActive(world, location.id)) {
        box.appendChild(makeElement("p", "hint", "Boat rented - any rod reaches " + water + " here until dawn tomorrow."));
        return box;
    }
    if (typeof location.boat_rental_cost !== "number") {
        return box;
    }

    const boatConfig = store.gameConfig.boats || {};
    const rentableBands = Array.isArray(boatConfig.rentable_time_bands) ? boatConfig.rentable_time_bands : [];
    if (!rentableBands.includes(world.time)) {
        box.appendChild(makeElement("p", "hint",
            "The rental dock is closed right now. It opens during "
            + rentableBands.map(capitaliseFirstLetter).join(" or ") + "."));
        return box;
    }

    const rental = computeBoatRentalCost(store, gameState, location);
    const cost = rental.cost;
    const canAfford = gameState.money >= cost;

    box.appendChild(makeElement("p", "hint", "Rent a boat to get out to " + water
        + " here. Any rod can fish it until dawn tomorrow, and some fish only live out there."));
    if (rental.discounted) {
        box.appendChild(makeElement("p", "hint title-discount-note",
            "Your title takes " + formatMoney(rental.fullCost - rental.cost) + " off."));
    }
    box.appendChild(makeButton(
        "Rent for " + formatMoney(cost),
        canAfford ? "primary-button money-button" : "secondary-button",
        function () {
            const result = rentBoat(store, gameState);
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            app.save();
            app.refresh();
        }));
    if (!canAfford) {
        box.appendChild(makeElement("p", "hint", "You need " + formatMoney(cost - gameState.money) + " more."));
    }
    return box;
}

/**
 * One place on the travel list: its stats, and whatever action is available
 * for it right now - nothing (you are already there), a "Fish here" that now
 * carries a real travel fee, or an unlock purchase.
 */
function makeTravelCard(app, location) {
    const store = app.store;
    const gameState = app.gameState;

    const isHere = location.id === gameState.world.location;
    const isOpen = isLocationUnlocked(store, gameState, location.id);

    const card = makeElement("div", "travel-card" + (isHere ? " travel-here" : ""));
    card.id = "travel-" + location.id;

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", location.name));
    if (isHere) {
        heading.appendChild(makeTag("You are here", "here"));
    }
    card.appendChild(heading);

    if (location.description) {
        card.appendChild(makeElement("p", "gear-flavour", location.description));
    }

    const depths = Array.isArray(location.available_depths)
        ? location.available_depths.map(capitaliseFirstLetter).join(", ")
        : "unknown";
    const statRows = [
        makeStatRow("Water", capitaliseFirstLetter(readableId(location.water_type || "?"))),
        makeStatRow("Depths", depths)
    ];

    if (isHere) {
        // Nothing to do - you are already standing on it.
        card.appendChild(makeBox("div", "stat-list", statRows));
    } else if (isOpen) {
        const fee = computeTravelFee(store, gameState, location);
        const canAfford = gameState.money >= fee;

        statRows.push(makeStatRow("Travel fee", fee > 0 ? formatMoney(fee) : "Free"));
        card.appendChild(makeBox("div", "stat-list", statRows));

        card.appendChild(makeButton(
            fee > 0 ? "Travel here for " + formatMoney(fee) : "Fish here",
            canAfford ? (fee > 0 ? "primary-button money-button" : "primary-button") : "secondary-button",
            function () {
                const result = travelToLocation(store, gameState, location.id);
                if (!result.ok) {
                    window.alert(result.message);
                    return;
                }
                travelIsOpen = false;
                app.save();
                app.refresh();
            }));

        if (!canAfford) {
            card.appendChild(makeElement("p", "hint",
                "You need " + formatMoney(fee - gameState.money) + " more."));
        }
    } else {
        card.appendChild(makeBox("div", "stat-list", statRows));

        const cost = typeof location.unlock_cost === "number" ? location.unlock_cost : 0;
        const blocker = findUnlockBlocker(store, gameState, location);
        const canAfford = gameState.money >= cost;

        if (location.gateway === true) {
            card.appendChild(makeElement("p", "hint",
                "The way into the " + location.tier + " tier. Unlocking it opens up the other "
                + location.tier + " spots."));
        }

        const unlockButton = makeButton(
            "Unlock for " + formatMoney(cost),
            canAfford && !blocker ? "primary-button money-button" : "secondary-button",
            function () {
                const result = unlockLocation(store, gameState, location.id);
                if (result.ok) {
                    const travelResult = travelToLocation(store, gameState, location.id);
                    if (!travelResult.ok) {
                        window.alert(travelResult.message);
                    } else {
                        travelIsOpen = false;
                    }
                } else {
                    window.alert(result.message);
                }
                app.save();
                app.refresh();
            });

        card.appendChild(unlockButton);

        if (blocker) {
            card.appendChild(makeElement("p", "hint", "Unlock " + blocker.name + " first."));
        } else if (!canAfford) {
            card.appendChild(makeElement("p", "hint",
                "You need " + formatMoney(cost - gameState.money) + " more."));
        }
    }

    return card;
}

/**
 * How heavy a fish the rod can land, and how small a bite it can feel -
 * "0.5 to 12 lb". The line and the rod both have a limit, so seeing them
 * side by side is how you spot a setup where one is much weaker than the
 * other.
 */
function describeRodWeightRange(rod) {
    if (!rod || typeof rod.max_fish_lb !== "number") {
        return "?";
    }
    if (typeof rod.min_fish_lb === "number" && rod.min_fish_lb > 0) {
        return rod.min_fish_lb + " to " + rod.max_fish_lb + " lb";
    }
    return "up to " + rod.max_fish_lb + " lb";
}

/**
 * A short summary of what the player is currently fishing with: the rod,
 * what's on the hook, where it reaches, and the drag slider. Every other
 * detail lives on the Gear tab (Angel, 2026-10-14: "the gear screen should
 * have all the information, the Fish tab a very brief overview").
 */
function makeSetupSummary(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState);
    const problems = findSetupProblems(gear);

    const rodRow = makeStatRow("Rod", gear.rod ? gear.rod.name : "- empty -",
        gear.rod ? null : "stat-empty");
    // The name takes the colour of that exact copy's rarity, the same
    // colours the rarity tags use everywhere else.
    const rodRarity = gear.rod ? equippedGearRarity(store, app.gameState, "rod") : undefined;
    if (rodRarity) {
        rodRow.querySelector(".stat-value").classList.add("rarity-text-" + rodRarity);
    }

    const onTheHook = listModifierSources(gear).map(source => source.name);
    const rows = [
        rodRow,
        makeStatRow("On the hook", onTheHook.length > 0 ? onTheHook.join(" + ") : "- empty -",
            onTheHook.length > 0 ? null : "stat-empty")
    ];

    const children = [];

    if (problems.length > 0) {
        children.push(makeBox("div", "stat-list", rows));
        for (const problem of problems) {
            children.push(makeElement("p", "warn-line", problem));
        }
    } else {
        const location = findById(store, app.gameState.world.location);
        const fishableDepths = listFishableDepths(app.gameState.world, location);
        const reachableDepths = findReachableDepths(store, gear, fishableDepths, listBoatDepths(app.gameState.world, location));
        rows.push(makeStatRow("Can reach", reachableDepths.length > 0
            ? reachableDepths.map(d => capitaliseFirstLetter(d)).join(", ")
            : "nowhere at this location"));
        children.push(makeBox("div", "stat-list", rows));

        // Kept here as well as on the Gear tab: it costs you fish on this
        // very cast, so it should not hide a tab away.
        const outclassedWarning = describeOutclassedGear(store, gear, app.gameState.world.location);
        if (outclassedWarning !== null) {
            children.push(makeElement("p", "warn-line", outclassedWarning));
        }
        children.push(makeDragControl(app, gear, true));
    }

    children.push(makeButton("Change gear", "secondary-button", function () {
        app.showScreen("gear");
    }));

    return makePanel("Your setup", children);
}

/**
 * A warning when the rod, reel or line was built for smaller water than this
 * venue, or null when nothing is. Fish get away from gear like that - see
 * computeOutclassedGear in js/game/cast.js.
 */
function describeOutclassedGear(store, gear, locationId) {
    const outclassed = computeOutclassedGear(store, gear, locationId);
    if (outclassed.chance <= 0) {
        return null;
    }

    const names = outclassed.pieces.map(piece => nameGearPiece(piece) + " (" + piece.item.tier + ")");
    const list = names.length === 1
        ? names[0]
        : names.slice(0, names.length - 1).join(", ") + " and " + names[names.length - 1];

    return "Your " + list + (names.length === 1 ? " isn't" : " aren't") + " built for "
        + outclassed.venueTier + " water. About " + Math.round(outclassed.chance * 100)
        + "% of fish here will get away. " + capitaliseFirstLetter(outclassed.venueTier)
        + " gear won't lose fish like this.";
}

/**
 * The drag setting for the equipped reel: a slider from light to heavy, the
 * pounds it stands for, and a warning when it is set heavier than the line.
 * Kept on the reel copy itself, so every reel remembers its own. Set before
 * the cast - the fight reads it. (Roadmap 4, phase 58.)
 */
function makeDragControl(app, gear, brief) {
    const store = app.store;
    const gameState = app.gameState;

    const maxDragLb = computeMaxDragLb(store, gear);
    const lineLb = computeEffectiveLineStrength(gear);
    const minPercent = Math.round(((store.gameConfig.fight || {}).min_drag_fraction || 0.1) * 100);

    const wrap = makeElement("div", "drag-control");

    const heading = makeElement("div", "drag-heading");
    heading.appendChild(makeElement("span", "stat-label", "Drag"));
    const readout = makeElement("span", "drag-readout", "");
    heading.appendChild(readout);
    wrap.appendChild(heading);

    const slider = makeElement("input", "volume-slider drag-slider");
    slider.type = "range";
    slider.min = String(minPercent);
    slider.max = "100";
    slider.step = "5";
    slider.value = String(Math.round(getDragFraction(store, gameState) * 100));
    slider.setAttribute("aria-label", "Drag setting");

    const ends = makeElement("div", "drag-ends");
    ends.appendChild(makeElement("span", null, "Light"));
    ends.appendChild(makeElement("span", null, "Heavy"));

    const warning = makeElement("p", "warn-line drag-warning", "");

    function showSetting() {
        const dragLb = (Number(slider.value) / 100) * maxDragLb;
        readout.textContent = dragLb.toFixed(1) + " lb of " + maxDragLb.toFixed(1) + " lb";
        const tooHeavy = lineLb > 0 && dragLb > lineLb;
        warning.textContent = tooHeavy
            ? "Heavier than your " + lineLb + "lb line - a hard run could snap it."
            : "";
        warning.style.display = tooHeavy ? "" : "none";
    }

    slider.addEventListener("input", showSetting);
    slider.addEventListener("change", function () {
        setDragFraction(store, gameState, Number(slider.value) / 100);
        app.save();
    });
    showSetting();

    wrap.appendChild(slider);
    wrap.appendChild(ends);
    wrap.appendChild(warning);
    // The longer explanation lives on the Gear tab; the Fish tab keeps just
    // the slider (brief).
    if (!brief) {
        wrap.appendChild(makeElement("p", "hint",
            "Heavy drag tires a fish fast but narrows the green band. Light drag is forgiving,"
            + " but fish run more - and it's how you land one heavier than your line."));
    }

    return wrap;
}

/**
 * A warning about the current setup at this venue, or null when there is
 * nothing to warn about. Only ever talks about the gear - never names a
 * single thing in the water, so it gives nothing away.
 */
function describeSetupReachProblem(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState);

    // An unfinished setup is already spelled out in the "Your setup" panel.
    if (findSetupProblems(gear).length > 0) {
        return null;
    }

    const location = findById(store, app.gameState.world.location);
    const fishableDepths = listFishableDepths(app.gameState.world, location);
    const reachableDepths = findReachableDepths(store, gear, fishableDepths, listBoatDepths(app.gameState.world, location));

    if (reachableDepths.length === 0) {
        const boatOnly = (location && Array.isArray(location.boat_only_depths)) ? location.boat_only_depths : [];
        const everythingIsBoatGated = boatOnly.length > 0
            && Array.isArray(location.available_depths)
            && location.available_depths.every(depth => boatOnly.includes(depth));

        return everythingIsBoatGated
            ? "Nothing here is reachable without a boat. Rent one below to fish this water."
            : "This rod cannot reach any of the water here. Try another location or another rod.";
    }

    // A full copy of the world (see the same fix in cast.js's beginCast) so
    // buildConditionSet's own depth re-check still sees boatRental and day.
    // Junk does not count: it turns up now and then whatever the setup.
    const anythingBites = reachableDepths.some(function (depthName) {
        const previewWorld = Object.assign({}, app.gameState.world, { depth: depthName });
        return previewPool(store, gear, previewWorld, false).weighted
            .some(item => item.catchable.type !== "junk");
    });

    return anythingBites
        ? null
        : "Nothing in the water matches this setup, so nothing will bite. Try another bait, depth or place.";
}

/**
 * "What's out there": what YOU have pulled out of this water, and how often.
 *
 * Built only from your own catches here, so a new venue starts empty and
 * fills in as you fish it - it never lists something you have not caught.
 * The percentage is that thing's share of everything you have landed here.
 * The corner count says how much of this venue you have seen, out of
 * everything (fish, junk and special items) that can turn up here.
 */
function makePoolPanel(app) {
    const store = app.store;
    const locationId = app.gameState.world.location;
    const location = findById(store, locationId);
    const placeName = location ? location.name : "this venue";

    const history = computeCatchHistoryAtLocation(store, app.gameState, locationId);
    const possibleHere = listCatchablesAtLocation(store, locationId).length;

    const panel = makePanel(null, []);

    const titleRow = makeElement("div", "panel-title-row");
    titleRow.appendChild(makeElement("h2", "panel-title", "What's out there"));
    titleRow.appendChild(makeElement("span", "panel-corner-count",
        "Unique catches: " + history.rows.length + " of " + possibleHere));
    panel.appendChild(titleRow);

    const reachProblem = describeSetupReachProblem(app);
    if (reachProblem) {
        panel.appendChild(makeElement("p", "warn-line", reachProblem));
    }

    if (history.rows.length === 0) {
        panel.appendChild(makeElement("p", "hint",
            "Nothing caught here yet. Whatever you land at " + placeName + " will show up here."));
        return panel;
    }

    const visibleCount = poolIsExpanded ? history.rows.length : Math.min(8, history.rows.length);
    const widestShare = history.rows[0].share;
    const rows = [];

    for (let index = 0; index < visibleCount; index++) {
        const item = history.rows[index];
        const percent = item.share * 100;

        const row = makeElement("div", "pool-row");

        row.appendChild(makeElement("span", "pool-name",
            item.catchable.name + "  \u00D7" + item.count));
        row.appendChild(makeCatchKindTag(item.catchable));
        row.appendChild(makeElement("span", "pool-percent",
            percent >= 1 ? percent.toFixed(1) + "%" : percent.toFixed(2) + "%"));

        // A bar makes the long tail of rare things visible at a glance.
        const barTrack = makeElement("div", "pool-bar-track");
        const barFill = makeElement("div", "pool-bar-fill");
        barFill.style.width = Math.max(1, (item.share / widestShare) * 100) + "%";
        barTrack.appendChild(barFill);
        row.appendChild(barTrack);

        rows.push(row);
    }

    panel.appendChild(makeBox("div", "pool-list", rows));

    if (history.rows.length > 8) {
        panel.appendChild(makeButton(
            poolIsExpanded ? "Show fewer" : "Show all " + history.rows.length,
            "link-button",
            function () {
                poolIsExpanded = !poolIsExpanded;
                app.refresh();
            }
        ));
    }

    panel.appendChild(makeElement("p", "hint",
        "Based on your " + history.totalCatches
        + (history.totalCatches === 1 ? " catch" : " catches") + " here."));

    return panel;
}

function makeActivityPanel(app) {
    const events = app.gameState.recentEvents || [];

    if (events.length === 0) {
        return null;
    }

    const rows = events.slice(0, 8).map(function (event) {
        return makeElement("div", "log-row log-" + event.tone, event.text);
    });

    return makePanel("Recent", [makeBox("div", "log-list", rows)]);
}

/**
 * "Dusk is here", "the rain has started", "summer has arrived".
 *
 * Time moves whether or not anything is biting, so these are worth saying out
 * loud - a changed sky means a changed pool of fish.
 */
function makeWorldChangeNotes(outcome) {
    if (!outcome || !Array.isArray(outcome.worldChanges) || outcome.worldChanges.length === 0) {
        return null;
    }

    const lines = outcome.worldChanges.map(function (change) {
        return makeElement("div", "world-change world-change-" + change.kind, change.text);
    });

    return makeBox("div", "world-change-list", lines);
}

/**
 * The sound for a successful catch: a base sound every landed or released
 * catch gets, with a personal-best and/or a trophy flourish layered on top
 * of it - never replacing it. A catch can be both at once, and both play.
 * (Design spec section 14, item 3.) Every other outcome (a miss, a lost
 * fight, a gear failure) already has its sound triggered the moment it
 * happens, inside the minigame itself - this only covers success.
 */
function playCatchSounds(app, outcome) {
    if (outcome.kind !== "landed" && outcome.kind !== "released") {
        return;
    }

    playSound(app, "catch_landed");

    if (outcome.isPersonalBest) {
        playSound(app, "personal_best");
    }
    if (outcome.catchResult && outcome.catchResult.isTrophy) {
        playSound(app, "trophy");
    }
}

/**
 * Gives a time-band change (dawn turning into day, and so on) the
 * "unmistakable" treatment the roadmap asks for: a banner near the top of
 * the screen, and a one-shot entrance on the header's icon the moment it
 * redraws with the new band. (Design spec section 14, item 2.)
 *
 * outcome.worldChanges already carries a "time" entry when the band just
 * changed - this is the same list the outcome card's own inline note reads,
 * just given a bigger stage here.
 */
function announceTimeBandChange(app, outcome) {
    if (!outcome || !Array.isArray(outcome.worldChanges)) {
        return;
    }

    const timeChange = outcome.worldChanges.find(change => change.kind === "time");
    if (!timeChange) {
        return;
    }

    app.timeJustChanged = true;
    showTimeBandBanner(app, app.gameState.world.time, timeChange.text);
}

/**
 * Draws the whole Fish screen.
 */
// The Fish tab's living water (facelift concept B). One canvas and one scene
// for the life of the page: this screen is rebuilt from scratch after every
// cast, and reusing them means the water carries on moving through a redraw
// instead of jumping back to the start.
let fishTabScene = null;

/**
 * The picture of where you are fishing, with the Cast button floating on
 * the water. Draws the same place, time and weather the header describes.
 */
function makeSceneHero(app, castButton) {
    // A scene is made either moving or still, so a change to the Reduce
    // motion setting means building a fresh one.
    const still = prefersStillWater(app);
    if (fishTabScene && fishTabScene.still !== still) {
        fishTabScene.scene.stop();
        fishTabScene = null;
    }
    if (!fishTabScene) {
        const canvas = makeElement("canvas", "scene-canvas");
        canvas.setAttribute("aria-hidden", "true");
        fishTabScene = {
            canvas: canvas,
            still: still,
            scene: createWaterScene(canvas, {
                still: still,
                wildlife: getWildlifeConfig(app.store),
                sceneTaps: getSceneTapConfig(app.store),
                playSound: function (soundId, soundOptions) {
                    playSound(app, soundId, soundOptions);
                }
            })
        };
    }

    const hero = makeElement("div", "scene-hero");
    hero.appendChild(fishTabScene.canvas);
    fishTabScene.scene.setLook(sceneLookFromGame(app));
    fishTabScene.scene.setAction({ mode: "idle" });
    // An animal asked for from the Developer tools plays as soon as the
    // Fish tab is back on screen.
    if (app.pendingWildlife) {
        fishTabScene.scene.showWildlife(app.pendingWildlife);
        app.pendingWildlife = null;
    }

    const castDock = makeElement("div", "scene-cast-dock");
    castDock.appendChild(castButton);
    hero.appendChild(castDock);

    const walkRound = makeBoatSidePicker(app);
    if (walkRound) {
        hero.appendChild(walkRound);
    }

    // Started on the next frame, once the canvas is on the page and has a
    // size to paint at.
    window.requestAnimationFrame(function () {
        fishTabScene.scene.start();
    });
    return hero;
}

/**
 * On a boat with more than one side to fish from (the yacht; boats.json
 * "views"), arrows on the water to walk round it, and the name of the side
 * you're on. Only a look: the fish are the same from every side. Null on
 * any other boat or the shore.
 */
function makeBoatSidePicker(app) {
    const here = findBoatView(app.store, app.gameState);
    if (!here.boat || here.views.length < 2) {
        return null;
    }
    function walk(step) {
        const result = turnBoatView(app.store, app.gameState, step);
        if (result.ok) {
            playSound(app, "ui_tick");
            app.save();
            app.refresh();
        }
    }
    const left = makeButton("\u2039", "boat-side-arrow boat-side-left", function () { walk(-1); });
    left.setAttribute("aria-label", "Walk round the boat to the left");
    const right = makeButton("\u203a", "boat-side-arrow boat-side-right", function () { walk(1); });
    right.setAttribute("aria-label", "Walk round the boat to the right");
    const name = makeElement("div", "boat-side-name", BOAT_VIEW_NAMES[here.view] || "");
    return makeBox("div", "boat-side-picker", [left, name, right]);
}

// True once the player has said "Keep fishing" to the full livewell message,
// so it is not asked again on every cast. It resets as soon as the livewell
// has room again.
let keepFishingWhileFull = false;

/**
 * Asks before a cast when the livewell is already full, since anything
 * caught would only go back in the water (Angel, 2026-10-18). "Sell first"
 * goes to the Livewell; "Keep fishing" casts anyway.
 */
function showLivewellFullPrompt(app, castAnyway) {
    showNoticePopup(app, {
        headline: "Your livewell is full",
        lines: ["Anything you catch now will have to go back in the water. Want to sell some fish first?"],
        primary: { label: "Sell first", whenPressed: function () { app.showScreen("livewell"); } },
        secondary: {
            label: "Keep fishing",
            whenPressed: function () {
                keepFishingWhileFull = true;
                castAnyway();
            }
        }
    });
}

/**
 * The rod, reel and line on the rod right now, with how much condition each
 * has left - taken just before a cast so it can be compared afterwards.
 */
function snapshotWornGear(app) {
    const store = app.store;
    const gameState = app.gameState;
    const snapshot = [];
    for (const slotName of WEARABLE_SLOTS) {
        const instanceId = gameState.equippedSetup[slotName];
        const instance = instanceId ? gameState.inventory.gear.find(item => item.instanceId === instanceId) : null;
        const entry = instance ? findById(store, instance.contentId) : null;
        if (entry) {
            snapshot.push({
                slotName: slotName,
                instanceId: instanceId,
                name: entry.name,
                fraction: describeConditionFraction(store, instance, entry).fraction
            });
        }
    }
    return snapshot;
}

/**
 * What changed for the gear in a before-cast snapshot: pieces that wore out
 * completely, and pieces that just dropped to durability.low_notice_fraction
 * (10%) or below. A piece only crosses that line once, so the warning shows
 * once per piece - again only if it is repaired and wears down again.
 */
function findGearNotices(app, before) {
    const store = app.store;
    const config = store.gameConfig.durability || {};
    const lowFraction = typeof config.low_notice_fraction === "number" ? config.low_notice_fraction : 0.1;
    const notices = { wornOut: [], low: [] };

    for (const piece of before) {
        const instance = app.gameState.inventory.gear.find(item => item.instanceId === piece.instanceId);
        if (!instance) {
            notices.wornOut.push(piece);
            continue;
        }
        const entry = findById(store, instance.contentId);
        const fraction = describeConditionFraction(store, instance, entry).fraction;
        if (piece.fraction > lowFraction && fraction <= lowFraction) {
            notices.low.push({ slotName: piece.slotName, name: piece.name, fraction: fraction });
        }
    }
    return notices;
}

/**
 * Tells the player when a rod, reel or line wore out on the last cast, or is
 * nearly worn out (Angel, 2026-10-18). Does nothing when neither happened.
 */
function showGearNotice(app, notices) {
    if (notices.wornOut.length === 0 && notices.low.length === 0) {
        return;
    }

    const lines = [];
    for (const piece of notices.wornOut) {
        lines.push("Your " + piece.name + " wore out and is gone. Put a new " + piece.slotName
            + " on before your next cast.");
    }
    for (const piece of notices.low) {
        lines.push("Your " + piece.name + " is almost worn out (" + Math.max(1, Math.floor(piece.fraction * 100))
            + "% left). Swap it for another " + piece.slotName + " or repair it soon.");
    }

    showNoticePopup(app, {
        headline: notices.wornOut.length > 0
            ? "Time to replace your " + joinWithAnd(notices.wornOut.map(piece => piece.slotName))
            : "Your gear is wearing out",
        lines: lines,
        primary: { label: "Go to Gear", whenPressed: function () { app.showScreen("gear"); } },
        secondary: { label: "OK", whenPressed: null }
    });
}

function renderFishingScreen(app, container) {
    clearChildren(container);

    function cast() {
        const gearBefore = snapshotWornGear(app);

        // The minigame takes over the screen and hands the outcome back when
        // the cast is finished, one way or another. (Design spec section 6.)
        startMinigame(app, function (outcome) {
            playCatchSounds(app, outcome);
            announceTimeBandChange(app, outcome);
            lastOutcome = outcome;
            app.save();
            app.refresh();

            // Worn-out or nearly worn-out gear is mentioned once any catch
            // or lost-fish card is closed, or straight away when there is none.
            const gearNotices = findGearNotices(app, gearBefore);
            function thenGearNotice() {
                showGearNotice(app, gearNotices);
            }

            // A catch gets its moment: the card pops up front and centre,
            // and once it is closed the smaller card under the Cast button
            // stays as a reminder. (Angel, 2026-09-27.)
            showCatchPopup(app, outcome, thenGearNotice);
            showLostPopup(app, outcome, thenGearNotice);
            if (document.querySelector(".catch-popup") === null) {
                thenGearNotice();
            }
        });
    }

    const castButton = makeButton("CAST", "cast-button", function () {
        if (hasRoomIn(app.store, app.gameState, "livewell")) {
            keepFishingWhileFull = false;
        } else if (!keepFishingWhileFull) {
            showLivewellFullPrompt(app, cast);
            return;
        }
        cast();
    });

    container.appendChild(makeBox("div", "cast-area", [
        makeSceneHero(app, castButton),
        makeElement("p", "cast-key-hint",
            "or press " + describeKeyCode(getKeyBindings(app.gameState).primary)),
        makeOutcomeCard(app, lastOutcome),
        makeWorldChangeNotes(lastOutcome)
    ]));

    const bonusBoard = makeBonusBoard(app, false);
    if (bonusBoard) {
        container.appendChild(bonusBoard);
    }

    container.appendChild(makeSetupSummary(app));
    container.appendChild(makeWorldPanel(app));

    const boatPanel = makeBoatPanel(app);
    if (boatPanel) {
        container.appendChild(boatPanel);
    }

    container.appendChild(makePoolPanel(app));

    const activityPanel = makeActivityPanel(app);
    if (activityPanel) {
        container.appendChild(activityPanel);
    }

    // Tap any panel to fold it down to its title (js/ui/card-fold.js).
    makePanelsFoldable(container, "fish-panel:");
}
