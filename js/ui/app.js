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

    // Every bagged roll from here on draws from this save's marble bags
    // (js/util/random.js).
    useMarbleBags(gameState.marbleBags, store.gameConfig.marble_bags);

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

// Developer mode has no button a player would stumble on. Tapping the sky
// icon at the top right DEVELOPER_TAPS_NEEDED times in a row, with no more
// than DEVELOPER_TAP_GAP_MS between taps, switches it on - and the same again
// switches it off. The count lives here rather than in the save, since it
// only matters for a few seconds.
const DEVELOPER_TAPS_NEEDED = 7;
const DEVELOPER_TAP_GAP_MS = 1500;
let developerTapCount = 0;
let lastDeveloperTapAt = 0;

/**
 * Switching Developer mode off also switches off Simplified fights, since
 * its switch lives in the Developer tools and would otherwise stay on with
 * no way to see it.
 */
function leaveDeveloperMode(app) {
    app.gameState.settings.simplifiedFights = false;
}

/**
 * Counts one tap on the sky icon, and flips Developer mode on the seventh.
 * From the fourth tap on it says how many are left, the same way a phone's
 * hidden developer settings do, so it is clear something is happening.
 */
function countDeveloperTap(app) {
    const now = Date.now();
    if (now - lastDeveloperTapAt > DEVELOPER_TAP_GAP_MS) {
        developerTapCount = 0;
    }
    lastDeveloperTapAt = now;
    developerTapCount += 1;

    const turningOn = app.gameState.settings.devMode !== true;
    const tapsLeft = DEVELOPER_TAPS_NEEDED - developerTapCount;

    if (tapsLeft <= 0) {
        developerTapCount = 0;
        app.gameState.settings.devMode = turningOn;
        if (!turningOn) {
            leaveDeveloperMode(app);
        }
        app.save();
        showTimeBandBanner(app, app.gameState.world.time,
            turningOn ? "Developer mode is on. Its tools are on the More tab."
                      : "Developer mode is off.");
        app.refresh();
        return;
    }

    if (developerTapCount >= 4) {
        showTimeBandBanner(app, app.gameState.world.time,
            tapsLeft + (tapsLeft === 1 ? " more tap" : " more taps") + " to turn Developer mode "
            + (turningOn ? "on." : "off."));
    }
}

/**
 * The bar across the top: where you are, the time and sky, your money, and
 * how full your livewell and backpack are.
 *
 * Facelift layout (concept A): the place is the title, with the clock, sky
 * and season on one quiet line under it; money sits in a gold pill on the
 * right next to the time-of-day icon; the three "how full is it" counts are
 * small pills underneath, turning orange when something is full.
 */
function drawHeader(app) {
    const header = byId("app-header");
    clearChildren(header);

    const world = app.gameState.world;
    const location = findById(app.store, world.location);

    const topRow = makeElement("div", "app-title-row");

    const logo = makeElement("img", "app-logo");
    logo.src = "assets/icon/icon.svg";
    logo.alt = "";
    logo.width = 30;
    logo.height = 30;
    topRow.appendChild(logo);

    // The place, and one line about when it is.
    const placeBlock = makeElement("div", "app-place");
    placeBlock.appendChild(makeElement("div", "app-place-name", location ? location.name : "Nowhere"));
    placeBlock.appendChild(makeElement("div", "app-place-when",
        formatClock(world.clockMinutes) + " " + capitaliseFirstLetter(world.time || "?")
        + "  \u00b7  " + describeWeather(app.store, app.gameState)
        + "  \u00b7  " + capitaliseFirstLetter(world.season || "?") + ", day " + world.day));
    topRow.appendChild(placeBlock);

    // A button: tapping it opens today's earnings and spending (view-money.js).
    const moneyPill = makeElement("button", "money-pill");
    moneyPill.type = "button";
    moneyPill.appendChild(makeCoinIcon(16));
    moneyPill.appendChild(makeElement("span", "money-pill-amount", formatMoney(app.gameState.money)));
    moneyPill.title = "Money - tap to see what you earned and spent today";
    moneyPill.setAttribute("aria-label", "Money: " + formatMoney(app.gameState.money)
        + ". Show what you earned and spent today.");
    moneyPill.addEventListener("click", function () {
        moneyPill.blur();
        showMoneyPopup(app);
    });
    topRow.appendChild(moneyPill);

    // Carries a one-shot entrance whenever the time band has just changed -
    // set by showTimeBandBanner right before this redraw, consumed here so
    // it never replays on an unrelated refresh. (Design spec 14, item 2.)
    const iconWrap = makeElement("div",
        app.timeJustChanged ? "time-icon-wrap time-icon-changed" : "time-icon-wrap");
    app.timeJustChanged = false;
    iconWrap.appendChild(makeTimeIcon(world.time, 26));

    // The hidden way into Developer mode: tap this icon seven times in a row.
    iconWrap.addEventListener("click", function () {
        countDeveloperTap(app);
    });
    topRow.appendChild(iconWrap);

    header.appendChild(topRow);

    const statusStrip = makeElement("div", "status-strip");

    function addStatus(labelText, used, capacity) {
        const isFull = used >= capacity;
        const pill = makeElement("div", isFull ? "status-pill status-pill-full" : "status-pill");
        pill.appendChild(makeElement("span", "status-label", labelText));
        pill.appendChild(makeElement("span", "status-value", used + "/" + capacity));
        statusStrip.appendChild(pill);
    }

    addStatus("Livewell", getUsedSlots(app.gameState, "livewell"),
        getCapacity(app.store, app.gameState, "livewell"));

    // The two backpack compartments, so a full bag is spotted before a box
    // or a shop trip has nowhere to put what it hands over.
    addStatus("Backpack", getUsedSlots(app.gameState, "gear"),
        getCapacity(app.store, app.gameState, "gear"));
    addStatus("Bait", getUsedSlots(app.gameState, "bait"),
        getCapacity(app.store, app.gameState, "bait"));

    header.appendChild(statusStrip);
}

