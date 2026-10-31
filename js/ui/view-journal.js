// ---------------------------------------------------------------------------
// view-journal.js
// The Journal: what has been found, and what is still out there.
//
// The spec is blunt about this screen: without it, the random rolls read as
// noise and the loop collapses into a slot machine. It is what turns "I caught
// a thing" into "I worked out how to catch that thing".
//
// The important part is the condition history on a caught entry. It records
// where, when and on what every single catch happened, and shows it back
// plainly. After three catches of the same fish the player can see the pattern
// themselves - the game never explains it to them. (Design spec 10.)
// ---------------------------------------------------------------------------

// Screen state. None of this belongs in the save file.
let journalSection = "venues";
let journalFilter = "all";
let expandedEntryId = null;

// Which venue folders are open, by location id. Starts as null so the first
// draw can open just the venue the player is standing at; see syncOpenVenues.
let openVenueIds = null;
let lastJournalLocationId = null;

// What is typed in the Venues search box, and which folders were open before
// the player started typing - put back the moment the box is cleared, so a
// quick search does not leave every folder hanging open.
let journalSearch = "";
let openVenueIdsBeforeSearch = null;
const ANYWHERE_SECTION_KEY = "__anywhere__";

// Junk and treasure have one folder of their own at the very bottom of the
// Journal, not a copy in every venue's folder (Angel, 2026-10-18).
const JUNK_SECTION_KEY = "__junk_and_treasure__";

// How the cards inside each venue are ordered: "default", "rarity" or "name"
// (js/ui/card-fold.js). Not saved, like the filter chips.
let journalSort = "default";

/**
 * Turns one recorded set of conditions into a readable sentence.
 */
function describeConditionRow(conditionRow) {
    const parts = [];

    if (conditionRow.location) { parts.push(readableId(conditionRow.location)); }
    if (conditionRow.depth)    { parts.push(conditionRow.depth + " water"); }
    if (conditionRow.time)     { parts.push("at " + conditionRow.time); }
    if (conditionRow.weather)  { parts.push("in " + conditionRow.weather); }
    if (conditionRow.season)   { parts.push("during " + conditionRow.season); }

    let sentence = parts.join(", ");

    if (Array.isArray(conditionRow.tags) && conditionRow.tags.length > 0) {
        sentence += " - on " + conditionRow.tags.join(", ");
    }
    if (conditionRow.timesSeen > 1) {
        sentence += " (x" + conditionRow.timesSeen + ")";
    }

    return sentence;
}

/**
 * Everything the player can currently reach, across every depth their rod can
 * manage. Used by the "catchable now" filter, which is what closes the loop
 * between this screen and the Gear screen. (Design spec 10.)
 */
function findCatchableRightNow(app) {
    const store = app.store;
    const gear = resolveSetupGear(store, app.gameState);

    if (findSetupProblems(gear).length > 0) {
        return null;
    }

    const location = findById(store, app.gameState.world.location);
    const fishableDepths = listFishableDepths(app.gameState.world, location);
    const reachableDepths = findReachableDepths(store, gear, fishableDepths, listBoatDepths(app.gameState.world, location));

    const reachableIds = [];

    for (const depthName of reachableDepths) {
        const previewWorld = Object.assign({}, app.gameState.world, { depth: depthName });
        for (const item of previewPool(store, gear, previewWorld, false).weighted) {
            if (!reachableIds.includes(item.catchable.id)) {
                reachableIds.push(item.catchable.id);
            }
        }
    }

    return reachableIds;
}

/**
 * The headline block: the biggest one you have ever landed, with the date
 * and place, a size bar against what the species can grow to, and a flag
 * when the record was set on today's date. Only fish art gets this - junk
 * and special items have no "biggest" worth making a fuss over the same
 * way. Returns null when there is nothing recorded yet to show.
 */
