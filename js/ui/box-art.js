// ---------------------------------------------------------------------------
// box-art.js
// A drawing for each kind of loot box (Angel, 2026-10-14): a dented creek tin,
// a foam bait cup, a green plastic river box, a minnow bucket, a navy lake
// hard case, a canvas tackle bag, a salt-crusted charter crate and a marine
// cooler. A box picks its look with "art" in tackleboxes.json; a box with no
// art, or one this file does not know, falls back to the plain crate in
// crate-icon.js, so adding a box never needs a drawing first.
//
// Every look is drawn in the same 100 x 80 space as the plain crate, in four
// groups the opening animates on their own: the body (never moves), the
// inside (shown once the lid is off), the lid (swings open on its hinge) and
// the latches (pop off first). Colours are part of the drawing itself, like
// the boat pictures in boat-art.js.
// ---------------------------------------------------------------------------

const BOX_ART_OUTLINE = 'class="box-art-ol"';

/**
 * Each look: hinge is the point the lid swings open around (in the drawing's
 * own units); body, inside, lid and latches are SVG markup.
 */
const BOX_ART = {
  creek_tin: {
    hinge: "12px 36px",
    body: `<rect x="14" y="40" width="72" height="34" rx="4" fill="#9fb4ba" ${BOX_ART_OUTLINE}/>
      <rect x="14" y="66" width="72" height="8" rx="3" fill="#7b9097"/>
      <path d="M58,46 q6,6 0,13" fill="none" stroke="#c7d6da" stroke-width="2"/>
      <path d="M61,47 q5,5 0,11" fill="none" stroke="#6f858c" stroke-width="1.4"/>
      <ellipse cx="24" cy="70" rx="4" ry="2" fill="#a0603a" opacity=".8"/><ellipse cx="79" cy="48" rx="2.5" ry="1.5" fill="#a0603a" opacity=".7"/>
      <circle cx="18" cy="44" r="1.3" fill="#5d7077"/><circle cx="82" cy="44" r="1.3" fill="#5d7077"/><circle cx="18" cy="70" r="1.3" fill="#5d7077"/><circle cx="82" cy="70" r="1.3" fill="#5d7077"/>
      <rect x="24" y="48" width="24" height="15" rx="2" fill="#f3efe2" ${BOX_ART_OUTLINE}/>
      <path d="M30,60 l2,-9 l2,9 z M34,60 l2,-7 l2,7 z M38,60 l2,-8 l2,8 z" fill="#3a63b8"/><circle cx="32" cy="51" r="1" fill="#fff"/><path d="M27,61 h18" stroke="#5e8c3b" stroke-width="1.5"/>`,
    inside: `<rect x="17" y="38" width="66" height="6" rx="2" fill="#2b3a3f"/>`,
    lid: `<rect x="12" y="30" width="76" height="11" rx="3" fill="#b2c4c9" ${BOX_ART_OUTLINE}/><path d="M40,30 Q50,20 60,30" fill="none" stroke="#071316" stroke-width="3.2"/><path d="M40,30 Q50,20 60,30" fill="none" stroke="#8ca1a7" stroke-width="1.6"/><rect x="14" y="31" width="20" height="2" rx="1" fill="#e2ecee" opacity=".7"/>`,
    latches: `<rect x="45" y="36" width="10" height="12" rx="2" fill="#c98a4a" ${BOX_ART_OUTLINE}/>`
  },
  creek_bait_cup: {
    hinge: "18px 38px",
    body: `<path d="M23,40 L77,40 L70,76 L30,76 Z" fill="#f4f6f2" ${BOX_ART_OUTLINE}/>
      <path d="M28,48 L72,48 M29,56 L71,56 M30,64 L70,64" stroke="#d6ddd6" stroke-width="1.4"/>
      <path d="M26,49 L74,49 L72,60 L28,60 Z" fill="#4c9a5a" ${BOX_ART_OUTLINE}/>
      <text x="50" y="57.5" font-size="7" font-family="Figtree, sans-serif" font-weight="800" fill="#fff" text-anchor="middle">LIVE BAIT</text>
      <ellipse cx="50" cy="75" rx="20" ry="2" fill="#071316" opacity=".25"/>`,
    inside: `<ellipse cx="50" cy="40" rx="26" ry="4" fill="#4a3424"/><path d="M38,40 q4,-5 8,0 q4,5 8,0" stroke="#e48d9a" stroke-width="2.4" fill="none"/>`,
    lid: `<rect x="19" y="33" width="62" height="8" rx="3" fill="#e9ede8" ${BOX_ART_OUTLINE}/><path d="M64,38 q8,-1 10,5 q2,5 -2,7" fill="none" stroke="#071316" stroke-width="4.4" stroke-linecap="round"/><path d="M64,38 q8,-1 10,5 q2,5 -2,7" fill="none" stroke="#e48d9a" stroke-width="2.6" stroke-linecap="round"/><circle cx="72.3" cy="49.6" r=".8" fill="#071316"/>`,
    latches: `<rect x="44" y="31" width="5" height="22" rx="2" fill="#e0604c" ${BOX_ART_OUTLINE}/>`
  },
  river_plastic_box: {
    hinge: "10px 42px",
    body: `<rect x="10" y="42" width="80" height="34" rx="4" fill="#3d8a58" ${BOX_ART_OUTLINE}/>
      <path d="M14,52 H86 M14,60 H86 M14,68 H86" stroke="#2f6e46" stroke-width="2"/>
      <rect x="40" y="62" width="20" height="9" rx="2" fill="#2a5f3d"/><text x="50" y="69" font-size="6" font-family="Figtree, sans-serif" font-weight="800" fill="#bfe3c8" text-anchor="middle">RIVER</text>`,
    inside: `<rect x="13" y="38" width="74" height="6" rx="2" fill="#173525"/><rect x="18" y="38" width="10" height="5" fill="#e8873a"/><rect x="31" y="38" width="10" height="5" fill="#d9d36a"/><rect x="58" y="38" width="10" height="5" fill="#48b2d8"/>`,
    lid: `<rect x="10" y="26" width="80" height="17" rx="5" fill="#4fa36b" ${BOX_ART_OUTLINE}/><rect x="13" y="28" width="74" height="3" rx="1.5" fill="#7cc795" opacity=".6"/><path d="M36,26 V18 H64 V26" fill="none" stroke="#071316" stroke-width="5" stroke-linejoin="round"/><path d="M36,26 V18 H64 V26" fill="none" stroke="#2a5f3d" stroke-width="3" stroke-linejoin="round"/>`,
    latches: `<rect x="22" y="37" width="9" height="13" rx="2" fill="#e8873a" ${BOX_ART_OUTLINE}/><rect x="69" y="37" width="9" height="13" rx="2" fill="#e8873a" ${BOX_ART_OUTLINE}/>`
  },
  river_minnow_bucket: {
    hinge: "22px 36px",
    body: `<path d="M22,42 Q50,-14 78,42" fill="none" stroke="#071316" stroke-width="3"/><path d="M22,42 Q50,-14 78,42" fill="none" stroke="#c7d0d2" stroke-width="1.6"/>
      <path d="M22,8 L22,40 M78,8 L78,40" stroke="#c7d0d2" stroke-width="1.2" opacity=".0"/>
      <path d="M21,38 L79,38 L74,76 L26,76 Z" fill="#b6c0c3" ${BOX_ART_OUTLINE}/>
      <path d="M33,40 L32,75 M44,40 L44,76 M56,40 L56,76 M67,40 L68,75" stroke="#97a3a6" stroke-width="2"/>
      <rect x="21" y="40" width="3" height="10" fill="#8d999c"/><rect x="76" y="40" width="3" height="10" fill="#8d999c"/>
      <circle cx="38" cy="58" r="1" fill="#5d6a6d"/><circle cx="50" cy="58" r="1" fill="#5d6a6d"/><circle cx="62" cy="58" r="1" fill="#5d6a6d"/><circle cx="44" cy="64" r="1" fill="#5d6a6d"/><circle cx="56" cy="64" r="1" fill="#5d6a6d"/>`,
    inside: `<ellipse cx="50" cy="37" rx="27" ry="5" fill="#2a5368"/><path d="M42,36 q5,-4 10,0 l4,-3 v6 l-4,-3" fill="#c7d0d2"/>`,
    lid: `<path d="M20,37 Q50,25 80,37 Z" fill="#a3aeb1" ${BOX_ART_OUTLINE}/><circle cx="50" cy="30" r="3" fill="#7c888b" ${BOX_ART_OUTLINE}/>`,
    latches: `<rect x="46" y="34" width="8" height="9" rx="2" fill="#d7a544" ${BOX_ART_OUTLINE}/>`
  },
  lake_hard_case: {
    hinge: "8px 44px",
    body: `<rect x="8" y="44" width="84" height="32" rx="4" fill="#1f2c44" ${BOX_ART_OUTLINE}/>
      <path d="M8,48 h6 v-4 M92,48 h-6 v-4 M8,72 h6 v4 M92,72 h-6 v4" fill="none" stroke="#cfd8dc" stroke-width="2.2"/>
      <path d="M36,62 q10,-9 22,0 q-10,8 -22,0 z M58,62 l7,-5 v10 z" fill="#eaf4f2"/><circle cx="41" cy="61" r="1" fill="#1f2c44"/>`,
    inside: `<rect x="11" y="40" width="78" height="6" rx="2" fill="#0d1422"/><rect x="20" y="40" width="60" height="4" fill="#d7a544" opacity=".6"/>`,
    lid: `<rect x="8" y="28" width="84" height="17" rx="5" fill="#273657" ${BOX_ART_OUTLINE}/><path d="M20,44 L32,29 H38 L26,44 Z" fill="#31b6a6"/><path d="M28,44 L40,29 H44 L32,44 Z" fill="#e2924a"/><text x="68" y="40" font-size="7" font-family="Figtree, sans-serif" font-weight="800" fill="#cfd8dc" text-anchor="middle" font-style="italic">TROLL</text><rect x="40" y="22" width="20" height="7" rx="3" fill="#0d1422" ${BOX_ART_OUTLINE}/>`,
    latches: `<rect x="20" y="39" width="10" height="11" rx="2" fill="#cfd8dc" ${BOX_ART_OUTLINE}/><rect x="70" y="39" width="10" height="11" rx="2" fill="#cfd8dc" ${BOX_ART_OUTLINE}/>`
  },
  lake_canvas_bag: {
    hinge: "10px 40px",
    body: `<rect x="12" y="40" width="76" height="36" rx="7" fill="#5c6d3a" ${BOX_ART_OUTLINE}/>
      <rect x="16" y="44" width="68" height="28" rx="5" fill="none" stroke="#a9b77f" stroke-width="1" stroke-dasharray="2 2"/>
      <rect x="24" y="54" width="30" height="16" rx="3" fill="#4b5a2f" ${BOX_ART_OUTLINE}/><path d="M24,58 H54" stroke="#a9b77f" stroke-width="1" stroke-dasharray="2 2"/>
      <path d="M62,52 q8,-3 14,2 l4,-3 v8 l-4,-3 q-6,5 -14,2 z" fill="#d7a544" ${BOX_ART_OUTLINE}/><circle cx="66" cy="54" r="1" fill="#071316"/>`,
    inside: `<rect x="15" y="37" width="70" height="6" rx="2" fill="#2a331a"/><path d="M30,39 h40" stroke="#cfd8dc" stroke-width="1.5"/>`,
    lid: `<rect x="10" y="30" width="80" height="13" rx="6" fill="#6f8346" ${BOX_ART_OUTLINE}/><path d="M38,30 Q50,16 62,30" fill="none" stroke="#071316" stroke-width="5"/><path d="M38,30 Q50,16 62,30" fill="none" stroke="#3b4724" stroke-width="3"/><path d="M14,40 H86" stroke="#2d351b" stroke-width="1.6"/>`,
    latches: `<path d="M50,39 v8" stroke="#071316" stroke-width="3.4"/><path d="M50,39 v8" stroke="#cfd8dc" stroke-width="1.8"/><rect x="47" y="46" width="6" height="7" rx="2" fill="#cfd8dc" ${BOX_ART_OUTLINE}/>`
  },
  ocean_charter_crate: {
    hinge: "8px 42px",
    body: `<rect x="8" y="42" width="84" height="34" rx="2" fill="#8a6038" ${BOX_ART_OUTLINE}/>
      <path d="M8,53 H92 M8,64 H92" stroke="#5f3f22" stroke-width="1.6"/>
      <path d="M8,48 l7,0 l0,-6 M92,48 l-7,0 l0,-6 M8,70 l7,0 l0,6 M92,70 l-7,0 l0,6" fill="none" stroke="#c9a24a" stroke-width="3"/>
      <text x="50" y="62" font-size="8" font-family="Figtree, sans-serif" font-weight="800" fill="#e8dcc0" text-anchor="middle" letter-spacing="1" opacity=".85">OFFSHORE</text>
      <circle cx="16" cy="73" r="2.2" fill="#eef3ef" ${BOX_ART_OUTLINE}/><circle cx="21" cy="74" r="1.6" fill="#eef3ef" ${BOX_ART_OUTLINE}/><circle cx="83" cy="73" r="1.8" fill="#eef3ef" ${BOX_ART_OUTLINE}/>
      <circle cx="30" cy="70" r=".9" fill="#f4f6f2" opacity=".7"/><circle cx="66" cy="47" r=".9" fill="#f4f6f2" opacity=".7"/><circle cx="72" cy="69" r=".9" fill="#f4f6f2" opacity=".7"/>
      <path d="M8,58 Q50,62 92,58" fill="none" stroke="#d9c08a" stroke-width="2.4" stroke-dasharray="3 1.5"/>`,
    inside: `<rect x="11" y="38" width="78" height="6" fill="#2e1d0f"/><path d="M20,40 h60" stroke="#e8dcc0" stroke-width="1" stroke-dasharray="1 2"/>`,
    lid: `<rect x="6" y="28" width="88" height="15" rx="2" fill="#9a6c40" ${BOX_ART_OUTLINE}/><path d="M6,35 H94" stroke="#5f3f22" stroke-width="1.4"/><circle cx="24" cy="31" r="1" fill="#f4f6f2" opacity=".8"/><circle cx="58" cy="33" r="1" fill="#f4f6f2" opacity=".8"/><path d="M6,32 l6,0 l0,-4 M94,32 l-6,0 l0,-4" fill="none" stroke="#c9a24a" stroke-width="3"/>`,
    latches: `<rect x="26" y="38" width="9" height="12" rx="1.5" fill="#c9a24a" ${BOX_ART_OUTLINE}/><rect x="65" y="38" width="9" height="12" rx="1.5" fill="#c9a24a" ${BOX_ART_OUTLINE}/>`
  },
  ocean_cooler: {
    hinge: "8px 42px",
    body: `<rect x="10" y="42" width="80" height="34" rx="7" fill="#eef4f2" ${BOX_ART_OUTLINE}/>
      <rect x="10" y="58" width="80" height="7" fill="#2aa6a0"/>
      <rect x="4" y="50" width="7" height="14" rx="2" fill="#c9d6d3" ${BOX_ART_OUTLINE}/><rect x="89" y="50" width="7" height="14" rx="2" fill="#c9d6d3" ${BOX_ART_OUTLINE}/>
      <circle cx="80" cy="71" r="2" fill="#9fb0ad" ${BOX_ART_OUTLINE}/>`,
    inside: `<rect x="13" y="38" width="74" height="7" rx="2" fill="#bfe4ef"/><path d="M20,40 l5,-4 l4,5 l5,-6 l6,6 l5,-4 l5,4 l6,-5 l5,5 l6,-4" fill="#e9f8fc" stroke="#7fc4d6" stroke-width=".8"/>`,
    lid: `<rect x="8" y="29" width="84" height="14" rx="6" fill="#e3ecea" ${BOX_ART_OUTLINE}/><rect x="14" y="31" width="72" height="4" rx="2" fill="#f7fbfa"/><path d="M36,29 q14,-8 28,0" fill="none" stroke="#071316" stroke-width="4"/><path d="M36,29 q14,-8 28,0" fill="none" stroke="#2aa6a0" stroke-width="2.4"/>`,
    latches: `<rect x="22" y="38" width="7" height="12" rx="2" fill="#253033" ${BOX_ART_OUTLINE}/><rect x="71" y="38" width="7" height="12" rx="2" fill="#253033" ${BOX_ART_OUTLINE}/>`
  }
};

