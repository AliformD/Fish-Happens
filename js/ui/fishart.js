// ---------------------------------------------------------------------------
// fishart.js
// Family-specific fish art for the Journal, drawn in SVG. A catfish has
// whiskers and a flat head. A gar has a beak. An eel is a ribbon. The shape
// says what KIND of fish it is before you read the name. (Design spec 14,
// item 6b, "Decision A".)
//
// ONLY EVER SHOWN FOR A CAUGHT FISH. This is deliberate, not an oversight:
// catching is what earns identification everywhere else in the game too -
// an uncaught species is "?????" in the Journal, and drawing its real family
// anatomy before that would give the game away for free. An uncaught entry
// keeps the old family-blind silhouette from silhouette.js - only a caught
// one gets real fish art.
//
// Body plans came from a design prototype (docs/prototypes/fishart.js),
// picked in "Decision A" after the designer felt a single generic shape
// did not feel like catching anything in particular. Colour and pattern
// there were hand-picked per demo fish; here they are derived from the
// fish's own id the same way silhouette.js derives body proportions, so
// every one of however many species end up in the fish files gets a stable,
// distinct look with nobody drawing them by hand.
//
// catchable.look (Angel, 2026-10-12) makes a fish look like the real thing:
// its own body shape, colours, pattern and marks such as a redear's red ear
// edge, written in the fish's own file. Anything a look leaves out is still
// picked from the id, so a brand new fish with no look still gets drawn.
//
// catchable.artwork is the escape hatch: set it to an image path and that
// image is used instead of anything below, with no other code to change.
// ---------------------------------------------------------------------------