function makeBiggestCatchBlock(app, catchable, journalEntry) {
    if (journalEntry.biggestLb === null) {
        return null;
    }

    const children = [];

    const headline = makeElement("div", "journal-biggest");
    headline.appendChild(makeElement("span", "journal-biggest-label", "Biggest"));
    headline.appendChild(makeElement("span", "big-number journal-biggest-value",
        formatWeightInPounds(journalEntry.biggestLb)));

    // A repeat catch that just beat the old number, the same day it happened -
    // a first-ever catch is not "beating" anything, so it does not qualify.
    const isRecentRecord = journalEntry.count > 1
        && journalEntry.biggestCaughtDay === app.gameState.world.day;
    if (isRecentRecord) {
        headline.appendChild(makeElement("span", "journal-record-flag", "New record today"));
    }
    children.push(headline);

    // The date and place, when known. An entry from before this was tracked
    // has biggestCaughtDay as undefined rather than null - fillInMissingFields
    // only backfills top-level and one-level-deep fields, not into a journal
    // entry that already existed - so this checks the type rather than
    // comparing against null, and simply omits the line either way rather
    // than showing a made-up answer.
    if (typeof journalEntry.biggestCaughtDay === "number") {
        const location = journalEntry.biggestCaughtLocation
            ? findById(app.store, journalEntry.biggestCaughtLocation)
            : null;
        children.push(makeElement("p", "journal-biggest-when",
            "Day " + journalEntry.biggestCaughtDay + (location ? " at " + location.name : "")));
    }

    // "6.2 lb, and they get to 8" - the size bar is what turns a number into
    // a reason to go back out. Only drawn when the species actually has a
    // known maximum to compare against.
    //
    // The bar itself still maxes out at 100% width either way - there is no
    // sensible way to draw "112% of a bar" - but a catch that actually beat
    // the species' known maximum gets a different caption and colour, since
    // "they get up to X" stops being true the moment you land one heavier
    // than X. (Roadmap 2, phase 22.)
    if (catchable.size_lb && typeof catchable.size_lb.max === "number" && catchable.size_lb.max > 0) {
        const isWorldRecord = journalEntry.biggestLb > catchable.size_lb.max;
        const fraction = Math.max(0, Math.min(1, journalEntry.biggestLb / catchable.size_lb.max));

        const track = makeElement("div", "pool-bar-track journal-size-bar-track");
        const fill = makeElement("div", "pool-bar-fill journal-size-bar-fill"
            + (isWorldRecord ? " journal-size-bar-record" : ""));
        fill.style.width = (fraction * 100) + "%";
        track.appendChild(fill);
        children.push(track);

        children.push(makeElement("p", "journal-size-context",
            isWorldRecord
                ? "A world record for the species - they were only known to get up to "
                    + formatWeightInPounds(catchable.size_lb.max) + "."
                : "They get up to " + formatWeightInPounds(catchable.size_lb.max) + "."));
    }

    return makeBox("div", "journal-biggest-block", children);
}

/**
 * Real names for a perfect_setup field. The reveal order is
 * PERFECT_SETUP_REVEAL_ORDER in js/game/journal.js.
 */
const PERFECT_SETUP_FIELD_LABELS = {
    rod: "Rod", line: "Line", hook: "Bait or lure", bait: "Bait", lure: "Lure", rig: "Rig", depth: "Depth",
    time: "Time of day", weather: "Weather"
};

/**
 * One favourite setup piece as words: a bait, lure or rig by its name,
 * "Deep water", "Dusk or Night".
 */
function describeFavouritePiece(app, fieldName, value) {
    // A field can name one thing or a list where any one will do.
    return [].concat(value).map(function (rawValue) {
        if (fieldName === "depth") {
            return capitaliseFirstLetter(rawValue) + " water";
        }
        if (fieldName === "time" || fieldName === "weather") {
            return capitaliseFirstLetter(readableId(rawValue));
        }
        const referenced = findById(app.store, rawValue);
        return referenced ? referenced.name : capitaliseFirstLetter(readableId(rawValue));
    }).join(" or ");
}

/**
 * "Favourite setup" - the pieces that make this fish much more likely to
 * bite, shown a few at a time as it is caught more (5, 20 and 50 catches
 * by default), all at once when bought. Pieces not learned yet are locked
 * lines saying when they come, so the player can see there is more to
 * work towards (Angel, 2026-10-30). Null for a fish with no favourite
 * setup.
 */
function makeFavouriteSetupBlock(app, catchable) {
    const pieces = listFavouriteSetupPieces(app.store, app.gameState, catchable);
    if (pieces.length === 0) {
        return null;
    }

    const rows = pieces.map(function (piece) {
        return piece.isKnown
            ? makeStatRow(PERFECT_SETUP_FIELD_LABELS[piece.fieldName] || capitaliseFirstLetter(piece.fieldName),
                describeFavouritePiece(app, piece.fieldName, piece.value))
            : makeStatRow("? ? ?", "Learned at " + piece.unlockAt + " catches", "stat-empty");
    });

    const children = [
        makeElement("p", "journal-section-title", "Favourite setup"),
        makeElement("p", "hint", "The more of it you match, the more often it bites."),
        makeBox("div", "stat-list", rows)
    ];

    const entry = getJournalEntry(app.gameState, catchable.id);
    const count = entry ? entry.count : 0;
    const nextPiece = pieces.find(piece => !piece.isKnown);
    // Before the card is fully known, "What it needs" already says how many
    // more catches to go - one countdown on the card is enough.
    const phase = computeJournalPhase(app.store, app.gameState, catchable.id);
    if (nextPiece && entry && nextPiece.unlockAt > count && phase >= 4) {
        const catchesLeft = nextPiece.unlockAt - count;
        children.push(makeElement("p", "hint",
            "Catch it " + catchesLeft + " more " + (catchesLeft === 1 ? "time" : "times") + " to learn more."));
    }
    if (canBuyFavouriteSetup(app.store, app.gameState, catchable)) {
        children.push(makeBuyFavouriteSetupButton(app, catchable));
    }

    return makeBox("div", "journal-preferred-block", children);
}

/**
 * The button that pays to learn the rest of a fish's favourite setup, once
 * the rest of its card is known.
 */
