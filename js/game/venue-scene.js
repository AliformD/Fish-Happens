// ---------------------------------------------------------------------------
// venue-scene.js
// The names a place's "scene" entry in data/locations.json can use (Angel,
// 2026-10-12: make every venue look like its real place). js/ui/venue-scenery.js
// draws each of these; this list is here, outside the screen code, so the
// content check can tell you about a misspelt block before you play.
//
// A scene looks like this (Cypress Creek's, shortened):
//
//   "scene": {
//     "horizon": 0.5,                        where the far bank meets the water,
//                                            as a share of the picture's height
//     "water": { "top": "#4f8c7a", "low": "#1a4038", "flow": 0.5 },
//                                            colour far off, colour close up,
//                                            and how fast the current runs
//     "far":  [ ["treeline", { "style": "liveoak", "height": 0.15 }], ... ],
//     "near": [ ["ledge", {}], ["pricklypear", { "x": 0.1 }] ],
//     "ambient": { "day": "dragonflies", "night": "fireflies" },
//     "tap": "turtles"                       the thing you can tap here, just
//                                            for fun (js/game/scene-taps.js)
//   }
//
// "far" blocks are painted once behind the water, "near" ones once in front
// of it, and "ambient" is one small thing that moves all the time, picked by
// time of day. A place with no scene keeps the plain look of its tier. The
// animals that live at a place are listed separately, in the wildlife block
// of game_config.json ("places").
// ---------------------------------------------------------------------------

const VENUE_SCENE_BLOCKS = {
    far: ["treeline", "bank", "hills", "mountains", "reach", "bluff", "sandbar", "knees", "log", "pyramids",
        "stilthouse", "mist", "lighthouse", "oilrigs", "boulders", "baobab", "skyline", "bridge", "cranes",
        "breakwater", "jetty", "marker", "volcano", "riverlight",
        "cottages", "shimmer", "pilings", "desert", "nilebank"],
    near: ["branch", "oakbranch", "ledge", "pricklypear", "reeds", "grass", "papyrus", "lilypads", "jungleleaves", "rocks",
        "sand", "boulder", "tetrapods", "blackrocks", "boatrail", "frond", "wharf", "pohutukawa"],
    ambient: ["fireflies", "dragonflies", "debris", "mistdrift", "felucca", "dhow", "canoe", "freighter",
        "ferry", "beam", "citylights", "spray", "buoy"]
};

// The kinds of tree a "treeline" (or a river bank's "reach") can have.
const VENUE_TREE_STYLES = ["cypress", "liveoak", "juniper", "round", "jungle", "palms", "mangrove", "dunes"];

// Near blocks that sit on the water rather than the land, so they are still
// there when you are out in a boat (you can drift up to lily pads, but you
// left the rocks, the sand and the grass behind on the shore).
const VENUE_SCENE_AFLOAT = ["lilypads"];

/**
 * The scene as it looks from out in a boat (Angel, 2026-10-14), from one
 * side of it (view: "bow" by default; see BOAT_VIEWS in world.js): the far side
 * stays, the shore pieces at your feet and the branches over your head are
 * left behind, and your own boat is drawn in their place (a "boat" near
 * piece with its look from boats.json - js/ui/boat-deck.js draws it, and
 * any boat look it doesn't know gets a plain hull). A tap toy that lived on
 * a piece that's gone becomes the boat's own toy (SCENE_TAP_BOAT_TOY).
 * Returns the scene untouched on the shore (boatLook null) or when there is
 * no scene, and a new object otherwise - the saved data is never changed.
 */
function sceneFromBoat(scene, boatLook, view) {
    if (!scene || typeof scene !== "object" || !boatLook) {
        return scene;
    }
    const side = view || "bow";
    const near = (Array.isArray(scene.near) ? scene.near : [])
        .filter(block => side === "bow" && Array.isArray(block) && VENUE_SCENE_AFLOAT.indexOf(block[0]) !== -1);
    near.push(["boat", { look: String(boatLook), view: side }]);
    const standsOn = typeof SCENE_TAP_TOY_STANDS_ON === "object" ? SCENE_TAP_TOY_STANDS_ON[scene.tap] : undefined;
    const toyLeftBehind = side !== "bow" || (standsOn !== undefined && !near.some(block => block[0] === standsOn));
    const afloat = Object.assign({}, scene, {
        near: near,
        boat: String(boatLook),
        boatView: side,
        tap: toyLeftBehind ? SCENE_TAP_BOAT_TOY : scene.tap
    });
    // Off the sides of the boat the place's far side has swung round: what
    // was ahead is now off to one edge (farShift, a share of the width, the
    // way it slides), fading into open water. Off the back there is only
    // open water and the sky.
    if (side === "port") afloat.farShift = 0.82;
    if (side === "starboard") afloat.farShift = -0.82;
    if (side === "stern") {
        afloat.far = [];
        delete afloat.turtles;
    }
    return afloat;
}

