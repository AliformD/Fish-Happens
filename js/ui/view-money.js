// ---------------------------------------------------------------------------
// view-money.js
// The money screen that opens when you tap the money pill in the top-right
// corner: today's earnings and spending so far, split into categories, and
// every past day underneath so progress can be tracked over time.
//
// Angel, 2026-10-04: keep it behind the money pill so nothing else on screen
// changes. The numbers come from ledger.js; this file only draws them. It is
// plain HTML with no animation loop, and it is only built while open.
// ---------------------------------------------------------------------------

/**
 * One "Selling fish ...... 1,240" row.
 */
function makeMoneyCategoryRow(label, amount, sign) {
    const row = makeElement("div", "money-row");
    row.appendChild(makeElement("span", "money-row-label", label));
    row.appendChild(makeElement("span", "money-row-amount", sign + formatMoney(amount)));
    return row;
}

/**
 * The categories for one side of a day ("earned" or "spent"), or a quiet
 * line when nothing has moved on that side yet.
 */
function makeMoneyCategoryList(entries, sign, emptyText) {
    const list = makeElement("div", "money-rows");
    if (entries.length === 0) {
        list.appendChild(makeElement("p", "money-empty", emptyText));
        return list;
    }
    const sorted = entries.slice().sort(function (a, b) { return b.amount - a.amount; });
    for (const entry of sorted) {
        list.appendChild(makeMoneyCategoryRow(entry.label, entry.amount, sign));
    }
    return list;
}

/**
 * "+1,240" in green, "-300" in red, "0" plain.
 */
function makeNetText(net, extraClass) {
    const rounded = Math.round(net);
    const tone = rounded > 0 ? " money-good" : (rounded < 0 ? " money-bad" : "");
    const text = (rounded > 0 ? "+" : (rounded < 0 ? "-" : "")) + formatMoney(Math.abs(rounded));
    return makeElement("span", (extraClass || "") + tone, text);
}

/**
 * "+97", "-25", or a plain "0" when nothing moved (never "-0").
 */
function formatSignedMoney(amount, sign) {
    return Math.round(amount) === 0 ? "0" : sign + formatMoney(amount);
}

/**
 * Today's view: the two big totals side by side, the left-over line, and
 * both category lists. A past day opened up from the history (isPastDay)
 * already shows its totals on its own line, so it only gets the lists.
 */
function makeMoneyDayBreakdown(summary, isPastDay) {
    const block = makeElement("div", isPastDay ? "money-day money-day-past" : "money-day");

    if (isPastDay) {
        block.appendChild(makeElement("h3", "money-subhead", "Where it came from"));
        block.appendChild(makeMoneyCategoryList(summary.earned, "+", "Nothing sold."));
        block.appendChild(makeElement("h3", "money-subhead", "Where it went"));
        block.appendChild(makeMoneyCategoryList(summary.spent, "-", "Nothing spent."));
        return block;
    }

    const totals = makeElement("div", "money-totals");

    const earnedTile = makeElement("div", "money-total money-total-earned");
    earnedTile.appendChild(makeElement("div", "money-total-label", "Earned"));
    earnedTile.appendChild(makeElement("div", "money-total-value", formatSignedMoney(summary.earnedTotal, "+")));
    totals.appendChild(earnedTile);

    const spentTile = makeElement("div", "money-total money-total-spent");
    spentTile.appendChild(makeElement("div", "money-total-label", "Spent"));
    spentTile.appendChild(makeElement("div", "money-total-value", formatSignedMoney(summary.spentTotal, "-")));
    totals.appendChild(spentTile);

    block.appendChild(totals);

    const netLine = makeElement("p", "money-net");
    netLine.appendChild(makeElement("span", "money-net-label", "Left over: "));
    netLine.appendChild(makeNetText(summary.net, "money-net-value"));
    block.appendChild(netLine);

    block.appendChild(makeElement("h3", "money-subhead", "Where it came from"));
    block.appendChild(makeMoneyCategoryList(summary.earned, "+", "Nothing sold yet."));

    block.appendChild(makeElement("h3", "money-subhead", "Where it went"));
    block.appendChild(makeMoneyCategoryList(summary.spent, "-", "Nothing spent yet."));

    return block;
}

