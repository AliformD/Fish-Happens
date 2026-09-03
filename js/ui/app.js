// ---------------------------------------------------------------------------
// app.js
// The application shell: the header, the tab bar, and which screen is showing.
//
// Every screen is redrawn from scratch whenever anything changes. With a few
// hundred entries that is instant, and it removes a whole category of bug
// where the screen and the game state quietly drift apart.
// ---------------------------------------------------------------------------

import { makeElement, makeButton, byId, clearChildren } from "./dom.js";
import { renderFishingScreen } from "./view-fishing.js";
import { renderGearScreen } from "./view-gear.js";
import { renderLivewellScreen } from "./view-livewell.js";
import { renderJournalScreen } from "./view-journal.js";
import { renderProblemReport, makeProblemSummaryBanner } from "./view-errors.js";
import { saveGame, deleteSavedGame } from "../game/save.js";
import { findById } from "../data/content.js";
import { formatMoney, capitaliseFirstLetter } from "../util/text.js";

const SCREENS = [
    { screenName: "fish",     label: "Fish",     render: renderFishingScreen },
    { screenName: "gear",     label: "Gear",     render: renderGearScreen },
    { screenName: "livewell", label: "Livewell", render: renderLivewellScreen },
    { screenName: "journal",  label: "Journal",  render: renderJournalScreen },
    { screenName: "data",     label: "Data",     render: null }
];

/**
 * Creates the running application.
 *
 * The returned "app" object is handed to every screen, and it is the only way
 * a screen is allowed to reach the game: app.store to read content,
 * app.gameState to read and change progress, app.save() and app.refresh().
 */
export function createApp(store, gameState, problems, loadWarnings) {

    const app = {
        store: store,
        gameState: gameState,
        problems: problems,
        loadWarnings: loadWarnings || [],
        currentScreen: "fish",

        save: function () {
            saveGame(app.gameState);
        },

        refresh: function () {
            drawEverything(app);
        },

        showScreen: function (screenName) {
            app.currentScreen = screenName;
            drawEverything(app);
        }
    };

    return app;
}

/**
 * The bar across the top: money, day, and where you are.
 */
function drawHeader(app) {
    const header = byId("app-header");
    clearChildren(header);

    const title = makeElement("div", "app-title", "Fish Happens");
    header.appendChild(title);

    const location = findById(app.store, app.gameState.world.location);

    const statusStrip = makeElement("div", "status-strip");

    function addStatus(labelText, valueText) {
        const block = makeElement("div", "status-block");
        block.appendChild(makeElement("span", "status-label", labelText));
        block.appendChild(makeElement("span", "status-value", valueText));
        statusStrip.appendChild(block);
    }

    addStatus("Money", formatMoney(app.gameState.money));
    addStatus("Day", String(app.gameState.world.day));
    addStatus("Where", location ? location.name : "nowhere");
    addStatus("When", capitaliseFirstLetter(app.gameState.world.time || "?")
        + ", " + (app.gameState.world.weather || "?"));

    header.appendChild(statusStrip);
}

/**
 * The row of tabs. Each one is at least 44 pixels tall so it works on a phone.
 */
function drawTabs(app) {
    const tabBar = byId("app-tabs");
    clearChildren(tabBar);

    for (const screen of SCREENS) {
        const isActive = app.currentScreen === screen.screenName;

        // The Data tab shows a count when something needs looking at.
        let label = screen.label;
        if (screen.screenName === "data") {
            const errorCount = app.problems.filter(p => p.severity === "error").length;
            if (errorCount > 0) {
                label += " (" + errorCount + ")";
            }
        }

        const button = makeButton(label, isActive ? "tab tab-on" : "tab", function () {
            app.showScreen(screen.screenName);
        });

        if (screen.screenName === "data" && app.problems.some(p => p.severity === "error")) {
            button.classList.add("tab-alert");
        }

        tabBar.appendChild(button);
    }
}

/**
 * The Data screen: the content report plus a couple of save controls.
 */
function drawDataScreen(app, container) {
    clearChildren(container);

    renderProblemReport(container, app.problems);

    if (app.loadWarnings.length > 0) {
        const warningPanel = makeElement("section", "panel");
        warningPanel.appendChild(makeElement("h2", "panel-title", "Notes from loading your save"));
        for (const warningText of app.loadWarnings) {
            warningPanel.appendChild(makeElement("p", "warn-line", warningText));
        }
        container.appendChild(warningPanel);
    }

    const savePanel = makeElement("section", "panel");
    savePanel.appendChild(makeElement("h2", "panel-title", "Save"));
    savePanel.appendChild(makeElement("p", "hint",
        "The game saves to this browser automatically after every action."
        + " Starting over cannot be undone."));

    const resetButton = makeButton("Start a completely new game", "danger-button", function () {
        const confirmed = window.confirm(
            "This deletes your saved game and starts over. There is no way back. Continue?");
        if (confirmed) {
            deleteSavedGame();
            window.location.reload();
        }
    });

    savePanel.appendChild(resetButton);
    container.appendChild(savePanel);
}

/**
 * Redraws the header, the tabs and whichever screen is showing.
 */
function drawEverything(app) {
    drawHeader(app);
    drawTabs(app);

    const container = byId("app-screen");
    clearChildren(container);

    // A one-line reminder that the content report has something in it.
    if (app.currentScreen !== "data") {
        const banner = makeProblemSummaryBanner(app.problems, function () {
            app.showScreen("data");
        });
        if (banner) {
            container.appendChild(banner);
        }
    }

    if (app.currentScreen === "data") {
        const dataContainer = makeElement("div", "screen-body");
        container.appendChild(dataContainer);
        drawDataScreen(app, dataContainer);
        window.scrollTo(0, 0);
        return;
    }

    for (const screen of SCREENS) {
        if (screen.screenName === app.currentScreen && screen.render) {
            const screenBody = makeElement("div", "screen-body");
            container.appendChild(screenBody);
            screen.render(app, screenBody);
        }
    }
}

/**
 * Draws the app for the first time.
 */
export function startApp(app) {
    drawEverything(app);
}
