// ---------------------------------------------------------------------------
// dom.js
// Small helpers for building screen elements.
//
// If you have written any C#, think of makeElement as a constructor: it makes
// one thing, sets a couple of properties on it, and hands it back. Building the
// page out of these instead of pasting HTML strings means a stray quote in a
// fish description can never break the layout.
// ---------------------------------------------------------------------------

/**
 * Creates one element.
 *   makeElement("p", "hint", "Nothing's biting.")
 * gives you <p class="hint">Nothing's biting.</p>
 */
/**
 * Creates one SVG element and sets its attributes in one go.
 *   makeSvgNode("circle", { cx: 20, cy: 20, r: 8 })
 * SVG elements need their own namespaced creation call, which is the only
 * reason this is not just makeElement - everything else about it is the
 * same idea. Shared by every screen that draws its own art in code rather
 * than loading an image file: js/ui/silhouette.js, js/ui/time-icon.js,
 * js/ui/fishart.js.
 */
function makeSvgNode(tagName, attributes) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tagName);
    for (const attributeName of Object.keys(attributes)) {
        node.setAttribute(attributeName, String(attributes[attributeName]));
    }
    return node;
}

function makeElement(tagName, className, textContent) {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }
    if (textContent !== undefined && textContent !== null) {
        element.textContent = String(textContent);
    }

    return element;
}

/**
 * Creates an element and puts several children inside it in one go.
 */
function makeBox(tagName, className, children) {
    const element = makeElement(tagName, className);
    for (const child of children) {
        if (child) {
            element.appendChild(child);
        }
    }
    return element;
}

/**
 * Creates a button that runs a function when tapped or clicked.
 * Pointer events cover mouse and touch with the same code path.
 */
function makeButton(label, className, whenPressed) {
    const button = makeElement("button", className, label);
    button.type = "button";
    button.addEventListener("click", whenPressed);
    return button;
}

/**
 * Creates a labelled dropdown.
 *
 * options is a list of { value, label }.
 * The function whenChanged is handed the newly selected value.
 */
function makeDropdown(labelText, options, selectedValue, whenChanged) {
    const wrapper = makeElement("label", "field");
    wrapper.appendChild(makeElement("span", "field-label", labelText));

    const select = makeElement("select", "field-input");

    // When nothing in the list is the current choice - a required slot whose
    // line just broke, say - lead with a "pick one" line. Without it the
    // browser shows the first real option as if it were already chosen, and
    // picking that same option again never counts as a change, so a player
    // with only one spare line could never put it on.
    const somethingMatches = options.some(option => option.value === selectedValue);
    if (!somethingMatches) {
        const placeholder = makeElement("option", null, "- pick one -");
        placeholder.value = "";
        placeholder.selected = true;
        placeholder.disabled = true;
        select.appendChild(placeholder);
    }

    for (const option of options) {
        const optionElement = makeElement("option", null, option.label);
        optionElement.value = option.value === null ? "" : option.value;
        if (option.value === selectedValue) {
            optionElement.selected = true;
        }
        select.appendChild(optionElement);
    }

    select.addEventListener("change", function () {
        whenChanged(select.value === "" ? null : select.value);
    });

    wrapper.appendChild(select);
    return wrapper;
}

/**
 * Empties an element of everything inside it, ready to be redrawn.
 */
function clearChildren(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

/**
 * Finds one element on the page by its id attribute.
 */
function byId(elementId) {
    return document.getElementById(elementId);
}

/**
 * A titled panel, which is the basic building block of every screen here.
 */
function makePanel(titleText, children) {
    const panel = makeElement("section", "panel");

    if (titleText) {
        panel.appendChild(makeElement("h2", "panel-title", titleText));
    }
    for (const child of children) {
        if (child) {
            panel.appendChild(child);
        }
    }

    return panel;
}

/**
 * A row of chips - the game's standard way of switching between the parts of
 * one screen. Every screen with sections builds its chips this way, so they
 * all behave the same and there is one place to change how a chip works.
 *
 * sections is a list of { name, label }. whenChosen is handed the name.
 */
function makeChipRow(sections, activeName, whenChosen) {
    const chips = sections.map(function (section) {
        return makeButton(section.label,
            section.name === activeName ? "chip chip-on" : "chip",
            function () {
                whenChosen(section.name);
            });
    });

    return makeBox("div", "chip-row", chips);
}

/**
 * A heading for one group inside a list, for screens that sort what they show
 * into labelled compartments rather than one long run of cards. The count sits
 * on the right, the way a stat row's value does.
 */
function makeSectionHeader(titleText, countText) {
    const header = makeElement("div", "section-header");
    header.appendChild(makeElement("span", "section-header-title", titleText));

    if (countText) {
        header.appendChild(makeElement("span", "section-header-count", countText));
    }

    return header;
}

/**
 * A "name on the left, value on the right" row.
 */
function makeStatRow(labelText, valueText, extraClassName) {
    const row = makeElement("div", "stat-row" + (extraClassName ? " " + extraClassName : ""));
    row.appendChild(makeElement("span", "stat-label", labelText));
    row.appendChild(makeElement("span", "stat-value", valueText));
    return row;
}

/**
 * A stat row whose label explains itself. Hovering the label with the mouse,
 * or tapping it on a phone, pops up tipText in a small box - what the stat
 * does and what it means in the game. The box itself is pure CSS (.has-tip
 * in components.css), so it never needs code to open or close.
 */
function makeStatRowWithTip(labelText, valueText, tipText, extraClassName) {
    const row = makeStatRow(labelText, valueText, extraClassName);
    if (tipText) {
        const label = row.querySelector(".stat-label");
        label.classList.add("has-tip");
        label.setAttribute("data-tip", tipText);
        label.setAttribute("tabindex", "0");
        label.setAttribute("title", "");
        label.setAttribute("aria-label", labelText + ": " + tipText);
    }
    return row;
}

/**
 * A small coloured word, used for rarity and for catch type.
 * The rarity name becomes part of the class so the colours live in the CSS and
 * a brand new rarity added to game_config just picks up the default styling.
 */
function makeTag(text, kindName) {
    return makeElement("span", "tag tag-" + String(kindName).toLowerCase(), text);
}

/**
 * The tag that says what kind of catch something is: a fish shows its
 * rarity, while junk shows "Junk" and treasure (special.json) shows
 * "Treasure" - a plastic bag marked "Rare" is silly (Angel, 2026-10-14).
 * Junk and treasure keep a rarity in their files for the game's own sums;
 * it is just never shown.
 */
function makeCatchKindTag(catchable) {
    if (catchable && catchable.type === "junk") {
        return makeTag("Junk", "junk");
    }
    if (catchable && catchable.type === "special") {
        return makeTag("Treasure", "treasure");
    }
    const rarity = (catchable && catchable.rarity) || "common";
    return makeTag(capitaliseFirstLetter(rarity), rarity);
}

/**
 * The rarity whose colours a catch is drawn in: its own for a fish, plain
 * common for junk and treasure, which show no rarity.
 */
function catchLookRarity(catchable) {
    return catchable && catchable.type === "fish" && catchable.rarity ? catchable.rarity : "common";
}
