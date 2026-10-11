// ---------------------------------------------------------------------------
// encounter.js
// The rolls BETWEEN the stages of an encounter: after each stage, does the
// fish get away, is it simply caught, or does the fight go on? (Roadmap 4.)
//
// Every stage on screen plays its own minigame, and asks this file what that
// result means. Keeping the decisions here, with no screen code at all, is
// what lets tools/self-test.mjs check every one of them without a browser.
//
// Phase 56 adds the first stage's worth - what follows setting the hook.
// Later phases add Rod pull, Wear it out, Reel it in and Heads up!.
// ---------------------------------------------------------------------------

/**
 * The chance a fish gets away when the hook set is missed.
 *
 * The rarer the species, the likelier it runs (its tier's
 * hookset_miss_escape), and the nearer this fish is to its species' known
 * maximum size, the likelier still - up to hookset.miss_size_escape_bonus
 * more for a fish right at the top of its range. Never above
 * hookset.escape_chance_cap, so a miss is never quite hopeless.
 */
function computeHooksetMissEscapeChance(store, catchResult) {
    const hooksetConfig = getHooksetConfig(store);
    const tier = getFightSettings(store, catchResult.catchable);

    const base = typeof tier.hookset_miss_escape === "number" ? tier.hookset_miss_escape : 0.3;
    const sizeFraction = typeof catchResult.fractionOfRange === "number"
        ? Math.max(0, Math.min(1, catchResult.fractionOfRange)) : 0;

    return Math.max(0, Math.min(hooksetConfig.escapeChanceCap,
        base + sizeFraction * hooksetConfig.missSizeEscapeBonus));
}

/**
 * Rolls whether a missed hook set loses the fish. True means it is gone.
 */
function rollHooksetMissEscape(store, catchResult) {
    return chanceSucceedsFromBag("hookset_miss_escape", computeHooksetMissEscapeChance(store, catchResult));
}

/**
 * Judges the strike at the moment of the bite, when the gold "!" pops up
 * over the bobber - before the Fish Happens bar. Returns "quick" or "slow".
 *
 * reactionMs is how long after the bite the button was pressed, or null if
 * it was not pressed at all. It is quick only when it came inside
 * hookset.reaction_window_ms, and the player had not already been pressing
 * as the water stirred just before the bite (jumpedTheGun) - otherwise
 * holding or hammering the button would win it every time.
 */
function judgeBiteReaction(store, reactionMs, jumpedTheGun) {
    const windowMs = getHooksetConfig(store).reactionWindowMs;
    if (jumpedTheGun || typeof reactionMs !== "number" || reactionMs < 0 || reactionMs > windowMs) {
        return "slow";
    }
    return "quick";
}

/**
 * A quick strike: the catch sells for hookset.quick_hook_value_bonus more,
 * whatever happens with the bar after it. Kept on the cast, and multiplied
 * in when it lands (finishCastLanded, js/game/cast.js).
 */
function applyQuickHook(store, castSession) {
    castSession.quickHookValueBonus = getHooksetConfig(store).quickHookValueBonus;
}

/**
 * The chance a fish gets away because the strike came too slowly: the
 * missed-set chance (computeHooksetMissEscapeChance) times
 * hookset.slow_reaction_escape_share.
 */
function computeSlowReactionEscapeChance(store, catchResult) {
    const share = Math.max(0, Math.min(1, getHooksetConfig(store).slowReactionEscapeShare));
    return computeHooksetMissEscapeChance(store, catchResult) * share;
}

/**
 * Rolls whether a slow strike loses the fish. True means it is gone.
 */
function rollSlowReactionEscape(store, catchResult) {
    return chanceSucceedsFromBag("slow_hook_escape", computeSlowReactionEscapeChance(store, catchResult));
}

/**
 * The chance a cleanly hooked catch is simply caught, straight after the
 * hook set, with no fight at all.
 *
 * Junk and special items use hookset.non_fish_catch_after_hookset. A fish is
 * no longer a roll of the dice (Angel, 2026-10-11): it is caught here only
 * when it plays no minigames at all (computeFightSteps, js/game/fight.js -
 * mostly how big it is for its kind, never fewer than its rarity's
 * min_fight_steps), so this is 1 or 0. Always 0 when the gear is about to
 * fail - that has to happen in front of the player - or the fish outweighs
 * the line, which always has to be fought.
 */
function computeCatchAfterHooksetChance(store, castSession) {
    const catchResult = castSession.catchResult;
    if (castSession.gearFailure) {
        return 0;
    }
    if (typeof catchResult.sizeInPounds === "number"
        && catchResult.sizeInPounds > computeEffectiveLineStrength(castSession.gear)) {
        return 0;
    }

    if (catchResult.catchable.type !== "fish") {
        return getHooksetConfig(store).nonFishCatchAfterHookset;
    }

    return computeFightSteps(store, castSession) === 0 ? 1 : 0;
}

/**
 * Decides whether a cleanly hooked catch is caught right there. Only ever
 * asked after a hook set that landed - a fish that survives a missed one is
 * barely on and always has to be fought. Junk and special items roll their
 * chance from a marble bag; a fish's answer is already settled by its size
 * and rarity, so there is nothing to roll.
 */
function decideCatchAfterHookset(store, castSession) {
    if (castSession.catchResult.catchable.type === "fish") {
        return computeCatchAfterHooksetChance(store, castSession) >= 1;
    }
    return chanceSucceedsFromBag("catch_after_hookset", computeCatchAfterHooksetChance(store, castSession));
}

/**
 * The fish got away during the encounter - off the hook, not through any gear
 * failing. Records it and describes it.
 *
 * Nothing goes in the journal: it was never landed, and losing it without a
 * proper look is the point. The equipped lure and rig are rolled for loss the
 * same way a lost fight always rolled them - never the guaranteed loss of a
 * snapped line, since the line held.
 */
function finishCastEscaped(store, gameState, castSession, headline, explanation) {
    recordEvent(store, gameState, headline + " " + explanation, "bad");
    recordGotAwayGlimpse(store, gameState, castSession);

    const lossMessages = rollLureRigLossOnFailure(store, gameState, false);

    return {
        kind: "escaped",
        catchResult: castSession.catchResult,
        failure: { headline: headline, explanation: explanation },
        baitMessage: castSession.baitMessage,
        gearMessages: (castSession.gearMessages || []).concat(lossMessages),
        worldChanges: castSession.worldChanges
    };
}
