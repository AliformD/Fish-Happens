// ---------------------------------------------------------------------------
// app.js
// The application shell: the header, the tab bar, and which screen is showing.
//
// Every screen is redrawn from scratch whenever anything changes. With a few
// hundred entries that is instant, and it removes a whole category of bug
// where the screen and the game state quietly drift apart.
// ---------------------------------------------------------------------------

const SCREENS = [
    { screenName: "fish",     label: "Fish",     render: renderFishingScreen },
    { screenName: "gear",     label: "Gear",     render: renderGearScreen },
    { screenName: "livewell", label: "Livewell", render: renderLivewellScreen },
    { screenName: "shop",     label: "Shop",     render: renderShopScreen },
    { screenName: "journal",  label: "Journal",  render: renderJournalScreen },
    { screenName: "more",     label: "More",     render: null }
];

/**
 * Creates the running application.
 *
 * The returned "app" object is handed to every screen, and it is the only way
 * a screen is allowed to reach the game: app.store to read content,
 * app.gameState to read and change progress, app.save() and app.refresh().
 *
 * activeSlotId is which save file this is - see js/game/save-slots.js. Every
 * save this running app makes goes to that one slot's own storage key.
 */
function createApp(store, gameState, problems, loadWarnings, activeSlotId) {

    const app = {
        store: store,
        gameState: gameState,
        problems: problems,
        loadWarnings: loadWarnings || [],
        currentScreen: "fish",
        activeSlotId: activeSlotId,

        save: function () {
            saveGame(app.gameState, slotStorageKey(app.activeSlotId));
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
 * Washes the whole page in a soft colour for the current time of day - warm
 * at dawn and dusk, cool at night, next to nothing at midday. Runs on every
 * redraw, which is cheap and idempotent: setting the same class twice does
 * nothing the browser has to repaint for. (Design spec section 14, item 2 -
 * "let the whole page carry the time of day.")
 */
function updateTimeTint(app) {
    const tint = byId("time-tint");
    if (!tint) {
        return;
    }
    tint.className = "time-tint-" + (app.gameState.world.time || "day");
}

let activeTimeBandBanner = null;

/**
 * The "unmistakable" part of a time-band change: a small banner that
 * appears near the top of the screen, carries the same icon the header just
 * picked up, and clears itself after a few seconds. Lives outside the
 * header's own redraw cycle (appended straight to the body, like the
 * minigame overlay) so it survives however many unrelated refreshes happen
 * while it is showing.
 *
 * The visible time is a plain setTimeout, not a CSS animation duration, on
 * purpose - prefers-reduced-motion turns off the motion, not the reading
 * time, so a reduced-motion player still gets the same few seconds to read
 * the banner before it goes.
 */
function showTimeBandBanner(app, bandName, text) {
    if (activeTimeBandBanner && activeTimeBandBanner.parentNode) {
        activeTimeBandBanner.parentNode.removeChild(activeTimeBandBanner);
    }

    const banner = makeElement("div", "time-band-banner");
    banner.appendChild(makeTimeIcon(bandName, 22));
    banner.appendChild(makeElement("span", "time-band-banner-text", text));
    document.body.appendChild(banner);
    activeTimeBandBanner = banner;

    window.setTimeout(function () {
        if (!banner.parentNode) {
            return;
        }
        banner.classList.add("time-band-banner-out");

        window.setTimeout(function () {
            if (banner.parentNode) {
                banner.parentNode.removeChild(banner);
            }
            if (activeTimeBandBanner === banner) {
                activeTimeBandBanner = null;
            }
        }, 600);
    }, 3200);
}

/**
 * The bar across the top: money, day, and where you are.
 */
function drawHeader(app) {
    const header = byId("app-header");
    clearChildren(header);

    const titleRow = makeElement("div", "app-title-row");
    titleRow.appendChild(makeElement("div", "app-title", "Fish Happens"));

    // Carries a one-shot entrance whenever the time band has just changed -
    // set by showTimeBandBanner right before this redraw, consumed here so
    // it never replays on an unrelated refresh. (Design spec 14, item 2.)
    const iconWrap = makeElement("div",
        app.timeJustChanged ? "time-icon-wrap time-icon-changed" : "time-icon-wrap");
    app.timeJustChanged = false;
    iconWrap.appendChild(makeTimeIcon(app.gameState.world.time, 26));
    titleRow.appendChild(iconWrap);

    header.appendChild(titleRow);

    const location = findById(app.store, app.gameState.world.location);

    const statusStrip = makeElement("div", "status-strip");

    function addStatus(labelText, valueText, extraClassName) {
        const block = makeElement("div", "status-block");
        block.appendChild(makeElement("span", "status-label", labelText));
        block.appendChild(makeElement("span",
            extraClassName ? "status-value " + extraClassName : "status-value",
            valueText));
        statusStrip.appendChild(block);
    }

    addStatus("Money", formatMoney(app.gameState.money), "money");
    addStatus("Day", String(app.gameState.world.day));
    addStatus("Clock", formatClock(app.gameState.world.clockMinutes)
        + "  " + capitaliseFirstLetter(app.gameState.world.time || "?"));
    addStatus("Where", location ? location.name : "nowhere");
    addStatus("Sky", describeWeather(app.store, app.gameState));

    const livewellUsed = getUsedSlots(app.gameState, "livewell");
    const livewellCapacity = getCapacity(app.store, app.gameState, "livewell");
    addStatus("Livewell", livewellUsed + "/" + livewellCapacity,
        livewellUsed >= livewellCapacity ? "livewell-full" : null);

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
        if (screen.screenName === "more") {
            const errorCount = app.problems.filter(p => p.severity === "error").length;
            if (errorCount > 0) {
                label += " (" + errorCount + ")";
            }
        }

        const button = makeButton(label, isActive ? "tab tab-on" : "tab", function () {
            app.showScreen(screen.screenName);
        });

        if (screen.screenName === "more" && app.problems.some(p => p.severity === "error")) {
            button.classList.add("tab-alert");
        }

        tabBar.appendChild(button);
    }
}

/**
 * One on/off setting, drawn as a row with a button on the right.
 */
function makeSettingRow(app, settingName, title, explanation, onLabel, offLabel) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    const isOn = app.gameState.settings[settingName] === true;

    const toggle = makeButton(isOn ? onLabel : offLabel,
        isOn ? "setting-toggle setting-on" : "setting-toggle",
        function () {
            app.gameState.settings[settingName] = !app.gameState.settings[settingName];
            app.save();
            app.refresh();
        });

    row.appendChild(toggle);
    return row;
}

/**
 * One rebindable key, drawn as a row with a "press a key" button on the
 * right. Clicking the button listens for the next keypress and, so long as
 * nothing else already uses that key, saves it.
 *
 * bindingName is one of the fields on gameState.settings.keyBindings:
 * "primary", "pullLeft" or "pullRight". Clicking always works in the
 * minigame too - this only adds an optional keyboard shortcut on top of it.
 */
function makeKeyBindingRow(app, bindingName, title, explanation) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    const currentCode = getKeyBindings(app.gameState)[bindingName];

    const rebindButton = makeButton(describeKeyCode(currentCode), "setting-toggle", function () {
        rebindButton.textContent = "Press a key... (Esc cancels)";
        rebindButton.classList.add("setting-on");

        function captureKey(event) {
            event.preventDefault();
            window.removeEventListener("keydown", captureKey, true);

            if (event.code === "Escape") {
                app.refresh();
                return;
            }

            const conflict = findKeyBindingConflict(app.gameState, bindingName, event.code);
            if (conflict) {
                window.alert("That key is already used for " + conflict + ". Pick a different one.");
                app.refresh();
                return;
            }

            app.gameState.settings.keyBindings[bindingName] = event.code;
            app.save();
            app.refresh();
        }

        window.addEventListener("keydown", captureKey, true);
    });

    row.appendChild(rebindButton);
    return row;
}

