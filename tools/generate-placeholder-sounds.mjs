// ---------------------------------------------------------------------------
// generate-placeholder-sounds.mjs
// Regenerates every real-but-synthesized WAV file under assets/sounds/ -
// layers of tones, noise bursts and frequency sweeps, each with its own
// envelope, mixed down and written with a standard RIFF/WAVE header. No
// dependencies, no network, which is exactly why this exists: real
// recordings need sourcing from somewhere with a licence that allows it
// (see the roadmap's Decision C), and this is what stands in until then.
//
// HOW TO RUN IT:  node tools/generate-placeholder-sounds.mjs
// Writes into assets/sounds/ by default; pass a different folder as the
// first argument to write somewhere else. Add --only=id,id to write just
// those sounds - every noise layer is random, so rewriting all of them
// changes every file, not just the one you meant to touch.
//
// TO CHANGE A SOUND: edit its entry in the SOUNDS table below and re-run.
// TO ADD ONE: add a new entry - id becomes <id>.wav - then add a matching
// row to data/sounds.json so the game actually knows to play it.
//
// The moment a real recording replaces one of these, delete its entry here
// (or leave it - an unused generator entry does no harm) and drop the real
// file in at the same path. Nothing else in the game needs to change.
// ---------------------------------------------------------------------------
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const toolsFolder = path.dirname(fileURLToPath(import.meta.url));
const defaultOutDir = path.resolve(toolsFolder, "..", "assets", "sounds");

const SAMPLE_RATE = 44100;

function envelopeAt(tSinceStart, duration, attack, curve) {
    curve = curve || "linear";
    const a = Math.min(attack, duration * 0.4);
    if (tSinceStart < 0 || tSinceStart > duration) {
        return 0;
    }
    if (tSinceStart < a) {
        return tSinceStart / a;
    }
    const releaseT = (tSinceStart - a) / (duration - a);
    if (curve === "exp") {
        return Math.pow(1 - releaseT, 2);
    }
    return 1 - releaseT;
}

// One layer: a tone (optionally sweeping in frequency), or filtered noise.
function renderLayer(totalSamples, layer) {
    const out = new Float64Array(totalSamples);
    const { startAt, duration, attack, curve, gain } = layer;
    const startSample = Math.floor(startAt * SAMPLE_RATE);
    const layerSamples = Math.floor(duration * SAMPLE_RATE);

    // Simple one-pole lowpass state, used only for noise layers so a burst
    // reads as a soft "whoosh" or "splash" rather than harsh static.
    let lpState = 0;
    const lpAmount = layer.lowpass || 0;

    for (let i = 0; i < layerSamples; i++) {
        const sampleIndex = startSample + i;
        if (sampleIndex < 0 || sampleIndex >= totalSamples) {
            continue;
        }
        const t = i / SAMPLE_RATE;
        const env = envelopeAt(t, duration, attack !== undefined ? attack : 0.01, curve);

        let value = 0;
        if (layer.type === "tone") {
            const f0 = layer.frequency;
            const f1 = layer.frequencyEnd !== undefined ? layer.frequencyEnd : f0;
            const frac = duration > 0 ? t / duration : 0;
            const freq = f0 + (f1 - f0) * frac;
            // Phase accumulated via the average instantaneous frequency up to
            // this sample - good enough for a short sweep with no clicks.
            const phase = 2 * Math.PI * (f0 * t + (f1 - f0) * (t * t) / (2 * duration || 1));
            if (layer.wave === "square") {
                value = Math.sin(phase) >= 0 ? 1 : -1;
            } else if (layer.wave === "saw") {
                const cyclePos = (phase / (2 * Math.PI)) % 1;
                value = 2 * (cyclePos - Math.floor(cyclePos + 0.5));
            } else {
                value = Math.sin(phase);
            }
        } else if (layer.type === "noise") {
            let raw = Math.random() * 2 - 1;
            if (lpAmount > 0) {
                lpState = lpState + (raw - lpState) * (1 - lpAmount);
                raw = lpState;
            }
            value = raw;
        }

        out[sampleIndex] += value * env * (gain !== undefined ? gain : 1);
    }

    return out;
}

