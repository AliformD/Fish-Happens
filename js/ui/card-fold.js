// ---------------------------------------------------------------------------
// card-fold.js
// Cards you can tap to shrink down to just their name, and the sort picker
// the Journal and Gear screens share.
//
// A big card is great when you are reading one fish or one rod, and a pain
// when you are scrolling past twenty of them to find the two you care about.
// Tapping a card folds it down to one line - its name, and its rarity when
// the card already shows one - and tapping it again opens it back up. The
// "Minimize all" / "Expand all" buttons do the same thing for a whole group
// of cards at once (Angel, 2026-10-08).
//
// None of this is saved with the game. It is how you like to look at the
// screen right now, the same as which chip is picked.
// ---------------------------------------------------------------------------

// Every folded card, by a key the screen chooses (see makeFoldableCard).
// A Set is like a C# HashSet<string>: a bag of unique keys you can add to,
// remove from and ask "is this one in here?".
const foldedCardKeys = new Set();

// Tapping anything in this list does its own job, so it never folds the card.
// The travel map and the place cards under it are tapped to pick a place.
const FOLD_IGNORES_TAPS_ON = "button, a, select, input, textarea, label, .has-tip, .travel-map, .travel-card";

function isCardFolded(key) {
    return foldedCardKeys.has(key);
}

/**
 * Turns an already-built card into one that folds when tapped.
 *
 *   card    - the full card element, built as usual.
 *   key     - a name for this card that stays the same between redraws,
 *             e.g. "gear:" + instanceId. Two cards with the same key fold
 *             together.
 *   heading - the card's own name row. A copy of it is what the folded card
 *             shows, so a folded card never shows more (or less) than the
 *             open card already does - an unknown fish stays "?????".
 *   leaveOut - optional: a CSS selector for bits of the name row that the
 *             one-line version can do without, like the Journal's rank tags.
 */
function makeFoldableCard(card, key, heading, leaveOut) {
    card.classList.add("foldable-card");

    const summary = makeElement("div", "card-summary");
    summary.appendChild(makeElement("span", "card-fold-arrow", "▸"));
    const shortHeading = heading.cloneNode(true);
    shortHeading.classList.remove("journal-heading-centred");
    shortHeading.classList.add("card-summary-heading");
    if (leaveOut) {
        for (const extra of shortHeading.querySelectorAll(leaveOut)) {
            extra.remove();
        }
    }
    summary.appendChild(shortHeading);
    card.insertBefore(summary, card.firstChild);

    // A small arrow in the corner of the open card, so it is clear the card
    // can be folded at all.
    const corner = makeElement("span", "card-fold-corner", "▾");
    corner.setAttribute("aria-hidden", "true");
    card.insertBefore(corner, card.firstChild);

    card.setAttribute("data-fold-key", key);
    card.setAttribute("tabindex", "0");
    applyFold(card, isCardFolded(key));

    card.addEventListener("click", function (event) {
        if (event.target.closest(FOLD_IGNORES_TAPS_ON)) {
            return;
        }
        // Dragging across text to copy it is not a tap.
        const selection = window.getSelection ? window.getSelection() : null;
        if (selection && String(selection).length > 0 && card.contains(selection.anchorNode)) {
            return;
        }
        toggleCardFold(card);
    });
    card.addEventListener("keydown", function (event) {
        if (event.target === card && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            toggleCardFold(card);
        }
    });

    return card;
}

/**
 * Makes every panel directly inside container fold when tapped, the same way
 * the Journal and gear cards do (Angel, 2026-10-14). Used on the Fish and Gear
 * tabs. A folded panel shows only its title. Each panel's fold key is
 * keyPrefix plus its title, so a panel stays folded after the screen redraws.
 * Panels without a title are left as they are.
 */
function makePanelsFoldable(container, keyPrefix) {
    for (const panel of container.querySelectorAll(":scope > .panel")) {
        const heading = panel.querySelector(":scope > .panel-title-row")
            || panel.querySelector(":scope > .panel-title");
        if (!heading) {
            continue;
        }
        const title = heading.querySelector(".panel-title") || heading;
        panel.classList.add("foldable-panel");
        makeFoldableCard(panel, keyPrefix + title.textContent, heading);
    }
}

/**
 * Folds or unfolds one card in place. No screen redraw, so the page does not
 * jump and the card you tapped stays under your finger.
 */
