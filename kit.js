/* Phone tools (v119): flashlight, level and angle finder, plumb bob, camera plumb line, ruler, magnifier, compass,
   sound meter, shop math. Everything runs on this phone. Camera and mic feeds never leave it and nothing is recorded.
   Sensors: tilt comes from the accelerometer (gravity), cross-checked against the orientation sensor so the sign is
   right on both iPhone and Android, then mapped into whatever way the screen is rotated. */
window.NMKit = function (H) {
"use strict";
const { $, $$, esc, save, toast } = H;
const S = () => H.S();
const K = () => (S().kit ||= {});
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const R = Math.PI / 180, D = 180 / Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- shell ----------
let dlg = null, cur = null, ups = [];
let rear = null; // { t: track } real flashlight, kept across flashlight re-renders
function rearOff() { if (!rear) return; try { rear.t.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {}); rear.t.stop(); } catch (e) {} rear = null; }
const onStop = (f) => ups.push(f);
function stopAll() { ups.splice(0).forEach((f) => { try { f(); } catch (e) {} }); }
function shell() {
  if (dlg) return dlg;
  dlg = document.createElement("dialog"); dlg.id = "kit"; dlg.className = "full kit"; dlg.setAttribute("aria-labelledby", "kit-t");
  dlg.innerHTML = `<div class="kit-top"><button class="btn ghost" id="kit-x">Close</button><h2 id="kit-t"></h2><button class="btn ghost sm" id="kit-hb" aria-expanded="false" aria-controls="kit-how">How to</button></div><div class="kit-how" id="kit-how" hidden></div><div class="kit-b" id="kit-b"></div>`;
  document.body.appendChild(dlg);
  $("#kit-x", dlg).onclick = () => dlg.close();
  $("#kit-hb", dlg).onclick = () => { const h = $("#kit-how", dlg), o = h.hidden; h.hidden = !o; $("#kit-hb", dlg).setAttribute("aria-expanded", o); $("#kit-hb", dlg).textContent = o ? "Hide how to" : "How to"; };
  dlg.addEventListener("close", () => { stopAll(); rearOff(); unwake(); cur = null; dlg.classList.remove("bare"); document.body.classList.remove("kit-on"); });
  return dlg;
}
function open(k) {
  if (k === "night") { fl().pre = true; save(); k = "flash"; }
  const T = TOOLS[k]; if (!T) return;
  const d = shell(); stopAll(); if (k !== "flash") rearOff(); cur = k;
  $("#kit-t", d).textContent = T.n;
  const how = $("#kit-how", d); how.hidden = true; how.innerHTML = `<ol>${T.how.map((s) => `<li>${s}</li>`).join("")}</ol>${T.src ? `<p class="muted sm">${T.src}</p>` : ""}`;
  $("#kit-hb", d).textContent = "How to"; $("#kit-hb", d).setAttribute("aria-expanded", "false");
  d.dataset.tool = k; d.classList.remove("bare");
  if (k === "flash" && fl().pre) fl().nw = "red";
  if (!d.open) d.showModal();
  document.body.classList.add("kit-on");
  const b = $("#kit-b", d); b.innerHTML = T.view(); T.start(b);
  if (T.wake) wake();
}
function rerender() { if (!cur) return; const T = TOOLS[cur], b = $("#kit-b", dlg); stopAll(); b.innerHTML = T.view(); T.start(b); }

// ---------- keep the screen awake while a tool is open ----------
let wl = null;
async function wake() { try { if (navigator.wakeLock) { wl = await navigator.wakeLock.request("screen"); } } catch (e) { wl = null; } }
function unwake() { try { wl && wl.release(); } catch (e) {} wl = null; }
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && cur && TOOLS[cur].wake) wake(); });

// ---------- gentle beep and buzz (off unless turned on) ----------
let actx = null;
function beep(f = 880, ms = 90, vol = 0.08) {
  try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === "suspended") actx.resume();
    const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.frequency.value = f; o.type = "sine";
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + ms / 1000 + 0.02); } catch (e) {}
}
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

// ---------- screen rotation ----------
function scrAngle() { const a = screen.orientation && typeof screen.orientation.angle === "number" ? screen.orientation.angle : typeof window.orientation === "number" ? window.orientation : 0; return ((a % 360) + 360) % 360; }
// device-frame vector -> what the user sees (x right, y up on the screen as currently drawn)
function toView(u) { const a = scrAngle() * R, c = Math.cos(a), s = Math.sin(a); return [u[0] * c - u[1] * s, u[0] * s + u[1] * c, u[2]]; }

// ---------- tilt sensor ----------
// cb gets the "up" unit vector in device coordinates (x right edge, y top edge, z out of the screen).
let motionOK = false;
async function askMotion() {
  try {
    if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") { const r = await DeviceMotionEvent.requestPermission(); if (r !== "granted") return false; }
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") { await DeviceOrientationEvent.requestPermission().catch(() => {}); }
    motionOK = true; return true;
  } catch (e) { return false; }
}
function listenTilt(cb, onNone) {
  let ori = null, sign = 0, f = null, gotM = false, gotAny = false;
  const cal = K().cal || null;
  let first = true;
  const emit = (v) => {
    if (first) { first = false; document.querySelectorAll("#kit [data-nm]").forEach((x) => { x.hidden = true; x.removeAttribute("data-nm"); }); }
    if (cal) { v = [v[0] - cal[0], v[1] - cal[1], v[2]]; }
    const n = Math.hypot(v[0], v[1], v[2]) || 1; v = v.map((x) => x / n);
    f = f ? f.map((x, i) => x + (v[i] - x) * 0.18) : v;
    const m = Math.hypot(f[0], f[1], f[2]) || 1; cb(f.map((x) => x / m));
  };
  const onO = (e) => {
    if (e.beta == null || e.gamma == null) return; gotAny = true;
    const b = e.beta * R, g = e.gamma * R; ori = [-Math.sin(g) * Math.cos(b), Math.sin(b), Math.cos(g) * Math.cos(b)];
    if (!gotM) emit(ori.slice());
  };
  const onM = (e) => {
    const a = e.accelerationIncludingGravity; if (!a || a.x == null || a.y == null || a.z == null) return;
    let v = [a.x, a.y, a.z]; const n = Math.hypot(...v); if (n < 3 || n > 20) return; gotM = true; gotAny = true;
    v = v.map((x) => x / n);
    if (ori) { const d = v[0] * ori[0] + v[1] * ori[1] + v[2] * ori[2]; if (Math.abs(d) > 0.6) sign = d > 0 ? 1 : -1; }
    const s = sign || (IOS ? -1 : 1);
    emit(v.map((x) => x * s));
  };
  addEventListener("deviceorientation", onO); addEventListener("devicemotion", onM);
  const t = setTimeout(() => { if (!gotAny && onNone) onNone(); }, 1200);
  return () => { clearTimeout(t); removeEventListener("deviceorientation", onO); removeEventListener("devicemotion", onM); };
}
// Shared "motion is off" box (iPhone asks permission once per visit; must come from a tap)
function noMotionBox(b, retry) {
  const box = $(".kit-perm", b); if (!box) return;
  box.hidden = false; box.setAttribute("data-nm", "");
  box.innerHTML = IOS || (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function")
    ? `<p><b>Tilt sensor is off.</b> iPhone asks once per visit.</p><button class="btn primary lg" data-kit-perm>Turn on motion</button>`
    : `<p><b>No tilt sensor reading.</b> This needs a phone or tablet. On a computer there's nothing to measure.</p>`;
  const p = $("[data-kit-perm]", box); if (p) p.onclick = async () => { const ok = await askMotion(); if (ok) { box.hidden = true; retry(); } else box.innerHTML = `<p><b>Motion access was blocked.</b> In iPhone Settings, open Safari, then turn on Motion & Orientation Access. Then close and reopen this tool.</p>`; };
}

// ---------- number formatting ----------
const f1 = (x) => (Math.abs(x) < 0.05 ? 0 : x).toFixed(1);
function frac(inches, den = 16) {
  const neg = inches < 0; let n = Math.round(Math.abs(inches) * den); let w = Math.floor(n / den), r = n % den, d = den;
  while (r && r % 2 === 0) { r /= 2; d /= 2; }
  const s = r ? (w ? `${w} ${r}/${d}` : `${r}/${d}`) : `${w}`;
  return (neg && n ? "-" : "") + s;
}
function ftIn(inches, den = 16) {
  const neg = inches < 0, a = Math.round(Math.abs(inches) * den) / den, ft = Math.floor(a / 12), i = a - ft * 12;
  return (neg ? "-" : "") + (ft ? `${ft}' ${frac(i, den)}"` : `${frac(i, den)}"`);
}
const perFt = (deg) => Math.tan(Math.abs(deg) * R) * 12;
const slopeTxt = (deg) => { const pf = perFt(deg); return `${(Math.tan(Math.abs(deg) * R) * 100).toFixed(1)}% · ${pf < 1 / 32 ? "0" : frac(pf, 16)} in per ft`; };

// ---------- camera ----------
async function camera(video, opts = {}) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error("nocam");
  const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: opts.w || 1920 }, height: { ideal: opts.h || 1080 } } });
  video.srcObject = s; video.setAttribute("playsinline", ""); video.muted = true; await video.play().catch(() => {});
  onStop(() => { s.getTracks().forEach((t) => t.stop()); video.srcObject = null; });
  return s.getVideoTracks()[0];
}
const caps = (t) => { try { return t.getCapabilities ? t.getCapabilities() : {}; } catch (e) { return {}; } };
async function torch(t, on) { try { await t.applyConstraints({ advanced: [{ torch: !!on }] }); return true; } catch (e) { return false; } }
const camErr = (e) => `<div class="kit-perm"><p><b>${e && e.name === "NotAllowedError" ? "Camera access was blocked." : "Couldn't open the camera."}</b> ${e && e.name === "NotAllowedError" ? (IOS ? "In iPhone Settings, open Safari, then Camera, and pick Allow or Ask. Then close and reopen this tool." : "Tap the lock or settings icon next to the web address and allow the camera, then reopen this tool.") : "Another app may be using it, or this device has no camera."}</p></div>`;

