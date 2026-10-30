// ---------------------------------------------------------------------------
// state.js
// The one object that holds everything about the current playthrough.
//
// Anything in here gets written to the save file. Anything NOT in here is
// either loaded content (which lives in the content store) or throwaway UI
// state, and neither of those belongs in a save.
// ---------------------------------------------------------------------------

/**
 * The save format version. Increase this by one whenever you change the shape
 * of the save in a way that old saves would not understand, and add a matching
 * step in save.js so old saves are upgraded rather than thrown away.
 */
const CURRENT_SAVE_VERSION = 2;

/**
 * Builds a brand new game from the values in game_config.json.
 * Every number here comes from content, never from code.
 */
function createNewGameState(store) {
    const config = store.gameConfig;
    const worldDefaults = config.world_defaults || {};

    // The gear the player owns is stored as a list of ids with a unique
    // instance number, because you can own two of the same rod and sell one
    // of them without the other disappearing.
    const gearInventory = [];
    let nextInstanceNumber = 1;

    function addGear(gearId) {
        if (!gearId) {
            return null;
        }
        const instance = { instanceId: "g" + nextInstanceNumber, contentId: gearId };

        // Starter and emergency gear is always fixed, named content with no
        // box roll behind it - it keeps its own rarity, so nothing is rolled
        // onto the instance here. The validator warns if one of these ever
        // points at a rarity-less entry, since that would otherwise read as
        // indestructible by accident.
        const startingCondition = startingConditionFor(store, store.byId[gearId], instance);
        if (startingCondition !== undefined) {
            instance.condition = startingCondition;
        }
        nextInstanceNumber += 1;
        gearInventory.push(instance);
        return instance.instanceId;
    }

    const starterSetup = config.starter_setup || {};

    // Give the player the gear their starting setup uses, then equip it.
    // Bait stays a content id (it is tracked separately, as consumable
    // stacks); every other slot stores the INSTANCE id addGear hands back,
    // not the content id, so durability has something specific to live on
    // even when two starting pieces are identical.
    const equippedSetup = {
        rod:    null,
        reel:   null,
        line:   null,
        bait:   starterSetup.bait || null,
        lure:   null,
        rig:    null
    };

    for (const slotName of Object.keys(equippedSetup)) {
        if (slotName !== "bait" && starterSetup[slotName]) {
            equippedSetup[slotName] = addGear(starterSetup[slotName]);
        }
    }

    for (const gearId of (config.starter_gear || [])) {
        addGear(gearId);
    }

    // Bait is stored as stacks with a remaining-uses count.
    const baitInventory = [];

    function addBaitStack(baitId) {
        const baitEntry = store.byId[baitId];

        // The validator already reports a starter bait that does not exist.
        // Skipping it here means a typo costs the player one bait, not a crash.
        if (!baitEntry) {
            return;
        }

        // The free bait never runs out, so its stack starts unlimited rather
        // than at a normal stack's count (which it would then sit on forever).
        if (config.free_bait === baitId) {
            baitInventory.push({ contentId: baitId, usesRemaining: Infinity, isFreeBait: true });
            return;
        }

        const uses = typeof baitEntry.uses === "number" ? baitEntry.uses : 1;
        baitInventory.push({ contentId: baitId, usesRemaining: uses });
    }

    if (starterSetup.bait) {
        addBaitStack(starterSetup.bait);
    }
    for (const baitId of (config.starter_bait || [])) {
        addBaitStack(baitId);
    }

    return {
        saveVersion: CURRENT_SAVE_VERSION,

        money: typeof config.starting_money === "number" ? config.starting_money : 0,

        // The world runs itself from here. world.js pushes the clock forward
        // after every cast and rolls the sky when a block runs out.
        //
        // time, weather and season are kept as plain words because that is
        // exactly what the catch engine filters on - it never had to learn
        // anything about clocks or weather profiles.
        world: {
            location: config.starting_location || null,
            depth:    worldDefaults.depth   || null,
            time:     worldDefaults.time    || null,
            weather:  worldDefaults.weather || null,
            season:   worldDefaults.season   || null,

            day: 1,

            // What time day 1 starts at, counted in minutes past midnight.
            // 480 is 8am. (Roadmap 3, phase 35.)
            clockMinutes: typeof worldDefaults.start_clock_minutes === "number"
                ? worldDefaults.start_clock_minutes
                : 8 * 60,

            // Which kind of day this is, and how heavy the current sky is.
            dayType: null,
            weatherIntensity: 0,
            blockEndsAtMinutes: 0,

            // A rented boat, or null. See rentBoat/isBoatRentalActive in
            // world.js. Roadmap 2, phase 27.
            boatRental: null,

            // Kept current by refreshBoatOwnership (world.js), from whether
            // gameState.boats is non-empty. Lives on world, not just derived
            // from gameState.boats at read time, so it rides along for free
            // everywhere a worldState gets copied for the catch engine.
            // Roadmap 2, phase 28.
            ownsBoat: false,

            // The size of the boat you are out in right here (0 = on shore),
            // also kept current by refreshBoatOwnership. Far-out water opens
            // when this, or a rental, is at least the size that water needs.
            // (Angel, 2026-10-14.)
            boatSize: 0
        },

        // Places that have been paid for. Anything with unlock_cost 0 is always
        // open and never needs to appear in here.
        unlockedLocations: [],

        equippedSetup: equippedSetup,
        savedSetups: [],

        // The Gear Helper (gear-helper.js): how many times advice has been
        // bought (the first is free), the two goals just paid for while the
        // player picks one, and the one tip they picked, kept so it can be
        // read again until they pay for new advice. One payment, one tip.
        gearHelperUses: 0,
        gearHelperOffer: null,
        gearHelperLastTip: null,

        inventory: {
            gear: gearInventory,
            bait: baitInventory,
            livewell: [],

            // Four trophy walls, one per location tier, instead of one flat
            // display store. (Roadmap 2, phase 31.)
            display_creek: [],
            display_river: [],
            display_lake: [],
            display_ocean: []
        },
        nextInstanceNumber: nextInstanceNumber,

        // How many of each species have been sold, for the price decay.
        soldCounts: {},

        // What the player has discovered.
        journal: {},

        // Fish the player has had a look at without landing - one swam off
        // from the bait, or got away on the line. Keyed by content id. This is
        // what moves a Journal card from "?????" to its second phase. See
        // recordGlimpse in journal.js.
        glimpsed: {},

        // Journal cards the player has paid to learn more about, by content
        // id: 3 for the basic info, 4 for everything. Buying never counts as
        // a catch. See buyJournalInfo in journal.js.
        journalInfoBought: {},

        // Fish whose whole favourite setup was bought on its own, after the
        // rest of the card was known. See buyFavouriteSetup in journal.js.
        favouriteSetupBought: {},

        // Money in and out per in-game day, by category, for the screen
        // behind the money pill. See ledger.js.
        ledger: { days: [] },

        // The venue id of the title the player is wearing, or null. Titles
        // are earned by catching every fish at a venue. See titles.js.
        equippedTitle: null,

        // The livewell tank: which venues' tank looks are unlocked (by
        // mastering that water), which one is showing (null = the plain
        // tank), and whether the tank is folded away. See livewell-tank.js.
        tankLooks: { unlocked: [], chosen: null, hidden: false },

        // How many casts have been made at each location. Read by
        // hasReachedOceanTier (shop.js) to gate the Boats tab; a later
        // phase's familiarity and venue-mastery systems will draw on this
        // history too. See journal.js.
        castsAtLocation: {},

        // How many boxes of each kind have been opened without the promised
        // rarity turning up. See crates.js.
        pityCounters: {},

        // The marble bags that even out luck, one per kind of roll - which
        // marbles are still in each. Empty means every bag starts full, which
        // is also all an older save needs. See js/util/random.js.
        marbleBags: {},

        // The last durability.condition_scale_version this save's gear
        // condition was scaled to (game_config). A new game is already at
        // the current one. See scaleSavedGearCondition in durability.js.
        gearConditionScaleVersion: (store.gameConfig.durability || {}).condition_scale_version || 0,

        // Upgrade ids the player has bought. See upgrades.json.
        upgrades: [],

        // Boat ids the player has bought. Every boat you own adds its room
        // (boats.json "grows"); the one you are in - boardedBoat, set at the
        // dock - decides which far-out water you reach. boardedBoat is left
        // out of a new game on purpose: a save that has never chosen gets
        // put in its biggest boat that fits (refreshBoatOwnership, world.js).
        boats: [],

        // Which side of the boat you fish from, on a boat that has more than
        // one (boats.json "views"; findBoatView in world.js). Only a look.
        boatView: "bow",

        // The rotating sale bonuses currently running, and when the next set
        // is due. See bonuses.js.
        activeBonuses: [],
        nextBonusRollMinute: 0,

        settings: {
            simplifiedFights: false,

            // Keeps the water still and tones down flashes and shakes, for
            // anyone who finds motion on screen uncomfortable. See
            // prefersStillWater in js/ui/water-scene.js.
            reduceMotion: false,

            // Shows developer tools on the More screen, like Practice a
            // catch (js/ui/dev-practice.js). Off for players.
            devMode: false,

            // The new-player tour: whether it is showing, and which step it
            // is on. On for every new game. See js/game/tutorial.js.
            tutorial: {
                on: true,
                step: 0
            },

            // Which key does what in the minigame. Click always works too -
            // these are an optional shortcut, not the only way to play.
            // See getKeyBindings() in view-minigame.js for the fallback used
            // when a save predates this setting or a binding is missing.
            keyBindings: {
                primary: "Space"
            },

            // Master, effects and ambience volume, each 0 to 1. Effects are
            // read by js/ui/sound-engine.js, ambience (the water and wildlife
            // around you) by js/ui/ambience.js. Master starts at half, so a
            // new game is never loud, and ambience a little under full, since
            // it is a background layer. A save from before ambience existed
            // gets this default filled in when it loads - see
            // fillInMissingFields in js/game/save.js.
            sound: {
                master: 0.5,
                effects: 1,
                ambience: 0.6
            }
        },

        // The Hold settings in Developer mode. Null means "let the world
        // run". See js/ui/view-dev-tools.js.
        frozenTime: null,
        frozenWeather: null,
        frozenSeason: null,

        // A running list of what happened, newest first, for the cast log.
        recentEvents: []
    };
}

/**
 * Adds a line to the on-screen activity log. Keeps only the most recent
 * entries so a long session cannot grow the save file forever.
 *
 * How many it keeps is ui.event_log_length in game_config.json. The store is
 * taken first, the way every other function that needs content takes it.
 * (Roadmap 3, phase 35.)
 */
function recordEvent(store, gameState, text, toneName) {
    gameState.recentEvents.unshift({
        text: text,
        tone: toneName || "neutral",
        day: gameState.world.day
    });

    const uiConfig = ((store || {}).gameConfig || {}).ui || {};
    const maximumRemembered = typeof uiConfig.event_log_length === "number"
        ? uiConfig.event_log_length
        : 40;

    if (gameState.recentEvents.length > maximumRemembered) {
        gameState.recentEvents.length = maximumRemembered;
    }
}

/**
 * Hands out the next unique instance number for a new piece of gear or fish.
 */
function takeNextInstanceId(gameState, prefix) {
    const instanceId = (prefix || "i") + gameState.nextInstanceNumber;
    gameState.nextInstanceNumber += 1;
    return instanceId;
}
