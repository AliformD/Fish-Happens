// ---------------------------------------------------------------------------
// water-scene.js
// The living water behind the Fish tab and every stage of a catch. (Facelift
// concept B, 2026-09-30.)
//
// One painter draws the whole picture onto a <canvas>, fresh every frame:
//
//   the sky      coloured by the time of day, with the sun following the
//                clock, the moon and stars at night, and cloud, rain,
//                storm flashes or fog from the weather
//   the far side trees for a creek, banks for a river, hills across a
//                lake, and nothing but horizon for the ocean
//   the water    its colour and movement set by the kind of water - rivers
//                flow, the ocean swells
//   the action   your rod, the line, the bobber, splashes and the fish,
//                depending on what is happening right now
//
// HOW TO USE IT. Make one with createWaterScene(canvas). Then tell it where
// you are with setLook(sceneLookFromGame(app)) and what is happening with
// setAction({ mode: "wait", depth: "mid" }). It animates by itself until
// the canvas is taken off the page, and pauses whenever the game is hidden.
//
// The modes, in the order a catch goes through them:
//   idle    nothing in the water - just the place
//   cast    the rod held ready
//   wait    the bobber flies out, lands and floats (depth moves it further out)
//   nibble  the bobber twitches - something is close
//   bite    the bobber vanishes in a splash, under a gold "!" whose ring
//           runs down with the time left to strike (reactionLeft, 1 to 0);
//           steady keeps it up, full and still, after a quick strike
//   fight   the rod bends and the line cuts about as the fish runs
//   reel    the fish's shadow comes closer (progress 0 = far, 1 = at your feet)
//   jump    the fish leaps clear of the water
//   dive    the line drops steep and bubbles come up
//   landed  a last splash at your feet
//   snap    the line whips back loose
//
// It only ever DRAWS. Nothing here decides anything about a catch - those
// rules live in js/game, and the stage files tell the scene what to show.
//
// Anyone who has asked for less motion (the Reduce motion setting, or their
// device's own setting) gets a still picture that only changes when the
// scene does.
// ---------------------------------------------------------------------------

// Sky colours for each time of day: top of the sky, middle, and at the
// horizon.
const SCENE_SKIES = {
    dawn:  ["#1b3947", "#5a5a6a", "#c98a5a"],
    day:   ["#1b5a6a", "#3a8a92", "#9fc9c2"],
    dusk:  ["#0e2a31", "#1b4d57", "#7a5a3a"],
    night: ["#03090b", "#071a20", "#0e2a31"]
};

// Each kind of water: where the horizon sits (as a share of the height),
// what the far side looks like, the water's colours top to bottom, and how
// it moves.
const SCENE_WATERS = {
    creek: { horizon: 0.46, shore: "#123a2e", trees: true, top: "#1f6a60", low: "#0a2a28" },
    river: { horizon: 0.44, shore: "#18402e", trees: true, top: "#2a7a72", low: "#0b2f2d", flow: true },
    lake:  { horizon: 0.48, shore: "#0f2c33", hills: true, top: "#1a5a5a", low: "#071316" },
    ocean: { horizon: 0.42, shore: null, top: "#1b6a7a", low: "#041014", swell: true }
};

// How far out the bobber lands for each depth, as a share of the water
// between the horizon (0) and the bottom of the picture (1). Deeper water is
// further away, so it sits higher up the picture.
const SCENE_DEPTH_DISTANCE = { shallow: 0.55, mid: 0.36, deep: 0.2 };

/**
 * Where and when the player is, in the shape setLook wants.
 */
function sceneLookFromGame(app) {
    const world = app.gameState.world;
    const location = findById(app.store, world.location);
    return {
        tier: (location && location.tier) || "creek",
        time: world.time || "day",
        weather: world.weather || "clear",
        clockMinutes: typeof world.clockMinutes === "number" ? world.clockMinutes : 12 * 60
    };
}

/**
 * True when the player would rather the water kept still: the game's own
 * Reduce motion setting, or the same request made in their device settings.
 */