// =====================================================================
// FLASHLIGHT
// =====================================================================
const COLORS = [["white", "White", "#ffffff"], ["warm", "Warm", "#ffd9a0"], ["red", "Red (night)", "#ff1a00"], ["amber", "Amber", "#ffab00"], ["green", "Green", "#33ff66"], ["blue", "Blue", "#3d7bff"], ["pick", "Any color", null]];
const FMODES = [["on", "Steady"], ["candle", "Candle"], ["pulse", "Slow pulse"], ["beacon", "Beacon"], ["sos", "SOS"], ["morse", "Morse message"], ["strobe", "Strobe"]];
const MORSE = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-", l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--", x: "-..-", y: "-.--", z: "--..", 0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----." };
// Morse as [on?, units] steps. 1 unit = dot.
function morseSteps(txt) {
  const out = []; const words = String(txt).toLowerCase().split(/\s+/).filter(Boolean);
  words.forEach((w, wi) => { [...w].forEach((ch, ci) => { const c = MORSE[ch]; if (!c) return; [...c].forEach((s, si) => { out.push([1, s === "." ? 1 : 3]); if (si < c.length - 1) out.push([0, 1]); }); if (ci < w.length - 1) out.push([0, 3]); }); if (wi < words.length - 1) out.push([0, 7]); });
  if (out.length) out.push([0, 7]); return out;
}
const fl = () => (K().fl ||= { c: "white", m: "on", br: 100, hue: 200, sp: 2, msg: "SOS", unit: 220, rear: false });
function vFlash() {
  const F = fl();
  const N = !!F.pre;
  return `<div class="kit-light" id="fl-light" role="button" tabindex="0" aria-label="Light. Tap to show or hide controls"></div>
  ${N ? `<button class="kit-fl-sw ${F.nw === "white" ? "w" : ""}" id="fl-sw" aria-label="${F.nw === "white" ? "Switch back to red light" : "Switch to white light"}">${F.nw === "white" ? "Back to red" : "Switch to white"}</button>` : ""}
  <div class="kit-fl-ui" id="fl-ui">
    <div class="kit-row"><span class="kit-lbl">Preset</span><div class="chips"><button aria-pressed="${N}" id="fl-pre">Night: red, one tap for white</button></div></div>
    ${N ? `<p class="muted sm">Night preset is on. The flashlight always opens on red, which keeps your night vision and won't wake anyone. The big button flips to full white and back. Turn the preset off for other colors and modes.</p>` : ""}
    <div class="kit-row" ${N ? "hidden" : ""}><span class="kit-lbl">Color</span><div class="chips" role="radiogroup" aria-label="Light color">${COLORS.map(([k, l, c]) => `<button role="radio" aria-checked="${F.c === k}" data-flc="${k}">${c ? `<span class="kit-sw" style="background:${c}"></span>` : ""}${l}</button>`).join("")}</div></div>
    ${F.c === "pick" ? `<label class="kit-row"><span class="kit-lbl">Hue</span><input type="range" min="0" max="359" value="${F.hue}" id="fl-hue" class="kit-range hue" aria-label="Color hue"></label>` : ""}
    <label class="kit-row"><span class="kit-lbl">${N ? "Red brightness" : "Brightness"}</span><input type="range" min="10" max="100" value="${N ? F.nbr || 40 : F.br}" id="fl-br" class="kit-range" aria-label="Brightness"></label>
    <div class="kit-row" ${N ? "hidden" : ""}><span class="kit-lbl">Mode</span><div class="chips" role="radiogroup" aria-label="Light mode">${FMODES.map(([k, l]) => `<button role="radio" aria-checked="${F.m === k}" data-flm="${k}">${l}</button>`).join("")}</div></div>
    ${!N && F.m === "strobe" ? `<p class="kit-warn">Flashing light. Skip this if flashing bothers you or you've ever had a seizure from it. Capped at 2.5 flashes a second.</p><div class="chips" role="radiogroup" aria-label="Strobe speed">${[[1, "Slow"], [1.7, "Medium"], [2.5, "Fast"]].map(([v, l]) => `<button role="radio" aria-checked="${F.sp === v}" data-fls="${v}">${l}</button>`).join("")}</div>` : ""}
    ${!N && F.m === "morse" ? `<label class="kit-row"><span class="kit-lbl">Message</span><input id="fl-msg" class="kit-in" maxlength="40" value="${esc(F.msg)}" autocapitalize="characters" aria-label="Morse message"></label><div class="chips" role="radiogroup" aria-label="Morse speed">${[[320, "Slow"], [220, "Normal"], [140, "Fast"]].map(([v, l]) => `<button role="radio" aria-checked="${F.unit === v}" data-flu="${v}">${l}</button>`).join("")}</div><p class="muted sm" id="fl-mc"></p>` : ""}
    ${!N && F.m === "sos" ? `<p class="muted sm">Three short, three long, three short, over and over. The signal for help, seen from far away at night.</p>` : ""}
    <div class="kit-row" id="fl-rear-row"></div>
    <p class="muted sm">Tap the light to hide these controls. Your screen stays on while this is open.</p>
  </div>`;
}
function sFlash(b) {
  const F = fl(), L = $("#fl-light", b), ui = $("#fl-ui", b);
  let on = true, tm = 0, raf = 0, rearT = null, rearOn = false;
  const N = !!F.pre;
  const col = () => N ? (F.nw === "white" ? "#ffffff" : "#ff1a00") : F.c === "pick" ? `hsl(${F.hue} 100% 55%)` : COLORS.find((c) => c[0] === F.c)[2];
  const paint = (lvl) => { L.style.background = col(); L.style.opacity = String(((N ? (F.nw === "white" ? 100 : F.nbr || 40) : F.br) / 100) * lvl); if (rearT && rearOn !== lvl > 0.5) { rearOn = lvl > 0.5; torch(rearT, rearOn); } };
  const stopFx = () => { clearTimeout(tm); cancelAnimationFrame(raf); };
  const run = () => {
    stopFx(); const m = N ? "on" : F.m;
    if (m === "on") return paint(1);
    if (m === "candle") { let v = 0.85; const tick = () => { v += (0.75 + Math.random() * 0.25 - v) * 0.12; paint(v); tm = setTimeout(tick, 70); }; return tick(); }
    if (m === "pulse") { const t0 = performance.now(); const tick = (t) => { paint(0.35 + 0.65 * (0.5 - 0.5 * Math.cos(((t - t0) / 4000) * 2 * Math.PI))); raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return; }
    if (m === "beacon") { const tick = () => { paint(1); tm = setTimeout(() => { paint(0); tm = setTimeout(tick, 1800); }, 200); }; return tick(); }
    if (m === "strobe") { const per = 1000 / F.sp; const tick = () => { paint(1); tm = setTimeout(() => { paint(0); tm = setTimeout(tick, per - 120); }, 120); }; return tick(); }
    const steps = morseSteps(m === "sos" ? "sos" : F.msg || "sos"), u = m === "sos" ? 220 : F.unit; let i = 0;
    if (!steps.length) return paint(1);
    const tick = () => { const [o, n] = steps[i]; paint(o); i = (i + 1) % steps.length; tm = setTimeout(tick, n * u); }; tick();
  };
  const showMc = () => { const mc = $("#fl-mc", b); if (mc) mc.textContent = [...(F.msg || "").toLowerCase()].map((c) => c === " " ? "/" : MORSE[c] || "").filter(Boolean).join(" ") || "Letters and numbers only."; };
  onStop(stopFx);
  const tog = () => { on = !on; ui.hidden = !on; dlg.classList.toggle("bare", !on); };
  L.onclick = tog; L.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tog(); } };
  $$("[data-flc]", b).forEach((x) => x.onclick = () => { F.c = x.dataset.flc; save(); keepRear(); });
  $$("[data-flm]", b).forEach((x) => x.onclick = () => { F.m = x.dataset.flm; save(); keepRear(); });
  $$("[data-fls]", b).forEach((x) => x.onclick = () => { F.sp = +x.dataset.fls; save(); keepRear(); });
  $$("[data-flu]", b).forEach((x) => x.onclick = () => { F.unit = +x.dataset.flu; save(); keepRear(); });
  const br = $("#fl-br", b); br.oninput = () => { if (N) F.nbr = +br.value; else F.br = +br.value; save(); run(); };
  $("#fl-pre", b).onclick = () => { F.pre = !F.pre; F.nw = "red"; save(); rerender(); };
  const sw = $("#fl-sw", b); if (sw) sw.onclick = () => { F.nw = F.nw === "white" ? "red" : "white"; save(); sw.classList.toggle("w", F.nw === "white"); sw.textContent = F.nw === "white" ? "Back to red" : "Switch to white"; sw.setAttribute("aria-label", F.nw === "white" ? "Switch back to red light" : "Switch to white light"); run(); };
  const hu = $("#fl-hue", b); if (hu) hu.oninput = () => { F.hue = +hu.value; save(); run(); };
  const ms = $("#fl-msg", b); if (ms) ms.oninput = () => { F.msg = ms.value.replace(/[^a-z0-9 ]/gi, "").slice(0, 40); save(); showMc(); run(); };
  showMc();
  function keepRear() { rerender(); }
  // Real (rear) flashlight: Android Chrome and some others. iPhone doesn't let web apps use it.
  const rr = $("#fl-rear-row", b);
  const rearUi = (msg) => { rr.innerHTML = msg; const x = $("[data-flr]", rr); if (x) x.onclick = rearStart; const y = $("[data-flr-off]", rr); if (y) y.onclick = () => { F.rear = false; save(); rearOff(); rerender(); }; };
  const rearOnUi = () => rearUi(`<span class="kit-lbl">Real flashlight</span><span class="kit-ok">On</span><button class="btn ghost sm" data-flr-off>Turn off</button>`);
  async function rearStart() {
    rearUi(`<p class="muted sm">Starting the real flashlight...</p>`);
    try {
      const s2 = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" } } }), t = s2.getVideoTracks()[0];
      if (!caps(t).torch) { t.stop(); rearUi(`<p class="muted sm">This phone's browser won't share the real flashlight with web apps. The screen light is the backup.</p>`); F.rear = false; save(); return; }
      rear = { t }; rearT = t; rearOn = null; F.rear = true; save(); rearOnUi(); run();
    } catch (e) { rearUi(`<p class="muted sm">${e && e.name === "NotAllowedError" ? "The real flashlight is part of the camera, so it needs camera permission. The screen light still works." : "Couldn't reach the real flashlight. The screen light still works."}</p>`); F.rear = false; save(); }
  }
  if (IOS) rearUi(`<p class="muted sm">iPhone doesn't let web apps turn on the real flashlight. For that, swipe down for Control Center. This screen light works anywhere.</p>`);
  else if (rear) { rearT = rear.t; rearOn = null; rearOnUi(); }
  else if (F.rear) rearStart();
  else rearUi(`<span class="kit-lbl">Real flashlight</span><button class="btn ghost sm" data-flr>Use it too</button><span class="muted sm">Uses the camera light. Works on most Android phones.</span>`);
  run();
}

