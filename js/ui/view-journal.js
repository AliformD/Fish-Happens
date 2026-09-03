// ---------------------------------------------------------------------------
// view-journal.js
// The Journal screen: what has been discovered, and what has not.
//
// PHASE 1 SCOPE: caught or not caught, plus completion counts. The condition
// history is already being recorded by journal.js, and it is shown here for
// caught entries because it costs nothing and it is the single most useful
// thing on the screen. Phase 6 adds silhouettes, purchasable hints and the
// "catchable with my current setup" filter.
// ---------------------------------------------------------------------------

import { makeElement, makeBox, makeButton, makePanel, makeStatRow, makeTag, clearChildren } from "./dom.js";
import { computeCompletion, getJournalEntry, hasBeenCaught } from "../game/journal.js";
import { formatWeightInPounds, capitaliseFirstLetter, readableId } from "../util/text.js";

// Which type of catchable is being shown. Null means all of them.
let activeTypeFilter = null;
let expandedEntryId = null;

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

function makeCaughtCard(app, catchable) {
    const journalEntry = getJournalEntry(app.gameState, catchable.id);
    const isExpanded = expandedEntryId === catchable.id;

    const card = makeElement("div", "journal-card journal-caught");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", catchable.name));
    heading.appendChild(makeTag(capitaliseFirstLetter(catchable.rarity), catchable.rarity));
    card.appendChild(heading);

    card.appendChild(makeBox("div", "stat-list", [
        makeStatRow("Caught", journalEntry.count + (journalEntry.count === 1 ? " time" : " times")),
        makeStatRow("Biggest", journalEntry.biggestLb === null
            ? "not recorded"
            : formatWeightInPounds(journalEntry.biggestLb)),
        makeStatRow("First found", "day " + journalEntry.firstCaughtDay)
    ]));

    card.appendChild(makeButton(
        isExpanded ? "Hide where you found it" : "Where you found it (" + journalEntry.conditionsSeen.length + ")",
        "link-button",
        function () {
            expandedEntryId = isExpanded ? null : catchable.id;
            app.refresh();
        }
    ));

    if (isExpanded) {
        if (catchable.description) {
            card.appendChild(makeElement("p", "gear-flavour", catchable.description));
        }

        const conditionRows = journalEntry.conditionsSeen.map(function (conditionRow) {
            return makeElement("div", "condition-row", describeConditionRow(conditionRow));
        });
        card.appendChild(makeBox("div", "condition-list", conditionRows));
    }

    return card;
}

function makeUncaughtCard(catchable) {
    const card = makeElement("div", "journal-card journal-unknown");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name gear-name-unknown", "?????"));
    card.appendChild(heading);

    card.appendChild(makeElement("p", "hint", "Not caught yet."));
    return card;
}

/**
 * Draws the whole Journal screen.
 */
export function renderJournalScreen(app, container) {
    clearChildren(container);

    const store = app.store;
    const completion = computeCompletion(store, app.gameState);

    // --- Completion -------------------------------------------------------
    const progressTrack = makeElement("div", "progress-track");
    const progressFill = makeElement("div", "progress-fill");
    progressFill.style.width = completion.percentComplete + "%";
    progressTrack.appendChild(progressFill);

    const familyRows = completion.byFamily.map(function (familyRow) {
        return makeStatRow(
            capitaliseFirstLetter(readableId(familyRow.familyName)),
            familyRow.caught + " of " + familyRow.total
        );
    });

    container.appendChild(makePanel("Collection", [
        makeElement("p", "big-number",
            completion.caughtCount + " of " + completion.totalCatchables
            + "  (" + completion.percentComplete + "%)"),
        progressTrack,
        makeBox("div", "stat-list", familyRows)
    ]));

    // --- Type filter ------------------------------------------------------
    // The type names come from the vocabulary, not from a list written here,
    // so a new type added to game_config gets a button automatically.
    const typeNames = store.vocabulary.types || [];
    const filterButtons = [
        makeButton("All", activeTypeFilter === null ? "chip chip-on" : "chip", function () {
            activeTypeFilter = null;
            app.refresh();
        })
    ];

    for (const typeName of typeNames) {
        filterButtons.push(makeButton(
            capitaliseFirstLetter(typeName),
            activeTypeFilter === typeName ? "chip chip-on" : "chip",
            function () {
                activeTypeFilter = typeName;
                app.refresh();
            }
        ));
    }

    container.appendChild(makeBox("div", "chip-row", filterButtons));

    // --- The entries ------------------------------------------------------
    const entriesToShow = store.lists.catchables.filter(function (catchable) {
        return activeTypeFilter === null || catchable.type === activeTypeFilter;
    });

    // Caught entries first, then unknowns, each group alphabetical.
    entriesToShow.sort(function (first, second) {
        const firstCaught = hasBeenCaught(app.gameState, first.id);
        const secondCaught = hasBeenCaught(app.gameState, second.id);

        if (firstCaught !== secondCaught) {
            return firstCaught ? -1 : 1;
        }
        return first.name.localeCompare(second.name);
    });

    const cards = entriesToShow.map(function (catchable) {
        return hasBeenCaught(app.gameState, catchable.id)
            ? makeCaughtCard(app, catchable)
            : makeUncaughtCard(catchable);
    });

    container.appendChild(makeBox("div", "journal-list", cards));

    container.appendChild(makePanel("Coming in Phase 6", [
        makeElement("p", "hint",
            "Silhouettes, one free condition hint per species, purchasable hints, and a"
            + " \"catchable with my current setup\" filter. The condition history above is"
            + " already being recorded on every catch, so none of it will start from scratch.")
    ]));
}