/**
 * Everything wrong with one location's scene, as a list of
 * { path, problem } - empty when it is fine or there is no scene. Used by
 * the content check; the game itself just skips anything it can't draw.
 */
function findVenueSceneProblems(scene) {
    const problems = [];
    if (scene === undefined) {
        return problems;
    }
    if (scene === null || typeof scene !== "object" || Array.isArray(scene)) {
        problems.push({ path: "", problem: "This needs to be a block inside curly brackets." });
        return problems;
    }
    if (scene.horizon !== undefined && !(typeof scene.horizon === "number" && scene.horizon > 0.2 && scene.horizon < 0.8)) {
        problems.push({ path: "horizon", problem: "This needs to be a number between 0.2 and 0.8 (a share of the picture's height)." });
    }
    if (scene.water !== undefined) {
        const water = scene.water;
        if (!water || typeof water !== "object") {
            problems.push({ path: "water", problem: "This needs to be a block inside curly brackets." });
        } else {
            for (const colourName of ["top", "low"]) {
                if (water[colourName] !== undefined && !/^#[0-9a-fA-F]{6}$/.test(String(water[colourName]))) {
                    problems.push({ path: "water." + colourName, problem: "This needs to be a colour written like \"#4f8c7a\"." });
                }
            }
        }
    }
    for (const layer of ["far", "near"]) {
        if (scene[layer] === undefined) {
            continue;
        }
        if (!Array.isArray(scene[layer])) {
            problems.push({ path: layer, problem: "This needs to be a list in square brackets." });
            continue;
        }
        scene[layer].forEach(function (block, index) {
            const path = layer + "[" + index + "]";
            if (!Array.isArray(block) || typeof block[0] !== "string") {
                problems.push({ path: path, problem: "Each block is written as [\"name\", { settings }]." });
                return;
            }
            if (VENUE_SCENE_BLOCKS[layer].indexOf(block[0]) === -1) {
                problems.push({ path: path, problem: "\"" + block[0] + "\" is not a " + layer + " block the game can draw, so it is skipped."
                    + " The " + layer + " blocks are: " + VENUE_SCENE_BLOCKS[layer].join(", ") + "." });
                return;
            }
            const style = block[1] && block[1].style;
            if ((block[0] === "treeline" || block[0] === "reach") && VENUE_TREE_STYLES.indexOf(style) === -1) {
                problems.push({ path: path + ".style", problem: "\"" + style + "\" is not a kind of tree the game can draw."
                    + " The kinds are: " + VENUE_TREE_STYLES.join(", ") + "." });
            }
        });
    }
    if (scene.ambient !== undefined) {
        if (!scene.ambient || typeof scene.ambient !== "object" || Array.isArray(scene.ambient)) {
            problems.push({ path: "ambient", problem: "This needs to be a block like { \"day\": \"debris\", \"night\": \"fireflies\" }." });
        } else {
            for (const timeOfDay of Object.keys(scene.ambient)) {
                if (VENUE_SCENE_BLOCKS.ambient.indexOf(scene.ambient[timeOfDay]) === -1) {
                    problems.push({ path: "ambient." + timeOfDay, problem: "\"" + scene.ambient[timeOfDay] + "\" is not something the game can draw."
                        + " The choices are: " + VENUE_SCENE_BLOCKS.ambient.join(", ") + "." });
                }
            }
        }
    }
    const tapProblem = typeof findSceneTapProblem === "function" ? findSceneTapProblem(scene.tap) : null;
    if (tapProblem) {
        problems.push({ path: "tap", problem: tapProblem });
    }
    return problems;
}