/**
 * Past days, newest first. Each one is a single line (earned, spent, left
 * over, and a bar for how it compares with your best day) that opens up to
 * the same breakdown today gets.
 */
function makeMoneyHistory(pastDays) {
    const section = makeElement("div", "money-history");
    section.appendChild(makeElement("h3", "money-section-title", "Past days"));

    if (pastDays.length === 0) {
        section.appendChild(makeElement("p", "money-empty",
            "Your first finished day will show up here after midnight."));
        return section;
    }

    let bestEarned = 0;
    for (const day of pastDays) {
        bestEarned = Math.max(bestEarned, day.earnedTotal);
    }

    for (const day of pastDays) {
        const details = makeElement("details", "money-history-day");
        const summaryLine = makeElement("summary", "money-history-line");

        summaryLine.appendChild(makeElement("span", "money-history-name", "Day " + day.day));

        const figures = makeElement("span", "money-history-figures");
        figures.appendChild(makeElement("span", "money-good", formatSignedMoney(day.earnedTotal, "+")));
        figures.appendChild(makeElement("span", "money-bad", formatSignedMoney(day.spentTotal, "-")));
        figures.appendChild(makeNetText(day.net, "money-history-net"));
        summaryLine.appendChild(figures);

        const bar = makeElement("span", "money-history-bar");
        const fill = makeElement("span", "money-history-bar-fill");
        const share = bestEarned > 0 ? day.earnedTotal / bestEarned : 0;
        fill.style.width = Math.max(day.earnedTotal > 0 ? 2 : 0, Math.round(share * 100)) + "%";
        bar.appendChild(fill);
        if (day.earnedTotal > 0 && day.earnedTotal === bestEarned && pastDays.length > 1) {
            summaryLine.classList.add("money-history-best");
            bar.title = "Your best day so far";
        }
        summaryLine.appendChild(bar);

        details.appendChild(summaryLine);
        details.appendChild(makeMoneyDayBreakdown(day, true));
        section.appendChild(details);
    }

    return section;
}

/**
 * Opens the money screen. Closes on its button, a tap outside it, or Escape.
 */
function showMoneyPopup(app) {
    if (document.querySelector(".money-popup") !== null) {
        return;
    }

    const gameState = app.gameState;
    const world = gameState.world;
    const today = summariseToday(gameState);

    // Uses the catch pop-up's backdrop, so the Space key will not cast
    // behind it (the cast key skips while a .catch-popup is open).
    const overlay = makeElement("div", "catch-popup money-popup");
    const panel = makeElement("div", "catch-popup-panel money-popup-panel");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Your money");

    const heading = makeElement("div", "money-heading");
    heading.appendChild(makeCoinIcon(22));
    heading.appendChild(makeElement("span", "money-heading-amount", formatMoney(gameState.money)));
    panel.appendChild(heading);

    panel.appendChild(makeElement("h2", "money-section-title",
        "Today so far · Day " + world.day));
    panel.appendChild(makeElement("p", "money-clock",
        "It's " + formatClock(world.clockMinutes) + ". The day ends at midnight."));
    panel.appendChild(makeMoneyDayBreakdown(today));

    panel.appendChild(makeMoneyHistory(listPastLedgerDays(gameState)));

    const closeButton = makeButton("Close", "secondary-button catch-popup-close", closeIt);
    panel.appendChild(closeButton);

    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    function onKeyDown(event) {
        if (event.key === "Escape") {
            event.preventDefault();
            closeIt();
        }
    }

    overlay.addEventListener("click", function (event) {
        if (event.target === overlay) {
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
    }
}