// Each family describes its own anatomy: body outline, fins, and extras
// like barbels. Everything is drawn on a 200 x 100 canvas facing right.
const FISH_BODY_PLANS = {
    catfish: {
        body: "M172,50 C168,34 140,26 108,27 C74,28 44,34 30,44 C24,47 24,53 30,56 C44,66 74,72 108,73 C140,74 168,66 172,50 Z",
        head: "M172,50 C170,40 160,33 146,30 C150,40 150,60 146,70 C160,67 170,60 172,50 Z",
        dorsal: "M96,28 L100,10 L128,26 Z",
        adipose: "M52,32 L60,22 L70,32 Z",
        anal: "M86,73 L92,88 L120,74 Z",
        tail: "M30,50 L6,26 L16,50 L6,74 Z",
        pectoral: "M138,62 L140,84 L162,66 Z",
        barbels: ["M170,42 C182,34 190,28 196,20", "M172,46 C184,42 192,38 198,32",
                  "M170,58 C182,66 190,72 196,80", "M172,54 C184,58 192,62 198,68"],
        eyeAt: [156, 42]
    },
    bass: {
        body: "M176,50 C170,30 142,18 106,18 C68,18 38,30 26,50 C38,70 68,82 106,82 C142,82 170,70 176,50 Z",
        dorsalSpiny: "M118,20 L114,2 L104,16 L96,2 L90,16 L82,4 L78,22 Z",
        dorsalSoft: "M78,22 L66,8 L48,26 Z",
        anal: "M78,80 L74,96 L104,82 Z",
        tail: "M26,50 L2,24 L12,50 L2,76 Z",
        pectoral: "M140,60 L142,82 L164,64 Z",
        mouth: "M176,50 L158,60",
        eyeAt: [160, 40]
    },
    gar: {
        body: "M150,50 C146,40 120,34 88,35 C56,36 34,42 26,48 C22,50 22,50 26,52 C34,58 56,64 88,65 C120,66 146,60 150,50 Z",
        beak: "M150,46 L198,48 L198,52 L150,54 Z",
        dorsal: "M46,36 L50,18 L74,34 Z",
        anal: "M46,64 L50,82 L74,66 Z",
        tail: "M26,50 L4,30 L12,50 L4,70 Z",
        eyeAt: [142, 44]
    },
    eel: {
        body: "M180,50 C176,42 160,38 130,40 C96,42 64,48 38,52 C26,54 20,52 14,50 C20,48 26,46 38,48 C64,52 96,58 130,60 C160,62 176,58 180,50 Z",
        ribbonFin: "M150,40 C120,30 80,36 40,44 C70,42 110,38 150,44 Z",
        eyeAt: [170, 46]
    },
    flatfish: {
        body: "M170,50 C160,20 120,10 86,14 C48,18 24,34 20,50 C24,66 48,82 86,86 C120,90 160,80 170,50 Z",
        frill: "M170,50 C150,16 100,8 60,16 C96,18 140,26 166,46 Z",
        frill2: "M170,50 C150,84 100,92 60,84 C96,82 140,74 166,54 Z",
        tail: "M20,50 L4,34 L10,50 L4,66 Z",
        eyeAt: [150, 34], secondEyeAt: [134, 44]
    },
    carp: {
        body: "M172,50 C166,28 138,16 102,16 C64,16 34,28 24,50 C34,72 64,84 102,84 C138,84 166,72 172,50 Z",
        dorsal: "M120,18 L114,2 L54,18 L60,30 Z",
        anal: "M70,82 L66,96 L92,84 Z",
        tail: "M24,50 L2,22 L12,50 L2,78 Z",
        pectoral: "M138,62 L140,84 L162,66 Z",
        barbels: ["M170,44 C180,38 186,34 192,30", "M170,56 C180,62 186,66 192,70"],
        eyeAt: [156, 40]
    },
    pike: {
        body: "M164,50 C158,38 130,30 96,31 C62,32 34,40 24,50 C34,60 62,68 96,69 C130,70 158,62 164,50 Z",
        snout: "M164,50 C172,44 186,44 196,47 L196,53 C186,56 172,56 164,50 Z",
        dorsal: "M44,34 L40,16 L20,36 Z",
        anal: "M44,66 L40,84 L20,64 Z",
        tail: "M24,50 L2,28 L10,50 L2,72 Z",
        eyeAt: [156, 44]
    },
    panfish: {
        body: "M166,50 C160,24 132,10 100,12 C64,14 36,30 30,50 C36,70 64,86 100,88 C132,90 160,76 166,50 Z",
        dorsalSpiny: "M118,14 L112,0 L102,12 L94,0 L86,14 L74,4 L70,24 Z",
        dorsalSoft: "M70,24 L56,12 L44,32 Z",
        anal: "M74,84 L70,98 L98,86 Z",
        tail: "M30,50 L8,26 L18,50 L8,74 Z",
        pectoral: "M132,60 L134,84 L156,64 Z",
        eyeAt: [150, 38]
    },

    // ---- Added 2026-10-12 (Angel: "some fish don't feel like what they
    // should be"). Before these, 270 of the 326 fish had no plan of their own
    // and were all drawn as a sunfish - a Tiger Shark included.
    shark: {
        body: "M188,52 C180,40 146,32 104,33 C70,34 44,42 30,50 C44,57 70,63 104,65 C146,67 178,62 188,52 Z",
        dorsal: "M112,34 L98,8 L90,10 L84,36 Z",
        dorsal2: "M56,43 L52,34 L44,46 Z",
        anal: "M60,58 L56,66 L48,57 Z",
        tail: "M32,50 L6,12 L14,42 L18,50 L8,70 Z",
        pectoral: "M136,62 L116,90 L108,88 L120,63 Z",
        gills: ["M152,45 L150,58", "M146,45 L144,59", "M140,46 L138,60"],
        mouth: "M176,59 C170,61 164,61 158,60",
        eyeAt: [168, 47]
    },
    ray: {
        // Seen from above, the way you'd see one gliding over sand.
        body: "M160,50 C150,40 122,12 104,6 C96,10 76,36 64,50 C76,64 96,90 104,94 C122,88 150,60 160,50 Z",
        tail: "M68,49 L2,49 L2,51 L68,51 Z",
        dorsal: "M66,46 L54,50 L66,54 Z",
        eyeAt: [134, 43], secondEyeAt: [134, 57], eyeSize: 3.5
    },
    snapper: {
        body: "M180,52 C174,28 142,14 106,15 C70,16 42,30 34,50 C42,68 70,82 106,84 C142,84 174,72 180,52 Z",
        dorsalSpiny: "M140,18 L132,4 L120,14 L112,2 L100,14 L92,4 L84,17 Z",
        dorsalSoft: "M84,17 L74,6 L58,28 Z",
        anal: "M86,82 L82,96 L62,84 Z",
        tail: "M36,50 L8,16 L18,24 L24,50 L18,76 L8,84 Z",
        pectoral: "M142,60 L144,80 L164,64 Z",
        mouth: "M180,52 L166,58",
        eyeAt: [160, 40]
    },
    grouper: {
        body: "M182,54 C178,30 148,18 108,18 C70,18 40,30 32,50 C40,70 70,84 108,84 C148,84 178,76 182,54 Z",
        dorsalSpiny: "M140,20 L134,8 L124,18 L118,6 L108,18 L100,8 L94,20 L86,10 L80,22 Z",
        dorsalSoft: "M80,22 L66,12 L52,32 Z",
        anal: "M80,82 L74,96 L56,82 Z",
        tail: "M34,50 C24,30 14,30 8,34 L8,66 C14,70 24,70 34,50 Z",
        pectoral: "M144,60 C150,74 156,84 164,66 Z",
        mouth: "M182,54 C176,62 168,64 158,62",
        eyeAt: [162, 40]
    },
    trout: {
        body: "M176,50 C168,34 138,26 100,27 C64,28 36,38 26,50 C36,62 64,72 100,73 C138,74 168,66 176,50 Z",
        dorsal: "M110,28 L102,12 L86,28 Z",
        adipose: "M52,36 L58,30 L64,37 Z",
        anal: "M66,70 L60,84 L82,72 Z",
        tail: "M28,50 L4,30 L10,50 L4,70 Z",
        pectoral: "M140,60 L138,76 L156,64 Z",
        mouth: "M176,50 L160,55",
        eyeAt: [160, 44]
    },
    perch: {
        body: "M178,50 C170,32 140,24 104,25 C66,26 38,36 26,50 C38,64 66,74 104,75 C140,76 170,68 178,50 Z",
        dorsalSpiny: "M130,27 L126,10 L118,24 L112,8 L104,24 L98,10 L92,28 Z",
        dorsalSoft: "M82,28 L74,12 L56,32 Z",
        anal: "M72,74 L66,88 L92,76 Z",
        tail: "M28,50 L4,28 L10,50 L4,72 Z",
        pectoral: "M140,60 L140,78 L158,64 Z",
        mouth: "M178,50 L160,57",
        eyeAt: [160, 42], eyeSize: 6.5
    },
    tuna: {
        body: "M182,50 C170,30 138,22 102,24 C70,26 50,36 36,50 C50,64 70,74 102,76 C138,78 170,70 182,50 Z",
        dorsal: "M128,26 L118,10 L100,26 Z",
        dorsal2: "M80,28 L72,14 L64,32 Z",
        anal: "M80,72 L72,86 L64,68 Z",
        finlets: "M58,36 L56,31 L52,38 Z M50,40 L48,35 L44,42 Z M58,64 L56,69 L52,62 Z M50,60 L48,65 L44,58 Z",
        tail: "M40,50 L30,44 L14,6 L24,8 L34,42 L34,58 L24,92 L14,94 L30,56 Z",
        pectoral: "M140,54 L114,64 L140,58 Z",
        mouth: "M182,50 L170,54",
        eyeAt: [164, 44]
    },
    billfish: {
        body: "M168,50 C160,34 132,28 100,30 C70,32 48,40 36,50 C48,60 70,68 100,70 C132,72 160,66 168,50 Z",
        bill: "M166,47 L200,49 L200,51 L166,54 Z",
        sail: "M150,32 C140,2 100,0 70,32 Z",
        anal: "M76,68 L68,80 L60,66 Z",
        tail: "M38,50 L14,10 L24,10 L32,46 L32,54 L24,90 L14,90 Z",
        pectoral: "M138,60 L116,74 L138,64 Z",
        eyeAt: [156, 46]
    },
    cichlid: {
        body: "M172,54 C166,28 136,16 102,18 C68,20 42,34 36,52 C42,70 68,84 102,84 C136,84 166,76 172,54 Z",
        dorsal: "M148,24 C120,8 80,6 50,18 L40,34 C60,20 100,18 148,26 Z",
        anal: "M100,82 C80,92 60,94 44,76 L60,80 Z",
        tail: "M38,52 C26,36 14,34 8,38 L8,68 C14,72 26,68 38,52 Z",
        pectoral: "M138,62 L140,80 L158,66 Z",
        mouth: "M172,54 C166,60 162,60 158,58",
        eyeAt: [154, 42]
    },
    sturgeon: {
        body: "M168,50 C160,38 130,32 96,34 C64,36 40,42 26,46 C40,56 64,62 96,64 C130,66 160,60 168,50 Z",
        snout: "M166,47 L196,52 L166,57 Z",
        dorsal: "M52,40 L44,30 L36,44 Z",
        anal: "M56,58 L50,66 L44,57 Z",
        tail: "M28,46 L2,24 L10,48 L20,52 L6,62 Z",
        pectoral: "M140,58 L128,72 L146,60 Z",
        plates: "M150,37 l3,-3 l3,3 l-3,3 Z M134,35 l3,-3 l3,3 l-3,3 Z M118,34 l3,-3 l3,3 l-3,3 Z M102,34 l3,-3 l3,3 l-3,3 Z M86,35 l3,-3 l3,3 l-3,3 Z M70,37 l3,-3 l3,3 l-3,3 Z",
        barbels: ["M172,57 L173,64", "M178,56 L179,63"],
        eyeAt: [158, 46], eyeSize: 4
    },
    paddlefish: {
        body: "M166,52 C158,38 128,32 96,34 C64,36 40,42 26,46 C40,56 64,62 96,64 C128,66 158,64 166,52 Z",
        snout: "M164,48 C176,44 190,42 198,44 C200,48 200,54 198,56 C190,58 176,56 164,56 Z",
        dorsal: "M54,40 L44,28 L36,44 Z",
        anal: "M58,58 L50,68 L44,57 Z",
        tail: "M28,46 L4,22 L12,48 L18,52 L6,66 Z",
        pectoral: "M138,58 L126,72 L144,60 Z",
        mouth: "M166,56 C158,62 148,62 140,58",
        eyeAt: [158, 48], eyeSize: 3.5
    },
    drum: {
        body: "M178,56 C176,40 150,16 108,16 C70,18 40,32 30,52 C40,68 70,80 108,80 C150,80 176,70 178,56 Z",
        dorsalSpiny: "M130,18 L124,6 L114,18 L108,6 L98,18 Z",
        dorsalSoft: "M98,18 L60,22 L46,36 L60,30 Z",
        anal: "M80,78 L76,92 L60,78 Z",
        tail: "M32,52 L8,30 L14,52 L8,74 Z",
        pectoral: "M140,60 L142,78 L160,64 Z",
        mouth: "M176,62 L164,64",
        eyeAt: [158, 44]
    },
    barracuda: {
        body: "M182,50 C170,40 140,36 100,37 C64,38 40,44 28,50 C40,56 64,62 100,63 C140,64 170,60 182,50 Z",
        jaw: "M180,48 L198,50 L180,54 Z",
        dorsal: "M120,38 L112,24 L104,38 Z",
        dorsal2: "M70,40 L62,28 L56,42 Z",
        anal: "M70,60 L62,72 L56,58 Z",
        tail: "M30,50 L8,28 L16,50 L8,72 Z",
        pectoral: "M146,56 L134,66 L150,58 Z",
        mouth: "M190,51 L160,52",
        eyeAt: [166, 46]
    },
    minnow: {
        body: "M176,50 C168,36 140,30 104,31 C70,32 44,40 32,50 C44,60 70,68 104,69 C140,70 168,64 176,50 Z",
        dorsal: "M112,32 L104,16 L90,32 Z",
        anal: "M80,66 L74,80 L64,66 Z",
        tail: "M34,50 L10,28 L18,50 L10,72 Z",
        pectoral: "M144,58 L142,72 L158,62 Z",
        mouth: "M176,50 L166,53",
        eyeAt: [162, 46], eyeSize: 6
    },
    cod: {
        body: "M178,52 C172,34 142,26 106,27 C70,28 44,38 30,50 C44,62 70,72 106,73 C142,74 172,68 178,52 Z",
        dorsal: "M136,28 L128,14 L116,28 Z",
        dorsal2: "M110,28 L100,14 L88,28 Z",
        dorsal3: "M80,30 L72,18 L62,34 Z",
        anal: "M100,72 L94,84 L80,72 Z",
        tail: "M32,50 L12,34 L16,50 L12,66 Z",
        pectoral: "M144,60 L142,76 L160,64 Z",
        barbels: ["M168,63 L170,72"],
        mouth: "M178,52 L166,58",
        eyeAt: [160, 42]
    },
    angler: {
        body: "M186,56 C186,30 150,18 110,24 C76,30 56,44 44,54 C56,66 80,76 112,78 C152,80 186,76 186,56 Z",
        dorsal: "M90,30 L82,20 L72,36 Z",
        tail: "M46,54 L18,40 L22,54 L18,70 Z",
        pectoral: "M126,68 C132,84 146,88 150,72 Z",
        lure: "M160,24 C164,10 176,6 184,10",
        lureAt: [184, 11],
        mouth: "M186,56 C176,66 160,68 150,64",
        eyeAt: [160, 34]
    },
    ribbon: {
        body: "M184,50 C178,44 160,42 130,43 C96,44 60,47 20,49 C14,50 8,50 2,50 C8,50 14,50 20,51 C60,53 96,56 130,57 C160,58 178,56 184,50 Z",
        ribbonFin: "M160,43 C120,36 70,40 20,48 C70,44 120,42 160,46 Z",
        mouth: "M184,50 L172,53",
        eyeAt: [172, 47], eyeSize: 4
    },
    dory: {
        body: "M172,52 C168,20 136,8 104,10 C72,12 44,26 38,50 C44,74 72,90 104,90 C136,92 168,82 172,52 Z",
        dorsalSpiny: "M128,12 L120,0 L114,12 L104,0 L100,12 L90,2 L86,14 Z",
        dorsalSoft: "M86,14 L60,18 L44,36 Z",
        anal: "M88,88 L60,84 L46,68 Z",
        tail: "M40,50 L22,38 L24,50 L22,62 Z",
        pectoral: "M140,58 L140,74 L156,62 Z",
        mouth: "M172,52 C168,60 164,62 160,60",
        eyeAt: [152, 36]
    },
    trigger: {
        body: "M174,54 C170,34 150,16 116,14 C84,14 58,30 44,50 C58,72 84,86 116,86 C150,84 170,72 174,54 Z",
        dorsalSpiny: "M132,16 L128,2 L120,16 Z",
        dorsalSoft: "M100,16 C80,14 60,22 48,36 L62,30 Z",
        anal: "M100,84 C80,86 60,78 48,64 L62,70 Z",
        tail: "M46,50 L26,36 L30,50 L26,64 Z",
        pectoral: "M142,58 L142,72 L156,62 Z",
        mouth: "M174,54 L168,56",
        eyeAt: [146, 36]
    }
};