// =====================================================================
// LEVEL and ANGLE FINDER
// =====================================================================
const lv = () => (K().lv ||= { snd: false, zero: null });
function vLevel() {
  const L = lv();
  return `<div class="kit-perm" hidden></div>
  <div class="kit-lv" id="lv">
    <div class="kit-vial-s" id="lv-s" aria-hidden="true"><div class="kit-ring r1"></div><div class="kit-ring r2"></div><div class="kit-cross"></div><div class="kit-bub" id="lv-sb"></div></div>
    <div class="kit-vial-e" id="lv-e" aria-hidden="true" hidden><div class="kit-tube"><span class="kit-mk l"></span><span class="kit-mk r"></span><div class="kit-bub e" id="lv-eb"></div></div></div>
    <div class="kit-read" aria-live="polite"><div class="kit-big" id="lv-a">--</div><div class="kit-sub" id="lv-st">Waiting for the tilt sensor...</div><div class="kit-sub2" id="lv-sl"></div></div>
    <div class="kit-mode muted sm" id="lv-m"></div>
  </div>
  <div class="kit-bar">
    <button class="btn ghost" id="lv-hold" aria-pressed="false">Hold</button>
    <button class="btn ghost" id="lv-zero">${L.zero ? "Clear zero" : "Set zero"}</button>
    <button class="btn ghost" id="lv-cal">Calibrate</button>
    <button class="btn ghost" id="lv-snd" aria-pressed="${L.snd}">${L.snd ? "Sound on" : "Sound off"}</button>
  </div>
  <div class="kit-calbox" id="lv-calbox" hidden></div>`;
}
function sLevel(b) {
  const L = lv(); let u = null, mode = "s", hold = false, wasLvl = false, cal = 0, m1 = null;
  const sb = $("#lv-sb", b), eb = $("#lv-eb", b), A = $("#lv-a", b), ST = $("#lv-st", b), SL = $("#lv-sl", b), MD = $("#lv-m", b);
  const draw = () => {
    if (!u || hold) return;
    const v = toView(u), z = v[2];
    if (mode === "s" && Math.abs(z) < 0.55) mode = "e"; else if (mode === "e" && Math.abs(z) > 0.8) mode = "s";
    $("#lv-s", b).hidden = mode !== "s"; $("#lv-e", b).hidden = mode !== "e";
    let shown, lvl;
    if (mode === "s") {
      let tx = Math.atan2(v[0], Math.abs(z)) * D, ty = Math.atan2(v[1], Math.abs(z)) * D;
      if (L.zero && L.zero.m === "s") { tx -= L.zero.x; ty -= L.zero.y; }
      const t = Math.hypot(tx, ty); lvl = t < 0.3; shown = t;
      const k = 13 / 1; sb.style.transform = `translate(${clamp(tx * k, -112, 112)}px, ${clamp(-ty * k, -112, 112)}px)`;
      A.textContent = `${f1(t)}°`;
      const parts = []; if (Math.abs(tx) >= 0.3) parts.push(tx > 0 ? `right side high ${f1(Math.abs(tx))}°` : `left side high ${f1(Math.abs(tx))}°`); if (Math.abs(ty) >= 0.3) parts.push(ty > 0 ? `top high ${f1(Math.abs(ty))}°` : `bottom high ${f1(Math.abs(ty))}°`);
      ST.textContent = lvl ? "Level" : parts.join(", ").replace(/^./, (c) => c.toUpperCase());
      SL.textContent = lvl ? "Flat both ways" : slopeTxt(t);
      MD.textContent = L.zero && L.zero.m === "s" ? "Lying flat · measuring from your zero" : "Lying flat · checks both directions";
    } else {
      let a = Math.atan2(v[0], v[1]) * D; a = ((a + 45) % 90 + 90) % 90 - 45;
      if (L.zero && L.zero.m === "e") a = ((a - L.zero.a + 45) % 90 + 90) % 90 - 45;
      lvl = Math.abs(a) < 0.25; shown = Math.abs(a);
      eb.style.transform = `translateX(${clamp(a * 14, -130, 130)}px)`;
      A.textContent = `${f1(Math.abs(a))}°`;
      ST.textContent = lvl ? "Level / plumb" : a > 0 ? "Right end high" : "Left end high";
      SL.textContent = lvl ? "Edges are true" : `${slopeTxt(a)} · ${frac(Math.tan(Math.abs(a) * R) * 48, 16)} in over 4 ft`;
      MD.textContent = L.zero && L.zero.m === "e" ? "On its edge · measuring from your zero" : "On its edge · bottom edge level, side edges plumb";
    }
    $("#lv", b).classList.toggle("ok", lvl);
    if (lvl && !wasLvl && L.snd) { beep(1046, 110); buzz(30); }
    wasLvl = lvl;
  };
  const start = () => onStop(listenTilt((x) => { u = x; if (!cal) draw(); else calTick(x); }, () => noMotionBox(b, start)));
  start();
  // Hold
  const hb = $("#lv-hold", b); hb.onclick = () => { hold = !hold; hb.setAttribute("aria-pressed", hold); hb.textContent = hold ? "Holding. Tap to release" : "Hold"; };
  // Zero (angle finder)
  $("#lv-zero", b).onclick = () => {
    if (L.zero) { L.zero = null; save(); toast("Zero cleared. Reading true level again."); return rerender(); }
    if (!u) return; const v = toView(u);
    if (mode === "s") { const z = Math.abs(v[2]); L.zero = { m: "s", x: Math.atan2(v[0], z) * D, y: Math.atan2(v[1], z) * D }; }
    else { let a = Math.atan2(v[0], v[1]) * D; a = ((a + 45) % 90 + 90) % 90 - 45; L.zero = { m: "e", a }; }
    save(); toast("Zero set. Now it reads the angle from here."); rerender();
  };
  $("#lv-snd", b).onclick = () => { L.snd = !L.snd; save(); if (L.snd) beep(880, 80); rerender(); };
  // Calibrate: lay flat, read, turn 180 degrees on the same spot, read again. The average is the phone's own error.
  const cb = $("#lv-calbox", b);
  let avg = [], need = 0;
  function calTick(x) { if (need) { avg.push(x); if (avg.length >= need) { need = 0; calStep(); } } }
  function calStep() {
    const m = avg.reduce((s, x) => [s[0] + x[0], s[1] + x[1]], [0, 0]).map((s) => s / avg.length);
    if (cal === 1) { m1 = m; cal = 2; cb.innerHTML = `<p><b>Step 2 of 2.</b> Turn the phone around (180°) on the same spot, so the top points the other way. Then tap Read.</p><div class="cta-row"><button class="btn primary" data-cr2>Read</button><button class="btn ghost" data-cx>Cancel</button></div>`; bindCal(); }
    else if (cal === 2) {
      const old = K().cal || [0, 0];
      // raw readings had the old calibration subtracted; add it back before averaging
      K().cal = [old[0] + (m1[0] + m[0]) / 2, old[1] + (m1[1] + m[1]) / 2]; save(); cal = 0;
      cb.innerHTML = `<p><b>Calibrated.</b> Offset saved on this phone. Redo it if you drop the phone or change cases.</p><div class="cta-row"><button class="btn ghost" data-cdone>Done</button></div>`; bindCal();
    }
  }
  function bindCal() {
    const g = (s, f) => { const e = $(s, cb); if (e) e.onclick = f; };
    g("[data-cr1]", () => { cal = 1; avg = []; need = 40; cb.querySelector("p").innerHTML = "<b>Reading.</b> Hold still..."; });
    g("[data-cr2]", () => { avg = []; need = 40; cb.querySelector("p").innerHTML = "<b>Reading.</b> Hold still..."; });
    g("[data-cx]", () => { cal = 0; need = 0; cb.hidden = true; });
    g("[data-creset]", () => { delete K().cal; save(); cal = 0; cb.hidden = true; toast("Calibration reset."); rerender(); });
    g("[data-cdone]", () => { cb.hidden = true; rerender(); });
  }
  $("#lv-cal", b).onclick = () => { cb.hidden = false; cal = 0; cb.innerHTML = `<p><b>Step 1 of 2.</b> Lay the phone flat on a table, screen up, away from the edge. Mark where it sits with your finger. Tap Read.</p><p class="muted sm">The table doesn't need to be level. Two readings, turned around, cancel out the table and leave the phone's own error. Take it out of a lumpy case first.</p><div class="cta-row"><button class="btn primary" data-cr1>Read</button><button class="btn ghost" data-cx>Cancel</button>${K().cal ? `<button class="btn ghost" data-creset>Reset</button>` : ""}</div>`; bindCal(); };
}

