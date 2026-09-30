// ---------------------------------------------------------------------------
// ambience.js
// The quiet sound of the place you are fishing: a bed of moving water with
// the odd bird, loon or gull over it, and crickets over still water at night.
// It is made live in the browser (Web Audio) rather than loaded from files,
// so it never repeats exactly and costs no download. Like every other sound
// in the game it is original - built from filtered noise and sine waves
// right here - so there is no one else's recording or licence involved.
//
// THE FIVE BEDS
//   creek - a trickling stream (bright, bubbling hiss) and songbirds
//   river - a steady, deeper rush and the occasional distant bird
//   lake  - soft water lapping, and now and then a loon calling
//   ocean - a rolling swell that rises and falls, and gulls
//   night - quiet water and crickets. Takes over at night whatever the water.
// Which bed plays comes from the current location's "tier" in
// data/locations.json (creek, river, lake or ocean) and the in-game time
// band in gameState.world.time (see js/game/world.js).
//
// HOW IT IS USED
// updateAmbience(app) is called every time the screen redraws (drawEverything
// in js/ui/app.js). It is cheap and safe to call as often as you like: when
// the right bed is already playing at the right volume it does nothing. When
// the place or the time of day has changed, it crossfades to the new bed over
// about two seconds. stopAmbience() fades everything out.
//
// VOLUME. The loudness is master x ambience from the Sound settings (More
// tab). The ambience slider calls updateAmbience as it moves, so you hear the
// change as you drag. At zero the bed fades out and stops completely. Even
// at full volume this is a background layer, kept well under the effects.
//
// THE RULES IT FOLLOWS, the same as js/ui/sound-engine.js:
//   - Nothing plays before the player has clicked, tapped or pressed a key.
//     Browsers block audio until then, and even asking too early can print a
//     warning, so this file waits for that first gesture itself (it listens
//     for it) before it touches audio at all.
//   - When the tab is hidden it fades out and stops, and it comes back when
//     the tab is shown again.
//   - Every failure is silent. Nothing in here may ever throw, or stop the
//     game from working - every public function is wrapped in try/catch.
// ---------------------------------------------------------------------------

// How long a crossfade from one bed to another takes, in seconds.
const AMBIENCE_FADE_SECONDS = 2;

// The loudest the ambience can ever get, before the player's volume
// settings. Kept low on purpose: it sits under everything else.
const AMBIENCE_TOP_LEVEL = 0.55;

// Each bed is a loop of noise pushed through a filter whose frequency
// wobbles slowly (that wobble is what makes still hiss sound like moving
// water), plus an animal call on a timer.
//   noiseKind  - "white" (bright, hissy) or "brown" (deep, rumbly)
//   filter/filterHz/q - how the noise is shaped (see generate-placeholder-sounds.mjs)
//   level      - how loud the water is
//   wobbleHz/wobbleDepth - how fast and how far the filter drifts
//   swell      - true for a slow rise and fall in loudness, like waves
//   lapping    - true for soft water knocks against a hull or jetty
//   call/callEveryMs/callChance - which animal, how often it gets a chance
//     to call, and how likely it is to take it
const AMBIENCE_BEDS = {
    creek: { noiseKind: "white", filter: "bandpass", filterHz: 2200, q: 0.6, level: 0.22,
        wobbleHz: 0.9, wobbleDepth: 700, call: "bird", callEveryMs: 2000, callChance: 0.5 },
    river: { noiseKind: "brown", filter: "lowpass", filterHz: 1400, q: 0.5, level: 0.5,
        wobbleHz: 0.12, wobbleDepth: 250, call: "bird", callEveryMs: 3600, callChance: 0.3 },
    lake:  { noiseKind: "brown", filter: "lowpass", filterHz: 500, q: 0.7, level: 0.45,
        wobbleHz: 0.35, wobbleDepth: 250, lapping: true, call: "loon", callEveryMs: 6000, callChance: 0.45 },
    ocean: { noiseKind: "brown", filter: "lowpass", filterHz: 700, q: 0.5, level: 0.6,
        wobbleHz: 0.09, wobbleDepth: 500, swell: true, call: "gull", callEveryMs: 3800, callChance: 0.5 },
    night: { noiseKind: "brown", filter: "lowpass", filterHz: 380, q: 0.7, level: 0.3,
        wobbleHz: 0.2, wobbleDepth: 120, call: "cricket", callEveryMs: 900, callChance: 0.9 }
};