function makeBuyFavouriteSetupButton(app, catchable) {
    const price = computeFavouriteSetupPrice(app.store, catchable);
    const canAfford = app.gameState.money >= price;
    const wrap = makeElement("div", "journal-buy");
    wrap.appendChild(makeButton("Learn its favourite setup for " + formatMoney(price),
        canAfford ? "secondary-button" : "secondary-button journal-buy-short",
        function () {
            if (!window.confirm("Pay " + formatMoney(price) + " to learn the rest of its favourite setup?")) {
                return;
            }
            const result = buyFavouriteSetup(app.store, app.gameState, catchable.id);
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            app.save();
            app.refresh();
        }));
    if (!canAfford) {
        wrap.appendChild(makeElement("p", "hint", "You need " + formatMoney(price - app.gameState.money) + " more."));
    }
    return wrap;
}

/**
 * "What it needs" - the fish's requirements (where, how deep, what bait,
 * when, what line), shown a few at a time as it is caught more, and all at
 * once at phase 4. Ones not earned yet are shown as locked lines, so the
 * player can see how much there is still to learn.
 */
function makeRequirementsBlock(app, catchable, phase, locationId) {
    const requirementRows = listFishRequirements(app.store, catchable, locationId);
    const revealedCount = countRevealedRequirements(app.store, app.gameState, catchable, requirementRows.length);

    const rows = requirementRows.map(function (row, index) {
        return index < revealedCount
            ? makeStatRow(row.label, row.value)
            : makeStatRow("? ? ?", "Not learned yet", "stat-empty");
    });

    const children = [
        makeElement("p", "journal-section-title", "What it needs"),
        makeBox("div", "stat-list", rows)
    ];

    if (phase < 4) {
        const config = getJournalCardConfig(app.store);
        const entry = getJournalEntry(app.gameState, catchable.id);
        const catchesLeft = config.fullInfoCatches - (entry ? entry.count : 0);
        if (entry && catchesLeft > 0) {
            children.push(makeElement("p", "hint",
                "Catch it " + catchesLeft + " more " + (catchesLeft === 1 ? "time" : "times")
                + " to learn all it needs."));
        }
        children.push(makeBuyInfoButton(app, catchable, 4));
    }

    return makeBox("div", "journal-preferred-block", children);
}

/**
 * The button that spends money to move a card up to targetPhase early. It
 * only buys the information - the fish is not added to your catches.
 */
function makeBuyInfoButton(app, catchable, targetPhase) {
    const price = computeJournalInfoPrice(app.store, catchable, targetPhase);
    const canAfford = app.gameState.money >= price;
    const what = targetPhase >= 4 ? "Learn everything about it"
        : targetPhase === 3 ? "Learn what it is"
        : "Ask around about it";

    const wrap = makeElement("div", "journal-buy");
    // Asking around about a fish never seen sits on every "?????" card at
    // this venue, so it is a quiet link rather than a full-width button.
    const buttonStyle = targetPhase === 2 ? "link-button" : "secondary-button";
    wrap.appendChild(makeButton(what + " for " + formatMoney(price),
        canAfford ? buttonStyle : buttonStyle + " journal-buy-short",
        function () {
            const confirmed = window.confirm(
                "Pay " + formatMoney(price) + " to fill in more of this Journal card?"
                + " You won't get the fish itself - just what it says on the card.");
            if (!confirmed) {
                return;
            }
            const result = buyJournalInfo(app.store, app.gameState, catchable.id);
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            app.save();
            app.refresh();
        }));

    if (!canAfford) {
        wrap.appendChild(makeElement("p", "hint", "You need " + formatMoney(price - app.gameState.money) + " more."));
    }
    return wrap;
}

/**
 * A card at phase 3 or 4: the real name, the art, and what it needs. Usually
 * that means it has been caught, but it can also be info the player paid for
 * without catching one - then the catch details are left off.
 */
