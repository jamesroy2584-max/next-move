/* Next Move: animated how-to figures for every exercise. Simple drawn people, no photos, works offline.
   A figure is a list of key poses; the loop eases between them. Tap a figure to pause. Not medical advice. */
window.NMFig = (function () {
"use strict";
const R = Math.PI / 180, LT = 40, LN = 10, UA = 20, FA = 20, TH = 28, SH = 28, FT = 9;
const D = (a) => [Math.sin(a * R), Math.cos(a * R)];
const ang = (dx, dy) => Math.atan2(dx, dy) / R;
const add = (p, v, k) => [p[0] + v[0] * k, p[1] + v[1] * k];
const lerp = (a, b, t) => a + (b - a) * t;
const unwrap = (x, ref) => { while (x - ref > 180) x -= 360; while (ref - x > 180) x += 360; return x; };

// Base poses. v: s = side view facing right, f = front view.
const BASE = {
  st: { v: "s", p: [100, 94], t: 0, a: [4, 6], b: [-3, -2], l: [0, 0, 0], m: [0, 0, 0] },
  se: { v: "s", p: [86, 120], t: -4, A: [106, 116], B: [104, 117], l: [88, 0, 0], m: [86, 0, 0] },
  sf: { v: "f", p: [100, 118], t: 0, A: [116, 120], B: [84, 120], l: [40, -3, 0], m: [40, -3, 0], lf: 0.3, mf: 0.3 },
  ff: { v: "f", p: [100, 94], t: 0, a: [6, 3], b: [6, 3], l: [2, 0, 0], m: [2, 0, 0] },
  lb: { v: "s", p: [104, 116], t: -90, h: 0, a: [90, 90], b: [90, 90], l: [138, 42, -42], m: [134, 46, -46] },
  af: { v: "s", p: [94, 122], t: 70, h: 18, A: [134, 149], B: [132, 149], l: [2, -90, 90], m: [0, -90, 90] },
  sl: { v: "s", p: [112, 142], t: -90, h: 0, a: [92, 92], b: [-90, -90], l: [108.5, 64.9, -60], m: [96.8, 69.4, -60], lf: 1, mf: 1 }, // v193 legs fixed; v187: side-lying, seen from the front
  pr: { v: "s", p: [96, 144], t: 90, h: 0, A: [122, 150], B: [120, 150], ae: -1, be: -1, l: [-90, -90, 90], m: [-90, -90, 90] },
};
const SL = (o) => ["sl", o];
const C = (o) => ["se", o], S = (o) => ["st", o], F = (o) => ["ff", o], SF = (o) => ["sf", o], LB = (o) => ["lb", o], AF = (o) => ["af", o], PR = (o) => ["pr", o];
const CTR = [124, 90]; // a hand on the counter top
const ctr = (o) => S(Object.assign({ A: [124, 90], B: [122, 90] }, o));
const rail = (o) => F(Object.assign({ A: [122, 96], B: [78, 96] }, o));

// Exercise specs: [view props, key poses [pose, hold ms], moving props]. Hold "H" = long hold for timed holds.
const H = 1800;
const SPEC = {
  smarch: ["chair", [[C({ l: [118, 14, 0] }), 150], [C({ m: [118, 14, 0] }), 150]]],
  slegext: ["chair", [[C({}), 400], [C({ l: [88, 86, 0] }), 900]]],
  sarm: ["chair", [[C({}), 300], [C({ a: [92, 92], b: [90, 90], A: 0, B: 0 }), 100], [C({ a: [174, 178], b: [170, 176], A: 0, B: 0 }), 700], [C({ a: [92, 92], b: [90, 90], A: 0, B: 0 }), 100]]],
  spunch: ["chair", [[C({ a: [90, 90], A: 0, B: [96, 92] }), 150], [C({ b: [90, 90], B: 0, A: [98, 92] }), 150]]],
  scatcow: ["chair", [[C({ t: 4, c: -6, h: -14 }), 700], [C({ t: -10, c: 8, h: 28 }), 700]]],
  sankle: ["chair", [[C({ l: [100, 22, -10] }), 0], [C({ l: [100, 22, 30] }), 0], [C({ l: [100, 18, 10] }), 0], [C({ l: [100, 22, -30] }), 0]]],
  shand: ["chair", [[C({ A: [118, 98], q: 1 }), 500], [C({ A: [118, 98], q: 0.55 }), 900]], ["ball"]],
  sroll: ["chair", [[C({ sh: [0, -6] }), 0], [C({ sh: [-4, -3] }), 0], [C({ sh: [-3, 2] }), 0], [C({ sh: [1, 0] }), 300]]],
  slean: ["chair", [[C({ t: -2, A: [98, 93], B: [96, 95], ae: -1, be: -1 }), 400], [C({ t: -22, A: [86, 95], B: [84, 97], ae: -1, be: -1 }), H]]],
  sdip: ["chairA", [[C({ A: [86, 111], B: [84, 111] }), 400], [C({ p: [86, 113], A: [86, 111], B: [84, 111], l: [80, 2, 0], m: [78, 2, 0] }), 700]]],
  shover: ["chair", [[C({ p: [86, 120], t: 30, a: [60, 70], b: [58, 66], A: 0, B: 0, L: [110, 149], M: [108, 149] }), 400], [C({ p: [89, 115], t: 36, a: [62, 72], b: [60, 68], A: 0, B: 0, L: [110, 149], M: [108, 149] }), 900]]],
  stoe: ["chair", [[C({}), 400], [C({ l: [88, 0, 32], m: [86, 0, 32] }), 700]]],
  sheel: ["chair", [[C({}), 400], [C({ l: [97, 0, -42], m: [95, 0, -42] }), 700]]],
  spalm: ["chairF", [[SF({ A: [103, 84], B: [97, 84] }), 500], [SF({ A: [101, 82], B: [99, 82], sh: [0, 1] }), H]]],
  sknee: ["chairF", [[SF({ l: [18, -4, 0], m: [18, -4, 0] }), 500], [SF({ l: [5, -4, 0], m: [5, -4, 0] }), H]], ["pillow"]],
  sblade: ["chair", [[C({ a: [8, 92], b: [6, 90], A: 0, B: 0 }), 400], [C({ a: [-28, 70], b: [-30, 68], A: 0, B: 0, sh: [-3, 0], t: -1 }), 900]]],
  spress: ["chair", [[C({ A: [96, 82], B: [94, 82], ae: -1 }), 400], [C({ a: [176, 180], b: [174, 178], A: 0, B: 0 }), 600]], ["btl"]],
  heelslide: ["bed", [[LB({ l: [92, 90, -90] }), 400], [LB({ l: [138, 42, -42] }), 600]]],

  bstand: ["bal", [[ctr({}), 600], [ctr({ A: [124, 86], B: [122, 86] }), H]]],
  bone: ["bal", [[ctr({}), 500], [ctr({ l: [10, -58, 0] }), H]]],
  bheel: ["bal", [[ctr({ l: [9, 3, 0], m: [-7, -3, 0] }), 200], [ctr({ l: [-7, -3, 0], m: [9, 3, 0] }), 200]]],
  bside: ["balF", [[rail({}), 400], [rail({ l: [26, 26, 0] }), 700]]],
  bback: ["balS", [[S({ A: [126, 90], B: [124, 90] }), 400], [S({ A: [126, 90], B: [124, 90], l: [-26, -26, 0], t: 2 }), 700]]],
  bshift: ["railF", [[rail({ p: [94, 94], l: [6, 6, 0], m: [-6, -6, 0] }), 600], [rail({ p: [106, 94], l: [-6, -6, 0], m: [6, 6, 0] }), 600]]],
  btandem: ["bal", [[ctr({ l: [6, 6, 0], m: [-5, -5, 0] }), 600], [ctr({ l: [6, 6, 0], m: [-5, -5, 0], A: [124, 84], B: [122, 84] }), H]]],

  wallpush: ["wall", [[S({ p: [100, 95], t: 14, l: [-13, -13, 0], m: [-13, -13, 0], A: [139, 58], B: [139, 60] }), 300], [S({ p: [104, 95], t: 22, l: [-17, -17, 0], m: [-17, -17, 0], A: [139, 58], B: [139, 60], ae: -1 }), 500]]],
  cpush: ["counterL", [[S({ p: [96, 99], t: 34, l: [-26, -26, 0], m: [-26, -26, 0], A: [134, 90], B: [132, 90] }), 300], [S({ p: [102, 99], t: 46, l: [-31, -31, 0], m: [-31, -31, 0], A: [134, 90], B: [132, 90] }), 500]]],
  pushup: ["mat", [[S({ p: [92, 124], t: 76, h: 14, l: [-104, -104, 60], m: [-104, -104, 60], A: [132, 149], B: [130, 149] }), 300], [S({ p: [92, 136], t: 82, h: 12, l: [-98, -98, 60], m: [-98, -98, 60], A: [132, 149], B: [130, 149], ae: -1 }), 500]]],
  sit2stand: ["chairW", [[C({ t: 6, a: [10, 20], b: [8, 18], A: 0, B: 0, l: [80, -6, 0], m: [78, -6, 0] }), 300], [C({ p: [92, 116], t: 40, a: [50, 60], b: [48, 58], A: 0, B: 0, L: [108, 149], M: [106, 149] }), 0], [S({ p: [104, 94], a: [6, 8], b: [4, 6] }), 600], [C({ p: [92, 116], t: 40, a: [50, 60], b: [48, 58], A: 0, B: 0, L: [108, 149], M: [106, 149] }), 0]]],
  squat: ["counter", [[ctr({}), 300], [ctr({ p: [84, 114], t: 34, h: -20, L: [100, 150], M: [98, 150] }), 600]]],
  split: ["balS", [[S({ p: [98, 96], A: [126, 90], B: [124, 90], L: [114, 150], M: [78, 148], m3: -25, me: 1 }), 300], [S({ p: [96, 110], A: [126, 92], B: [124, 92], L: [116, 150], M: [76, 146], m3: -50, me: 1 }), 600]]],
  bridge: ["bed", [[LB({}), 400], [LB({ p: [104, 100], t: -112, a: [100, 90], b: [100, 90], L: [140, 117], M: [138, 117], l3: -42 }), 900]]],
  calf: ["counter", [[ctr({}), 300], [ctr({ p: [100, 87], l: [0, 0, -52], m: [0, 0, -52] }), 700]]],
  stepup: ["stair", [[S({ p: [92, 94], A: [120, 92], L: [120, 131], M: [92, 150] }), 300], [S({ p: [120, 76], t: 4, A: [128, 92], L: [124, 131], M: [118, 131] }), 600]]],
  plank: ["mat", [[AF({}), 400], [S({ p: [92, 128], t: 82, h: 12, l: [-100, -100, 64], m: [-100, -100, 64], a: [0, 90], b: [0, 90], A: 0, B: 0 }), H]]],
  deadbug: ["bed", [[LB({ a: [178, 180], b: [178, 180], l: [178, 90, -30], m: [178, 90, -30] }), 300], [LB({ a: [-96, -92], b: [178, 180], l: [178, 90, -30], m: [92, 90, -90] }), 400], [LB({ a: [178, 180], b: [178, 180], l: [178, 90, -30], m: [178, 90, -30] }), 300], [LB({ a: [178, 180], b: [-96, -92], m: [178, 90, -30], l: [92, 90, -90] }), 400]]],

  kbdead: ["floor", [[S({ p: [90, 100], t: 70, h: -30, l: [26, -10, 0], m: [24, -10, 0], A: [124, 136], B: [122, 136] }), 300], [S({ a: [2, 2], b: [0, 0] }), 600]], ["kbm"]],
  kbgob: ["floor", [[S({ A: [114, 74], B: [112, 74], ae: -1 }), 300], [S({ p: [88, 116], t: 26, A: [118, 92], B: [116, 92], L: [102, 150], M: [100, 150] }), 600]], ["kbm"]],
  kbswing: ["floor", [[S({ p: [92, 98], t: 58, h: -30, l: [22, -8, 0], m: [20, -8, 0], a: [-18, -18], b: [-20, -20] }), 0], [S({ a: [92, 92], b: [90, 90] }), 250]], ["kbm"]],
  kbrow: ["chairR", [[S({ p: [90, 96], t: 72, h: -20, B: [136, 124], l: [8, -2, 0], m: [-8, -2, 0], a: [2, 2] }), 300], [S({ p: [90, 96], t: 72, h: -20, B: [136, 124], l: [8, -2, 0], m: [-8, -2, 0], a: [-62, 30] }), 600]], ["kba"]],
  kbpress: ["floor", [[S({ A: [104, 60], ae: -1 }), 300], [S({ a: [178, 180] }), 600]], ["kbu"]],
  kbspress: ["chair", [[C({ A: [92, 84], ae: -1 }), 300], [C({ a: [176, 180], A: 0 }), 600]], ["kbu"]],
  kbcurl: ["chair", [[C({ a: [2, 40], b: [0, 38], A: 0, B: 0 }), 300], [C({ a: [2, 160], b: [0, 158], A: 0, B: 0 }), 500]], ["kbm"]],
  kbhold: ["floor", [[S({ a: [1, 1], l: [8, 4, 0], m: [-6, -2, 0] }), 200], [S({ a: [1, 1], l: [-6, -2, 0], m: [8, 4, 0] }), 200]], ["kba"]],
  kbhalo: ["chairF", [[SF({ A: [120, 44], B: [114, 44] }), 0], [SF({ A: [103, 24], B: [97, 24] }), 0], [SF({ A: [86, 44], B: [80, 44] }), 0], [SF({ A: [103, 58], B: [97, 58] }), 0]], ["kbm"]],

  bdrow: ["chair", [[C({ l: [86, 84, 0], m: [84, 82, 0], A: [128, 108], B: [126, 108] }), 300], [C({ l: [86, 84, 0], m: [84, 82, 0], A: [98, 100], B: [96, 100], sh: [-3, 0] }), 600]], ["bandF"]],
  bdpull: ["chairF", [[SF({ A: [108, 72], B: [92, 72] }), 300], [SF({ a: [90, 90], b: [90, 90], A: 0, B: 0, sh: [0, 0] }), 600]], ["band2"]],
  bdpress: ["chair", [[C({ A: [96, 90], B: [94, 90] }), 300], [C({ a: [86, 88], b: [84, 86], A: 0, B: 0 }), 600]], ["bandB"]],
  bdcurl: ["chair", [[C({ A: [104, 116], B: [102, 116] }), 300], [C({ a: [4, 162], b: [2, 160], A: 0, B: 0 }), 500]], ["bandF"]],
  bdleg: ["chair", [[C({ l: [128, 12, 0], A: [102, 96], B: [100, 96] }), 300], [C({ l: [92, 90, 0], A: [102, 96], B: [100, 96] }), 600]], ["bandF"]],
  bdside: ["railF", [[rail({ l: [3, 3, 0], m: [3, 3, 0] }), 300], [rail({ p: [104, 94], l: [14, 14, 0], m: [-2, -2, 0] }), 300], [rail({ p: [108, 94], l: [3, 3, 0], m: [3, 3, 0] }), 300], [rail({ p: [104, 94], l: [3, 3, 0], m: [3, 3, 0] }), 0]], ["bandK"]],

  catcow: ["mat", [[AF({ c: -7, h: -10 }), 700], [AF({ c: 9, h: 40 }), 700]]],
  child: ["mat", [[AF({}), 400], [AF({ p: [78, 132], t: 100, h: 6, A: [162, 148], B: [160, 148], ae: 1, be: 1, l: [56, -90, 90], m: [54, -90, 90] }), H]]],
  downdog: ["mat", [[AF({}), 400], [S({ p: [100, 86], t: 135, h: 10, A: [140, 149], B: [138, 149], L: [66, 148], M: [64, 148], l3: 30, le: -1, me: -1 }), H]]],
  mountain: ["floorF", [[F({}), 800], [F({ a: [12, 12], b: [12, 12], sh: [0, -1] }), H]]],
  warrior: ["floorF", [[F({ L: [128, 150], M: [72, 150] }), 400], [F({ p: [100, 104], L: [134, 150], M: [66, 150], a: [90, 90], b: [90, 90], h: 0 }), H]]],
  cobra: ["mat", [[PR({}), 400], [PR({ p: [96, 144], t: 68, h: -16, A: [126, 149], B: [124, 149], ae: -1, be: -1 }), H]]],
  ham: ["chair", [[C({ l: [62, 62, -90] }), 400], [C({ t: 30, l: [62, 62, -90], A: [124, 132], B: [122, 132] }), H]]],
  fig4: ["chair", [[C({ L: [112, 118], l3: 30 }), 400], [C({ t: 26, L: [112, 118], l3: 30, A: [114, 112], B: [116, 118] }), H]]],
  chest: ["door", [[S({ p: [100, 94], A: [118, 38], B: [116, 40], ae: -1, be: -1 }), 400], [S({ p: [110, 94], A: [118, 38], B: [116, 40], ae: -1, be: -1, l: [10, 0, 0], m: [-8, 0, 0] }), H]]],
  neck: ["chairF", [[SF({}), 500], [SF({ h: 36 }), H]]],
  sfold: ["chair", [[C({}), 400], [C({ t: 62, h: 10, A: [118, 140], B: [116, 140] }), H]]],
  sbend: ["chairF", [[SF({ B: [87, 118] }), 400], [SF({ t: -14, A: [78, 32], ae: 1, B: [87, 118] }), H]]],
  twist: ["chair", [[C({}), 400], [C({ A: [66, 92], B: [108, 116], ae: 1, h: -18, sh: [-3, 0] }), H]]],

  cmarch: ["counter", [[ctr({ l: [62, -12, 0], A: 0, a: [30, 60] }), 100], [ctr({ m: [62, -12, 0], A: 0, a: [-24, 0] }), 100]]],
  cside: ["floorF", [[F({ p: [92, 94], l: [-2, -2, 0], m: [12, 12, 0], a: [30, 20], b: [6, 4] }), 150], [F({ p: [108, 94], l: [12, 12, 0], m: [-2, -2, 0], a: [6, 4], b: [30, 20] }), 150]]],
  cbox: ["chair", [[C({ a: [90, 90], A: 0, B: [96, 92] }), 0], [C({ b: [140, 150], B: 0, A: [98, 92] }), 0], [C({ a: [80, 84], A: 0, B: [96, 92], t: 4 }), 0], [C({ b: [90, 90], B: 0, A: [98, 92] }), 0]]],
  carms: ["chairF", [[SF({ a: [86, 86], b: [86, 86], A: 0, B: 0 }), 0], [SF({ a: [94, 96], b: [94, 96], A: 0, B: 0 }), 0], [SF({ a: [98, 100], b: [98, 100], A: 0, B: 0 }), 0], [SF({ a: [90, 88], b: [90, 88], A: 0, B: 0 }), 0]]],
  pbreath: ["bed", [[LB({ a: [75, 130], af: 0.7, b: [60, 170], bf: 0.45 }), 900], [LB({ c: -5, a: [72, 140], af: 0.7, b: [60, 172], bf: 0.45 }), 1800]]],
  clam: ["mat", [[SL({}), 400], [SL({ l: [129.5, 53.1, -60] }), 900]]],
  sideer: ["mat", [[SL({ l: [80, 92, 0], lf: 0.3 }), 400], [SL({ l: [80, 140, 0], lf: 0.3 }), 900]]],
  sideab: ["mat", [[SL({ l: [91, 91, 0], lf: 1, m: [96.8, 69.4, -60] }), 400], [SL({ l: [114, 114, 0], lf: 1, m: [96.8, 69.4, -60] }), 900]]],
  pretract: ["mat", [[PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0 }), 500], [PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0, sh: [-4, -1] }), 900]], ["blade"]],
  proneY: ["mat", [[PR({ a: [90, 90], b: [90, 90], A: 0, B: 0 }), 400], [PR({ a: [103, 103], b: [103, 103], A: 0, B: 0 }), 900]]],
  proneT: ["mat", [[PR({ a: [0, 0], b: [0, 0], A: 0, B: 0, af: 0.22, bf: 0.22 }), 400], [PR({ a: [180, 180], b: [180, 180], A: 0, B: 0, af: 0.4, bf: 0.4 }), 900]]],
  proneI: ["mat", [[PR({ a: [-90, -90], b: [-90, -90], A: 0, B: 0 }), 400], [PR({ a: [-100, -100], b: [-100, -100], A: 0, B: 0, sh: [-2, 0] }), 900]]],
  curlup: ["bed", [[LB({ A: [114, 106], B: [112, 107] }), 400], [LB({ t: -62, h: 8, A: [122, 97], B: [120, 98] }), 700]]],
  lunge: ["floor", [[S({}), 300], [S({ p: [96, 110], L: [116, 150], M: [76, 146], m3: -50, me: 1 }), 600]]],
  sideplank: ["mat", [[S({ p: [92, 128], t: 82, h: 12, l: [-100, -100, 64], m: [-100, -100, 64], a: [0, 90], b: [0, 90], A: 0, B: 0 }), 400], [S({ p: [92, 122], t: 76, h: 10, l: [-104, -104, 60], m: [-104, -104, 60], a: [0, 90], A: 0, b: [176, 178], B: 0 }), H]]],
  brisk: ["floor", [[S({ a: [26, 70], b: [-24, 40], l: [22, 6, 0], m: [-20, -6, 0] }), 0], [S({ a: [-24, 40], b: [26, 70], l: [-20, -6, 0], m: [22, 6, 0] }), 0]]],
  runwalk: ["floor", [[S({ p: [100, 92], t: 8, a: [40, 110], b: [-30, 80], l: [50, -40, 0], m: [-24, -60, 0] }), 0], [S({ p: [100, 92], t: 8, a: [-30, 80], b: [40, 110], l: [-24, -60, 0], m: [50, -40, 0] }), 0]]],
  cwalk: ["floor", [[S({ a: [14, 10], b: [-14, -8], l: [16, 4, 0], m: [-14, -4, 0] }), 0], [S({ a: [-14, -8], b: [14, 10], l: [-14, -4, 0], m: [16, 4, 0] }), 0]], ["cane"]],
};
const CAP = {
"smarch": "Sitting tall, lift one knee, then the other.",
"slegext": "Straighten one knee until the leg is level, then lower.",
"sarm": "Both arms go out front, up overhead, then back down.",
"spunch": "Fists start at the chest. Punch forward, one arm at a time.",
"scatcow": "Arch with chest forward, then round your back, head down.",
"sankle": "One foot lifted. Toes trace slow circles.",
"shand": "Arm out, squeeze the ball, then open your hand.",
"sroll": "Shoulders go up, back, and down in a slow circle.",
"slean": "Arms crossed. Lean back a few inches and hold.",
"sdip": "Hands on the armrests. Press down to lift your seat a little.",
"shover": "Lean forward and lift your seat an inch off the chair.",
"stoe": "Heels stay down. Lift the front of your feet.",
"sheel": "Balls of the feet stay down. Lift your heels.",
"spalm": "Palms together at the chest. Press and hold.",
"sknee": "Pillow between the knees. Squeeze and hold.",
"sblade": "Elbows pull back and shoulder blades squeeze.",
"spress": "Hands start at the shoulders and press straight up.",
"heelslide": "Lying down, slide one heel in toward you, then back out.",
"bstand": "Feet together, hands on the counter, stand tall and hold.",
"bone": "Hold the counter and lift one foot a few inches.",
"bheel": "Walk along the counter, heel to toe.",
"bside": "Hold the chair back. One leg lifts out to the side.",
"bback": "Hold the chair back. One straight leg lifts behind you.",
"bshift": "Shift your weight onto one foot, then the other.",
"btandem": "One foot right in front of the other. Hold the counter.",
"wallpush": "Lean in to the wall with bent elbows, then push back.",
"cpush": "Hands on the counter, body straight. Lower, then push back.",
"pushup": "Body straight. Lower your chest, then push up.",
"sit2stand": "Nose over toes, stand all the way up, sit down slow.",
"squat": "Hold the counter. Hips go back and down, then stand.",
"split": "One foot ahead, one behind. Back knee drops a little.",
"bridge": "Lying down, knees bent. Lift your hips, then lower.",
"calf": "Hold the counter. Rise onto your toes, then lower.",
"stepup": "Hand on the rail. Step up onto the stair, then back down.",
"plank": "From hands and knees, go to your forearms and toes. Hold.",
"deadbug": "Arms up, knees up. Opposite arm and leg reach out.",
"kbdead": "Flat back, hips back to the bell, then stand tall.",
"kbgob": "Bell at the chest. Squat down, then stand.",
"kbswing": "Bell swings back between the legs, then hips float it forward.",
"kbrow": "One hand on the chair. Pull the bell up to your hip.",
"kbpress": "Bell at the shoulder. Press it straight up.",
"kbspress": "Sitting, bell at the shoulder. Press it straight up.",
"kbcurl": "Elbows at your sides. Curl the bell up, then lower.",
"kbhold": "Bell at your side. Stand tall, or walk slowly.",
"kbhalo": "Bell circles slowly around your head.",
"bdrow": "Band around the feet. Pull the handles to your ribs.",
"bdpull": "Arms out front. Pull the band apart across your chest.",
"bdpress": "Band behind the back. Press both hands forward.",
"bdcurl": "Band under the feet. Curl hands up to the shoulders.",
"bdleg": "Band around one foot. Knee comes in, then foot pushes out.",
"bdside": "Band above the knees. Small steps sideways.",
"catcow": "On hands and knees. Belly drops, then back rounds up.",
"child": "From hands and knees, sit back toward your heels, arms long.",
"downdog": "Hips go up high, like an upside-down V.",
"mountain": "Feet hip-width, arms at your sides. Stand tall and breathe.",
"warrior": "Wide stance, front knee bends, arms reach out long.",
"cobra": "Lying face down, lift your chest a little.",
"ham": "One leg straight, heel down. Lean forward with a flat back.",
"fig4": "Legs make a 4 shape. Lean in until you feel the hip.",
"chest": "Forearm on the door frame. Step through to open the chest.",
"neck": "Tip your ear toward your shoulder and hold.",
"sfold": "Fold forward from the hips, hands sliding down the shins.",
"sbend": "One arm reaches up and over to the side.",
"twist": "Turn from the waist and reach for the chair back.",
"cmarch": "Hold the counter and march, knees to a comfy height.",
"cside": "Step side to side, arms swinging.",
"cbox": "Keep the punches coming the whole time.",
"carms": "Arms out to the sides, small circles.",
"pbreath": "Hands on chest and belly. The belly rises, the chest stays still.",
"clam": "On your side, feet together. The top knee opens like a shell.",
"sideer": "On your side, knee bent. The foot lifts while the thigh stays down.",
"sideab": "On your side. The straight top leg lifts a little, then lowers.",
"pretract": "Face down, arms at your sides. Shoulder blades squeeze together.",
"proneY": "Face down, arms overhead in a Y. Lift a few inches.",
"proneT": "Face down, arms out to the sides in a T. Lift a few inches.",
"proneI": "Face down, arms at your sides. Hands lift a few inches.",
"cwalk": "Easy walk with your cane, at a pace you can still talk at.",
"curlup": "Knees bent. Curl your head and shoulders up, hands slide to your knees.",
"lunge": "Step one foot back and lower. Push through the front heel to stand.",
"sideplank": "On your side, elbow under shoulder. Lift your hips and hold.",
"brisk": "Walk fast, arms swinging. Talking takes a little effort.",
"runwalk": "Easy jog for the timer, then walk during the rest."
};
// Fitness check steps reuse an exercise figure.
const CHKFIG = { legs: "sit2stand", bal: "btandem", reach: "ham", end: "smarch" };
// v193: a second camera angle for moves that are hard to read from one side. Top views are a front-view body turned 90 degrees.
Object.assign(SPEC, {
  "proneY@top": ["matT", [[F({ a: [150, 150], b: [150, 150] }), 400], [F({ a: [150, 150], b: [150, 150], af: 0.9, bf: 0.9, sh: [-2, 0] }), 900]], [], 90],
  "proneT@top": ["matT", [[F({ a: [90, 90], b: [90, 90] }), 400], [F({ a: [90, 90], b: [90, 90], af: 0.9, bf: 0.9, sh: [-2, 0] }), 900]], [], 90],
  "proneI@top": ["matT", [[F({ a: [178, 178], b: [178, 178] }), 400], [F({ a: [178, 178], b: [178, 178], af: 0.9, bf: 0.9, sh: [-1, 0] }), 900]], [], 90],
  "pretract@top": ["matT", [[F({ a: [4, 2], b: [4, 2] }), 500], [F({ a: [4, 2], b: [4, 2], sh: [-4, 0] }), 900]], [], 90],
  "deadbug@top": ["bedT", [[F({ a: [180, 180], b: [180, 180], af: 0.2, bf: 0.2, lf: 0.15, mf: 0.15 }), 300], [F({ a: [180, 180], b: [180, 180], bf: 0.2, lf: 0.15, m: [3, 0, 0] }), 400], [F({ a: [180, 180], b: [180, 180], af: 0.2, bf: 0.2, lf: 0.15, mf: 0.15 }), 300], [F({ a: [180, 180], b: [180, 180], af: 0.2, mf: 0.15, l: [3, 0, 0] }), 400]], [], -90],
  "clam@top": ["matT", [[LB({ p: [104, 92], a: [90, 90], b: [-90, -90] }), 400], [LB({ p: [104, 92], a: [90, 90], b: [-90, -90], lf: 0.7 }), 900]]],
  "squat@front": ["floor", [[F({}), 300], [F({ p: [100, 112], l: [25, 0, 0], m: [25, 0, 0], lf: 0.4, mf: 0.4, a: [14, 10], b: [14, 10], af: 0.55, bf: 0.55 }), 600]]],
  "sit2stand@front": ["chairF", [[SF({}), 400], [F({}), 600]]],
});
// Which moves get a second angle: [label for the usual picture, other id, its label].
const ALT = { proneY: ["Side", "proneY@top", "From above"], proneT: ["Side", "proneT@top", "From above"], proneI: ["Side", "proneI@top", "From above"], pretract: ["Side", "pretract@top", "From above"], deadbug: ["Side", "deadbug@top", "From above"], clam: ["Front", "clam@top", "From above"], squat: ["Side", "squat@front", "Front"], sit2stand: ["Side", "sit2stand@front", "Front"] };
Object.assign(CAP, {
"proneY@top": "From above: arms make a Y, thumbs up. Lift a little.",
"proneT@top": "From above: arms straight out like a T. Lift a little.",
"proneI@top": "From above: arms straight past your head. Lift a little.",
"pretract@top": "From above: shoulder blades slide toward each other.",
"deadbug@top": "From above: one arm and the opposite leg reach out, then switch.",
"clam@top": "From above: hips and knees bent, feet in line with your back.",
"squat@front": "From the front: knees point the same way as your toes.",
"sit2stand@front": "From the front: knees stay over your feet as you stand.",
});
const VSEL = {}; // picked angle per move, for this visit