// Everything the ambience remembers between calls.
const ambienceState = {
    app: null,                 // the most recent app passed in, for the listeners below
    heardGesture: false,       // has the player clicked/tapped/pressed a key yet?
    listening: false,          // have the gesture/visibility listeners been added?
    bus: null,                 // one gain node every bed plays through: the volume knob
    busVolume: -1,             // the volume the bus was last set to
    bed: null,                 // the bed playing now: { name, out, sources, timers }
    noiseCache: {}             // loops of noise, made once and reused
};

/**
 * Which bed should be playing right now, or null for none.
 */
function pickAmbienceBed(app) {
    const gameState = app && app.gameState;
    if (!gameState || !gameState.world || !app.store) {
        return null;
    }
    if (gameState.world.time === "night") {
        return "night";
    }
    const location = findById(app.store, gameState.world.location);
    if (!location) {
        return null;
    }
    // A tier this file does not know (a new one added later) gets the calm
    // lake bed rather than silence.
    return AMBIENCE_BEDS[location.tier] ? location.tier : "lake";
}

/**
 * How loud the ambience should be, 0 to 1 - master x ambience.
 */
function ambienceVolume(app) {
    if (!app || !app.gameState) {
        return 0;
    }
    const settings = getSoundSettings(app.gameState);
    return Math.max(0, Math.min(1, settings.master * settings.ambience));
}

/**
 * A few seconds of noise to loop. The last moments are blended into the
 * first ones, so the loop point is seamless rather than a click every few
 * seconds.
 */
function getAmbienceNoise(context, kind) {
    if (ambienceState.noiseCache[kind]) {
        return ambienceState.noiseCache[kind];
    }
    const loopSamples = Math.floor(context.sampleRate * 6);
    const blendSamples = Math.floor(context.sampleRate * 0.25);
    const raw = new Float32Array(loopSamples + blendSamples);

    let brownValue = 0;
    for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        if (kind === "brown") {
            // "Brown" noise: each sample drifts a little from the last one,
            // which leaves mostly low rumble - the sound of a mass of water.
            brownValue = (brownValue + 0.02 * white) / 1.02;
            raw[i] = brownValue * 3.5;
        } else {
            raw[i] = white;
        }
    }

    const buffer = context.createBuffer(1, loopSamples, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < loopSamples; i++) {
        if (i < blendSamples) {
            const blend = i / blendSamples;
            samples[i] = raw[i] * blend + raw[loopSamples + i] * (1 - blend);
        } else {
            samples[i] = raw[i];
        }
    }

    ambienceState.noiseCache[kind] = buffer;
    return buffer;
}

/**
 * One short note into the bed: used for bird chirps, gull cries, crickets
 * and water knocks. bend slides the pitch to frequency x bend.
 */
function playAmbienceNote(context, destination, at, frequency, length, wave, peak, bend) {
    const oscillator = context.createOscillator();
    oscillator.type = wave;
    oscillator.frequency.setValueAtTime(frequency, at);
    if (bend && bend !== 1) {
        oscillator.frequency.exponentialRampToValueAtTime(frequency * bend, at + length);
    }
    const gain = context.createGain();
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(peak, at + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.005 + length);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(at);
    oscillator.stop(at + length + 0.05);
}