// Which body plan each family uses when a fish has no "look.shape" of its
// own. A family missing from this list falls back to the panfish plan, the
// same way an unknown family always has - so new content never breaks.
const FAMILY_SHAPES = {
    catfish: "catfish", bass: "bass", carp: "carp", cyprinid: "carp", pike: "pike", primitive: "pike",
    gar: "gar", needlefish: "gar", halfbeak: "gar",
    eel: "eel", cusk_eel: "eel", kingklip: "eel",
    flatfish: "flatfish",
    panfish: "panfish", cardinalfish: "panfish", seaperch: "panfish", butterfish: "panfish",
    leaffish: "panfish", tripletail: "panfish",
    shark: "shark", deepsea_shark: "shark", houndshark: "shark",
    stingray: "ray",
    snapper: "snapper", porgy: "snapper", characin: "snapper", trumpeter: "snapper", warehou: "snapper",
    grunter: "snapper", emperor: "snapper", alfonsino: "snapper",
    grouper: "grouper", wreckfish: "grouper", rockfish: "grouper", thornyhead: "grouper", armorhead: "grouper",
    trout: "trout", whitefish: "trout", ladyfish: "trout", tarpon: "trout", milkfish: "trout", bonefish: "trout",
    perch: "perch", percid: "perch", walleye: "perch", seabass: "perch", snook: "perch", tilefish: "perch",
    gurnard: "perch", greenling: "perch",
    tuna: "tuna", mackerel: "tuna", jack: "tuna", wahoo: "tuna", kahawai: "tuna", bluefish: "tuna",
    dolphinfish: "tuna",
    billfish: "billfish",
    cichlid: "cichlid", mbuna: "cichlid", wrasse: "cichlid",
    sturgeon: "sturgeon",
    drum: "drum",
    barracuda: "barracuda", snake_mackerel: "barracuda", cobia: "barracuda",
    baitfish: "minnow", mullet: "minnow", goby: "minnow", mormyrid: "minnow", grubfish: "minnow", greeneye: "minnow",
    cod: "cod", hake: "cod", burbot: "cod", whiting: "cod", sablefish: "cod", morid: "cod", grenadier: "cod",
    anglerfish: "angler",
    hairtail: "ribbon", lancetfish: "ribbon", knifefish: "ribbon",
    dory: "dory", oreo: "dory", roughy: "dory",
    triggerfish: "trigger"
};

