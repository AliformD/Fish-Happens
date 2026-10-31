// ---------------------------------------------------------------------------
// generate-placeholder-sounds.mjs
// Regenerates every synthesized WAV file under assets/sounds/. Every sound in
// the game is made right here, from maths - sine waves, filtered noise, pitch
// sweeps and a little room echo - and nothing is ever recorded, downloaded or
// copied from anywhere else. That makes every file original, free of anyone
// else's licence, and fine to use commercially.
//
// No dependencies, no network. The files are mono, 16-bit, 22050Hz and short,
// so the whole folder stays small.
//
// HOW TO RUN IT:  node tools/generate-placeholder-sounds.mjs
// Writes into assets/sounds/ by default; pass a different folder as the
// first argument to write somewhere else. Add --only=id,id to write just
// those sounds.
//
// Every "random" choice (the noise, the jingle of the coins) comes from a
// random-number generator seeded with the sound's own name, so running the
// tool twice writes exactly the same files. Change one recipe and only that
// file changes.
//
// HOW A SOUND IS BUILT
// Each entry in the SOUNDS table below has a length in seconds and a "build"
// function. The build function is handed a "sound desk" - a handful of
// instruments that each add something into the mix at a given time:
//
//   tone(at, frequency, length, wave, peak, bend, attack)
//       One note. wave is "sine", "triangle", "square" or "sawtooth". bend,
//       when given, slides the pitch to frequency x bend over the note (0.5
//       drops an octave, 2 climbs one). It rises from silence to peak over
//       attack seconds (5ms if not given), then fades away over length.
//   noise(at, length, filter, fromHz, toHz, peak, q)
//       A burst of hiss pushed through a filter - "lowpass" (keeps the low,
//       muffled part), "highpass" (keeps the airy top) or "bandpass" (keeps
//       one band, like a narrow tube). The filter's frequency slides from
//       fromHz to toHz over the burst, which is what makes a whoosh "move".
//       q is how narrow the band is: 0.7 is broad, 6 is a sharp click.
//   whine(at, length, fromHz, toHz, bandHz, q, peak, wobbleHz, wobble)
//       A buzzy sawtooth through a narrow band, wobbling in loudness - a
//       line straining, a hinge creaking.
//   mallet, bell, plop, ratchet - small recipes built out of the above.
//
// These are the same recipes as the sound desk on the facelift concept page
// that Angel approved (WebAudio there, rendered offline here), so the game
// sounds the way that page did.
//
// After the build function runs, the tool can add a small "room" (a short
// echo tail, so notes ring like they are outdoors near water rather than in
// a box), then scales the whole sound to its "peak" loudness (0 to 1) and
// writes the file. base_volume in data/sounds.json is the final trim.
//
// TO CHANGE A SOUND: edit its entry in the SOUNDS table below and re-run.
// TO ADD ONE: add a new entry - id becomes <id>.wav - then add a matching
// row to data/sounds.json so the game actually knows to play it.
// ---------------------------------------------------------------------------
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolsFolder = path.dirname(fileURLToPath(import.meta.url));
const defaultOutDir = path.resolve(toolsFolder, "..", "assets", "sounds");

const SAMPLE_RATE = 22050;

// Envelopes fade towards this rather than to exactly zero - the same trick
// WebAudio's exponential ramps use, and why they sound natural.
const SILENCE = 0.0001;

/**
 * A tiny seeded random-number generator (mulberry32). The same seed always
 * gives the same run of numbers, which is what makes the output repeatable.
 */