function makeKnownCard(app, catchable, phase, locationId) {
    const journalEntry = getJournalEntry(app.gameState, catchable.id);
    const isCaught = journalEntry !== null;
    const isExpanded = expandedEntryId === catchable.id;

    const card = makeElement("div", "journal-card " + (isCaught ? "journal-caught" : "journal-bought"));

    // The fish is the hero here - real art and real room for it, not a
    // thumbnail squeezed beside the title. Family-specific anatomy is only
    // for actual fish; junk and special items keep the plain silhouette,
    // since "a boot" has no anatomy to draw. (Design spec 14, item 6b.)
    const hero = makeElement("div", "journal-hero");
    hero.appendChild(catchable.type === "fish"
        ? makeFishArt(catchable, 160)
        : makeSilhouette(catchable, true, 96));
    card.appendChild(hero);

    const heading = makeElement("div", "gear-heading journal-heading-centred");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeCatchKindTag(catchable));

    // How familiar the player is with this species, purely from how many
    // times it has been caught. (Roadmap 2, phase 30.)
    if (isCaught) {
        const rank = computeFamiliarityRank(app.store, journalEntry.count);
        if (rank.name) {
            heading.appendChild(makeTag(rank.name, "rank"));
        }
    }
    if (catchable.type === "fish" && phase >= 4) {
        heading.appendChild(makeTag("Fully known", "here"));
    }

    card.appendChild(heading);

    if (catchable.family) {
        card.appendChild(makeElement("div", "journal-family journal-family-centred",
            capitaliseFirstLetter(readableId(catchable.family))));
    }

    if (isCaught) {
        const biggestBlock = makeBiggestCatchBlock(app, catchable, journalEntry);
        if (biggestBlock) {
            card.appendChild(biggestBlock);
        }
        card.appendChild(makeElement("div", "journal-quickstats",
            journalEntry.count + (journalEntry.count === 1 ? " catch" : " catches")));
    } else {
        card.appendChild(makeElement("div", "journal-quickstats", "Not caught yet - you paid to learn about it"));
        if (catchable.size_lb && typeof catchable.size_lb.max === "number") {
            card.appendChild(makeElement("p", "journal-size-context",
                "They get up to " + formatWeightInPounds(catchable.size_lb.max) + "."));
        }
    }

    if (catchable.description) {
        card.appendChild(makeElement("p", "gear-flavour", catchable.description));
    }

    if (isCaught) {
        const firstLocationId = findFirstCaughtLocation(app.gameState, catchable.id);
        const firstLocation = firstLocationId ? findById(app.store, firstLocationId) : null;
        // How many have been caught is already in the line under the name.
        const statRows = [
            makeStatRow("First found", "Day " + journalEntry.firstCaughtDay
                + (firstLocation ? " at " + firstLocation.name : ""))
        ];
        // Junk and treasure live in their own folder, not under a place, so
        // the card says every place it has turned up.
        if (catchable.type !== "fish") {
            const placeNames = listPlacesCaughtAt(app.gameState, catchable.id)
                .map(placeId => (findById(app.store, placeId) || { name: readableId(placeId) }).name);
            if (placeNames.length > 0) {
                statRows.push(makeStatRow("Found at", placeNames.join(", ")));
            }
        }
        card.appendChild(makeBox("div", "stat-list", statRows));
    }

    // Junk and special items have nothing to work out - only fish get the
    // "what it needs" block.
    if (catchable.type === "fish") {
        card.appendChild(makeRequirementsBlock(app, catchable, phase, locationId));
    }

    if (isCaught || hasBoughtFavouriteSetup(app.gameState, catchable.id)) {
        const favouriteSetupBlock = makeFavouriteSetupBlock(app, catchable);
        if (favouriteSetupBlock) {
            card.appendChild(favouriteSetupBlock);
        }
    }

    if (isCaught) {

        card.appendChild(makeButton(
            isExpanded ? "Hide the catch log" : "Catch log (" + journalEntry.conditionsSeen.length + ")",
            "link-button",
            function () {
                expandedEntryId = isExpanded ? null : catchable.id;
                app.refresh();
            }
        ));

        if (isExpanded) {
            card.appendChild(makeElement("p", "hint",
                "Every catch, exactly as it happened."));
            const conditionRows = journalEntry.conditionsSeen.map(function (conditionRow) {
                return makeElement("div", "condition-row", describeConditionRow(conditionRow));
            });
            card.appendChild(makeBox("div", "condition-list", conditionRows));
        }
    }

    return card;
}

/**
 * A phase 2 card: a fish that turned its nose up at your bait, or got away
 * on the line. You never saw it properly, so the name is jumbled up and the
 * shape stays dark - but the hints it left are written down here.
 */
function makeGlimpsedCard(app, catchable, locationId) {
    // A card bought up from "?????" has no glimpse behind it - only the
    // rumours that were paid for (Angel, 2026-10-01).
    const record = (app.gameState.glimpsed || {})[catchable.id] || null;
    const card = makeElement("div", "journal-card journal-glimpsed");

    const top = makeElement("div", "journal-top");
    top.appendChild(makeSilhouette(catchable, false, 76));

    const titleBlock = makeElement("div", "journal-title");
    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name gear-name-anagram", makeNameAnagram(catchable)));
    heading.appendChild(makeTag("Spotted", "type"));
    titleBlock.appendChild(heading);

    titleBlock.appendChild(makeElement("div", "journal-quickstats", record
        ? "Spotted " + record.count + (record.count === 1 ? " time" : " times") + ", never landed"
        : "Never seen - you asked around the dock about it"));
    top.appendChild(titleBlock);
    card.appendChild(top);

    const lastPlace = record && record.lastLocation ? findById(app.store, record.lastLocation) : null;
    if (lastPlace) {
        card.appendChild(makeElement("p", "hint",
            "Last seen at " + lastPlace.name + (record.lastTime ? ", at " + record.lastTime : "") + "."));
    }

    const hints = (record && Array.isArray(record.hints) ? record.hints : []).slice();
    if ((app.gameState.journalInfoBought || {})[catchable.id] >= 2) {
        for (const rumour of listJournalRumours(catchable, locationId)) {
            hints.push(rumour);
        }
    }
    if (hints.length > 0) {
        const hintRows = hints.map(hint => makeElement("p", "journal-glimpse-hint", hint));
        card.appendChild(makeBox("div", "journal-glimpse-hints", hintRows));
    }

    card.appendChild(makeElement("p", "hint",
        "The name is jumbled up until you catch one. Unscramble it if you can."));
    card.appendChild(makeBuyInfoButton(app, catchable, 3));

    return card;
}