// For a fish with no "look" colours, the colour is still picked from its id
// (so every species stays stable and different), but only from a range that
// suits its body plan: sharks come out grey-blue, catfish brown, trout olive,
// instead of a purple shark. [lowest hue, highest hue, lowest sat, highest sat].
const SHAPE_TONES = {
    shark: [195, 220, 6, 18], ray: [25, 45, 14, 30], sturgeon: [25, 45, 8, 20], paddlefish: [195, 215, 8, 18],
    catfish: [25, 50, 14, 32], carp: [35, 50, 30, 50], cod: [30, 50, 12, 26], grouper: [15, 40, 22, 42],
    trout: [70, 100, 18, 34], perch: [45, 65, 30, 50], bass: [75, 105, 25, 45], pike: [75, 105, 25, 45],
    gar: [55, 85, 18, 34], eel: [55, 85, 18, 34], flatfish: [25, 45, 18, 32], drum: [30, 50, 10, 24],
    tuna: [205, 230, 30, 52], billfish: [210, 230, 40, 60], barracuda: [195, 215, 8, 20],
    minnow: [185, 210, 8, 22], ribbon: [195, 210, 4, 14], dory: [35, 55, 14, 30], angler: [20, 40, 20, 36],
    snapper: [350, 375, 35, 60], trigger: [25, 60, 18, 36]
    // panfish and cichlid are not here on purpose: those really do come in every colour.
};

