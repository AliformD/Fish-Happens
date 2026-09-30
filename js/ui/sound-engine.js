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

function playFileSound(descriptor, volume) {
    try {
        let element = audioElementCache[descriptor.id];
        if (!element) {
            element = new Audio(descriptor.file);
            audioElementCache[descriptor.id] = element;
        }

        element.currentTime = 0;
        element.volume = volume;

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

function playSynthSound(descriptor, volume) {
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
    } catch (synthError) {
        // Never let a sound problem interrupt the game.
    }
}

/**
 * Plays one sound by its content id. Does nothing at all - quietly - when
 * the id is unknown, the relevant volume is at zero, or anything about audio
 * in this browser is unavailable or blocked. Safe to call from anywhere,
 * any number of times, with no setup required first.
 */
function playSound(app, soundId) {
    try {
        const descriptor = findById(app.store, soundId);
        if (!descriptor || descriptor._storeName !== "sounds") {
            return;
        }

        const volume = volumeForSound(app.gameState, descriptor);
        if (volume <= 0) {
            return;
        }

        if (descriptor.kind === "synth") {
            playSynthSound(descriptor, volume);
        } else {
            playFileSound(descriptor, volume);
        }
    } catch (outerError) {
        // Belt and braces - see the file header. Sound must never be able to
        // break the game.
    }
}