function makeSeededRandom(seedText) {
    let seed = 0;
    for (let i = 0; i < seedText.length; i++) {
        seed = (Math.imul(seed, 31) + seedText.charCodeAt(i)) | 0;
    }
    return function () {
        seed = (seed + 0x6D2B79F5) | 0;
        let mixed = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * How loud a note is, t seconds after it starts: an exponential rise from
 * silence to peak over attack seconds, then an exponential fall back to
 * silence over decay seconds. Exponential curves are how real struck and
 * plucked things fade, which is why this sounds less "electronic" than a
 * straight line would.
 */
function envelopeAt(t, attack, peak, decay) {
    if (t < 0) {
        return 0;
    }
    if (t < attack) {
        return SILENCE * Math.pow(peak / SILENCE, t / attack);
    }
    const intoDecay = t - attack;
    if (intoDecay >= decay) {
        return 0;
    }
    return peak * Math.pow(SILENCE / peak, intoDecay / decay);
}

/**
 * The standard "cookbook" biquad filter (Robert Bristow-Johnson's formulas,
 * the same maths inside a browser's BiquadFilterNode). Returns a function
 * that filters one sample at a time; call setFrequency to move it.
 */
function makeFilter(type, q) {
    let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;

    function setFrequency(frequency) {
        const safeFrequency = Math.max(20, Math.min(frequency, SAMPLE_RATE * 0.45));
        const w0 = 2 * Math.PI * safeFrequency / SAMPLE_RATE;
        const cosW0 = Math.cos(w0);
        const alpha = Math.sin(w0) / (2 * q);
        const a0 = 1 + alpha;

        if (type === "lowpass") {
            b0 = (1 - cosW0) / 2; b1 = 1 - cosW0; b2 = (1 - cosW0) / 2;
        } else if (type === "highpass") {
            b0 = (1 + cosW0) / 2; b1 = -(1 + cosW0); b2 = (1 + cosW0) / 2;
        } else {
            // Band-pass with the middle of the band at full volume.
            b0 = alpha; b1 = 0; b2 = -alpha;
        }
        a1 = -2 * cosW0;
        a2 = 1 - alpha;

        b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    }

    function process(input) {
        const output = b0 * input + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = input;
        y2 = y1; y1 = output;
        return output;
    }

    return { setFrequency: setFrequency, process: process };
}

/**
 * Softens the jump in a sawtooth or square wave so it does not alias into a
 * harsh, metallic fizz at this sample rate ("polyBLEP").
 */
function polyBlep(phase, step) {
    if (phase < step) {
        const x = phase / step;
        return x + x - x * x - 1;
    }
    if (phase > 1 - step) {
        const x = (phase - 1) / step;
        return x * x + x + x + 1;
    }
    return 0;
}

/**
 * One sample of a wave shape, given where we are in its cycle (0 to 1) and
 * how far one sample moves that cycle.
 */
function waveSample(wave, phase, step) {
    if (wave === "triangle") {
        return 1 - 4 * Math.abs(phase - 0.5);
    }
    if (wave === "sawtooth") {
        return 2 * phase - 1 - polyBlep(phase, step);
    }
    if (wave === "square") {
        const shifted = (phase + 0.5) % 1;
        return (phase < 0.5 ? 1 : -1) + polyBlep(phase, step) - polyBlep(shifted, step);
    }
    return Math.sin(2 * Math.PI * phase);
}

/**
 * The sound desk: the instruments a recipe plays, all writing into one mix.
 */
function makeSoundDesk(mix, random) {

    function tone(at, frequency, length, wave, peak, bend, attack) {
        const attackSeconds = attack || 0.005;
        const endFrequency = frequency * (bend || 1);
        const startSample = Math.floor(at * SAMPLE_RATE);
        const sampleCount = Math.floor((attackSeconds + length) * SAMPLE_RATE);
        let phase = 0;

        for (let i = 0; i < sampleCount; i++) {
            const index = startSample + i;
            if (index < 0 || index >= mix.length) {
                continue;
            }
            const t = i / SAMPLE_RATE;
            // Exponential slide, like WebAudio's exponentialRampToValueAtTime,
            // then hold the end pitch.
            const slide = Math.min(1, t / length);
            const nowFrequency = frequency * Math.pow(endFrequency / frequency, slide);
            const step = nowFrequency / SAMPLE_RATE;

            mix[index] += waveSample(wave || "sine", phase, step) * envelopeAt(t, attackSeconds, peak, length);

            phase += step;
            phase -= Math.floor(phase);
        }
    }

    function noise(at, length, filterType, fromHz, toHz, peak, q) {
        const attackSeconds = Math.min(0.03, length / 4);
        const filter = makeFilter(filterType, q || 1);
        const startSample = Math.floor(at * SAMPLE_RATE);
        const sampleCount = Math.floor((attackSeconds + length) * SAMPLE_RATE);

        for (let i = 0; i < sampleCount; i++) {
            const t = i / SAMPLE_RATE;
            // Moving the filter every 16 samples is smooth enough to hear as
            // a continuous sweep, and much quicker than every sample.
            if (i % 16 === 0) {
                const slide = Math.min(1, t / length);
                filter.setFrequency(fromHz * Math.pow(toHz / fromHz, slide));
            }
            const filtered = filter.process(random() * 2 - 1);
            const index = startSample + i;
            if (index >= 0 && index < mix.length) {
                mix[index] += filtered * envelopeAt(t, attackSeconds, peak, length);
            }
        }
    }

    function whine(at, length, fromHz, toHz, bandHz, q, peak, wobbleHz, wobble) {
        const attackSeconds = Math.min(0.1, length * 0.15);
        const filter = makeFilter("bandpass", q);
        filter.setFrequency(bandHz);
        const startSample = Math.floor(at * SAMPLE_RATE);
        const sampleCount = Math.floor(length * SAMPLE_RATE);
        let phase = 0;

        for (let i = 0; i < sampleCount; i++) {
            const t = i / SAMPLE_RATE;
            // A straight-line pitch climb, like a line tightening.
            const nowFrequency = fromHz + (toHz - fromHz) * (t / length);
            const step = nowFrequency / SAMPLE_RATE;
            const shaped = filter.process(waveSample("sawtooth", phase, step));
            const loudness = envelopeAt(t, attackSeconds, peak, length - attackSeconds)
                * (1 + wobble * Math.sin(2 * Math.PI * wobbleHz * t));

            const index = startSample + i;
            if (index >= 0 && index < mix.length) {
                mix[index] += shaped * loudness;
            }
            phase += step;
            phase -= Math.floor(phase);
        }
    }

    // A struck wooden bar: the note, plus a brief, bright "tock" two octaves
    // up that dies almost at once.
    function mallet(at, frequency, peak, length) {
        tone(at, frequency, length || 0.9, "sine", peak);
        tone(at, frequency * 4, 0.12, "sine", peak * 0.25);
    }

    // A small bell: the note, an off-key overtone (the 2.76 is what makes a
    // bell sound like metal rather than wood), and a copy a hair out of tune
    // so the two beat slowly against each other and shimmer.
    function bell(at, frequency, peak, length) {
        const ring = length || 1.6;
        tone(at, frequency, ring, "sine", peak);
        tone(at, frequency * 2.76, ring / 2, "sine", peak * 0.3);
        tone(at, frequency * 1.003, ring, "sine", peak * 0.5);
    }

    // Something small dropping into water: a falling "bloop" and a splash
    // of filtered hiss.
    function plop(at, pitch, peak) {
        const loudness = peak === undefined ? 0.5 : peak;
        tone(at, pitch || 520, 0.14, "sine", loudness, 0.45);
        noise(at, 0.18, "bandpass", 1800, 600, loudness * 0.5, 1.2);
    }

    // A bullfrog's deep "rrr-uum": a low buzzing note (a sawtooth, which
    // is rich in overtones like a real voice), pulsing quickly in loudness
    // the way a frog's throat does, shaped by two resonances - a big low
    // one for the puffed-up throat sac and a smaller one higher up - so it
    // booms rather than beeps. pulseHz is how fast it rattles; bend lets
    // the pitch sag a little toward the end, the way the call drops.
    function croak(at, length, pitch, peak, pulseHz, bend) {
        const low = makeFilter("bandpass", 2.2);
        const high = makeFilter("bandpass", 4);
        const body = makeFilter("lowpass", 0.8);
        low.setFrequency(pitch * 2.2);
        high.setFrequency(pitch * 8.5);
        body.setFrequency(pitch * 3);
        const startSample = Math.floor(at * SAMPLE_RATE);
        const sampleCount = Math.floor(length * SAMPLE_RATE);
        let phase = 0;
        for (let i = 0; i < sampleCount; i++) {
            const t = i / SAMPLE_RATE;
            const share = t / length;
            // Starts a touch sharp, settles, and sags at the end.
            const nowPitch = pitch * (1 + 0.08 * Math.max(0, 1 - share * 6)) * Math.pow(bend || 1, share);
            const step = nowPitch / SAMPLE_RATE;
            const voice = waveSample("sawtooth", phase, step);
            const rattle = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * pulseHz * t), 1.5);
            const swell = Math.min(1, t / 0.05) * Math.min(1, (length - t) / 0.14) * (0.85 + 0.15 * Math.sin(Math.PI * share));
            const shaped = low.process(voice) * 1.0 + high.process(voice) * 0.22 + body.process(voice) * 0.35;
            const index = startSample + i;
            if (index >= 0 && index < mix.length) {
                mix[index] += shaped * rattle * swell * peak;
            }
            phase += step;
            phase -= Math.floor(phase);
        }
    }

    // One tooth of a reel's ratchet: a very short, very narrow burst.
    function ratchet(at, peak, pitch) {
        const centre = pitch || 3200;
        noise(at, 0.02, "bandpass", centre, centre * 0.81, peak, 6);
    }

    // Airy high sparkle that sits over a chime.
    function shimmer(at, length, peak) {
        noise(at, length, "highpass", 7000, 9000, peak, 0.5);
    }

    return {
        tone: tone, noise: noise, whine: whine,
        mallet: mallet, bell: bell, plop: plop, ratchet: ratchet, shimmer: shimmer, croak: croak,
        random: random
    };
}