const FISH_ART_PATTERNS = {
    stripes: function (colour) {
        return [36, 44, 52, 60].map(function (y) {
            return { d: "M20," + y + " L184," + (y - 1), w: 3, colour: colour };
        });
    },
    bars: function (colour, span) {
        const bits = [];
        for (let index = 0; index < 6; index++) {
            const x = span[0] + (span[1] - span[0]) * (index + 0.5) / 6;
            bits.push({ d: "M" + x + ",4 L" + (x - 6) + ",96", w: 7, colour: colour });
        }
        return bits;
    },
    spots: function (colour) {
        return [[130, 38], [112, 60], [92, 34], [74, 58], [56, 42], [118, 72], [96, 74], [140, 56]]
            .map(function (p) { return { cx: p[0], cy: p[1], r: 3.8, colour: colour }; });
    },
    small_spots: function (colour) {
        const bits = [];
        for (let index = 0; index < 30; index++) {
            bits.push({ cx: 36 + (index * 37) % 128, cy: 26 + (index * 23) % 44, r: 1.8, colour: colour });
        }
        return bits;
    },
    back_spots: function (colour) {
        const bits = [];
        for (let index = 0; index < 14; index++) {
            bits.push({ cx: 50 + (index * 29) % 104, cy: 22 + (index * 13) % 20, r: 2.4, colour: colour });
        }
        return bits;
    },
    mottle: function (colour) {
        return [[126, 44], [104, 62], [84, 40], [64, 56], [46, 46], [110, 34], [88, 66], [144, 58]]
            .map(function (p) { return { cx: p[0], cy: p[1], r: 8, colour: colour }; });
    },
    squiggles: function (colour) {
        return [30, 39, 48, 57, 66].map(function (y) {
            return { d: "M40," + y + " q8,-5 16,0 t16,0 t16,0 t16,0 t16,0 t16,0 t16,0", w: 2, colour: colour };
        });
    },
    chain: function (colour) {
        const bits = [];
        for (let column = 0; column < 11; column++) {
            for (let row = 0; row < 5; row++) {
                const x = 28 + column * 14, y = 32 + row * 9 + (column % 2) * 4;
                bits.push({ d: "M" + x + "," + (y - 6) + " l7,6 l-7,6 l-7,-6 z", w: 2, colour: colour });
            }
        }
        return bits;
    }
};

// The old id-based roll only ever picked from these three, so a fish with no
// look keeps exactly the pattern it had before.
const ROLLED_PATTERNS = ["stripes", "spots", "mottle"];