/**
 * A card for something still unknown: a silhouette and a locked name. Which
 * venue's section it sits in is the clue - the rest is up to catching it.
 * Stays family-blind like every uncaught entry does; only a catch earns
 * that. (Roadmap 2, phase 21.)
 */
function makeUnknownCard(app, catchable) {
    const card = makeElement("div", "journal-card journal-unknown");

    const top = makeElement("div", "journal-top");
    top.appendChild(makeSilhouette(catchable, false, 76));

    const titleBlock = makeElement("div", "journal-title");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name gear-name-unknown", "?????"));
    // Junk and treasure say so even before they are found, so a "?????"
    // that isn't a fish never reads as a missing fish - the venue's count is
    // fish only (Angel, 2026-10-15).
    const isFish = catchable.type === "fish";
    if (!isFish) {
        heading.appendChild(makeCatchKindTag(catchable));
    }
    titleBlock.appendChild(heading);

    titleBlock.appendChild(makeElement("div", "journal-quickstats", "Not found yet"));

    top.appendChild(titleBlock);
    card.appendChild(top);

    if (!isFish) {
        card.appendChild(makeElement("p", "hint",
            "Junk and treasure turn up by luck, so there's nothing to ask about. Keep fishing."));
        return card;
    }

    // A fish that lives right where you are fishing can be asked about for a
    // price, even if it has never shown itself (Angel, 2026-10-01).
    if (canBuyJournalInfo(app.store, app.gameState, catchable).ok) {
        card.appendChild(makeBuyInfoButton(app, catchable, 2));
    } else {
        card.appendChild(makeElement("p", "hint", "Fish here to ask around about it."));
    }

    return card;
}

/**
 * The Collection tab: overall progress, and one line per family the player
 * has actually caught something from. A family with nothing caught yet is
 * left out entirely, so the list grows as you play instead of opening on a
 * wall of "0 of 2".
 */
function renderCollectionSection(app, container) {
    const completion = computeCompletion(app.store, app.gameState);

    const progressTrack = makeElement("div", "progress-track");
    const progressFill = makeElement("div", "progress-fill");
    // The bar can show a sliver for a single catch out of hundreds; the number
    // beside it carries the precise truth.
    progressFill.style.width = Math.min(100, completion.percentComplete) + "%";
    progressTrack.appendChild(progressFill);

    const familyRows = completion.byFamily
        .filter(familyRow => familyRow.caught > 0)
        .map(function (familyRow) {
            return makeStatRow(
                capitaliseFirstLetter(readableId(familyRow.familyName)),
                familyRow.caught + " of " + familyRow.total
            );
        });

    container.appendChild(makePanel("Collection", [
        makeElement("p", "big-number",
            completion.caughtCount + " of " + completion.totalCatchables
            + "  (" + completion.percentLabel + ")"),
        progressTrack,
        familyRows.length > 0
            ? makeBox("div", "stat-list", familyRows)
            : makeElement("p", "hint",
                "Nothing caught yet. Every kind of fish you land starts its own line here.")
    ]));
}

/**
 * Opens the venue the player is standing at, the first time the Journal is
 * drawn and again whenever they have travelled since. Everything else they
 * opened or closed is left exactly as they left it.
 */
function syncOpenVenues(app) {
    const hereId = app.gameState.world.location;
    if (openVenueIds === null) {
        openVenueIds = [];
    }
    if (hereId !== lastJournalLocationId) {
        lastJournalLocationId = hereId;
        if (hereId && !openVenueIds.includes(hereId)) {
            openVenueIds.push(hereId);
        }
    }
}

/**
 * The key a venue section is remembered by - the "Anywhere" group has no
 * location id of its own.
 */
function venueSectionKey(section) {
    if (section.isJunkSection) {
        return JUNK_SECTION_KEY;
    }
    return section.locationId === null ? ANYWHERE_SECTION_KEY : section.locationId;
}

/**
 * One venue's tappable header bar: arrow, name, "You are here", and how
 * many of its fish have been found. Tapping it opens or closes the venue.
 */