/**
 * A small "room": four echoes feeding back into themselves at slightly
 * different lengths, then two smearing stages, mixed in quietly under the
 * dry sound. (The classic Schroeder reverb.) wet is how much echo, size is
 * how long it rings - 0.7 is a short tail, 0.85 a long one.
 */
function addRoom(mix, wet, size) {
    const combLengths = [29.7, 37.1, 41.1, 43.7].map(ms => Math.round(ms / 1000 * SAMPLE_RATE));
    const allpassLengths = [5.0, 1.7].map(ms => Math.round(ms / 1000 * SAMPLE_RATE));
    const reverb = new Float64Array(mix.length);

    for (const combLength of combLengths) {
        const memory = new Float64Array(combLength);
        let position = 0;
        let damped = 0;
        for (let i = 0; i < mix.length; i++) {
            const delayed = memory[position];
            // Each echo comes back a little duller, like sound off trees and
            // water rather than off tiles.
            damped = delayed * 0.7 + damped * 0.3;
            memory[position] = mix[i] + damped * size;
            reverb[i] += delayed;
            position = (position + 1) % combLength;
        }
    }

    for (const allpassLength of allpassLengths) {
        const memory = new Float64Array(allpassLength);
        let position = 0;
        for (let i = 0; i < mix.length; i++) {
            const delayed = memory[position];
            const input = reverb[i];
            memory[position] = input + delayed * 0.7;
            reverb[i] = delayed - input * 0.7;
            position = (position + 1) % allpassLength;
        }
    }

    for (let i = 0; i < mix.length; i++) {
        mix[i] += reverb[i] * wet * 0.25;
    }
}

function renderSound(soundId, spec) {
    const totalSamples = Math.ceil(SAMPLE_RATE * spec.duration);
    const mix = new Float64Array(totalSamples);
    const desk = makeSoundDesk(mix, makeSeededRandom(soundId));

    spec.build(desk);

    if (spec.room) {
        addRoom(mix, spec.room.wet, spec.room.size);
    }

    // A 10ms fade at the very end, so a tail cut off by the file's length
    // never ends in a click.
    const fadeSamples = Math.min(totalSamples, Math.floor(0.01 * SAMPLE_RATE));
    for (let i = 0; i < fadeSamples; i++) {
        mix[totalSamples - 1 - i] *= i / fadeSamples;
    }

    // Scale to the recipe's chosen loudness, which also means layered
    // sounds can never clip.
    let loudest = 0;
    for (let i = 0; i < totalSamples; i++) {
        loudest = Math.max(loudest, Math.abs(mix[i]));
    }
    const targetPeak = typeof spec.peak === "number" ? spec.peak : 0.85;
    const scale = loudest > 0 ? targetPeak / loudest : 1;

    const dataBuffer = Buffer.alloc(totalSamples * 2);
    for (let i = 0; i < totalSamples; i++) {
        const clamped = Math.max(-1, Math.min(1, mix[i] * scale));
        dataBuffer.writeInt16LE(Math.round(clamped * 32767), i * 2);
    }

    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = SAMPLE_RATE * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);

    const header = Buffer.alloc(44);
    header.write("RIFF", 0, "ascii");
    header.writeUInt32LE(36 + dataBuffer.length, 4);
    header.write("WAVE", 8, "ascii");
    header.write("fmt ", 12, "ascii");
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(numChannels, 22);
    header.writeUInt32LE(SAMPLE_RATE, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(bitsPerSample, 34);
    header.write("data", 36, "ascii");
    header.writeUInt32LE(dataBuffer.length, 40);

    return Buffer.concat([header, dataBuffer]);
}