/** Which body plan a fish uses: its own look.shape, else its family's. */
function fishShapeName(catchable) {
    const look = catchable.look;
    if (look && typeof look.shape === "string" && FISH_BODY_PLANS[look.shape]) {
        return look.shape;
    }
    if (FISH_BODY_PLANS[catchable.family]) {
        return catchable.family;
    }
    return FAMILY_SHAPES[catchable.family] || "panfish";
}

/**
 * The fish's colours. Anything its "look" names wins; anything it leaves out
 * is picked from its id the same stable way it always was.
 */
function deriveFishColours(catchable, shapeName) {
    const hash = numberFromText(String(catchable.id) + "_colour");
    const tone = SHAPE_TONES[shapeName];

    let hue = valueFromHash(hash, 1, 0, 360);
    let saturation = valueFromHash(hash, 2, 34, 62);
    if (tone) {
        hue = (valueFromHash(hash, 1, tone[0], tone[1]) + 360) % 360;
        saturation = valueFromHash(hash, 2, tone[2], tone[3]);
    }
    const markHue = (hue + 40 + valueFromHash(hash, 3, 0, 90)) % 360;
    const patternRoll = Math.floor(valueFromHash(hash, 4, 0, ROLLED_PATTERNS.length + 1));

    const derived = {
        back:  "hsl(" + hue + ", " + saturation + "%, 22%)",
        side:  "hsl(" + hue + ", " + (saturation * 0.85) + "%, 42%)",
        belly: "hsl(" + ((hue + 20) % 360) + ", " + (saturation * 0.3) + "%, 80%)",
        fins:  "hsl(" + hue + ", " + saturation + "%, 15%)",
        mark:  "hsl(" + markHue + ", " + (saturation * 0.9) + "%, 26%)",
        pattern: patternRoll < ROLLED_PATTERNS.length ? ROLLED_PATTERNS[patternRoll] : null,
        tail: null
    };

    const look = catchable.look;
    if (!look || typeof look !== "object") {
        return derived;
    }
    const given = look.colours || {};
    for (const key of ["back", "side", "belly", "fins", "tail"]) {
        if (typeof given[key] === "string") {
            derived[key] = given[key];
        }
    }
    if (typeof look.pattern === "string") {
        derived.pattern = look.pattern === "none" || !FISH_ART_PATTERNS[look.pattern] ? null : look.pattern;
    }
    if (typeof look.pattern_colour === "string") {
        derived.mark = look.pattern_colour;
    } else if (typeof given.back === "string") {
        // A look with a pattern but no pattern colour: use the fish's own
        // back colour rather than a random one.
        derived.mark = given.back;
    }
    derived.hasLook = true;
    return derived;
}

/** The lowest point of the tail outline - where a white tail tip goes. */
function lowestPointOf(pathText) {
    const numbers = (pathText.match(/-?\d+(\.\d+)?/g) || []).map(Number);
    let best = [10, 70];
    for (let index = 0; index + 1 < numbers.length; index += 2) {
        if (numbers[index + 1] > best[1]) {
            best = [numbers[index], numbers[index + 1]];
        }
    }
    return best;
}

/**
 * Everything one fish is made of, as a plain list of shapes to paint in
 * order. The Journal turns this list into SVG and the livewell tank paints
 * the very same list onto its canvas, so a fish looks the same in both.
 *
 * Each layer is one of { d } (a path), { cx, cy, r } (a circle) or
 * { cx, cy, rx, ry } (an ellipse), with fill / stroke / width / opacity,
 * and clip: true when it must stay inside the body outline.
 */
