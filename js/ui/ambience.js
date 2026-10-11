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
//   creek - a soft murmur with lots of little bubbles, and songbirds
//   river - a deeper, steadier flow, bigger bubbles, the odd distant bird
//   lake  - near-still water lapping at the bank (and at Lake Erie, now
//           and then a loon - see "A PLACE'S OWN CALL" below)
//   ocean - slow waves rolling in and drawing back, and far-off gulls
//   night - quiet water, the odd lap, and crickets. Takes over at night
//           whatever the water.
// Which bed plays comes from the current location's "tier" in
// data/locations.json (creek, river, lake or ocean) and the in-game time
// band in gameState.world.time (see js/game/world.js).
//
// A PLACE'S OWN CALL. An animal that lives at a place and has a call in the
// "calls" list of the wildlife block in data/game_config.json is heard
// there, in place of the bed's usual call, as often as that entry says.
// That is how the loon is heard at Lake Erie only, and less often than it
// used to be (Angel, 2026-10-11: it called too often, and a loon makes no
// sense at the other lakes around the world). js/game/wildlife.js says
// which animals live where.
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

// HOW EACH BED IS BUILT (Angel, 2026-09-30: the first version was a steady
// hiss - "it didn't feel like being outside". A sound you hear for hours has
// to be easy on the ears.) So there is no bright, hissy noise anywhere now:
//   - The body of the water is soft, deep noise with the top cut right off
//     (flowHz), so it reads as a distant murmur rather than static. Its
//     loudness drifts slowly and never sits still (flowDrift).
//   - What makes it sound like real water is small, separate sounds on top:
//     bubbles in a creek or river, soft laps against the bank on a lake,
//     whole waves on the ocean. Each is made fresh with its own random
//     pitch, size, timing and left/right position, so the sound never
//     repeats the same way twice - which is what keeps it from getting
//     tiring.
//   - A light breeze comes and goes now and then - only now and then, with
//     quiet stretches between, so it never turns into a steady fan-like
//     rush. (Angel, 2026-09-30: the river and lake felt "like sitting in
//     front of a fan".)
//   - Animals call rarely, quietly, and from a random side - except
//     Lake Erie's loon, which calls out clearly, with an echo across the
//     water (Angel asked for more loon, then for it less often).
//
//   flowNoise/flowHz/flowLevel - the murmur: "pink" (a little brighter) or
//                   "brown" (deep), the cut-off, and how loud
//   flowDrift     - how far the murmur's loudness drifts (0 to 1)
//   bubbles       - per second, and the pitch range in Hz (creeks, rivers)
//   laps          - soft water laps: seconds between them (lakes)
//   waves         - seconds between wave crests (the ocean)
//   breezeEvery/breezeLevel - roughly how many seconds between gusts of
//                   breeze, and how loud a gust gets
//   call/callEvery/callChance - which animal, seconds between chances to
//                   call, and how likely it is to take each one. The lake
//                   has none of its own: only its laps and breeze, unless
//                   the place has an animal with a call (see above).
const AMBIENCE_BEDS = {
    creek: { flowNoise: "pink", flowHz: 650, flowLevel: 0.4, flowDrift: 0.35,
        bubbles: { perSecond: 7, lowHz: 520, highHz: 1300, level: 0.06 },
        breezeEvery: 14, breezeLevel: 0.035, call: "songbird", callEvery: 4.5, callChance: 0.45 },
    river: { flowNoise: "brown", flowHz: 420, flowLevel: 0.3, flowDrift: 0.45,
        bubbles: { perSecond: 6, lowHz: 300, highHz: 820, level: 0.05 },
        breezeEvery: 30, breezeLevel: 0.012, call: "songbird", callEvery: 7, callChance: 0.3 },
    lake:  { flowNoise: "brown", flowHz: 260, flowLevel: 0.14, flowDrift: 0.5,
        laps: { every: 3, level: 0.8 },
        breezeEvery: 35, breezeLevel: 0.01 },
    ocean: { flowNoise: "brown", flowHz: 320, flowLevel: 0.45, flowDrift: 0.2,
        waves: { every: 8, level: 1.6 },
        breezeEvery: 18, breezeLevel: 0.025, call: "gull", callEvery: 9, callChance: 0.35 },
    night: { flowNoise: "brown", flowHz: 260, flowLevel: 0.3, flowDrift: 0.3,
        laps: { every: 4.5, level: 0.25 },
        call: "cricket", callEvery: 0.9, callChance: 0.75 }
};