const plainArguments = process.argv.slice(2).filter(argument => !argument.startsWith("--"));
const onlyArgument = process.argv.slice(2).find(argument => argument.startsWith("--only="));
const onlyIds = onlyArgument ? onlyArgument.slice("--only=".length).split(",").filter(Boolean) : null;
const outDir = plainArguments[0] || defaultOutDir;
mkdirSync(outDir, { recursive: true });

// Musical notes used below, in Hz, so the recipes read as music.
const C3 = 130.81, G3 = 196.00, E4 = 329.63, A4 = 440.00;
const C4 = 261.63, F4 = 349.23, G4 = 392.00, B4 = 493.88;
const C5 = 523.25, D5 = 587.33, E5 = 659.25, G5 = 783.99, A5 = 880.00, B5 = 987.77;
const C6 = 1046.50, D6 = 1174.66, E6 = 1318.51, G6 = 1567.98, A6 = 1760.00, C7 = 2093.00;

// The marimba phrase every landed catch plays. Personal best and trophy are
// played at the same time as it (layered on top), so they wait until this
// phrase has finished before they start their own sparkle.
const CATCH_PHRASE_LENGTH = 0.42;

const SOUNDS = {

    // --- Around the game ----------------------------------------------------

    // The Settings screen's test sound: two quick marimba notes, up a step.
    ui_confirm: {
        duration: 1.1, peak: 0.8, room: { wet: 0.5, size: 0.72 },
        build: function (desk) {
            desk.mallet(0.005, E5, 0.3);
            desk.mallet(0.095, B5, 0.3);
        }
    },

    // Coins going into the till when fish are sold: a quick jingle of bright
    // little pings at random pitches, then one clear bell - "ka-ching".
    coins: {
        duration: 2.1, peak: 0.75, room: { wet: 0.4, size: 0.72 },
        build: function (desk) {
            desk.noise(0.005, 0.04, "bandpass", 500, 400, 0.12, 2);
            for (let i = 0; i < 6; i++) {
                const pitch = 2400 + desk.random() * 1600;
                desk.tone(0.005 + i * 0.055, pitch, 0.18, "sine", 0.12);
                desk.tone(0.005 + i * 0.055, pitch * 1.5, 0.08, "sine", 0.05);
            }
            desk.bell(0.365, A6, 0.12);
        }
    },

    // --- Casting and waiting ------------------------------------------------

    // The cast: the rod swishing through the air (a band of hiss sweeping
    // up), then the line zipping off the reel (thin, high hiss falling away).
    cast_whoosh: {
        duration: 0.8, peak: 0.8,
        build: function (desk) {
            desk.noise(0.005, 0.38, "bandpass", 500, 3200, 0.5, 1.4);
            desk.noise(0.185, 0.5, "highpass", 5000, 2500, 0.08, 0.7);
        }
    },

    // The bait landing: a plop, a splash of water under it, and two little
    // droplets falling back.
    bait_splash: {
        duration: 0.6, peak: 0.8, room: { wet: 0.25, size: 0.7 },
        build: function (desk) {
            desk.plop(0.005, 520, 0.5);
            desk.noise(0.005, 0.25, "lowpass", 2500, 500, 0.25, 0.7);
            desk.plop(0.135, 900, 0.12);
            desk.plop(0.215, 1100, 0.08);
        }
    },

    // River Bend's bullfrog (tap the grass at your feet twice): one deep,
    // booming "rrr-uum", the call that carries across a river at dusk.
    // (Angel, 2026-10-31: the old croak was the nibble played lower, and
    // sounded thin and nothing like a bullfrog.)
    frog_croak: {
        duration: 0.85, peak: 0.85, room: { wet: 0.35, size: 0.78 },
        build: function (desk) {
            desk.croak(0.0, 0.62, 98, 1, 24, 0.86);
        }
    },

    // The bullfrog leaping into the river: a heavier body landing than the
    // bait - a deep "bloop", the slap and spray of the water, and drops
    // pattering back down after it.
    frog_splash: {
        duration: 0.85, peak: 0.8, room: { wet: 0.3, size: 0.74 },
        build: function (desk) {
            desk.noise(0.0, 0.07, "lowpass", 900, 250, 0.5, 0.9);
            desk.tone(0.008, 340, 0.2, "sine", 0.55, 0.4);
            desk.noise(0.005, 0.32, "bandpass", 2400, 500, 0.45, 0.8);
            desk.noise(0.02, 0.4, "highpass", 4000, 2200, 0.1, 0.7);
            desk.plop(0.17, 1050, 0.1);
            desk.plop(0.24, 1400, 0.07);
            desk.plop(0.3, 1250, 0.06);
            desk.plop(0.38, 1600, 0.04);
        }
    },

    // Grass rustling as something moves in it: a few soft, airy brushes.
    grass_rustle: {
        duration: 0.6, peak: 0.5, room: { wet: 0.15, size: 0.7 },
        build: function (desk) {
            for (let i = 0; i < 6; i++) {
                const at = i * 0.07 + desk.random() * 0.04;
                desk.noise(at, 0.06 + desk.random() * 0.05, "bandpass", 3500 + desk.random() * 2000, 2500, 0.25 + desk.random() * 0.15, 0.9);
            }
        }
    },

    // A nibble: two small plops at the bobber, the second a touch lower.
    // Quieter than the splash - it should make you lean in, not jump.
    nibble: {
        duration: 0.55, peak: 0.65, room: { wet: 0.2, size: 0.7 },
        build: function (desk) {
            desk.plop(0.005, 760, 0.5);
            desk.plop(0.225, 700, 0.5);
        }
    },

    // FISH HAPPENS - the bite, the game's signature sound and the cue to
    // set the hook. A splash (hiss that closes down from bright to dull),
    // a soft low thump as the rod loads, and two bells ringing out on top -
    // bright enough to cut through anything else that is playing.
    fish_happens: {
        duration: 1.9, peak: 0.85, room: { wet: 0.3, size: 0.75 },
        build: function (desk) {
            desk.noise(0.005, 0.35, "lowpass", 3000, 400, 0.5, 0.8);
            desk.tone(0.005, 130, 0.3, "sine", 0.4, 0.4);
            desk.bell(0.025, A5, 0.3);
            desk.bell(0.105, E6, 0.18);
        }
    },

    // --- Hooking the fish ---------------------------------------------------

    // Setting the hook: a sharp crack, the line whipping through the air
    // (a band of hiss falling fast), and a low settle as the rod takes it.
    hookset_snap: {
        duration: 0.95, peak: 0.85,
        build: function (desk) {
            desk.noise(0.005, 0.05, "highpass", 2500, 2000, 0.8, 0.7);
            desk.noise(0.045, 0.4, "bandpass", 3000, 300, 0.3, 2);
            desk.tone(0.305, 220, 0.5, "sine", 0.15, 0.7);
        }
    },

    // Missing the hookset: a limp swish of the rod and a dull thud.
    hookset_miss: {
        duration: 0.45, peak: 0.7,
        build: function (desk) {
            desk.noise(0.005, 0.3, "bandpass", 800, 300, 0.25, 1.2);
            desk.tone(0.055, 130, 0.25, "sine", 0.4, 0.7);
        }
    },

    // Heads up! A surprise on top of a tense moment: a soft bump and a
    // quick three-note rising call. Grabs you without stinging.
    heads_up: {
        duration: 0.6, peak: 0.8, room: { wet: 0.3, size: 0.7 },
        build: function (desk) {
            desk.tone(0.005, 150, 0.18, "sine", 0.25, 0.6);
            [E5, A5, D6].forEach(function (note, i) {
                desk.tone(0.005 + i * 0.07, note, 0.14, "triangle", 0.2);
            });
        }
    },

    // --- Rod pull -----------------------------------------------------------

    // The beat to copy: a light wooden tick. Plays once per beat, so it is
    // small and short.
    rod_pull_tick: {
        duration: 0.14, peak: 0.6,
        build: function (desk) {
            desk.tone(0.003, 420, 0.06, "triangle", 0.4, 0.8);
            desk.noise(0.003, 0.03, "bandpass", 2200, 1800, 0.3, 4);
        }
    },

    // A well-timed pull: a deeper wooden knock with a bit of body under it.
    rod_pull_hit: {
        duration: 0.3, peak: 0.85,
        build: function (desk) {
            desk.tone(0.003, 190, 0.12, "triangle", 0.5, 0.7);
            desk.noise(0.003, 0.05, "bandpass", 1200, 900, 0.3, 3);
            desk.tone(0.003, 95, 0.15, "sine", 0.3, 0.7);
        }
    },

    // A perfect pull (Angel, 2026-10-11): the same wooden knock as a good
    // one, with a bright little bell ringing over it - a reward you can hear.
    rod_pull_perfect: {
        duration: 0.6, peak: 0.85, room: { wet: 0.25, size: 0.5 },
        build: function (desk) {
            desk.tone(0.003, 190, 0.12, "triangle", 0.45, 0.7);
            desk.noise(0.003, 0.05, "bandpass", 1200, 900, 0.25, 3);
            desk.tone(0.003, 95, 0.15, "sine", 0.25, 0.7);
            desk.bell(0.01, C6, 0.22, 0.45);
            desk.shimmer(0.01, 0.12, 0.05);
        }
    },

    // A missed pull: the line goes slack - a soft, flat flub and a low
    // sagging note. Clearly "not that", without stinging.
    rod_pull_miss: {
        duration: 0.35, peak: 0.65,
        build: function (desk) {
            desk.noise(0.003, 0.12, "lowpass", 900, 300, 0.3, 0.8);
            desk.tone(0.01, 150, 0.22, "triangle", 0.35, 0.6);
        }
    },

    // --- Wear it out --------------------------------------------------------

    // One turn's worth of the reel's ratchet: three clicks. The game plays it
    // every 180ms while you hold, and three clicks 60ms apart fill exactly
    // that gap, so holding sounds like one steady ratchet.
    reel_click: {
        duration: 0.17, peak: 0.7,
        build: function (desk) {
            desk.ratchet(0.003, 0.45, 3200);
            desk.ratchet(0.063, 0.42, 3100);
            desk.ratchet(0.123, 0.45, 3250);
        }
    },

    // The line straining: a buzzy whine that climbs and rattles - a warning
    // that it is close to snapping.
    fight_strain: {
        duration: 0.8, peak: 0.75,
        build: function (desk) {
            desk.whine(0.005, 0.7, 180, 240, 900, 4, 0.18, 22, 0.65);
        }
    },

    // A fish making a run: the drag ratchet screaming, clicks speeding up
    // and climbing as line tears off, over the hiss of line and water.
    fish_run: {
        duration: 0.8, peak: 0.75,
        build: function (desk) {
            let at = 0.005;
            let gap = 0.05;
            let pitch = 2600;
            while (at < 0.62) {
                desk.ratchet(at, 0.3 + at * 0.4, pitch);
                at += gap;
                gap = Math.max(0.016, gap * 0.9);
                pitch = Math.min(3400, pitch * 1.02);
            }
            desk.noise(0.005, 0.65, "highpass", 3000, 4500, 0.06, 0.7);
            desk.noise(0.005, 0.6, "lowpass", 1200, 500, 0.12, 0.7);
        }
    },

    // The fish is spent: a gentle falling pair of marimba notes.
    fish_exhausted: {
        duration: 1.3, peak: 0.75, room: { wet: 0.35, size: 0.72 },
        build: function (desk) {
            desk.mallet(0.005, G5, 0.3);
            desk.mallet(0.165, C5, 0.32);
            desk.tone(0.165, C4, 0.9, "sine", 0.12);
        }
    },

    // --- Reel it in ---------------------------------------------------------

    // One tap of the reel handle: a short burst of ratchet with a small
    // thunk of the handle under it. Plays on every tap, so it stays light.
    reel_tap: {
        duration: 0.2, peak: 0.6,
        build: function (desk) {
            desk.ratchet(0.003, 0.4, 3000);
            desk.ratchet(0.043, 0.35, 3100);
            desk.ratchet(0.083, 0.3, 3200);
            desk.tone(0.003, 210, 0.07, "triangle", 0.15, 0.8);
        }
    },

    // The fish jumps: a splash out of the water, droplets, and a bigger
    // splash back down with a low slap.
    fish_jump: {
        duration: 0.95, peak: 0.8, room: { wet: 0.25, size: 0.72 },
        build: function (desk) {
            desk.noise(0.005, 0.3, "lowpass", 3000, 400, 0.45, 0.8);
            desk.plop(0.005, 300, 0.25);
            desk.plop(0.125, 1200, 0.06);
            desk.plop(0.185, 1400, 0.05);
            desk.noise(0.365, 0.4, "lowpass", 2500, 300, 0.55, 0.8);
            desk.tone(0.365, 150, 0.25, "sine", 0.4, 0.5);
            desk.plop(0.505, 1000, 0.08);
            desk.plop(0.585, 1300, 0.06);
        }
    },

    // The fish dives: a deep falling "whoomp" and a trail of bubbles.
    fish_dive: {
        duration: 0.9, peak: 0.8,
        build: function (desk) {
            desk.tone(0.005, 180, 0.5, "sine", 0.5, 0.3);
            desk.noise(0.005, 0.5, "lowpass", 900, 200, 0.35, 0.8);
            for (let i = 0; i < 6; i++) {
                const at = 0.1 + i * 0.08 + desk.random() * 0.03;
                desk.tone(at, 400 + desk.random() * 300, 0.05, "sine", 0.08, 1.6);
            }
        }
    },

    // --- The end of a cast --------------------------------------------------

    // Losing the fish: a slack swish of line and two falling notes -
    // unmistakably "oh no", but soft.
    catch_lost: {
        duration: 1.2, peak: 0.75, room: { wet: 0.35, size: 0.72 },
        build: function (desk) {
            desk.noise(0.005, 0.3, "bandpass", 600, 200, 0.1, 2);
            desk.mallet(0.005, F4, 0.3);
            desk.mallet(0.165, C4, 0.32);
        }
    },

    // A landed catch - the base sound every single catch gets. A warm
    // marimba phrase that climbs, then lands one step down: "da-da-da-DA-da".
    catch_landed: {
        duration: 1.4, peak: 0.8, room: { wet: 0.35, size: 0.72 },
        build: function (desk) {
            [G4, B4, D5, G5, E5].forEach(function (note, i) {
                desk.mallet(0.005 + i * 0.09, note, i === 4 ? 0.35 : 0.28);
            });
        }
    },

    // A personal best - played ON TOP of catch_landed (both start together).
    // Waits for the marimba to finish, then a rising run of bells with a
    // little sparkle of air over them.
    personal_best: {
        duration: 2.2, peak: 0.7, room: { wet: 0.4, size: 0.78 },
        build: function (desk) {
            const at = CATCH_PHRASE_LENGTH;
            [G5, B5, D6, G6].forEach(function (note, i) {
                desk.bell(at + i * 0.06, note, 0.12, 1.4);
            });
            desk.noise(at, 0.9, "highpass", 6000, 8000, 0.03, 0.5);
        }
    },

    // A trophy - also on top of catch_landed, and bigger again: a golden run
    // of six bells over a warm low chord, with a long sparkle.
    trophy: {
        duration: 2.6, peak: 0.8, room: { wet: 0.45, size: 0.8 },
        build: function (desk) {
            const at = CATCH_PHRASE_LENGTH;
            [C5, E5, G5, C6, E6, G6].forEach(function (note, i) {
                desk.bell(at + i * 0.07, note, 0.14);
            });
            desk.tone(at, C4, 1.5, "triangle", 0.08, 1, 0.1);
            desk.tone(at, G4, 1.5, "triangle", 0.06, 1, 0.1);
            desk.shimmer(at, 1.2, 0.03);
        }
    },

    // --- Crates -------------------------------------------------------------
    // Three parts to the build-up (shake, latch, open), then one reveal per
    // rarity - more bells and more sparkle the rarer it is - plus a
    // separate, steadier sound for the pity slot.

    // Something rattling around inside a wooden box.
    crate_shake: {
        duration: 0.55, peak: 0.75,
        build: function (desk) {
            for (let i = 0; i < 5; i++) {
                const at = 0.005 + i * 0.09 + desk.random() * 0.015;
                const pitch = 850 + desk.random() * 150;
                desk.noise(at, 0.05, "bandpass", pitch, pitch * 0.8, 0.35, 4);
                desk.tone(at, 160, 0.05, "triangle", 0.15, 0.8);
            }
        }
    },

    // The latch: two small metal clicks and a low clack.
    crate_latch: {
        duration: 0.3, peak: 0.75,
        build: function (desk) {
            desk.noise(0.003, 0.015, "bandpass", 3200, 2800, 0.4, 5);
            desk.tone(0.003, 300, 0.08, "square", 0.12, 0.6);
            desk.noise(0.073, 0.015, "bandpass", 2600, 2400, 0.35, 5);
            desk.tone(0.073, 1800, 0.05, "sine", 0.06);
        }
    },

    // The lid: a creak of the hinge, a swish, and a tone climbing from 220Hz
    // to 660Hz as it swings open.
    crate_open: {
        duration: 0.8, peak: 0.75,
        build: function (desk) {
            desk.whine(0.005, 0.4, 140, 200, 1100, 6, 0.12, 30, 0.6);
            desk.noise(0.255, 0.35, "bandpass", 600, 2400, 0.2, 1.2);
            desk.tone(0.105, 220, 0.55, "sine", 0.18, 3, 0.05);
        }
    },

    crate_reveal_common: {
        duration: 1.0, peak: 0.6, room: { wet: 0.3, size: 0.7 },
        build: function (desk) {
            desk.bell(0.005, G5, 0.14, 0.8);
        }
    },

    crate_reveal_uncommon: {
        duration: 1.2, peak: 0.65, room: { wet: 0.3, size: 0.72 },
        build: function (desk) {
            desk.bell(0.005, E5, 0.13, 1.0);
            desk.bell(0.075, B5, 0.13, 1.0);
        }
    },

    crate_reveal_rare: {
        duration: 1.5, peak: 0.7, room: { wet: 0.35, size: 0.75 },
        build: function (desk) {
            [E5, B5, E6].forEach(function (note, i) {
                desk.bell(0.005 + i * 0.06, note, 0.12, 1.2);
            });
            desk.noise(0.005, 0.6, "highpass", 6000, 8000, 0.02, 0.5);
        }
    },

    crate_reveal_epic: {
        duration: 1.8, peak: 0.75, room: { wet: 0.4, size: 0.78 },
        build: function (desk) {
            [C5, G5, C6, G6].forEach(function (note, i) {
                desk.bell(0.005 + i * 0.06, note, 0.12, 1.4);
            });
            desk.shimmer(0.005, 0.8, 0.025);
        }
    },

    crate_reveal_legendary: {
        duration: 2.2, peak: 0.8, room: { wet: 0.45, size: 0.8 },
        build: function (desk) {
            [C5, E5, G5, C6, E6].forEach(function (note, i) {
                desk.bell(0.005 + i * 0.06, note, 0.12, 1.6);
            });
            desk.tone(0.005, C4, 1.2, "triangle", 0.06, 1, 0.08);
            desk.shimmer(0.005, 1.0, 0.03);
        }
    },

    // The biggest one: a seven-bell run over a warm chord, a long sparkle,
    // and a second scatter of tiny high bells as it rings out.
    crate_reveal_mythic: {
        duration: 2.7, peak: 0.85, room: { wet: 0.5, size: 0.82 },
        build: function (desk) {
            [C5, E5, G5, C6, E6, G6, C7].forEach(function (note, i) {
                desk.bell(0.005 + i * 0.055, note, 0.12, 1.8);
            });
            desk.tone(0.005, C4, 1.6, "triangle", 0.07, 1, 0.1);
            desk.tone(0.005, G4, 1.6, "triangle", 0.05, 1, 0.1);
            desk.shimmer(0.005, 1.4, 0.04);
            const sparkleNotes = [C6, E6, G6, C7];
            for (let i = 0; i < 5; i++) {
                const note = sparkleNotes[Math.floor(desk.random() * sparkleNotes.length)];
                desk.bell(0.5 + i * 0.09 + desk.random() * 0.03, note, 0.05, 0.7);
            }
        }
    },

    // A bonus item (Angel, 2026-10-04): an extra pull nobody paid for. It has
    // to sound unlike any rarity chime, so it is a quick whoosh up into a
    // bright, bouncy two-octave run of plucked notes (triangle, not bells),
    // a little "ta-da" pair on top and a sparkle as it rings out.
    crate_bonus: {
        duration: 1.6, peak: 0.8, room: { wet: 0.35, size: 0.74 },
        build: function (desk) {
            desk.noise(0.0, 0.28, "bandpass", 500, 5000, 0.12, 1.4);
            [C5, E5, G5, C6, E6, G6].forEach(function (note, i) {
                desk.tone(0.18 + i * 0.045, note, 0.22, "triangle", 0.16);
            });
            desk.tone(0.5, G6, 0.12, "triangle", 0.18);
            desk.tone(0.62, C7, 0.7, "triangle", 0.2);
            desk.bell(0.62, C6, 0.08, 1.0);
            desk.shimmer(0.55, 0.9, 0.035);
        }
    },

    // The pity slot. Deliberately NOT a rising run like the rarity reveals:
    // two notes together with a slow, soft start - settling rather than
    // surprising. It was always coming; it should not sound like luck.
    // --- The longer opening (Angel, 2026-10-14) ----------------------------
    // A longer rattle, one tick per rarity colour as the light cycles, a
    // sweep for the extra lap, the settle, a bigger lid burst, and a drum
    // roll + fanfare for a bonus item. The rarity chimes above stay as they
    // are.


    // A longer rattle that speeds up and gets louder, over a low rumble that
    // climbs, so the box sounds like it's fighting to open.
    crate_rattle_long: {
        duration: 1.5, peak: 0.8, room: { wet: 0.2, size: 0.65 },
        build: function (desk) {
            let at = 0.01;
            let gap = 0.16;
            let loud = 0.18;
            while (at < 1.3) {
                const pitch = 800 + desk.random() * 260;
                desk.noise(at, 0.05, "bandpass", pitch, pitch * 0.8, loud, 4);
                desk.tone(at, 150 + desk.random() * 30, 0.06, "triangle", loud * 0.45, 0.8);
                at += gap + desk.random() * 0.02;
                gap = Math.max(0.045, gap * 0.86);
                loud = Math.min(0.45, loud * 1.08);
            }
            desk.tone(0.0, 55, 1.35, "sine", 0.25, 1.6, 0.9);
            desk.noise(0.2, 1.1, "lowpass", 200, 900, 0.08, 0.8);
        }
    },

    // One tick per colour while the light cycles: a short pluck, one note per
    // rarity (common lowest, mythic highest) so you can hear the ladder.
    crate_tick_common:    { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, C5, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 3000, 2600, 0.15, 5); } },
    crate_tick_uncommon:  { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, D5, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 3200, 2800, 0.15, 5); } },
    crate_tick_rare:      { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, E5, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 3400, 3000, 0.15, 5); } },
    crate_tick_epic:      { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, G5, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 3600, 3200, 0.15, 5); } },
    crate_tick_legendary: { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, A5, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 3800, 3400, 0.15, 5); } },
    crate_tick_mythic:    { duration: 0.35, peak: 0.55, build: desk => { desk.tone(0.003, C6, 0.12, "triangle", 0.3); desk.noise(0.003, 0.012, "bandpass", 4000, 3600, 0.15, 5); } },

    // The colour locking in: a deep thump, a bright metal clang and a swell
    // of air, the "this is the one" moment.
    crate_settle: {
        duration: 1.3, peak: 0.85, room: { wet: 0.4, size: 0.78 },
        build: function (desk) {
            desk.tone(0.003, 110, 0.35, "sine", 0.6, 0.45);
            desk.noise(0.003, 0.08, "lowpass", 900, 200, 0.4, 0.8);
            desk.bell(0.01, G4, 0.18, 1.0);
            desk.bell(0.01, C5 * 1.5, 0.08, 0.8);
            desk.noise(0.02, 0.7, "highpass", 3000, 9000, 0.05, 0.5);
        }
    },

    // The lid bursting open: a short creak, then a big whoosh up and a
    // rising tone, bigger than today's.
    crate_burst_open: {
        duration: 1.2, peak: 0.8, room: { wet: 0.3, size: 0.75 },
        build: function (desk) {
            desk.whine(0.0, 0.22, 160, 230, 1100, 6, 0.1, 30, 0.6);
            desk.noise(0.15, 0.55, "bandpass", 400, 5000, 0.35, 1.1);
            desk.tone(0.18, 220, 0.6, "sine", 0.22, 4, 0.04);
            desk.tone(0.18, 330, 0.6, "triangle", 0.08, 4, 0.04);
            desk.shimmer(0.55, 0.6, 0.04);
        }
    },

    // Before a bonus: the box shakes again with a drum roll that grows.
    crate_bonus_drumroll: {
        duration: 1.6, peak: 0.75, room: { wet: 0.25, size: 0.7 },
        build: function (desk) {
            let at = 0.0;
            let i = 0;
            while (at < 1.4) {
                const loud = 0.08 + 0.32 * (at / 1.4);
                desk.noise(at, 0.035, "bandpass", 1800 + desk.random() * 500, 1500, loud, 1.5);
                at += 0.045 - Math.min(0.015, at * 0.012);
                i += 1;
            }
            desk.tone(0.0, 70, 1.4, "sine", 0.2, 1.8, 1.0);
            desk.noise(1.38, 0.12, "lowpass", 600, 150, 0.5, 0.8);
            desk.tone(1.38, 90, 0.25, "sine", 0.6, 0.5);
        }
    },

    // The bonus itself: a full fanfare. Brassy chord stabs "ta-ta-taaa",
    // a run of bells on top, a low chord under it, and a long sparkle.
    crate_bonus_fanfare: {
        duration: 2.8, peak: 0.85, room: { wet: 0.45, size: 0.8 },
        build: function (desk) {
            const stab = function (at, root, length) {
                [1, 1.25, 1.5].forEach(function (ratio) {
                    desk.tone(at, root * ratio, length, "sawtooth", 0.06, 1, 0.02);
                    desk.tone(at, root * ratio, length, "triangle", 0.12, 1, 0.02);
                });
            };
            stab(0.0, C5, 0.12);
            stab(0.16, C5, 0.12);
            stab(0.32, F4 * 1.0, 0.14);
            stab(0.5, G4 * 1.333, 1.2);
            desk.tone(0.5, C3, 1.4, "triangle", 0.18, 1, 0.05);
            desk.tone(0.5, G3, 1.4, "triangle", 0.12, 1, 0.05);
            [C6, E6, G6, C7, G6, C7].forEach(function (note, i) {
                desk.bell(0.55 + i * 0.07, note, 0.1, 1.2);
            });
            desk.shimmer(0.5, 1.8, 0.045);
            for (let i = 0; i < 8; i++) {
                const notes = [C6, E6, G6, C7];
                desk.bell(1.0 + i * 0.11 + desk.random() * 0.04, notes[Math.floor(desk.random() * 4)], 0.04, 0.6);
            }
        }
    },

    // A soft rising "it's still going" sweep under an extra lap of colours.
    crate_extra_lap: {
        duration: 1.0, peak: 0.5, room: { wet: 0.3, size: 0.75 },
        build: function (desk) {
            desk.noise(0.0, 0.9, "bandpass", 300, 4000, 0.2, 2);
            desk.tone(0.0, A4, 0.9, "sine", 0.08, 2, 0.4);
        }
    },

    crate_pity: {
        duration: 1.3, peak: 0.65, room: { wet: 0.35, size: 0.72 },
        build: function (desk) {
            desk.tone(0.005, G4, 1.1, "sine", 0.22, 1, 0.06);
            desk.tone(0.005, C5, 1.1, "sine", 0.2, 1, 0.06);
            desk.tone(0.005, G5, 0.6, "sine", 0.05, 1, 0.06);
        }
    }
};

for (const [name, spec] of Object.entries(SOUNDS)) {
    if (onlyIds && !onlyIds.includes(name)) {
        continue;
    }
    const wav = renderSound(name, spec);
    const outPath = outDir + "/" + name + ".wav";
    writeFileSync(outPath, wav);
    console.log("Wrote", outPath, "(" + wav.length + " bytes, " + spec.duration + "s)");
}