function makeVenueToggle(app, section, venueStats, isOpen) {
    const key = venueSectionKey(section);

    const button = makeButton("", "venue-toggle" + (isOpen ? " venue-toggle-open" : ""), function () {
        if (openVenueIds.includes(key)) {
            openVenueIds = openVenueIds.filter(id => id !== key);
        } else {
            openVenueIds.push(key);
        }
        app.refresh();
    });
    button.setAttribute("aria-expanded", isOpen ? "true" : "false");

    // A ring that fills as you find the fish here (facelift, concept A).
    if (venueStats) {
        button.appendChild(makeProgressRing(venueStats.caught, venueStats.total, 36));
    }

    const titleBlock = makeElement("span", "venue-toggle-title");
    titleBlock.appendChild(makeElement("span", "venue-toggle-arrow", isOpen ? "\u25BE" : "\u25B8"));
    titleBlock.appendChild(makeElement("span", "venue-toggle-name", section.locationName));
    if (section.locationId !== null && section.locationId === app.gameState.world.location) {
        titleBlock.appendChild(makeTag("You are here", "here"));
    }
    button.appendChild(titleBlock);

    if (venueStats) {
        const mastered = venueStats.total > 0 && venueStats.caught >= venueStats.total;
        titleBlock.appendChild(makeElement("span", "venue-toggle-count",
            venueStats.caught + " of " + venueStats.total
            + (section.isJunkSection ? " found" : " fish found")
            + (mastered ? " \u2014 Mastered" : "")));
    }

    return button;
}

/**
 * The Venues tab: the filters, then every venue as a folder that opens and
 * closes. Venues you have been to come first, then the ones you have not.
 * Each folder holds everything that can turn up there, including the things
 * found anywhere.
 */
function renderVenuesSection(app, container) {
    const store = app.store;

    // --- Filters ----------------------------------------------------------
    // The type names come from the vocabulary rather than a list written here,
    // so a new type added to game_config gets a button on its own.
    const filters = [{ name: "all", label: "All" }];

    for (const typeName of (store.vocabulary.types || [])) {
        filters.push({ name: typeName, label: capitaliseFirstLetter(typeName) });
    }
    filters.push({ name: "missing", label: "Still missing" });
    filters.push({ name: "reachable", label: "Catchable now" });

    container.appendChild(makeChipRow(filters, journalFilter, function (chosenName) {
        journalFilter = chosenName;
        app.refresh();
    }));

    // --- Search -----------------------------------------------------------
    // Typing redraws only the list underneath, not the whole screen, so the
    // box keeps its place and the keyboard stays up on a phone.
    const results = makeElement("div", "journal-results");
    container.appendChild(makeJournalSearchBox(app, results));
    container.appendChild(results);
    drawVenueResults(app, results);
}

/**
 * The search box over the Venues list: type part of a fish's name and only
 * the fish that match stay, with their venue folders opened. Only fish the
 * player has identified can be found - searching by the real name of an
 * unknown or jumbled fish would give its name away.
 */
function makeJournalSearchBox(app, results) {
    const row = makeElement("div", "journal-search");

    const field = makeElement("input", "field-input journal-search-input");
    field.type = "search";
    field.placeholder = "Search fish you've identified";
    field.value = journalSearch;
    field.setAttribute("aria-label", "Search the journal for a fish");
    field.autocomplete = "off";
    field.spellcheck = false;

    const clearButton = makeButton("\u00D7", "journal-search-clear", function () {
        setSearch("");
        field.focus();
    });
    clearButton.setAttribute("aria-label", "Clear the search");
    clearButton.hidden = journalSearch === "";

    function setSearch(text) {
        const wasSearching = journalSearch.trim() !== "";
        const isSearching = text.trim() !== "";

        if (!wasSearching && isSearching) {
            openVenueIdsBeforeSearch = (openVenueIds || []).slice();
        }
        if (wasSearching && !isSearching && openVenueIdsBeforeSearch !== null) {
            openVenueIds = openVenueIdsBeforeSearch;
            openVenueIdsBeforeSearch = null;
        }

        journalSearch = text;
        field.value = text;
        // Every new search shows its matches open, whatever was folded on
        // the last one. Cards folded before searching come back folded.
        unfoldCardsStartingWith(JOURNAL_SEARCH_FOLD_PREFIX);
        clearButton.hidden = text === "";
        clearChildren(results);
        drawVenueResults(app, results, isSearching);
    }

    field.addEventListener("input", function () {
        setSearch(field.value);
    });
    field.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && field.value !== "") {
            event.preventDefault();
            setSearch("");
        }
    });

    row.appendChild(field);
    row.appendChild(clearButton);
    return row;
}

/**
 * True when a catchable should stay in the list for the current search.
 * Nothing typed keeps everything; otherwise it has to be identified (card
 * phase 3 or more) and its name has to match.
 */
function matchesJournalSearch(app, catchable) {
    if (journalSearch.trim() === "") {
        return true;
    }
    return computeJournalPhase(app.store, app.gameState, catchable.id) >= 3
        && nameMatchesSearch(catchable.name, journalSearch);
}

/**
 * Everything under the filters and the search box: the venue folders and
 * the cards inside them. openMatches is true when the search text just
 * changed, and opens every folder that has a match in it.
 */
