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
export function makeElement(tagName, className, textContent) {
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
export function makeBox(tagName, className, children) {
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
export function makeButton(label, className, whenPressed) {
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
export function makeDropdown(labelText, options, selectedValue, whenChanged) {
    const wrapper = makeElement("label", "field");
    wrapper.appendChild(makeElement("span", "field-label", labelText));

    const select = makeElement("select", "field-input");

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
export function clearChildren(element) {
    while (element.firstChild) {
        element.removeChild(element.firstChild);
    }
}

/**
 * Finds one element on the page by its id attribute.
 */
export function byId(elementId) {
    return document.getElementById(elementId);
}

/**
 * A titled panel, which is the basic building block of every screen here.
 */
export function makePanel(titleText, children) {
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
 * A "name on the left, value on the right" row.
 */
export function makeStatRow(labelText, valueText, extraClassName) {
    const row = makeElement("div", "stat-row" + (extraClassName ? " " + extraClassName : ""));
    row.appendChild(makeElement("span", "stat-label", labelText));
    row.appendChild(makeElement("span", "stat-value", valueText));
    return row;
}

/**
 * A small coloured word, used for rarity and for catch type.
 * The rarity name becomes part of the class so the colours live in the CSS and
 * a brand new rarity added to game_config just picks up the default styling.
 */
export function makeTag(text, kindName) {
    return makeElement("span", "tag tag-" + String(kindName).toLowerCase(), text);
}
