// ---------------------------------------------------------------------------
// tutorial.js
// The short tour a brand new save starts with: what each step says, and
// where the player is in it. The card itself is drawn by
// js/ui/view-tutorial.js.
//
// Angel, 2026-09-28: lightly touch on everything needed to get going -
// casting and fighting, selling, catching big fish and selling the same kind
// again, moving to new water, and the journal - without over-explaining.
// No prices or numbers: the economy is still being balanced, so anything
// with a number in it would go out of date.
//
// Where the player is lives in gameState.settings.tutorial:
//     { on: true, step: 0 }
// A new game starts with it on at step 0 (the "want a tour?" welcome). A
// save made before the tutorial existed loads with it off - see
// loadGameOrStartNew in save.js - so nobody mid-game gets a tour they never
// asked for. It can be switched back on from the More tab.
// ---------------------------------------------------------------------------

/**
 * Every step, in order. screen is the tab the step talks about - moving to
 * a step switches to that tab, so the player can see what is being
 * described. Each entry in text is one short paragraph.
 *
 * Step 0 is the welcome, which asks whether the player wants the tour at
 * all. Turning the tutorial back on from the menu skips it, since the answer
 * is already yes.
 */
const TUTORIAL_STEPS = [
    {
        id: "welcome",
        screen: "fish",
        title: "Welcome to Fish Happens!",
        text: [
            "Want a quick tour of the basics? It only takes a minute, and you can close it at any time.",
            "If you would rather find things out yourself, that's fine too. The tour can be turned back on from the More tab."
        ]
    },
    {
        id: "cast",
        screen: "fish",
        title: "Casting",
        text: [
            "Press CAST, or the Space key, to throw out your line. A bar slides across - tap to stop it.",
            "Where you stop it decides how deep your bait lands. Different fish live at different depths, so try them all."
        ]
    },
    {
        id: "bite",
        screen: "fish",
        title: "Bites and fights",
        text: [
            "Now wait for a tug. When it comes, stop the bar inside the target to set the hook. Too early and the fish is spooked.",
            "Hooked fish fight back. Follow what the screen tells you - pull in rhythm, ease off when it runs, keep the marker in the green. Push too hard and the line can snap."
        ]
    },
    {
        id: "setup",
        screen: "gear",
        title: "Your setup",
        text: [
            "This is your rod, reel and line, and whatever is on the end of it. Each fish has its own tastes: a bait or lure it likes, a depth, a time of day, even the weather.",
            "Worms never run out, so you can always fish. Try other bait and lures to find fish that ignore worms."
        ]
    },
    {
        id: "sell",
        screen: "livewell",
        title: "Selling your catch",
        text: [
            "What you catch goes into your Livewell. It only holds so many, so come here to sell and make room.",
            "Bigger fish are worth more than small ones of the same kind. Each card shows how a fish's price was worked out."
        ]
    },
    {
        id: "strategy",
        screen: "livewell",
        title: "Making more money",
        text: [
            "Selling the same kind of fish again makes the buyer pay a little more each time. The bonus fades if you stop selling that fish for a while.",
            "So once you find a good fish, work out how to catch it, keep catching it, and aim for the big ones."
        ]
    },
    {
        id: "market",
        screen: "fish",
        title: "The market",
        text: [
            "Now and then the market wants something in particular, and pays extra for it for a while. It shows up here on the Fish tab.",
            "It only asks for the kinds of fish you have already come across."
        ]
    },
    {
        id: "journal",
        screen: "journal",
        title: "The journal",
        text: [
            "Every fish you meet ends up here. One that bit but got away shows a jumbled name and a few hints.",
            "Catch it and you learn more about what it likes. Catch it a few more times and you'll know everything. Filling the journal is how you learn to catch the rarer fish."
        ]
    },
    {
        id: "travel",
        screen: "fish",
        title: "New water",
        text: [
            "Each place has its own fish. Use Travel somewhere else under Where and when to see the map.",
            "You start at the creek. Rivers come next, then lakes, then the ocean. Each step pays more, but its fish need better gear."
        ]
    },
    {
        id: "shop",
        screen: "shop",
        title: "The shop",
        text: [
            "Spend your money here on bait, lures, gear and boxes. Each box holds one random item - better water sells better boxes.",
            "Gear wears out as you use it, and bigger water needs gear built for it, so check back as you move up."
        ]
    },
    {
        id: "done",
        screen: "fish",
        title: "That's the basics",
        text: [
            "Head back to the Fish tab and start casting. Everything else you'll pick up as you go.",
            "You can take this tour again any time from the More tab."
        ]
    }
];

/**
 * The tutorial block from the save, filled in if it is missing or damaged.
 */
function getTutorialState(gameState) {
    const settings = gameState.settings || (gameState.settings = {});
    const tutorial = settings.tutorial;

    if (!tutorial || typeof tutorial !== "object") {
        settings.tutorial = { on: false, step: 0 };
        return settings.tutorial;
    }
    if (typeof tutorial.step !== "number" || tutorial.step < 0 || tutorial.step >= TUTORIAL_STEPS.length) {
        tutorial.step = 0;
    }
    tutorial.on = tutorial.on === true;
    return tutorial;
}

/**
 * The step to show right now, or null when the tutorial is off.
 */
function currentTutorialStep(gameState) {
    const tutorial = getTutorialState(gameState);
    return tutorial.on ? TUTORIAL_STEPS[tutorial.step] : null;
}

/**
 * Moves forwards (+1) or back (-1) a step. Going past the last step closes
 * the tutorial. Returns the new step, or null if it just closed.
 */
function moveTutorialStep(gameState, direction) {
    const tutorial = getTutorialState(gameState);
    const nextStep = tutorial.step + direction;

    if (nextStep >= TUTORIAL_STEPS.length) {
        closeTutorial(gameState);
        return null;
    }

    tutorial.step = Math.max(0, nextStep);
    return TUTORIAL_STEPS[tutorial.step];
}

/**
 * Turns the tutorial off. It starts from the top if turned back on.
 */
function closeTutorial(gameState) {
    const tutorial = getTutorialState(gameState);
    tutorial.on = false;
    tutorial.step = 0;
}

/**
 * Turns the tutorial back on from the menu. Skips the welcome - asking
 * "want a tour?" of someone who just asked for one would be silly.
 */
function restartTutorial(gameState) {
    const tutorial = getTutorialState(gameState);
    tutorial.on = true;
    tutorial.step = 1;
    return TUTORIAL_STEPS[tutorial.step];
}