// How far ahead of time the scheduler below books each little sound, and how
// often it wakes up to do so. Booking ahead keeps the timing smooth even when
// the page is busy drawing.
const AMBIENCE_LOOKAHEAD_SECONDS = 0.4;
const AMBIENCE_SCHEDULER_MS = 120;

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
    const bedName = AMBIENCE_BEDS[location.tier] ? location.tier : "lake";
    // A place with its own animal call gets "lake+loon", so moving between
    // a lake with a loon and one without crossfades like any other change.
    const placeCall = wildlifeCallAt(getWildlifeConfig(app.store), location.tier, location.id);
    return placeCall && AMBIENCE_CALLS[placeCall.animal] ? bedName + "+" + placeCall.animal : bedName;
}

/**
 * The settings for a bed name from pickAmbienceBed: the bed itself, with a
 * place's own call (the part after "+") swapped in, timed from game_config.
 */
function ambienceBedSettings(bedName) {
    const parts = bedName.split("+");
    const settings = Object.assign({}, AMBIENCE_BEDS[parts[0]]);
    const app = ambienceState.app;
    if (parts[1] && app && app.store) {
        const location = findById(app.store, app.gameState.world.location);
        const placeCall = location
            ? wildlifeCallAt(getWildlifeConfig(app.store), location.tier, location.id) : null;
        if (placeCall && placeCall.animal === parts[1]) {
            settings.call = placeCall.animal;
            settings.callEvery = placeCall.every;
            settings.callChance = placeCall.chance;
        }
    }
    return settings;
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
 * A random number between low and high.
 */
function ambienceBetween(low, high) {
    return low + Math.random() * (high - low);
}

/**
 * A few seconds of noise to loop. The last moments are blended into the
 * first ones, so the loop point is seamless rather than a click every few
 * seconds. It is only ever heard through a low filter and with things
 * happening on top, so the loop itself never stands out.
 */
function getAmbienceNoise(context, kind) {
    if (ambienceState.noiseCache[kind]) {
        return ambienceState.noiseCache[kind];
    }
    const loopSamples = Math.floor(context.sampleRate * 9);
    const blendSamples = Math.floor(context.sampleRate * 0.5);
    const raw = new Float32Array(loopSamples + blendSamples);

    // "Brown" noise: each sample drifts a little from the last, leaving
    // mostly low rumble. "Pink" noise (Paul Kellet's recipe): softer than
    // plain white hiss, with the same loudness in every octave - the
    // natural balance of running water and wind.
    let brown = 0;
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < raw.length; i++) {
        const white = Math.random() * 2 - 1;
        if (kind === "brown") {
            brown = (brown + 0.02 * white) / 1.02;
            raw[i] = brown * 3.5;
        } else {
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
            b6 = white * 0.115926;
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
 * A left/right position for one sound: -1 is fully left, 1 fully right.
 * Hands back the node to connect the sound into. Browsers without a stereo
 * panner simply get it in the middle.
 */
function ambiencePlace(context, destination, pan) {
    if (typeof context.createStereoPanner !== "function") {
        return destination;
    }
    const panner = context.createStereoPanner();
    panner.pan.value = Math.max(-1, Math.min(1, pan));
    panner.connect(destination);
    return panner;
}

/**
 * One short, soft note: bird song, a cricket, a gull. Starts and ends on a
 * gentle curve so it never clicks. bend slides the pitch to frequency x bend.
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
    gain.gain.exponentialRampToValueAtTime(peak, at + Math.min(0.03, length * 0.3));
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(at);
    oscillator.stop(at + length + 0.05);
}

/**
 * One water bubble - the "plip" that running water is made of. A short
 * sine whose pitch rises as it pops, which is how a real bubble sounds.
 */
function playAmbienceBubble(context, destination, at, bubbles) {
    const frequency = ambienceBetween(bubbles.lowHz, bubbles.highHz);
    const length = ambienceBetween(0.025, 0.07);
    const place = ambiencePlace(context, destination, ambienceBetween(-0.8, 0.8));
    playAmbienceNote(context, place, at, frequency, length, "sine",
        bubbles.level * ambienceBetween(0.35, 1), ambienceBetween(1.4, 2.4));
}

// The animal calls. Each one is a few notes booked a moment ahead, from a
// random side, and softer than the first version.
const AMBIENCE_CALLS = {
    // A songbird: a short tune of two to five notes, never the same twice.
    songbird: function (context, destination, at) {
        const place = ambiencePlace(context, destination, ambienceBetween(-0.9, 0.9));
        const home = ambienceBetween(2000, 3200);
        const notes = 2 + Math.floor(Math.random() * 4);
        let time = at;
        for (let i = 0; i < notes; i++) {
            const pitch = home * ambienceBetween(0.85, 1.25);
            const length = ambienceBetween(0.07, 0.18);
            playAmbienceNote(context, place, time, pitch, length, "sine",
                ambienceBetween(0.012, 0.025), ambienceBetween(0.85, 1.3));
            time += length + ambienceBetween(0.03, 0.12);
        }
    },

    // A loon - Lake Erie's signature. Usually its long, rising wail, and now
    // and then its quick, wavering "laugh" (the tremolo). Either way it
    // carries across the water: a softer copy comes back off the far shore.
    loon: function (context, destination, at) {
        const place = ambiencePlace(context, destination, ambienceBetween(-0.8, 0.8));

        // The echo: a delayed, dulled copy of the call, from the far shore.
        const echoDelay = context.createDelay(2);
        echoDelay.delayTime.value = ambienceBetween(0.35, 0.6);
        const echoTone = context.createBiquadFilter();
        echoTone.type = "lowpass";
        echoTone.frequency.value = 1400;
        const echoLevel = context.createGain();
        echoLevel.gain.value = 0.35;
        echoDelay.connect(echoTone);
        echoTone.connect(echoLevel);
        echoLevel.connect(place);

        // A touch of a second, higher harmonic makes it sound like a voice
        // rather than a plain whistle.
        const oscillator = context.createOscillator();
        oscillator.setPeriodicWave(context.createPeriodicWave(
            new Float32Array([0, 0, 0]), new Float32Array([0, 1, 0.18])));

        const gain = context.createGain();
        const start = ambienceBetween(560, 660);
        let length;

        if (Math.random() < 0.7) {
            // The wail: slides up, holds and wavers, lifts again, fades.
            length = ambienceBetween(2.4, 3.2);
            oscillator.frequency.setValueAtTime(start, at);
            oscillator.frequency.linearRampToValueAtTime(start * 1.5, at + 0.7);
            oscillator.frequency.linearRampToValueAtTime(start * 1.44, at + length * 0.65);
            oscillator.frequency.linearRampToValueAtTime(start * 1.6, at + length * 0.8);
            oscillator.frequency.linearRampToValueAtTime(start * 1.45, at + length);

            const vibrato = context.createOscillator();
            vibrato.frequency.value = 5;
            const vibratoDepth = context.createGain();
            vibratoDepth.gain.value = 7;
            vibrato.connect(vibratoDepth);
            vibratoDepth.connect(oscillator.frequency);
            vibrato.start(at);
            vibrato.stop(at + length + 0.1);

            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(0.075, at + 0.5);
            gain.gain.setValueAtTime(0.075, at + length * 0.7);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        } else {
            // The tremolo: a quick, bubbling warble on one high note.
            length = ambienceBetween(1.2, 1.8);
            const pitch = start * 1.55;
            oscillator.frequency.setValueAtTime(pitch, at);
            const warble = context.createOscillator();
            warble.frequency.value = ambienceBetween(9, 11);
            const warbleDepth = context.createGain();
            warbleDepth.gain.value = pitch * 0.12;
            warble.connect(warbleDepth);
            warbleDepth.connect(oscillator.frequency);
            warble.start(at);
            warble.stop(at + length + 0.1);

            gain.gain.setValueAtTime(0.0001, at);
            gain.gain.exponentialRampToValueAtTime(0.06, at + 0.12);
            gain.gain.setValueAtTime(0.06, at + length * 0.7);
            gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
        }

        oscillator.connect(gain);
        gain.connect(place);
        gain.connect(echoDelay);
        oscillator.start(at);
        oscillator.stop(at + length + 0.1);
    },

    // A gull: two or three falling cries, far off.
    gull: function (context, destination, at) {
        const place = ambiencePlace(context, destination, ambienceBetween(-0.9, 0.9));
        const cries = 2 + Math.floor(Math.random() * 2);
        const pitch = ambienceBetween(1200, 1600);
        for (let i = 0; i < cries; i++) {
            playAmbienceNote(context, place, at + i * 0.26, pitch, 0.2, "triangle", 0.012, 0.7);
        }
    },

    // A cricket: a quick trill of three tiny pips, a little lower and much
    // quieter than before.
    cricket: function (context, destination, at) {
        const place = ambiencePlace(context, destination, ambienceBetween(-0.9, 0.9));
        const pitch = ambienceBetween(3300, 3800);
        for (let i = 0; i < 3; i++) {
            playAmbienceNote(context, place, at + i * 0.055, pitch, 0.035, "sine", 0.01, 1);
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
 * A looping noise source through a filter and into its own level knob -
 * the raw material for the murmur, the waves, the laps and the breeze.
 * Returns { source, filter, level }; the caller starts nothing, this does.
 */
function makeAmbienceNoiseLayer(context, destination, kind, filterType, filterHz, startLevel, at) {
    const source = context.createBufferSource();
    source.buffer = getAmbienceNoise(context, kind);
    source.loop = true;
    // Each layer starts somewhere different in the shared loop, so two
    // layers made from the same noise never line up.
    const offset = Math.random() * source.buffer.duration;

    const filter = context.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = filterHz;
    filter.Q.value = 0.5;

    const level = context.createGain();
    level.gain.value = startLevel;

    source.connect(filter);
    filter.connect(level);
    level.connect(destination);
    source.start(at, offset);
    return { source: source, filter: filter, level: level };
}

/**
 * Starts one bed playing, fading in from silence.
 */
function startAmbienceBed(context, bedName) {
    const settings = ambienceBedSettings(bedName);
    const now = context.currentTime;

    // This bed's own fader, so it can fade out while the next one fades in.
    const out = context.createGain();
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(1, now + AMBIENCE_FADE_SECONDS);
    out.connect(getAmbienceBus(context));

    const sources = [];

    // The murmur: always there, low and soft, drifting in loudness.
    const flow = makeAmbienceNoiseLayer(context, out, settings.flowNoise, "lowpass",
        settings.flowHz, settings.flowLevel, now);
    sources.push(flow.source);

    // Waves and laps each get their own noise layer, silent between events.
    const waves = settings.waves
        ? makeAmbienceNoiseLayer(context, out, "brown", "lowpass", 250, 0.0001, now) : null;
    const laps = settings.laps
        ? makeAmbienceNoiseLayer(context, out, "brown", "bandpass", 380, 0.0001, now) : null;
    const breeze = settings.breezeEvery
        ? makeAmbienceNoiseLayer(context, out, "pink", "bandpass", 700, 0.0001, now) : null;
    for (const layer of [waves, laps, breeze]) {
        if (layer) {
            sources.push(layer.source);
        }
    }

    // When each kind of thing should next happen, on the audio clock.
    const next = {
        drift: now,
        bubble: now + 0.5,
        wave: now + ambienceBetween(0.5, 2),
        lap: now + ambienceBetween(0.5, 1.5),
        breeze: now + ambienceBetween(3, settings.breezeEvery || 10),
        call: now + ambienceBetween(1, settings.callEvery || 10)
    };

    // Books everything due in the next moment. Each kind of sound is timed
    // with some randomness so nothing ever falls into a pattern.
    function scheduleAhead() {
        const until = context.currentTime + AMBIENCE_LOOKAHEAD_SECONDS;

        // A busy or throttled page can wake this late. Rather than booking
        // every missed bubble at once, just carry on from now.
        for (const key of Object.keys(next)) {
            if (next[key] < context.currentTime - 0.5) {
                next[key] = context.currentTime;
            }
        }

        // The murmur's loudness wanders to a new level every few seconds.
        while (next.drift < until) {
            const length = ambienceBetween(3, 7);
            const target = settings.flowLevel * (1 - settings.flowDrift * Math.random());
            flow.level.gain.setTargetAtTime(target, next.drift, length / 3);
            next.drift += length;
        }

        if (settings.bubbles) {
            while (next.bubble < until) {
                playAmbienceBubble(context, out, next.bubble, settings.bubbles);
                // Bubbles come in little clusters, like real water over stones.
                const gap = -Math.log(1 - Math.random()) / settings.bubbles.perSecond;
                next.bubble += Math.max(0.02, gap);
            }
        }

        // A wave: the water rises and brightens as it comes in, then falls
        // back more slowly as it draws away.
        if (waves) {
            while (next.wave < until) {
                const at = next.wave;
                const rise = ambienceBetween(2.2, 3.5);
                const fall = ambienceBetween(3, 5);
                const peak = settings.waves.level * ambienceBetween(0.6, 1);
                waves.level.gain.setTargetAtTime(peak, at, rise / 3);
                waves.level.gain.setTargetAtTime(0.03, at + rise, fall / 3);
                waves.filter.frequency.setTargetAtTime(ambienceBetween(650, 900), at, rise / 3);
                waves.filter.frequency.setTargetAtTime(260, at + rise, fall / 3);
                next.wave += settings.waves.every * ambienceBetween(0.75, 1.3);
            }
        }

        // A lap against the bank or a hull: a soft, short swell of water.
        if (laps) {
            while (next.lap < until) {
                const at = next.lap;
                const peak = settings.laps.level * ambienceBetween(0.4, 1);
                laps.filter.frequency.setValueAtTime(ambienceBetween(280, 480), at);
                laps.level.gain.setTargetAtTime(peak, at, 0.08);
                laps.level.gain.setTargetAtTime(0.0001, at + 0.25, 0.25);
                next.lap += settings.laps.every * ambienceBetween(0.5, 1.5);
            }
        }

        // A gust of breeze: a gentle rise and fall lasting a few seconds.
        if (breeze) {
            while (next.breeze < until) {
                const at = next.breeze;
                const length = ambienceBetween(3, 6);
                breeze.level.gain.setTargetAtTime(settings.breezeLevel * ambienceBetween(0.6, 1.4), at, length / 4);
                breeze.level.gain.setTargetAtTime(0.0001, at + length / 2, length / 4);
                breeze.filter.frequency.setTargetAtTime(ambienceBetween(500, 900), at, length / 3);
                next.breeze += settings.breezeEvery * ambienceBetween(0.6, 1.6);
            }
        }

        if (settings.call && AMBIENCE_CALLS[settings.call]) {
            while (next.call < until) {
                if (Math.random() < settings.callChance) {
                    AMBIENCE_CALLS[settings.call](context, out, next.call);
                }
                next.call += settings.callEvery * ambienceBetween(0.6, 1.5);
            }
        }
    }

    const timers = [];
    scheduleAhead();
    timers.push(setInterval(function () {
        try {
            scheduleAhead();
        } catch (scheduleError) {
            // A missed bubble or birdsong is not worth interrupting anything for.
        }
    }, AMBIENCE_SCHEDULER_MS));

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
