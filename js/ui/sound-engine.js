// ---------------------------------------------------------------------------
// sound-engine.js
// Plays sound content by id. Two ways to produce a sound (a real audio
// file, or a tiny synthesized tone - see sounds.json for why both exist), one
// master volume plus a per-category volume, and total silence as the
// correct behaviour after any kind of failure.
//
// NOTHING PLAYS UNTIL THE PLAYER HAS ACTUALLY DONE SOMETHING. Browsers block
// audio before a user gesture, and every call into this file is expected to
// come from inside a click or tap handler - which is already true of every
// place the rest of the game touches the screen - so that rule is satisfied
// for free. There is no separate "unlock" step to remember.
//
// EVERY FAILURE IS SILENT. A missing file, a browser that blocks playback,
// Web Audio being unavailable - none of it may ever throw, log something the
// player can see, or interrupt anything else happening on screen. Sound is a
// layer on top of a game that already works completely without it.
//
// This file is browser-only (it touches Audio and AudioContext), which is
// why it lives under js/ui/ alongside the other screens: that is the one
// folder the command-line tools skip when they load the game, so there is
// nothing here for them to trip over.
// ---------------------------------------------------------------------------

// One pooled <audio> element per sound id, so playing the same sound again
// quickly (a fast double-tap) restarts it cleanly instead of two playbacks
// fighting over the same element.
const audioElementCache = {};

// EVERY SOUND ENDS. (Angel, 2026-09-30: a sound on the Rod pull screen kept
// playing long after it should have.) Every effect in the game is a short
// one-shot, so three checks make sure none of them can outstay its moment:
//   1. Nothing ever loops - loop is switched off on every file sound.
//   2. A safety cut-off: each sound is stopped a little after its own length
//      (or after EFFECT_LONGEST_MS if the browser cannot say how long it is),
//      even if the browser never reports that it finished.
//   3. Sounds that belong to one catch stage (the Rod pull ticks, the reel
//      clicks, a fish's run...) are played with { endsWithStage: true }, and
//      the catch overlay calls stopStageSounds() every time the stage
//      changes or the catch ends. See js/ui/view-minigame.js.
// stopAllEffectSounds() silences every effect at once - used when the tab
// is hidden, so nothing carries on playing in the background.

// The longest any effect is allowed to play. The longest file is under
// three seconds; this is a generous ceiling, not a target.
const EFFECT_LONGEST_MS = 4000;

// A little slack on top of a sound's real length before the safety cut-off
// steps in, so a sound is never clipped just because it started late.
const EFFECT_CUTOFF_SLACK_MS = 400;

// Every effect playing right now: { id, stop, endsWithStage }.
const playingEffects = new Set();

let sharedAudioContext = null;

/**
 * The one AudioContext the game shares for every synthesized tone. Built
 * lazily on first use rather than at load time, since some browsers warn
 * about creating one before any user gesture has happened.
 */
function getSharedAudioContext() {
    if (sharedAudioContext) {
        return sharedAudioContext;
    }
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) {
            return null;
        }
        sharedAudioContext = new AudioContextClass();
        return sharedAudioContext;
    } catch (audioError) {
        return null;
    }
}

/**
 * The saved master/effects/ambience volumes, 0 to 1, with sane defaults for a
 * save from before this setting existed. (music is kept for any future sound
 * filed under the "music" category - there is no slider for it.)
 */
function getSoundSettings(gameState) {
    const sound = (gameState && gameState.settings && gameState.settings.sound) || {};
    return {
        master:   typeof sound.master   === "number" ? sound.master   : 0.5,
        effects:  typeof sound.effects  === "number" ? sound.effects  : 1,
        ambience: typeof sound.ambience === "number" ? sound.ambience : 0.6,
        music:    typeof sound.music    === "number" ? sound.music    : 1
    };
}

/**
 * The actual volume to play one sound at: master times its category times
 * whatever the sound itself asks for, clamped to a sane range.
 */
function volumeForSound(gameState, descriptor) {
    const settings = getSoundSettings(gameState);
    const categoryVolume = descriptor.category === "music" ? settings.music : settings.effects;
    const baseVolume = typeof descriptor.base_volume === "number" ? descriptor.base_volume : 1;

    return Math.max(0, Math.min(1, settings.master * categoryVolume * baseVolume));
}

/**
 * Remembers one playing sound until it ends, is stopped, or its safety
 * cut-off fires - whichever comes first. stopNow silences it.
 */
function trackPlayingEffect(soundId, endsWithStage, lengthMs, stopNow) {
    const entry = { id: soundId, endsWithStage: endsWithStage, stop: null, timer: null };

    entry.stop = function () {
        if (!playingEffects.has(entry)) {
            return;
        }
        playingEffects.delete(entry);
        window.clearTimeout(entry.timer);
        try {
            stopNow();
        } catch (stopError) {
            // Already stopped - which is all we wanted.
        }
    };
    entry.timer = window.setTimeout(entry.stop, Math.min(EFFECT_LONGEST_MS, lengthMs + EFFECT_CUTOFF_SLACK_MS));

    playingEffects.add(entry);
    return entry;
}