function prefersStillWater(app) {
    if (app && app.gameState.settings && app.gameState.settings.reduceMotion === true) {
        return true;
    }
    try {
        return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (mediaError) {
        return false;
    }
}

/**
 * Brings a canvas to life. Returns the controls described at the top of
 * this file.
 */
// The modes that are all the same bobber floating where it landed.
const WAIT_MODES = ["wait", "nibble"];

function createWaterScene(canvas, options) {
    const context = canvas.getContext("2d");
    const still = options && options.still === true;

    let look = { tier: "creek", time: "day", weather: "clear", clockMinutes: 12 * 60 };
    let action = { mode: "idle" };
    let actionStartedAt = performance.now();
    let width = 0;
    let height = 0;

    // How much of the bottom of the canvas is covered by something (the
    // catch panel), and so the height the action is laid out in. The water
    // still runs all the way down underneath.
    let coveredAtBottom = 0;
    let stageHeight = 0;

    let frameHandle = null;
    let running = false;

    // The size of the canvas, kept up to date by a ResizeObserver so the
    // painter never has to measure the page itself every frame (measuring
    // makes the browser stop and lay the whole page out again first).
    let measuredBox = null;
    const resizeWatcher = typeof ResizeObserver === "function"
        ? new ResizeObserver(function (entries) {
            const box = entries[entries.length - 1].contentRect;
            measuredBox = { width: box.width, height: box.height };
            requestPaint();
        })
        : null;

    // The parts of the picture that do not move - the sky, the sun or the
    // moon and stars, the far side and the colour of the water - painted
    // once into a hidden canvas and copied in whole every frame. Copying
    // one finished picture is far cheaper than painting those big colour
    // fades from scratch sixty times a second. Painted again only when
    // something it shows changes (the size, the place, the time, the
    // weather). backgroundKey is a note of what it was painted for.
    const background = document.createElement("canvas");
    const backgroundContext = background.getContext("2d");
    let backgroundKey = "";
    let pixelRatio = 1;

    // A random start, so two scenes side by side never ripple in step.
    const seed = Math.random() * 10;

    // Fixed star positions, made once so they do not flicker. More are made
    // than a phone shows, so a wide screen can have the same starry sky.
    const stars = [];
    for (let index = 0; index < 160; index++) {
        stars.push({ x: Math.random(), y: Math.random(), size: Math.random() < 0.2 ? 1.6 : 1 });
    }

    // How many real screen pixels to paint for each pixel of the page. A
    // sharp phone or laptop screen has two or three; the water is a soft
    // picture, so it is painted at up to one and a half and gently scaled
    // up. That is less than half the painting of a full-sharpness canvas,
    // with no difference you can see in soft water.
    const MAX_PIXEL_RATIO = 1.5;

    function fitToSize() {
        const box = measuredBox || canvas.getBoundingClientRect();
        const newRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
        const newWidth = Math.max(1, Math.round(box.width));
        const newHeight = Math.max(1, Math.round(box.height));
        if (newWidth !== width || newHeight !== height || newRatio !== pixelRatio) {
            width = newWidth;
            height = newHeight;
            pixelRatio = newRatio;
            canvas.width = Math.round(width * pixelRatio);
            canvas.height = Math.round(height * pixelRatio);
        }
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // ---- Fitting any shape of screen ---------------------------------------
    //
    // The same scene is shown on a tall phone and on a wide computer window,
    // so anything that is a COUNT (clouds, raindrops, stars, current streaks)
    // grows with the screen, and anything near you (the rod, the fish's
    // runs) is sized by the screen's height rather than its width - a wide
    // window is a wider view of the water, not a longer rod.

    // The width the near things are sized by: the screen's own width on a
    // phone or a narrow window, and no wider than its height allows.
    function frameWidth() {
        return Math.min(width, stageHeight * 1.1);
    }

    // How many of something to draw: the phone-sized count, and more on a
    // wider (or bigger) screen, so the weather looks just as heavy on it.
    // referenceWidth is the screen width the base count was made for.
    function countForWidth(baseCount, referenceWidth) {
        return Math.round(baseCount * Math.max(1, width / referenceWidth));
    }
    function countForArea(baseCount, referenceArea) {
        return Math.round(baseCount * Math.max(1, (width * height) / referenceArea));
    }

    // ---- Painting, back to front ----------------------------------------

    function paintSky(context, horizonY) {
        const sky = SCENE_SKIES[look.time] || SCENE_SKIES.day;
        const gradient = context.createLinearGradient(0, 0, 0, horizonY);
        gradient.addColorStop(0, sky[0]);
        gradient.addColorStop(0.6, sky[1]);
        gradient.addColorStop(1, sky[2]);
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, horizonY);

        const hour = look.clockMinutes / 60;

        if (look.time === "night") {
            context.fillStyle = "rgba(234, 244, 242, 0.75)";
            const starCount = Math.min(stars.length, countForWidth(40, 1000));
            for (let index = 0; index < starCount; index++) {
                const star = stars[index];
                context.fillRect(star.x * width, star.y * horizonY * 0.85, star.size, star.size);
            }
            // A crescent: a full moon with a sky-coloured circle over part of it.
            const moonX = width * 0.76;
            const moonY = horizonY * 0.28;
            const moonSize = Math.max(8, height * 0.025);
            // A crescent: a full moon with a bite cut out of it. The bite is
            // left see-through (rather than painted sky-coloured), so it
            // never shows as a dark disc against the fading sky.
            context.save();
            context.beginPath();
            context.rect(0, 0, width, horizonY);
            context.arc(moonX + moonSize * 0.45, moonY - moonSize * 0.25, moonSize * 0.9, 0, Math.PI * 2);
            context.clip("evenodd");
            context.fillStyle = "#eaf4f2";
            context.beginPath();
            context.arc(moonX, moonY, moonSize, 0, Math.PI * 2);
            context.fill();
            context.restore();
        } else {
            // The sun follows the clock: up on the left at dawn, high at
            // midday, down on the right at dusk.
            const dayShare = Math.max(0, Math.min(1, (hour - 5) / 15));
            const sunX = width * (0.14 + 0.72 * dayShare);
            const sunY = horizonY - Math.sin(Math.PI * dayShare) * horizonY * 0.72 + 4;
            const warm = look.time === "day" ? 0.3 : 0.55;
            const glow = context.createRadialGradient(sunX, sunY, 2, sunX, sunY, frameWidth() * 0.55);
            glow.addColorStop(0, "rgba(215, 165, 68, " + warm + ")");
            glow.addColorStop(1, "rgba(215, 165, 68, 0)");
            context.fillStyle = glow;
            context.fillRect(0, 0, width, horizonY);
            context.fillStyle = look.weather === "clear" ? "#e6b454" : "rgba(230, 180, 84, 0.45)";
            context.beginPath();
            context.arc(sunX, sunY, Math.max(10, height * 0.03), 0, Math.PI * 2);
            context.fill();
        }
    }

    // Cloud banks drifting slowly across.
    function paintClouds(horizonY, seconds) {
        // These counts suit a phone or a narrow window; a wider sky gets more
        // of them, spread evenly across it, so rain looks as heavy there.
        const baseCount = { clear: 1, cloudy: 5, rain: 6, storm: 7, fog: 3 }[look.weather] || 1;
        const cloudCount = countForWidth(baseCount, 600);
        const cloudShade = look.weather === "storm" ? "rgba(20, 30, 36, 0.55)"
            : look.weather === "rain" ? "rgba(90, 110, 116, 0.45)"
            : "rgba(170, 196, 198, 0.22)";
        context.fillStyle = cloudShade;
        for (let index = 0; index < cloudCount; index++) {
            const span = width + 240;
            const cloudX = ((index * span / cloudCount + index * 37 + seconds * (6 + index % 7)) % span) - 120;
            // Heights and sizes scattered (the same every frame), so a sky
            // full of clouds never lines up in tidy rows.
            const scatter = (index * 0.618) % 1;
            const cloudY = horizonY * (0.1 + scatter * 0.42);
            context.beginPath();
            context.ellipse(cloudX, cloudY, 56 + ((index * 7) % 5) * 12, 10 + (index % 3) * 3, 0, 0, Math.PI * 2);
            context.ellipse(cloudX + 34, cloudY - 6, 36, 10, 0, 0, Math.PI * 2);
            context.fill();
        }
    }

    function paintFarSide(context, horizonY, water) {
        if (!water.shore) {
            return;
        }
        context.fillStyle = water.shore;
        context.beginPath();
        context.moveTo(0, horizonY);
        for (let x = 0; x <= width + 5; x += 5) {
            let y = horizonY - 8 - Math.sin(x * 0.03) * 5 - Math.sin(x * 0.011) * 7;
            if (water.hills) {
                y = horizonY - 16 - Math.sin(x * 0.009 + 1) * 14 - Math.sin(x * 0.023) * 5;
            }
            if (water.trees) {
                y -= (Math.sin(x * 0.4) > 0.2 ? 9 : 3) + Math.sin(x * 0.17) * 4;
            }
            context.lineTo(x, y);
        }
        context.lineTo(width, horizonY);
        context.closePath();
        context.fill();
    }

    function paintWaterColour(context, horizonY, water) {
        const gradient = context.createLinearGradient(0, horizonY, 0, height);
        gradient.addColorStop(0, water.top);
        gradient.addColorStop(1, water.low);
        context.fillStyle = gradient;
        context.fillRect(0, horizonY, width, height - horizonY);
    }

    // Everything that stays put, painted into the hidden background canvas
    // when it is out of date, then copied onto the real one.
    function paintBackground(horizonY, water) {
        const key = [canvas.width, canvas.height, horizonY, stageHeight, look.tier, look.time,
            look.weather, look.clockMinutes].join("|");
        if (key !== backgroundKey) {
            backgroundKey = key;
            background.width = canvas.width;
            background.height = canvas.height;
            backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            paintSky(backgroundContext, horizonY);
            paintFarSide(backgroundContext, horizonY, water);
            paintWaterColour(backgroundContext, horizonY, water);
        }
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(background, 0, 0);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function paintWater(horizonY, water, seconds) {
        // Ripple lines, spaced further apart the closer they are, which is
        // what makes flat water read as stretching away from you.
        context.lineWidth = 1;
        const speed = water.flow ? 3 : water.swell ? 1.4 : 1;
        for (let row = 0; row < 12; row++) {
            const y = horizonY + 8 + row * row * (height - horizonY) / 150;
            if (y > height) {
                break;
            }
            context.strokeStyle = "rgba(234, 244, 242, " + (0.06 + row * 0.006) + ")";
            context.beginPath();
            const amplitude = water.swell ? 1.5 + row * 0.9 : 0.8 + row * 0.35;
            for (let x = 0; x <= width; x += 6) {
                const wave = Math.sin(x * 0.045 + seconds * speed * (1 + row * 0.1) + row) * amplitude;
                if (x === 0) {
                    context.moveTo(x, y + wave);
                } else {
                    context.lineTo(x, y + wave);
                }
            }
            context.stroke();
        }

        // A river's current: short streaks sliding downstream.
        if (water.flow) {
            context.strokeStyle = "rgba(234, 244, 242, 0.16)";
            context.beginPath();
            const streaks = countForWidth(14, 1000);
            for (let index = 0; index < streaks; index++) {
                const x = ((index * (width + 40) / streaks + index * 23 + seconds * 34) % (width + 40)) - 20;
                const y = horizonY + 18 + (index * 37) % Math.max(20, height - horizonY - 30);
                context.moveTo(x, y);
                context.lineTo(x + 16, y);
            }
            context.stroke();
        }
    }

    function paintWeatherOverWater(horizonY, seconds) {
        if (look.weather === "rain" || look.weather === "storm") {
            context.strokeStyle = "rgba(200, 225, 228, 0.22)";
            context.lineWidth = 1;
            // Raindrops are spread over the whole picture, so their count
            // follows its area: as heavy on a big screen as a small one.
            const drops = countForArea(look.weather === "storm" ? 90 : 55, 1500000);
            // All the drops as one shape, drawn in one go.
            context.beginPath();
            for (let index = 0; index < drops; index++) {
                const x = ((index * 97.3 + seconds * 60) % (width + 40)) - 20;
                const y = ((index * 61.7 + seconds * 420) % (height + 40)) - 20;
                context.moveTo(x, y);
                context.lineTo(x - 3, y + 10);
            }
            context.stroke();
        }
        if (look.weather === "storm") {
            // Now and then the whole sky lights up.
            const flash = Math.sin(seconds * 0.9) > 0.985 || Math.sin(seconds * 1.7 + 2) > 0.992;
            if (flash) {
                context.fillStyle = "rgba(220, 235, 240, 0.18)";
                context.fillRect(0, 0, width, height);
            }
        }
        if (look.weather === "fog") {
            const fogDepth = Math.max(60, stageHeight * 0.12);
            const fog = context.createLinearGradient(0, horizonY - fogDepth, 0, horizonY + fogDepth * 1.5);
            fog.addColorStop(0, "rgba(180, 200, 202, 0)");
            fog.addColorStop(0.5, "rgba(180, 200, 202, 0.42)");
            fog.addColorStop(1, "rgba(180, 200, 202, 0.08)");
            context.fillStyle = fog;
            context.fillRect(0, 0, width, height);
        }
        if (look.time === "night") {
            context.fillStyle = "rgba(3, 9, 11, 0.4)";
            context.fillRect(0, 0, width, height);
        } else if (look.time === "dusk" || look.time === "dawn") {
            context.fillStyle = "rgba(90, 40, 20, 0.08)";
            context.fillRect(0, 0, width, height);
        }
    }

    // ---- The action -----------------------------------------------------

    // Where the rod's tip is, bending toward a point when a fish is on.
    function rodTip(pullToward, bendAmount) {
        const restX = width - frameWidth() * 0.2;
        const restY = stageHeight * 0.58;
        if (!pullToward) {
            return { x: restX, y: restY };
        }
        return {
            x: restX + (pullToward.x - restX) * 0.12 * bendAmount,
            y: restY + (pullToward.y - restY) * 0.22 * bendAmount
        };
    }

    function paintRod(tip) {
        const buttX = width + frameWidth() * 0.02;
        const buttY = stageHeight * 1.02;
        context.lineCap = "round";
        context.strokeStyle = "#0a1a1e";
        context.lineWidth = 5;
        context.beginPath();
        context.moveTo(buttX, buttY);
        context.quadraticCurveTo(width - frameWidth() * 0.1, stageHeight * 0.72, tip.x, tip.y);
        context.stroke();
        context.strokeStyle = "rgba(143, 173, 176, 0.5)";
        context.lineWidth = 1.2;
        context.stroke();
        context.lineWidth = 1;
    }

    function paintLine(from, to, slack) {
        context.strokeStyle = "rgba(234, 244, 242, 0.55)";
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.quadraticCurveTo((from.x + to.x) / 2, Math.max(from.y, to.y) - 10 + slack, to.x, to.y);
        context.stroke();
    }

    function paintBobber(x, y) {
        context.fillStyle = "#e0604c";
        context.beginPath();
        context.arc(x, y - 2, 5, Math.PI, 0);
        context.fill();
        context.fillStyle = "#eaf4f2";
        context.beginPath();
        context.arc(x, y - 2, 5, 0, Math.PI);
        context.fill();
    }

    // The gold "!" over the bobber when a fish bites. The ring round it
    // runs down as the hook-set bar fills, so the player can see how long
    // is left to react. timeLeft goes from 1 (all the time) to 0 (none).
    function paintReactionMark(x, y, timeLeft, age, seconds, steady) {
        const left = Math.max(0, Math.min(1, timeLeft));
        // Pops in, then beats - faster as time runs out. Kept up after a
        // quick strike (steady), it just sits there, full, as a well done.
        const pop = still ? 1 : Math.min(1, age / 0.18);
        const beat = (still || steady) ? 0 : Math.max(0, Math.sin(seconds * (6 + (1 - left) * 10))) * 0.08;
        const scale = (0.6 + pop * 0.4) * (1 + beat);
        const radius = 15;

        context.save();
        context.translate(x, y);
        context.scale(scale, scale);

        // A soft gold glow behind it.
        const glow = context.createRadialGradient(0, 0, 2, 0, 0, radius * 2.2);
        glow.addColorStop(0, "rgba(215, 165, 68, 0.55)");
        glow.addColorStop(1, "rgba(215, 165, 68, 0)");
        context.fillStyle = glow;
        context.beginPath();
        context.arc(0, 0, radius * 2.2, 0, Math.PI * 2);
        context.fill();

        // The dark disc, and the faint track the timer ring runs along.
        context.fillStyle = "rgba(36, 22, 3, 0.85)";
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = "rgba(215, 165, 68, 0.25)";
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.stroke();

        // The time left, running down from the top, clockwise.
        if (left > 0) {
            context.strokeStyle = "#d7a544";
            context.lineCap = "round";
            context.beginPath();
            context.arc(0, 0, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left);
            context.stroke();
        }

        context.fillStyle = "#f0c35c";
        context.font = "700 22px Fraunces, Georgia, serif";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText("!", 0, 1);
        context.restore();
    }

    function paintRings(x, y, seconds, strength) {
        context.strokeStyle = "rgba(234, 244, 242, " + (0.3 * strength) + ")";
        for (let ring = 0; ring < 2; ring++) {
            const grow = ((seconds * 12) + ring * 13) % 26;
            context.beginPath();
            context.ellipse(x, y + 2, 6 + grow, 2 + grow * 0.25, 0, 0, Math.PI * 2);
            context.stroke();
        }
    }

    function paintSplash(x, y, age, size) {
        const scale = size || 1;
        context.fillStyle = "rgba(234, 244, 242, " + Math.max(0, 0.9 - age * 0.6) + ")";
        for (let drop = 0; drop < 11; drop++) {
            const angle = -Math.PI / 2 + (drop - 5) * 0.26;
            const distance = (8 + age * 38 + (drop % 3) * 4) * scale;
            const fall = age * age * 40 * scale;
            context.beginPath();
            context.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance + fall, 2 * scale, 0, Math.PI * 2);
            context.fill();
        }
    }

    function paintFishShadow(x, y, scale, facing) {
        context.save();
        context.translate(x, y);
        context.scale(scale * facing, scale);
        context.fillStyle = "rgba(3, 9, 11, 0.5)";
        context.beginPath();
        context.ellipse(0, 0, 26, 8, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.moveTo(-22, 0);
        context.lineTo(-36, -8);
        context.lineTo(-36, 8);
        context.closePath();
        context.fill();
        context.restore();
    }

    function paintLeapingFish(x, y, age) {
        context.save();
        context.translate(x, y);
        context.rotate(-0.6 + age * 1.4);
        context.fillStyle = "#6f8f7a";
        context.beginPath();
        context.ellipse(0, 0, 20, 7, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.moveTo(-17, 0);
        context.lineTo(-28, -7);
        context.lineTo(-28, 7);
        context.closePath();
        context.fill();
        context.fillStyle = "#0a1a1e";
        context.beginPath();
        context.arc(12, -2, 1.6, 0, Math.PI * 2);
        context.fill();
        context.restore();
    }

    function paintAction(horizonY, seconds, now) {
        const mode = action.mode;
        if (mode === "idle") {
            return;
        }

        const waterHeight = stageHeight - horizonY;
        const age = (now - actionStartedAt) / 1000;
        const distance = SCENE_DEPTH_DISTANCE[action.depth] || SCENE_DEPTH_DISTANCE.mid;
        const bobberHome = { x: width * 0.42, y: horizonY + waterHeight * distance };

        // Where the fish is during a fight: darting about around the bobber.
        const fishPoint = {
            x: width * 0.42 + frameWidth() * (Math.sin(seconds * 1.3) * 0.16 + Math.sin(seconds * 3.1) * 0.03),
            y: horizonY + waterHeight * (distance + 0.04 + Math.sin(seconds * 0.8) * 0.03)
        };

        if (mode === "cast") {
            paintRod(rodTip(null, 0));
            return;
        }

        if (mode === "wait" || mode === "nibble") {
            // The first moment of a wait is the bobber flying out.
            const flight = Math.min(1, age / 0.7);
            const tip = rodTip(null, 0);
            paintRod(tip);
            if (flight < 1) {
                const x = tip.x + (bobberHome.x - tip.x) * flight;
                const y = tip.y + (bobberHome.y - tip.y) * flight - Math.sin(Math.PI * flight) * stageHeight * 0.28;
                paintLine(tip, { x: x, y: y }, -20);
                paintBobber(x, y);
                return;
            }
            let bob = Math.sin(seconds * 2.2) * 1.6;
            if (mode === "nibble" && Math.sin(seconds * 9) > 0.55) {
                bob += 3.5;
            }
            paintLine(tip, { x: bobberHome.x, y: bobberHome.y + bob - 4 }, 16);
            paintRings(bobberHome.x, bobberHome.y, seconds, mode === "nibble" ? 1.6 : 1);
            if (age < 1.3) {
                paintSplash(bobberHome.x, bobberHome.y, age - 0.7, 0.7);
            }
            paintBobber(bobberHome.x, bobberHome.y + bob);
            return;
        }

        if (mode === "bite") {
            const tip = rodTip(bobberHome, 0.6);
            paintRod(tip);
            paintLine(tip, bobberHome, 0);
            paintRings(bobberHome.x, bobberHome.y, seconds * 2, 2);
            paintSplash(bobberHome.x, bobberHome.y, (age % 1.2), 1);
            if (typeof action.reactionLeft === "number") {
                paintReactionMark(bobberHome.x, bobberHome.y - 34, action.reactionLeft, age, seconds, action.steady === true);
            }
            return;
        }

        if (mode === "fight" || mode === "dive") {
            const target = mode === "dive"
                ? { x: fishPoint.x, y: fishPoint.y + waterHeight * 0.12 }
                : fishPoint;
            const tip = rodTip(target, mode === "dive" ? 1.4 : 1 + Math.sin(seconds * 4) * 0.2);
            paintRod(tip);
            paintLine(tip, target, -4);
            // The wake where the line cuts the water.
            context.strokeStyle = "rgba(234, 244, 242, 0.35)";
            context.beginPath();
            context.ellipse(target.x, target.y, 11, 2.6, 0, 0, Math.PI * 2);
            context.stroke();
            if (mode === "dive") {
                context.fillStyle = "rgba(234, 244, 242, 0.5)";
                for (let bubble = 0; bubble < 6; bubble++) {
                    const rise = (seconds * 30 + bubble * 9) % 40;
                    context.beginPath();
                    context.arc(target.x + Math.sin(bubble * 2 + seconds * 3) * 6, target.y - rise * 0.6, 1.5, 0, Math.PI * 2);
                    context.fill();
                }
            }
            return;
        }

        if (mode === "reel" || mode === "jump") {
            const progress = Math.max(0, Math.min(1, typeof action.progress === "number" ? action.progress : 0.3));
            const fishX = width * 0.46 + frameWidth() * Math.sin(seconds * 1.1) * 0.08 * (1 - progress);
            const fishY = horizonY + waterHeight * (distance + (0.8 - distance) * progress);
            const scale = 0.6 + progress * 0.9;
            const tip = rodTip({ x: fishX, y: fishY }, 1.1);
            paintRod(tip);
            if (mode === "jump") {
                const leap = Math.min(1, age / 0.9);
                const leapY = fishY - Math.sin(Math.PI * leap) * stageHeight * 0.16;
                paintLine(tip, { x: fishX, y: leapY }, -6);
                paintLeapingFish(fishX, leapY, leap);
                paintSplash(fishX, fishY, leap, scale);
            } else {
                paintFishShadow(fishX, fishY + 6, scale, Math.cos(seconds * 1.1) > 0 ? 1 : -1);
                paintLine(tip, { x: fishX, y: fishY }, -6);
            }
            return;
        }

        if (mode === "landed") {
            paintRod(rodTip(null, 0));
            paintSplash(width * 0.5, stageHeight * 0.86, Math.min(1.4, age), 1.3);
            return;
        }

        if (mode === "snap") {
            const tip = rodTip(null, 0);
            paintRod(tip);
            // The loose end whipping back and settling.
            const settle = Math.min(1, age / 0.8);
            context.strokeStyle = "rgba(234, 244, 242, 0.6)";
            context.beginPath();
            context.moveTo(tip.x, tip.y);
            for (let step = 1; step <= 8; step++) {
                const wiggle = (step % 2 ? 1 : -1) * 9 * (1 - settle);
                context.lineTo(tip.x - step * frameWidth() * 0.03, tip.y + step * stageHeight * 0.018 + wiggle);
            }
            context.stroke();
        }
    }

    // ---- The loop -------------------------------------------------------

    function paint(now) {
        if (!canvas.isConnected) {
            stop();
            return;
        }
        fitToSize();
        stageHeight = Math.max(height * 0.45, height - coveredAtBottom);
        const water = SCENE_WATERS[look.tier] || SCENE_WATERS.creek;
        const horizonY = Math.round(stageHeight * water.horizon);
        const seconds = still ? seed : now / 1000 + seed;

        paintBackground(horizonY, water);
        paintClouds(horizonY, seconds);
        paintWater(horizonY, water, seconds);
        paintAction(horizonY, seconds, still ? actionStartedAt + 5000 : now);
        paintWeatherOverWater(horizonY, seconds);
    }

    function onFrame(now) {
        frameHandle = null;
        if (!running) {
            return;
        }
        if (!document.hidden) {
            paint(now);
        }
        if (running && !still) {
            frameHandle = window.requestAnimationFrame(onFrame);
        }
    }

    function requestPaint() {
        if (frameHandle === null && running) {
            frameHandle = window.requestAnimationFrame(onFrame);
        }
    }

    // Starting twice is harmless, which is what lets a screen that redraws
    // itself often just call start() every time it draws.
    function start() {
        if (!running) {
            running = true;
            if (resizeWatcher) {
                resizeWatcher.observe(canvas);
            }
            // A still scene still needs one fresh paint when it is resized,
            // and every scene repaints the moment the game is shown again.
            window.addEventListener("resize", requestPaint);
            document.addEventListener("visibilitychange", requestPaint);
        }
        requestPaint();
    }

    function stop() {
        running = false;
        if (resizeWatcher) {
            resizeWatcher.disconnect();
        }
        window.removeEventListener("resize", requestPaint);
        document.removeEventListener("visibilitychange", requestPaint);
        if (frameHandle !== null) {
            window.cancelAnimationFrame(frameHandle);
            frameHandle = null;
        }
    }

    return {
        setLook: function (newLook) {
            look = Object.assign({}, look, newLook);
            requestPaint();
        },
        setAction: function (newAction) {
            // Wait and nibble are one moment on the water: the nibble is the
            // same bobber twitching, so it must not restart the clock (that
            // replayed the bobber flying out, like a second cast).
            const sameMoment = newAction.mode === action.mode
                || (WAIT_MODES.indexOf(newAction.mode) !== -1 && WAIT_MODES.indexOf(action.mode) !== -1);
            if (!sameMoment) {
                actionStartedAt = performance.now();
            }
            action = Object.assign({}, newAction);
            requestPaint();
        },
        // Tells the scene how many pixels along the bottom are covered, so
        // the rod, bobber and fish are drawn where they can be seen.
        setCoveredAtBottom: function (pixels) {
            if (Math.abs(pixels - coveredAtBottom) > 2) {
                coveredAtBottom = pixels;
                requestPaint();
            }
        },
        start: start,
        stop: stop
    };
}