// =====================================================================
// PLUMB BOB (phone against a post) and CAMERA PLUMB LINE
// =====================================================================
function vPlumb() {
  return `<div class="kit-perm" hidden></div>
  <div class="kit-pb ${K().pbs ? "sun" : ""}" id="pb">
    <svg class="kit-pbsvg" viewBox="-100 0 200 300" aria-hidden="true"><line x1="-100" y1="270" x2="100" y2="270" class="kit-pb-g"/><line x1="0" y1="10" x2="0" y2="270" class="kit-pb-ref"/><g id="pb-sw"><line x1="0" y1="10" x2="0" y2="230" class="kit-pb-str"/><path d="M0 262 L-14 236 Q0 222 14 236 Z" class="kit-pb-bob"/></g><circle cx="0" cy="10" r="5" class="kit-pb-pin"/></svg>
    <div class="kit-pb-r" aria-live="polite">
      <div><span class="kit-lbl">Side to side</span><b class="kit-mid" id="pb-lr">--</b><span class="kit-sub" id="pb-lrt"></span></div>
      <div><span class="kit-lbl">Toward / away</span><b class="kit-mid" id="pb-fb">--</b><span class="kit-sub" id="pb-fbt"></span></div>
    </div>
    <p class="muted sm kit-c">Hold the back of the phone flat against the post or wall, screen facing you. Check two sides of a post, at a right angle, for a full read.</p>
  </div>
  <div class="kit-bar"><button class="btn ghost" id="pb-sun" aria-pressed="${!!K().pbs}">${K().pbs ? "Bright day: on" : "Bright day: off"}</button><button class="btn ghost" id="pb-cam">Camera plumb line</button></div>`;
}
function sPlumb(b) {
  let u = null; const sw = $("#pb-sw", b);
  const over = (deg, len) => frac(Math.tan(Math.abs(deg) * R) * len, 16);
  const draw = () => {
    if (!u) return; const v = toView(u);
    const lr = Math.atan2(v[0], v[1]) * D, fb = Math.atan2(-v[2], Math.hypot(v[0], v[1])) * D;
    sw.setAttribute("transform", `rotate(${clamp(lr * 4, -40, 40)} 0 10)`);
    const okL = Math.abs(lr) < 0.3, okF = Math.abs(fb) < 0.3;
    $("#pb-lr", b).textContent = `${f1(Math.abs(lr))}°`; $("#pb-fb", b).textContent = `${f1(Math.abs(fb))}°`;
    $("#pb-lrt", b).textContent = okL ? "Plumb" : `Top leans ${lr > 0 ? "left" : "right"}\n${over(lr, 48)} in\nover 4 ft`;
    $("#pb-fbt", b).textContent = Math.abs(v[1]) < 0.5 ? "Hold the phone upright" : okF ? "Plumb" : `Top leans ${fb > 0 ? "toward you" : "away"}\n${over(fb, 48)} in\nover 4 ft`;
    $("#pb", b).classList.toggle("ok", okL && okF && Math.abs(v[1]) > 0.5);
  };
  const start = () => onStop(listenTilt((x) => { u = x; draw(); }, () => noMotionBox(b, start)));
  start();
  $("#pb-cam", b).onclick = () => open("cam");
  $("#pb-sun", b).onclick = () => { K().pbs = !K().pbs; save(); rerender(); };
}
function vCam() {
  return `<div class="kit-cam" id="cam"><video id="cam-v" playsinline muted></video>
    <svg class="kit-cam-o" id="cam-o" aria-hidden="true"><g id="cam-g"><line id="cam-vl" class="kit-cl"/><line id="cam-hl" class="kit-cl h"/></g></svg>
    <div class="kit-cam-r" aria-live="polite"><b id="cam-a">--</b><span id="cam-t">Gold line is true vertical</span></div></div>
  <div class="kit-perm" hidden></div>
  <div class="kit-bar"><button class="btn ghost" id="cam-fz" aria-pressed="false">Freeze</button><button class="btn ghost" id="cam-h" aria-pressed="true">Level line on</button><button class="btn ghost" id="cam-c">Center line</button></div>`;
}
function sCam(b) {
  const vd = $("#cam-v", b), o = $("#cam-o", b), g = $("#cam-g", b), vl = $("#cam-vl", b), hl = $("#cam-hl", b);
  let u = null, fz = false, off = 0, showH = true;
  camera(vd).catch((e) => { $("#cam", b).outerHTML = camErr(e); });
  const draw = () => {
    if (!u || fz) return; const v = toView(u), W = o.clientWidth, Hh = o.clientHeight, cx = W / 2 + off, cy = Hh / 2, L = Math.hypot(W, Hh);
    const a = Math.atan2(v[0], v[1]) * D;
    vl.setAttribute("x1", cx); vl.setAttribute("x2", cx); vl.setAttribute("y1", cy - L); vl.setAttribute("y2", cy + L);
    hl.setAttribute("x1", cx - L); hl.setAttribute("x2", cx + L); hl.setAttribute("y1", cy); hl.setAttribute("y2", cy); hl.style.display = showH ? "" : "none";
    g.setAttribute("transform", `rotate(${a} ${cx} ${cy})`);
    $("#cam-a", b).textContent = `Phone tilted ${f1(Math.abs(a))}°`;
  };
  const start = () => onStop(listenTilt((x) => { u = x; draw(); }, () => noMotionBox(b, start)));
  start();
  let dx = null;
  o.addEventListener("pointerdown", (e) => { dx = e.clientX - off; o.setPointerCapture(e.pointerId); });
  o.addEventListener("pointermove", (e) => { if (dx != null) { off = clamp(e.clientX - dx, -o.clientWidth / 2 + 10, o.clientWidth / 2 - 10); const f = fz; fz = false; draw(); fz = f; } });
  o.addEventListener("pointerup", () => { dx = null; });
  const fb = $("#cam-fz", b); fb.onclick = () => { fz = !fz; fb.setAttribute("aria-pressed", fz); fb.textContent = fz ? "Unfreeze" : "Freeze"; if (fz) vd.pause(); else vd.play().catch(() => {}); };
  const hb = $("#cam-h", b); hb.onclick = () => { showH = !showH; hb.setAttribute("aria-pressed", showH); hb.textContent = showH ? "Level line on" : "Level line off"; const f = fz; fz = false; draw(); fz = f; };
  $("#cam-c", b).onclick = () => { off = 0; const f = fz; fz = false; draw(); fz = f; };
}

