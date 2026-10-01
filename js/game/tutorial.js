// ---------------------------------------------------------------------------
// tutorial.js
// The new-player tutorial: what it says, and whether it is switched on. The
// screens are drawn by js/ui/view-tutorial.js.
//
// HOW IT WORKS (Angel, 2026-10-01): the tutorial is not the real game. It is
// a practice catch, set up the same way every time - a new player's
// starting rod and a worm, at the starting creek, with an easy fish that
// always bites. It pauses as each part of the catch begins, explains it, and
// waits for the player to press OK before carrying on, so everything can be
// read before it has to be played. Nothing in it counts: it runs on a
// throwaway copy of a brand new save, the same way Developer mode's
// "Practice a catch" does (js/ui/dev-practice.js).
//
// After the catch, a few more cards cover selling, the market, the journal,
// new water and the shop. Then it says it is closing, and how to get it
// back, and drops the player back into their game.
//
// Angel, 2026-09-28: lightly touch on everything needed to get going,
// without over-explaining. No prices or numbers: the economy is still being
// balanced, so anything with a number in it would go out of date.
//
// Whether it is on lives in gameState.settings.tutorial:
//     { on: true, step: 0 }
// "on" means "offer the tutorial when this save is opened". A new game
// starts with it on. Finishing it, skipping it or leaving it switches it
// off. A save made before the tutorial existed loads with it off - see
// loadGameOrStartNew in save.js. It can be played again from the More tab.
// (step is no longer used; it is kept so older saves still read cleanly.)
// ---------------------------------------------------------------------------

/**
 * The practice catch: which fish, and how easy it is. These are the same
 * dials as Developer mode's Practice a catch (makePracticeDialsForRarity,
 * js/ui/dev-practice.js), set gentle so a first-timer can land it.
 */
const TUTORIAL_PRACTICE = {
    fishId: "bluegill",
    rarity: "common",
    sizePercent: 60,
    aggression: 0.1,
    hooksetBarMs: 2200,
    hooksetTargetPercent: 40,
    rodPullBeats: 3,
    stamina: 3,
    tensionBandWidth: 0.45,
    headsUpPercent: 0,
    alwaysFight: true,
    ignoreGearLimits: true
};

/**
 * The first card: what the tutorial is, before it starts.
 */
const TUTORIAL_INTRO = {
    title: "Welcome to Fish Happens!",
    text: [
        "Want to learn the basics with a practice catch? The game pauses at each step to explain what is about to happen, so take your time.",
        "Nothing in the practice counts - it won't touch your money, gear or journal. You can leave it at any time."
    ]
};

/**
 * What to say as each part of the catch begins, by the stage's name (the
 * names setStage uses in js/ui/minigame-*.js). Each is shown once, before
 * that part starts moving.
 */
const TUTORIAL_STAGE_TIPS = {
    cast: {
        title: "Casting",
        text: [
            "When you press OK, a bar starts sliding across. Tap STOP (or press Space) to stop it.",
            "Where you stop it decides how deep your bait lands: shallow, mid or deep. Different fish live at different depths."
        ]
    },
    wait: {
        title: "Waiting for a bite",
        text: [
            "Your bait is in the water. Now be patient - don't tap yet.",
            "Watch the water. When a fish bites, a gold \"!\" pops up. That is your signal to strike."
        ]
    },
    bite: {
        title: "It bit!",
        text: [
            "The \"!\" is up. When you press OK, tap STRIKE as fast as you can.",
            "A quick strike hooks the fish better. Too slow, and it might let go."
        ]
    },
    hookset: {
        title: "Setting the hook",
        text: [
            "Next a bar fills up. Tap SET to stop it inside the target.",
            "The bright strip in the middle is a perfect set. Miss the target and the fish may get away."
        ]
    },
    rodpull: {
        title: "Rod pull",
        text: [
            "The fish is fighting. Rings will close in on circles, one after another.",
            "Watch the rhythm first, then tap as each ring lands on its circle."
        ]
    },
    fight: {
        title: "Wear it out",
        text: [
            "Hold the button (or Space) to pull, and let go to ease off. Keep the marker in the green band.",
            "If the fish runs, let go and let it take line. Pulling too hard can snap your line."
        ]
    },
    reelin: {
        title: "Reel it in",
        text: [
            "Almost there! Tap to keep the marker in the green. The middle reels fastest.",
            "If the game warns that the fish is about to jump or dive, stop tapping until it passes."
        ]
    },
    headsup: {
        title: "Heads up!",
        text: [
            "A surprise! Tap to hold the needle in the green until the bar fills.",
            "Get it right and the fish sells for more."
        ]
    }
};

/**
 * Shown when the practice fish gets away - it can happen, and it is fine.
 */
const TUTORIAL_GOT_AWAY = {
    title: "It got away!",
    text: [
        "That happens to everyone, and it happens a lot in the real game too.",
        "You can try the practice catch again, or carry on with the rest of the tutorial."
    ]
};

/**
 * The cards after the catch. screen is the tab shown behind the card, so the
 * player can see the part of the game it is about.
 */
const TUTORIAL_AFTER_CATCH = [
    {
        id: "sell",
        screen: "livewell",
        title: "Selling your catch",
        text: [
            "In the real game, what you catch goes into your Livewell. It only holds so many, so come here to sell and make room.",
            "Bigger fish are worth more than small ones of the same kind."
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
            "Now and then the market wants something in particular, and pays extra for it for a while. It shows up on the Fish tab.",
            "It only asks for the kinds of fish you have already come across."
        ]
    },
    {
        id: "journal",
        screen: "journal",
        title: "The journal",
        text: [
            "Every fish you meet ends up here. One that bit but got away shows a jumbled name and a few hints.",
            "Catch it and you learn more about what it likes: its bait, depth, time of day and weather. Filling the journal is how you learn to catch the rarer fish."
        ]
    },
    {
        id: "travel",
        screen: "fish",
        title: "New water",
        text: [
            "Each place has its own fish. Use Travel somewhere else on the Fish tab to see the map.",
            "You start at the creek. Rivers come next, then lakes, then the ocean. Each step pays more, but its fish need better gear."
        ]
    },
    {
        id: "shop",
        screen: "shop",
        title: "The shop",
        text: [
            "Spend your money here on bait, lures, gear and boxes. Each box holds one random item - better water sells better boxes.",
            "Worms never run out, so you can always fish. Try other bait and lures to find fish that ignore worms."
        ]
    },
    {
        id: "done",
        screen: "fish",
        title: "That's the basics",
        text: [
            "The tutorial will close now, and you'll be back at the creek with your real game.",
            "You can play it again any time from the More tab."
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
    tutorial.on = tutorial.on === true;
    tutorial.step = 0;
    return tutorial;
}

/**
 * True when the tutorial should be offered as this save opens.
 */
function tutorialIsOn(gameState) {
    return getTutorialState(gameState).on;
}

/**
 * Switches the tutorial off - finished, skipped or left part-way.
 */
function closeTutorial(gameState) {
    getTutorialState(gameState).on = false;
}

/**
 * Switches the tutorial on, for when the player asks for it from the menu.
 */
function restartTutorial(gameState) {
    getTutorialState(gameState).on = true;
}

/**
 * The tip for the part of the catch just starting, or null when there is
 * none or it has already been shown this practice. alreadyShown is a plain
 * object of stage names, kept by the caller for one practice catch.
 */
function takeTutorialStageTip(stageName, alreadyShown) {
    const tip = TUTORIAL_STAGE_TIPS[stageName];
    if (!tip || alreadyShown[stageName]) {
        return null;
    }
    alreadyShown[stageName] = true;
    return tip;
}