/**
 * The tab bar along the bottom of the screen, where a thumb can reach it.
 * Each tab is an icon with its name under it, at least 44 pixels tall so it
 * works on a phone.
 */
function drawTabs(app) {
    const tabBar = byId("app-tabs");
    clearChildren(tabBar);

    for (const screen of SCREENS) {
        const isActive = app.currentScreen === screen.screenName;

        // The More tab shows a count when something needs looking at.
        // Only in Developer mode - a player has no use for the content report.
        const showContentProblems = app.gameState.settings.devMode === true;
        let label = screen.label;
        if (screen.screenName === "more" && showContentProblems) {
            const errorCount = app.problems.filter(p => p.severity === "error").length;
            if (errorCount > 0) {
                label += " (" + errorCount + ")";
            }
        }

        const button = makeButton("", isActive ? "tab tab-on" : "tab", function () {
            app.showScreen(screen.screenName);
        });
        const icon = makeIcon(screen.screenName, 22);
        if (icon) {
            button.appendChild(icon);
        }
        button.appendChild(makeElement("span", "tab-label", label));
        if (isActive) {
            button.setAttribute("aria-current", "page");
        }

        if (screen.screenName === "more" && showContentProblems
            && app.problems.some(p => p.severity === "error")) {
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
            if (settingName === "devMode" && app.gameState.settings.devMode !== true) {
                leaveDeveloperMode(app);
            }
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
 * "primary" - the one action button. Clicking always works in the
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
 * "effects" or "ambience". Updates as you drag - the ambience you can hear
 * follows the slider live - but only saves once you let go (or press an
 * arrow key) - saving on every pixel of a drag would mean a lot of writes to
 * local storage for no benefit.
 */
function makeVolumeSliderRow(app, sliderName, title, explanation) {
    const row = makeElement("div", "setting-row");

    const textBlock = makeElement("div", "setting-text");
    textBlock.appendChild(makeElement("span", "setting-name", title));
    textBlock.appendChild(makeElement("span", "setting-explanation", explanation));
    row.appendChild(textBlock);

    const sound = app.gameState.settings.sound || {};
    const defaultVolume = getSoundSettings(app.gameState)[sliderName];
    const currentPercent = Math.round((typeof sound[sliderName] === "number" ? sound[sliderName] : defaultVolume) * 100);

    const slider = makeElement("input", "volume-slider");
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "5";
    slider.value = String(currentPercent);

    const readout = makeElement("span", "volume-readout", currentPercent + "%");

    slider.addEventListener("input", function () {
        readout.textContent = slider.value + "%";
        app.gameState.settings.sound[sliderName] = Number(slider.value) / 100;
        updateAmbience(app);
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

    // --- Game guide ---------------------------------------------------------
    // The player's manual lives in guide.html, next to index.html. It opens in
    // a new tab so the game stays where it was.
    const guidePanel = makeElement("section", "panel");
    guidePanel.appendChild(makeElement("h2", "panel-title", "Player's guide"));
    guidePanel.appendChild(makeElement("p", "hint",
        "Want to dig deeper? The guide covers fighting fish, gear, selling, the"
        + " journal, travel and a few tips from the dock. You can save it as a PDF too."));
    const guideLink = makeElement("a", "secondary-button", "Open the player's guide");
    guideLink.href = "guide.html";
    guideLink.target = "_blank";
    guideLink.rel = "noopener";
    guidePanel.appendChild(guideLink);
    container.appendChild(guidePanel);

    // --- Sound --------------------------------------------------------------
    const soundPanel = makeElement("section", "panel");
    soundPanel.appendChild(makeElement("h2", "panel-title", "Sound"));

    soundPanel.appendChild(makeVolumeSliderRow(app, "master", "Master",
        "Turns everything below down (or up) at once."));
    soundPanel.appendChild(makeVolumeSliderRow(app, "effects", "Effects",
        "Casting, reeling, catching - anything the game does in response to you."));
    soundPanel.appendChild(makeVolumeSliderRow(app, "ambience", "Ambience",
        "Water and wildlife around you."));

    container.appendChild(soundPanel);

    // --- Controls -----------------------------------------------------------
    const controlsPanel = makeElement("section", "panel");
    controlsPanel.appendChild(makeElement("h2", "panel-title", "Controls"));
    controlsPanel.appendChild(makeElement("p", "hint",
        "Clicking or tapping always works in the minigame. These are optional"
        + " keyboard shortcuts for it, and you can set them to whatever feels"
        + " natural to reach for."));

    controlsPanel.appendChild(makeKeyBindingRow(app, "primary", "Main action",
        "Every part of a catch runs on this one button: stop the cast bar, set"
        + " the hook, pull in rhythm, and hold it down to pull while you wear a"
        + " fish out. Enter always works too. On the Fish tab the same key"
        + " starts a cast, just like pressing CAST."));

    controlsPanel.appendChild(makeButton("Reset to Space", "link-button", function () {
        app.gameState.settings.keyBindings = {
            primary: "Space"
        };
        app.save();
        app.refresh();
    }));

    container.appendChild(controlsPanel);

    // --- Tutorial -----------------------------------------------------------
    // How much the game moves (facelift concept B). The water, the Cast
    // button's ripple and the big-moment effects all calm down with this on.
    const motionPanel = makeElement("section", "panel");
    motionPanel.appendChild(makeElement("h2", "panel-title", "Motion"));
    motionPanel.appendChild(makeSettingRow(app, "reduceMotion", "Reduce motion",
        "Keeps the water still and tones down the flashes and shakes. "
        + "Everything still works the same.", "ON", "OFF"));
    container.appendChild(motionPanel);

    container.appendChild(makeTutorialPanel(app));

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

    // --- Developer ----------------------------------------------------------
    // Tools for testing the game itself. None of this shows until Developer
    // mode is on - tap the sky icon at the top right seven times.
    if (app.gameState.settings.devMode === true) {
        drawDeveloperTools(app, container);
    }
}

/**
 * Everything on the More screen that is for building and testing the game
 * rather than playing it: simplified fights, the sound tests, the clock and
 * sky overrides, the content check, and practising a catch. Only drawn in
 * Developer mode.
 */
function drawDeveloperTools(app, container) {
    const developerPanel = makeElement("section", "panel");
    developerPanel.appendChild(makeElement("h2", "panel-title", "Developer"));
    developerPanel.appendChild(makeSettingRow(app, "devMode",
        "Developer mode",
        "Shows the tools below. Tap the sky icon at the top right seven times to"
        + " turn it back on after switching it off.",
        "ON", "OFF"));

    developerPanel.appendChild(makeSettingRow(app, "simplifiedFights",
        "Simplified fights",
        "Every catch stops after setting the hook - no tension meter, no"
        + " pulling against the fish. You still cast, still wait, still have to"
        + " set the hook, and you still catch everything you would have caught."
        + " Rod and line limits still apply.",
        "ON", "OFF"));

    const testButtons = makeElement("div", "button-row");
    testButtons.appendChild(makeButton("Play a test sound", "secondary-button", function () {
        playSound(app, "ui_confirm");
    }));
    testButtons.appendChild(makeButton("Play a synthesized tone", "secondary-button", function () {
        playSound(app, "ui_tick");
    }));
    developerPanel.appendChild(testButtons);

    // The Sunken Chest is rare on purpose (1 cast in 150), so these haul one
    // up on demand at the place you are fishing - the second one forces a
    // bonus item, to see and hear that moment too. (Angel, 2026-10-04.)
    const chestButtons = makeElement("div", "button-row");
    function haulUpChest(forceBonus) {
        const chest = getSunkenChest(app.store);
        if (!chest) {
            return;
        }
        const bonusConfig = app.store.gameConfig.loot_bonus_items;
        if (forceBonus) {
            app.store.gameConfig.loot_bonus_items = { chance: 1, max_extra: 1 };
        }
        let outcome;
        try {
            outcome = finishCastLanded(app.store, app.gameState, {
                catchResult: {
                    catchable: chest.catchable, sizeInPounds: null, isTrophy: false, isWorldRecord: false,
                    conditions: { location: app.gameState.world.location }, chanceOfThisCatch: chest.chance
                },
                gearMessages: [], worldChanges: []
            }, 1);
        } finally {
            app.store.gameConfig.loot_bonus_items = bonusConfig;
        }
        app.save();
        showCatchPopup(app, outcome);
    }
    chestButtons.appendChild(makeButton("Haul up a Sunken Chest", "secondary-button", function () {
        haulUpChest(false);
    }));
    chestButtons.appendChild(makeButton("...with a bonus item", "secondary-button", function () {
        haulUpChest(true);
    }));
    developerPanel.appendChild(chestButtons);

    // Background animals are rare on purpose, so this plays one on demand.
    // It shows on the Fish tab, whatever the place (the lake monster too).
    const animalOptions = WILDLIFE_ANIMALS.map(function (animal) {
        return { value: animal, label: capitaliseFirstLetter(readableId(animal)) };
    });
    developerPanel.appendChild(makeDropdown("Show a background animal", animalOptions, null, function (animal) {
        app.pendingWildlife = animal;
        app.showScreen("fish");
    }));

    container.appendChild(developerPanel);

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
    // box to clear rather than wiping the panels above it.
    const reportArea = makeElement("div", "report-area");
    container.appendChild(reportArea);
    renderProblemReport(reportArea, app.problems);

    container.appendChild(makePracticePanel(app));
}

/**
 * Redraws the header, the tabs and whichever screen is showing.
 */
function drawEverything(app) {
    document.body.classList.toggle("reduce-motion", app.gameState.settings.reduceMotion === true);
    updateTimeTint(app);
    updateAmbience(app);
    drawHeader(app);
    drawTabs(app);

    const container = byId("app-screen");
    clearChildren(container);

    // A one-line reminder that the content report has something in it.
    if (app.currentScreen !== "more" && app.gameState.settings.devMode === true) {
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
    listenForCastKey(app);
    drawEverything(app);

    // A brand new save offers the tutorial. (js/ui/view-tutorial.js.)
    if (tutorialIsOn(app.gameState)) {
        startTutorial(app);
    }
}

/**
 * Lets the main action key (Space unless the player changed it on the More
 * screen) start a cast on the Fish tab, the same as pressing CAST.
 *
 * Space normally scrolls the page down, so on the Fish tab that is switched
 * off for this one key. Typing in a box, or using a dropdown or slider, is
 * left alone, and nothing happens while a catch is already on screen - the
 * minigame listens for the same key itself.
 */
function listenForCastKey(app) {
    function isCastKey(event) {
        return event.code === getKeyBindings(app.gameState).primary;
    }

    function isTypingSomewhere() {
        const focused = document.activeElement;
        if (!focused) {
            return false;
        }
        const tag = focused.tagName;
        return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || focused.isContentEditable;
    }

    function castKeyApplies(event) {
        return app.currentScreen === "fish"
            && isCastKey(event)
            && !isTypingSomewhere()
            && !event.ctrlKey && !event.altKey && !event.metaKey;
    }

    window.addEventListener("keydown", function (event) {
        if (!castKeyApplies(event)) {
            return;
        }

        // Stops Space scrolling the page, and stops it also "clicking"
        // whichever button happened to have focus.
        event.preventDefault();

        if (event.repeat || document.querySelector(".minigame") !== null
            || document.querySelector(".catch-popup") !== null
            || document.querySelector(".tutorial-modal") !== null) {
            return;
        }

        if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
        }

        const castButton = document.querySelector("#app-screen .cast-button");
        if (castButton) {
            castButton.click();
        }
    });

    window.addEventListener("keyup", function (event) {
        if (castKeyApplies(event)) {
            event.preventDefault();
        }
    });
}