// =====================================================================
// RULER (two handles, calibrate once with a card or a quarter)
// =====================================================================
const ru = () => (K().ru ||= { ppi: 160, u: "in", den: 16 });
function vRuler() {
  const Rr = ru();
  return `<div class="kit-ru" id="ru"><canvas id="ru-c" aria-hidden="true"></canvas>
    <div class="kit-h a" id="ru-a" role="slider" tabindex="0" aria-label="Top marker"></div><div class="kit-h b" id="ru-b" role="slider" tabindex="0" aria-label="Bottom marker"></div>
    <div class="kit-ru-r" aria-live="polite"><b id="ru-v">--</b><span id="ru-v2"></span></div></div>
  <div class="kit-bar"><div class="chips" role="radiogroup" aria-label="Units">${[["in", "Inches"], ["cm", "Centimeters"]].map(([k, l]) => `<button role="radio" aria-checked="${Rr.u === k}" data-ruu="${k}">${l}</button>`).join("")}</div>
  ${Rr.u === "in" ? `<div class="chips" role="radiogroup" aria-label="Fraction">${[[8, "1/8"], [16, "1/16"], [32, "1/32"]].map(([v, l]) => `<button role="radio" aria-checked="${Rr.den === v}" data-rud="${v}">${l}</button>`).join("")}</div>` : ""}
  <button class="btn ghost" id="ru-cal">${Rr.cal ? "Recalibrate" : "Calibrate (do this once)"}</button></div>
  ${Rr.cal ? "" : `<p class="kit-warn">Not calibrated yet. Phone screens vary, so readings may be off by a few percent until you calibrate with a card or a quarter.</p>`}`;
}
function sRuler(b) {
  const Rr = ru(), cv = $("#ru-c", b), box = $("#ru", b), ha = $("#ru-a", b), hb = $("#ru-b", b);
  let ya = 40, yb = 40 + Rr.ppi * 2;
  const draw = () => {
    const W = box.clientWidth, Hh = box.clientHeight, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = Hh * dpr; cv.style.width = W + "px"; cv.style.height = Hh + "px";
    yb = clamp(yb, 0, Hh); ya = clamp(ya, 0, Hh);
    const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, Hh);
    const top = Math.min(ya, yb), bot = Math.max(ya, yb);
    c.fillStyle = "rgba(255,181,71,.10)"; c.fillRect(0, top, W, bot - top);
    c.strokeStyle = "#F3F1EA"; c.fillStyle = "#F3F1EA"; c.font = "600 15px system-ui, sans-serif"; c.lineWidth = 1;
    const ppu = Rr.u === "in" ? Rr.ppi : Rr.ppi / 2.54, sub = Rr.u === "in" ? 16 : 10;
    for (let i = 0; ; i++) { const y = top + (i * ppu) / sub; if (y > Hh) break; const big = i % sub === 0, mid = Rr.u === "in" ? i % 8 === 0 : i % 5 === 0, q = Rr.u === "in" && i % 4 === 0;
      const len = big ? 46 : mid ? 32 : q ? 24 : 14; c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(len, y + 0.5); c.stroke(); if (big && i) c.fillText(String(i / sub), len + 6, y + 5); }
    for (let i = 1; ; i++) { const y = top - (i * ppu) / sub; if (y < 0) break; const big = i % sub === 0, len = big ? 46 : 10; c.globalAlpha = 0.35; c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(len, y + 0.5); c.stroke(); c.globalAlpha = 1; }
    ha.style.top = ya + "px"; hb.style.top = yb + "px";
    const px = bot - top, inch = px / Rr.ppi;
    $("#ru-v", b).textContent = Rr.u === "in" ? `${frac(inch, Rr.den)} in` : `${(inch * 2.54).toFixed(1)} cm`;
    $("#ru-v2", b).textContent = Rr.u === "in" ? `${(inch * 25.4).toFixed(1)} mm` : `${frac(inch, 16)} in`;
  };
  const drag = (h, set) => { let on = false; h.addEventListener("pointerdown", (e) => { on = true; h.setPointerCapture(e.pointerId); e.preventDefault(); });
    h.addEventListener("pointermove", (e) => { if (!on) return; const r = box.getBoundingClientRect(); set(e.clientY - r.top); draw(); });
    h.addEventListener("pointerup", () => { on = false; }); h.addEventListener("pointercancel", () => { on = false; });
    h.addEventListener("keydown", (e) => { const st = e.shiftKey ? 10 : 1; if (e.key === "ArrowDown") { set((h === ha ? ya : yb) + st); draw(); e.preventDefault(); } if (e.key === "ArrowUp") { set((h === ha ? ya : yb) - st); draw(); e.preventDefault(); } }); };
  drag(ha, (y) => { ya = y; }); drag(hb, (y) => { yb = y; });
  const ro = new ResizeObserver(draw); ro.observe(box); onStop(() => ro.disconnect());
  $$("[data-ruu]", b).forEach((x) => x.onclick = () => { Rr.u = x.dataset.ruu; save(); rerender(); });
  $$("[data-rud]", b).forEach((x) => x.onclick = () => { Rr.den = +x.dataset.rud; save(); rerender(); });
  $("#ru-cal", b).onclick = () => open("rucal");
  draw();
}
const REFS = [["card", "Bank card, short side", 2.125], ["quarter", "US quarter, across", 0.955], ["bill", "Dollar bill, short side", 2.61]];
function vRuCal() {
  const Rr = ru(), r = REFS.find((x) => x[0] === (Rr.ref || "card"));
  return `<p class="kit-c">Hold the ${r[0] === "quarter" ? "quarter flat on the screen" : r[0] === "card" ? "card flat on the screen, short side up and down" : "bill against the screen, short side up and down"}. Slide until the gold box is exactly as tall as it.</p>
  <div class="chips kit-c" role="radiogroup" aria-label="What you're measuring with">${REFS.map(([k, l]) => `<button role="radio" aria-checked="${r[0] === k}" data-rcr="${k}">${l}</button>`).join("")}</div>
  <div class="kit-rc"><div class="kit-rc-box ${r[0] === "quarter" ? "round" : ""}" id="rc-box"></div></div>
  <div class="kit-bar"><button class="btn ghost" data-rcs="-1" aria-label="Smaller">−</button><input type="range" id="rc-r" class="kit-range" min="100" max="260" step="0.5" value="${Rr.ppi}" aria-label="Size"><button class="btn ghost" data-rcs="1" aria-label="Bigger">+</button></div>
  <div class="kit-bar"><button class="btn primary lg" id="rc-ok">Save</button><button class="btn ghost" id="rc-x">Cancel</button></div>`;
}
function sRuCal(b) {
  const Rr = ru(), r = REFS.find((x) => x[0] === (Rr.ref || "card")); let p = Rr.ppi;
  const bx = $("#rc-box", b), rg = $("#rc-r", b);
  const draw = () => { const h = p * r[2]; bx.style.height = h + "px"; bx.style.width = r[0] === "quarter" ? h + "px" : `min(100%, ${(r[0] === "card" ? h * 1.586 : h * 2.35).toFixed(1)}px)`; rg.value = p; };
  rg.oninput = () => { p = +rg.value; draw(); };
  $$("[data-rcs]", b).forEach((x) => x.onclick = () => { p = clamp(p + +x.dataset.rcs * 0.5, 100, 260); draw(); });
  $$("[data-rcr]", b).forEach((x) => x.onclick = () => { Rr.ref = x.dataset.rcr; Rr.ppi = p; save(); rerender(); });
  $("#rc-ok", b).onclick = () => { Rr.ppi = p; Rr.cal = 1; save(); toast("Ruler calibrated for this phone."); open("ruler"); };
  $("#rc-x", b).onclick = () => open("ruler");
  draw();
}

// =====================================================================
// MAGNIFIER
// =====================================================================
const mg = () => (K().mg ||= { z: 2, fx: "none" });
const MFX = [["none", "Normal"], ["hc", "High contrast"], ["inv", "Inverted"], ["yb", "Yellow on black"]];
function vMag() {
  const M = mg();
  return `<div class="kit-mag" id="mag"><video id="mag-v" playsinline muted class="fx-${M.fx}"></video><div class="kit-mag-fz" id="mag-st" hidden>Frozen</div></div>
  <div class="kit-bar"><div class="chips" role="radiogroup" aria-label="Zoom">${[1, 2, 4, 6, 8].map((z) => `<button role="radio" aria-checked="${M.z === z}" data-mgz="${z}">${z}x</button>`).join("")}</div></div>
  <div class="kit-bar"><div class="chips" role="radiogroup" aria-label="Colors">${MFX.map(([k, l]) => `<button role="radio" aria-checked="${M.fx === k}" data-mgf="${k}">${l}</button>`).join("")}</div></div>
  <div class="kit-bar"><button class="btn primary" id="mag-fz" aria-pressed="false">Freeze</button><button class="btn ghost" id="mag-t" hidden aria-pressed="false">Light off</button></div>`;
}
function sMag(b) {
  const M = mg(), v = $("#mag-v", b); let t = null, hw = false, lit = false;
  const zoom = async () => {
    v.style.transform = "";
    const c = t ? caps(t) : {};
    if (c.zoom && c.zoom.max > 1) { hw = true; try { await t.applyConstraints({ advanced: [{ zoom: clamp(M.z, c.zoom.min, c.zoom.max) }] }); const rest = M.z / clamp(M.z, c.zoom.min, c.zoom.max); if (rest > 1) v.style.transform = `scale(${rest})`; return; } catch (e) {} }
    v.style.transform = `scale(${M.z})`;
  };
  camera(v).then((tr) => { t = tr; zoom(); const c = caps(tr); if (c.torch) { const tb = $("#mag-t", b); tb.hidden = false; tb.onclick = async () => { lit = !lit; await torch(tr, lit); tb.setAttribute("aria-pressed", lit); tb.textContent = lit ? "Light on" : "Light off"; }; } }).catch((e) => { $("#mag", b).outerHTML = camErr(e); });
  $$("[data-mgz]", b).forEach((x) => x.onclick = () => { M.z = +x.dataset.mgz; save(); $$("[data-mgz]", b).forEach((y) => y.setAttribute("aria-checked", y === x)); zoom(); });
  $$("[data-mgf]", b).forEach((x) => x.onclick = () => { M.fx = x.dataset.mgf; save(); v.className = "fx-" + M.fx; $$("[data-mgf]", b).forEach((y) => y.setAttribute("aria-checked", y === x)); });
  const fb = $("#mag-fz", b); fb.onclick = () => { const fz = !v.paused; if (fz) v.pause(); else v.play().catch(() => {}); fb.setAttribute("aria-pressed", fz); fb.textContent = fz ? "Unfreeze" : "Freeze"; $("#mag-st", b).hidden = !fz; };
}

// =====================================================================
// COMPASS
// =====================================================================
const CARD = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
const cardOf = (h) => CARD[Math.round(h / 45) % 8];
function vComp() {
  const mk = K().cmk;
  let ticks = ""; for (let i = 0; i < 360; i += 10) { const big = i % 30 === 0; ticks += `<line x1="0" y1="-106" x2="0" y2="${big ? -92 : -99}" transform="rotate(${i})" class="${big ? "big" : ""}"/>`; if (big && i % 90) ticks += `<text transform="rotate(${i}) translate(0 -78)" class="deg">${i}</text>`; }
  return `<div class="kit-perm" hidden></div>
  <div class="kit-cp" id="cp"><svg viewBox="-125 -125 250 250" class="kit-cpsvg" aria-hidden="true"><polygon points="0,-108 -8,-123 8,-123" class="kit-lub"/>
    <g id="cp-rose">${ticks}<text y="-52" class="c n">N</text><text x="58" y="7" class="c">E</text><text y="66" class="c">S</text><text x="-58" y="7" class="c">W</text><g id="cp-mk" ${mk == null ? 'style="display:none"' : ""}><path d="M0 -106 L-9 -88 L9 -88 Z" class="kit-cpmk" transform="rotate(${mk || 0})"/></g></g>
    <line x1="0" y1="-36" x2="0" y2="36" class="kit-cpl"/></svg>
  <div class="kit-read" aria-live="polite"><div class="kit-big" id="cp-h">--</div><div class="kit-sub" id="cp-s">Waiting for the compass...</div></div></div>
  <div class="kit-bar"><button class="btn ghost" id="cp-mk-b">${mk == null ? "Mark this direction" : "Clear mark"}</button></div>`;
}
function sComp(b) {
  let h = null, got = false, abs = false; const rose = $("#cp-rose", b);
  const show = (hd) => {
    hd = ((hd + scrAngle()) % 360 + 360) % 360;
    if (h == null) h = hd; else { let d = ((hd - h + 540) % 360) - 180; h = (h + d * 0.2 + 360) % 360; }
    rose.setAttribute("transform", `rotate(${-h})`);
    const r = Math.round(h) % 360; $("#cp-h", b).textContent = `${cardOf(h)} ${r}°`;
    const mk = K().cmk; $("#cp-s", b).textContent = mk == null ? "Magnetic north. Hold the phone flat." : (() => { const d = Math.round((((mk - h) % 360) + 540) % 360 - 180); return Math.abs(d) <= 3 ? "Facing your mark" : `Your mark is ${Math.abs(d)}° to the ${d > 0 ? "right" : "left"}`; })();
  };
  const onA = (e) => { if (e.alpha == null) return; got = true; abs = true; show(360 - e.alpha); };
  const onO = (e) => { if (typeof e.webkitCompassHeading === "number") { got = true; show(e.webkitCompassHeading); } else if (e.absolute && e.alpha != null && !abs) { got = true; show(360 - e.alpha); } };
  const start = () => {
    addEventListener("deviceorientationabsolute", onA); addEventListener("deviceorientation", onO);
    onStop(() => { removeEventListener("deviceorientationabsolute", onA); removeEventListener("deviceorientation", onO); });
    const t = setTimeout(() => { if (!got) { if (IOS || typeof DeviceOrientationEvent?.requestPermission === "function") noMotionBox(b, start); else { $("#cp-s", b).textContent = "This browser doesn't share a compass heading. Try Chrome on Android or Safari on iPhone."; } } }, 1500);
    onStop(() => clearTimeout(t));
  };
  start();
  $("#cp-mk-b", b).onclick = () => { if (K().cmk != null) { delete K().cmk; save(); rerender(); return; } if (h == null) return; K().cmk = Math.round(h) % 360; save(); toast(`Marked ${cardOf(h)} ${Math.round(h) % 360}°.`); rerender(); };
}