// The animal calls. Each one is a few notes scheduled a moment ahead.
const AMBIENCE_CALLS = {
    // A songbird: two to four quick rising chirps.
    bird: function (context, destination, at) {
        const pitch = 2600 + Math.random() * 900;
        const chirps = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < chirps; i++) {
            playAmbienceNote(context, destination, at + i * 0.13, pitch, 0.09, "sine", 0.05, 1.35);
        }
    },

    // A loon: one long, wavering, rising wail across the water.
    loon: function (context, destination, at) {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(620, at);
        oscillator.frequency.linearRampToValueAtTime(930, at + 0.5);
        oscillator.frequency.linearRampToValueAtTime(880, at + 1.6);
        oscillator.frequency.linearRampToValueAtTime(1050, at + 1.9);

        // A slow wobble in pitch - the loon's vibrato.
        const vibrato = context.createOscillator();
        vibrato.frequency.value = 5;
        const vibratoDepth = context.createGain();
        vibratoDepth.gain.value = 8;
        vibrato.connect(vibratoDepth);
        vibratoDepth.connect(oscillator.frequency);

        const gain = context.createGain();
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(0.06, at + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 2.2);

        oscillator.connect(gain);
        gain.connect(destination);
        oscillator.start(at);
        vibrato.start(at);
        oscillator.stop(at + 2.3);
        vibrato.stop(at + 2.3);
    },

    // A gull: three falling cries, a buzzy note with a thin one over it.
    gull: function (context, destination, at) {
        for (let i = 0; i < 3; i++) {
            playAmbienceNote(context, destination, at + i * 0.22, 1500, 0.18, "sawtooth", 0.018, 0.65);
            playAmbienceNote(context, destination, at + i * 0.22, 3000, 0.12, "sine", 0.01, 0.7);
        }
    },

    // A cricket: three tiny, very high pips.
    cricket: function (context, destination, at) {
        const pitch = 4200 + Math.random() * 300;
        for (let i = 0; i < 3; i++) {
            playAmbienceNote(context, destination, at + i * 0.06, pitch, 0.03, "sine", 0.03, 1);
        }
    }
};

/**
 * The shared volume knob every bed plays through, made once.
 */
function getAmbienceBus(context) {
    if (!ambienceState.bus) {
        const bus = context.createGain();
        bus.gain.value = 0;
        bus.connect(context.destination);
        ambienceState.bus = bus;
        ambienceState.busVolume = 0;
    }
    return ambienceState.bus;
}

/**
 * Starts one bed playing, fading in from silence.
 */
function startAmbienceBed(context, bedName) {
    const settings = AMBIENCE_BEDS[bedName];
    const now = context.currentTime;

    // This bed's own fader, so it can fade out while the next one fades in.
    const out = context.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(1, now + AMBIENCE_FADE_SECONDS);
    out.connect(getAmbienceBus(context));

    // The water: looping noise, a filter, and a level.
    const water = context.createBufferSource();
    water.buffer = getAmbienceNoise(context, settings.noiseKind);
    water.loop = true;

    const filter = context.createBiquadFilter();
    filter.type = settings.filter;
    filter.frequency.value = settings.filterHz;
    filter.Q.value = settings.q;

    const level = context.createGain();
    level.gain.value = settings.level;

    // The slow drift of the filter that makes it sound like moving water.
    const wobble = context.createOscillator();
    wobble.frequency.value = settings.wobbleHz;
    const wobbleDepth = context.createGain();
    wobbleDepth.gain.value = settings.wobbleDepth;
    wobble.connect(wobbleDepth);
    wobbleDepth.connect(filter.frequency);

    const sources = [water, wobble];

    // Waves: the whole bed rises and falls about once every ten seconds.
    if (settings.swell) {
        const swell = context.createOscillator();
        swell.frequency.value = 0.1;
        const swellDepth = context.createGain();
        swellDepth.gain.value = settings.level * 0.7;
        swell.connect(swellDepth);
        swellDepth.connect(level.gain);
        swell.start(now);
        sources.push(swell);
    }

    water.connect(filter);
    filter.connect(level);
    level.connect(out);
    water.start(now);
    wobble.start(now);

    // The animal calls, and the lake's water knocks, on timers. Each call
    // is scheduled a moment ahead so it starts cleanly.
    const timers = [];
    timers.push(setInterval(function () {
        try {
            if (Math.random() < settings.callChance) {
                AMBIENCE_CALLS[settings.call](context, out, context.currentTime + 0.05);
            }
        } catch (callError) {
            // A missed birdsong is not worth interrupting anything for.
        }
    }, settings.callEveryMs));

    if (settings.lapping) {
        timers.push(setInterval(function () {
            try {
                if (Math.random() < 0.7) {
                    const at = context.currentTime + Math.random() * 0.3;
                    playAmbienceNote(context, out, at, 180 + Math.random() * 60, 0.18, "sine", 0.08, 0.6);
                }
            } catch (lapError) {
                // As above.
            }
        }, 900));
    }

    return { name: bedName, out: out, sources: sources, timers: timers };
}

/**
 * Fades one bed out over the crossfade time, then stops and forgets it.
 */