/**
 * One volume slider, drawn as a row with a 0-100% range input on the right.
 *
 * sliderName is one of the fields on gameState.settings.sound: "master",
 * "effects" or "music". Updates as you drag, but only saves once you let go
 * (or press an arrow key) - saving on every pixel of a drag would mean a lot
 * of writes to local storage for no benefit.
 */
function makeVolumeSliderRow(app, sliderName, title, explanation) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    const sound = app.gameState.settings.sound || {};
    const currentPercent = Math.round((typeof sound[sliderName] === "number" ? sound[sliderName] : 1) * 100);

    const slider = makeElement("input", "volume-slider");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "5";
    slider.value = String(currentPercent);

    const readout = makeElement("span", "volume-readout", currentPercent + "%");

    slider.addEventListener("input", function () {
        readout.textContent = slider.value + "%";
    });
    slider.addEventListener("change", function () {
        app.gameState.settings.sound[sliderName] = Number(slider.value) / 100;
        app.save();
    });

    row.appendChild(makeBox("div", "volume-slider-wrap", [slider, readout]));
    return row;
}

/**
 * The More screen: settings, the content report, and the save controls.
 */
function drawMoreScreen(app, container) {
    clearChildren(container);

    // --- Settings ---------------------------------------------------------
    const settingsPanel = makeElement("section", "panel");
    settingsPanel.appendChild(makeElement("h2", "panel-title", "Settings"));

    settingsPanel.appendChild(makeSettingRow(app, "simplifiedFights",
        "Simplified fights",
        "Every catch stops after setting the hook - no tension meter, no"
        + " pulling against the fish. You still cast, still wait, still have to"
        + " set the hook, and you still catch everything you would have caught."
        + " Rod and line limits still apply.",
        "ON", "OFF"));

    container.appendChild(settingsPanel);

    // --- Sound --------------------------------------------------------------
    const soundPanel = makeElement("section", "panel");
    soundPanel.appendChild(makeElement("h2", "panel-title", "Sound"));

    soundPanel.appendChild(makeVolumeSliderRow(app, "master", "Master",
        "Turns everything below down (or up) at once."));
    soundPanel.appendChild(makeVolumeSliderRow(app, "effects", "Effects",
        "Casting, reeling, catching - anything the game does in response to you."));
    soundPanel.appendChild(makeVolumeSliderRow(app, "music", "Music",
        "Nothing uses this yet. It is here so adding music later needs no change"
        + " to this screen."));

    // The signature bite sound - three candidates while the designer picks
    // the one the game keeps. Choosing one plays it. (Roadmap 4, phase 56.)
    const biteSoundText = makeElement("div", "setting-text");
    biteSoundText.appendChild(makeElement("span", "setting-name", "Bite sound"));
    biteSoundText.appendChild(makeElement("span", "setting-explanation",
        "The sound when a fish bites - the moment to set the hook. Tap one to hear it and use it."));
    soundPanel.appendChild(biteSoundText);
    soundPanel.appendChild(makeChipRow([
        { name: "fish_happens_a", label: "A: Reel scream" },
        { name: "fish_happens_b", label: "B: Bite bell" },
        { name: "fish_happens_c", label: "C: Line twang" }
    ], chosenBiteSound(app.gameState), function (chosenName) {
        app.gameState.settings.biteSound = chosenName;
        playSound(app, chosenName);
        app.save();
        app.refresh();
    }));

    const testButtons = makeElement("div", "button-row");
    testButtons.appendChild(makeButton("Play a test sound", "secondary-button", function () {
        playSound(app, "ui_confirm");
    }));
    testButtons.appendChild(makeButton("Play a synthesized tone", "secondary-button", function () {
        playSound(app, "ui_tick");
    }));
    soundPanel.appendChild(testButtons);

    container.appendChild(soundPanel);

    // --- Controls -----------------------------------------------------------
    const controlsPanel = makeElement("section", "panel");
    controlsPanel.appendChild(makeElement("h2", "panel-title", "Controls"));
    controlsPanel.appendChild(makeElement("p", "hint",
        "Clicking or tapping always works in the minigame. These are optional"
        + " keyboard shortcuts for it, and you can set them to whatever feels"
        + " natural to reach for."));

    controlsPanel.appendChild(makeKeyBindingRow(app, "primary", "Main action",
        "Stops the cast bar, sets the hook, and drives it home."));
    controlsPanel.appendChild(makeKeyBindingRow(app, "pullLeft", "Pull left",
        "During a full fight, pulls the rod to the left."));
    controlsPanel.appendChild(makeKeyBindingRow(app, "pullRight", "Pull right",
        "During a full fight, pulls the rod to the right. Also reels when a"
        + " fight only asks you to hold one direction."));

    controlsPanel.appendChild(makeButton("Reset to Space and arrow keys", "link-button", function () {
        app.gameState.settings.keyBindings = {
            primary: "Space",
            pullLeft: "ArrowLeft",
            pullRight: "ArrowRight"
        };
        app.save();
        app.refresh();
    }));

    container.appendChild(controlsPanel);

    // --- Content testing --------------------------------------------------
    // The world runs itself now, which is right for playing and awkward for
    // writing content: waiting for a foggy summer night to check one fish is
    // not a workflow. These put the clock and the sky back under your hand
    // without taking the simulation out of the game.
    const testingPanel = makeElement("section", "panel");
    testingPanel.appendChild(makeElement("h2", "panel-title", "Content testing"));
    testingPanel.appendChild(makeElement("p", "hint",
        "For checking your own content. Setting one of these holds it there until"
        + " you set it back to Let it run."));

    const world = app.gameState.world;

    function makeOverrideDropdown(labelText, worldField, allowedWords) {
        const options = [{ value: null, label: "Let it run" }];
        for (const word of allowedWords) {
            options.push({ value: word, label: capitaliseFirstLetter(readableId(word)) });
        }

        const frozenField = "frozen" + worldField.charAt(0).toUpperCase() + worldField.slice(1);

        return makeDropdown(labelText, options, app.gameState[frozenField] || null, function (newValue) {
            app.gameState[frozenField] = newValue;

            if (newValue !== null) {
                world[worldField] = newValue;
            }
            app.save();
            app.refresh();
        });
    }

    const vocabulary = app.store.vocabulary;
    testingPanel.appendChild(makeBox("div", "field-grid", [
        makeOverrideDropdown("Time",    "time",    vocabulary.time_bands || []),
        makeOverrideDropdown("Weather", "weather", vocabulary.weather_states || []),
        makeOverrideDropdown("Season",  "season",  vocabulary.seasons || [])
    ]));

    container.appendChild(testingPanel);

    // The report clears whatever container it is given, so it gets its own
    // box to clear rather than wiping the settings panel above it.
    const reportArea = makeElement("div", "report-area");
    container.appendChild(reportArea);
    renderProblemReport(reportArea, app.problems);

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

    const activeRecord = listSlots().find(function (record) { return record.slotId === app.activeSlotId; });
    const activeSlotName = activeRecord ? activeRecord.name : "this save";

    savePanel.appendChild(makeElement("p", "hint",
        "You are playing \"" + activeSlotName + "\". The game saves to this browser"
        + " automatically after every action. Saves live in this browser only - they do"
        + " not follow you to a different computer, which is what Export is for."));

    savePanel.appendChild(makeButton("Rename this save", "secondary-button", function () {
        const newName = window.prompt("Name this save:", activeSlotName);
        if (newName === null) {
            return;
        }
        renameSlot(app.activeSlotId, newName);
        app.refresh();
    }));

    savePanel.appendChild(makeButton("Export this save to a file", "secondary-button", function () {
        exportSlotAsFile(app.activeSlotId, activeSlotName);
    }));

    savePanel.appendChild(makeButton("Switch to another save", "secondary-button", function () {
        requestSlotPickerOnNextLoad();
        window.location.reload();
    }));

    const resetButton = makeButton("Start this save completely over", "danger-button", function () {
        const confirmed = window.confirm(
            "This deletes the progress in \"" + activeSlotName + "\" and starts that save"
            + " over. There is no way back. Continue?");
        if (confirmed) {
            const freshState = createNewGameState(app.store);
            ensureFreeBaitAvailable(app.store, freshState);
            saveGame(freshState, slotStorageKey(app.activeSlotId));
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
    updateTimeTint(app);
    drawHeader(app);
    drawTabs(app);

    const container = byId("app-screen");
    clearChildren(container);

    // A one-line reminder that the content report has something in it.
    if (app.currentScreen !== "more") {
        const banner = makeProblemSummaryBanner(app.problems, function () {
            app.showScreen("more");
        });
        if (banner) {
            container.appendChild(banner);
        }
    }

    if (app.currentScreen === "more") {
        const dataContainer = makeElement("div", "screen-body");
        container.appendChild(dataContainer);
        drawMoreScreen(app, dataContainer);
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
function startApp(app) {
    drawEverything(app);
}
