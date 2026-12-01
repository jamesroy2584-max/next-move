/* Bubble Crawl weather (v176): faint rain, snow, leaves, and so on, behind the game. Bubble Crawl only.
   One canvas sits behind everything in the bubble screen. It also skips drawing wherever a bubble, button, or stat
   panel is, so weather only shows in the gaps, like it's falling behind the props. It matches the wing you're in,
   then the holiday, then the dungeon area. Boss floors get a bit more. No flashes, no lightning.
   Off with the Bag switch, off when the phone asks for reduced motion, and stopped whenever the game isn't on screen. */
window.NMCrawlWx = function (C) {
"use strict";
const { st } = C;
const RM = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
// shape, base count, colors, fall speed px/s [min,max], sideways drift, size [min,max], alpha
const K = {
  rain:   { s: "line", n: 26, c: ["#a9c4ff"], v: [380, 520], x: -60, z: [10, 16], a: 0.28 },
  drip:   { s: "line", n: 10, c: ["#9fd3ff"], v: [160, 240], x: 0, z: [5, 8], a: 0.3 },
  snow:   { s: "dot", n: 26, c: ["#ffffff", "#e8f2ff"], v: [22, 48], x: 0, w: 18, z: [1.6, 3.4], a: 0.55 },
  foam:   { s: "dot", n: 14, c: ["#f4fbff"], v: [14, 28], x: 0, w: 14, z: [1.5, 3], a: 0.3 },
  dust:   { s: "dot", n: 14, c: ["#d9c9a8", "#c8d0d8"], v: [-6, 10], x: 4, w: 10, z: [0.8, 1.6], a: 0.28 },
  moon:   { s: "dot", n: 16, c: ["#c8d2ff", "#ffffff"], v: [-4, 8], x: 3, w: 10, z: [0.9, 1.8], a: 0.32 },
  spore:  { s: "dot", n: 14, c: ["#b8f0a0", "#e2ffb0"], v: [-14, -6], x: 2, w: 12, z: [1, 2], a: 0.3 },
  gold:   { s: "dot", n: 14, c: ["#ffd86a", "#ffe9a8"], v: [16, 30], x: 0, w: 10, z: [0.9, 1.8], a: 0.38 },
  ember:  { s: "dot", n: 12, c: ["#ffb060", "#ff8a4a"], v: [-34, -18], x: 0, w: 12, z: [1, 2], a: 0.4 },
  bubble: { s: "ring", n: 12, c: ["#9fe6ec", "#d6fbff"], v: [-38, -20], x: 0, w: 10, z: [2, 4.5], a: 0.32 },
  leaf:   { s: "leaf", n: 12, c: ["#d9822b", "#b5532a", "#e0a542", "#8a5a2b"], v: [30, 55], x: 6, w: 26, z: [4, 6.5], a: 0.5 },
  petal:  { s: "leaf", n: 12, c: ["#f4c6e0", "#d8c6f4", "#fff0b8", "#c6f0d8"], v: [24, 42], x: 6, w: 22, z: [3, 4.5], a: 0.45 },
  heart:  { s: "heart", n: 10, c: ["#ff8ab0", "#ffb3cc"], v: [20, 36], x: 0, w: 16, z: [3.5, 5.5], a: 0.4 },
  conf:   { s: "conf", n: 16, c: ["#ffd86a", "#8ad0ff", "#ff9ac0", "#b8f0a0", "#ffffff"], v: [26, 46], x: 0, w: 16, z: [2.5, 4], a: 0.42 },
};
const WING = { haunt: "leaf", cellar: "drip", green: "spore", attic: "dust", xmas: "snow", ny: "conf", val: "heart", stp: "gold", eas: "petal", j4: "ember", pir: "bubble", wlf: "moon", tks: "leaf" };
const SEAS = { xmas: "snow", halloween: "leaf", thanks: "leaf", valentine: "heart", newyear: "conf", oldyear: "conf", stpat: "gold", easter: "petal", july4: "ember", pirate: "bubble", wolf: "moon" };
const AREA = ["dust", "dust", "dust", "foam", "dust", "drip", "dust", "dust", "dust", "dust"]; // Foam Forest flakes, Lost Sock Sewers drips
const PANELS = ["hc-wrap", "bwg-sheet", "cr-ev", "bw-log", "bw-snd", "cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr"];
const OCC = ".bwg-top, #cr-hud > *, #bwg-bar > *, #bwg-slot > *, .bwg-msg:not(:empty), #bw-say, #cr-warn:not([hidden]), .bwg-cap, .bw-b .cr-foe, .bw-b .cr-pk";

let tgt = 1, I = 0, fKey = "", nextFlip = 0, au = null, auK = "", auT = 0;
let cv = null, cx = null, P = [], kindNow = "", raf = 0, wait = 0, last = 0, occT = 0, rects = [], circs = [], W = 0, Hh = 0, dpr = 1;
const on = () => st().wxs !== false;
const r0 = (a, b) => a + Math.random() * (b - a);
function kind() {
  const r = st(); let k = null;
  if (C.inW()) k = WING[C.wDef()?.id || "haunt"] || "dust";
  if (!k) k = SEAS[C.season?.() || ""] || null;
  if (!k) k = AREA[Math.floor((C.curFl() - 1) / 10) % 10] || "dust";
  const boss = C.isBossFl();
  if (boss && !C.inW() && k === "dust") k = "rain";
  return { k, m: boss ? 1.7 : 1, r };
}
// Weather comes and goes. Each floor rolls: about half the time on a normal floor, more in a wing, always on a boss floor.
// Now and then it starts or stops partway through a floor. It always fades over about 5 seconds, never snaps.
const fk = () => { const r = st(); return (C.inW() ? `w${r.wg.id || "h"}.${r.wg.fl}` : `f${r.fl}`) + "." + (r.pr || 0); };
function mood(now) {
  const boss = C.isBossFl(), key = fk();
  if (key !== fKey) { fKey = key; tgt = boss || Math.random() < (C.inW() ? 0.7 : 0.5) ? 1 : 0; nextFlip = now + r0(45e3, 120e3); }
  else if (!boss && now > nextFlip) { nextFlip = now + r0(45e3, 120e3); if (Math.random() < 0.4) tgt = 1 - tgt; }
  if (boss) tgt = 1;
}
// Optional sound (Bag switch, off by default): a very quiet rain hiss for rain and drips, soft wind for snow.
// Follows the pop volume and goes silent when pops are set to Silent.
const SND = { rain: [700, 5200, 0.17, 0], drip: [700, 4200, 0.09, 0], snow: [120, 520, 0.09, 1] };
function auWant() { const c = C.clk?.() || {}; return st().wxa === true && c.snd !== "off" && !!SND[kindNow]; }
function auSet(level) {
  if (!au && level <= 0) return;
  const ac = C.audio?.(); if (!ac) return;
  if (!au) {
    const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { l = (l + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = l * 2.6 + (Math.random() * 2 - 1) * 0.05; } // soft brown-ish noise, loops cleanly enough
    const src = ac.createBufferSource(); src.buffer = b; src.loop = true;
    const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    hp.type = "highpass"; lp.type = "lowpass"; g.gain.value = 0; lfo.frequency.value = 0.07; lg.gain.value = 0;
    lfo.connect(lg).connect(lp.frequency); src.connect(hp).connect(lp).connect(g).connect(ac.destination); src.start(); lfo.start();
    au = { ac, src, hp, lp, g, lg, lfo };
  }
  if (auK !== kindNow && SND[kindNow]) { auK = kindNow; const [h, l, , w] = SND[kindNow]; au.hp.frequency.value = h; au.lp.frequency.value = l; au.lg.gain.value = w ? 180 : 0; }
  const c = C.clk?.() || {}, v = Math.max(0, Math.min(1, c.vol ?? 0.8)), base = SND[kindNow]?.[2] || 0;
  au.g.gain.setTargetAtTime(Math.max(0, level) * v * base, au.ac.currentTime, 0.6);
}
function auOff() { if (au) au.g.gain.setTargetAtTime(0, au.ac.currentTime, 0.3); }
function stage() { return document.querySelector("#clk.bwg[open] #bw-stage"); }
function canRun() { return on() && !RM.matches && !document.hidden && !!stage() && !!st().on; }
function blocked() { return PANELS.some((id) => { const e = document.getElementById(id); return e && !e.hidden; }); }
function ensure() {
  const s = stage(); if (!s) return false;
  if (!cv || !cv.isConnected) { cv = document.createElement("canvas"); cv.id = "cr-wx"; cv.setAttribute("aria-hidden", "true"); s.prepend(cv); cx = cv.getContext("2d"); }
  const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1);
  if (w !== W || h !== Hh || d !== dpr) { W = w; Hh = h; dpr = d; cv.width = Math.round(w * d); cv.height = Math.round(h * d); cx.setTransform(d, 0, 0, d, 0, 0); }
  return true;
}
function seed(k, m) {
  const D = K[k], n = Math.round(D.n * m * Math.min(1.6, Math.max(0.6, (W * Hh) / (412 * 917))));
  P = Array.from({ length: n }, () => mk(D, true));
}
function mk(D, anywhere) {
  const up = D.v[1] < 0;
  return { x: r0(-20, W + 20), y: anywhere ? r0(0, Hh) : up ? Hh + r0(4, 30) : r0(-30, -4), v: r0(D.v[0], D.v[1]), z: r0(D.z[0], D.z[1]), c: D.c[Math.floor(Math.random() * D.c.length)], ph: r0(0, 6.28), rot: r0(0, 6.28), sp: r0(-1, 1) };
}
function occlude() {
  const s = stage(); rects = []; circs = []; if (!s) return;
  s.querySelectorAll(".bw-b").forEach((b) => { const q = b.getBoundingClientRect(); if (q.width) circs.push([q.left + q.width / 2, q.top + q.height / 2, q.width / 2 + 2]); });
  s.querySelectorAll(OCC).forEach((e) => { const q = e.getBoundingClientRect(); if (q.width && q.height) rects.push([q.left - 6, q.top - 6, q.right + 6, q.bottom + 6]); });
}
function hidden(x, y) {
  for (const q of rects) if (x > q[0] && x < q[2] && y > q[1] && y < q[3]) return true;
  for (const c of circs) { const dx = x - c[0], dy = y - c[1]; if (dx * dx + dy * dy < c[2] * c[2]) return true; }
  return false;
}
function draw(D, p) {
  cx.globalAlpha = D.a * I; cx.fillStyle = cx.strokeStyle = p.c;
  if (D.s === "line") { cx.lineWidth = 1; cx.beginPath(); const sx = (D.x || 0) / D.v[1] * p.z; cx.moveTo(p.x, p.y); cx.lineTo(p.x - sx, p.y - p.z); cx.stroke(); return; }
  if (D.s === "dot") { cx.beginPath(); cx.arc(p.x, p.y, p.z, 0, 6.283); cx.fill(); return; }
  if (D.s === "ring") { cx.lineWidth = 1; cx.beginPath(); cx.arc(p.x, p.y, p.z, 0, 6.283); cx.stroke(); return; }
  cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
  if (D.s === "leaf") { cx.beginPath(); cx.ellipse(0, 0, p.z, p.z * 0.45, 0, 0, 6.283); cx.fill(); }
  else if (D.s === "conf") cx.fillRect(-p.z / 2, -p.z / 4, p.z, p.z / 2);
  else if (D.s === "heart") { const z = p.z / 2; cx.beginPath(); cx.moveTo(0, z * 0.9); cx.bezierCurveTo(-z * 2.2, -z * 0.6, -z * 0.6, -z * 2, 0, -z * 0.7); cx.bezierCurveTo(z * 0.6, -z * 2, z * 2.2, -z * 0.6, 0, z * 0.9); cx.fill(); }
  cx.restore();
}
function frame(t) {
  raf = 0;
  if (!canRun()) return stop();
  if (blocked()) { clear(); auOff(); wait = setTimeout(() => { wait = 0; kick(); }, 800); return; }
  raf = requestAnimationFrame(frame);
  if (t - last < 33) return; // about 30 frames a second is plenty
  const dt = Math.min(0.1, (t - last) / 1000 || 0.033); last = t;
  if (!ensure()) return;
  mood(t);
  I = Math.max(0, Math.min(1, I + (tgt ? 1 : -1) * dt / 5));
  if (t - auT > 250) { auT = t; auSet(auWant() ? I : 0); }
  if (!I && !tgt) { clear(); cancelAnimationFrame(raf); raf = 0; wait = setTimeout(() => { wait = 0; kick(); }, 1000); return; } // calm spell: nothing to draw, check back in a second
  if (t - occT > 500) { occT = t; occlude(); }
  const D = K[kindNow]; if (!D) return;
  cx.clearRect(0, 0, W, Hh);
  const up = D.v[1] < 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; p.ph += dt * 1.4; p.rot += dt * p.sp * 1.2;
    p.y += p.v * dt; p.x += ((D.x || 0) + (D.w ? Math.sin(p.ph) * D.w : 0)) * dt;
    if ((!up && p.y > Hh + 20) || (up && p.y < -20) || p.x < -40 || p.x > W + 40) { P[i] = mk(D, false); continue; }
    if (!hidden(p.x, p.y)) draw(D, p);
  }
  cx.globalAlpha = 1;
}
function clear() { if (cx) cx.clearRect(0, 0, W, Hh); }
function stop() { auOff(); if (raf) cancelAnimationFrame(raf); raf = 0; if (wait) clearTimeout(wait); wait = 0; clear(); }
// Called on every HUD repaint: picks the weather and makes sure the loop is running (or stopped).
function kick() {
  if (!canRun()) { stop(); if (cv && (!on() || RM.matches)) { cv.remove(); cv = null; } return; }
  if (!ensure()) return;
  const { k, m } = kind(), key = k + m;
  if (key !== kindNow + (P.m || "")) { kindNow = k; seed(k, m); P.m = m; }
  occT = 0;
  if (!raf && !wait) { last = performance.now(); raf = requestAnimationFrame(frame); }
}
document.addEventListener("visibilitychange", () => (document.hidden ? stop() : kick()));
addEventListener("resize", () => { W = 0; occT = 0; });
RM.addEventListener?.("change", kick);
const force = (v, fade) => { fKey = fk(); tgt = v ? 1 : 0; if (!fade) I = tgt; nextFlip = performance.now() + 9e9; kick(); }; // test hook only
return { kick, stop, force, qa: () => ({ tgt, I: Math.round(I * 100) / 100, au: !!au, auG: au ? Math.round(au.g.gain.value * 1e4) / 1e4 : 0, k: kindNow, n: P.length, run: !!raf, rects: rects.length, circs: circs.length }) };
};