/**
 * Whether there is a drawing for this art key.
 */
function hasBoxArt(artKey) {
    return typeof artKey === "string" && Object.prototype.hasOwnProperty.call(BOX_ART, artKey);
}

/**
 * Builds one box's picture. Returns { svg, lidGroup, latchesGroup,
 * insideGroup } like makeCrateIcon, so the opening can animate any box the
 * same way. A box with no drawing of its own gets the plain crate.
 */
function makeBoxArt(tackleBox, sizeInPixels) {
    const artKey = tackleBox ? tackleBox.art : null;
    if (!hasBoxArt(artKey)) {
        const crate = makeCrateIcon(sizeInPixels);
        crate.insideGroup = null;
        return crate;
    }

    const look = BOX_ART[artKey];
    const svg = makeSvgNode("svg", {
        viewBox: "0 -4 100 84",
        width: sizeInPixels,
        height: Math.round(sizeInPixels * 0.84),
        class: "box-art box-art-" + artKey,
        "aria-hidden": "true"
    });

    const bodyGroup = makeSvgNode("g", { class: "box-art-body" });
    bodyGroup.innerHTML = look.body;
    const insideGroup = makeSvgNode("g", { class: "box-art-inside" });
    insideGroup.innerHTML = look.inside;
    const lidGroup = makeSvgNode("g", { class: "box-art-lid" });
    lidGroup.style.transformOrigin = look.hinge;
    lidGroup.innerHTML = look.lid;
    const latchesGroup = makeSvgNode("g", { class: "box-art-latches" });
    latchesGroup.innerHTML = look.latches;
    for (const latch of latchesGroup.children) {
        latch.classList.add("box-art-latch");
    }

    svg.appendChild(bodyGroup);
    svg.appendChild(insideGroup);
    svg.appendChild(lidGroup);
    svg.appendChild(latchesGroup);

    return { svg: svg, lidGroup: lidGroup, latchesGroup: latchesGroup, insideGroup: insideGroup };
}