// =====================================================================
// SOUND METER
// =====================================================================
const SREF = [[30, "Whisper"], [60, "Talking"], [70, "Vacuum"], [85, "Heavy traffic. Protection after 8 hours"], [90, "Lawn mower"], [100, "Leaf blower"], [110, "Chainsaw"], [120, "Thunder, sirens up close"]];
const safeFor = (db) => { if (db < 85) return "Safe all day"; const m = 480 / Math.pow(2, (db - 85) / 3); return m >= 60 ? `Hearing protection after about ${Math.round(m / 60)} hour${Math.round(m / 60) === 1 ? "" : "s"}` : m >= 1 ? `Hearing protection after about ${Math.round(m)} minute${Math.round(m) === 1 ? "" : "s"}` : "Hearing protection now"; };
function vSnd() {
  return `<div class="kit-snd" id="snd"><div class="kit-read" aria-live="off"><div class="kit-big" id="sd-n">--</div><div class="kit-sub">decibels, estimated</div></div>
    <div class="kit-meter" aria-hidden="true"><div class="kit-mfill" id="sd-f"></div><div class="kit-mpk" id="sd-p"></div></div>
    <div class="kit-sdrow"><span>Highest <b id="sd-mx">--</b></span><span>Average <b id="sd-av">--</b></span></div>
    <p class="kit-sub2" id="sd-safe" aria-live="polite"></p>
    <ul class="kit-sref">${SREF.map(([d, l]) => `<li><b>${d}</b> ${l}</li>`).join("")}</ul></div>
  <div class="kit-bar"><button class="btn primary" id="sd-go">Start listening</button><button class="btn ghost" id="sd-rs">Reset highest</button></div>
  <div class="kit-bar"><span class="kit-lbl">Adjust</span><button class="btn ghost sm" data-sda="-1">−1 dB</button><span id="sd-off" class="muted sm"></span><button class="btn ghost sm" data-sda="1">+1 dB</button></div>`;
}
function sSnd(b) {
  const st = (K().snd ||= { off: 0 }); let run = false, mx = 0, sum = 0, n = 0, ctx = null, stream = null, iv = 0;
  const offTxt = () => { $("#sd-off", b).textContent = st.off ? `${st.off > 0 ? "+" : ""}${st.off} dB` : "No adjustment"; };
  offTxt();
  const stop = () => { run = false; clearInterval(iv); try { stream && stream.getTracks().forEach((t) => t.stop()); } catch (e) {} try { ctx && ctx.close(); } catch (e) {} stream = ctx = null; const g = $("#sd-go", b); if (g) g.textContent = "Start listening"; };
  onStop(stop);
  $("#sd-go", b).onclick = async () => {
    if (run) return stop();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      ctx = new (window.AudioContext || window.webkitAudioContext)(); await ctx.resume();
      const src = ctx.createMediaStreamSource(stream), an = ctx.createAnalyser(); an.fftSize = 2048; src.connect(an);
      const buf = new Float32Array(an.fftSize); let acc = 0, k = 0, sm = null;
      run = true; $("#sd-go", b).textContent = "Stop";
      const sample = () => { an.getFloatTimeDomainData(buf); let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i]; acc += s / buf.length; k++; };
      const raf = () => { if (!run) return; sample(); requestAnimationFrame(raf); }; raf();
      iv = setInterval(() => { if (!k) return; const rms = Math.sqrt(acc / k); acc = 0; k = 0; let db = 20 * Math.log10(Math.max(rms, 1e-7)) + 100 + st.off; db = clamp(db, 20, 130);
        sm = sm == null ? db : sm + (db - sm) * 0.5; mx = Math.max(mx, sm); sum += sm; n++;
        $("#sd-n", b).textContent = Math.round(sm); $("#sd-mx", b).textContent = Math.round(mx); $("#sd-av", b).textContent = Math.round(sum / n);
        const p = (v) => `${clamp((v - 20) / 110, 0, 1) * 100}%`; $("#sd-f", b).style.width = p(sm); $("#sd-p", b).style.left = p(mx);
        $("#snd", b).dataset.z = sm >= 85 ? "hi" : sm >= 70 ? "mid" : "lo"; $("#sd-safe", b).textContent = safeFor(sm); }, 250);
    } catch (e) { $("#sd-safe", b).textContent = e && e.name === "NotAllowedError" ? (IOS ? "Microphone access was blocked. In iPhone Settings, open Safari, then Microphone, and allow it. Then reopen this tool." : "Microphone access was blocked. Allow it from the icon next to the web address, then reopen this tool.") : "Couldn't open the microphone."; }
  };
  $("#sd-rs", b).onclick = () => { mx = 0; sum = 0; n = 0; $("#sd-mx", b).textContent = "--"; $("#sd-av", b).textContent = "--"; };
  $$("[data-sda]", b).forEach((x) => x.onclick = () => { st.off = clamp((st.off || 0) + +x.dataset.sda, -20, 20); save(); offTxt(); });
}