function buildFishArtParts(catchable) {
    const shapeName = fishShapeName(catchable);
    const plan = FISH_BODY_PLANS[shapeName];
    const colours = deriveFishColours(catchable, shapeName);
    const look = catchable.look && typeof catchable.look === "object" ? catchable.look : {};
    const marks = Array.isArray(look.marks) ? look.marks.filter(m => m && typeof m.type === "string") : [];
    const finEdge = marks.find(m => m.type === "fin_edge");
    const eyeX = plan.eyeAt[0], eyeY = plan.eyeAt[1];
    // Eels have no separate tail fin, so their stripes run to the very end.
    const tailBaseX = !plan.tail ? 20 : (lowestPointOf(plan.tail)[0] < 30 ? 30 : 36);
    const layers = [];

    function fin(d, fill) {
        layers.push({ d: d, fill: fill, opacity: 0.92,
            stroke: finEdge ? finEdge.colour : null, width: finEdge ? 2 : 0 });
    }

    // Fins go behind the body.
    if (plan.tail) {
        fin(plan.tail, colours.tail || colours.fins);
    }
    for (const key of ["dorsal", "dorsal2", "dorsal3", "dorsalSpiny", "dorsalSoft", "sail", "anal",
        "adipose", "finlets", "ribbonFin", "frill", "frill2"]) {
        if (plan[key]) {
            fin(plan[key], colours.fins);
        }
    }
    for (const key of ["beak", "snout", "bill", "jaw"]) {
        if (plan[key]) {
            layers.push({ d: plan[key], fill: key === "beak" || key === "snout" ? colours.fins : colours.back, opacity: 0.95 });
        }
    }
    if (plan.tail && marks.some(m => m.type === "tail_tip")) {
        const tip = lowestPointOf(plan.tail);
        const mark = marks.find(m => m.type === "tail_tip");
        layers.push({ cx: tip[0] + 3, cy: tip[1] - 3, r: 4, fill: mark.colour || "#ffffff" });
    }

    layers.push({ d: plan.body, fill: "body" });

    // Patterns, clipped to the body so they never spill outside it.
    if (colours.pattern && FISH_ART_PATTERNS[colours.pattern]) {
        const opacity = colours.hasLook ? 0.75 : (colours.pattern === "mottle" ? 0.35 : 0.55);
        for (const bit of FISH_ART_PATTERNS[colours.pattern](colours.mark, [tailBaseX + 12, eyeX - 18])) {
            layers.push(bit.d
                ? { d: bit.d, stroke: bit.colour, width: bit.w, opacity: opacity, clip: true }
                : { cx: bit.cx, cy: bit.cy, r: bit.r, fill: bit.colour, opacity: opacity, clip: true });
        }
    }
    if (plan.plates) {
        layers.push({ d: plan.plates, fill: colours.belly, opacity: 0.8 });
    }

    // Marks that sit on the body.
    for (const mark of marks) {
        const colour = mark.colour || colours.mark;
        if (mark.type === "side_stripe") {
            layers.push({ d: "M" + tailBaseX + ",50 C80,50 130,49 " + (eyeX - 8) + "," + (eyeY + 6),
                stroke: colour, width: 7, opacity: 0.85, clip: true });
        } else if (mark.type === "lateral_line") {
            layers.push({ d: "M" + tailBaseX + ",50 C80,49 130,48 " + (eyeX - 14) + "," + (eyeY + 4),
                stroke: colour, width: 1.6, opacity: 0.9, clip: true });
        } else if (mark.type === "belly_blush") {
            layers.push({ cx: (tailBaseX + eyeX) / 2 + 10, cy: 70, rx: 46, ry: 14, fill: colour, opacity: 0.6, clip: true });
        } else if (mark.type === "tail_spot") {
            layers.push({ cx: tailBaseX + 12, cy: 50, r: 5.5, fill: colour, clip: true,
                stroke: mark.edge || null, width: mark.edge ? 2 : 0 });
        } else if (mark.type === "shoulder_spot") {
            layers.push({ cx: eyeX - 36, cy: eyeY + 6, r: 5, fill: colour, clip: true,
                stroke: mark.edge || null, width: mark.edge ? 2 : 0 });
        }
    }

    if (plan.head) {
        layers.push({ d: plan.head, fill: colours.back, opacity: 0.35 });
    }

    // The gill-flap "ear" goes on top of the body and its pattern.
    for (const mark of marks) {
        const colour = mark.colour || "#1d2018";
        const earX = eyeX - 22, earY = eyeY + 8;
        if (mark.type === "ear_spot") {
            layers.push({ cx: earX, cy: earY, rx: 7.5, ry: 5.5, fill: colour,
                stroke: mark.edge || null, width: mark.edge ? 3 : 0 });
        } else if (mark.type === "long_ear") {
            layers.push({ d: "M" + (earX + 6) + "," + (earY - 6) + " C" + (earX - 6) + "," + (earY - 8) + " "
                + (earX - 20) + "," + (earY - 4) + " " + (earX - 22) + "," + earY + " C" + (earX - 20) + ","
                + (earY + 4) + " " + (earX - 6) + "," + (earY + 8) + " " + (earX + 6) + "," + (earY + 6) + " Z",
                fill: colour, stroke: mark.edge || null, width: mark.edge ? 2.5 : 0 });
        }
    }

    if (plan.pectoral) {
        layers.push({ d: plan.pectoral, fill: colours.fins, opacity: 0.95,
            stroke: finEdge ? finEdge.colour : null, width: finEdge ? 2 : 0 });
    }
    for (const d of (plan.gills || [])) {
        layers.push({ d: d, stroke: colours.back, width: 1.6, opacity: 0.7 });
    }
    for (const d of (plan.barbels || [])) {
        layers.push({ d: d, stroke: colours.back, width: 2.4 });
    }
    if (plan.lure) {
        layers.push({ d: plan.lure, stroke: colours.back, width: 2 });
        layers.push({ cx: plan.lureAt[0], cy: plan.lureAt[1], r: 4, fill: "#f4e7a1" });
    }
    if (plan.mouth) {
        layers.push({ d: plan.mouth, stroke: colours.back, width: 2.5 });
    }

    const eyeMark = marks.find(m => m.type === "eye");
    const eyeSize = plan.eyeSize || 5;
    for (const eyeAt of [plan.eyeAt, plan.secondEyeAt]) {
        if (!eyeAt) {
            continue;
        }
        layers.push({ cx: eyeAt[0], cy: eyeAt[1], r: eyeSize, fill: eyeMark ? eyeMark.colour : "#f6f2e8",
            className: eyeMark ? null : "fish-art-eye-white" });
        layers.push({ cx: eyeAt[0] + 1, cy: eyeAt[1], r: eyeSize * 0.52, fill: "#14181c", className: "fish-art-eye-pupil" });
    }

    return { body: plan.body, gradient: [colours.back, colours.side, colours.belly], layers: layers };
}

