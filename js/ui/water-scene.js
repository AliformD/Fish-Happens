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
//   wildlife     now and then a background animal: a bird, a jumping fish,
//                a loon, dolphins... (js/game/wildlife.js picks which)
//   the action   your rod, the line, the bobber, splashes and the fish,
//                depending on what is happening right now. The rod, reel
//                and line are your own gear (see js/ui/rod-art.js)
//
// HOW TO USE IT. Make one with createWaterScene(canvas). Then tell it where
// you are with setLook(sceneLookFromGame(app)) and what is happening with
// setAction({ mode: "wait", depth: "mid" }). It animates by itself until
// the canvas is taken off the page, and pauses whenever the game is hidden.
//
// The modes, in the order a catch goes through them:
//   idle    nothing in the water - just the place
//   cast    the rod held ready, leaning back as the power bar fills
//           (power, 0 to 1)
//   wait    the rod swings back and flicks, the bobber (or lure) flies
//           out, lands and floats (depth moves it further out)
//   nibble  the bobber twitches and the rod tip taps - something is close
//   bite    the bobber vanishes in a splash, under a gold "!" whose ring
//           runs down with the time left to strike (reactionLeft, 1 to 0);
//           steady keeps it up, full and still, after a quick strike;
//           struckAt (a performance.now() time) sweeps the rod up as the
//           hook is set
//   fight   the rod bends and the line cuts about as the fish runs;
//           during Rod pull, strain (0 to 1) bends it further as each ring
//           closes, and lastPull ({ at, kind }) kicks it back on a good or
//           perfect press, or lets the fish yank it down on a miss;
//           pulling turns the reel handle, and danger (0 to 1) turns the
//           line red as it nears snapping
//   reel    the fish's shadow comes closer (progress 0 = far, 1 = at your feet)
//   jump    the fish leaps clear of the water
//   dive    the line drops steep, bubbles come up and the spool spins
//           as the fish takes line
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

/**
 * The water for a look: its tier's, with whatever its place's scene changes
 * (where the horizon sits, the colours, how it moves) laid on top.
 */
