// ---------------------------------------------------------------------------
// view-errors.js
// The content problem report.
//
// The design spec calls validation messages a core feature rather than a
// nicety, so this screen is built to be read rather than skimmed past. Every
// row names the file, the entry and the field, says what is wrong in plain
// words, and where it can, suggests the word you probably meant.
// ---------------------------------------------------------------------------

import { makeElement, makeBox, makeButton, makePanel, clearChildren } from "./dom.js";

const SEVERITY_ORDER = ["error", "warning", "note"];

const SEVERITY_DESCRIPTIONS = {
    error: {
        title: "Errors",
        meaning: "The game cannot use these entries, so they have been left out until they are fixed."
    },
    warning: {
        title: "Warnings",
        meaning: "These entries loaded, but they probably will not behave the way you meant."
    },
    note: {
        title: "Notes",
        meaning: "Almost certainly fine. Usually a field the game does not use, which is worth a"
            + " glance in case it is a spelling slip."
    }
};

function countBySeverity(problems, severityName) {
    let count = 0;
    for (const problem of problems) {
        if (problem.severity === severityName) {
            count += 1;
        }
    }
    return count;
}

/**
 * Builds the one-line summary that sits at the top of the Fish screen.
 */
export function makeProblemSummaryBanner(problems, whenPressed) {
    const errorCount = countBySeverity(problems, "error");
    const warningCount = countBySeverity(problems, "warning");
    const noteCount = countBySeverity(problems, "note");

    if (errorCount === 0 && warningCount === 0 && noteCount === 0) {
        return null;
    }

    const parts = [];
    if (errorCount > 0)   { parts.push(errorCount + (errorCount === 1 ? " error" : " errors")); }
    if (warningCount > 0) { parts.push(warningCount + (warningCount === 1 ? " warning" : " warnings")); }
    if (noteCount > 0)    { parts.push(noteCount + (noteCount === 1 ? " note" : " notes")); }

    const toneClass = errorCount > 0 ? "banner banner-bad" : "banner banner-warn";
    const banner = makeElement("div", toneClass);

    banner.appendChild(makeElement("span", "banner-text",
        "Content check: " + parts.join(", ") + "."));
    banner.appendChild(makeButton("Show me", "link-button", whenPressed));

    return banner;
}

/**
 * Builds one row describing a single problem.
 */
function makeProblemRow(problem) {
    const row = makeElement("div", "problem problem-" + problem.severity);

    const heading = makeElement("div", "problem-heading");
    heading.appendChild(makeElement("span", "problem-file", problem.fileName));

    if (problem.entryLabel) {
        heading.appendChild(makeElement("span", "problem-arrow", "›"));
        heading.appendChild(makeElement("span", "problem-entry", problem.entryLabel));
    }
    if (problem.fieldPath) {
        heading.appendChild(makeElement("span", "problem-arrow", "›"));
        heading.appendChild(makeElement("span", "problem-field", problem.fieldPath));
    }

    row.appendChild(heading);
    row.appendChild(makeElement("p", "problem-message", problem.message));

    if (problem.suggestion) {
        row.appendChild(makeElement("p", "problem-suggestion", problem.suggestion));
    }

    return row;
}

/**
 * Turns the whole report into plain text, so it can be copied into a note or
 * pasted somewhere for help.
 */
function buildPlainTextReport(problems) {
    const lines = ["Fish Happens - content check", ""];

    for (const severityName of SEVERITY_ORDER) {
        const matching = problems.filter(p => p.severity === severityName);
        if (matching.length === 0) {
            continue;
        }
        lines.push(SEVERITY_DESCRIPTIONS[severityName].title.toUpperCase()
            + " (" + matching.length + ")");

        for (const problem of matching) {
            const place = [problem.fileName, problem.entryLabel, problem.fieldPath]
                .filter(part => part && part.length > 0)
                .join(" > ");
            lines.push("  - " + place);
            lines.push("      " + problem.message);
            if (problem.suggestion) {
                lines.push("      " + problem.suggestion);
            }
        }
        lines.push("");
    }

    return lines.join("\n");
}

/**
 * Draws the whole report into a container element.
 */
export function renderProblemReport(container, problems) {
    clearChildren(container);

    if (problems.length === 0) {
        container.appendChild(makePanel("Content check", [
            makeElement("p", "good-news",
                "Everything in your data folder loaded cleanly. No problems found."),
            makeElement("p", "hint",
                "This screen is where spelling mistakes and broken references in your JSON files"
                + " will show up. It is worth glancing at after every batch of new content.")
        ]));
        return;
    }

    const intro = makeElement("p", "hint",
        "Each row names the file, then the entry, then the field. Fix the errors first -"
        + " those entries are not in the game at all until they load.");

    const copyButton = makeButton("Copy this report as text", "secondary-button", function () {
        const reportText = buildPlainTextReport(problems);
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(reportText).then(
                () => { copyButton.textContent = "Copied."; },
                () => { copyButton.textContent = "Could not copy - see the browser console."; }
            );
            console.log(reportText);
        } else {
            console.log(reportText);
            copyButton.textContent = "Printed to the browser console.";
        }
    });

    container.appendChild(makePanel("Content check", [intro, copyButton]));

    for (const severityName of SEVERITY_ORDER) {
        const matching = problems.filter(problem => problem.severity === severityName);
        if (matching.length === 0) {
            continue;
        }

        const description = SEVERITY_DESCRIPTIONS[severityName];
        const rows = matching.map(makeProblemRow);

        container.appendChild(makePanel(
            description.title + " (" + matching.length + ")",
            [makeElement("p", "hint", description.meaning), makeBox("div", "problem-list", rows)]
        ));
    }
}
