// ---------------------------------------------------------------------------
// view-bonuses.js
// The rotating sale bonus board, with its countdown.
//
// The spec asks for this to be shown prominently, and it means it. A bonus on
// a fish the player cannot currently reach is the strongest reason the game
// has to send them back to the tackle boxes - but only if they can see it.
// So the board appears on the Fish screen, where they decide what to fish for,
// AND on the Livewell screen, where they decide what to sell.
// (Design spec 8.2.)
// ---------------------------------------------------------------------------

/**
 * Builds the bonus board, or null when nothing is running.
 *
 * compact leaves off the explanation, for the Livewell screen where the player
 * already knows why they are looking at it.
 */
function makeBonusBoard(app, compact) {
    const gameState = app.gameState;
    const bonuses = gameState.activeBonuses || [];

    if (bonuses.length === 0) {
        return null;
    }

    const rows = bonuses.map(function (bonus) {
        const urgent = isBonusUrgent(app.store, gameState, bonus);

        const row = makeElement("div", urgent ? "bonus-row bonus-urgent" : "bonus-row");

        const left = makeElement("div", "bonus-text");
        // Hover or tap the name to see exactly what the market is asking for
        // (Angel, 2026-10-04). The pop-up box is the shared .has-tip style.
        const details = describeBonusDetails(app.store, gameState, bonus);
        const label = makeElement("span", "bonus-label has-tip", bonus.label);
        label.setAttribute("data-tip", details);
        label.setAttribute("tabindex", "0");
        label.setAttribute("aria-label", bonus.label + ": " + details);
        left.appendChild(label);
        left.appendChild(makeElement("span",
            urgent ? "bonus-countdown bonus-countdown-urgent" : "bonus-countdown",
            describeTimeLeft(gameState, bonus)));
        row.appendChild(left);

        row.appendChild(makeElement("span", "bonus-multiplier", bonus.multiplier + "x"));
        return row;
    });

    const children = [makeBox("div", "bonus-list", rows)];

    if (!compact) {
        children.push(makeElement("p", "hint",
            "The market wants something new every 12 hours. Hover or tap a want to see what counts."
            + " If it wants something you cannot reach yet, that is worth remembering next time you are"
            + " standing in the shop."));
    }

    return makePanel(bonuses.length === 1 ? "The market wants" : "The market wants", children);
}
