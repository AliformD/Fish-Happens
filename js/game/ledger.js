// ---------------------------------------------------------------------------
// ledger.js
// The money book: how much came in and went out on each in-game day, added up
// by kind (selling fish, buying boxes, travel...) rather than sale by sale.
//
// Angel, 2026-10-04: tap the money in the top-right corner to see what today
// has earned and cost so far, split into categories, plus a day-by-day
// history to track progress over time.
//
// Every place in the game that adds or takes money calls recordMoney once,
// right next to the line that changes gameState.money. That is all this is -
// a few numbers added together when money moves - so it costs nothing while
// fishing and nothing per frame.
// ---------------------------------------------------------------------------

/**
 * The categories, in the order the money screen lists them. "key" is what is
 * stored in the save; "label" is what the player reads.
 */
const LEDGER_CATEGORIES = {
    earned: [
        { key: "fish",       label: "Selling fish" },
        { key: "junk",       label: "Selling junk & finds" },
        { key: "gear",       label: "Selling gear" },
        { key: "boats",      label: "Selling boats" },
        { key: "bait",       label: "Selling bait" },
        { key: "sellAll",    label: "Sell-all bonus" }
    ],
    spent: [
        { key: "boxes",      label: "Boxes" },
        { key: "unlocks",    label: "Unlocking places" },
        { key: "travel",     label: "Travel" },
        { key: "boatRental", label: "Boat rentals" },
        { key: "boats",      label: "Buying boats" },
        { key: "upgrades",   label: "Upgrades" },
        { key: "bait",       label: "Buying bait" },
        { key: "journal",    label: "Journal info" },
        { key: "gearHelper", label: "Gear Helper" }
    ]
};

// How many days of history are kept. A day is a handful of numbers, so this
// is about a year of play without the save growing in any way that matters.
const LEDGER_DAYS_KEPT = 400;

/**
 * Makes sure the save has a ledger to write into. An older save that never
 * had one gets an empty one, so its history simply starts today.
 */
function ensureLedger(gameState) {
    if (!gameState.ledger || typeof gameState.ledger !== "object" || !Array.isArray(gameState.ledger.days)) {
        gameState.ledger = { days: [] };
    }
    return gameState.ledger;
}

/**
 * The ledger page for one day number, or null if nothing moved that day.
 */
function findLedgerDay(gameState, dayNumber) {
    const days = ensureLedger(gameState).days;
    for (let index = days.length - 1; index >= 0; index--) {
        if (days[index].day === dayNumber) {
            return days[index];
        }
    }
    return null;
}

/**
 * Notes that money came in ("earned") or went out ("spent").
 *
 * amount is always the positive number of coins. Zero or a nonsense amount
 * (a free travel, a sale that fetched nothing) is ignored, so a day page only
 * exists once something actually moved.
 */
function recordMoney(gameState, direction, categoryKey, amount) {
    if (direction !== "earned" && direction !== "spent") {
        return;
    }
    if (typeof amount !== "number" || !isFinite(amount) || amount <= 0) {
        return;
    }

    const today = gameState.world ? gameState.world.day : 1;
    let page = findLedgerDay(gameState, today);

    if (!page) {
        page = { day: today, earned: {}, spent: {} };
        const days = gameState.ledger.days;
        days.push(page);
        if (days.length > LEDGER_DAYS_KEPT) {
            days.splice(0, days.length - LEDGER_DAYS_KEPT);
        }
    }

    const bucket = page[direction];
    bucket[categoryKey] = (bucket[categoryKey] || 0) + amount;
}

/**
 * The money screen's view of one day: both totals, what is left over, and
 * each side split into its categories (only the ones that moved).
 * Works on a missing page too, as an empty day.
 */
function summariseLedgerDay(page, dayNumber) {
    const summary = {
        day: page ? page.day : dayNumber,
        earnedTotal: 0,
        spentTotal: 0,
        net: 0,
        earned: [],
        spent: []
    };

    for (const direction of ["earned", "spent"]) {
        const bucket = page ? page[direction] || {} : {};
        const known = {};

        for (const category of LEDGER_CATEGORIES[direction]) {
            known[category.key] = true;
            const amount = bucket[category.key];
            if (typeof amount === "number" && amount > 0) {
                summary[direction].push({ key: category.key, label: category.label, amount: amount });
                summary[direction + "Total"] += amount;
            }
        }

        // Anything stored under a category this version does not know about
        // still counts towards the total, under "Other".
        for (const key of Object.keys(bucket)) {
            if (!known[key] && typeof bucket[key] === "number" && bucket[key] > 0) {
                summary[direction].push({ key: key, label: "Other", amount: bucket[key] });
                summary[direction + "Total"] += bucket[key];
            }
        }
    }

    summary.net = summary.earnedTotal - summary.spentTotal;
    return summary;
}

/**
 * Today so far.
 */
function summariseToday(gameState) {
    const today = gameState.world.day;
    return summariseLedgerDay(findLedgerDay(gameState, today), today);
}

/**
 * Every finished day that has a page, newest first. Today is left out - the
 * money screen shows it on its own at the top.
 */
function listPastLedgerDays(gameState) {
    const today = gameState.world.day;
    const pages = ensureLedger(gameState).days.filter(function (page) {
        return page.day < today;
    });
    pages.sort(function (a, b) { return b.day - a.day; });
    return pages.map(function (page) { return summariseLedgerDay(page, page.day); });
}

/**
 * A one-line recap for the event log when the clock passes midnight, or null
 * if no money moved that day.
 */
function describeDayRecap(gameState, dayNumber) {
    const page = findLedgerDay(gameState, dayNumber);
    if (!page) {
        return null;
    }
    const summary = summariseLedgerDay(page, dayNumber);
    return "Day " + dayNumber + " is over: earned " + formatMoney(summary.earnedTotal)
        + ", spent " + formatMoney(summary.spentTotal) + ". Tap your money to see the breakdown.";
}