const PROPS = {
  floor: "", floorF: "",
  chair: `<path class="fp" d="M62 125H102M64 125L60 72M65 125V151M99 125V151"/>`,
  chairA: `<path class="fp" d="M62 125H102M64 125L60 72M65 125V151M99 125V151M64 112H96M96 112V125"/>`,
  chairW: `<rect class="fw" x="40" y="20" width="8" height="131"/><path class="fp" d="M62 125H102M64 125L52 72M65 125V151M99 125V151"/>`,
  chairR: `<path class="fp" d="M118 125H160M158 125L162 72M121 125V151M157 125V151"/>`,
  chairF: `<path class="fp fb" d="M74 122V68H126V122"/><path class="fp" d="M68 125H132M73 125V151M127 125V151"/>`,
  counter: `<rect class="fc" x="122" y="90" width="70" height="61"/>`,
  counterL: `<rect class="fc" x="132" y="90" width="60" height="61"/>`,
  bal: `<rect class="fc" x="122" y="90" width="70" height="61"/><path class="fp" d="M38 125H74M40 125L36 72M41 125V151M72 125V151"/>`,
  balS: `<path class="fp" d="M126 151V88M126 125H160M158 125V151"/>`,
  balF: `<path class="fp fb" d="M64 96H136M66 96V151M134 96V151"/>`,
  railF: `<path class="fp fb" d="M58 96H142M60 96V151M140 96V151"/>`,
  wall: `<rect class="fw" x="140" y="18" width="10" height="133"/>`,
  bed: `<rect class="fc" x="12" y="122" width="176" height="11" rx="3"/><path class="fp" d="M18 133V151M182 133V151"/>`,
  mat: `<path class="fm" d="M16 151H184"/>`,
  matT: `<rect class="fmt" x="24" y="30" width="162" height="106" rx="6"/>`,
  bedT: `<rect class="fc" x="16" y="28" width="172" height="110" rx="6"/>`,
  stair: `<rect class="fc" x="112" y="132" width="76" height="19"/><path class="fp" d="M184 132V92M110 92H186"/>`,
  door: `<rect class="fw" x="118" y="18" width="8" height="133"/>`,
};

