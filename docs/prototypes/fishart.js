// Prototype: family-specific fish anatomy, drawn in SVG.
// A catfish has whiskers and a flat head. A gar has a beak. An eel is a ribbon.
// The shape says what KIND of fish it is before you read the name.

const SVG_NS = "http://www.w3.org/2000/svg";

function el(name, attrs) {
  const node = document.createElementNS(SVG_NS, name);
  for (const key of Object.keys(attrs)) node.setAttribute(key, attrs[key]);
  return node;
}

// Each family describes its own anatomy: body outline, fins, and extras
// like barbels. Everything is drawn on a 200 x 100 canvas facing right.
const BODY_PLANS = {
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
  }
};

const PATTERNS = {
  stripes: (colour) => [
    {d:"M120,22 L112,80", w:7}, {d:"M100,18 L92,84", w:7},
    {d:"M80,20 L72,82", w:7}, {d:"M60,26 L54,76", w:6}
  ].map(s => ({ ...s, colour })),
  spots: (colour) => [
    [130,38],[112,60],[92,34],[74,58],[56,42],[118,72],[96,74],[140,56]
  ].map(([x,y]) => ({ cx:x, cy:y, r:4.5, colour })),
  mottle: (colour) => [
    [126,44],[104,62],[84,40],[64,56],[46,46],[110,34],[88,66]
  ].map(([x,y]) => ({ cx:x, cy:y, r:8, colour, soft:true }))
};

function drawFish(fish, size) {
  const plan = BODY_PLANS[fish.family] || BODY_PLANS.panfish;
  const svg = el("svg", { viewBox: "0 0 200 100", width: size, height: size/2, class: "fishart" });

  const defs = el("defs", {});
  const gradId = "g_" + fish.id;
  const grad = el("linearGradient", { id: gradId, x1:"0", y1:"0", x2:"0", y2:"1" });
  grad.appendChild(el("stop", { offset:"0",   "stop-color": fish.back }));
  grad.appendChild(el("stop", { offset:"0.55","stop-color": fish.side }));
  grad.appendChild(el("stop", { offset:"1",   "stop-color": fish.belly }));
  defs.appendChild(grad);

  const clip = el("clipPath", { id: "c_" + fish.id });
  clip.appendChild(el("path", { d: plan.body }));
  defs.appendChild(clip);
  svg.appendChild(defs);

  // Fins go behind the body.
  for (const key of ["tail","dorsal","dorsalSpiny","dorsalSoft","anal","adipose","ribbonFin","frill","frill2","beak","snout"]) {
    if (plan[key]) svg.appendChild(el("path", { d: plan[key], fill: fish.fin, opacity: 0.92 }));
  }

  svg.appendChild(el("path", { d: plan.body, fill: "url(#" + gradId + ")" }));

  // Pattern, clipped to the body so it never leaks outside.
  if (fish.pattern && PATTERNS[fish.pattern]) {
    const group = el("g", { "clip-path": "url(#c_" + fish.id + ")", opacity: fish.pattern === "mottle" ? 0.35 : 0.55 });
    for (const bit of PATTERNS[fish.pattern](fish.mark)) {
      if (bit.d) group.appendChild(el("path", { d: bit.d, stroke: bit.colour, "stroke-width": bit.w, fill: "none", "stroke-linecap": "round" }));
      else group.appendChild(el("circle", { cx: bit.cx, cy: bit.cy, r: bit.r, fill: bit.colour }));
    }
    svg.appendChild(group);
  }

  if (plan.head) svg.appendChild(el("path", { d: plan.head, fill: fish.back, opacity: 0.35 }));
  for (const key of ["pectoral"]) if (plan[key]) svg.appendChild(el("path", { d: plan[key], fill: fish.fin, opacity: 0.95 }));
  for (const d of (plan.barbels || [])) svg.appendChild(el("path", { d, stroke: fish.back, "stroke-width": 2.4, fill:"none", "stroke-linecap":"round" }));
  if (plan.mouth) svg.appendChild(el("path", { d: plan.mouth, stroke: fish.back, "stroke-width": 2.5, fill: "none", "stroke-linecap":"round" }));

  for (const at of [plan.eyeAt, plan.secondEyeAt]) {
    if (!at) continue;
    svg.appendChild(el("circle", { cx: at[0], cy: at[1], r: 5, fill: "#f6f2e8" }));
    svg.appendChild(el("circle", { cx: at[0]+1, cy: at[1], r: 2.6, fill: "#14181c" }));
  }
  return svg;
}