function fadeOutAmbienceBed(context, bed) {
    for (const timer of bed.timers) {
        clearInterval(timer);
    }
    const now = context.currentTime;
    const fadeSeconds = AMBIENCE_FADE_SECONDS;
    try {
        bed.out.gain.cancelScheduledValues(now);
        bed.out.gain.setValueAtTime(Math.max(0.0001, bed.out.gain.value), now);
        bed.out.gain.exponentialRampToValueAtTime(0.0001, now + fadeSeconds);
    } catch (fadeError) {
        // If the fade cannot be scheduled, stopping below still silences it.
    }
    for (const source of bed.sources) {
        try {
            source.stop(now + fadeSeconds + 0.1);
        } catch (stopError) {
            // Already stopped.
        }
    }
    // Unplug it once it has gone quiet, so nothing is left hanging around.
    setTimeout(function () {
        try {
            bed.out.disconnect();
        } catch (disconnectError) {
            // Already unplugged.
        }
    }, (fadeSeconds + 0.3) * 1000);
}

/**
 * Listens for the player's first gesture (the moment audio is allowed), and
 * for the tab being hidden or shown. Added once, the first time
 * updateAmbience is called.
 */
function listenForAmbienceEvents() {
    if (ambienceState.listening || typeof document === "undefined") {
        return;
    }
    ambienceState.listening = true;

    function onGesture() {
        ambienceState.heardGesture = true;
        if (ambienceState.app) {
            updateAmbience(ambienceState.app);
        }
    }
    // Capture phase, so this runs before the game's own click handlers.
    // Several event types, because browsers differ in which ones count as
    // "the player did something" for unlocking audio.
    for (const eventName of ["pointerdown", "pointerup", "click", "keydown", "touchend"]) {
        document.addEventListener(eventName, onGesture, true);
    }

    document.addEventListener("visibilitychange", function () {
        if (ambienceState.app) {
            updateAmbience(ambienceState.app);
        }
    });
}

/**
 * Makes the ambience match the game right now: the right bed for this place
 * and time of day, at the right volume. Crossfades when the bed changes,
 * fades out when it should be silent. Cheap and safe to call on every
 * redraw, and never throws.
 */
function updateAmbience(app) {
    try {
        ambienceState.app = app;
        listenForAmbienceEvents();

        // Before the first click or key press, do nothing at all - not even
        // create the audio context, which some browsers warn about.
        if (!ambienceState.heardGesture) {
            return;
        }

        const context = getSharedAudioContext();
        if (!context) {
            return;
        }
        if (context.state === "suspended" && typeof context.resume === "function") {
            const resuming = context.resume();
            if (resuming && typeof resuming.catch === "function") {
                resuming.catch(function () { /* still blocked - silence is correct */ });
            }
        }

        const volume = ambienceVolume(app);
        const hidden = typeof document !== "undefined" && document.hidden === true;
        const wantedBed = (volume > 0 && !hidden) ? pickAmbienceBed(app) : null;

        // Follow the volume slider smoothly (no zipper noise while dragging).
        const busVolume = volume * AMBIENCE_TOP_LEVEL;
        if (Math.abs(busVolume - ambienceState.busVolume) > 0.0005) {
            const bus = getAmbienceBus(context);
            bus.gain.setTargetAtTime(busVolume, context.currentTime, 0.08);
            ambienceState.busVolume = busVolume;
        }

        const playingBed = ambienceState.bed ? ambienceState.bed.name : null;
        if (playingBed === wantedBed) {
            return;
        }

        if (ambienceState.bed) {
            fadeOutAmbienceBed(context, ambienceState.bed);
            ambienceState.bed = null;
        }
        if (wantedBed) {
            ambienceState.bed = startAmbienceBed(context, wantedBed);
        }
    } catch (ambienceError) {
        // Ambience is a nicety. It must never be able to break the game.
    }
}

/**
 * Fades the ambience out and stops it. updateAmbience will start it again
 * the next time it is called.
 */
function stopAmbience() {
    try {
        if (!ambienceState.bed) {
            return;
        }
        const context = getSharedAudioContext();
        if (context) {
            fadeOutAmbienceBed(context, ambienceState.bed);
        }
        ambienceState.bed = null;
    } catch (stopError) {
        // See the file header.
    }
}