function sceneWaterFor(look) {
    const tierWater = SCENE_WATERS[look.tier] || SCENE_WATERS.creek;
    const scene = look.scene;
    if (!scene) {
        return tierWater;
    }
    const water = Object.assign({}, tierWater, scene.water || {});
    if (typeof scene.horizon === "number") {
        water.horizon = scene.horizon;
    }
    // A scene draws its own far side.
    water.shore = null;
    return water;
}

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
    const onBoat = findBoatView(app.store, app.gameState);
    const boatLook = onBoat.boat ? (onBoat.boat.look || onBoat.boat.id) : null;
    return {
        tier: (location && location.tier) || "creek",
        location: location ? location.id : null,
        // What this place looks like (data/locations.json "scene"), or null
        // for the plain look of its tier. See js/ui/venue-scenery.js. Out in
        // a boat the shore at your feet is swapped for your boat.
        scene: sceneFromBoat((location && location.scene) || null, boatLook, onBoat.view),
        // The look of the boat you're fishing from (boats.json), or null on
        // the shore.
        boat: boatLook ? boatLook + ":" + onBoat.view : null,
        time: world.time || "day",
        weather: world.weather || "clear",
        clockMinutes: typeof world.clockMinutes === "number" ? world.clockMinutes : 12 * 60,
        // Your rod, reel and line, so the scene draws your own gear.
        gear: buildGearLook(app.store, app.gameState)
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

// How sharp the water is painted, shared by every scene so a catch starts at
// what the Fish tab already learned. See "Keeping the frame rate up" inside
// createWaterScene. Starts at the sharpest; only ever steps down, and only
// when this device has shown it cannot keep up.
const SCENE_SHARPNESS_STEPS = [1.5, 1.25, 1];
const sceneSharpness = { step: 0 };

// When the next background animal may roll, shared by every scene too. The
// Fish tab and each catch have their own scene, so a clock kept per scene
// started over with every cast - and a player who kept casting never saw an
// animal. (js/game/wildlife.js picks which animal.)
const sceneWildlifeClock = { nextCheckAt: null };

// Where each place's tap toy is up to (js/game/scene-taps.js), by toy,
// shared by every scene the same way: turtles that swam off on the Fish
// tab are still gone when you cast, until the new ones climb back on.
const sceneToyTaps = {};

function createWaterScene(canvas, options) {
    const context = canvas.getContext("2d");
    const still = options && options.still === true;
    // The wildlife settings (getWildlifeConfig in js/game/wildlife.js), or
    // nothing for a scene that should stay empty of animals. A still scene
    // never gets them - they only make sense moving.
    const wildlifeSettings = (!still && options && options.wildlife) || null;
    // Things you can tap in the picture (getSceneTapConfig in
    // js/game/scene-taps.js), and how to play a sound for them. A still
    // scene has none: they only make sense moving.
    const tapSettings = (!still && options && options.sceneTaps) || null;
    const playSceneSound = (options && options.playSound) || function () {};

    let look = { tier: "creek", time: "day", weather: "clear", clockMinutes: 12 * 60 };
    let action = { mode: "idle" };
    let actionStartedAt = performance.now();
    // How your own rod, reel and line are drawn (js/ui/rod-art.js), made
    // again only when the gear in setLook changes.
    let rodArt = makeRodArt(null);
    let rodArtGear = null;
    // The clock of the frame being painted, for the rod's shine and sway.
    let paintSeconds = 0;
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
    // Where the open water is, when the place has land reaching into the
    // picture (a river's banks): the ripples are kept inside it. Made with
    // the background, null for everywhere else.
    let waterClip = null;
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
    // with no difference you can see in soft water. On a device that cannot
    // keep up even so, it steps down further (see below).
    function fitToSize() {
        const box = measuredBox || canvas.getBoundingClientRect();
        const newRatio = Math.min(SCENE_SHARPNESS_STEPS[sceneSharpness.step], window.devicePixelRatio || 1);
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
    //
    // The phone's picture is the one to match (Angel, 2026-10-17: on a
    // computer the rod sat far off at the right edge and things stretched).
    // So the action - the rod, the line, the bobber, the fish - is laid out
    // in a phone-shaped "frame" in the middle of a wide picture, and things
    // drawn at a set size grow with sceneScale. On a phone the frame is the
    // whole picture and the scale is 1, so nothing there changes.

    // The width the near things are sized by: the screen's own width on a
    // phone or a narrow window, and no wider than its height allows.
    function frameWidth() {
        return Math.min(width, stageHeight * 1.1);
    }

    // A point across the frame: 0 at its left edge, 1 at its right.
    function frameX(share) {
        return (width - frameWidth()) / 2 + frameWidth() * share;
    }

    // How much bigger than on a phone things drawn at a set size are (see
    // sceneScaleFor in js/ui/venue-scenery.js). 1 on every phone.
    function sceneScale() {
        return sceneScaleFor(frameWidth());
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

    function skyColours() {
        const own = look.scene && look.scene.sky && look.scene.sky[look.time];
        return Array.isArray(own) && own.length === 3 ? own : (SCENE_SKIES[look.time] || SCENE_SKIES.day);
    }

    // What js/ui/venue-scenery.js needs to know about the picture.
    function sceneryGeometry(horizonY) {
        return { width: width, height: stageHeight, bottom: height, horizonY: horizonY, skyAtHorizon: skyColours()[2],
            time: look.time, clockMinutes: look.clockMinutes };
    }

    function paintSky(context, horizonY) {
        const sky = skyColours();
        const gradient = context.createLinearGradient(0, 0, 0, horizonY);
        gradient.addColorStop(0, sky[0]);
        gradient.addColorStop(0.6, sky[1]);
        gradient.addColorStop(1, sky[2]);
        context.fillStyle = gradient;
        context.fillRect(0, 0, width, horizonY);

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
            const sun = sunAt(width, horizonY, look.clockMinutes);
            const sunX = sun.x;
            const sunY = sun.y;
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
        // On a bigger screen each cloud is bigger (sceneScale), so there
        // are only as many more as the sky has room for: the same share of
        // sky is cloud on any screen.
        const baseCount = { clear: 1, cloudy: 5, rain: 6, storm: 7, fog: 3 }[look.weather] || 1;
        const grow = sceneScale();
        const span = width + 240 * grow;
        const cloudCount = Math.round(baseCount * Math.max(1, span / grow / 630));
        const cloudShade = look.weather === "storm" ? "rgba(20, 30, 36, 0.55)"
            : look.weather === "rain" ? "rgba(90, 110, 116, 0.45)"
            : "rgba(170, 196, 198, 0.22)";
        context.fillStyle = cloudShade;
        for (let index = 0; index < cloudCount; index++) {
            const cloudX = ((index * span / cloudCount + (index * 37 + seconds * (6 + index % 7)) * grow) % span) - 120 * grow;
            // Heights and sizes scattered (the same every frame), so a sky
            // full of clouds never lines up in tidy rows.
            const scatter = (index * 0.618) % 1;
            const cloudY = horizonY * (0.1 + scatter * 0.42);
            context.beginPath();
            context.ellipse(cloudX, cloudY, (56 + ((index * 7) % 5) * 12) * grow, (10 + (index % 3) * 3) * grow, 0, 0, Math.PI * 2);
            context.ellipse(cloudX + 34 * grow, cloudY - 6 * grow, 36 * grow, 10 * grow, 0, 0, Math.PI * 2);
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
        if (water.flats) {
            // Shallow flats (Key West): deep blue far out, turning bright
            // turquoise over the sand close in.
            gradient.addColorStop(0.3, "#1f7a9a");
            gradient.addColorStop(0.55, "#2a9aa0");
        }
        context.fillStyle = gradient;
        context.fillRect(0, horizonY, width, height - horizonY);
    }

    // Everything that stays put, painted into the hidden background canvas
    // when it is out of date, then copied onto the real one.
    function paintBackground(horizonY, water, toyPose) {
        // The thing a busy tap toy draws itself (the baobab it shakes) is
        // left out of the saved pictures until it is still again.
        const toyBusy = toyPose !== null && toyPose.phase !== "rest";
        const toySkip = toyBusy ? VenueScenery.toyHides(look.scene) : null;
        // Turtles basking on a log never move, so they live in the
        // background too - except while they are sliding off, or doing
        // something because you tapped them.
        const turtlesSliding = toySkip === "turtles" || (wildlife !== null && wildlife.kind === "turtles");
        const key = [canvas.width, canvas.height, horizonY, stageHeight, look.tier, look.location, look.time,
            look.weather, look.clockMinutes, turtlesSliding, toySkip, look.boat || ""].join("|");
        if (key !== backgroundKey) {
            backgroundKey = key;
            background.width = canvas.width;
            background.height = canvas.height;
            backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            paintSky(backgroundContext, horizonY);
            waterClip = look.scene && !look.scene.farShift ? VenueScenery.waterClip(sceneryGeometry(horizonY), look.scene) : null;
            if (look.scene) {
                // The place's own far side goes on after the water's colour,
                // because some of it (reflections, a log, the near bank of
                // a river) sits on the water.
                paintWaterColour(backgroundContext, horizonY, water);
                if (look.scene.farShift) {
                    paintFarSwungRound(horizonY, toySkip);
                } else {
                    VenueScenery.paintFar(backgroundContext, sceneryGeometry(horizonY), look.scene, look, toySkip);
                }
                if (!turtlesSliding) {
                    VenueScenery.paintTurtles(backgroundContext, sceneryGeometry(horizonY), look.scene, look,
                        wildlifeSize() * 0.75, null);
                }
            } else {
                paintFarSide(backgroundContext, horizonY, water);
                paintWaterColour(backgroundContext, horizonY, water);
            }
            paintNearLayer(horizonY, toySkip);
        }
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(background, 0, 0);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // Off the side of a boat (scene.farShift, sceneFromBoat in
    // venue-scene.js) the far side has slid off toward one edge. It is
    // painted on its own, faded out toward the open water, then laid on the
    // background - once, when the background is repainted.
    const swungLayer = document.createElement("canvas");
    function paintFarSwungRound(horizonY, toySkip) {
        swungLayer.width = canvas.width;
        swungLayer.height = canvas.height;
        const swung = swungLayer.getContext("2d");
        const shift = look.scene.farShift * width;
        swung.setTransform(pixelRatio, 0, 0, pixelRatio, shift * pixelRatio, 0);
        VenueScenery.paintFar(swung, sceneryGeometry(horizonY), look.scene, look, toySkip);
        swung.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        const edge = shift > 0 ? shift : width + shift;
        const fade = swung.createLinearGradient(edge - width * 0.08, 0, edge + width * 0.12, 0);
        fade.addColorStop(0, shift > 0 ? "rgba(0,0,0,0)" : "rgba(0,0,0,1)");
        fade.addColorStop(1, shift > 0 ? "rgba(0,0,0,1)" : "rgba(0,0,0,0)");
        swung.globalCompositeOperation = "destination-in";
        swung.fillStyle = fade;
        swung.fillRect(0, 0, width, height);
        swung.globalCompositeOperation = "source-over";
        backgroundContext.setTransform(1, 0, 0, 1, 0, 0);
        backgroundContext.drawImage(swungLayer, 0, 0);
        backgroundContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // Things close to you at the edge of the picture (reeds, rocks, a boat
    // rail), painted once into their own hidden canvas. Each frame copies
    // only the corners that have something in them - the top half and the
    // bottom half get a tight box each - not the whole screen.
    const nearLayer = document.createElement("canvas");
    const nearContext = nearLayer.getContext("2d");
    let nearBoxes = [];

    function paintNearLayer(horizonY, skip) {
        nearBoxes = [];
        if (!look.scene || !VenueScenery.hasNear(look.scene)) {
            return;
        }
        nearLayer.width = canvas.width;
        nearLayer.height = canvas.height;
        nearContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        VenueScenery.paintNear(nearContext, sceneryGeometry(horizonY), look.scene, look, skip);
        // Find the painted corners on a small copy, an eighth of the size,
        // painted just for this. Reading pixels back from a canvas can make
        // the browser keep that canvas off the graphics chip for good, which
        // would make copying the near layer slow every frame - so the near
        // layer itself is never read.
        const SHRINK = 8;
        const finder = document.createElement("canvas");
        finder.width = Math.max(1, Math.ceil(nearLayer.width / SHRINK));
        finder.height = Math.max(1, Math.ceil(nearLayer.height / SHRINK));
        const finderContext = finder.getContext("2d", { willReadFrequently: true });
        finderContext.setTransform(pixelRatio / SHRINK, 0, 0, pixelRatio / SHRINK, 0, 0);
        VenueScenery.paintNear(finderContext, sceneryGeometry(horizonY), look.scene, look, skip);
        let pixels;
        try {
            pixels = finderContext.getImageData(0, 0, finder.width, finder.height).data;
        } catch (readError) {
            nearBoxes = [[0, 0, nearLayer.width, nearLayer.height]];
            return;
        }
        // Split the picture into a grid of cells and copy only the cells
        // with something in them, joined into strips along each row. A
        // tight fit matters: copying pixels is most of what a frame costs.
        const CELL = 6;
        const columns = Math.ceil(finder.width / CELL);
        const rowsOfCells = Math.ceil(finder.height / CELL);
        for (let row = 0; row < rowsOfCells; row++) {
            let runStart = -1;
            for (let column = 0; column <= columns; column++) {
                let filled = false;
                if (column < columns) {
                    for (let y = row * CELL; y < Math.min(finder.height, (row + 1) * CELL) && !filled; y++) {
                        for (let x = column * CELL; x < Math.min(finder.width, (column + 1) * CELL); x++) {
                            if (pixels[(y * finder.width + x) * 4 + 3] > 0) {
                                filled = true;
                                break;
                            }
                        }
                    }
                }
                if (filled && runStart === -1) {
                    runStart = column;
                } else if (!filled && runStart !== -1) {
                    const left = runStart * CELL * SHRINK;
                    const top = row * CELL * SHRINK;
                    const right = Math.min(nearLayer.width, column * CELL * SHRINK);
                    const bottom = Math.min(nearLayer.height, (row + 1) * CELL * SHRINK);
                    // A strip just like the one above it is joined to it.
                    const above = nearBoxes[nearBoxes.length - 1];
                    if (above && above[0] === left && above[2] === right - left && above[1] + above[3] === top) {
                        above[3] += bottom - top;
                    } else {
                        nearBoxes.push([left, top, right - left, bottom - top]);
                    }
                    runStart = -1;
                }
            }
        }
    }

    // Out in a boat, the boat rocks gently on the water: it is only ever
    // pushed down a few pixels (the floor runs off the bottom), so nothing
    // opens up underneath it. Still on the shore, and with Reduce motion.
    function boatRock(seconds) {
        if (still || !look.scene || !look.scene.boat) {
            return 0;
        }
        const unit = rodUnit();
        return (1.6 + Math.sin(seconds * 1.25) * 1.2 + Math.sin(seconds * 0.53 + 1) * 0.4) * unit;
    }

    function paintNearThings(rock) {
        if (nearBoxes.length === 0) {
            return;
        }
        const shift = Math.round((rock || 0) * pixelRatio);
        context.setTransform(1, 0, 0, 1, 0, 0);
        for (const box of nearBoxes) {
            context.drawImage(nearLayer, box[0], box[1], box[2], box[3], box[0], box[1] + shift, box[2], box[3]);
        }
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    function paintWater(horizonY, water, seconds) {
        // Ripple lines, spaced further apart the closer they are, which is
        // what makes flat water read as stretching away from you.
        //
        // Drawn in a few batches of rows rather than one line at a time, and
        // with a point every 10 pixels: each stroke the browser has to fill
        // costs, and these waves are long and gentle enough that fewer points
        // trace the same curve. (Frame-rate pass, 2026-10-03.)
        context.lineWidth = 1;
        if (waterClip) {
            context.save();
            context.clip(waterClip, "evenodd");
        }
        paintWaterLines(horizonY, water, seconds);
        if (water.glint) {
            paintGlints(horizonY, seconds);
        }
        if (waterClip) {
            context.restore();
        }
    }

    // Sparkles of sun (or moon) on the water, in the column of light under
    // it (a scene's water with "glint": true; the column itself is the
    // "riverlight" block). Each one twinkles on and off by itself; a few
    // short dashes, so they cost next to nothing.
    function paintGlints(horizonY, seconds) {
        if (look.weather === "rain" || look.weather === "storm") {
            return;
        }
        const night = look.time === "night";
        const lightX = night ? width * 0.76 : sunAt(width, horizonY, look.clockMinutes).x;
        const grow = sceneScale();
        const depth = stageHeight - horizonY;
        context.strokeStyle = night ? "rgba(220, 232, 240, 0.55)" : "rgba(255, 240, 200, 0.8)";
        context.lineWidth = Math.max(1, grow);
        context.beginPath();
        const count = 30;
        for (let index = 0; index < count; index++) {
            const twinkle = Math.sin(seconds * (1.3 + (index * 0.37) % 1.4) + index * 2.1);
            if (twinkle < 0.5) {
                continue;
            }
            // Bunched up far off, where the path of light is bright, and
            // fewer and further apart as it comes toward you.
            const near = Math.pow((index * 0.618 + 0.05) % 1, 1.6);
            const y = horizonY + 3 + depth * near * near * 0.9;
            const spread = frameWidth() * (0.015 + 0.1 * near);
            const x = lightX + (((index * 0.377) % 1) - 0.5) * 2 * spread;
            const length = (1.5 + 6 * near) * grow * (twinkle - 0.3);
            context.moveTo(x - length, y);
            context.lineTo(x + length, y);
        }
        context.stroke();
    }

    // The current, as a share of the water it crosses each second: how fast
    // the streaks (and the ripples, on a river coming toward you) move.
    function currentPace(water) {
        return 0.06 * (water.flow === true ? 1 : water.flow);
    }

    function paintWaterLines(horizonY, water, seconds) {
        if (water.flow && water.away) {
            paintRiverComingTowardYou(horizonY, water, seconds);
            return;
        }
        if (water.flow && water.along) {
            paintRiverGoingPast(horizonY, water, seconds);
            return;
        }
        const speed = water.flow ? 3 : water.swell ? 1.4 : 1;
        const ROWS = 12;
        const ROWS_PER_BATCH = 3;
        for (let firstRow = 0; firstRow < ROWS; firstRow += ROWS_PER_BATCH) {
            // The rows get a touch brighter as they come closer; a batch
            // shares the brightness of its middle row.
            const middleRow = firstRow + (ROWS_PER_BATCH - 1) / 2;
            context.strokeStyle = "rgba(234, 244, 242, " + (0.06 + middleRow * 0.006).toFixed(3) + ")";
            context.beginPath();
            let drewAny = false;
            for (let row = firstRow; row < firstRow + ROWS_PER_BATCH; row++) {
                const y = horizonY + 8 + row * row * (height - horizonY) / 150;
                if (y > height) {
                    break;
                }
                drewAny = true;
                const swell = water.swell === true ? 1 : (water.swell || 0);
                const amplitude = swell ? (1.5 + row * 0.9) * swell : 0.8 + row * 0.35;
                const phase = seconds * speed * (1 + row * 0.1) + row;
                context.moveTo(0, y + Math.sin(phase) * amplitude);
                for (let x = 10; x < width + 10; x += 10) {
                    const pointX = Math.min(x, width);
                    context.lineTo(pointX, y + Math.sin(pointX * 0.045 + phase) * amplitude);
                }
            }
            if (!drewAny) {
                break;
            }
            context.stroke();
        }

        if (water.flow) {
            // A river's current: short streaks sliding downstream.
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

    // Looking across a river that runs past you from left to right (a
    // scene with "along"): everything on it goes the same way at the same
    // pace - the ripples, the streaks and the logs (sceneAlongSpeed in
    // venue-scenery.js) - slow far off and quicker close in, the way a
    // real current looks. The ripples bob gently as they go (Angel,
    // 2026-10-30: before, the ripples slid left while the streaks and
    // logs went right, which looked wrong).
    function paintRiverGoingPast(horizonY, water, seconds) {
        const grow = sceneScale();
        const across = Math.max(1, stageHeight - horizonY);
        const ROWS = 12;
        const ROWS_PER_BATCH = 3;
        for (let firstRow = 0; firstRow < ROWS; firstRow += ROWS_PER_BATCH) {
            const middleRow = firstRow + (ROWS_PER_BATCH - 1) / 2;
            context.strokeStyle = "rgba(234, 244, 242, " + (0.05 + middleRow * 0.005).toFixed(3) + ")";
            context.beginPath();
            let drewAny = false;
            for (let row = firstRow; row < firstRow + ROWS_PER_BATCH; row++) {
                const y = horizonY + 8 + row * row * (height - horizonY) / 150;
                if (y > height) {
                    break;
                }
                drewAny = true;
                const speed = sceneAlongSpeed(water, (y - horizonY) / across) * grow;
                const amplitude = (0.7 + row * 0.3) * (0.75 + 0.25 * Math.sin(seconds * 1.1 + row));
                const phase = row * 1.7 - seconds * speed * 0.045 / grow;
                context.moveTo(0, y + Math.sin(phase) * amplitude);
                for (let x = 10; x < width + 10; x += 10) {
                    const pointX = Math.min(x, width);
                    context.lineTo(pointX, y + Math.sin(pointX * 0.045 / grow + phase) * amplitude);
                }
            }
            if (!drewAny) {
                break;
            }
            context.stroke();
        }

        // The streaks: the current, short near the far bank and longer
        // close in, each riding at its own distance's pace.
        context.strokeStyle = "rgba(234, 244, 242, 0.14)";
        context.beginPath();
        const streaks = countForWidth(14, 1000);
        for (let index = 0; index < streaks; index++) {
            const depth = Math.pow((index * 0.618 + 0.21) % 1, 1.4);
            const y = horizonY + 10 + (across - 14) * depth;
            const share = (y - horizonY) / across;
            const loop = width + 60 * grow;
            const x = ((index * loop / streaks + index * 23 + seconds * sceneAlongSpeed(water, share) * grow) % loop) - 30 * grow;
            const length = (5 + 14 * share) * grow;
            context.moveTo(x, y);
            context.lineTo(x + length, y);
        }
        context.stroke();
    }

    // Looking up a river to where it bends (a scene with "away"): the
    // water comes toward you, so EVERYTHING on it does. The ripples drift
    // down the picture on the current, spreading apart as they come closer
    // and only bobbing up and down in place, and the streaks come down
    // between the banks at the same pace (Angel, 2026-10-30: the streaks
    // came toward you while the ripples slid side to side, which looked
    // wrong). Nothing slides sideways.
    function paintRiverComingTowardYou(horizonY, water, seconds) {
        const pace = currentPace(water);
        const ROWS = 12;
        // A row's place down the picture, counted in rows: each row moves
        // on by one at the current's pace, and a new one starts at the bend
        // as the nearest goes off the bottom.
        const rowsMoved = seconds * pace * Math.sqrt(150);
        const firstId = -Math.floor(rowsMoved);
        const along = rowsMoved - Math.floor(rowsMoved);
        // The first row fades in at the bend; the rest go in three batches.
        const batches = [[0, 0], [1, 3], [4, 6], [7, 9], [10, ROWS]];
        for (const batch of batches) {
            const middle = (batch[0] + batch[1]) / 2 + along;
            const fadeIn = batch[0] === 0 ? along : 1;
            context.strokeStyle = "rgba(234, 244, 242, " + ((0.06 + middle * 0.006) * fadeIn).toFixed(3) + ")";
            context.beginPath();
            for (let row = batch[0]; row <= batch[1]; row++) {
                const place = row + along;
                const y = horizonY + 8 + place * place * (height - horizonY) / 150;
                if (y > height + 4) {
                    break;
                }
                const id = row + firstId;
                const amplitude = (0.8 + place * 0.35) * (0.6 + 0.4 * Math.cos(seconds * 1.2 + id));
                const shape = id * 2.3;
                context.moveTo(0, y + Math.sin(shape) * amplitude);
                for (let x = 10; x < width + 10; x += 10) {
                    const pointX = Math.min(x, width);
                    context.lineTo(pointX, y + Math.sin(pointX * 0.045 + shape) * amplitude);
                }
            }
            context.stroke();
        }

        // The streaks: the current itself, coming down from the bend,
        // growing as they come closer. Each one comes straight at you on
        // its own line out of the bend (VenueScenery.riverLaneX), so it
        // never jumps sideways where a bank ends (Angel, 2026-10-31), and
        // takes a new line each trip, picked while it is still a dot at
        // the bend, so they don't repeat the same pattern.
        const vanishX = frameX(water.away.vanish || 0.5);
        const geometry = look.scene ? sceneryGeometry(horizonY) : null;
        context.strokeStyle = "rgba(234, 244, 242, 0.2)";
        context.beginPath();
        for (let index = 0; index < 16; index++) {
            const scatter = (index * 0.618 + 0.13) % 1;
            const travelled = seconds * pace + scatter;
            const near = travelled % 1;
            const trip = Math.floor(travelled);
            const y = horizonY + (stageHeight - horizonY) * near * near;
            const spread = (y - horizonY) / Math.max(1, stageHeight - horizonY);
            const roll = Math.sin(index * 12.9898 + trip * 78.233) * 43758.5453;
            const lane = roll - Math.floor(roll);
            const x = geometry
                ? VenueScenery.riverLaneX(geometry, look.scene, 0.04 + lane * 0.92, y)
                : vanishX + (lane - 0.5) * width * 1.1 * spread;
            const length = 3 + 16 * spread;
            const towardX = vanishX - x;
            const towardY = horizonY - y;
            const distance = Math.hypot(towardX, towardY) || 1;
            context.moveTo(x, y);
            context.lineTo(x + towardX / distance * length, y + towardY / distance * length);
        }
        context.stroke();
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
            // Fog does not move, but a colour fade the size of the whole
            // picture is one of the most expensive things to paint. So the
            // fog (and the night or dusk shade on top of it) is painted once
            // into a hidden canvas and copied in whole each frame, the same
            // trick as the background. Laying one finished see-through layer
            // on top looks exactly the same as laying the two on one by one.
            paintFogOverlay(horizonY);
            return;
        }
        paintTimeShade(context);
    }

    // The night or dusk shade over the whole picture.
    function paintTimeShade(target) {
        if (look.time === "night") {
            target.fillStyle = "rgba(3, 9, 11, 0.4)";
            target.fillRect(0, 0, width, height);
        } else if (look.time === "dusk" || look.time === "dawn") {
            target.fillStyle = "rgba(90, 40, 20, 0.08)";
            target.fillRect(0, 0, width, height);
        }
    }

    const fogLayer = document.createElement("canvas");
    const fogContext = fogLayer.getContext("2d");
    let fogKey = "";

    function paintFogOverlay(horizonY) {
        const key = [canvas.width, canvas.height, horizonY, stageHeight, look.time].join("|");
        if (key !== fogKey) {
            fogKey = key;
            fogLayer.width = canvas.width;
            fogLayer.height = canvas.height;
            fogContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
            const fogDepth = Math.max(60, stageHeight * 0.12);
            const fog = fogContext.createLinearGradient(0, horizonY - fogDepth, 0, horizonY + fogDepth * 1.5);
            fog.addColorStop(0, "rgba(180, 200, 202, 0)");
            fog.addColorStop(0.5, "rgba(180, 200, 202, 0.42)");
            fog.addColorStop(1, "rgba(180, 200, 202, 0.08)");
            fogContext.fillStyle = fog;
            fogContext.fillRect(0, 0, width, height);
            paintTimeShade(fogContext);
        }
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(fogLayer, 0, 0);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    }

    // ---- The action -----------------------------------------------------

    // ---- Your rod, reel and line ----------------------------------------
    //
    // Drawn from your own gear (js/game/gear-look.js works out the look,
    // js/ui/rod-art.js draws it): a longer rod reaches further out, a fast
    // one bends near the tip, and rarer copies get wraps, a shine and
    // sparkles. paintAction below decides where the tip is.

    // How big one pixel of the rod sketch is on this screen: 1 on a phone,
    // a little more on a big window, sized by height like everything near.
    function rodUnit() {
        return Math.max(0.8, frameWidth() / 390);
    }

    function rodButt() {
        return { x: frameX(0.97), y: stageHeight * 1.0 };
    }

    function rodRest() {
        const length = rodArt.length;
        return {
            x: frameX(1 - (0.17 + 0.09 * length)),
            y: stageHeight * (0.6 - 0.05 * length)
        };
    }

    // Where the rod's tip is, bending toward a point when a fish is on.
    function rodTip(pullToward, bendAmount) {
        const rest = rodRest();
        if (!pullToward) {
            return { x: rest.x, y: rest.y };
        }
        return {
            x: rest.x + (pullToward.x - rest.x) * 0.12 * bendAmount,
            y: rest.y + (pullToward.y - rest.y) * 0.22 * bendAmount
        };
    }

    // extras: { reelTurn, spoolSpin, sparkle } - all optional.
    function paintRod(tip, extras) {
        const butt = rodButt();
        const rest = rodRest();
        // The rod bends from a point on its resting line: near the tip for
        // a fast rod (the butt stays stiff), lower down for a slow one.
        const along = 0.42 + 0.33 * rodArt.action;
        const bendPoint = {
            x: butt.x + (rest.x - butt.x) * along - frameWidth() * 0.01,
            y: butt.y + (rest.y - butt.y) * along - stageHeight * 0.07
        };
        const more = extras || {};
        paintRodArt(context, rodArt, butt, bendPoint, tip, rodUnit(), {
            seconds: paintSeconds,
            shineAt: still ? null : rodShineAt(rodArt, paintSeconds),
            sparkle: more.sparkle === true && !still,
            reelTurn: typeof more.reelTurn === "number" ? more.reelTurn : 0.6,
            spoolSpin: still ? null : more.spoolSpin
        });
        context.lineWidth = 1;
    }

    // danger (0 to 1, optional) turns the line red as it nears snapping.
    function paintLine(from, to, slack, danger) {
        const unit = rodUnit();
        const controlX = (from.x + to.x) / 2;
        const controlY = Math.max(from.y, to.y) - 10 + slack;
        context.strokeStyle = lineColourFor(rodArt, danger);
        context.lineWidth = rodArt.lineWidth * Math.min(unit, 1.3);
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.quadraticCurveTo(controlX, controlY, to.x, to.y);
        context.stroke();
        if (rodArt.lineGlint) {
            const along = still ? 0.35 : 0.3 + 0.2 * Math.sin(paintSeconds * 1.4);
            const a = (1 - along) * (1 - along);
            const b = 2 * (1 - along) * along;
            const c = along * along;
            paintLineGlint(context, rodArt,
                a * from.x + b * controlX + c * to.x,
                a * from.y + b * controlY + c * to.y, unit);
        }
        context.lineWidth = 1;
    }

    function paintBobber(x, y, twitch) {
        paintEndPiece(context, rodArt, x, y, paintSeconds, twitch === true, rodUnit());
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
        const scale = (0.6 + pop * 0.4) * (1 + beat) * sceneScale();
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
        const k = sceneScale();
        context.strokeStyle = "rgba(234, 244, 242, " + (0.3 * strength) + ")";
        for (let ring = 0; ring < 2; ring++) {
            const grow = ((seconds * 12) + ring * 13) % 26;
            context.beginPath();
            context.ellipse(x, y + 2 * k, (6 + grow) * k, (2 + grow * 0.25) * k, 0, 0, Math.PI * 2);
            context.stroke();
        }
    }

    function paintSplash(x, y, age, size) {
        const scale = (size || 1) * sceneScale();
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
        context.scale(scale * facing * sceneScale(), scale * sceneScale());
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
        context.scale(sceneScale(), sceneScale());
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

    // How Rod pull moves the rod (Angel, 2026-10-11: feel like you are
    // fighting a fish that pulls away while you drive the hook in). The fish
    // bends the rod further as each ring closes (action.strain). A good press
    // snaps the tip up and back, a perfect one harder with a splash where the
    // line meets the water, and a miss lets the fish drag the tip down. Each
    // kick is quick in and eases out, so the next beat starts from rest.
    // Returns null outside Rod pull. Never called for a still scene.
    function rodPullMotion(now) {
        if (typeof action.strain !== "number") {
            return null;
        }
        const motion = { bend: action.strain * 0.6, kickX: 0, kickY: 0, splash: null, kind: null };
        const last = action.lastPull;
        if (!last || typeof last.at !== "number") {
            return motion;
        }
        const since = (now - last.at) / 1000;
        const length = last.kind === "miss" ? 0.5 : 0.38;
        if (since < 0 || since > length) {
            return motion;
        }
        // Up fast (the first 15%), then settle back.
        const rise = 0.15;
        const shape = since < length * rise
            ? since / (length * rise)
            : 1 - (since - length * rise) / (length * (1 - rise));
        const ease = shape * shape * (3 - 2 * shape);
        motion.kind = last.kind;
        if (last.kind === "miss") {
            motion.bend += 0.9 * ease;
        } else {
            const strength = last.kind === "perfect" ? 1.4 : 1;
            // Driving the hook in: the strain lets go and the tip lifts back.
            motion.bend *= 1 - ease;
            motion.kickX = frameWidth() * 0.035 * strength * ease;
            motion.kickY = -stageHeight * 0.07 * strength * ease;
        }
        if (last.kind !== "good" && since < 0.5) {
            motion.splash = since;
        }
        return motion;
    }

    // A smooth 0-to-1 ease, for the rod's swings.
    function easeInOut(fraction) {
        const x = Math.max(0, Math.min(1, fraction));
        return x * x * (3 - 2 * x);
    }

    // The cast, start to finish, as the first moments of a wait: the rod
    // swings back, flicks forward, then the bobber or lure flies out.
    const CAST_BACK = 0.18;
    const CAST_FORWARD = 0.12;
    const CAST_FLIGHT = 0.65;

    // The rod pulled back over your shoulder, power 0 to 1.
    function rodDrawnBack(power) {
        const rest = rodRest();
        return {
            x: rest.x + frameWidth() * 0.09 * power,
            y: rest.y - stageHeight * 0.26 * power
        };
    }

    function paintAction(horizonY, seconds, now) {
        const mode = action.mode;
        if (mode === "idle") {
            return;
        }
        paintSeconds = seconds;

        const waterHeight = stageHeight - horizonY;
        const age = (now - actionStartedAt) / 1000;
        const distance = SCENE_DEPTH_DISTANCE[action.depth] || SCENE_DEPTH_DISTANCE.mid;
        const bobberHome = { x: frameX(0.42), y: horizonY + waterHeight * distance };
        const unit = rodUnit();

        // Where the fish is during a fight: darting about around the bobber.
        const fishPoint = {
            x: frameX(0.42) + frameWidth() * (Math.sin(seconds * 1.3) * 0.16 + Math.sin(seconds * 3.1) * 0.03),
            y: horizonY + waterHeight * (distance + 0.04 + Math.sin(seconds * 0.8) * 0.03)
        };

        if (mode === "cast") {
            // The rod leans back as the power bar fills, ready to throw.
            const power = (!still && typeof action.power === "number") ? Math.max(0, Math.min(1, action.power)) : 0;
            paintRod(rodDrawnBack(power * 0.6));
            return;
        }

        if (mode === "wait" || mode === "nibble") {
            const rest = rodTip(null, 0);
            const flight = still ? 1 : Math.max(0, Math.min(1, (age - CAST_BACK) / CAST_FLIGHT));
            if (!still && flight < 1) {
                // Back, then a quick flick forward past rest, then settle.
                let tip;
                if (age < CAST_BACK) {
                    const back = easeInOut(age / CAST_BACK);
                    tip = rodDrawnBack(0.6 + 0.4 * back);
                } else if (age < CAST_BACK + CAST_FORWARD) {
                    const forward = easeInOut((age - CAST_BACK) / CAST_FORWARD);
                    const from = rodDrawnBack(1);
                    tip = { x: from.x + (rest.x - from.x) * forward, y: from.y + (rest.y + stageHeight * 0.03 - from.y) * forward };
                } else {
                    const settle = easeInOut((age - CAST_BACK - CAST_FORWARD) / 0.25);
                    tip = { x: rest.x, y: rest.y + stageHeight * 0.03 * (1 - settle) };
                }
                paintRod(tip);
                if (flight > 0) {
                    const arc = stageHeight * (0.22 + rodArt.length * 0.1);
                    const at = function (part) {
                        return {
                            x: tip.x + (bobberHome.x - tip.x) * part,
                            y: tip.y + (bobberHome.y - tip.y) * part - Math.sin(Math.PI * part) * arc
                        };
                    };
                    // Mythic rods leave a short fading trail behind the throw.
                    if (rodArt.castTrail) {
                        context.fillStyle = rodArt.trailColour;
                        for (let dot = 1; dot <= 5; dot++) {
                            const behind = at(Math.max(0, flight - dot * 0.05));
                            context.globalAlpha = 0.6 - dot * 0.1;
                            context.fillRect(behind.x - 1.5 * unit, behind.y - 1.5 * unit, 3 * unit, 3 * unit);
                        }
                        context.globalAlpha = 1;
                    }
                    const flying = at(flight);
                    paintLine(tip, flying, -20);
                    paintBobber(flying.x, flying.y);
                }
                return;
            }

            // Floating, waiting. The tip sways a little in the breeze, and
            // on a nibble it taps at the same moment the bobber twitches.
            const nibbling = mode === "nibble" && Math.sin(seconds * 9) > 0.55;
            const tip = {
                x: rest.x + (still ? 0 : Math.sin(seconds * 0.9) * 1.5 * unit),
                y: rest.y + (still ? 0 : Math.sin(seconds * 1.4) * 2 * unit) + (nibbling ? 3 * unit : 0)
            };
            paintRod(tip);
            let bob = Math.sin(seconds * 2.2) * 1.6;
            if (nibbling) {
                bob += 3.5;
            }
            // With a lure there is no bobber to watch, so the line itself
            // twitches.
            const lineEnd = { x: bobberHome.x + (nibbling && rodArt.end !== "bobber" ? 3 : 0), y: bobberHome.y + bob - 4 };
            paintLine(tip, lineEnd, nibbling ? 8 : 16);
            paintRings(bobberHome.x, bobberHome.y, seconds, mode === "nibble" ? 1.6 : 1);
            const landedAge = age - CAST_BACK - CAST_FLIGHT;
            if (!still && landedAge < 0.6) {
                paintSplash(bobberHome.x, bobberHome.y, landedAge, 0.7);
            }
            paintBobber(bobberHome.x, bobberHome.y + bob, nibbling);
            return;
        }

        if (mode === "bite") {
            // Yanked down hard as the fish takes it, then held bent.
            const yank = still ? 0 : Math.max(0, 1 - age / 0.3);
            const tip = rodTip(bobberHome, 0.6 + yank * 0.6);
            // The hook set: a fast sweep up and back, then held part way.
            if (!still && typeof action.struckAt === "number") {
                const since = (now - action.struckAt) / 1000;
                const up = since < 0.16 ? easeInOut(since / 0.16) : 1 - 0.5 * easeInOut((since - 0.16) / 0.6);
                tip.x += frameWidth() * 0.05 * up;
                tip.y -= stageHeight * 0.16 * up;
            }
            paintRod(tip);
            paintLine(tip, bobberHome, 0);
            paintRings(bobberHome.x, bobberHome.y, seconds * 2, 2);
            paintSplash(bobberHome.x, bobberHome.y, (age % 1.2), 1);
            if (typeof action.reactionLeft === "number") {
                paintReactionMark(bobberHome.x, bobberHome.y - 34 * sceneScale(), action.reactionLeft, age, seconds, action.steady === true);
            }
            return;
        }

        if (mode === "fight" || mode === "dive") {
            const target = mode === "dive"
                ? { x: fishPoint.x, y: fishPoint.y + waterHeight * 0.12 }
                : fishPoint;
            const pull = still ? null : rodPullMotion(now);
            const tip = rodTip(target, (mode === "dive" ? 1.4 : 1 + Math.sin(seconds * 4) * 0.2)
                + (pull ? pull.bend : 0));
            if (pull) {
                tip.x += pull.kickX;
                tip.y += pull.kickY;
            }
            // The handle turns while you reel against it; when the fish
            // runs, the spool spins backwards as it takes line.
            paintRod(tip, {
                sparkle: true,
                reelTurn: action.pulling ? seconds * 10 : 0.6,
                spoolSpin: mode === "dive" ? -seconds * 14 : null
            });
            paintLine(tip, target, -4, action.danger);
            if (pull && pull.splash !== null) {
                paintSplash(target.x, target.y, pull.splash, pull.kind === "perfect" ? 0.8 : 0.55);
            }
            // The wake where the line cuts the water.
            context.strokeStyle = "rgba(234, 244, 242, 0.35)";
            context.lineWidth = 1;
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
            const fishX = frameX(0.46) + frameWidth() * Math.sin(seconds * 1.1) * 0.08 * (1 - progress);
            const fishY = horizonY + waterHeight * (distance + (0.8 - distance) * progress);
            const scale = 0.6 + progress * 0.9;
            // The rod pumps slowly up and down as you work the fish in, and
            // the handle turns with every bit of line you win back.
            const pump = still ? 0 : Math.sin(seconds * 2.2);
            const tip = rodTip({ x: fishX, y: fishY }, 1.1 + pump * 0.12);
            tip.y -= pump * stageHeight * 0.02;
            paintRod(tip, { sparkle: true, reelTurn: progress * 60 });
            if (mode === "jump") {
                const leap = Math.min(1, age / 0.9);
                const leapY = fishY - Math.sin(Math.PI * leap) * stageHeight * 0.16;
                paintLine(tip, { x: fishX, y: leapY }, -6);
                paintLeapingFish(fishX, leapY, leap);
                paintSplash(fishX, fishY, leap, scale);
            } else {
                paintFishShadow(fishX, fishY + 6 * sceneScale(), scale, Math.cos(seconds * 1.1) > 0 ? 1 : -1);
                paintLine(tip, { x: fishX, y: fishY }, -6);
            }
            return;
        }

        if (mode === "landed") {
            paintRod(rodTip(null, 0), { sparkle: true });
            paintSplash(frameX(0.5), stageHeight * 0.86, Math.min(1.4, age), 1.3);
            return;
        }

        if (mode === "snap") {
            // The rod springs back up with a wobble, and the loose line
            // whips back and settles.
            const tip = rodTip(null, 0);
            if (!still) {
                tip.y += Math.sin(age * 38) * Math.max(0, 1 - age / 0.6) * stageHeight * 0.03;
            }
            paintRod(tip);
            const settle = Math.min(1, age / 0.8);
            context.strokeStyle = rodArt.lineColour;
            context.lineWidth = rodArt.lineWidth * Math.min(unit, 1.3);
            context.beginPath();
            context.moveTo(tip.x, tip.y);
            for (let step = 1; step <= 8; step++) {
                const wiggle = (step % 2 ? 1 : -1) * 9 * (1 - settle);
                context.lineTo(tip.x - step * frameWidth() * 0.03, tip.y + step * stageHeight * 0.018 + wiggle);
            }
            context.stroke();
            context.lineWidth = 1;
        }
    }

    // ---- Background wildlife ---------------------------------------------
    //
    // Now and then an animal plays far off in the picture (js/game/wildlife.js
    // picks which, and when). Only one at a time, and each is a handful of
    // simple shapes, so it costs next to nothing to draw. Between animals the
    // only work each frame is one "is it time yet?" check.

    // Animals can show at any moment of a catch, fight included (Angel,
    // 2026-10-04): they stay small and far off near the horizon, out of the
    // way of the rod, the line and the bars.

    let wildlife = null;

    // Animals are drawn far away, so small; a bigger screen gets a slightly
    // bigger animal, within limits - and past a phone's size, everything
    // grows in step (sceneScale), so they stay the size they look on one.
    function wildlifeSize() {
        const grow = sceneScale();
        return Math.max(0.9, Math.min(1.6, stageHeight / grow / 300)) * grow;
    }

    // How long each animal takes, in seconds. Birds cross the whole sky,
    // so theirs depends on how wide it is.
    function wildlifeDuration(kind, size) {
        if (kind === "bird") {
            return (width + 80) / (110 * size);
        }
        if (kind === "seagulls") {
            return (width + 160) / (70 * size);
        }
        return { jumping_fish: 2.4, loon: 12, lake_monster: 10, dolphins: 4.6, orca: 6 }[kind]
            || VenueScenery.animalSeconds(kind) || 4;
    }

    function startWildlife(kind, now) {
        // The turtles here are also the tap toy, so leaving on their own
        // plays the same leave, away and come-back as three taps, splashes
        // and all (Angel, 2026-10-18: before, they slid off silently and
        // popped straight back onto the log).
        const toy = currentToy();
        if (kind === "turtles" && toy === "turtles" && tapSettings[toy]) {
            const away = sendSceneToyAway(toyTapState(toy), now, tapSettings[toy]);
            if (away) {
                sceneToyTaps[toy] = away;
                playToySounds(VenueScenery.toySounds(look.scene, "leave"), tapSettings[toy].leaveMs);
            }
            return;
        }
        const size = wildlifeSize();
        wildlife = {
            kind: kind,
            startedAt: now,
            duration: wildlifeDuration(kind, size),
            direction: Math.random() < 0.5 ? 1 : -1,
            // Where across (0 = left, 1 = right) and how far off (0 = right
            // at the horizon, 1 = a little nearer).
            across: 0.12 + Math.random() * 0.76,
            lane: Math.random()
        };
    }

    // Called every frame: rolls when it is time, and ends an animal whose
    // time is up. Cheap - just a couple of comparisons most frames.
    function updateWildlife(now) {
        if (wildlife && (now - wildlife.startedAt) / 1000 > wildlife.duration) {
            wildlife = null;
        }
        if (sceneWildlifeClock.nextCheckAt === null) {
            sceneWildlifeClock.nextCheckAt = now + rollWildlifeWaitMs(wildlifeSettings);
            return;
        }
        if (now >= sceneWildlifeClock.nextCheckAt) {
            sceneWildlifeClock.nextCheckAt = now + rollWildlifeWaitMs(wildlifeSettings);
            if (!wildlife) {
                const kind = rollWildlife(wildlifeSettings, look.tier, look.location);
                if (kind) {
                    startWildlife(kind, now);
                }
            }
        }
    }

    // Lets only the part above the water line show, so an animal looks like
    // it is coming up out of the water rather than floating in front of it.
    function clipAboveWater(waterY) {
        context.save();
        context.beginPath();
        context.rect(0, 0, width, waterY);
        context.clip();
    }

    // Small rings spreading on the water far away.
    function paintFarRings(x, y, age, size, strength) {
        const fade = Math.max(0, (strength || 0.35) - age * 0.22);
        if (fade <= 0) {
            return;
        }
        context.strokeStyle = "rgba(234, 244, 242, " + fade + ")";
        context.lineWidth = 1;
        context.beginPath();
        for (let ring = 0; ring < 2; ring++) {
            const grow = age * 10 + ring * 4;
            context.moveTo(x + (3 + grow) * size, y);
            context.ellipse(x, y, (3 + grow) * size, (1 + grow * 0.22) * size, 0, 0, Math.PI * 2);
        }
        context.stroke();
    }

    // A bird seen from below: two wings that beat, as one stroked line.
    function paintBirdShape(x, y, size, flap, colour) {
        const lift = flap * 5 * size;
        context.strokeStyle = colour;
        context.lineWidth = 1.6 * size;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(x - 9 * size, y - lift);
        context.quadraticCurveTo(x - 4 * size, y - 4 * size - lift * 0.3, x, y);
        context.quadraticCurveTo(x + 4 * size, y - 4 * size - lift * 0.3, x + 9 * size, y - lift);
        context.stroke();
        context.lineWidth = 1;
    }

    // Creek: one bird flying across the sky, beating its wings then gliding.
    function paintFlyingBird(horizonY, age, size) {
        const share = age / wildlife.duration;
        const startX = wildlife.direction > 0 ? -40 : width + 40;
        const x = startX + wildlife.direction * share * (width + 80);
        const y = horizonY * (0.22 + wildlife.lane * 0.38) + Math.sin(age * 1.3) * 6 * size;
        const gliding = (age % 3) > 1.8;
        const flap = gliding ? 0.25 : Math.sin(age * 11);
        paintBirdShape(x, y, size, flap, "rgba(10, 26, 30, 0.75)");
    }

    // Ocean: two or three gulls drifting over together, pale and slow.
    function paintSeagulls(horizonY, age, size) {
        const share = age / wildlife.duration;
        const startX = wildlife.direction > 0 ? -80 : width + 80;
        const leadX = startX + wildlife.direction * share * (width + 160);
        const count = wildlife.lane < 0.5 ? 2 : 3;
        for (let gull = 0; gull < count; gull++) {
            const x = leadX - wildlife.direction * gull * 34 * size;
            const y = horizonY * (0.25 + wildlife.lane * 0.3) + gull * 9 * size
                + Math.sin(age * 0.9 + gull * 2) * 5 * size;
            const flap = Math.sin(age * 5 + gull * 1.7) > 0.3 ? Math.sin(age * 7 + gull) : 0.35;
            paintBirdShape(x, y, size * 1.1, flap, "rgba(234, 244, 242, 0.8)");
        }
    }

    // River and lake: a fish jumps clear of the water far off.
    function paintFarJumpingFish(horizonY, age, size) {
        // Out in the middle distance: far enough to be background, near
        // enough to see it is a fish. (Angel found it too far off at first.)
        const waterY = horizonY + (stageHeight - horizonY) * (0.16 + wildlife.lane * 0.14);
        let x = width * wildlife.across;
        // Between a river's banks, it jumps out of the water, not the land.
        const span = look.scene ? VenueScenery.riverSpan(sceneryGeometry(horizonY), look.scene, waterY) : null;
        if (span) {
            const room = Math.min(40 * size, (span.right - span.left) * 0.3);
            x = span.left + room + (span.right - span.left - room * 2) * wildlife.across;
        }
        const leapStart = 0.25;
        const leapLength = 0.9;
        const leap = (age - leapStart) / leapLength;
        if (age < leapStart + 0.1) {
            paintFarRings(x, waterY, age, size * 1.3, 0.2);
        }
        if (leap > 0 && leap < 1) {
            const fishX = x + wildlife.direction * leap * 30 * size;
            const fishY = waterY - Math.sin(Math.PI * leap) * 28 * size;
            context.save();
            context.globalAlpha = 0.9;
            context.translate(fishX, fishY);
            context.scale(size * wildlife.direction, size);
            context.rotate(-0.6 + leap * 1.4);
            // A real fish shape - fan tail, back fin, pale belly - rather
            // than an oval (Angel, 2026-10-12).
            VenueScenery.paintFishShape(context);
            context.restore();
        }
        if (leap >= 0.95) {
            paintFarRings(x + wildlife.direction * 30 * size, waterY, age - leapStart - leapLength, size * 1.3);
        }
    }

    // How strongly an animal shows: fading in at the start and out at the
    // end, so it never pops on or off.
    function fadeInOut(age, duration, fadeTime) {
        return Math.max(0, Math.min(1, age / fadeTime, (duration - age) / fadeTime));
    }

    // Lake Erie: a loon paddling along near the far shore, leaving a little wake.
    function paintLoon(horizonY, age, size) {
        const waterY = horizonY + (stageHeight - horizonY) * (0.04 + wildlife.lane * 0.08);
        const x = width * wildlife.across + wildlife.direction * (age - wildlife.duration / 2) * 14 * size;
        const y = waterY + Math.sin(age * 2.2) * 0.6;
        const strength = fadeInOut(age, wildlife.duration, 1.5);
        context.save();
        context.globalAlpha = strength;
        context.translate(x, y);
        context.scale(size * 0.8 * wildlife.direction, size * 0.8);
        // The wake: a narrow V trailing behind.
        context.strokeStyle = "rgba(234, 244, 242, 0.3)";
        context.beginPath();
        context.moveTo(-9, 0.5);
        context.lineTo(-34, -1.5);
        context.moveTo(-9, 1.5);
        context.lineTo(-34, 5);
        context.stroke();
        // The body sits half in the water, so only its top half shows.
        context.fillStyle = "rgba(14, 30, 28, 0.9)";
        context.beginPath();
        context.ellipse(0, 1, 10, 5, 0, Math.PI, 0);
        context.closePath();
        context.fill();
        // A little upturned tail.
        context.beginPath();
        context.moveTo(-8, 0);
        context.lineTo(-13, -4);
        context.lineTo(-6, -2.5);
        context.closePath();
        context.fill();
        // Neck and head.
        context.fillRect(4.5, -8, 3, 6);
        context.beginPath();
        context.arc(6.5, -8.5, 3.2, 0, Math.PI * 2);
        context.fill();
        // The beak.
        context.fillStyle = "rgba(201, 154, 58, 0.9)";
        context.beginPath();
        context.moveTo(9, -9.5);
        context.lineTo(13.5, -8.2);
        context.lineTo(9, -7);
        context.closePath();
        context.fill();
        context.restore();
    }

    // Lake, very rarely: a monster's long neck and head rise out of the water
    // near the far shore, look about, and slip back down. Drawn faint, so
    // the player is never quite sure they saw it.
    function paintLakeMonster(horizonY, age, size) {
        const waterY = horizonY + (stageHeight - horizonY) * (0.03 + wildlife.lane * 0.05);
        const x = width * wildlife.across;
        const duration = wildlife.duration;
        // 0 = under the water, 1 = fully up.
        const up = Math.max(0, Math.min(1, age / 2.5, (duration - 1 - age) / 2.5));
        const sway = Math.sin(age * 0.8) * 2;
        paintFarRings(x, waterY, age % 3, size, 0.25);

        clipAboveWater(waterY);
        context.globalAlpha = 0.35;
        context.translate(x, waterY + (1 - up) * 42 * size);
        context.scale(size * wildlife.direction, size);
        context.fillStyle = "#081618";
        context.strokeStyle = "#081618";
        // A hump of the back behind the neck.
        context.beginPath();
        context.ellipse(-22, 2, 10, 6, 0, Math.PI, 0);
        context.fill();
        // The long curved neck...
        context.lineWidth = 6;
        context.lineCap = "round";
        context.beginPath();
        context.moveTo(0, 4);
        context.quadraticCurveTo(5, -16, sway - 1, -32);
        context.stroke();
        // ...and the head on top, looking forward.
        context.beginPath();
        context.ellipse(sway + 3, -33, 7.5, 3.6, 0.15, 0, Math.PI * 2);
        context.fill();
        context.restore();
        context.lineWidth = 1;
    }

    // One dolphin, nose to the right, about 30 across before scaling.
    function paintDolphinShape() {
        context.fillStyle = "rgba(93, 122, 133, 0.9)";
        context.beginPath();
        context.ellipse(0, 0, 14, 4.2, 0, 0, Math.PI * 2);
        context.fill();
        // Snout.
        context.beginPath();
        context.ellipse(14, 0.6, 4, 1.4, 0, 0, Math.PI * 2);
        context.fill();
        // Back fin.
        context.beginPath();
        context.moveTo(-3, -3.5);
        context.quadraticCurveTo(-4, -9, -8, -10);
        context.lineTo(-7, -3);
        context.closePath();
        context.fill();
        // Tail.
        context.beginPath();
        context.moveTo(-13, 0);
        context.lineTo(-20, -4);
        context.lineTo(-18, 0);
        context.lineTo(-20, 4);
        context.closePath();
        context.fill();
    }

    // Ocean: a little pod of dolphins arcing out of the water one after the
    // other as they travel along.
    function paintDolphins(horizonY, age, size) {
        const waterY = horizonY + (stageHeight - horizonY) * (0.05 + wildlife.lane * 0.08);
        const startX = width * wildlife.across - wildlife.direction * 40 * size;
        const count = wildlife.lane < 0.4 ? 2 : 3;
        clipAboveWater(waterY + 1);
        for (let dolphin = 0; dolphin < count; dolphin++) {
            for (let jump = 0; jump < 2; jump++) {
                const leapStart = 0.2 + dolphin * 0.45 + jump * 1.9;
                const leap = (age - leapStart) / 1.3;
                if (leap <= 0 || leap >= 1) {
                    continue;
                }
                const travel = (leapStart + leap * 1.3) * 22 * size;
                const x = startX + wildlife.direction * (travel + leap * 40 * size - dolphin * 18 * size);
                const y = waterY + 4 * size - Math.sin(Math.PI * leap) * 20 * size;
                context.save();
                context.translate(x, y);
                context.scale(size * 0.75 * wildlife.direction, size * 0.75);
                context.rotate(-0.85 * Math.cos(Math.PI * leap));
                paintDolphinShape();
                context.restore();
            }
        }
        context.restore();
        // Splashes where they go in, under the clip so they show in full.
        for (let dolphin = 0; dolphin < count; dolphin++) {
            for (let jump = 0; jump < 2; jump++) {
                const leapStart = 0.2 + dolphin * 0.45 + jump * 1.9;
                const after = age - leapStart - 1.3;
                if (after > 0 && after < 1.5) {
                    const travel = (leapStart + 1.3) * 22 * size;
                    const x = startX + wildlife.direction * (travel + 40 * size - dolphin * 18 * size);
                    paintFarRings(x, waterY, after, size, 0.3);
                }
            }
        }
    }

    // Ocean: an orca rolls up through the surface - a puff from its blowhole,
    // the tall black fin, the white patch - and slides back under.
    function paintOrca(horizonY, age, size) {
        const waterY = horizonY + (stageHeight - horizonY) * (0.05 + wildlife.lane * 0.08);
        const duration = wildlife.duration;
        const roll = Math.max(0, Math.min(1, (age - 0.6) / (duration - 1.4)));
        const up = Math.sin(Math.PI * roll);
        const x = width * wildlife.across + wildlife.direction * (age - duration / 2) * 9 * size;

        // The blow: a little cloud of spray rising and fading.
        if (age < 2.2) {
            const rise = age * 14 * size;
            const fade = Math.max(0, 0.55 - age * 0.25);
            context.fillStyle = "rgba(234, 244, 242, " + fade + ")";
            context.beginPath();
            for (let puff = 0; puff < 4; puff++) {
                const puffX = x + wildlife.direction * 18 * size + (puff - 1.5) * 3 * size;
                const puffY = waterY - 6 * size - rise - (puff % 2) * 4 * size;
                context.moveTo(puffX + 3 * size, puffY);
                context.arc(puffX, puffY, (2 + age) * size, 0, Math.PI * 2);
            }
            context.fill();
        }

        clipAboveWater(waterY + 1);
        context.translate(x, waterY + (1 - up) * 30 * size + 2 * size);
        context.scale(size * 0.85 * wildlife.direction, size * 0.85);
        context.fillStyle = "rgba(8, 14, 16, 0.92)";
        context.beginPath();
        context.ellipse(0, 0, 32, 9, 0, 0, Math.PI * 2);
        context.fill();
        // The tall back fin.
        context.beginPath();
        context.moveTo(-8, -7);
        context.quadraticCurveTo(-3, -18, -1, -30);
        context.quadraticCurveTo(3, -16, 6, -7);
        context.closePath();
        context.fill();
        // The white patch behind the eye, and the grey saddle behind the fin.
        context.fillStyle = "rgba(234, 244, 242, 0.85)";
        context.beginPath();
        context.ellipse(19, -3.5, 5.5, 2, -0.15, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = "rgba(143, 173, 176, 0.45)";
        context.beginPath();
        context.ellipse(-12, -6, 6, 2, 0, 0, Math.PI * 2);
        context.fill();
        context.restore();

        paintFarRings(x, waterY, (age * 0.8) % 2.5, size, 0.25);
    }

    const WILDLIFE_PAINTERS = {
        bird: paintFlyingBird,
        seagulls: paintSeagulls,
        jumping_fish: paintFarJumpingFish,
        loon: paintLoon,
        lake_monster: paintLakeMonster,
        dolphins: paintDolphins,
        orca: paintOrca
    };

    function paintWildlife(horizonY, now) {
        if (!wildlife) {
            return;
        }
        const painter = WILDLIFE_PAINTERS[wildlife.kind];
        const age = (now - wildlife.startedAt) / 1000;
        if (painter) {
            painter(horizonY, age, wildlifeSize());
        } else {
            // Each place's own animals (js/ui/venue-scenery.js), drawn a
            // little smaller, as they were sketched.
            VenueScenery.paintAnimal(context, sceneryGeometry(horizonY), look.scene, look, wildlife.kind,
                Math.min(1, age / wildlife.duration), wildlifeSize() * 0.75);
        }
        context.globalAlpha = 1;
    }

    // ---- Tapping things in the picture ---------------------------------
    //
    // Each place has one thing you can tap, just for fun (Angel,
    // 2026-10-14): the turtles, the lighthouse, the palm frond... The tap
    // has to land on it; anywhere else on the picture does nothing.

    let lastHorizonY = null;

    function currentToy() {
        return tapSettings && look.scene ? VenueScenery.toyAt(look.scene) : null;
    }

    function toyTapState(toy) {
        if (!sceneToyTaps[toy]) {
            sceneToyTaps[toy] = createSceneTapState();
        }
        return sceneToyTaps[toy];
    }

    // What the toy here is doing right now, or null when this place has
    // none (or this scene takes no taps).
    function currentToyPose(now) {
        const toy = currentToy();
        if (!toy || !tapSettings[toy]) {
            return null;
        }
        return sceneToyPoseAt(toyTapState(toy), now, tapSettings[toy]);
    }

    function isOnToy(event) {
        if (!currentToy() || lastHorizonY === null) {
            return false;
        }
        const seconds = performance.now() / 1000 + seed;
        const box = VenueScenery.toyBox(sceneryGeometry(lastHorizonY), look.scene, look, seconds, wildlifeSize() * 0.75);
        if (!box) {
            return false;
        }
        // Some are small on a phone, so the box is grown to at least a
        // fingertip.
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const padX = Math.max(6, (44 - (box.right - box.left)) / 2);
        const padY = Math.max(6, (44 - (box.bottom - box.top)) / 2);
        return x >= box.left - padX && x <= box.right + padX && y >= box.top - padY && y <= box.bottom + padY;
    }

    function playToySounds(list, payoffMs) {
        list.forEach(function (sound) {
            window.setTimeout(function () {
                playSceneSound(sound[0], { pitchSteps: sound[1] || 0 });
            }, (sound[2] || 0) * payoffMs);
        });
    }

    function onScenePointerDown(event) {
        const toy = currentToy();
        // Not the turtles while they are already sliding off on their own.
        if (!toy || (toy === "turtles" && wildlife && wildlife.kind === "turtles") || !isOnToy(event)) {
            return;
        }
        const now = performance.now();
        const tap = tapSceneToy(toyTapState(toy), now, tapSettings[toy]);
        sceneToyTaps[toy] = tap.state;
        if (tap.result === "leave") {
            playToySounds(VenueScenery.toySounds(look.scene, "leave"), tapSettings[toy].leaveMs);
        } else if (tap.result === "wiggle") {
            // A tap's sounds are spread over the tap's own reaction.
            playToySounds(VenueScenery.toySounds(look.scene, String(tap.taps)), tapSettings[toy].wiggleMs);
        }
        requestPaint();
    }

    // On a computer, a hand pointer over the toy hints it does something.
    function onScenePointerMove(event) {
        const wantHand = event.pointerType === "mouse" && isOnToy(event);
        canvas.style.cursor = wantHand ? "pointer" : "";
    }

    // ---- The loop -------------------------------------------------------

    function paint(now) {
        if (!canvas.isConnected) {
            stop();
            return;
        }
        fitToSize();
        stageHeight = Math.max(height * 0.45, height - coveredAtBottom);
        const water = sceneWaterFor(look);
        const horizonY = Math.round(stageHeight * water.horizon);
        const seconds = still ? seed : now / 1000 + seed;

        lastHorizonY = horizonY;
        const toyPose = currentToyPose(now);
        paintBackground(horizonY, water, toyPose);
        paintClouds(horizonY, seconds);
        paintWater(horizonY, water, seconds);
        if (look.scene) {
            const geometry = sceneryGeometry(horizonY);
            VenueScenery.paintAmbient(context, geometry, look.scene, look, seconds, toyPose);
            // Turtles on a log slide off while the "turtles" animal plays
            // (the rest of the time they are part of the background). Being
            // tapped beats that: they don't slide off a log they left.
            const turtlesTapped = toyPose !== null && toyPose.phase !== "rest" && VenueScenery.toyAt(look.scene) === "turtles";
            if (wildlife && wildlife.kind === "turtles" && !turtlesTapped) {
                VenueScenery.paintTurtles(context, geometry, look.scene, look, wildlifeSize() * 0.75,
                    Math.min(1, (now - wildlife.startedAt) / 1000 / wildlife.duration));
            }
        }
        if (wildlifeSettings) {
            updateWildlife(now);
            paintWildlife(horizonY, now);
        }
        const rock = boatRock(seconds);
        paintNearThings(rock);
        if (toyPose) {
            // A toy riding on your boat rocks with it.
            const onBoat = rock !== 0 && VenueScenery.toyAt(look.scene) === SCENE_TAP_BOAT_TOY;
            if (onBoat) context.translate(0, rock);
            VenueScenery.paintToy(context, sceneryGeometry(horizonY), look.scene, look, seconds, wildlifeSize() * 0.75, toyPose);
            if (onBoat) context.translate(0, -rock);
        }
        paintAction(horizonY, seconds, still ? actionStartedAt + 5000 : now);
        paintWeatherOverWater(horizonY, seconds);
    }

    // ---- Keeping the frame rate up ----------------------------------------
    //
    // Almost all the work of the water is the browser filling in pixels, so
    // the number of pixels is what decides the frame rate. The scene watches
    // how long frames are really taking; if they stay slow for two checks in
    // a row (a phone or computer that is struggling), it paints a little less
    // sharp - one step at a time, down to one pixel per page pixel. That is
    // about half the pixels of the sharpest step, and the soft water looks
    // much the same. A fast device never steps down at all.
    const FRAME_CHECK_LENGTH = 60;   // frames per check, about a second
    const SLOW_FRAME_MS = 22;        // slower than this on average is struggling
    const LONG_FRAME_MS = 26;        // a frame this long is a visible stutter
    const LONG_FRAME_SHARE = 0.08;   // stuttering on more than 1 frame in 12 is struggling too
    const SETTLE_MS = 1500;          // ignore the first moments after starting
    let frameCheck = null;

    function resetFrameCheck(now) {
        frameCheck = { startedAt: null, frames: 0, longFrames: 0, slowChecks: 0, lastAt: null, settleUntil: now + SETTLE_MS };
    }
    resetFrameCheck(performance.now());

    function watchFrameRate(now) {
        if (still || sceneSharpness.step >= SCENE_SHARPNESS_STEPS.length - 1 || now < frameCheck.settleUntil) {
            return;
        }
        // A long gap means the game was hidden or paused, not slow: start
        // the check again rather than count it.
        if (frameCheck.lastAt !== null && now - frameCheck.lastAt > 250) {
            frameCheck.startedAt = null;
        }
        const sinceLast = frameCheck.lastAt === null ? 0 : now - frameCheck.lastAt;
        frameCheck.lastAt = now;
        if (frameCheck.startedAt === null) {
            frameCheck.startedAt = now;
            frameCheck.frames = 0;
            frameCheck.longFrames = 0;
            return;
        }
        frameCheck.frames += 1;
        if (sinceLast > LONG_FRAME_MS) {
            frameCheck.longFrames += 1;
        }
        if (frameCheck.frames < FRAME_CHECK_LENGTH) {
            return;
        }
        const averageMs = (now - frameCheck.startedAt) / frameCheck.frames;
        const struggling = averageMs > SLOW_FRAME_MS
            || frameCheck.longFrames / frameCheck.frames > LONG_FRAME_SHARE;
        frameCheck.slowChecks = struggling ? frameCheck.slowChecks + 1 : 0;
        frameCheck.startedAt = now;
        frameCheck.frames = 0;
        frameCheck.longFrames = 0;
        if (frameCheck.slowChecks >= 2) {
            sceneSharpness.step += 1;
            frameCheck.slowChecks = 0;
            // Give the new size a moment before judging it.
            frameCheck.settleUntil = now + SETTLE_MS;
        }
    }

    function onFrame(now) {
        frameHandle = null;
        if (!running) {
            return;
        }
        if (!document.hidden) {
            watchFrameRate(now);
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
            resetFrameCheck(performance.now());
            if (resizeWatcher) {
                resizeWatcher.observe(canvas);
            }
            // A still scene still needs one fresh paint when it is resized,
            // and every scene repaints the moment the game is shown again.
            window.addEventListener("resize", requestPaint);
            document.addEventListener("visibilitychange", requestPaint);
            if (tapSettings) {
                canvas.addEventListener("pointerdown", onScenePointerDown);
                canvas.addEventListener("pointermove", onScenePointerMove);
            }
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
        canvas.removeEventListener("pointerdown", onScenePointerDown);
        canvas.removeEventListener("pointermove", onScenePointerMove);
        if (frameHandle !== null) {
            window.cancelAnimationFrame(frameHandle);
            frameHandle = null;
        }
    }

    return {
        setLook: function (newLook) {
            look = Object.assign({}, look, newLook);
            if (look.gear && look.gear !== rodArtGear) {
                rodArtGear = look.gear;
                rodArt = makeRodArt(look.gear);
            }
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
        // Plays one background animal straight away, whatever the place
        // (for the Developer tools). Does nothing in a still scene.
        showWildlife: function (kind) {
            if (wildlifeSettings) {
                startWildlife(kind, performance.now());
                requestPaint();
            }
        },
        start: start,
        stop: stop
    };
}