function toggleCardFold(card) {
    const key = card.getAttribute("data-fold-key");
    const nowFolded = !isCardFolded(key);
    if (nowFolded) {
        foldedCardKeys.add(key);
    } else {
        foldedCardKeys.delete(key);
    }

    // The same card can be drawn twice (a fish found anywhere sits in every
    // venue's folder, but each has its own key) - fold every copy with this key.
    for (const sameCard of document.querySelectorAll(".foldable-card")) {
        if (sameCard.getAttribute("data-fold-key") === key) {
            applyFold(sameCard, nowFolded);
        }
    }
    updateFoldAllButtons();
}

function applyFold(card, folded) {
    card.classList.toggle("card-folded", folded);
    card.setAttribute("aria-expanded", folded ? "false" : "true");
}

/**
 * The "Minimize all" / "Expand all" button for a group of cards. keys are
 * the fold keys of every card in the group, including any in a closed venue
 * folder, so they open folded the way you left them. It always does the
 * obvious thing: "Minimize all" while anything in the group is open,
 * "Expand all" once everything is folded.
 */
function makeFoldAllButton(keys, labels) {
    const words = labels || { fold: "Minimize all", unfold: "Expand all" };

    const button = makeButton("", "link-button fold-all-button", function () {
        const foldThem = anyUnfolded(keys);
        for (const key of keys) {
            if (foldThem) {
                foldedCardKeys.add(key);
            } else {
                foldedCardKeys.delete(key);
            }
        }
        for (const card of document.querySelectorAll(".foldable-card")) {
            if (keys.includes(card.getAttribute("data-fold-key"))) {
                applyFold(card, foldThem);
            }
        }
        updateFoldAllButtons();
    });

    // Kept on the button itself so updateFoldAllButtons can relabel it later.
    button.foldKeys = keys;
    button.foldWords = words;
    labelFoldAllButton(button);
    return button;
}

function anyUnfolded(keys) {
    return keys.some(key => !isCardFolded(key));
}

function labelFoldAllButton(button) {
    button.textContent = anyUnfolded(button.foldKeys) ? button.foldWords.fold : button.foldWords.unfold;
    button.hidden = button.foldKeys.length === 0;
}

/**
 * Re-labels every Minimize all / Expand all button on the screen, after a
 * single card was tapped.
 */
function updateFoldAllButtons() {
    for (const button of document.querySelectorAll(".fold-all-button")) {
        if (button.foldKeys) {
            labelFoldAllButton(button);
        }
    }
}

/**
 * Forgets every folded card whose key starts with prefix. The Journal search
 * uses it so each new search starts with every match open.
 */
function unfoldCardsStartingWith(prefix) {
    for (const key of Array.from(foldedCardKeys)) {
        if (key.startsWith(prefix)) {
            foldedCardKeys.delete(key);
        }
    }
}

// --- Sorting -------------------------------------------------------------

const CARD_SORT_CHOICES = [
    { value: "default", label: "Default" },
    { value: "rarity",  label: "Rarity" },
    { value: "name",    label: "A-Z" }
];

/**
 * A small "Sort: ..." dropdown. whenChanged is handed "default", "rarity"
 * or "name".
 */
function makeSortPicker(currentValue, whenChanged) {
    const wrapper = makeElement("label", "sort-picker");
    wrapper.appendChild(makeElement("span", "sort-picker-label", "Sort"));

    const select = makeElement("select", "field-input sort-picker-select");
    for (const choice of CARD_SORT_CHOICES) {
        const option = makeElement("option", null, choice.label);
        option.value = choice.value;
        option.selected = choice.value === currentValue;
        select.appendChild(option);
    }
    select.addEventListener("change", function () {
        whenChanged(select.value);
    });

    wrapper.appendChild(select);
    return wrapper;
}

/**
 * Compares two things for the "rarity" and "name" sorts. Rarest first, then
 * A-Z inside the same rarity; or plain A-Z. rarityLadder is the vocabulary
 * list, commonest first. Returns a number like C#'s CompareTo does: below 0
 * means first goes before second.
 */
function compareForSort(sortName, rarityLadder, first, second) {
    if (sortName === "rarity") {
        const gap = rarityLadder.indexOf(second.rarity) - rarityLadder.indexOf(first.rarity);
        if (gap !== 0) {
            return gap;
        }
    }
    return first.name.localeCompare(second.name);
}