// Every gradient and clip path needs its own id, and more than one fish can
// be drawn on screen at once.
let nextFishArtId = 0;

/**
 * Builds the SVG art for one caught fish from buildFishArtParts.
 */
function drawProceduralFishArt(catchable, sizeInPixels) {
    const parts = buildFishArtParts(catchable);

    nextFishArtId += 1;
    const uid = "fishart-" + nextFishArtId;

    const svg = makeSvgNode("svg", {
        viewBox: "0 0 200 100",
        width: sizeInPixels,
        height: Math.round(sizeInPixels / 2),
        class: "fish-art",
        "aria-hidden": "true"
    });

    const defs = makeSvgNode("defs", {});
    const gradient = makeSvgNode("linearGradient", { id: uid + "-grad", x1: 0, y1: 0, x2: 0, y2: 1 });
    gradient.appendChild(makeSvgNode("stop", { offset: 0, "stop-color": parts.gradient[0] }));
    gradient.appendChild(makeSvgNode("stop", { offset: 0.55, "stop-color": parts.gradient[1] }));
    gradient.appendChild(makeSvgNode("stop", { offset: 1, "stop-color": parts.gradient[2] }));
    defs.appendChild(gradient);
    const clip = makeSvgNode("clipPath", { id: uid + "-clip" });
    clip.appendChild(makeSvgNode("path", { d: parts.body }));
    defs.appendChild(clip);
    svg.appendChild(defs);

    // Clipped layers that sit next to each other share one clipped group.
    let clipGroup = null;
    for (const layer of parts.layers) {
        const attributes = {};
        let tag;
        if (layer.d) {
            tag = "path";
            attributes.d = layer.d;
        } else if (layer.rx) {
            tag = "ellipse";
            Object.assign(attributes, { cx: layer.cx, cy: layer.cy, rx: layer.rx, ry: layer.ry });
        } else {
            tag = "circle";
            Object.assign(attributes, { cx: layer.cx, cy: layer.cy, r: layer.r });
        }
        attributes.fill = layer.fill === "body" ? "url(#" + uid + "-grad)" : (layer.fill || "none");
        if (layer.stroke) {
            attributes.stroke = layer.stroke;
            attributes["stroke-width"] = layer.width;
            attributes["stroke-linecap"] = "round";
        }
        if (layer.opacity !== undefined) {
            attributes.opacity = layer.opacity;
        }
        if (layer.className) {
            attributes.class = layer.className;
        }
        const node = makeSvgNode(tag, attributes);
        if (layer.clip) {
            if (!clipGroup) {
                clipGroup = makeSvgNode("g", { "clip-path": "url(#" + uid + "-clip)" });
                svg.appendChild(clipGroup);
            }
            clipGroup.appendChild(node);
        } else {
            clipGroup = null;
            svg.appendChild(node);
        }
    }

    return svg;
}

/**
 * Paints one fish onto a canvas, facing right, 200 x 100 units scaled to
 * fit widthInPixels. Uses the same parts as the SVG, through Path2D, which
 * reads SVG path text directly. The livewell tank calls this once per fish
 * to make that fish's little picture (its sprite).
 */
function paintFishArtOnCanvas(context, catchable, widthInPixels) {
    const parts = buildFishArtParts(catchable);
    const scale = widthInPixels / 200;
    const bodyPath = new Path2D(parts.body);

    context.save();
    context.scale(scale, scale);
    const gradient = context.createLinearGradient(0, 15, 0, 85);
    gradient.addColorStop(0, parts.gradient[0]);
    gradient.addColorStop(0.55, parts.gradient[1]);
    gradient.addColorStop(1, parts.gradient[2]);

    for (const layer of parts.layers) {
        context.save();
        if (layer.clip) {
            context.clip(bodyPath);
        }
        context.globalAlpha = layer.opacity === undefined ? 1 : layer.opacity;
        let path;
        if (layer.d) {
            path = new Path2D(layer.d);
        } else {
            path = new Path2D();
            if (layer.rx) {
                path.ellipse(layer.cx, layer.cy, layer.rx, layer.ry, 0, 0, Math.PI * 2);
            } else {
                path.arc(layer.cx, layer.cy, layer.r, 0, Math.PI * 2);
            }
        }
        if (layer.fill) {
            context.fillStyle = layer.fill === "body" ? gradient : layer.fill;
            context.fill(path);
        }
        if (layer.stroke) {
            context.strokeStyle = layer.stroke;
            context.lineWidth = layer.width;
            context.lineCap = "round";
            context.stroke(path);
        }
        context.restore();
    }
    context.restore();
}

/**
 * The art for one caught fish - a real image if the content supplies one
 * via catchable.artwork, otherwise the procedural family art above. This is
 * the only function anything outside this file should call.
 */
function makeFishArt(catchable, sizeInPixels) {
    if (catchable.artwork) {
        const image = document.createElement("img");
        image.src = catchable.artwork;
        image.width = sizeInPixels;
        image.height = Math.round(sizeInPixels / 2);
        image.alt = catchable.name;
        image.className = "fish-art fish-art-image";
        return image;
    }

    return drawProceduralFishArt(catchable, sizeInPixels);
}