function ik(s, t, u, f, sign) {
  const dx = t[0] - s[0], dy = t[1] - s[1];
  let d = Math.hypot(dx, dy); d = Math.min(Math.max(d, 1), u + f - 0.01);
  const th = ang(dx, dy), al = Math.acos((u * u + d * d - f * f) / (2 * u * d)) / R;
  const up = th + sign * al, e = add(s, D(up), u);
  return [up, ang(t[0] - e[0], t[1] - e[1])];
}
function frame(P) { // torso geometry
  const t = P.t || 0, td = [Math.sin(t * R), -Math.cos(t * R)], pp = [Math.cos(t * R), Math.sin(t * R)];
  const nk = add(P.p, td, LT), sh = P.sh || [0, 0];
  if (P.v === "f") {
    const s0 = add(nk, td, -3);
    return { td, pp, nk, sa: [s0[0] + pp[0] * 11 + sh[0], s0[1] + pp[1] * 11 + sh[1]], sb: [s0[0] - pp[0] * 11 - sh[0], s0[1] - pp[1] * 11 + sh[1]], ha: add(P.p, pp, 6), hb: add(P.p, pp, -6) };
  }
  const s = add(nk, td, -3);
  return { td, pp, nk, sa: [s[0] + sh[0], s[1] + sh[1]], sb: [s[0] + sh[0], s[1] + sh[1]], ha: P.p, hb: P.p };
}
// Turn a key pose into plain numbers (angles), solving hand and foot targets.
function resolve(key, prev) {
  const [bn, o] = key, P = Object.assign({}, BASE[bn], o), f = frame(P), fr = P.v === "f";
  const mir = (x, far) => (fr && far ? -x : x);
  const out = { v: P.v, p: P.p.slice(), t: P.t || 0, h: P.h || 0, c: P.c || 0, sh: (P.sh || [0, 0]).slice(), q: P.q == null ? 1 : P.q, lf: P.lf || 1, mf: P.mf || 1, af: P.af || 1, bf: P.bf || 1 };
  [["a", "A", "ae", UA, FA, false, -1, 1], ["b", "B", "be", UA, FA, true, -1, -1], ["l", "L", "le", TH, SH, false, 1, 1], ["m", "M", "me", TH, SH, true, 1, -1]].forEach(([k, T, e, u, w, far, sd, fd]) => {
    const leg = k === "l" || k === "m", root = leg ? (far ? f.hb : f.ha) : (far ? f.sb : f.sa);
    let v;
    if (P[T]) { const sg = P[e] != null ? P[e] : fr ? fd : sd; v = ik(root, P[T], u, w, sg); if (leg) v.push(P[k + "3"] != null ? P[k + "3"] : (P[k] && P[k][2]) || 0); }
    else { const a = P[k] || [0, 0, 0]; v = [mir(a[0], far), mir(a[1], far)]; if (leg) v.push(a[2] || 0); }
    if (prev) { v[0] = unwrap(v[0], prev[k][0]); v[1] = unwrap(v[1], prev[k][1]); }
    out[k] = v;
  });
  return out;
}
function mix(A, B, t) {
  const o = { v: A.v, p: [lerp(A.p[0], B.p[0], t), lerp(A.p[1], B.p[1], t)], sh: [lerp(A.sh[0], B.sh[0], t), lerp(A.sh[1], B.sh[1], t)] };
  ["t", "h", "c", "q", "lf", "mf", "af", "bf"].forEach((k) => (o[k] = lerp(A[k], B[k], t)));
  ["a", "b", "l", "m"].forEach((k) => (o[k] = A[k].map((x, i) => lerp(x, B[k][i], t))));
  return o;
}
const pt = (p) => p[0].toFixed(1) + " " + p[1].toFixed(1);
function geom(P) {
  const f = frame(P), fr = P.v === "f", g = { f };
  g.head = add(f.nk, D(180 - (P.t + P.h)), LN);
  const arm = (s, a, k = 1) => { const e = add(s, D(a[0]), UA * k); return [s, e, add(e, D(a[1]), FA * k)]; };
  const leg = (hp, a, fs, far) => {
    const k = add(hp, D(a[0]), TH * fs), an = add(k, D(a[1]), SH);
    const toe = fr ? [an[0] + (far ? -6 : 6), an[1] + 1] : add(an, D(a[1] + 90 + a[2]), FT);
    return [hp, k, an, toe];
  };
  g.A = arm(f.sa, P.a, P.af || 1); g.B = arm(f.sb, P.b, P.bf || 1); g.L = leg(f.ha, P.l, P.lf, false); g.M = leg(f.hb, P.m, P.mf, true);
  return g;
}
function bodySvg(P, dyn) {
  const g = geom(P), f = g.f, fr = P.v === "f";
  const line = (pts, cls) => `<path class="${cls}" d="M${pts.map(pt).join("L")}"/>`;
  let torso;
  if (fr) torso = `<path class="ft" d="M${pt(f.sa)}L${pt(f.sb)}L${pt(f.hb)}L${pt(f.ha)}Z"/>`;
  else { const m = [(f.nk[0] + P.p[0]) / 2 - f.pp[0] * P.c, (f.nk[1] + P.p[1]) / 2 - f.pp[1] * P.c]; torso = `<path class="fs" d="M${pt(f.nk)}Q${pt(m)} ${pt(P.p)}"/>`; }
  const far = fr ? "fl" : "fl fz", near = "fl";
  const hm = [(g.A[2][0] + g.B[2][0]) / 2, (g.A[2][1] + g.B[2][1]) / 2];
  let back = "", front = "";
  (dyn || []).forEach((d) => {
    if (d === "ball") front += `<circle class="fq" cx="${g.A[2][0].toFixed(1)}" cy="${g.A[2][1].toFixed(1)}" r="${(5.5 * P.q).toFixed(1)}"/>`;
    if (d === "btl") [g.A[2], g.B[2]].forEach((h) => (front += `<rect class="fq" x="${(h[0] - 2.5).toFixed(1)}" y="${(h[1] - 9).toFixed(1)}" width="5" height="12" rx="2"/>`));
    if (d === "kbm" || d === "kba" || d === "kbu") {
      const h = d === "kba" ? g.A[2] : hm, up = d === "kbu";
      const cy = up ? h[1] - 8 : h[1] + 8;
      front += `<g class="fk"><circle cx="${h[0].toFixed(1)}" cy="${cy.toFixed(1)}" r="7"/><path d="M${(h[0] - 4).toFixed(1)} ${(cy + (up ? 5 : -5)).toFixed(1)}L${pt(h)}L${(h[0] + 4).toFixed(1)} ${(cy + (up ? 5 : -5)).toFixed(1)}"/></g>`;
    }
    if (d === "bandF") back += `<path class="fbd" d="M${pt(g.A[2])}L${pt(g.L[3])}M${pt(g.B[2])}L${pt(g.M[3])}"/>`;
    if (d === "band2") front += `<path class="fbd" d="M${pt(g.A[2])}L${pt(g.B[2])}"/>`;
    if (d === "bandB") back += `<path class="fbd" d="M${pt(g.A[2])}Q${pt([f.nk[0] - 18, f.nk[1] + 14])} ${pt(g.B[2])}"/>`;
    if (d === "bandK") front += `<path class="fbd" d="M${pt(add(g.L[0], [g.L[1][0] - g.L[0][0], g.L[1][1] - g.L[0][1]], 0.8))}L${pt(add(g.M[0], [g.M[1][0] - g.M[0][0], g.M[1][1] - g.M[0][1]], 0.8))}"/>`;
    if (d === "pillow") { const c = [(g.L[1][0] + g.M[1][0]) / 2, (g.L[1][1] + g.M[1][1]) / 2]; front += `<ellipse class="fq" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${Math.max(3, Math.abs(g.L[1][0] - g.M[1][0]) / 2 - 3).toFixed(1)}" ry="6"/>`; }
    if (d === "blade") { const o = Math.min(1, Math.abs(P.sh[0]) / 4), x = f.nk[0] - 12, y = f.nk[1] - 7; if (o > 0.05) front += `<path class="fbd" style="opacity:${o.toFixed(2)}" d="M${(x - 7).toFixed(1)} ${(y - 3).toFixed(1)}l5 3l-5 3M${(x + 7).toFixed(1)} ${(y - 3).toFixed(1)}l-5 3l5 3"/>`; }
    if (d === "cane") front += `<path class="fcn" d="M${pt(g.A[2])}L${pt([g.A[2][0] + 6, 151])}M${pt(g.A[2])}l-6 0"/>`;
  });
  return back + line(g.M, far) + line(g.B, far) + torso + `<circle class="fh" cx="${g.head[0].toFixed(1)}" cy="${g.head[1].toFixed(1)}" r="8"/>` + line(g.L, near) + line(g.A, near) + front;
}