/**
 * Forgets (without stopping) whatever was tracked for one pooled element,
 * so a restart of the same sound gets a fresh cut-off timer.
 */
function forgetPlayingEffect(soundId) {
    for (const entry of playingEffects) {
        if (entry.id === soundId && entry.isFile) {
            playingEffects.delete(entry);
            window.clearTimeout(entry.timer);
        }
    }
}

function playFileSound(descriptor, volume, endsWithStage) {
    try {
        let element = audioElementCache[descriptor.id];
        if (!element) {
            element = new Audio(descriptor.file);
            audioElementCache[descriptor.id] = element;
            element.addEventListener("ended", function () {
                forgetPlayingEffect(descriptor.id);
            });
        }

        forgetPlayingEffect(descriptor.id);
        element.loop = false;
        element.currentTime = 0;
        element.volume = volume;

        const knownLengthMs = isFinite(element.duration) && element.duration > 0
            ? element.duration * 1000
            : EFFECT_LONGEST_MS;
        const entry = trackPlayingEffect(descriptor.id, endsWithStage === true, knownLengthMs, function () {
            element.pause();
            element.currentTime = 0;
        });
        entry.isFile = true;

        // play() returns a promise that rejects if the browser blocks it -
        // catching that is what keeps a blocked sound from becoming an
        // unhandled promise rejection in the console.
        const playPromise = element.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function () { /* blocked or missing - silence is correct */ });
        }
    } catch (playError) {
        // Never let a sound problem interrupt the game.
    }
}

function playSynthSound(descriptor, volume, endsWithStage) {
    try {
        const context = getSharedAudioContext();
        if (!context) {
            return;
        }

        const synth = descriptor.synth || {};
        const durationSeconds = (typeof synth.duration_ms === "number" ? synth.duration_ms : 60) / 1000;
        const frequency = typeof synth.frequency === "number" ? synth.frequency : 440;

        const oscillator = context.createOscillator();
        const gainNode = context.createGain();

        oscillator.type = synth.wave || "sine";
        oscillator.frequency.value = frequency;

        // A quick exponential fade rather than a hard stop, so a synthesized
        // tick never ends in an audible click of its own. Gain cannot ramp
        // to exactly zero exponentially, so it aims just above silence.
        const now = context.currentTime;
        gainNode.gain.setValueAtTime(Math.max(0.0001, volume), now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);

        oscillator.connect(gainNode);
        gainNode.connect(context.destination);

        oscillator.start(now);
        oscillator.stop(now + durationSeconds);

        const entry = trackPlayingEffect(descriptor.id, endsWithStage === true, durationSeconds * 1000, function () {
            oscillator.stop();
        });
        oscillator.onended = function () {
            playingEffects.delete(entry);
            window.clearTimeout(entry.timer);
        };
    } catch (synthError) {
        // Never let a sound problem interrupt the game.
    }
}

/**
 * Plays one sound by its content id. Does nothing at all - quietly - when
 * the id is unknown, the relevant volume is at zero, or anything about audio
 * in this browser is unavailable or blocked. Safe to call from anywhere,
 * any number of times, with no setup required first.
 *
 * options.endsWithStage: true for a sound that belongs to one stage of a
 * catch - it is cut off when that stage ends (see stopStageSounds).
 */
function playSound(app, soundId, options) {
    try {
        const descriptor = findById(app.store, soundId);
        if (!descriptor || descriptor._storeName !== "sounds") {
            return;
        }

        const volume = volumeForSound(app.gameState, descriptor);
        if (volume <= 0) {
            return;
        }

        const endsWithStage = !!(options && options.endsWithStage);
        if (descriptor.kind === "synth") {
            playSynthSound(descriptor, volume, endsWithStage);
        } else {
            playFileSound(descriptor, volume, endsWithStage);
        }
    } catch (outerError) {
        // Belt and braces - see the file header. Sound must never be able to
        // break the game.
    }
}

/**
 * Stops every sound that was played with { endsWithStage: true }. The catch
 * overlay calls this each time one stage hands over to the next, and when
 * the catch is over, so a stage's sounds can never carry on after it.
 */
function stopStageSounds() {
    try {
        for (const entry of Array.from(playingEffects)) {
            if (entry.endsWithStage) {
                entry.stop();
            }
        }
    } catch (stopError) {
        // See the file header.
    }
}

/**
 * Stops every effect playing right now.
 */
function stopAllEffectSounds() {
    try {
        for (const entry of Array.from(playingEffects)) {
            entry.stop();
        }
    } catch (stopError) {
        // See the file header.
    }
}

/**
 * How many effects are playing right now - for the browser checks in tools,
 * never read by the game itself.
 */
function countPlayingEffectSounds() {
    return playingEffects.size;
}

// A hidden tab plays nothing: the ambience already fades out on its own
// (js/ui/ambience.js), and this does the same for the effects.
if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            stopAllEffectSounds();
        }
    });
}