// =====================================================================
// SHOP MATH: tape-measure calculator, concrete, unit converter
// =====================================================================
// Tape math parser: 5' 3 7/16" + 2 1/8 - 3/4 x 2 / 3 ( ). Plain numbers are inches. Result in inches.
function tapeParse(src) {
  const s = String(src).replace(/[×xX*]/g, "*").replace(/÷/g, "/").replace(/[−–]/g, "-").replace(/”|''/g, '"').replace(/[’′]/g, "'");
  let i = 0; const peek = () => { while (s[i] === " ") i++; return s[i]; };
  const num = () => { while (s[i] === " ") i++; const m = /^\d+(\.\d+)?|^\.\d+/.exec(s.slice(i)); if (!m) return null; i += m[0].length; return parseFloat(m[0]); };
  // A measurement: [feet'] [whole] [a/b] ["], or a bare number. Plain numbers are inches.
  const inch = (a) => {
    // "7/16" written tight (no spaces) is a fraction
    if (s[i] === "/" && /\d/.test(s[i + 1] || "") && Number.isInteger(a)) { const sv = i; i++; const d = num(); if (d && Number.isInteger(d)) { if (peek() === '"') i++; return a / d; } i = sv; }
    // "3 7/16" is a mixed number
    const sv = i; const n2 = num();
    if (n2 != null && Number.isInteger(a) && Number.isInteger(n2) && s[i] === "/" && /\d/.test(s[i + 1] || "")) { i++; const d = num(); if (d && Number.isInteger(d)) { if (peek() === '"') i++; return a + n2 / d; } }
    i = sv; if (peek() === '"') i++; return a;
  };
  const meas = () => {
    const a = num(); if (a == null) return null;
    if (peek() === "'") { i++; const sv = i; const b2 = num(); if (b2 == null) { i = sv; return a * 12; } return a * 12 + inch(b2); }
    return inch(a);
  };
  const fac = () => { const c = peek(); if (c === "(") { i++; const v = expr(); if (peek() === ")") i++; return v; } if (c === "-") { i++; return -fac(); } const m = meas(); if (m == null) throw new Error("bad"); return m; };
  const term = () => { let v = fac(); for (;;) { const c = peek(); if (c === "*") { i++; v *= fac(); } else if (c === "/") { i++; const d = fac(); if (!d) throw new Error("div0"); v /= d; } else return v; } };
  const expr = () => { let v = term(); for (;;) { const c = peek(); if (c === "+") { i++; v += term(); } else if (c === "-") { i++; v -= term(); } else return v; } };
  const v = expr(); if (peek() !== undefined) throw new Error("bad"); return v;
}
const sm = () => (K().sm ||= { tab: "tape", den: 16, ex: "", c: { L: "", W: "", T: "4", hd: "10", hdp: "24", hn: "1", post: "4", bag: 80, w: 1 }, cv: { cat: "len", v: "1", u: "in" } });
const CONV = {
  len: ["Length", [["in", "inches", 1], ["ft", "feet", 12], ["yd", "yards", 36], ["mi", "miles", 63360], ["mm", "millimeters", 1 / 25.4], ["cm", "centimeters", 1 / 2.54], ["m", "meters", 39.3700787]]],
  wt: ["Weight", [["oz", "ounces", 1], ["lb", "pounds", 16], ["g", "grams", 0.0352739619], ["kg", "kilograms", 35.2739619]]],
  vol: ["Volume", [["tsp", "teaspoons", 1 / 6], ["tbsp", "tablespoons", 0.5], ["floz", "fluid ounces", 1], ["cup", "cups", 8], ["qt", "quarts", 32], ["gal", "gallons", 128], ["ml", "milliliters", 0.033814], ["l", "liters", 33.814]]],
  area: ["Area", [["sqin", "square inches", 1 / 144], ["sqft", "square feet", 1], ["sqyd", "square yards", 9], ["acre", "acres", 43560], ["sqm", "square meters", 10.7639104]]],
  temp: ["Temperature", [["f", "°F"], ["c", "°C"]]],
};
const BAGS = { 40: 0.30, 50: 0.375, 60: 0.45, 80: 0.60 };
function vShop() {
  const Sm = sm();
  const tabs = `<div class="chips kit-c kit-tabs" role="radiogroup" aria-label="Shop math">${[["tape", "Tape math"], ["conc", "Concrete"], ["conv", "Convert"]].map(([k, l]) => `<button role="radio" aria-checked="${Sm.tab === k}" data-smt="${k}">${l}</button>`).join("")}</div>`;
  if (Sm.tab === "tape") return `${tabs}<div class="kit-shop">
    <label class="fld"><span>Type a measurement or math</span><input id="tm-in" class="kit-in big" inputmode="text" autocomplete="off" spellcheck="false" placeholder="5' 3 7/16 + 2 1/8" value="${esc(Sm.ex)}"></label>
    <div class="kit-keys">${["'", '"', "/", "+", "−", "×", "÷", "(", ")", "⌫"].map((k) => `<button class="btn ghost" data-tk="${esc(k)}">${esc(k)}</button>`).join("")}<button class="btn ghost" data-tk="half">Half (center)</button><button class="btn ghost" data-tk="clr">Clear</button></div>
    <div class="kit-res" aria-live="polite"><b id="tm-r">--</b><span id="tm-r2"></span></div>
    <div class="chips" role="radiogroup" aria-label="Round to">${[[8, "1/8"], [16, "1/16"], [32, "1/32"]].map(([v, l]) => `<button role="radio" aria-checked="${Sm.den === v}" data-tmd="${v}">${l}</button>`).join("")}</div>
    <p class="muted sm">Plain numbers are inches. Use ' for feet. Examples: 8' - 3 5/8 · 96 / 3 · 2' 4 1/2 x 3</p></div>`;
  if (Sm.tab === "conc") { const C = Sm.c;
    return `${tabs}<div class="kit-shop"><h3>Slab or pad</h3><div class="kit-grid3">
      <label class="fld"><span>Length (ft)</span><input class="kit-in" inputmode="decimal" data-cc="L" value="${esc(C.L)}"></label>
      <label class="fld"><span>Width (ft)</span><input class="kit-in" inputmode="decimal" data-cc="W" value="${esc(C.W)}"></label>
      <label class="fld"><span>Thick (in)</span><input class="kit-in" inputmode="decimal" data-cc="T" value="${esc(C.T)}"></label></div>
      <p class="kit-res sm" id="cc-slab"></p>
      <h3>Post holes</h3><div class="kit-grid3">
      <label class="fld"><span>Hole across (in)</span><input class="kit-in" inputmode="decimal" data-cc="hd" value="${esc(C.hd)}"></label>
      <label class="fld"><span>Depth (in)</span><input class="kit-in" inputmode="decimal" data-cc="hdp" value="${esc(C.hdp)}"></label>
      <label class="fld"><span>How many</span><input class="kit-in" inputmode="numeric" data-cc="hn" value="${esc(C.hn)}"></label></div>
      <div class="chips" role="radiogroup" aria-label="Post">${[["0", "No post"], ["4", "4x4 post"], ["6", "6x6 post"], ["r", "Round 3 in pipe"]].map(([v, l]) => `<button role="radio" aria-checked="${C.post === v}" data-ccp="${v}">${l}</button>`).join("")}</div>
      <p class="kit-res sm" id="cc-hole"></p>
      <h3>Bag size</h3><div class="chips" role="radiogroup" aria-label="Bag size">${[40, 50, 60, 80].map((v) => `<button role="radio" aria-checked="${C.bag === v}" data-ccb="${v}">${v} lb</button>`).join("")}</div>
      <div class="chips" role="radiogroup" aria-label="Extra">${[[1, "Add 10% extra"], [0, "Exact"]].map(([v, l]) => `<button role="radio" aria-checked="${C.w === v}" data-ccw="${v}">${l}</button>`).join("")}</div>
      <p class="muted sm">Typical bag yields: 40 lb about 0.30 cu ft, 60 lb about 0.45, 80 lb about 0.60. Check the bag; mixes vary. Over a yard or so, ready-mix delivery usually beats bags.</p></div>`; }
  const V = Sm.cv, cat = CONV[V.cat];
  return `${tabs}<div class="kit-shop"><div class="chips" role="radiogroup" aria-label="Kind">${Object.entries(CONV).map(([k, [l]]) => `<button role="radio" aria-checked="${V.cat === k}" data-cvc="${k}">${l}</button>`).join("")}</div>
    <div class="kit-grid2"><label class="fld"><span>Amount</span><input id="cv-v" class="kit-in big" inputmode="decimal" value="${esc(V.v)}"></label>
    <label class="fld"><span>From</span><select id="cv-u" class="kit-in">${cat[1].map(([k, l]) => `<option value="${k}" ${V.u === k ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
    <ul class="kit-cvl" id="cv-out" aria-live="polite"></ul></div>`;
}
function sShop(b) {
  const Sm = sm();
  $$("[data-smt]", b).forEach((x) => x.onclick = () => { Sm.tab = x.dataset.smt; save(); rerender(); });
  if (Sm.tab === "tape") {
    const inp = $("#tm-in", b);
    const calc = () => {
      Sm.ex = inp.value; save(); const r = $("#tm-r", b), r2 = $("#tm-r2", b);
      if (!inp.value.trim()) { r.textContent = "--"; r2.textContent = ""; return; }
      try { const v = tapeParse(inp.value); r.textContent = ftIn(v, Sm.den); r2.textContent = `${frac(v, Sm.den)} in · ${(v * 25.4).toFixed(1)} mm · ${(v / 12).toFixed(3)} ft`; }
      catch (e) { r.textContent = "--"; r2.textContent = e.message === "div0" ? "Can't divide by zero." : "Keep typing, or check the format."; }
    };
    inp.oninput = calc;
    $$("[data-tk]", b).forEach((x) => x.onclick = () => {
      const k = x.dataset.tk;
      if (k === "clr") inp.value = ""; else if (k === "⌫") inp.value = inp.value.slice(0, -1);
      else if (k === "half") { try { const v = tapeParse(inp.value); inp.value = frac(v / 2, 32).replace(/^(\d+) (\d+\/\d+)$/, "$1 $2"); } catch (e) {} }
      else inp.value += k === "/" ? "/" : ["+", "−", "×", "÷"].includes(k) ? ` ${k} ` : k;
      calc(); inp.focus();
    });
    $$("[data-tmd]", b).forEach((x) => x.onclick = () => { Sm.den = +x.dataset.tmd; save(); rerender(); });
    calc();
  } else if (Sm.tab === "conc") {
    const C = Sm.c, n = (k) => { const v = parseFloat(C[k]); return isFinite(v) && v > 0 ? v : 0; };
    const out = (cf) => { const w = C.w ? 1.1 : 1, c = cf * w, y = c / 27, bags = Math.ceil(c / BAGS[C.bag]); return `<b>${bags}</b> × ${C.bag} lb bags · ${c.toFixed(2)} cu ft · ${y.toFixed(2)} cu yd${C.w ? " (with 10% extra)" : ""}`; };
    const calc = () => {
      const slab = n("L") * n("W") * (n("T") / 12);
      $("#cc-slab", b).innerHTML = slab ? out(slab) : "Enter length, width, and thickness.";
      const r = n("hd") / 2, d = n("hdp"), k = Math.round(n("hn")) || 0, post = C.post === "4" ? 3.5 * 3.5 : C.post === "6" ? 5.5 * 5.5 : C.post === "r" ? Math.PI * 1.75 * 1.75 : 0;
      const ci = Math.max(0, Math.PI * r * r * d - post * d) * k;
      $("#cc-hole", b).innerHTML = ci ? `${out(ci / 1728)}<br><span class="muted">${k > 1 ? `About ${Math.max(1, Math.ceil((ci / 1728 / k) * (C.w ? 1.1 : 1) / BAGS[C.bag]))} bag${Math.ceil((ci / 1728 / k) * (C.w ? 1.1 : 1) / BAGS[C.bag]) === 1 ? "" : "s"} per hole.` : ""} Rule of thumb: hole about 3 times the post width, a third of the post in the ground.</span>` : "Enter hole size, depth, and count.";
    };
    $$("[data-cc]", b).forEach((x) => x.oninput = () => { C[x.dataset.cc] = x.value.slice(0, 8); save(); calc(); });
    const pick = (attr, key, num) => $$(`[data-${attr}]`, b).forEach((x) => x.onclick = () => { C[key] = num ? +x.dataset[attr] : x.dataset[attr]; save(); $$(`[data-${attr}]`, b).forEach((y) => y.setAttribute("aria-checked", y === x)); calc(); });
    pick("ccp", "post", false); pick("ccb", "bag", true); pick("ccw", "w", true);
    calc();
  } else {
    const V = Sm.cv, vi = $("#cv-v", b), us = $("#cv-u", b);
    const fmt = (x) => { const a = Math.abs(x); return a === 0 ? "0" : a >= 1e6 || a < 0.001 ? x.toExponential(3) : a >= 100 ? x.toFixed(1).replace(/\.0$/, "") : a >= 1 ? (+x.toFixed(3)).toString() : (+x.toPrecision(3)).toString(); };
    const calc = () => {
      V.v = vi.value.slice(0, 14); V.u = us.value; save(); const x = parseFloat(V.v), ul = $("#cv-out", b);
      if (!isFinite(x)) { ul.innerHTML = `<li class="muted">Type a number.</li>`; return; }
      if (V.cat === "temp") { const c = V.u === "f" ? (x - 32) * 5 / 9 : x, f = V.u === "c" ? x * 9 / 5 + 32 : x; ul.innerHTML = `<li><b>${fmt(f)}</b> °F</li><li><b>${fmt(c)}</b> °C</li>`; return; }
      const L = CONV[V.cat][1], base = x * L.find((u) => u[0] === V.u)[2];
      ul.innerHTML = L.filter((u) => u[0] !== V.u).map(([k, l, f]) => `<li><b>${fmt(base / f)}</b> ${l}${k === "in" ? ` <span class="muted">(${frac(base / f, 16)})</span>` : ""}</li>`).join("");
    };
    vi.oninput = calc; us.onchange = calc;
    $$("[data-cvc]", b).forEach((x) => x.onclick = () => { V.cat = x.dataset.cvc; V.u = CONV[V.cat][1][0][0]; save(); rerender(); });
    calc();
  }
}

// =====================================================================
// registry
// =====================================================================
const IC = {
  flash: '<path d="M8 2h8l-1 6H9z"/><path d="M9 8h6v4l-1.5 2v8h-3v-8L9 12z"/><path d="M12 15v2"/>',
  level: '<rect x="2" y="8" width="20" height="8" rx="2"/><rect x="9" y="10" width="6" height="4" rx="2"/><path d="M12 8v8"/>',
  plumb: '<path d="M12 2v12"/><path d="M12 22l-4-6a4 4 0 0 1 8 0z"/><path d="M8 2h8"/>',
  ruler: '<rect x="7" y="2" width="10" height="20" rx="1.5"/><path d="M7 6h4M7 10h3M7 14h4M7 18h3"/>',
  mag: '<circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/><path d="M10 7v6M7 10h6"/>',
  comp: '<circle cx="12" cy="12" r="9.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  snd: '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>',
  shop: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2"/>',
};
const TOOLS = {
  flash: { n: "Flashlight", d: "Screen light in any color, red for night, SOS, Morse, candle. Real flashlight on most Android phones.", ic: IC.flash, view: vFlash, start: sFlash, wake: 1,
    how: ["Night preset: turn it on once and the flashlight always opens on dim red. One big button flips to full white and back, even with the controls hidden.", "Pick a color. Red keeps your night vision and won't wake anyone. Warm is easy on tired eyes.", "Brightness slider dims the light. Turn your phone's own brightness all the way up for the most light.", "Tap the light to hide the controls. Tap again to bring them back.", "SOS sends the help signal: three short, three long, three short. Morse message sends anything you type.", "Real flashlight: on most Android phones, tap Use it too. iPhone doesn't let web apps reach it; use Control Center for that.", "Strobe flashes. It's capped below the speed most likely to trigger seizures, but skip it if flashing bothers you."] },
  level: { n: "Level", d: "Bubble level and angle finder, flat or on edge. Slope in % and inches per foot.", ic: IC.level, view: vLevel, start: sLevel, wake: 1,
    how: ["Flat: lay the phone screen up on the surface. The bubble goes to the high side, like a real level. It reads both directions at once.", "On edge: stand the phone on its long edge against a shelf or frame. It switches to a tube level and also tells you if the side edges are plumb.", "Green and \"Level\" means within about a quarter degree. Turn on Sound to get a soft beep when it hits level, handy when you can't see the screen.", "Hanging a picture: hold the phone's long edge on the top of the frame and nudge until it's green.", "Slopes: patios and walks usually drain 1/8 to 1/4 inch per foot away from the house. A wheelchair ramp is 1 inch per foot at most (about 4.8°).", "Angle finder: tap Set zero on one surface, then put the phone on the other. It reads the angle between them. Tap Clear zero when you're done.", "Calibrate once: two readings on any table, turned around. It cancels the phone's own error. Phone cases with a bump on the back throw it off, so take those off first.", "Hold freezes the number so you can read it after you pull the phone away."],
    src: "Phone sensors are good to about a tenth to a quarter of a degree after calibration. For framing or a foundation, check with a real level too." },
  plumb: { n: "Plumb bob", d: "Check posts, walls, and doors for plumb, both directions at once. Camera plumb line too.", ic: IC.plumb, view: vPlumb, start: sPlumb, wake: 1,
    how: ["Hold the back of the phone flat against the post, screen facing you, phone upright.", "Side to side shows if the top leans left or right. Toward/away shows if it leans toward you or away.", "It also shows how far off that is over 4 feet. Under 1/8 inch over 4 feet is good for a fence post.", "Fence or deck post: check two sides at a right angle. Brace it when both read plumb, then check again before the concrete sets.", "Bright day turns the readout black on white with extra-big numbers, easier to read in sun. Turn your screen brightness up too.", "Camera plumb line: stand back and line the gold line up with a door frame, wall corner, or post. The gold line stays truly vertical even if you tilt the phone. Drag to slide it sideways. Freeze to compare.", "Point the camera at the middle of the thing you're checking. Looking up or down at an angle bends tall straight lines in the picture."] },
  cam: { n: "Camera plumb line", d: "", ic: IC.plumb, view: vCam, start: sCam, wake: 1, hide: 1,
    how: ["Stand back from the post, door, or wall. Hold the phone upright.", "The gold line is true vertical. The dashed line is true level.", "Drag on the picture to slide the line sideways onto an edge.", "Freeze holds the picture and the line so you can look closely.", "Aim at the middle height of what you're checking. Tilting the camera up or down makes tall lines look like they lean."] },
  ruler: { n: "Ruler", d: "Inches to 1/32 or centimeters, with two markers. Calibrate once with a card or quarter.", ic: IC.ruler, view: vRuler, start: sRuler, wake: 1,
    how: ["Calibrate once: hold a bank card, quarter, or dollar bill to the screen and slide until the box matches. It saves for this phone.", "Drag the two gold markers to the ends of what you're measuring. The length between them shows big.", "For things longer than the screen, measure in pieces and use Tape math in Shop math to add them up.", "Pick 1/8, 1/16, or 1/32 for how fine the inch fractions are."] },
  rucal: { n: "Calibrate ruler", d: "", ic: IC.ruler, view: vRuCal, start: sRuCal, hide: 1,
    how: ["Pick what you have: a bank or ID card, a US quarter, or a dollar bill.", "Hold it flat against the screen and slide until the gold box is exactly as tall.", "Use + and − for fine steps. Tap Save."] },
  mag: { n: "Magnifier", d: "Zoom in on pill bottles and fine print. High contrast, freeze, and light.", ic: IC.mag, view: vMag, start: sMag, wake: 1,
    how: ["Point the back camera at the label. Hold it about a hand's width away so it can focus.", "Pick a zoom. 2x to 4x is usually sharpest.", "Shaky hands? Tap Freeze, then read the still picture at your own pace.", "High contrast, Inverted, or Yellow on black can make small print much easier to read.", "Light turns on the camera light where the phone allows it. Most Android phones do; iPhone web apps can't."] },
  comp: { n: "Compass", d: "Heading with a marker to walk toward. Magnetic north.", ic: IC.comp, view: vComp, start: sComp, wake: 1,
    how: ["Hold the phone flat, top pointing the way you're facing.", "The top of the dial shows your heading, like NW 315°.", "Mark this direction saves a heading. Then it tells you how far left or right to turn to face it again. Good for finding your way back to the truck.", "Keep it away from metal, magnets, and speakers. Off readings? Move the phone in a slow figure 8 a few times.", "This is magnetic north. In much of the U.S. true north is only a few degrees off, so it doesn't matter for most things. In the far Northwest or Northeast it can be 10 to 15 degrees."] },
  snd: { n: "Sound meter", d: "How loud is it? Know when the mower or saw needs ear protection.", ic: IC.snd, view: vSnd, start: sSnd, wake: 1,
    how: ["Tap Start listening. It only measures loudness. Nothing is recorded or sent anywhere.", "The big number is the estimated loudness in decibels. Highest keeps the peak.", "Under it, it tells you how long until hearing protection is a good idea at that level. 85 dB for 8 hours is the usual limit, and every 3 dB louder cuts the safe time in half.", "Phone microphones vary by about 5 to 10 dB. If you know a sound's real level, use Adjust to match it.", "Mowers, blowers, and saws usually run 90 to 110 dB. Plugs or muffs are worth it every time."],
    src: "Exposure guide based on the CDC's NIOSH recommended limit of 85 dBA over 8 hours with a 3 dB exchange rate." },
  shop: { n: "Shop math", d: "Tape-measure math with fractions, concrete bags, and unit conversions.", ic: IC.shop, view: vShop, start: sShop,
    how: ["Tape math: type measurements like a tape reads: 5' 3 7/16. Add, subtract, multiply, or divide. Answers round to the nearest 1/16 (or pick 1/8 or 1/32).", "Half (center) halves what you typed. Handy for finding the middle of a board or wall.", "Concrete: enter a slab size or post holes, pick your bag size, and it tells you how many bags. The 10% extra covers spills and uneven holes.", "Convert: length, weight, volume, area, and temperature. Inches also show as a fraction."] },
};
const ORDER = ["flash", "level", "plumb", "ruler", "mag", "comp", "snd", "shop"];
function tiles() { return `<div class="tool-grid kit-tiles">${ORDER.map((k) => { const T = TOOLS[k]; return `<button class="tool" data-kit="${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${T.ic}</svg><span><b>${T.n}</b><span class="muted sm">${T.d}</span></span></button>`; }).join("")}</div>`; }
function bindTiles(m) { $$("[data-kit]", m).forEach((b) => b.onclick = () => open(b.dataset.kit)); }
const HASH = { nightlight: "night", redlight: "night", flashlight: "flash", light: "flash", torch: "flash", level: "level", plumb: "plumb", plumbbob: "plumb", ruler: "ruler", magnifier: "mag", magnify: "mag", compass: "comp", sound: "snd", decibel: "snd", decibels: "snd", shopmath: "shop", tapemath: "shop", concrete: "shop" };
return { open, tiles, bindTiles, HASH, tapeParse, ftIn, frac, morseSteps, TOOLS };
};