function drawVenueResults(app, container, openMatches) {
    const store = app.store;

    // --- Which entries to show -------------------------------------------
    let reachableIds = null;

    if (journalFilter === "reachable") {
        reachableIds = findCatchableRightNow(app);

        if (reachableIds === null) {
            container.appendChild(makePanel("Catchable now", [
                makeElement("p", "warn-line",
                    "Your setup is not finished, so nothing can be caught at all."),
                makeButton("Go and fix it", "secondary-button", function () {
                    app.showScreen("gear");
                })
            ]));
            return;
        }

        container.appendChild(makePanel("Catchable now", [
            makeElement("p", "hint",
                "Everything the rod in your hands can reach at "
                + (findById(store, app.gameState.world.location) || { name: "here" }).name
                + ", right now, at this time of day and in this weather."
                + " Change any of those and this list changes with it.")
        ]));
    }

    const entriesToShow = store.lists.catchables.filter(function (catchable) {
        if (!matchesJournalSearch(app, catchable)) {
            return false;
        }
        if (journalFilter === "all") {
            return true;
        }
        if (journalFilter === "missing") {
            return !hasBeenCaught(app.gameState, catchable.id);
        }
        if (journalFilter === "reachable") {
            return reachableIds.includes(catchable.id);
        }
        return catchable.type === journalFilter;
    });

    if (entriesToShow.length === 0) {
        container.appendChild(makeElement("p", "display-empty",
            journalSearch.trim() !== ""
                ? "No fish you've identified match \u201C" + journalSearch.trim() + "\u201D"
                    + (journalFilter === "all" ? "" : " under this filter") + "."
                : journalFilter === "reachable"
                ? "Nothing at all can bite on this setup right now."
                : "Nothing to show under this filter."));
        return;
    }

    // "Catchable now" is already scoped to one venue - the player's current
    // one - so folders on top of a single-venue list would be noise.
    if (journalFilter === "reachable") {
        const hereId = app.gameState.world.location;
        const sorted = sortForJournal(app, entriesToShow);
        container.appendChild(makeBox("div", "venue-toolbar", [
            makeJournalSortPicker(app),
            makeFoldAllButton(sorted.map(catchable => journalFoldKey(catchable, hereId)),
                { fold: "Minimize all cards", unfold: "Expand all cards" })
        ]));
        const cards = sorted.map(catchable => makeJournalCard(app, catchable, hereId));
        container.appendChild(makeBox("div", "journal-list", cards));
        return;
    }

    syncOpenVenues(app);

    // Only fish go in the venue folders. Junk and treasure go in one folder
    // of their own at the bottom, so they never get in the way of finishing
    // a place's fish (Angel, 2026-10-18).
    const sections = orderVenueSectionsForJournal(store, app.gameState,
        groupCatchablesByLocation(store, entriesToShow.filter(catchable => catchable.type === "fish"), true));
    const junkAndTreasure = entriesToShow.filter(catchable => catchable.type !== "fish");
    if (junkAndTreasure.length > 0) {
        sections.push({
            locationId: null,
            locationName: "Junk and treasure",
            catchables: junkAndTreasure,
            isVisited: true,
            isJunkSection: true
        });
    }
    const completionByLocation = computeCompletionByLocation(store, app.gameState);

    if (openMatches) {
        openVenueIds = sections.map(venueSectionKey);
    }

    // Every card on the page, open folder or not, for the "Minimize all
    // cards" button - a folder opened afterwards shows its cards folded.
    const everyFoldKey = [];
    for (const section of sections) {
        for (const catchable of section.catchables) {
            everyFoldKey.push(journalFoldKey(catchable, section.locationId));
        }
    }

    // Close all, shown only while a folder is open. There is no "Open all":
    // every folder at once is hundreds of cards, a page tall enough to crash
    // a phone, and nobody needed it (Angel, 2026-10-31). Folders open one tap
    // at a time.
    const anyOpen = sections.some(section => openVenueIds.includes(venueSectionKey(section)));
    const toolbar = [
        makeJournalSortPicker(app),
        makeFoldAllButton(everyFoldKey, { fold: "Minimize all cards", unfold: "Expand all cards" })
    ];
    if (anyOpen) {
        toolbar.push(makeButton("Close all", "link-button venue-open-all", function () {
            openVenueIds = [];
            app.refresh();
        }));
    }
    container.appendChild(makeBox("div", "venue-toolbar", toolbar));

    const venueList = makeElement("div", "venue-list");
    let dividerDrawn = false;

    for (const section of sections) {
        if (section.isJunkSection) {
            venueList.appendChild(makeElement("p", "venue-divider", "Not fish"));
        } else if (!section.isVisited && !dividerDrawn) {
            venueList.appendChild(makeElement("p", "venue-divider", "Places you haven't fished yet"));
            dividerDrawn = true;
        }

        const venueStats = section.isJunkSection
            ? countJunkAndTreasureFound(app, store)
            : completionByLocation.find(row => row.locationId === section.locationId);
        const isOpen = openVenueIds.includes(venueSectionKey(section));

        const group = makeElement("div", "venue-group");
        group.appendChild(makeVenueToggle(app, section, venueStats, isOpen));

        if (isOpen) {
            const sorted = sortForJournal(app, section.catchables);
            // Minimize or expand just this venue's cards.
            group.appendChild(makeBox("div", "venue-fold-row", [
                makeFoldAllButton(sorted.map(catchable => journalFoldKey(catchable, section.locationId)))
            ]));
            const cards = sorted.map(catchable =>
                makeJournalCard(app, catchable, section.locationId));
            group.appendChild(makeBox("div", "journal-list", cards));
        }

        venueList.appendChild(group);
    }

    container.appendChild(venueList);
}

