// ---------------------------------------------------------------------------
// view-slots.js
// The "choose a save" menu - shown before the game itself, whenever there is
// an actual choice of save to make. See decideStartupSlot() in
// js/game/save-slots.js for when that is. (Roadmap Phase 18, your item 11.)
// ---------------------------------------------------------------------------

/**
 * Turns a slot's raw save text into a downloadable file, so a save can be
 * kept somewhere other than this one browser - saves live in browser storage
 * only, and do not follow you to a different computer.
 */
function exportSlotAsFile(slotId, slotName) {
    const raw = window.localStorage.getItem(slotStorageKey(slotId));
    if (raw === null) {
        window.alert("There is nothing saved in \"" + slotName + "\" yet.");
        return;
    }

    const safeName = (slotName || "save").toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    const fileName = "fish-happens-" + (safeName || "save") + ".json";

    const blob = new Blob([raw], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * One save in the list: its name, a quick summary of where it is, and the
 * actions you can take on it without opening it.
 */
function makeSlotCard(store, record, onSlotChosen, rerender) {
    const card = makeElement("div", "slot-card");

    const heading = makeElement("div", "gear-heading");
    heading.appendChild(makeElement("span", "gear-name", record.name));
    card.appendChild(heading);

    const summary = peekSlotSummary(store, record.slotId);
    if (summary) {
        const parts = [];
        if (typeof summary.day === "number") {
            parts.push("Day " + summary.day);
        }
        if (typeof summary.money === "number") {
            parts.push(formatMoney(summary.money));
        }
        if (summary.locationName) {
            parts.push("at " + summary.locationName);
        }
        card.appendChild(makeElement("p", "hint", parts.length > 0 ? parts.join(", ") : "An empty save."));
    } else {
        card.appendChild(makeElement("p", "warn-line", "This save could not be read."));
    }

    card.appendChild(makeButton("Play", "primary-button", function () {
        onSlotChosen(record.slotId);
    }));

    const secondaryRow = makeElement("div", "button-row");

    secondaryRow.appendChild(makeButton("Rename", "secondary-button", function () {
        const newName = window.prompt("Name this save:", record.name);
        if (newName === null) {
            return;
        }
        renameSlot(record.slotId, newName);
        rerender();
    }));

    secondaryRow.appendChild(makeButton("Copy", "secondary-button", function () {
        copySlot(record.slotId);
        rerender();
    }));

    secondaryRow.appendChild(makeButton("Export", "secondary-button", function () {
        exportSlotAsFile(record.slotId, record.name);
    }));

    card.appendChild(secondaryRow);

    card.appendChild(makeButton("Delete this save", "danger-button", function () {
        const confirmed = window.confirm(
            "Delete \"" + record.name + "\"? There is no way back.");
        if (confirmed) {
            deleteSlot(record.slotId);
            rerender();
        }
    }));

    return card;
}

/**
 * Draws the whole picker screen into the page, in place of the app's normal
 * header, tabs and screen. onSlotChosen is called with the chosen slotId
 * once the player picks (or makes) a save to play.
 */
function renderSlotPickerScreen(store, onSlotChosen) {
    const header = byId("app-header");
    clearChildren(header);
    header.appendChild(makeElement("div", "app-title", "Fish Happens"));

    clearChildren(byId("app-tabs"));

    const container = byId("app-screen");
    clearChildren(container);

    const body = makeElement("div", "screen-body");

    function rerender() {
        renderSlotPickerScreen(store, onSlotChosen);
    }

    body.appendChild(makePanel("Choose a save", [
        makeElement("p", "hint",
            "Saves live in this browser only - they do not follow you to a different"
            + " computer. Export a save if you want a copy kept somewhere else.")
    ]));

    const slots = listSlots();
    const listBox = makeElement("div", "slot-list");

    if (slots.length === 0) {
        listBox.appendChild(makeElement("p", "hint", "No saves yet. Start one below."));
    } else {
        for (const record of slots) {
            listBox.appendChild(makeSlotCard(store, record, onSlotChosen, rerender));
        }
    }
    body.appendChild(listBox);

    const actionsPanel = makeElement("section", "panel");

    const importInput = makeElement("input", null);
    importInput.type = "file";
    importInput.accept = ".json,application/json";
    importInput.style.display = "none";
    importInput.addEventListener("change", function () {
        const file = importInput.files && importInput.files[0];
        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = function () {
            const result = importSlotFromText(String(reader.result), file.name.replace(/\.json$/i, ""));
            if (!result.ok) {
                window.alert(result.message);
                return;
            }
            onSlotChosen(result.slotId);
        };
        reader.readAsText(file);
    });
    actionsPanel.appendChild(importInput);

    const actionsRow = makeElement("div", "button-row");
    actionsRow.appendChild(makeButton("+ New save", "primary-button", function () {
        onSlotChosen(createNewSlot(store));
    }));
    actionsRow.appendChild(makeButton("Import a save file", "secondary-button", function () {
        importInput.click();
    }));
    actionsPanel.appendChild(actionsRow);

    body.appendChild(actionsPanel);
    container.appendChild(body);
}