const cache = {};
function build(id) {
  if (cache[id]) return cache[id];
  const s = SPEC[id]; if (!s) return null;
  const keys = []; let prev = null;
  s[1].forEach(([k, hold]) => { const r = resolve(k, prev); keys.push([r, hold]); prev = r; });
  return (cache[id] = { props: s[0], keys, dyn: s[2] || [], rot: s[3] || 0 });
}
const TR = 1000;
function poseAt(B, ms) {
  const n = B.keys.length, seg = B.keys.map(([, h]) => h + TR), tot = seg.reduce((a, b) => a + b, 0);
  let t = ms % tot, i = 0;
  while (t >= seg[i]) { t -= seg[i]; i++; }
  const [A, hold] = B.keys[i], N = B.keys[(i + 1) % n][0];
  if (t < hold) return A;
  const x = (t - hold) / TR, e = x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  return mix(A, N, e);
}
const reduce = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
function svg(id, P, cls) {
  const B = build(id);
  return `<svg class="${cls}" viewBox="0 0 200 160" role="img" aria-hidden="true">${B.rot || /T$/.test(B.props) ? "" : '<path class="fg" d="M6 151.5H194"/>'}${PROPS[B.props] || ""}<g class="fbody"${B.rot ? ` transform="rotate(${B.rot} 100 82)"` : ""}>${bodySvg(P, B.dyn)}</g></svg>`;
}
// Big animated figure for the exercise screen. Reduced motion shows the key poses side by side instead.
function html(base, label) {
  const al = ALT[base], id = (al && VSEL[base]) || base, B = build(id); if (!B) return "";
  const fl = String(label || "").replace(/"/g, "&quot;");
  const vw = al ? `<div class="chips fig-vw" role="group" aria-label="Picture angle">${[[base, al[0]], [al[1], al[2]]].map(([v, l]) => `<button type="button" class="chip" data-figv="${v}" data-figb="${base}" aria-pressed="${v === id}">${l}</button>`).join("")}</div>` : "";
  if (reduce()) {
    return `<figure class="fig fig-steps" data-figl="${fl}" aria-label="${fl}">${B.keys.slice(0, 4).map(([k], i) => `<div>${svg(id, k, "fig-svg")}<span>${i + 1}</span></div>`).join("")}<figcaption>${vw}${CAP[id] ? `<span class="fig-cap">${CAP[id]}</span> ` : ""}Steps 1 to ${Math.min(4, B.keys.length)}, then repeat.</figcaption></figure>`;
  }
  return `<figure class="fig" data-fig="${id}" data-figl="${fl}"><button type="button" class="fig-btn" aria-label="${fl ? fl + ". " : ""}Pause or play the how-to picture">${svg(id, B.keys[0][0], "fig-svg")}<span class="fig-st">Tap to pause</span></button>${vw}${CAP[id] ? `<figcaption class="fig-cap">${CAP[id]}</figcaption>` : ""}</figure>`;
}
if (typeof document !== "undefined" && document.addEventListener) document.addEventListener("click", (e) => {
  const b = e.target && e.target.closest && e.target.closest("[data-figv]"); if (!b) return;
  const base = b.dataset.figb, fg = b.closest("figure"); if (!fg || !ALT[base]) return;
  VSEL[base] = b.dataset.figv === base ? null : b.dataset.figv;
  const w = document.createElement("div"); w.innerHTML = html(base, fg.dataset.figl || ""); const nf = w.firstElementChild;
  fg.replaceWith(nf); const nb = nf.querySelector(`[data-figv="${b.dataset.figv}"]`); if (nb) nb.focus();
});
function thumb(id) { const B = build(id); return B ? svg(id, B.keys[B.keys.length > 1 ? 1 : 0][0], "fig-th").replace('viewBox="0 0 200 160"', 'viewBox="20 14 164 140"') : ""; }
const live = {}; let raf = 0; // one clock per exercise, so a re-render doesn't restart the picture
function tick(now) {
  raf = 0; let any = false;
  document.querySelectorAll("figure[data-fig]").forEach((fg) => {
    const id = fg.dataset.fig, B = build(id); if (!B) return;
    const st = live[id] || (live[id] = { t0: now, paused: false, at: 0 });
    const fresh = !fg._w; if (fresh) { fg._w = 1; wire(fg, st); }
    any = true; if (st.paused && !fresh) return;
    if (!st.paused) st.at = now - st.t0;
    const g = fg.querySelector(".fbody"); if (g) g.innerHTML = bodySvg(poseAt(B, st.at), B.dyn);
  });
  if (any) raf = requestAnimationFrame(tick);
}
function wire(fg, st) {
  const b = fg.querySelector(".fig-btn"); if (!b) return;
  const show = () => { b.querySelector(".fig-st").textContent = st.paused ? "Paused. Tap to play" : "Tap to pause"; fg.classList.toggle("paused", st.paused); b.setAttribute("aria-pressed", String(st.paused)); };
  show();
  b.onclick = () => { st.paused = !st.paused; if (!st.paused) st.t0 = performance.now() - st.at; show(); };
}
function start() { if (!raf && document.querySelector("figure[data-fig]")) raf = requestAnimationFrame(tick); }
if (typeof MutationObserver !== "undefined") new MutationObserver(() => start()).observe(document.documentElement, { childList: true, subtree: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
return { html, thumb, start, cap: (id) => CAP[id] || "", has: (id) => !!SPEC[id], chk: (k) => CHKFIG[k], ids: () => Object.keys(SPEC).filter((k) => !k.includes("@")), alts: () => Object.keys(SPEC).filter((k) => k.includes("@")), build, poseAt, svg };
})();