function renderSound(durationSeconds, layers) {
    const totalSamples = Math.ceil(SAMPLE_RATE * durationSeconds);
    const mix = new Float64Array(totalSamples);

    for (const layer of layers) {
        const rendered = renderLayer(totalSamples, layer);
        for (let i = 0; i < totalSamples; i++) {
            mix[i] += rendered[i];
        }
    }

    // Normalize with headroom so layered sounds never clip.
    let peak = 0;
    for (let i = 0; i < totalSamples; i++) {
        peak = Math.max(peak, Math.abs(mix[i]));
    }
    const scale = peak > 0 ? Math.min(1, 0.85 / peak) : 1;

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

const SOUNDS = {
    // The rod swinging - a rising-then-falling filtered noise sweep.
    cast_whoosh: {
        duration: 0.26,
        layers: [
            { type: "noise", startAt: 0, duration: 0.26, attack: 0.05, curve: "exp", lowpass: 0.55, gain: 0.9 }
        ]
    },

    // The bait landing - a bright impact plus a low, quick thump underneath.
    bait_splash: {
        duration: 0.32,
        layers: [
            { type: "noise", startAt: 0, duration: 0.10, attack: 0.004, curve: "exp", lowpass: 0.15, gain: 0.8 },
            { type: "tone", wave: "sine", startAt: 0, duration: 0.28, attack: 0.006, curve: "exp",
              frequency: 130, frequencyEnd: 70, gain: 0.7 }
        ]
    },

    // One click of the reel under load - a tiny, dry, high tick.
    reel_click: {
        duration: 0.045,
        layers: [
            { type: "noise", startAt: 0, duration: 0.02, attack: 0.001, curve: "exp", lowpass: 0.05, gain: 0.5 },
            { type: "tone", wave: "square", startAt: 0, duration: 0.03, attack: 0.001, curve: "exp",
              frequency: 1400, gain: 0.35 }
        ]
    },

    // FISH HAPPENS - the bite. The most important sound in the game: the
    // moment the player has to react. Three candidates while the designer
    // picks one (roadmap 4, phase 56); each is short, loud at the front and
    // unmistakable over anything else playing.

    // A - "Reel scream": line ripping off the drag, a deep thump as the rod
    // loads, and a bright bell ringing out over the top.
    fish_happens_a: {
        duration: 0.9,
        layers: [
            { type: "tone", wave: "saw", startAt: 0, duration: 0.28, attack: 0.005, curve: "linear",
              frequency: 900, frequencyEnd: 2600, gain: 0.32 },
            { type: "noise", startAt: 0, duration: 0.28, attack: 0.005, curve: "linear", lowpass: 0.3, gain: 0.3 },
            { type: "tone", wave: "sine", startAt: 0.22, duration: 0.35, attack: 0.003, curve: "exp",
              frequency: 110, frequencyEnd: 45, gain: 1.0 },
            { type: "tone", wave: "sine", startAt: 0.24, duration: 0.62, attack: 0.004, curve: "exp",
              frequency: 1760, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.24, duration: 0.5, attack: 0.004, curve: "exp",
              frequency: 2637, gain: 0.22 }
        ]
    },

    // B - "Bite bell": the classic bell clipped to a rod tip, rung twice as
    // the fish takes it, with a small splash under the first ring.
    fish_happens_b: {
        duration: 0.8,
        layers: [
            { type: "noise", startAt: 0.01, duration: 0.12, attack: 0.003, curve: "exp", lowpass: 0.2, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0, duration: 0.45, attack: 0.002, curve: "exp",
              frequency: 1318.51, gain: 0.55 },
            { type: "tone", wave: "sine", startAt: 0, duration: 0.35, attack: 0.002, curve: "exp",
              frequency: 2637.02, gain: 0.25 },
            { type: "tone", wave: "sine", startAt: 0.16, duration: 0.6, attack: 0.002, curve: "exp",
              frequency: 1318.51, gain: 0.6 },
            { type: "tone", wave: "sine", startAt: 0.16, duration: 0.5, attack: 0.002, curve: "exp",
              frequency: 2637.02, gain: 0.28 },
            { type: "tone", wave: "sine", startAt: 0.16, duration: 0.4, attack: 0.002, curve: "exp",
              frequency: 3955.53, gain: 0.12 },
            { type: "tone", wave: "sine", startAt: 0, duration: 0.14, attack: 0.002, curve: "exp",
              frequency: 220, frequencyEnd: 150, gain: 0.45 }
        ]
    },

    // C - "Line twang": the line snapping tight like a plucked string, a
    // punchy low hit, and a crack of spray on top.
    fish_happens_c: {
        duration: 0.62,
        layers: [
            { type: "noise", startAt: 0, duration: 0.03, attack: 0.001, curve: "exp", lowpass: 0, gain: 0.55 },
            { type: "tone", wave: "saw", startAt: 0, duration: 0.55, attack: 0.001, curve: "exp",
              frequency: 196, frequencyEnd: 182, gain: 0.5 },
            { type: "tone", wave: "square", startAt: 0, duration: 0.09, attack: 0.001, curve: "exp",
              frequency: 392, gain: 0.3 },
            { type: "tone", wave: "sine", startAt: 0.02, duration: 0.28, attack: 0.002, curve: "exp",
              frequency: 95, frequencyEnd: 40, gain: 1.0 },
            { type: "tone", wave: "sine", startAt: 0.05, duration: 0.3, attack: 0.003, curve: "exp",
              frequency: 1174.66, gain: 0.22 }
        ]
    },

    // Setting the hook - a decisive, positive snap.
    hookset_snap: {
        duration: 0.14,
        layers: [
            { type: "noise", startAt: 0, duration: 0.03, attack: 0.001, curve: "exp", lowpass: 0.1, gain: 0.6 },
            { type: "tone", wave: "square", startAt: 0, duration: 0.12, attack: 0.002, curve: "exp",
              frequency: 380, frequencyEnd: 190, gain: 0.55 }
        ]
    },

    // Missing the hookset - a soft, dull, anticlimactic thud.
    hookset_miss: {
        duration: 0.18,
        layers: [
            { type: "tone", wave: "sine", startAt: 0, duration: 0.18, attack: 0.02, curve: "exp",
              frequency: 130, frequencyEnd: 90, gain: 0.7 }
        ]
    },

    // The line going tight against the fish - a short, tense rising twang.
    fight_strain: {
        duration: 0.2,
        layers: [
            { type: "tone", wave: "saw", startAt: 0, duration: 0.2, attack: 0.01, curve: "linear",
              frequency: 180, frequencyEnd: 240, gain: 0.4 }
        ]
    },

    // Losing the fish - two descending notes, unmistakably negative.
    catch_lost: {
        duration: 0.36,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.16, attack: 0.008, curve: "exp",
              frequency: 349.23, gain: 0.6 },
            { type: "tone", wave: "sine", startAt: 0.13, duration: 0.23, attack: 0.008, curve: "exp",
              frequency: 261.63, gain: 0.6 }
        ]
    },

    // A landed catch - the base sound every single catch gets.
    catch_landed: {
        duration: 0.42,
        layers: [
            { type: "noise", startAt: 0, duration: 0.08, attack: 0.004, curve: "exp", lowpass: 0.2, gain: 0.35 },
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.16, attack: 0.006, curve: "exp",
              frequency: 392.00, gain: 0.5 },
            { type: "tone", wave: "sine", startAt: 0.10, duration: 0.30, attack: 0.006, curve: "exp",
              frequency: 523.25, gain: 0.55 }
        ]
    },

    // A personal best - layered ON TOP of catch_landed (both play together),
    // never in place of it. Brighter and a touch longer.
    personal_best: {
        duration: 0.5,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.10, duration: 0.18, attack: 0.005, curve: "exp",
              frequency: 783.99, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.22, duration: 0.28, attack: 0.005, curve: "exp",
              frequency: 987.77, gain: 0.5 }
        ]
    },

    // A trophy catch - also layered on top of catch_landed, bigger again.
    trophy: {
        duration: 0.7,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.10, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.20, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 783.99, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.30, duration: 0.40, attack: 0.008, curve: "exp",
              frequency: 1046.50, gain: 0.55 },
            { type: "tone", wave: "sine", startAt: 0.30, duration: 0.40, attack: 0.008, curve: "exp",
              frequency: 1318.51, gain: 0.35 }
        ]
    },

    // Phase 16 - the crate opening. Three parts to the build-up (shake,
    // latch, open), then one reveal chime per rarity - richer and longer
    // for the good ones - plus a separate, steadier sound for the pity
    // slot, which should feel owed rather than lucky.

    crate_shake: {
        duration: 0.42,
        layers: [
            { type: "noise", startAt: 0.00, duration: 0.09, attack: 0.005, curve: "exp", lowpass: 0.35, gain: 0.55 },
            { type: "noise", startAt: 0.14, duration: 0.09, attack: 0.005, curve: "exp", lowpass: 0.35, gain: 0.55 },
            { type: "noise", startAt: 0.28, duration: 0.09, attack: 0.005, curve: "exp", lowpass: 0.35, gain: 0.55 }
        ]
    },

    crate_latch: {
        duration: 0.16,
        layers: [
            { type: "noise", startAt: 0.00, duration: 0.02, attack: 0.001, curve: "exp", lowpass: 0.05, gain: 0.5 },
            { type: "tone",  wave: "square", startAt: 0.00, duration: 0.03, attack: 0.001, curve: "exp",
              frequency: 1600, gain: 0.3 },
            { type: "noise", startAt: 0.08, duration: 0.02, attack: 0.001, curve: "exp", lowpass: 0.05, gain: 0.5 },
            { type: "tone",  wave: "square", startAt: 0.08, duration: 0.03, attack: 0.001, curve: "exp",
              frequency: 1600, gain: 0.3 }
        ]
    },

    // The hinge, plus the "rising tone" the roadmap asks for - a low noise
    // sweep under a sine climbing from 220Hz to 660Hz.
    crate_open: {
        duration: 0.55,
        layers: [
            { type: "noise", startAt: 0.00, duration: 0.30, attack: 0.05, curve: "linear", lowpass: 0.6, gain: 0.4 },
            { type: "tone",  wave: "sine", startAt: 0.08, duration: 0.47, attack: 0.05, curve: "exp",
              frequency: 220, frequencyEnd: 660, gain: 0.5 }
        ]
    },

    crate_reveal_common: {
        duration: 0.16,
        layers: [
            { type: "tone", wave: "sine", startAt: 0, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.5 }
        ]
    },

    crate_reveal_uncommon: {
        duration: 0.24,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.14, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.08, duration: 0.16, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.5 }
        ]
    },

    crate_reveal_rare: {
        duration: 0.32,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.12, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.07, duration: 0.14, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.14, duration: 0.18, attack: 0.005, curve: "exp",
              frequency: 830.61, gain: 0.5 }
        ]
    },

    crate_reveal_epic: {
        duration: 0.4,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.12, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.35 },
            { type: "tone", wave: "sine", startAt: 0.07, duration: 0.13, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.14, duration: 0.14, attack: 0.005, curve: "exp",
              frequency: 830.61, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.21, duration: 0.19, attack: 0.006, curve: "exp",
              frequency: 1046.50, gain: 0.5 }
        ]
    },

    crate_reveal_legendary: {
        duration: 0.55,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.00, duration: 0.11, attack: 0.005, curve: "exp",
              frequency: 523.25, gain: 0.32 },
            { type: "tone", wave: "sine", startAt: 0.06, duration: 0.12, attack: 0.005, curve: "exp",
              frequency: 659.25, gain: 0.36 },
            { type: "tone", wave: "sine", startAt: 0.12, duration: 0.13, attack: 0.005, curve: "exp",
              frequency: 830.61, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0.18, duration: 0.14, attack: 0.005, curve: "exp",
              frequency: 1046.50, gain: 0.45 },
            { type: "tone", wave: "sine", startAt: 0.24, duration: 0.31, attack: 0.008, curve: "exp",
              frequency: 1318.51, gain: 0.5 }
        ]
    },

    // The biggest one - a five-note run into a held two-note chord, the
    // same layering trick as trophy above.
    crate_reveal_mythic: {
        duration: 0.75,
        layers: [
            { type: "tone", wave: "sine", startAt: 0.000, duration: 0.10, attack: 0.004, curve: "exp",
              frequency: 523.25, gain: 0.3 },
            { type: "tone", wave: "sine", startAt: 0.055, duration: 0.11, attack: 0.004, curve: "exp",
              frequency: 659.25, gain: 0.32 },
            { type: "tone", wave: "sine", startAt: 0.110, duration: 0.12, attack: 0.004, curve: "exp",
              frequency: 830.61, gain: 0.35 },
            { type: "tone", wave: "sine", startAt: 0.165, duration: 0.13, attack: 0.004, curve: "exp",
              frequency: 1046.50, gain: 0.38 },
            { type: "tone", wave: "sine", startAt: 0.220, duration: 0.14, attack: 0.004, curve: "exp",
              frequency: 1318.51, gain: 0.42 },
            { type: "tone", wave: "sine", startAt: 0.280, duration: 0.47, attack: 0.01, curve: "exp",
              frequency: 1568.00, gain: 0.55 },
            { type: "tone", wave: "sine", startAt: 0.280, duration: 0.47, attack: 0.01, curve: "exp",
              frequency: 2093.00, gain: 0.3 }
        ]
    },

    // The pity slot. Deliberately NOT an ascending run like the rarity
    // chimes above - two notes together, slow attack, settling rather than
    // surprising. It was always coming; it should not sound like luck.
    crate_pity: {
        duration: 0.42,
        layers: [
            { type: "tone", wave: "sine", startAt: 0, duration: 0.42, attack: 0.05, curve: "exp",
              frequency: 392.00, gain: 0.4 },
            { type: "tone", wave: "sine", startAt: 0, duration: 0.42, attack: 0.05, curve: "exp",
              frequency: 523.25, gain: 0.35 }
        ]
    }
};

for (const [name, spec] of Object.entries(SOUNDS)) {
    if (onlyIds && !onlyIds.includes(name)) {
        continue;
    }
    const wav = renderSound(spec.duration, spec.layers);
    const outPath = outDir + "/" + name + ".wav";
    writeFileSync(outPath, wav);
    console.log("Wrote", outPath, "(" + wav.length + " bytes, " + spec.duration + "s)");
}