/**
 * How many of all the junk and treasure in the game have been found, for the
 * bottom folder's ring and count. Counts everything, whatever the filter.
 */
function countJunkAndTreasureFound(app, store) {
    const everything = store.lists.catchables.filter(catchable => catchable.type !== "fish");
    return {
        total: everything.length,
        caught: everything.filter(catchable => hasBeenCaught(app.gameState, catchable.id)).length
    };
}

/**
 * Draws the whole Journal screen: the Venues tab first, Collection second.
 */
function renderJournalScreen(app, container) {
    clearChildren(container);

    const sections = [
        { name: "venues",     label: "Venues" },
        { name: "collection", label: "Collection" }
    ];

    container.appendChild(makeChipRow(sections, journalSection, function (chosenName) {
        journalSection = chosenName;
        app.refresh();
    }));

    if (journalSection === "collection") {
        renderCollectionSection(app, container);
    } else {
        renderVenuesSection(app, container);
    }
}

/**
 * Caught entries first, then ones you have paid to learn about, then ones
 * you have spotted, then unknown fish, then unknown junk and treasure - each
 * group alphabetical. The order every
 * list and every venue section on this screen uses. Sorts in place.
 */
function sortCaughtFirst(gameState, catchables) {
    function group(catchable) {
        if (hasBeenCaught(gameState, catchable.id)) {
            return 0;
        }
        if ((gameState.journalInfoBought || {})[catchable.id]) {
            return 1;
        }
        if (hasBeenGlimpsed(gameState, catchable.id)) {
            return 2;
        }
        // Unknown fish before unknown junk and treasure, so the "?????"
        // cards the venue's fish count is about come first.
        return catchable.type === "fish" ? 3 : 4;
    }

    catchables.sort(function (first, second) {
        const gap = group(first) - group(second);
        if (gap !== 0) {
            return gap;
        }
        return first.name.localeCompare(second.name);
    });
}

/**
 * The order cards sit in inside one venue (or the "Catchable now" list), for
 * the sort the player picked. Hands back a new sorted list.
 *
 * "Rarity" and "A-Z" only move the fish you have identified (card phase 3
 * or more), which go first. Spotted and unknown fish stay after them in the
 * usual order - sorting those by rarity or by their real name would give
 * away what they are.
 */
function sortForJournal(app, catchables) {
    const list = catchables.slice();
    sortCaughtFirst(app.gameState, list);
    if (journalSort === "default") {
        return list;
    }

    const identified = list.filter(catchable =>
        computeJournalPhase(app.store, app.gameState, catchable.id) >= 3);
    const rest = list.filter(catchable => !identified.includes(catchable));
    const rarityLadder = app.store.vocabulary.rarities || [];
    identified.sort((first, second) => compareForSort(journalSort, rarityLadder, first, second));
    return identified.concat(rest);
}

function makeJournalSortPicker(app) {
    return makeSortPicker(journalSort, function (chosen) {
        journalSort = chosen;
        app.refresh();
    });
}

// Cards folded while a search is typed get keys starting with this, so the
// next search can open them all again without touching what was folded
// before searching.
const JOURNAL_SEARCH_FOLD_PREFIX = "journal-search:";

/**
 * The fold key for one Journal card. The same fish in two venues is two
 * cards, folded separately, since "Minimize all" works one venue at a time.
 */
function journalFoldKey(catchable, locationId) {
    const prefix = journalSearch.trim() !== "" ? JOURNAL_SEARCH_FOLD_PREFIX : "journal:";
    return prefix + (locationId === null || locationId === undefined ? ANYWHERE_SECTION_KEY : locationId)
        + ":" + catchable.id;
}

/**
 * Picks the right card for how much the player knows about this entry -
 * see computeJournalPhase in js/game/journal.js for the four phases.
 * locationId is the venue whose section the card sits in: a fish that is
 * fished differently there shows that venue's needs.
 */
function makeJournalCard(app, catchable, locationId) {
    const phase = computeJournalPhase(app.store, app.gameState, catchable.id);
    let card;
    if (phase >= 3) {
        card = makeKnownCard(app, catchable, phase, locationId);
    } else if (phase === 2) {
        card = makeGlimpsedCard(app, catchable, locationId);
    } else {
        card = makeUnknownCard(app, catchable);
    }

    // Developer mode: step this fish's card back or forward a phase, for
    // testing (js/ui/view-dev-tools.js).
    if (app.gameState.settings.devMode === true && catchable.type === "fish") {
        card.appendChild(makeDevJournalSteps(app, catchable));
    }

    // Tap the card to fold it down to its name and rarity (js/ui/card-fold.js).
    return makeFoldableCard(card, journalFoldKey(catchable, locationId),
        card.querySelector(".gear-heading"), ".tag-rank, .tag-here");
}
