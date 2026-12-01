/* Next Move: calm toys. Box breathing, a focus light, a clicking fidget spinner, and a rock garden that shifts while you're away.
   Lives inside the stim-toy dialog (#clk). app.js calls NMToys2(deps) once, then T2.show(mode) / T2.stop(). */
window.NMToys2 = function (D) {
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)");
  const day = () => D.isoOff(0);
  const st = () => {
    const s = D.S(); s.t2 ||= {}; const t = s.t2;
    t.snd ??= true; t.br ||= { pace: 4, len: 2 }; t.fo ||= { len: 3 }; t.sp ||= { best: 0 }; t.d ||= {};
    t.mus ??= "off"; t.mv ??= 0.5; t.musBy ||= {}; t.br.cue ??= "breath"; t.g ||= gNew(); return t;
  };
  const dd = () => { const t = st(), k = day(); return (t.d[k] ||= { br: 0, fo: 0, sp: 0, g: 0 }); };
  let mode = null, sess = 0;

  // ---------- sound ----------
  const vol = () => Math.max(0, Math.min(1, (D.S().clk || {}).vol ?? 0.7));
  function out(g = 1) { if (!st().snd) return null; const ac = D.audio(); if (!ac) return null; const o = ac.createGain(); o.gain.value = vol() * g; o.connect(ac.destination); return [ac, o]; }
  function tone(f, len = 0.6, g = 0.18, type = "sine", at = 0, f2) {
    const A = out(); if (!A) return; const [ac, o] = A, t = ac.currentTime + at, os = ac.createOscillator(), e = ac.createGain();
    os.type = type; os.frequency.setValueAtTime(f, t); if (f2) os.frequency.exponentialRampToValueAtTime(f2, t + len);
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + Math.min(0.04, len / 4)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    os.connect(e).connect(o); os.start(t); os.stop(t + len + 0.05);
  }
  let NB = null;
  function noiseBuf(ac) { if (NB) return NB; const n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (NB = b); }
  function noise(len, fc, q = 1, g = 0.3, type = "bandpass", fc2) {
    const A = out(); if (!A) return; const [ac, o] = A, t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noiseBuf(ac); f.type = type; f.frequency.setValueAtTime(fc, t); if (fc2) f.frequency.exponentialRampToValueAtTime(fc2, t + len); f.Q.value = q;
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + len * 0.3); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(e).connect(o); s.start(t, Math.random()); s.stop(t + len + 0.05);
  }
  const tick = (hi) => { const A = out(); if (!A) return; const [ac, o] = A, t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noiseBuf(ac); f.type = "bandpass"; f.frequency.value = hi ? 4200 : 3000; f.Q.value = 3; e.gain.setValueAtTime(0.5, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
    s.connect(f).connect(e).connect(o); s.start(t, Math.random()); s.stop(t + 0.03); };
  function nzAt(len, fc, q = 1, g = 0.3, type = "bandpass", fc2, at = 0) {
    const A = out(); if (!A) return; const [ac, o] = A, t = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noiseBuf(ac); f.type = type; f.frequency.setValueAtTime(fc, t); if (fc2) f.frequency.exponentialRampToValueAtTime(fc2, t + len); f.Q.value = q;
    e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(g, t + Math.min(0.004, len * 0.2)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(e).connect(o); s.start(t, Math.random()); s.stop(t + len + 0.05);
  }
  const SA = { n: nzAt, t: (f, len, g, type = "sine", at = 0, f2) => tone(f, len, g, type, at, f2) };
  const SKINS = window.NMSpinners ? window.NMSpinners() : [];
  const thud = () => { tone(95, 0.18, 0.5, "sine", 0, 48); noise(0.05, 900, 0.8, 0.25); };
  let hapT = 0; const hap = (ms, gap = 70) => { const n = performance.now(); if (n - hapT < gap) return; hapT = n; D.hap(ms); };

  // ---------- markup ----------
  const chips = (name, list, cur, lbl) => `<div class="chips" role="radiogroup" aria-label="${lbl}">${list.map(([v, l]) => `<button type="button" role="radio" data-${name}="${v}" aria-checked="${cur === v}">${l}</button>`).join("")}</div>`;
  function mount() {
    const at = $("#tg-stage"); if (!at || $("#br-stage")) return;
    at.insertAdjacentHTML("afterend", `
<div class="t2-stage" id="br-stage" hidden>
  <div class="br-box" aria-hidden="true"><svg viewBox="0 0 200 200"><rect class="br-track" x="20" y="20" width="160" height="160" rx="20"/><rect class="br-fill" id="br-fill" x="20" y="20" width="160" height="160" rx="20"/><circle class="br-dot" id="br-dot" cx="20" cy="180" r="9"/></svg></div>
  <p class="br-cue" aria-live="polite"><b id="br-cue">Box breathing</b><span id="br-n">In, hold, out, hold.</span></p>
  <div class="t2-opts"><div class="fld"><span>Count</span><span id="br-pace"></span></div><div class="fld"><span>How long</span><span id="br-len"></span></div><div class="fld"><span>Breath cue</span><span id="br-cue-o"></span></div></div>
  <button class="btn primary lg" id="br-go">Start</button>
  <p class="muted sm t2-note">If you get light-headed, stop and breathe normally. Not medical advice.</p>
</div>
<div class="t2-stage" id="fo-stage" hidden>
  <div class="fo-field" id="fo-field"><button type="button" class="fo-orb" id="fo-orb" aria-label="Light"></button><p class="fo-msg" id="fo-msg" aria-live="polite"></p></div>
  <p class="muted sm" id="fo-sub">Follow the light with your eyes. When it turns gold, tap it. Missing one is fine.</p>
  <div class="t2-row"><span id="fo-len"></span><button class="btn primary" id="fo-go">Start</button></div>
</div>
<div class="t2-stage" id="sp-stage" hidden>
  <div class="sp-field" id="sp-field"><svg class="sp-svg" id="sp-svg" viewBox="-110 -110 220 220" aria-hidden="true">
    <defs><radialGradient id="sp-lobe" cx="40%" cy="35%"><stop offset="0" stop-color="#FFD58A"/><stop offset=".6" stop-color="#FFB547"/><stop offset="1" stop-color="#B86E12"/></radialGradient>
    <radialGradient id="sp-bear" cx="40%" cy="35%"><stop offset="0" stop-color="#F3F1EA"/><stop offset=".7" stop-color="#9AA0A8"/><stop offset="1" stop-color="#4A4F58"/></radialGradient></defs>
    <g id="sp-rot"></g>
    <circle r="22" fill="url(#sp-bear)" stroke="#2A2E33" stroke-width="2"/><circle r="9" fill="#1E2125"/></svg></div>
  <div class="tg-bar"><span class="tg-stat"><b id="sp-rpm">0</b><span>rpm</span></span><span class="tg-stat"><b id="sp-t">0</b><span>this spin</span></span><span class="tg-stat"><b id="sp-best">0</b><span>best spin</span></span></div>
  <p class="muted sm" id="sp-sub">Flick it. It clicks as it turns. Tap the middle to stop.</p>
  <div class="t2-row"><button class="btn ghost sm" id="sp-skin-b" aria-expanded="false" aria-controls="sp-skins">Spinner: Classic</button></div>
  <div class="sp-skins" id="sp-skins" hidden></div>
  <label class="dt-ck"><input type="checkbox" id="sp-buzz"> Haptics (Android; iPhone on iOS 18 and up)</label>
</div>
<div class="t2-stage gdn-stage" id="g-stage" hidden>
  <div class="bwg-top"><button type="button" class="btn ghost bwg-big" data-go-toys aria-label="Back to all fidget toys"><span aria-hidden="true">&larr;</span> Toys</button><h2 class="bwg-ttl" id="g-ttl" tabindex="-1">Rock garden</h2><button type="button" class="btn ghost bwg-big" id="g-help" aria-label="How to play">?</button></div>
  <div class="gdn-hud" id="g-hud"></div>
  <div class="gdn-play" id="g-play"><div class="g-wrap" id="g-wrap"><canvas id="g-cv" aria-label="Rock garden. Drag to rake the sand. Tap a visitor to say hello. Drag a stone to move it."></canvas></div></div>
  <div class="gdn-msg"><p class="g-msg" id="g-msg" aria-live="polite"></p></div>
  <div class="bwg-bar gdn-bar"><button type="button" class="btn ghost bwg-big" data-gtool="rake" aria-pressed="true">Rake</button><button type="button" class="btn ghost bwg-big" data-gtool="ripple" aria-pressed="false">Ripple</button><button type="button" class="btn ghost bwg-big" id="g-auto" aria-pressed="false">Let it rake</button><button type="button" class="btn primary bwg-big" id="g-menu" aria-expanded="false" aria-controls="g-sheet">Menu</button></div>
  <div class="bwg-sheet" id="g-sheet" hidden role="dialog" aria-label="Garden menu">
    <div class="bwg-sh-top"><button type="button" class="btn ghost bwg-big" id="g-up" hidden><span aria-hidden="true">&larr;</span> Menu</button><h2 class="bwg-sh-t" id="g-sh-t">Menu</h2><button type="button" class="btn primary bwg-big" id="g-back">Back to garden</button></div>
    <div class="bwg-sh-body" id="g-body">
      <div class="bwg-tiles" id="g-tiles">
        <div class="bwg-grp"><button type="button" class="btn ghost bwg-tile" data-gp="int" id="g-tl-int">Today's intentions</button><button type="button" class="btn ghost bwg-tile" data-gp="shed" id="g-tl-shed">Garden shed</button><button type="button" class="btn ghost bwg-tile" data-gp="jr" id="g-tl-jr">Visitor journal</button><button type="button" class="btn ghost bwg-tile" data-gp="how">How to play</button></div>
        <p class="bwg-h">Garden</p>
        <div class="bwg-grp"><button type="button" class="btn ghost bwg-tile" id="g-add">Add a stone</button><button type="button" class="btn ghost bwg-tile" id="g-smooth">Smooth the sand</button><button type="button" class="btn ghost bwg-tile g-wide" id="g-br" aria-pressed="false">Breathe with the garden: Off</button></div>
        <p class="bwg-h">Breathing guide</p><div id="g-brs" class="g-chips"></div>
        <p class="bwg-h">Auto design</p><div id="g-ad" class="g-chips"></div>
        <p class="bwg-h">Layout this week</p><p class="g-lay" id="g-lay"></p><div id="g-layc" class="g-chips"></div><div class="bwg-grp"><button type="button" class="btn ghost bwg-tile g-wide" id="g-arr">Arrange it now</button></div>
        <p class="bwg-h">Time of day</p><div id="g-th" class="g-chips"></div>
        <p class="bwg-h">Sky</p><div id="g-sky" class="g-chips"></div>
        <p class="bwg-h">Sound</p><div id="g-snd-slot"></div>
        <p class="bwg-h">Other toys</p>
        <div class="bwg-grp"><button type="button" class="btn ghost bwg-tile" data-bwg-toy="wrap">Bubble wrap</button><button type="button" class="btn ghost bwg-tile" data-bwg-toy="click">Clicker</button><button type="button" class="btn ghost bwg-tile" data-bwg-toy="spin">Spinner</button><button type="button" class="btn ghost bwg-tile" data-bwg-toy="game">Tap game</button><button type="button" class="btn ghost bwg-tile" data-bwg-toy="breathe">Breathe</button><button type="button" class="btn ghost bwg-tile" data-bwg-toy="focus">Focus</button><button type="button" class="btn ghost bwg-tile g-wide" data-go-toys>All fidget toys</button></div>
      </div>
      <section class="clk-panel" id="g-p-int" hidden></section><section class="clk-panel" id="g-p-shed" hidden></section><section class="clk-panel" id="g-p-jr" hidden></section><section class="clk-panel" id="g-p-how" hidden></section>
    </div>
  </div>
</div>
<div class="t2-snd"><label class="dt-ck"><input type="checkbox" id="t2-snd"> Sound effects</label>
  <div class="t2-mus"><span class="t2-mh">Music for this toy</span><span id="t2-mus"></span>
  <label class="t2-mv"><span>Music volume</span><input type="range" id="t2-mv" min="0" max="1" step="0.05"></label></div></div>`);
    bind();
  }

  const MUS = [["off", "Off"], ["chip", "Chiptune"], ["vapor", "Vaporwave"], ["rain", "Rain"], ["waves", "Waves"]];
  const M = window.NMMusic ? window.NMMusic(D.audio, () => st().mv) : null;
  // v164: each toy keeps its own music pick. A toy you haven't set yet starts from the old shared pick.
  const musK = () => (mode && mode in { breathe: 1, focus: 1, spin: 1, garden: 1 } ? mode : null);
  const musGet = () => { const t = st(), k = musK(); return (k && t.musBy[k]) || t.mus; };
  const musSet = (v) => { const t = st(), k = musK(); if (k) t.musBy[k] = v; else t.mus = v; };
  function musPaint() { const el = $("#t2-mus"); if (!el) return; el.innerHTML = chips("mus", MUS, musGet(), "Music for this toy"); $("#t2-mv").value = st().mv; $(".t2-mv").hidden = musGet() === "off"; }
  function musSync() { if (!M) return; const on = ["breathe", "focus", "spin", "garden"].includes(mode); if (on && musGet() !== "off") M.play(musGet()); else M.stop(); document.documentElement.dataset.mus = M.style || ""; }
  function show(m) {
    mount(); stopLoops();
    mode = m;
    const map = { breathe: "br", focus: "fo", spin: "sp", garden: "g" };
    Object.entries(map).forEach(([k, id]) => { $(`#${id}-stage`).hidden = k !== m; });
    $(".t2-snd").hidden = !map[m];
    $("#t2-snd").checked = !!st().snd;
    if (m === "breathe") brPaint();
    if (m === "focus") foPaint();
    if (m === "spin") spOpen();
    const snd = $(".t2-snd"); if (m === "garden") $("#g-snd-slot").append(snd); else if (snd.parentElement.id === "g-snd-slot") $("#g-stage").after(snd);
    if (m === "garden") gOpen();
    musPaint(); musSync();
  }
  function stopLoops() { brStop(true); foStop(true); spStop(); gClose(); }
  function stop() { stopLoops(); mode = null; if (M) M.stop(); document.documentElement.dataset.mus = ""; D.save(); }
  function begin() { sess = 0; }
  const took = () => sess >= 10;

  function bind() {
    $("#t2-snd").onchange = (e) => { st().snd = e.target.checked; D.save(); if (e.target.checked) tone(523, 0.4, 0.15); };
    $(".t2-snd").addEventListener("click", (e) => { const b = e.target.closest("[data-mus]"); if (!b) return; musSet(b.dataset.mus); D.save(); musPaint(); musSync(); });
    $("#t2-mv").oninput = (e) => { st().mv = +e.target.value; if (M) M.setVol(); };
    $("#t2-mv").onchange = () => D.save();
    $("#br-go").onclick = () => br.on ? brStop() : brStart();
    // v164: these rows get moved into the Menu sheet, so listen on the rows themselves, not the stage
    $("#br-pace").addEventListener("click", (e) => { const p = e.target.closest("[data-brp]"); if (p && !br.on) { st().br.pace = +p.dataset.brp; D.save(); brPaint(); } });
    $("#br-len").addEventListener("click", (e) => { const l = e.target.closest("[data-brl]"); if (l && !br.on) { st().br.len = +l.dataset.brl; D.save(); brPaint(); } });
    $("#br-cue-o").addEventListener("click", (e) => { const c = e.target.closest("[data-brc]"); if (!c) return; st().br.cue = c.dataset.brc; D.save(); brPaint(); if (!br.on && c.dataset.brc === "breath") breath(0, 1.6); });
    $("#fo-go").onclick = () => fo.on ? foStop() : foStart();
    $("#fo-len").addEventListener("click", (e) => { const l = e.target.closest("[data-fol]"); if (l && !fo.on) { st().fo.len = +l.dataset.fol; D.save(); foPaint(); } });
    $("#fo-orb").addEventListener("pointerdown", foTap);
    $("#fo-orb").addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") foTap(e); });
    spBind(); gBind();
  }

  // ---------- box breathing ----------
  const br = { on: false, t0: 0, raf: 0, ph: -1, rounds: 0 };
  const PH = [["Breathe in", 392], ["Hold", 523], ["Breathe out", 330], ["Hold", 262]];
  function brPaint() {
    const b = st().br;
    $("#br-pace").innerHTML = chips("brp", [[3, "3"], [4, "4"], [5, "5"]], b.pace, "Seconds per side");
    $("#br-len").innerHTML = chips("brl", [[1, "1 min"], [2, "2 min"], [5, "5 min"], [0, "Until I stop"]], b.len, "How long");
    $("#br-cue-o").innerHTML = chips("brc", [["breath", "Breath sounds"], ["tone", "Tones"], ["off", "Off"]], b.cue, "Breath cue");
    if (!br.on) { $("#br-cue").textContent = "Box breathing"; $("#br-n").textContent = `In ${b.pace}, hold ${b.pace}, out ${b.pace}, hold ${b.pace}.`; brDraw(0, 0); }
    $("#br-go").textContent = br.on ? "Stop" : "Start";
    $$("#br-pace button, #br-len button").forEach((x) => x.disabled = br.on);
  }
  function brDraw(ph, f) {
    const L = 160, x0 = 20, y0 = 20; let x, y;
    if (ph === 0) { x = x0; y = y0 + L * (1 - f); } else if (ph === 1) { x = x0 + L * f; y = y0; } else if (ph === 2) { x = x0 + L; y = y0 + L * f; } else { x = x0 + L * (1 - f); y = y0 + L; }
    const d = $("#br-dot"); d.setAttribute("cx", x.toFixed(1)); d.setAttribute("cy", y.toFixed(1));
    const ease = (v) => 0.5 - Math.cos(Math.PI * v) / 2, s = ph === 0 ? 0.3 + 0.7 * ease(f) : ph === 1 ? 1 : ph === 2 ? 1 - 0.7 * ease(f) : 0.3;
    const sz = 160 * (RM.matches ? 1 : s), fill = $("#br-fill");
    fill.setAttribute("x", (100 - sz / 2).toFixed(1)); fill.setAttribute("y", (100 - sz / 2).toFixed(1)); fill.setAttribute("width", sz.toFixed(1)); fill.setAttribute("height", sz.toFixed(1));
    fill.style.opacity = RM.matches ? (0.25 + 0.5 * s).toFixed(2) : "";
  }
  // v164 breath cue. "breath": an airy inhale that rises for the whole in-count and a softer exhale that falls for the out-count,
  // so you can follow along with your eyes closed. Holds get one soft low tap. Plays over the music, and works even with Sound effects off.
  let BN = [];
  function breathCut() { const ac = D.audio(); BN.forEach(([s, g]) => { try { if (ac) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.08); s.stop(ac.currentTime + 0.4); } else s.stop(); } catch (e) {} }); BN = []; }
  function breath(dir, len) { // dir 0 = in, 2 = out
    const ac = D.audio(); if (!ac) return; breathCut(); const t = ac.currentTime + 0.02, v = vol() * 0.9;
    const layer = (type, f0, f1, q, amp) => {
      const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf(ac); s.loop = true;
      f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len * 0.95);
      g.gain.setValueAtTime(0.0001, t);
      if (dir === 0) { g.gain.exponentialRampToValueAtTime(amp * 0.35, t + len * 0.25); g.gain.exponentialRampToValueAtTime(amp, t + len * 0.85); g.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.99); }
      else { g.gain.exponentialRampToValueAtTime(amp, t + Math.min(0.35, len * 0.12)); g.gain.exponentialRampToValueAtTime(amp * 0.4, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.99); }
      s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + len + 0.1); BN.push([s, g]);
    };
    if (dir === 0) { layer("bandpass", 600, 1500, 0.9, 0.22 * v); layer("highpass", 2500, 4200, 0.5, 0.06 * v); }
    else { layer("bandpass", 1000, 380, 0.7, 0.24 * v); layer("lowpass", 900, 300, 0.5, 0.1 * v); }
  }
  function holdTap() { const ac = D.audio(); if (!ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(196, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07 * vol(), t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + 1); }
  function brCue(ph, side) {
    const c = st().br.cue;
    if (c === "breath") { if (ph % 2) { breathCut(); holdTap(); } else breath(ph, side); }
    else if (c === "tone") tone(PH[ph][1], Math.min(1.2, side * 0.4), 0.12);
  }
  function brStart() { br.on = true; br.t0 = performance.now(); br.ph = -1; br.rounds = 0; brPaint(); D.wake(true); brLoop(); }
  function brLoop() {
    if (!br.on) return; const b = st().br, el = (performance.now() - br.t0) / 1000, side = b.pace, i = Math.floor(el / side), ph = i % 4, f = (el % side) / side;
    if (i !== br.ph) {
      br.ph = i; if (i && ph === 0) { br.rounds++; dd().br++; sess += 3; }
      if (b.len && i >= Math.ceil((b.len * 60) / (side * 4)) * 4) { brStop(); return; }
      brCue(ph, side); hap(ph % 2 ? 10 : 25, 0);
      $("#br-cue").textContent = PH[ph][0];
    }
    $("#br-n").textContent = String(side - Math.floor(el % side));
    brDraw(ph, f); br.raf = requestAnimationFrame(brLoop);
  }
  function brStop(quiet) {
    if (!br.on) return; br.on = false; cancelAnimationFrame(br.raf); D.wake(false); D.save(); breathCut();
    if (quiet) return;
    const r = br.rounds; $("#br-cue").textContent = r ? "Nice." : "Stopped"; $("#br-n").textContent = r ? `${r} round${r === 1 ? "" : "s"}. ${dd().br} today.` : "Start again whenever.";
    if (r) tone(523, 1.2, 0.12, "sine", 0), tone(659, 1.2, 0.1, "sine", 0.15), tone(784, 1.4, 0.08, "sine", 0.3);
    brDraw(3, 0); $("#br-go").textContent = "Start"; $$("#br-pace button, #br-len button").forEach((x) => x.disabled = false);
  }

  // ---------- focus light ----------
  const fo = { on: false, t0: 0, raf: 0, glow: 0, next: 0, caught: 0, shown: 0 };
  function foPaint() {
    $("#fo-len").innerHTML = chips("fol", [[1, "1 min"], [3, "3 min"], [5, "5 min"]], st().fo.len, "How long");
    $("#fo-go").textContent = fo.on ? "Stop" : "Start";
    if (!fo.on) { const o = $("#fo-orb"); o.style.left = "50%"; o.style.top = "50%"; o.classList.remove("gold"); }
  }
  function foStart() { fo.on = true; fo.t0 = performance.now(); fo.caught = fo.shown = 0; fo.glow = 0; fo.next = 5000 + Math.random() * 5000; $("#fo-msg").textContent = ""; foPaint(); D.wake(true); foLoop(); }
  function foLoop() {
    if (!fo.on) return; const el = performance.now() - fo.t0, s = el / 1000, o = $("#fo-orb");
    const k = RM.matches ? 0.35 : 1, x = 50 + 36 * Math.sin(s * 0.21 * k), y = 50 + 34 * Math.sin(s * 0.29 * k + 1.2);
    o.style.left = x + "%"; o.style.top = y + "%";
    if (!fo.glow && el > fo.next) { fo.glow = el; fo.shown++; o.classList.add("gold"); }
    if (fo.glow && el - fo.glow > 2600) { fo.glow = 0; o.classList.remove("gold"); fo.next = el + 6000 + Math.random() * 8000; }
    if (el >= st().fo.len * 60000) { foStop(); return; }
    fo.raf = requestAnimationFrame(foLoop);
  }
  function foTap(e) {
    e.preventDefault(); if (!fo.on || !fo.glow) return;
    fo.caught++; sess += 2; fo.glow = 0; const o = $("#fo-orb"); o.classList.remove("gold"); o.classList.add("caught"); setTimeout(() => o.classList.remove("caught"), 400);
    fo.next = performance.now() - fo.t0 + 6000 + Math.random() * 8000; tone(784, 0.7, 0.12); tone(1175, 0.5, 0.05, "sine", 0.05); hap(18, 0);
  }
  function foStop(quiet) {
    if (!fo.on) return; fo.on = false; cancelAnimationFrame(fo.raf); D.wake(false);
    const mins = Math.round((performance.now() - fo.t0) / 6000) / 10; dd().fo += mins; D.save(); sess += Math.round(mins * 4);
    if (quiet) return;
    $("#fo-msg").textContent = mins >= 0.5 ? `${mins} min on one thing. Caught ${fo.caught} of ${fo.shown}.` : "Stopped. Start again whenever.";
    if (mins >= 0.5) tone(523, 1, 0.1), tone(784, 1.2, 0.08, "sine", 0.2);
    foPaint();
  }

  // ---------- fidget spinner ----------
  const sp = { a: 0, w: 0, drag: false, hist: [], raf: 0, last: 0, det: 0, t0: 0, tk: 0 };
  let DET = (Math.PI * 2) / 12, SKIN = null;
  function spSkin() {
    const k = st().sp.skin || "classic", sk = SKINS.find((x) => x[0] === k) || SKINS[0]; if (!sk) return; SKIN = sk;
    DET = (Math.PI * 2) / sk[3]; sp.det = Math.floor(sp.a / DET);
    $("#sp-rot").innerHTML = sk[4](); $("#sp-skin-b").textContent = "Spinner: " + sk[1];
    $("#sp-field").setAttribute("aria-label", `${sk[1]} spinner. Press Space to flick it.`);
  }
  function spSkinsPaint() {
    const box = $("#sp-skins"), cur = SKIN && SKIN[0], groups = [...new Set(SKINS.map((x) => x[2]))];
    box.innerHTML = groups.map((g) => `<div class="fld"><span>${g}</span><div class="chips" role="radiogroup" aria-label="${g} spinners">${SKINS.filter((x) => x[2] === g).map((x) => `<button type="button" role="radio" aria-checked="${x[0] === cur}" data-spk="${x[0]}"><svg viewBox="-110 -110 220 220" class="sp-mini" aria-hidden="true">${x[4]().replace(/id="spx-/g, 'id="spm-' + x[0] + '-').replace(/url\(#spx-/g, "url(#spm-" + x[0] + "-")}<circle r="20" fill="#9AA0A8" stroke="#2A2E33" stroke-width="3"/></svg>${x[1]}</button>`).join("")}</div></div>`).join("");
    $$("[data-spk]", box).forEach((b) => b.onclick = () => { st().sp.skin = b.dataset.spk; D.save(); spSkin(); spSkinsPaint(); D.audio(); if (SKIN) SKIN[5](SA, 0, 10, 1); });
  }
  function spOpen() { spSkin(); $("#sp-best").textContent = fmtS(st().sp.best || 0); $("#sp-buzz").checked = !!(D.S().clk || {}).buzz; spRun(); }
  const fmtS = (s) => s < 60 ? `${Math.round(s)}s` : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
  function spBind() {
    const f = $("#sp-field"), c = () => { const r = f.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
    const ang = (e) => { const [x, y] = c(); return Math.atan2(e.clientY - y, e.clientX - x); };
    f.addEventListener("pointerdown", (e) => {
      e.preventDefault(); D.audio(); const [x, y, wd] = c(), dist = Math.hypot(e.clientX - x, e.clientY - y);
      if (dist < wd * 0.12 && Math.abs(sp.w) > 0.5) { sp.w *= 0.15; thud(); hap(30, 0); return; }
      try { f.setPointerCapture(e.pointerId); } catch (x) {}
      sp.drag = true; sp.pa = ang(e); sp.hist = [[performance.now(), sp.a]]; sp.w = 0;
    });
    f.addEventListener("pointermove", (e) => {
      if (!sp.drag) return; const a = ang(e); let d = a - sp.pa; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
      sp.pa = a; sp.a += d; const n = performance.now(); sp.hist.push([n, sp.a]); while (sp.hist.length > 2 && n - sp.hist[0][0] > 90) sp.hist.shift(); spDet();
    });
    const up = () => {
      if (!sp.drag) return; sp.drag = false; const h = sp.hist; if (h.length > 1) { const [t0, a0] = h[0], [t1, a1] = h[h.length - 1]; sp.w = t1 > t0 ? ((a1 - a0) / (t1 - t0)) * 1000 : 0; }
      sp.w = Math.max(-90, Math.min(90, sp.w)); if (Math.abs(sp.w) > 2) { sp.t0 = performance.now(); D.count(); sess++; }
    };
    f.addEventListener("pointerup", up); f.addEventListener("pointercancel", up);
    f.tabIndex = 0; f.setAttribute("role", "button"); f.setAttribute("aria-label", "Fidget spinner. Press Space to flick it.");
    f.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); D.audio(); sp.w += 25; if (!sp.t0) sp.t0 = performance.now(); D.count(); sess++; } });
    $("#sp-skin-b").onclick = () => { const b = $("#sp-skins"), o = b.hidden; b.hidden = !o; $("#sp-skin-b").setAttribute("aria-expanded", String(o)); if (o) spSkinsPaint(); };
    $("#sp-buzz").onchange = (e) => { D.S().clk.buzz = e.target.checked; D.save(); if (e.target.checked) D.hap(25); };
  }
  function spDet() {
    const k = Math.floor(sp.a / DET); if (k === sp.det) return; sp.det = k;
    const n = performance.now(), dir = k > sp.det0 ? 1 : -1; sp.det0 = k;
    const gap = SKIN && SKIN[3] <= 4 ? 60 : 28; // big blades ring longer, so space them out
    if (n - sp.tk > gap) { sp.tk = n; if (SKIN && SKIN[0] !== "classic") SKIN[5](SA, k, Math.abs(sp.w), dir); else tick(k % 3 === 0); } hap(6, 55);
  }
  function spRun() {
    cancelAnimationFrame(sp.raf); sp.last = performance.now();
    const step = (n) => {
      const dt = Math.min(0.05, (n - sp.last) / 1000); sp.last = n;
      if (!sp.drag && sp.w) {
        sp.a += sp.w * dt; const s = Math.abs(sp.w); sp.w *= Math.exp(-0.18 * dt); sp.w -= Math.sign(sp.w) * Math.min(s, 0.35 * dt);
        spDet();
        if (Math.abs(sp.w) < 0.05) { sp.w = 0; if (sp.t0) { const t = (n - sp.t0) / 1000; if (t > (st().sp.best || 0)) { st().sp.best = t; D.save(); $("#sp-best").textContent = fmtS(t); if (t > 5) tone(659, 0.6, 0.1); } dd().sp++; sp.t0 = 0; } }
      }
      $("#sp-rot").setAttribute("transform", `rotate(${((sp.a * 180) / Math.PI).toFixed(2)})`);
      $("#sp-rpm").textContent = Math.round((Math.abs(sp.w) * 60) / (2 * Math.PI));
      $("#sp-t").textContent = sp.t0 ? fmtS((n - sp.t0) / 1000) : "0s";
      sp.raf = requestAnimationFrame(step);
    };
    sp.raf = requestAnimationFrame(step);
  }
  function spStop() { cancelAnimationFrame(sp.raf); sp.w = 0; sp.drag = false; sp.t0 = 0; }

  // ---------- rock garden (v126: a full-screen calm game) ----------
  // State in normalized units: x 0..1 across, y 0..A down (A = aspect). Strokes, stones, decorations survive reloads.
  // Nothing here can be lost or failed. Calm only goes up. Visitors come and go on their own.
  const A = 1.25;
  function gNew() {
    return { th: "auto", thv: 130, st: [{ x: 0.3, y: 0.42, r: 0.075, k: 1 }, { x: 0.68, y: 0.78, r: 0.058, k: 2 }, { x: 0.74, y: 0.3, r: 0.042, k: 3 }], rk: [], lf: [], sg: [], last: Date.now(), tend: {}, eye: 0 };
  }
  let cv, cx, bg, bx, W = 0, H = 0, PX = 1, gRaf = 0, gDirty = true, gDrag = null, gStroke = null, gGust = 0, gPh = 0, rake = null, gNeed0 = 0, gLastP = null;
  let tool = "rake", vis = [], parts = [], flo = [], auto = null, autoT = 0, visT = 0, sitMs = 0, brT0 = 0, brRounds = 0, brPh = -1, lastT = 0, gMenu = false, gPanel = "", gTouch = 0;
  const g = () => { const G = st().g; G.cm ??= 0; G.dc ||= []; G.own ||= {}; G.met ||= {}; G.sky ||= "clear"; G.int ??= true; if (G.thv !== 130) { G.th = "auto"; G.thv = 130; } return G; };
  const needs = (G = g()) => G.lf.length + G.st.filter((s) => s.m).length + G.sg.length;
  function gPending() { const G = g(); if (!G.v && !G.rk.length && !Object.keys(G.tend || {}).length) return 0; const h = (Date.now() - (G.last || Date.now())) / 3.6e6; return needs(G) + (h >= 5 ? 1 : 0); }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function addLeaves(n) { const G = g(); for (let i = 0; i < n && G.lf.length < 8; i++) G.lf.push({ x: +rnd(0.06, 0.94).toFixed(3), y: +rnd(0.06, A - 0.06).toFixed(3), a: +rnd(0, 6.28).toFixed(2), c: Math.floor(rnd(0, 3)) }); }
  function rollStone() { const G = g(); if (!G.st.length) return false; const s = G.st[Math.floor(Math.random() * G.st.length)], a = rnd(0, 6.28), d = rnd(0.05, 0.1); s.x = clamp(s.x + Math.cos(a) * d, s.r, 1 - s.r); s.y = clamp(s.y + Math.sin(a) * d, s.r, A - s.r); s.m = 1; return true; }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function wind() { const G = g(); G.rk.forEach((r) => r.w = (r.w || 0) + 1); G.rk = G.rk.filter((r) => r.w < 3); }
  function addSigil() { const G = g(); if (G.sg.length >= 3) return; G.sg.push({ x: +rnd(0.15, 0.85).toFixed(3), y: +rnd(0.2, A - 0.2).toFixed(3), k: Math.floor(rnd(0, 4)), h: 0 }); }
  function shiftAway() { // What changed while you were gone. One shift per 5 hours, up to 4.
    const G = g(), h = (Date.now() - (G.last || Date.now())) / 3.6e6, n = Math.min(4, Math.floor(h / 5)); if (!n) return "";
    let lv = 0, rolled = 0, sig = 0, drift = 0; for (let i = 0; i < n; i++) drift += layDrift(0.3);
    for (let i = 0; i < n; i++) { const r = Math.random(); const b = G.lf.length; addLeaves(Math.floor(rnd(1, 4))); lv += G.lf.length - b; wind(); if (r < 0.45 && rollStone()) rolled++; if (phaseAt() === "night" && r > 0.4) { const s0 = G.sg.length; addSigil(); sig += G.sg.length - s0; } }
    const bits = [lv && `${lv} leaves fell`, rolled && `${rolled === 1 ? "a stone" : rolled + " stones"} rolled`, sig && "something stirred under the sand", drift > 0.02 && `things drifted toward this week's layout, ${layNow().n}`, "the wind softened your rake lines"].filter(Boolean);
    return `While you were away, ${bits.slice(0, -1).join(", ")}${bits.length > 1 ? " and " : ""}${bits[bits.length - 1]}.`;
  }

  // Looks
  const PAL = {
    day: { sand: "#E8DABB", dk: "#C9B78F", lt: "#F7EEDB" },
    dawn: { sand: "#EAD5C6", dk: "#C2A99D", lt: "#F9EDE4", tint: "rgba(255,175,150,.07)" },
    dusk: { sand: "#E0C3B2", dk: "#B8988F", lt: "#F5E1D3", tint: "rgba(255,120,80,.08)" },
    snow: { sand: "#EDF1F4", dk: "#C4CDD7", lt: "#FFFFFF" },
    night: { sand: "#1C2036", dk: "#11142A", lt: "#3A4170", glow: "#5FE3C8" },
  };
  const TH = [["auto", "Real time"], ["dawn", "Dawn"], ["day", "Day"], ["dusk", "Dusk"], ["night", "Night"], ["snow", "Snow"]];
  const SKY = [["clear", "Clear"], ["petals", "Petals"], ["rain", "Soft rain"], ["snow", "Snowfall"]];
  // v130: "Real time" follows your clock. Rough sunrise and sunset by month (south-central US), so dusk comes early in winter.
  const SUN = [[7.4, 17.9], [7.2, 18.4], [7.5, 19.6], [7.1, 20.0], [6.6, 20.3], [6.4, 20.6], [6.6, 20.5], [7.0, 20.1], [7.3, 19.5], [7.6, 19.0], [7.0, 17.6], [7.3, 17.5]];
  function phaseAt(d = new Date()) { const h = d.getHours() + d.getMinutes() / 60, [r, z] = SUN[d.getMonth()];
    return h >= r - 0.6 && h < r + 0.7 ? "dawn" : h >= r + 0.7 && h < z - 0.8 ? "day" : h >= z - 0.8 && h < z + 0.7 ? "dusk" : "night"; }
  const thNow = () => g().th === "auto" ? phaseAt() : PAL[g().th] ? g().th : "day";
  const isNight = () => thNow() === "night";
  const phaseNow = () => { const t = thNow(); return t === "snow" ? "day" : t; }; // visitors follow the light; snow counts as daytime
  const moonAge = (d = new Date()) => (((d - Date.UTC(2000, 0, 6, 18, 14)) / 864e5) % 29.530589 + 29.530589) % 29.530589;
  const moonName = (a = moonAge()) => a < 1.8 || a > 27.7 ? "new moon" : a < 6.4 ? "waxing crescent" : a < 8.4 ? "first quarter" : a < 13.3 ? "waxing gibbous" : a < 16.3 ? "full moon" : a < 21.1 ? "waning gibbous" : a < 23.1 ? "last quarter" : "waning crescent";
  const nearFull = () => Math.abs(moonAge() - 14.77) <= 2.5;

  // Decorations: bought once with Calm, placed and moved like stones. Drag one off the edge to put it back in the shed.
  const DECO = [
    ["moss", "Moss patch", 20, "Soft and green. Visitors like to rest on it.", 0.07],
    ["lantern", "Stone lantern", 40, "Glows at dusk and night. Moths come to it.", 0.05],
    ["bamboo", "Bamboo", 40, "Rustles when a breeze comes through.", 0.06],
    ["chime", "Wind chime", 50, "Plays a few soft notes on each breeze.", 0.045],
    ["bath", "Bird bath", 60, "Sparrows visit more often.", 0.055],
    ["bonsai", "Bonsai", 60, "Very old. Very small. Very patient.", 0.055],
    ["sakura", "Cherry tree", 80, "Petals drift down now and then. No raking needed.", 0.09],
    ["pond", "Koi pond", 100, "Two koi in no hurry at all. Frogs visit more.", 0.12],
  ];
  const DK = Object.fromEntries(DECO.map((d) => [d[0], d]));
  const placed = (k) => g().dc.find((d) => d.k === k);

  // Visitors: peaceful company. Tap one to say hello. Nothing bad happens if you don't.
  // v130: who comes when. [key, name, note, hint, times of day, months (1-12), weight, extra rule]. Months lean south-central US.
  const ALLY = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], MR = (a, b) => (a <= b ? ALLY.filter((m) => m >= a && m <= b) : ALLY.filter((m) => m >= a || m <= b));
  const VIS = [
    ["snail", "Snail", "Leaves a silver line. Takes the long way.", "", ["dawn", "day"], MR(3, 11), 2],
    ["sparrow", "Sparrow", "Hops, pecks, hops again.", "", ["dawn", "day"], ALLY, 2, "bath"],
    ["frog", "Frog", "Sits on a stone like it pays rent.", "", ["day", "dusk", "night"], MR(3, 10), 1, "pond"],
    ["butterfly", "Butterfly", "Never once in a straight line.", "", ["day"], MR(3, 11), 2],
    ["tortoise", "Tortoise", "Arrives eventually.", "", ["day"], MR(4, 10), 1],
    ["cat", "Cat", "Naps on the warm sand. Purrs if you say hello.", "", ["dawn", "day", "dusk"], ALLY, 2],
    ["fireflies", "Fireflies", "A slow little constellation.", "", ["dusk", "night"], MR(5, 8), 3],
    ["owl", "Owl", "Keeps watch so you don't have to.", "", ["dusk", "night"], ALLY, 2],
    ["moth", "Moth", "Circles the lantern, very politely.", "", ["night"], MR(4, 10), 4, "lantern"],
    ["fox", "Fox", "Tiptoes through. Doesn't touch your lines.", "", ["dawn", "night"], ALLY, 2],
    ["cardinal", "Cardinal", "A red coat for the gray months. Sings before you're up.", "", ["dawn", "day"], MR(11, 3), 2, "bath"],
    ["hummer", "Hummingbird", "Hovers, thinks, zips off. Comes back to check.", "", ["day"], MR(4, 9), 2],
    ["dragonfly", "Dragonfly", "Patrols the garden in straight, sudden lines.", "", ["day", "dusk"], MR(5, 9), 2, "pond"],
    ["bat", "Bat", "Loops after moths. Very busy. Very quiet.", "", ["dusk", "night"], MR(4, 10), 2],
    ["deer", "Deer", "Steps in at the edge of the light. Stays a while if you're still.", "", ["dawn", "dusk"], MR(10, 1), 1],
    ["crane", "Crane", "Stands on one leg for a very long time.", "", ["dawn", "day"], MR(11, 2), 0, "rare"],
    ["hare", "Moon hare", "Comes when the garden is tidy and the moon is full.", "", ["night"], ALLY, 0, "moon"],
  ];
  const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const TW = { dawn: "Dawn", day: "Day", dusk: "Dusk", night: "Night" };
  VIS.forEach((v) => { const [, , , , t, m, , x] = v, all = m.length === 12, a = m[0], b = m[m.length - 1], wrap = !all && m.includes(1) && m.includes(12);
    const st = wrap ? m.find((q, i) => i && q - m[i - 1] > 1) : a, en = wrap ? m[m.indexOf(st) - 1] : b;
    const tw = t.map((q, i) => (i ? TW[q].toLowerCase() : TW[q])).join(", ").replace(/, ([^,]*)$/, " or $1");
    v[3] = `${x === "rare" ? "Rare. " : ""}${tw}${all ? ", all year" : `, ${MN[st - 1]} to ${MN[en - 1]}`}${x === "moon" ? ", near a full moon, tidy garden" : x === "bath" ? ". A bird bath helps" : x === "pond" ? ". A pond helps" : x === "lantern" ? ", with a lantern" : ""}`; });
  const VK = Object.fromEntries(VIS.map((v) => [v[0], v]));
  function canCome(v, ph = phaseNow(), mo = new Date().getMonth() + 1) {
    const [k, , , , t, m, , x] = v; if (!t.includes(ph) || !m.includes(mo)) return false;
    if (x === "lantern" && !placed("lantern")) return false; if (x === "moon" && !nearFull()) return false;
    if (thNow() === "snow" && ["snail", "frog", "tortoise", "butterfly", "dragonfly", "hummer"].includes(k)) return false;
    return true;
  }
  const aroundNow = () => VIS.filter((v) => canCome(v));
  function visPick() {
    const pool = [], add = (k, w) => { for (let i = 0; i < w; i++) pool.push(k); };
    for (const v of aroundNow()) { const [k, , , , , , w, x] = v; if (x === "rare" || x === "moon") continue; add(k, w + (x === "bath" && placed("bath") ? 4 : x === "pond" && placed("pond") ? 4 : 0)); }
    if (Math.random() < 0.06) { const r = aroundNow().filter((v) => v[7] === "rare" || (v[7] === "moon" && !needs())); if (r.length) return pick(r)[0]; }
    const here = vis.map((v) => v.k), p = pool.filter((k) => !here.includes(k));
    return p.length ? pick(p) : null;
  }
  if (/[?&]qa\b/.test(location.search)) window.__gdn = { lay: () => layNow(), tg: () => [...layTargets().values()], left: () => layLeft(), drift: (f) => layDrift(f), steps: () => adSteps, design: () => designK(), vis: () => vis, spawn: (k) => visSpawn(k), g: () => g(), phaseAt, thNow, around: () => aroundNow().map((v) => v[0]), pick: () => visPick(), moon: () => [moonAge(), moonName()], VIS: () => VIS }; // test hook only
  function visSpawn(k) {
    k ||= visPick(); if (!k) return;
    const G = g(), v = { k, x: rnd(0.15, 0.85), y: rnd(0.2, A - 0.2), t: 0, life: rnd(60, 150), ph: rnd(0, 6.28), tx: 0, ty: 0, trail: [], st: "" };
    if (k === "frog" && G.st.length) { const s = pick(G.st); v.x = s.x; v.y = s.y - s.r * 0.4; }
    if (k === "owl") { v.x = isNight() ? 0.86 : rnd(0.2, 0.8); v.y = isNight() ? 0.02 : 0.1; const l = placed("lantern"); if (l && Math.random() < 0.5) { v.x = l.x; v.y = l.y - 0.07; } }
    if (k === "moth") { const l = placed("lantern"); if (!l) return; v.x = l.x; v.y = l.y; }
    if (k === "fireflies") v.sw = Array.from({ length: 6 }, () => ({ dx: rnd(-0.08, 0.08), dy: rnd(-0.06, 0.06), p: rnd(0, 6.28), s: rnd(0.3, 0.7) }));
    if (k === "deer") { v.x = -0.06; v.y = rnd(0.35, A - 0.3); v.tx = 1.1; v.ty = v.y + rnd(-0.1, 0.1); v.life = 9999; }
    if (k === "hummer" || k === "dragonfly") v.rt = rnd(1, 3);
    if (k === "fox") { v.x = -0.05; v.y = rnd(0.3, A - 0.3); v.tx = 1.08; v.ty = v.y + rnd(-0.2, 0.2); v.life = 9999; }
    v.tx ||= rnd(0.1, 0.9); v.ty ||= rnd(0.15, A - 0.15);
    vis.push(v);
    const an = k === "fireflies" ? "fireflies" : k === "owl" ? "an owl" : k === "hare" ? "the moon hare" : "a " + VK[k][1].toLowerCase(), An = an[0].toUpperCase() + an.slice(1);
    gMsg(k === "fireflies" ? pick(["Fireflies drifted in.", "Fireflies are visiting. Tap them to say hello, or just let them be."]) : pick([`${An} wandered in.`, `Company: ${an}.`, `${An} is visiting. Tap to say hello, or just let it be.`]));
  }
  const SPEED = { deer: 0.012, hummer: 0.09, dragonfly: 0.12, bat: 0.05, snail: 0.006, tortoise: 0.005, cat: 0.02, fox: 0.03, crane: 0.008, hare: 0.015, butterfly: 0.03 };
  function visStep(v, dt) {
    v.t += dt; const RMs = RM.matches;
    if ((v.k === "fox" || v.k === "deer") && v.x > 1.06) v.t = v.life = 1;
    if ((v.k === "hummer" || v.k === "dragonfly" || v.k === "bat") && !RM.matches) { v.rt = (v.rt ?? 2) - dt; if (v.rt <= 0) { v.rt = v.k === "bat" ? rnd(1.5, 3) : rnd(1.5, 4); v.tx = rnd(0.1, 0.9); v.ty = rnd(0.12, A - 0.15); } }
    const sp = RMs ? 0 : (SPEED[v.k] || 0);
    if (sp && v.st !== "nap") {
      const dx = v.tx - v.x, dy = v.ty - v.y, d = Math.hypot(dx, dy);
      if (v.k === "fox" && Math.abs(v.x - 0.5) < 0.01 && !v.paused) { v.paused = 1; v.pz = 4; }
      if (v.k === "deer" && Math.abs(v.x - 0.45) < 0.01 && !v.paused) { v.paused = 1; v.pz = v.gr ? 40 : 18; }
      if (v.pz > 0) v.pz -= dt;
      else if (d < 0.01) { if (v.k === "cat") v.st = "nap"; else if (v.k === "crane") v.st = "stand"; else { v.tx = rnd(0.1, 0.9); v.ty = rnd(0.15, A - 0.15); } }
      else if (v.st !== "stand") { const m = Math.min(d, sp * dt); v.x += dx / d * m; v.y += dy / d * m; v.a = Math.atan2(dy, dx);
        if (v.k === "snail") { const L = v.trail[v.trail.length - 1]; if (!L || Math.hypot(L[0] - v.x, L[1] - v.y) > 0.01) { v.trail.push([v.x, v.y]); if (v.trail.length > 200) v.trail.shift(); } } }
    }
    if ((v.k === "sparrow" || v.k === "cardinal") && !RMs) { v.hop = (v.hop || rnd(1, 2)) - dt; if (v.hop <= 0) { v.hop = rnd(1.2, 2.6); const a = rnd(0, 6.28); v.fx = v.x; v.fy = v.y; v.x = clamp(v.x + Math.cos(a) * 0.05, 0.05, 0.95); v.y = clamp(v.y + Math.sin(a) * 0.05, 0.08, A - 0.08); v.ha = 0; v.dir = Math.cos(a) < 0 ? -1 : 1; } if (v.ha !== undefined && v.ha < 1) v.ha = Math.min(1, v.ha + dt * 4); }
    if (v.k === "frog" && !RMs) { v.jt = (v.jt ?? rnd(20, 40)) - dt; if (v.jt <= 0 && g().st.length > 1) { v.jt = rnd(20, 40); const s = pick(g().st); v.x = s.x; v.y = s.y - s.r * 0.4; } }
    if (v.k === "butterfly" && !RMs) { v.ty += Math.sin(v.t * 0.7 + v.ph) * 0.0006; }
    if (v.k === "bat" && !RMs) { v.ty += Math.sin(v.t * 2.2 + v.ph) * 0.0012; }
    if (v.k === "hare" && !RMs && v.t > 20) v.st = "stand";
  }
  const alphaOf = (v) => Math.max(0, Math.min(1, v.t / 3, (v.life - v.t) / 3));
  function floLabel(txt, x, y) { // v127: crisp HTML label instead of tiny canvas text
    const w = $("#g-wrap"); if (!w) return; w.querySelectorAll(".g-flo").forEach((e) => e.remove());
    const el = document.createElement("div"); el.className = "g-flo"; el.textContent = txt; el.setAttribute("aria-hidden", "true");
    el.style.left = clamp(x, 0.22, 0.78) * 100 + "%"; el.style.top = clamp(y / A, 0.08, 0.95) * 100 + "%"; w.append(el);
    setTimeout(() => el.classList.add("out"), 2600); setTimeout(() => el.remove(), 3400);
  }
  function greet(v) {
    const G = g(), k = v.k, first = !G.met[k];
    visSound(k); hap(15, 0);
    floLabel(first ? `New friend: ${VK[k][1]}` : `Hello, ${VK[k][1].toLowerCase()}`, v.x, v.y - 0.1);
    if (v.gr) return; v.gr = 1; G.met[k] = (G.met[k] || 0) + 1; calm(first ? 10 : 3); intDo("greet"); sess++;
    gMsg(first ? `${VK[k][1]}: ${VK[k][2]} Added to your visitor journal.` : VK[k][2]);
    if (k === "cat") v.life = Math.max(v.life, v.t + 40);
    if (k === "deer" && v.pz > 0) v.pz = Math.max(v.pz, 30);
    D.save();
  }
  function visSound(k) {
    if (k === "frog") { tone(180, 0.12, 0.2, "triangle", 0, 140); tone(170, 0.12, 0.18, "triangle", 0.18, 130); }
    else if (k === "cardinal") { tone(2600, 0.25, 0.05, "sine", 0, 1800); tone(2600, 0.25, 0.05, "sine", 0.3, 1800); tone(2200, 0.4, 0.045, "sine", 0.62, 3000); }
    else if (k === "hummer") { noise(0.5, 180, 4, 0.12, "bandpass", 200); tone(4200, 0.05, 0.03, "sine", 0.2); }
    else if (k === "dragonfly") { noise(0.35, 900, 3, 0.06, "bandpass", 700); }
    else if (k === "bat") { [5200, 5600, 6000].forEach((f, i) => tone(f, 0.04, 0.02, "sine", i * 0.09, f * 0.8)); }
    else if (k === "deer") { noise(0.5, 600, 0.8, 0.08, "lowpass", 300); tone(330, 0.5, 0.04, "sine", 0.3); }
    else if (k === "sparrow") { tone(3200, 0.08, 0.06, "sine", 0, 4200); tone(3600, 0.08, 0.05, "sine", 0.12, 4600); }
    else if (k === "cat") { noise(1.6, 120, 2, 0.25, "lowpass", 90); }
    else if (k === "owl") { tone(420, 0.5, 0.12, "sine", 0, 390); tone(400, 0.7, 0.1, "sine", 0.6, 370); }
    else if (k === "fireflies" || k === "moth" || k === "butterfly") { [1568, 1976, 2349].forEach((f, i) => tone(f, 1.2, 0.03, "sine", i * 0.15)); }
    else if (k === "crane" || k === "hare") { [523, 659, 784, 1047].forEach((f, i) => tone(f, 1.6, 0.05, "sine", i * 0.22)); }
    else tone(660, 0.9, 0.06, "sine", 0); 
  }

  // Calm: earned by tending, never spent by accident, never lost.
  function calm(n) { const G = g(); G.cm = (G.cm || 0) + n; hudPaint(); }

  // Today's intentions: three gentle, optional suggestions a day.
  const INT = [
    ["rake", "Rake 5 lines", 5], ["ripple", "Make 3 ripples", 3], ["greet", "Say hello to a visitor", 1], ["tidy", "Tidy the garden", 1],
    ["sit", "Sit with the garden for a minute", 60], ["move", "Move a stone or decoration somewhere new", 1], ["watch", "Let the rake work for a while", 3], ["breathe", "Breathe with the garden for 3 rounds", 3],
  ];
  const IK = Object.fromEntries(INT.map((i) => [i[0], i]));
  function intToday() {
    const G = g(), d = day(); if (G.in && G.in.d === d) return G.in;
    const R = seed(+d.replace(/-/g, "") % 9973 + 7), pool = INT.map((i) => i[0]), l = [];
    while (l.length < 3) { const k = pool[Math.floor(R() * pool.length)]; if (!l.includes(k)) l.push(k); }
    G.in = { d, l, c: {}, done: {} }; return G.in;
  }
  function intDo(k, n = 1) {
    const G = g(); if (!G.int) return; const T = intToday(); if (!T.l.includes(k) || T.done[k]) return;
    T.c[k] = (T.c[k] || 0) + n; if (T.c[k] < IK[k][2]) { hudPaint(); return; }
    T.done[k] = 1; calm(15); [392, 523, 659].forEach((f, i) => tone(f, 1.4, 0.06, "sine", i * 0.2));
    const all = T.l.every((x) => T.done[x]); if (all) calm(25);
    gMsg(all ? "All three intentions done. A quiet day, well spent. +40 Calm." : `Intention done: ${IK[k][1]}. +15 Calm.`);
    hudPaint(); if (gPanel === "int") panelPaint(); D.save();
  }

  function gOpen() {
    mount(); const G = g(); G.v = 1; cv = $("#g-cv"); const away = shiftAway(); G.last = Date.now();
    vis = []; parts = []; flo = []; auto = null; gMenu = false; gPanel = ""; sheetSync();
    $("#g-stage").classList.toggle("night", isNight()); $("#g-stage").dataset.th = thNow();
    toolPaint(); hudPaint(); autoPaint();
    gSize(); gNeed0 = needs(); gMsg(away); D.save(); gDirty = true; lastT = performance.now(); brT0 = performance.now(); brRounds = 0;
    visT = away ? rnd(4, 10) : rnd(15, 35);
    cancelAnimationFrame(gRaf); const loop = (n) => { gFrame(n); gRaf = requestAnimationFrame(loop); }; gRaf = requestAnimationFrame(loop);
    clearTimeout(gGust); gGustLater();
    clearInterval(gPh); let ph0 = thNow(); gPh = setInterval(() => { if (mode !== "garden") return; const p = thNow(); if (p === ph0) return; ph0 = p; // v130: real-time light shifts while you sit
      $("#g-stage").classList.toggle("night", isNight()); $("#g-stage").dataset.th = p; gSize(); gDirty = true; if (gMenu) tilesPaint();
      gMsg({ dawn: "The sky's getting light. Dawn.", day: "Morning's here.", dusk: "The light's going gold. Dusk.", night: "Night's settled in." }[p]); }, 30000);
  }
  function gGustLater() { gGust = setTimeout(() => { if (mode !== "garden") return; const G = g(); addLeaves(Math.floor(rnd(1, 3))); if (Math.random() < 0.3) wind(); if (isNight() && Math.random() < 0.35) addSigil(); noise(2.2, 500, 0.6, 0.18, "lowpass", 1400);
    if (placed("chime")) [784, 988, 1175, 1319].sort(() => Math.random() - 0.5).slice(0, 3).forEach((f, i) => tone(f, 2.2, 0.04, "sine", 0.3 + i * 0.35));
    if (placed("bamboo")) noise(1.6, 2800, 0.8, 0.08, "bandpass", 1800);
    gDirty = true; gMsg(`A breeze.${G.lf.length ? " Some leaves came down." : ""}`); gNeed0 = needs(); gGustLater(); }, rnd(90, 180) * 1000); }
  function gClose() { cancelAnimationFrame(gRaf); clearTimeout(gGust); clearInterval(gPh); rakeSnd(0); if (mode === "garden") g().last = Date.now(); gDrag = gStroke = null; auto = null; vis = []; }
  function gSize() {
    const play = $("#g-play"), cw = play ? play.clientWidth : 340, ch = play ? play.clientHeight : 425;
    const w = Math.max(200, Math.floor(Math.min(cw - 12, (ch - 12) / A, 640))), h = Math.round(w * A);
    const night = isNight(); PX = Math.min(2.5, devicePixelRatio || 1); // v127: always full resolution, night included (pixel mode read as blurry)
    W = w; H = h; cv.style.width = w + "px"; cv.style.height = h + "px"; cv.width = Math.round(w * PX); cv.height = Math.round(h * PX);
    bg ||= document.createElement("canvas"); bg.width = cv.width; bg.height = cv.height;
    cv.classList.remove("px"); cx = cv.getContext("2d"); bx = bg.getContext("2d"); cx.imageSmoothingEnabled = bx.imageSmoothingEnabled = true; gDirty = true;
  }
  function gMsg(extra) {
    const G = g(), n = needs(), lf = G.lf.length, mv = G.st.filter((s) => s.m).length, sg = G.sg.length;
    const list = [lf && `${lf === 1 ? "1 leaf" : lf + " leaves"}`, mv && `${mv} stone${mv > 1 ? "s" : ""} out of place (tap to settle)`, sg && `${sg} mark${sg > 1 ? "s" : ""} in the sand`].filter(Boolean);
    const days = streak();
    const base = n ? `Needs tending: ${list.join(", ")}.` : isNight() ? "Settled. The old stone sleeps." : "Settled. Nice and still.";
    const m = $("#g-msg"); if (m) m.textContent = extra ? extra : `${base}${!n && days > 1 ? ` Tended ${days} days running.` : ""}`;
  }
  function streak() { const T = g().tend || {}; let n = 0; for (let i = 0; i < 400; i++) { if (T[D.isoOff(-i)]) n++; else if (i) break; } return n; }
  function settledCheck() {
    const n = needs(); if (gNeed0 > 0 && n === 0) { const G = g(); (G.tend ||= {})[day()] = 1; tone(523, 1.4, 0.1); tone(659, 1.4, 0.08, "sine", 0.18); tone(784, 1.6, 0.07, "sine", 0.36); hap(25, 0); sess += 4; calm(10); intDo("tidy"); gMsg("All tended. +10 Calm. Nice and still."); }
    else if (n !== gNeed0) gMsg(); gNeed0 = n;
  }

  // HUD, tools, menu
  function hudPaint() {
    const h = $("#g-hud"); if (!h) return; const G = g(), T = intToday(), dn = T.l.filter((k) => T.done[k]).length;
    h.innerHTML = `<span class="g-cm"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4c2 3 2 7 0 10-2-3-2-7 0-10zM4 9c3 0 6 2 8 5-3 1-6 0-8-5zm16 0c-3 0-6 2-8 5 3 1 6 0 8-5zM5 17h14"/></svg><b>${G.cm}</b> Calm</span>${G.int ? `<button type="button" class="btn ghost g-intb" data-gp="int">Today ${dn}/3</button>` : ""}<span class="g-brl" id="g-brl" aria-live="off"></span>`;
  }
  function toolPaint() { $$("#g-stage [data-gtool]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.gtool === tool))); }
  function autoPaint() { const b = $("#g-auto"); if (!b) return; const on = !!g().ar; b.setAttribute("aria-pressed", String(on)); b.innerHTML = `<span class="bwg-ak">Auto</span> <b>${on ? "On" : "Off"}</b>`; b.setAttribute("aria-label", `Let it rake by itself: ${on ? "on" : "off"}`); }
  function sheetSync() {
    const sh = $("#g-sheet"); if (!sh) return; const show = gMenu || !!gPanel;
    sh.hidden = !show; $("#g-tiles").hidden = !!gPanel; $("#g-up").hidden = !gPanel;
    ["int", "shed", "jr", "how"].forEach((p) => { $("#g-p-" + p).hidden = gPanel !== p; });
    $("#g-sh-t").textContent = { int: "Today's intentions", shed: "Garden shed", jr: "Visitor journal", how: "How to play" }[gPanel] || "Menu";
    $("#g-menu").setAttribute("aria-expanded", String(show));
    if (show && !gPanel) tilesPaint();
  }
  function tilesPaint() {
    const G = g(), T = intToday(), dn = T.l.filter((k) => T.done[k]).length, met = VIS.filter((v) => G.met[v[0]]).length;
    $("#g-tl-int").textContent = G.int ? `Today's intentions ${dn}/3` : "Intentions: Off";
    $("#g-tl-shed").innerHTML = `Garden shed<br><span class="g-sub">${G.cm} Calm to spend</span>`;
    $("#g-tl-jr").textContent = `Visitor journal ${met}/${VIS.length}`;
    $("#g-th").innerHTML = chips("gth", TH.map(([k, l]) => [k, k === "auto" ? `${l}: ${TW[phaseAt()]}` : l]), PAL[G.th] || G.th === "auto" ? G.th : "day", "Garden theme");
    $("#g-sky").innerHTML = chips("gsky", SKY, G.sky, "Sky");
    const b = $("#g-br"); b.textContent = `Breathe with the garden: ${G.br ? "On" : "Off"}`; b.setAttribute("aria-pressed", String(!!G.br));
    $("#g-brs").innerHTML = chips("gbrs", [["frame", "Frame glow"], ["big", "Circle and count"], ["soft", "Soft edge glow"]], G.brs === "big" || G.brs === "soft" ? G.brs : "frame", "Breathing guide");
    $("#g-ad").innerHTML = chips("gad", [["", `This week's: ${DN[layNow().d]}`], ...DESIGNS.filter(([k]) => k !== layNow().d)], G.adk && DN[G.adk] && G.adk !== layNow().d ? G.adk : "", "Auto design");
    const left = layLeft(); $("#g-lay").innerHTML = `<b>${layNow().n}</b>. ${G.lay === false ? "Drifting is off, so everything stays where you put it." : left < 0.01 ? "Everything's in place." : "Stones and ornaments drift a little toward it each time you're away. Anything you move yourself stays put this week."}`;
    $("#g-layc").innerHTML = chips("glay", [["on", "Drift slowly"], ["off", "Leave it be"]], G.lay === false ? "off" : "on", "Layout drift");
  }
  function panelPaint() {
    const G = g();
    if (gPanel === "int") { const T = intToday();
      $("#g-p-int").innerHTML = `<p>Three gentle ideas for today. Optional. They change each day, and there's no deadline.</p><ul class="g-list">${T.l.map((k) => { const [, t, n] = IK[k], c = Math.min(n, T.c[k] || 0); return `<li class="${T.done[k] ? "done" : ""}"><span class="g-ck" aria-hidden="true">${T.done[k] ? "&#10003;" : ""}</span><span><b>${t}</b>${n > 1 && !T.done[k] ? `<br><span class="muted sm">${k === "sit" ? "Just leave the garden open." : `${c} of ${n}`}</span>` : ""}</span><span class="muted sm">+15</span></li>`; }).join("")}</ul><p class="muted sm">All three: +25 more Calm.</p><button type="button" class="btn ghost bwg-tile" id="g-int-t">${G.int ? "Turn intentions off" : "Turn intentions on"}</button>`;
      $("#g-int-t").onclick = () => { G.int = !G.int; D.save(); hudPaint(); panelPaint(); };
    }
    if (gPanel === "shed") {
      $("#g-p-shed").innerHTML = `<p>You have <b>${G.cm} Calm</b>. Earn it by raking, making ripples, tidying, and saying hello to visitors. Buy once, keep forever.</p><ul class="g-list">${DECO.map(([k, n, c, d]) => { const own = G.own[k], on = placed(k); return `<li><span class="g-dico" aria-hidden="true">${decoIcon(k)}</span><span><b>${n}</b><br><span class="muted sm">${d}</span></span>${own ? `<button type="button" class="btn ${on ? "ghost" : "primary"} g-sb" data-gdeco="${k}">${on ? "Put away" : "Place"}</button>` : `<button type="button" class="btn ${G.cm >= c ? "primary" : "ghost"} g-sb" data-gbuy="${k}"${G.cm >= c ? "" : " disabled"}>${c} Calm</button>`}</li>`; }).join("")}</ul><p class="muted sm">Placed things can be dragged anywhere. Drag one off the edge to put it back here.</p>`;
    }
    if (gPanel === "jr") {
      const now = aroundNow().map((v) => v[0]), ph = phaseNow(), mo = MN[new Date().getMonth()];
      const metL = VIS.filter((v) => now.includes(v[0]) && G.met[v[0]]).map((v) => v[1]), newN = now.length - metL.length;
      const nowL = metL.length || newN ? [metL.join(", "), newN ? `${metL.length ? "plus " : ""}${newN} you haven't met yet` : ""].filter(Boolean) : [];
      $("#g-p-jr").innerHTML = `<p>Everyone who's stopped by. Visitors keep their own hours and seasons, like the real thing, so the garden changes through the day and the year.</p>
        <div class="g-now"><b>Around now</b> <span class="muted sm">${TW[ph]} in ${mo}${ph === "night" ? `, ${moonName()}` : ""}${g().th !== "auto" ? " (set by the garden theme)" : ""}</span><br>${nowL.length ? nowL.join(", ") + "." : "Nobody keeps these hours. Quiet is nice too."}</div>
        <ul class="g-list">${VIS.map((v) => { const [k, n, d, h] = v, m = G.met[k], here = now.includes(k); return `<li class="${m ? "" : "g-un"}"><span class="g-dico" aria-hidden="true">${m ? visIcon(k) : "?"}</span><span><b>${m ? n : "Not met yet"}</b>${here ? ' <span class="g-here">around now</span>' : ""}<br><span class="muted sm">${m ? `${d} ${h}.` : h}</span></span>${m ? `<span class="muted sm">${m}x</span>` : ""}</li>`; }).join("")}</ul>`;
    }
    if (gPanel === "how") {
      $("#g-p-how").innerHTML = `<p>No score to chase, nothing to lose, no timer. Do as much or as little as you like.</p><ul class="bwg-leg">
        <li><b>Rake</b> Drag a finger across the sand to rake lines. Raking over leaves clears them.</li>
        <li><b>Ripple</b> One tap makes a ring of ripples. Tap a stone in Ripple mode to ring the stone. Easy on the hands.</li>
        <li><b>Stones</b> Drag to move. A stone with a dotted ring rolled while you were away: tap it once to settle it.</li>
        <li><b>Auto</b> The garden rakes a real design by itself, slowly: it sweeps leaves and settles stones first, smooths the sand, then rakes the pattern one stroke at a time. Dotted lines show the strokes still to come. Each week has its own design, or pick one in the menu. Touch the sand anytime to join in.</li>
        <li><b>Layout</b> Each week has a layout, like Islands in the sea or Mountain and river. While you're away, stones and ornaments drift a little toward it, so the garden rearranges itself over a few days. Anything you move yourself stays put. Arrange it now does it all at once, or turn drifting off.</li>
        <li><b>Visitors</b> Each keeps its own hours and seasons: cardinals in winter, fireflies on summer evenings, owls and bats after dark, a moon hare near the full moon. Tap to say hello. The visitor journal shows who's around now.</li>
        <li><b>Real time</b> The garden's light follows your clock: dawn, day, dusk and night. Pick a fixed look in Theme if you'd rather.</li>
        <li><b>Calm</b> You earn it by tending. Spend it in the Garden shed on a lantern, a pond, a cherry tree, and more.</li>
        <li><b>Intentions</b> Three small, optional ideas a day. Turn them off in Today's intentions if you'd rather not.</li>
        <li><b>Breathe with the garden</b> The whole garden frame brightens and swells as you breathe in, holds, and dims as you breathe out, on a slow 4-count, with a soft tone at each change. Nothing in the middle to stare at. Want a count to follow? Pick Circle and count. Want it quieter? Pick Soft edge glow.</li>
        <li><b>Away</b> Every few hours, leaves fall and a stone may roll. Come back and tend it when you feel like it.</li>
      </ul>`;
    }
  }
  const SVGI = (p) => `<svg viewBox="0 0 24 24">${p}</svg>`;
  function decoIcon(k) { return SVGI({ moss: '<ellipse cx="12" cy="14" rx="9" ry="5" fill="#5f8f4a"/><circle cx="9" cy="12" r="3" fill="#7fae5c"/><circle cx="15" cy="13" r="2.5" fill="#6a9c50"/>', lantern: '<path d="M7 9h10l-2-4H9z" fill="#8a8f96"/><rect x="9" y="9" width="6" height="6" fill="#ffd27a"/><rect x="8" y="15" width="8" height="2" fill="#8a8f96"/><rect x="10.5" y="17" width="3" height="4" fill="#8a8f96"/>', bamboo: '<rect x="7" y="3" width="2.5" height="18" fill="#6aa84f"/><rect x="11" y="6" width="2.5" height="15" fill="#7cbf5a"/><rect x="15" y="4" width="2.5" height="17" fill="#5e9a45"/>', chime: '<path d="M6 5h12" stroke="#9a7b55" stroke-width="2"/><g stroke="#c8ccd2" stroke-width="2"><path d="M8 5v10M11 5v13M14 5v9M17 5v12"/></g>', bath: '<ellipse cx="12" cy="9" rx="8" ry="3" fill="#9aa3ad"/><ellipse cx="12" cy="8.6" rx="6" ry="2" fill="#7fc3e6"/><rect x="10" y="11" width="4" height="8" fill="#9aa3ad"/><rect x="7" y="19" width="10" height="2" fill="#9aa3ad"/>', bonsai: '<circle cx="9" cy="8" r="4" fill="#4f7d3b"/><circle cx="15" cy="7" r="3.5" fill="#5e9147"/><path d="M12 9c0 4-2 5-1 8" stroke="#6b4a2f" stroke-width="2" fill="none"/><path d="M6 17h12l-2 4H8z" fill="#9a5a3c"/>', sakura: '<path d="M12 21v-8M12 14l-4-3M12 13l4-4" stroke="#6b4a2f" stroke-width="2"/><circle cx="7" cy="9" r="4" fill="#f4b6c8"/><circle cx="13" cy="6" r="4" fill="#f7c6d4"/><circle cx="17" cy="10" r="3.5" fill="#f0a9bf"/>', pond: '<ellipse cx="12" cy="13" rx="10" ry="6" fill="#3d7fa6"/><ellipse cx="12" cy="13" rx="8" ry="4.4" fill="#5aa0c8"/><path d="M8 13c2-2 4-2 5 0-1 1.5-3 1.5-5 0z" fill="#ff8a3d"/><path d="M14 11c2 1 3 2 2 3-1 0-2-1-2-3z" fill="#fff"/>' }[k] || ""); }
  function visIcon(k) { return SVGI({ snail: '<circle cx="13" cy="11" r="5" fill="#c08a52"/><path d="M13 11m-2 0a2 2 0 1 0 4 0" stroke="#7a522c" fill="none"/><path d="M4 17h14c1 0 2-1 2-2" stroke="#b9b39a" stroke-width="3" fill="none"/>', sparrow: '<ellipse cx="12" cy="13" rx="6" ry="4.5" fill="#9b7653"/><circle cx="17" cy="10" r="3" fill="#a9845f"/><path d="M20 10l2 1-2 1z" fill="#e0a43a"/><path d="M6 13l-4-2 1 4z" fill="#6f5238"/>', frog: '<ellipse cx="12" cy="14" rx="7" ry="5" fill="#6aa84f"/><circle cx="8.5" cy="9" r="2.5" fill="#6aa84f"/><circle cx="15.5" cy="9" r="2.5" fill="#6aa84f"/><circle cx="8.5" cy="9" r="1" fill="#1b2b12"/><circle cx="15.5" cy="9" r="1" fill="#1b2b12"/>', butterfly: '<ellipse cx="7" cy="9" rx="5" ry="4" fill="#f3a74a"/><ellipse cx="17" cy="9" rx="5" ry="4" fill="#f3a74a"/><ellipse cx="8" cy="15" rx="3.5" ry="3" fill="#e57e3a"/><ellipse cx="16" cy="15" rx="3.5" ry="3" fill="#e57e3a"/><rect x="11.3" y="7" width="1.4" height="11" fill="#3b2a1a"/>', tortoise: '<ellipse cx="12" cy="13" rx="7" ry="5" fill="#7c8f4e"/><path d="M8 12h8M12 9v7" stroke="#5c6b36"/><circle cx="20" cy="13" r="2" fill="#a5a07a"/>', cat: '<ellipse cx="12" cy="15" rx="8" ry="4.5" fill="#d9965b"/><circle cx="17" cy="11" r="3.5" fill="#d9965b"/><path d="M15 8.5l.8-2.5 1.4 2zM18 8.5l1-2.5 1 2.4z" fill="#d9965b"/>', fireflies: '<g fill="#e9f77a"><circle cx="6" cy="8" r="1.6"/><circle cx="14" cy="6" r="1.4"/><circle cx="18" cy="13" r="1.8"/><circle cx="9" cy="16" r="1.4"/></g>', owl: '<ellipse cx="12" cy="13" rx="6" ry="7" fill="#8a6a4a"/><circle cx="9.5" cy="11" r="2.4" fill="#f3e3b5"/><circle cx="14.5" cy="11" r="2.4" fill="#f3e3b5"/><circle cx="9.5" cy="11" r="1" fill="#222"/><circle cx="14.5" cy="11" r="1" fill="#222"/>', moth: '<path d="M12 12L3 7c0 6 3 8 9 6zM12 12l9-5c0 6-3 8-9 6z" fill="#cdbfa6"/><rect x="11.4" y="8" width="1.2" height="9" fill="#6d604c"/>', fox: '<path d="M4 15c3-4 9-5 14-3l3-3v5c0 3-3 5-7 5H8z" fill="#d9773a"/><path d="M18 9l1-4 2 4z" fill="#d9773a"/><path d="M3 16c-1 1 0 3 2 3h4z" fill="#f2efe8"/>', crane: '<ellipse cx="11" cy="11" rx="5" ry="3" fill="#f3f3f0"/><path d="M15 10c2-2 3-5 4-6" stroke="#f3f3f0" stroke-width="1.6" fill="none"/><circle cx="19" cy="4" r="1.3" fill="#d23"/><path d="M10 14v7M12 14v7" stroke="#444"/>', cardinal: '<ellipse cx="12" cy="13" rx="6" ry="4.5" fill="#d42a2a"/><circle cx="17" cy="10" r="3" fill="#d42a2a"/><path d="M15 8l1-4 2 4z" fill="#d42a2a"/><path d="M20 10l2 1-2 1z" fill="#f2a33a"/><ellipse cx="18.5" cy="10.5" rx="1.5" ry="1.2" fill="#1a1a1a"/>', hummer: '<ellipse cx="11" cy="13" rx="5" ry="3" fill="#2f9e6a"/><circle cx="15" cy="11" r="2.4" fill="#c0284a"/><path d="M17 11l6 1" stroke="#222" stroke-width="1.2"/><ellipse cx="10" cy="8" rx="5" ry="1.6" fill="#cfe6f5"/>', dragonfly: '<rect x="3" y="11.3" width="13" height="1.4" rx=".7" fill="#2a7fc0"/><circle cx="18" cy="12" r="2" fill="#1d5a8a"/><ellipse cx="12" cy="7" rx="1.5" ry="4" fill="#cfe6f5"/><ellipse cx="12" cy="17" rx="1.5" ry="4" fill="#cfe6f5"/><ellipse cx="15" cy="7.5" rx="1.3" ry="3.5" fill="#cfe6f5"/><ellipse cx="15" cy="16.5" rx="1.3" ry="3.5" fill="#cfe6f5"/>', bat: '<path d="M12 10c-3-4-7-3-10-1 2 0 3 2 3 3 1-1 3-1 3 1 1-1 3-1 4 0 1-1 3-1 4 0 0-2 2-2 3-1 0-1 1-3 3-3-3-2-7-3-10 1z" fill="#4a3f55"/><path d="M10.5 10l.5-3 1 2 1-2 .5 3z" fill="#5c4f68"/>', deer: '<ellipse cx="11" cy="13" rx="7" ry="3.5" fill="#a8743f"/><path d="M5 15v6M8 15v6M14 15v6M17 15v6" stroke="#a8743f" stroke-width="1.6"/><path d="M16 11l3-6 2 1-2 6z" fill="#a8743f"/><ellipse cx="20" cy="5.5" rx="2.4" ry="1.5" fill="#a8743f"/><circle cx="5" cy="12" r="1.2" fill="#f2ece0"/>', hare: '<ellipse cx="11" cy="15" rx="6" ry="4.5" fill="#e9e6ef"/><circle cx="16" cy="11" r="3" fill="#e9e6ef"/><ellipse cx="15" cy="5.5" rx="1.2" ry="3.5" fill="#e9e6ef"/><ellipse cx="17.5" cy="6" rx="1.2" ry="3.5" fill="#e9e6ef"/>' }[k] || ""); }

  // v134: weekly layouts. Stones and ornaments drift, a little each visit, toward a composed arrangement.
  // Anything you move yourself stays put until next week's layout.
  const LAYOUTS = [
    { k: "isl", n: "Islands in the sea", d: "waves", grp: [[0.3, 0.36], [0.7, 0.88]], dc: { sakura: [0.84, 0.16], bamboo: [0.1, 0.12], lantern: [0.58, 0.28], pond: [0.3, 0.94], moss: [0.3, 0.4], bonsai: [0.86, 0.56], bath: [0.13, 0.66], chime: [0.9, 1.12] } },
    { k: "mtn", n: "Mountain and river", d: "river", grp: [[0.25, 0.3], [0.77, 1.0]], dc: { sakura: [0.82, 0.2], pond: [0.6, 0.62], lantern: [0.76, 0.46], bamboo: [0.08, 0.92], moss: [0.27, 0.34], bonsai: [0.22, 1.1], bath: [0.88, 0.76], chime: [0.5, 0.08] } },
    { k: "pond", n: "Still pond", d: "ripples", grp: [[0.62, 0.52]], dc: { pond: [0.3, 0.28], lantern: [0.14, 0.48], sakura: [0.85, 0.15], moss: [0.64, 0.56], bamboo: [0.9, 1.12], bonsai: [0.12, 1.08], bath: [0.82, 0.88], chime: [0.5, 0.07] } },
    { k: "line", n: "Stones in a row", d: "lines", grp: [[0.18, 0.3], [0.48, 0.22], [0.8, 0.4], [0.32, 0.86], [0.7, 1.0]], dc: { sakura: [0.1, 0.09], bamboo: [0.06, 0.6], lantern: [0.93, 0.72], moss: [0.18, 0.34], pond: [0.52, 0.6], bonsai: [0.9, 1.16], bath: [0.1, 1.13], chime: [0.62, 0.06] } },
    { k: "spi", n: "Quiet center", d: "spiral", grp: [[0.5, 0.62]], dc: { sakura: [0.84, 0.13], bamboo: [0.1, 0.12], lantern: [0.12, 1.12], pond: [0.84, 1.08], moss: [0.52, 0.66], bonsai: [0.89, 0.6], bath: [0.11, 0.6], chime: [0.5, 0.06] } },
  ];
  const DESIGNS = [["waves", "Ocean waves"], ["river", "River current"], ["lines", "Straight lines"], ["ripples", "Ripple pond"], ["spiral", "Spiral"]];
  const DN = Object.fromEntries(DESIGNS);
  const weekN = () => Math.floor((Date.now() / 864e5 + 3) / 7); // weeks start Monday
  const layNow = () => LAYOUTS[((weekN() % LAYOUTS.length) + LAYOUTS.length) % LAYOUTS.length];
  const OFF = [[0, 0], [0.12, 0.07], [-0.1, 0.09], [0.05, -0.11], [-0.13, -0.04], [0.15, -0.08], [-0.03, 0.15]];
  function layTargets() {
    const G = g(), L = layNow(), out = new Map(), items = [];
    const sts = G.st.map((s, i) => [s, i]).sort((a, b) => b[0].r - a[0].r || a[1] - b[1]);
    const cnt = L.grp.map(() => 0);
    sts.forEach(([s], j) => { const gi = j % L.grp.length, [ax, ay] = L.grp[gi], o = OFF[cnt[gi]++ % OFF.length], sc = 0.6 + (L.grp.length === 1 ? 0.5 : 0);
      items.push({ s, r: s.r, x: ax + o[0] * sc, y: ay + o[1] * sc, g: gi, pin: s.pin === L.k }); });
    G.dc.forEach((d) => { const t = L.dc[d.k] || [d.x, d.y]; items.push({ s: d, r: DK[d.k][4], x: t[0], y: t[1], g: -1, moss: d.k === "moss", pin: d.pin === L.k }); });
    items.forEach((it) => { if (it.pin) { it.x = it.s.x; it.y = it.s.y; } });
    for (let n = 0; n < 50; n++) {
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i], b = items[j]; if (a.moss || b.moss) continue;
        const gap = a.g >= 0 && a.g === b.g ? 0.02 : 0.045, need = a.r + b.r + gap, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001; if (d >= need) continue;
        const push = (need - d) / 2, ux = dx / d, uy = dy / d, wa = a.pin ? 0 : b.pin ? 2 : 1, wb = b.pin ? 0 : a.pin ? 2 : 1;
        a.x -= ux * push * wa; a.y -= uy * push * wa; b.x += ux * push * wb; b.y += uy * push * wb; }
      items.forEach((it) => { if (it.pin) return; it.x = clamp(it.x, it.r + 0.02, 1 - it.r - 0.02); it.y = clamp(it.y, it.r + 0.02, A - it.r - 0.02); });
    }
    items.forEach((it) => out.set(it.s, [it.x, it.y]));
    return out;
  }
  function layDrift(f) { // move every unpinned thing a fraction of the way to its spot; returns how far things went
    const G = g(); if (G.lay === false) return 0; const T = layTargets(); let far = 0;
    T.forEach(([x, y], s) => { if (s.pin === layNow().k) return; const dx = x - s.x, dy = y - s.y, d = Math.hypot(dx, dy); if (d < 0.002) return; const k = d < 0.01 ? 1 : f; s.x = +(s.x + dx * k).toFixed(4); s.y = +(s.y + dy * k).toFixed(4); far += d * k; });
    if (far) gDirty = true; return far;
  }
  const layLeft = () => { const T = layTargets(); let m = 0; T.forEach(([x, y], s) => { if (s.pin !== layNow().k) m = Math.max(m, Math.hypot(x - s.x, y - s.y)); }); return m; };
  let layAnim = 0;
  function layNowAnim() { clearInterval(layAnim); let n = 0; noise(1.6, 900, 0.6, 0.12, "lowpass", 900);
    layAnim = setInterval(() => { const f = layDrift(0.12); n++; if (n > 45 || !f) { clearInterval(layAnim); layDrift(1); G0().ad = null; auto = null; D.save(); gMsg(`Arranged: ${layNow().n}.${g().ar ? " Auto will rake a fresh design." : ""}`); } }, 90); }
  const G0 = () => g();

  // Auto designs: a planned pattern, raked one stroke at a time, with a faint preview of what's still to come.
  function obst() { const G = g(); return [...G.st.map((s) => [s.x, s.y, s.r + 0.1]), ...G.dc.filter((d) => d.k !== "moss").map((d) => [d.x, d.y, DK[d.k][4] + 0.05])]; }
  function bend(x, y, O) { O.forEach(([ox, oy, R]) => { const d = Math.hypot(x - ox, y - oy); if (d < R) { const k = R / Math.max(d, 0.001); x = ox + (x - ox) * k; y = oy + (y - oy) * k; } }); return [x, y]; }
  function linesSteps(ang, amp, fq, sp) {
    const O = obst(), dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx, C = [[0, 0], [1, 0], [0, A], [1, A]];
    const pn = C.map(([x, y]) => x * nx + y * ny), pd = C.map(([x, y]) => x * dx + y * dy), n0 = Math.min(...pn), n1 = Math.max(...pn), d0 = Math.min(...pd), d1 = Math.max(...pd), out = [];
    let flip = false;
    for (let o = n0 + sp * 0.55; o < n1 - sp * 0.3; o += sp) { const pts = []; const N = 90;
      for (let i = 0; i <= N; i++) { const t = d0 + (d1 - d0) * i / N, w = Math.sin(t * fq + o * 3) * amp; let x = dx * t + nx * (o + w), y = dy * t + ny * (o + w);
        if (x < 0.02 || x > 0.98 || y < 0.02 || y > A - 0.02) continue; [x, y] = bend(x, y, O); pts.push(+clamp(x, 0.02, 0.98).toFixed(4), +clamp(y, 0.02, A - 0.02).toFixed(4)); }
      if (pts.length >= 8) { if (flip) { const r = []; for (let i = pts.length - 2; i >= 0; i -= 2) r.push(pts[i], pts[i + 1]); out.push({ p: r }); } else out.push({ p: pts }); flip = !flip; } }
    return out;
  }
  function ringSteps(big) { const G = g(); return [...G.st].sort((a, b) => b.r - a.r).flatMap((s, i) => big && i < 2 ? [{ ring: [s.x, s.y, s.r + 0.012] }, { ring: [s.x, s.y, s.r + 0.122] }] : [{ ring: [s.x, s.y, s.r + 0.012] }]); }
  function spiralSteps() {
    const O = obst(), cxp = 0.5, cyp = 0.62, out = []; let seg = [];
    for (let th = 0.6; th < Math.PI * 2 * 9; th += 0.06) { const r = 0.03 + 0.095 * th / (Math.PI * 2); let x = cxp + Math.cos(th) * r, y = cyp + Math.sin(th) * r;
      const inB = x > 0.02 && x < 0.98 && y > 0.02 && y < A - 0.02;
      if (inB) { [x, y] = bend(x, y, O); seg.push(+clamp(x, 0.02, 0.98).toFixed(4), +clamp(y, 0.02, A - 0.02).toFixed(4)); }
      if ((!inB || seg.length >= 200) && seg.length) { if (seg.length >= 8) out.push({ p: seg }); seg = inB ? [seg[seg.length - 2], seg[seg.length - 1]] : []; } }
    if (seg.length >= 8) out.push({ p: seg });
    return out;
  }
  function designSteps(k) {
    if (k === "river") return [...linesSteps(-0.55, 0.028, 7, 0.095), ...ringSteps()];
    if (k === "lines") return [...linesSteps(0, 0, 1, 0.095), ...ringSteps()];
    if (k === "ripples") return [...linesSteps(0, 0.008, 5, 0.095), ...ringSteps(true)];
    if (k === "spiral") return [...spiralSteps(), ...ringSteps()];
    return [...linesSteps(0, 0.018, 9, 0.095), ...ringSteps()];
  }
  const designK = () => { const G = g(); return G.adk && DN[G.adk] ? G.adk : layNow().d; };
  let adSteps = null;
  function adPlan() { const G = g(), k = designK(); if (!G.ad || G.ad.k !== k || G.ad.day !== day()) { G.ad = { k, day: day(), i: 0, done: 0 }; adSteps = null; }
    if (!adSteps) adSteps = designSteps(k); return G.ad; }
  // Auto-rake: slow strokes the garden makes by itself. Leaves first, then rolled stones, then calm lines and rings.
  function autoPlan() {
    const G = g();
    if (G.lf.length) { const l = pick(G.lf), a = rnd(0, 3.14), L = 0.18, pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24 - 0.5; pts.push(clamp(l.x + Math.cos(a) * L * t, 0.02, 0.98), clamp(l.y + Math.sin(a) * L * t + Math.sin(t * 6) * 0.01, 0.02, A - 0.02)); } return { p: pts, i: 0 }; }
    const mv = G.st.find((s) => s.m); if (mv) return { ring: mv };
    if (G.sg.length) { const s = G.sg[0], pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30 * Math.PI * 2; pts.push(s.x + Math.cos(t) * 0.05, s.y + Math.sin(t) * 0.05); } return { p: pts, i: 0 }; }
    const ad = adPlan(); if (ad.done || ad.i >= adSteps.length) { ad.done = 1; return null; }
    if (ad.i === 0 && !ad.sm) { ad.sm = 1; return { smooth: 1 }; }
    const stp = adSteps[ad.i]; return stp.ring ? { ring: { x: stp.ring[0], y: stp.ring[1], r: stp.ring[2] - 0.012 }, ds: 1 } : { p: stp.p.slice(), i: 0, ds: 1 };
  }
  function autoStep(dt) {
    const G = g(); if (!G.ar || gDrag || gStroke || gMenu || gPanel) { if (auto && auto.s) { auto = null; rakeSnd(0); } return; }
    if (performance.now() - gTouch < 4000) return;
    if (!auto) { autoT -= dt; if (autoT > 0) return; auto = autoPlan(); if (!auto) { autoT = 4; return; } autoTell(); }
    if (auto.smooth) { G.rk = []; noise(1.6, 1800, 0.6, 0.14, "bandpass", 600); gDirty = true; auto = null; autoT = 2; D.save(); return; }
    if (auto.ring) { const s = auto.ring; ripple(s.x, s.y, s.r + 0.012, true); if (s.m) { s.m = 0; thud(); } const wasD = auto.ds; auto = null; autoT = wasD ? rnd(1.5, 3) : rnd(3, 6); if (wasD) adNext(); intDo("watch"); settledCheck(); D.save(); return; }
    if (!auto.s) { auto.s = { p: [auto.p[0], auto.p[1]], w: 0, a: 1 }; G.rk.push(auto.s); if (G.rk.length > 70) G.rk.shift(); auto.i = 2; auto.acc = 0; }
    auto.acc += dt * 7; let moved = false; // about 7 points a second: slow on purpose
    while (auto.acc >= 1 && auto.i < auto.p.length) { auto.acc -= 1; const x = auto.p[auto.i], y = auto.p[auto.i + 1]; auto.s.p.push(x, y); auto.i += 2; rakeAt(x, y, true); moved = true; }
    if (moved) { rakeSnd(0.18); gDirty = true; }
    if (auto.i >= auto.p.length) { const wasD = auto.ds; auto = null; rakeSnd(0); autoT = wasD ? rnd(1.5, 3) : rnd(3, 7); if (wasD) adNext(); intDo("watch"); settledCheck(); D.save(); }
  }
  function adNext() { const G = g(), ad = G.ad; if (!ad) return; ad.i++; if (ad.i >= adSteps.length && !ad.done) { ad.done = 1; calm(5); [392, 494, 587, 784].forEach((f, i) => tone(f, 1.6, 0.05, "sine", i * 0.22)); gMsg(`Finished: ${DN[ad.k]}. +5 Calm. Auto just keeps it tidy now. A fresh design tomorrow.`); } }
  function autoTell() { const G = g(); if (!auto) return; const lf = G.lf.length, mv = G.st.some((s) => s.m), ad = G.ad;
    if (!auto.ds && !auto.smooth) { gMsg(lf ? "Auto: sweeping leaves first, then the design." : mv ? "Auto: settling a stone, then the design." : "Auto: tidying a mark, then the design."); return; }
    const tot = adSteps ? adSteps.length : 0; gMsg(auto.smooth ? `Auto: smoothing the sand for ${DN[ad.k]}.` : `Auto: ${DN[ad.k]}, stroke ${ad.i + 1} of ${tot}. Touch the sand to take over.`); }
  function ripple(x, y, r0, quiet) {
    const G = g(); G.rk.push({ c: [+x.toFixed(4), +y.toFixed(4), +r0.toFixed(4)] }); if (G.rk.length > 70) G.rk.shift();
    rakeAt(x, y, true, r0 + 0.1); gDirty = true;
    if (!quiet) { noise(0.9, 1600, 0.7, 0.12, "bandpass", 700); hap(10, 0); calm(1); intDo("ripple"); sess++; dd().g++; }
    else noise(0.9, 1400, 0.7, 0.06, "bandpass", 700);
  }

  function hit(x, y) { // topmost thing under a finger: visitor, then decoration/stone
    const v = [...vis].reverse().find((v) => alphaOf(v) > 0.3 && Math.hypot(x - v.x, y - v.y) < 0.11); if (v) return { v };
    const G = g(), s = [...G.st].reverse().find((s) => Math.hypot(x - s.x, y - s.y) < s.r * 1.15); if (s) return { s };
    const d = [...G.dc].reverse().find((d) => Math.hypot(x - d.x, y - d.y) < DK[d.k][4] * 1.1); if (d) return { s: d, deco: 1 };
    return null;
  }
  function gBind() {
    const c = $("#g-cv"), pt = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, ((e.clientY - r.top) / r.height) * A]; };
    c.addEventListener("pointerdown", (e) => {
      e.preventDefault(); D.audio(); gTouch = performance.now(); if (auto && auto.s) { auto = null; rakeSnd(0); }
      const [x, y] = pt(e), G = g(); try { c.setPointerCapture(e.pointerId); } catch (z) {}
      if (isNight() && Math.hypot(x - 0.86, y - 0.13) < 0.08) { tone(55, 2.6, 0.25, "sine", 0, 52); tone(82.5, 2.6, 0.12, "sine", 0.05); hap(40, 0); gMsg(needs() ? "It stirs. It would like the garden tidy." : "It's sleeping. Let it."); return; }
      const h = hit(x, y);
      if (h && h.v) { greet(h.v); return; }
      if (h) { gDrag = { s: h.s, deco: h.deco, dx: h.s.x - x, dy: h.s.y - y, x0: h.s.x, y0: h.s.y, mv: false }; noise(0.08, 700, 1, 0.2); return; }
      if (tool === "ripple") { ripple(x, y, 0.02); settledCheck(); D.save(); return; }
      gStroke = { p: [+x.toFixed(4), +y.toFixed(4)] }; G.rk.push(gStroke); if (G.rk.length > 70) G.rk.shift(); gLastP = [x, y, performance.now()]; rakeAt(x, y); gDirty = true;
    });
    c.addEventListener("pointermove", (e) => {
      if (!gDrag && !gStroke) return; const [x, y] = pt(e); gTouch = performance.now();
      if (gDrag) { const nx = x + gDrag.dx, ny = y + gDrag.dy; if (Math.hypot(nx - gDrag.x0, ny - gDrag.y0) > 0.015) gDrag.mv = true; if (gDrag.mv) { gDrag.s.x = nx; gDrag.s.y = ny; gDirty = true; } return; }
      const [lx, ly, lt] = gLastP, d = Math.hypot(x - lx, y - ly); if (d < 0.012) return;
      const n = performance.now(), sp = d / Math.max(1, n - lt) * 1000; gLastP = [x, y, n]; rakeSnd(Math.min(1, sp / 1.2));
      if (gStroke.p.length < 800) gStroke.p.push(+x.toFixed(4), +y.toFixed(4)); rakeAt(x, y); gDirty = true;
    });
    const up = () => {
      if (gDrag) { const { s, deco, mv } = gDrag, G = g(); gDrag = null;
        if (!mv) { // a tap, not a drag
          if (!deco && s.m) { s.m = 0; thud(); hap(25, 0); gMsg("Pressed back into the sand."); settledCheck(); }
          else if (!deco && tool === "ripple") { ripple(s.x, s.y, s.r + 0.012); settledCheck(); }
          else noise(0.08, 900, 1, 0.12);
          gDirty = true; D.save(); return; }
        if (s.x < -0.02 || s.x > 1.02 || s.y < -0.02 || s.y > A + 0.02) { if (deco) { G.dc = G.dc.filter((z) => z !== s); D.toast(`${DK[s.k][1]} back in the shed.`); } else { G.st = G.st.filter((z) => z !== s); D.toast("Stone put away."); } noise(0.25, 600, 0.8, 0.2); }
        else { const r = deco ? DK[s.k][4] : s.r; s.x = clamp(s.x, r, 1 - r); s.y = clamp(s.y, r, A - r); if (!deco) s.m = 0; s.pin = layNow().k; thud(); hap(25, 0); intDo("move"); }
        sess++; gDirty = true; settledCheck(); D.save(); }
      if (gStroke) { if (gStroke.p.length > 4) { sess++; dd().g++; calm(1); intDo("rake"); } gStroke = null; rakeSnd(0); settledCheck(); D.save(); }
    };
    c.addEventListener("pointerup", up); c.addEventListener("pointercancel", up);
    const st0 = $("#g-stage");
    $("#g-add").onclick = () => { const G = g(); if (G.st.length >= 7) { D.toast("Seven stones is plenty."); return; } const r = +rnd(0.038, 0.07).toFixed(3); G.st.push({ x: +rnd(0.2, 0.8).toFixed(3), y: +rnd(0.25, A - 0.25).toFixed(3), r, k: Math.floor(rnd(1, 99)) }); thud(); hap(25, 0); gDirty = true; D.save(); gMenu = false; sheetSync(); gMsg("A new stone. Drag it wherever it wants to be."); };
    $("#g-smooth").onclick = () => { const G = g(); G.rk = []; G.sg = []; noise(1.4, 1800, 0.6, 0.22, "bandpass", 600); gDirty = true; settledCheck(); D.save(); gMenu = false; sheetSync(); };
    $("#g-menu").onclick = () => { if (!$("#g-sheet").hidden) return gBack(); gMenu = true; gPanel = ""; sheetSync(); $("#g-body").scrollTop = 0; $("#g-back").focus(); };
    $("#g-back").onclick = gBack;
    $("#g-up").onclick = () => { gPanel = ""; gMenu = true; sheetSync(); $("#g-body").scrollTop = 0; };
    $("#g-help").onclick = () => openPanel("how");
    $("#g-auto").onclick = () => { const G = g(); G.ar = !G.ar; autoT = 1; auto = null; rakeSnd(0); D.save(); autoPaint(); gMsg(G.ar ? `Auto on. It tidies first, then rakes ${DN[designK()]}. The dotted lines show where it's headed. Touch the sand anytime to join in.` : "Rake's yours again."); };
    $("#g-arr").onclick = () => { const G = g(); if (G.lay === false) G.lay = true; G.st.forEach((s) => delete s.pin); G.dc.forEach((d) => delete d.pin); gMenu = false; gPanel = ""; sheetSync(); layNowAnim(); };
    $("#g-br").onclick = () => { const G = g(); G.br = !G.br; brT0 = performance.now(); brRounds = 0; D.save(); tilesPaint(); const l = $("#g-brl"); if (l && !G.br) l.textContent = ""; };
    st0.addEventListener("click", (e) => {
      const t = e.target.closest("[data-gth]"); if (t) { g().th = t.dataset.gth; D.save(); const keep = gMenu; gOpen(); gMenu = keep; sheetSync(); return; }
      const bs = e.target.closest("[data-gbrs]"); if (bs) { g().brs = bs.dataset.gbrs; D.save(); tilesPaint(); return; }
      const ad = e.target.closest("[data-gad]"); if (ad) { const G = g(); G.adk = ad.dataset.gad || ""; G.ad = null; adSteps = null; auto = null; rakeSnd(0); D.save(); tilesPaint(); gMsg(`Auto design: ${DN[designK()]}.${G.ar ? " It'll start fresh." : " Turn on Auto to watch it."}`); return; }
      const ly = e.target.closest("[data-glay]"); if (ly) { g().lay = ly.dataset.glay !== "off"; D.save(); tilesPaint(); return; }
      const s = e.target.closest("[data-gsky]"); if (s) { g().sky = s.dataset.gsky; parts = []; D.save(); tilesPaint(); return; }
      const tl = e.target.closest("[data-gtool]"); if (tl) { tool = tl.dataset.gtool; toolPaint(); gMsg(tool === "ripple" ? "Ripple: tap the sand for a ring. Tap a stone to ring it." : "Rake: drag across the sand."); return; }
      const p = e.target.closest("[data-gp]"); if (p) { openPanel(p.dataset.gp); return; }
      const b = e.target.closest("[data-gbuy]"); if (b) { const G = g(), d = DK[b.dataset.gbuy]; if (G.own[d[0]] || G.cm < d[2]) return; G.cm -= d[2]; G.own[d[0]] = 1; placeDeco(d[0]); [523, 659, 784].forEach((f, i) => tone(f, 1.2, 0.06, "sine", i * 0.15)); D.save(); hudPaint(); gPanel = ""; gMenu = false; sheetSync(); gMsg(`${d[1]} placed. Drag it wherever it looks right.`); return; }
      const dc = e.target.closest("[data-gdeco]"); if (dc) { const G = g(), k = dc.dataset.gdeco; if (placed(k)) G.dc = G.dc.filter((z) => z.k !== k); else { placeDeco(k); gPanel = ""; gMenu = false; sheetSync(); gMsg(`${DK[k][1]} placed.`); } gDirty = true; D.save(); if (gPanel) panelPaint(); return; }
    });
    $("#clk").addEventListener("cancel", (e) => { if (mode === "garden" && !$("#g-sheet").hidden) { e.preventDefault(); gBack(); } });
    if (window.ResizeObserver) new ResizeObserver(() => { if (mode === "garden" && cv) gSize(); }).observe($("#g-play")); else addEventListener("resize", () => { if (mode === "garden") gSize(); });
  }
  function placeDeco(k) { const G = g(), r = DK[k][4]; if (placed(k)) return; G.dc.push({ k, x: +rnd(r + 0.05, 1 - r - 0.05).toFixed(3), y: +rnd(0.25, A - 0.25).toFixed(3) }); gDirty = true; }
  function openPanel(p) { gPanel = p; panelPaint(); sheetSync(); $("#g-body").scrollTop = 0; $("#g-up").focus(); }
  function gBack() { gMenu = false; gPanel = ""; sheetSync(); $("#g-menu").focus(); }
  function rakeAt(x, y, quiet, R0) {
    const G = g(), R = R0 || 0.06, b = G.lf.length; G.lf = G.lf.filter((l) => Math.hypot(l.x - x, l.y - y) > R);
    if (G.lf.length < b) { noise(0.12, 2600, 1.2, quiet ? 0.06 : 0.15); if (!quiet) hap(8, 40); }
    G.sg.forEach((s) => { if (Math.hypot(s.x - x, s.y - y) < 0.09) s.h = (s.h || 0) + (quiet ? 2 : 1); });
    const b2 = G.sg.length; G.sg = G.sg.filter((s) => s.h < 14); if (G.sg.length < b2) { tone(110, 1.2, 0.15, "sine", 0, 220); }
  }
  function rakeSnd(level) {
    if (!level) { if (rake) { const [ac, , g2] = rake; g2.gain.setTargetAtTime(0, ac.currentTime, 0.06); const r = rake; rake = null; setTimeout(() => { try { r[1].stop(); } catch (e) {} }, 400); } return; }
    if (!rake) { const A2 = out(); if (!A2) return; const [ac, o] = A2, s = ac.createBufferSource(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), g2 = ac.createGain();
      s.buffer = noiseBuf(ac); s.loop = true; f.type = "bandpass"; f.frequency.value = isNight() ? 1300 : 2300; f.Q.value = 0.7; f2.type = "lowpass"; f2.frequency.value = 5000; g2.gain.value = 0;
      s.connect(f).connect(f2).connect(g2).connect(o); s.start(); rake = [ac, s, g2]; }
    rake[2].gain.setTargetAtTime(0.06 + 0.32 * level, rake[0].currentTime, 0.05);
  }

  // drawing: a cached still layer (sand, lines, stones, decorations) plus a light live layer (visitors, koi, weather)
  function seed(k) { let s = (k * 9301 + 49297) % 233280; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
  function gFrame(now) {
    now ||= performance.now(); const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now; if (!cx) return;
    const G = g(), night = isNight(), eyeT = night ? Math.min(1, needs() / 4) : 0;
    if (Math.abs((G.eye || 0) - eyeT) > 0.005) { G.eye = (G.eye || 0) + (eyeT - G.eye) * 0.04; gDirty = true; }
    if (!document.hidden && !gMenu && !gPanel) {
      sitMs += dt * 1000; if (sitMs >= 1000) { intDo("sit", Math.floor(sitMs / 1000)); sitMs %= 1000; }
      visT -= dt; if (visT <= 0) { visT = rnd(60, 120); if (vis.length < 2) visSpawn(); }
      vis.forEach((v) => visStep(v, dt)); vis = vis.filter((v) => v.t < v.life);
      autoStep(dt);
    }
    if (gDirty) { gDirty = false; drawStill(); }
    cx.drawImage(bg, 0, 0);
    drawLive(now, dt);
  }
  function drawStill() {
    const G = g(), th = thNow(), night = th === "night", C = PAL[th], c0 = cx; cx = bx;
    const w = bg.width, h = bg.height, u = w;
    cx.fillStyle = C.sand; cx.fillRect(0, 0, w, h);
    const gap = 0.032 * u; cx.lineWidth = Math.max(1, 0.004 * u);
    for (let y = gap / 2; y < h; y += gap) { cx.strokeStyle = C.dk; cx.beginPath(); cx.moveTo(0, y); cx.lineTo(w, y); cx.stroke(); cx.strokeStyle = C.lt; cx.beginPath(); cx.moveTo(0, y + cx.lineWidth * 1.2); cx.lineTo(w, y + cx.lineWidth * 1.2); cx.stroke(); }
    G.st.forEach((s) => rings(s.x, s.y, s.r + 0.012, 3, C, u, 1));
    cx.lineCap = cx.lineJoin = "round";
    G.rk.forEach((r) => {
      const fade = 1 - (r.w || 0) * 0.32;
      if (r.c) { cx.globalAlpha = fade; rings(r.c[0], r.c[1], r.c[2], 4, C, u, fade); cx.globalAlpha = 1; return; }
      const p = r.p; if (!p || p.length < 4) return;
      cx.globalAlpha = 1; cx.strokeStyle = C.sand; cx.lineWidth = 0.1 * u; path(p, 0, u); cx.stroke();
      cx.globalAlpha = fade;
      [-0.036, -0.012, 0.012, 0.036].forEach((o) => { cx.lineWidth = Math.max(1, 0.005 * u); cx.strokeStyle = C.dk; path(p, o, u); cx.stroke(); cx.strokeStyle = C.lt; cx.lineWidth = Math.max(1, 0.003 * u); path(p, o + 0.006, u); cx.stroke(); });
      cx.globalAlpha = 1;
    });
    G.dc.filter((d) => d.k === "pond" || d.k === "moss").forEach((d) => deco(d, u, th));
    G.lf.forEach((l) => { cx.save(); cx.translate(l.x * u, l.y * u); cx.rotate(l.a); cx.fillStyle = night ? ["#7A4E8C", "#4E6B8C", "#8C6A4E"][l.c] : ["#C9772E", "#A84E2A", "#D9A441"][l.c]; cx.beginPath(); cx.ellipse(0, 0, 0.022 * u, 0.011 * u, 0, 0, 7); cx.fill(); cx.strokeStyle = "rgba(0,0,0,.25)"; cx.lineWidth = Math.max(1, 0.002 * u); cx.beginPath(); cx.moveTo(-0.02 * u, 0); cx.lineTo(0.02 * u, 0); cx.stroke(); cx.restore(); });
    G.st.forEach((s) => stone(s, u, night, C, th));
    G.dc.filter((d) => d.k !== "pond" && d.k !== "moss").sort((a, b) => a.y - b.y).forEach((d) => deco(d, u, th));
    if (night) idol(u, G.eye || 0, C);
    if (C.tint) { cx.fillStyle = C.tint; cx.fillRect(0, 0, w, h); }
    cx = c0;
  }
  function rings(x, y, r0, n, C, u, fade) {
    cx.fillStyle = C.sand; cx.beginPath(); cx.arc(x * u, y * u, (r0 + n * 0.026 + 0.01) * u, 0, 7); cx.fill();
    cx.lineWidth = Math.max(1, 0.004 * u);
    for (let i = 1; i <= n; i++) { const rr = (r0 + i * 0.026) * u; cx.strokeStyle = C.dk; cx.beginPath(); cx.arc(x * u, y * u, rr, 0, 7); cx.stroke(); cx.strokeStyle = C.lt; cx.beginPath(); cx.arc(x * u, y * u, rr + cx.lineWidth * 1.2, 0, 7); cx.stroke(); }
  }
  function deco(d, u, th) {
    const x = d.x * u, y = d.y * u, r = DK[d.k][4] * u, night = th === "night", glow = night || th === "dusk";
    const shadow = (rx, ry, oy = 0) => { cx.fillStyle = night ? "rgba(0,0,0,.45)" : "rgba(80,60,30,.25)"; cx.beginPath(); cx.ellipse(x + r * 0.15, y + oy, rx, ry, 0, 0, 7); cx.fill(); };
    cx.save();
    if (d.k === "moss") { [[0, 0, 1], [-0.45, -0.2, 0.6], [0.5, -0.1, 0.55], [0.1, 0.35, 0.5]].forEach(([dx, dy, s], i) => { cx.fillStyle = night ? ["#24423a", "#2c5046", "#203a33", "#2a4a40"][i] : ["#6f9a4f", "#86b061", "#5f8a45", "#7aa557"][i]; cx.beginPath(); cx.ellipse(x + dx * r, y + dy * r, r * s, r * s * 0.7, 0, 0, 7); cx.fill(); }); }
    if (d.k === "pond") { cx.fillStyle = night ? "#0d1830" : "#7a6a52"; cx.beginPath(); cx.ellipse(x, y, r * 1.08, r * 0.78, 0, 0, 7); cx.fill(); const gr = cx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); gr.addColorStop(0, night ? "#1d3d6b" : "#7cc0e0"); gr.addColorStop(1, night ? "#0f2546" : "#3a7fa8"); cx.fillStyle = gr; cx.beginPath(); cx.ellipse(x, y, r, r * 0.7, 0, 0, 7); cx.fill(); cx.fillStyle = night ? "#2d5a3a" : "#5c9a4a"; cx.beginPath(); cx.ellipse(x + r * 0.5, y + r * 0.25, r * 0.16, r * 0.1, 0.3, 0, 7); cx.fill(); }
    if (d.k === "lantern") { shadow(r * 0.8, r * 0.25, r * 0.9); cx.fillStyle = night ? "#3a4060" : "#9a9e9f"; cx.fillRect(x - r * 0.18, y, r * 0.36, r * 0.9); cx.fillRect(x - r * 0.5, y + r * 0.8, r, r * 0.18);
      cx.fillStyle = glow ? "#ffd27a" : "#cfc6b0"; if (glow) { cx.shadowColor = "#ffcf6a"; cx.shadowBlur = r * 1.2; } cx.fillRect(x - r * 0.36, y - r * 0.55, r * 0.72, r * 0.55); cx.shadowBlur = 0;
      cx.fillStyle = night ? "#454c70" : "#878b8c"; cx.beginPath(); cx.moveTo(x - r * 0.75, y - r * 0.55); cx.lineTo(x, y - r * 1.05); cx.lineTo(x + r * 0.75, y - r * 0.55); cx.closePath(); cx.fill(); }
    if (d.k === "bamboo") { shadow(r * 0.9, r * 0.25, r * 0.95); [[-0.45, 1.9], [0, 2.3], [0.45, 1.7]].forEach(([dx, hh], i) => { const bx0 = x + dx * r; cx.fillStyle = night ? ["#2c5a4a", "#336a56", "#285244"][i] : ["#6aa84f", "#7cbf5a", "#5e9a45"][i]; cx.fillRect(bx0 - r * 0.12, y + r - hh * r, r * 0.24, hh * r); cx.fillStyle = "rgba(0,0,0,.18)"; for (let k = 1; k < 4; k++) cx.fillRect(bx0 - r * 0.13, y + r - hh * r * k / 4, r * 0.26, Math.max(1, r * 0.04)); }); cx.fillStyle = night ? "#2f6050" : "#7fbf5f"; [[-0.6, -0.8], [0.3, -1.2], [0.7, -0.6]].forEach(([dx, dy]) => { cx.beginPath(); cx.ellipse(x + dx * r, y + dy * r, r * 0.35, r * 0.1, -0.5, 0, 7); cx.fill(); }); }
    if (d.k === "chime") { cx.strokeStyle = night ? "#6a6070" : "#7a5a3a"; cx.lineWidth = Math.max(1, r * 0.1); cx.beginPath(); cx.moveTo(x - r * 0.7, y - r * 0.6); cx.lineTo(x + r * 0.7, y - r * 0.6); cx.stroke(); cx.strokeStyle = night ? "#9aa0c0" : "#c8ccd2"; cx.lineWidth = Math.max(1, r * 0.14); [-0.5, -0.17, 0.17, 0.5].forEach((dx, i) => { cx.beginPath(); cx.moveTo(x + dx * r, y - r * 0.6); cx.lineTo(x + dx * r, y + r * (0.2 + (i % 2) * 0.3)); cx.stroke(); }); }
    if (d.k === "bath") { shadow(r * 0.9, r * 0.3, r * 0.9); cx.fillStyle = night ? "#3a4060" : "#a2a9b0"; cx.fillRect(x - r * 0.2, y - r * 0.1, r * 0.4, r); cx.fillRect(x - r * 0.55, y + r * 0.8, r * 1.1, r * 0.2); cx.beginPath(); cx.ellipse(x, y - r * 0.15, r, r * 0.35, 0, 0, 7); cx.fill(); cx.fillStyle = night ? "#2a4a7a" : "#8fd0ef"; cx.beginPath(); cx.ellipse(x, y - r * 0.2, r * 0.78, r * 0.24, 0, 0, 7); cx.fill(); }
    if (d.k === "bonsai") { shadow(r * 0.8, r * 0.25, r * 0.85); cx.fillStyle = night ? "#4a2f3a" : "#9a5a3c"; cx.beginPath(); cx.moveTo(x - r * 0.7, y + r * 0.4); cx.lineTo(x + r * 0.7, y + r * 0.4); cx.lineTo(x + r * 0.5, y + r * 0.85); cx.lineTo(x - r * 0.5, y + r * 0.85); cx.closePath(); cx.fill(); cx.strokeStyle = night ? "#3a2a22" : "#6b4a2f"; cx.lineWidth = Math.max(1, r * 0.16); cx.beginPath(); cx.moveTo(x, y + r * 0.4); cx.quadraticCurveTo(x - r * 0.4, y, x + r * 0.1, y - r * 0.4); cx.stroke(); [[-0.4, -0.5, 0.45], [0.35, -0.65, 0.4], [0, -0.85, 0.35]].forEach(([dx, dy, s], i) => { cx.fillStyle = night ? ["#1f3f35", "#264a3e", "#2c5246"][i] : ["#4f7d3b", "#5e9147", "#6aa152"][i]; cx.beginPath(); cx.ellipse(x + dx * r, y + dy * r, r * s, r * s * 0.6, 0, 0, 7); cx.fill(); }); }
    if (d.k === "sakura") { shadow(r * 0.9, r * 0.3, r * 0.75); cx.strokeStyle = night ? "#3a2a2a" : "#6b4a2f"; cx.lineWidth = Math.max(1, r * 0.13); cx.beginPath(); cx.moveTo(x, y + r * 0.7); cx.lineTo(x, y - r * 0.1); cx.lineTo(x - r * 0.4, y - r * 0.4); cx.moveTo(x, y - r * 0.05); cx.lineTo(x + r * 0.45, y - r * 0.5); cx.stroke(); [[-0.5, -0.55, 0.42], [0.05, -0.8, 0.48], [0.55, -0.55, 0.4], [-0.1, -0.35, 0.35], [0.3, -0.25, 0.3]].forEach(([dx, dy, s], i) => { cx.fillStyle = night ? ["#7a5a7a", "#86648a", "#6e5070", "#7c5c80", "#8a6a8e"][i] : ["#f4b6c8", "#f7c6d4", "#f0a9bf", "#f9d2dd", "#f2b3c6"][i]; cx.beginPath(); cx.arc(x + dx * r, y + dy * r, r * s, 0, 7); cx.fill(); }); }
    cx.restore();
  }
  function drawLive(now, dt) {
    const G = g(), u = cv.width, th = thNow(), night = th === "night", t = now / 1000, RMs = RM.matches;
    const pond = placed("pond");
    if (pond) { const r = DK.pond[4]; [[0, "#ff8a3d"], [Math.PI, "#f4f1ea"]].forEach(([o, col], i) => { const a = (RMs ? 0 : t * 0.25) + o, kx = pond.x + Math.cos(a) * r * 0.5, ky = pond.y + Math.sin(a) * r * 0.32, h = a + Math.PI / 2;
      cx.save(); cx.translate(kx * u, ky * u); cx.rotate(h); cx.globalAlpha = night ? 0.7 : 0.95; cx.fillStyle = col; cx.beginPath(); cx.ellipse(0, 0, r * 0.22 * u, r * 0.08 * u, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(-r * 0.2 * u, 0); cx.lineTo(-r * 0.34 * u, -r * 0.08 * u); cx.lineTo(-r * 0.34 * u, r * 0.08 * u); cx.closePath(); cx.fill(); if (i === 1) { cx.fillStyle = "#e0552b"; cx.beginPath(); cx.arc(r * 0.05 * u, 0, r * 0.05 * u, 0, 7); cx.fill(); } cx.restore(); }); cx.globalAlpha = 1; }
    if (night && G.sg.length) { G.sg.forEach((s) => { cx.save(); cx.translate(s.x * u, s.y * u); cx.globalAlpha = (0.35 + 0.25 * (RMs ? 0.5 : Math.sin(t * 1.6 + s.k))) * (1 - (s.h || 0) / 14); cx.strokeStyle = PAL.night.glow; cx.lineWidth = Math.max(1, 0.006 * u); sigil(s.k, 0.06 * u); cx.restore(); }); cx.globalAlpha = 1; }
    vis.forEach((v) => { cx.save(); cx.globalAlpha = alphaOf(v); drawVis(v, u, t, night, RMs); cx.restore(); });
    // weather
    const sk = G.sky, want = RMs ? 0 : sk === "rain" ? 36 : sk === "snow" ? 28 : sk === "petals" ? 12 : placed("sakura") ? 3 : 0;
    while (parts.length < want) parts.push({ x: rnd(-0.1, 1.1), y: rnd(-0.1, A), s: rnd(0.6, 1.2), p: rnd(0, 6.28), k: sk === "clear" ? "petals" : sk });
    if (parts.length > want) parts.length = want;
    parts.forEach((q) => {
      if (q.k === "rain") { q.y += dt * 0.5 * q.s; q.x -= dt * 0.04; cx.strokeStyle = night ? "rgba(150,170,230,.35)" : "rgba(90,110,140,.28)"; cx.lineWidth = Math.max(1, 0.003 * u); cx.beginPath(); cx.moveTo(q.x * u, q.y * u); cx.lineTo((q.x - 0.006) * u, (q.y + 0.035) * u); cx.stroke(); }
      else if (q.k === "snow") { q.y += dt * 0.05 * q.s; q.x += Math.sin(t * 0.6 + q.p) * dt * 0.01; cx.fillStyle = "rgba(255,255,255,.85)"; cx.beginPath(); cx.arc(q.x * u, q.y * u, 0.006 * u * q.s, 0, 7); cx.fill(); }
      else { const sak = placed("sakura"); if (sk === "clear" && sak && q.y < -0.05) { q.x = sak.x + rnd(-0.08, 0.08); q.y = sak.y - 0.06; } q.y += dt * 0.035 * q.s; q.x += dt * 0.02 + Math.sin(t * 0.8 + q.p) * dt * 0.012; cx.save(); cx.translate(q.x * u, q.y * u); cx.rotate(t * 0.5 + q.p); cx.fillStyle = night ? "rgba(200,160,210,.75)" : "rgba(244,170,195,.9)"; cx.beginPath(); cx.ellipse(0, 0, 0.008 * u, 0.004 * u, 0, 0, 7); cx.fill(); cx.restore(); }
      if (q.y > A + 0.05 || q.x < -0.15 || q.x > 1.15) { q.y = -0.05; q.x = rnd(-0.05, 1.1); if (sk === "clear") q.y = -0.1; }
    });
    // hello labels
    // hello labels are HTML now (floLabel)
    // v134: faint preview of the rest of the auto design, so you can see where it's going
    if (G.ar && G.ad && !G.ad.done && adSteps && !gDrag && !gStroke) { cx.save(); cx.setLineDash([0.006 * u, 0.012 * u]); cx.lineCap = "round"; cx.lineWidth = Math.max(1, 0.004 * u); cx.strokeStyle = night ? "rgba(143,240,218,.45)" : "rgba(110,84,40,.4)";
      for (let i = G.ad.i + (auto && auto.ds ? 1 : 0); i < adSteps.length; i++) { const st2 = adSteps[i]; cx.beginPath(); if (st2.ring) cx.arc(st2.ring[0] * u, st2.ring[1] * u, (st2.ring[2] + 0.05) * u, 0, 7); else path(st2.p, 0, u); cx.stroke(); }
      cx.restore(); }
    // breathe with the garden: 4 in, 4 hold, 4 out, 4 hold. v134: a big pacer in the middle, a count, and soft cues, so your eyes can stay on the sand.
    if (!G.br) { const w = $("#g-wrap"); if (w && w.classList.contains("br-frame")) w.classList.remove("br-frame"); }
    if (G.br) { const el = (now - brT0) / 1000, ph = el % 16, k0 = ph < 4 ? ph / 4 : ph < 8 ? 1 : ph < 12 ? 1 - (ph - 8) / 4 : 0, k = 0.5 - Math.cos(k0 * Math.PI) / 2; const rd = Math.floor(el / 16); if (rd > brRounds) { brRounds = rd; intDo("breathe"); }
      const bm = G.brs === "big" || G.brs === "soft" ? G.brs : "frame", big = bm === "big", cue = bm !== "soft", pi = Math.floor(ph / 4), pf = (ph % 4) / 4, cyc = cv.height / 2, cxc = u / 2;
      if (pi !== brPh) { brPh = pi; if (cue && st().snd !== false) tone([330, 392, 294, 392][pi], 1.1, 0.035, "sine"); if (cue) hap(12, 0); }
      // v135: frame glow (default). The frame and the whole sand pulse with the breath; nothing in the middle to stare at.
      { const w = $("#g-wrap"); if (w) { const on = bm === "frame"; if (w.classList.contains("br-frame") !== on) w.classList.toggle("br-frame", on); if (on) { w.style.setProperty("--brk", k.toFixed(3)); w.style.setProperty("--brc", night ? "95,227,200" : "255,176,64"); } } }
      if (bm === "frame") { cx.fillStyle = night ? `rgba(95,227,200,${0.04 + 0.16 * k})` : `rgba(255,196,96,${0.04 + 0.2 * k})`; cx.fillRect(0, 0, u, cv.height); }
      const gr = cx.createRadialGradient(cxc, cyc, u * 0.2, cxc, cyc, u * 0.9); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(1, night ? `rgba(95,227,200,${(big ? 0.14 : 0.08) + (big ? 0.42 : 0.22) * k})` : `rgba(255,200,110,${(big ? 0.14 : 0.08) + (big ? 0.46 : 0.3) * k})`); cx.fillStyle = gr; cx.fillRect(0, 0, u, cv.height);
      if (big) { const rMax = u * 0.3, r = u * (0.09 + 0.21 * k), col = night ? "143,240,218" : "255,190,90";
        cx.save(); cx.lineWidth = Math.max(1, u * 0.004); cx.setLineDash([u * 0.01, u * 0.012]); cx.strokeStyle = `rgba(${col},.45)`; cx.beginPath(); cx.arc(cxc, cyc, rMax, 0, 7); cx.stroke(); cx.setLineDash([]);
        const og = cx.createRadialGradient(cxc, cyc, 0, cxc, cyc, r); og.addColorStop(0, `rgba(${col},.42)`); og.addColorStop(0.75, `rgba(${col},.26)`); og.addColorStop(1, `rgba(${col},.08)`); cx.fillStyle = og; cx.beginPath(); cx.arc(cxc, cyc, r, 0, 7); cx.fill();
        cx.lineWidth = Math.max(2, u * 0.009); cx.strokeStyle = `rgba(${col},.95)`; cx.beginPath(); cx.arc(cxc, cyc, r, 0, 7); cx.stroke();
        cx.lineWidth = Math.max(3, u * 0.014); cx.lineCap = "round"; cx.strokeStyle = night ? "rgba(220,255,245,.9)" : "rgba(120,70,10,.75)"; cx.beginPath(); cx.arc(cxc, cyc, rMax + u * 0.018, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.01, pf)); cx.stroke();
        const lab = ["In", "Hold", "Out", "Hold"][pi], cnt = 4 - Math.floor(ph % 4);
        cx.textAlign = "center"; cx.textBaseline = "middle"; cx.shadowColor = night ? "rgba(0,0,0,.8)" : "rgba(255,250,235,.95)"; cx.shadowBlur = u * 0.02; cx.fillStyle = night ? "#EFFFFA" : "#3A2608";
        cx.font = `700 ${Math.round(u * 0.075)}px system-ui, sans-serif`; cx.fillText(lab, cxc, cyc - u * 0.035); cx.font = `700 ${Math.round(u * 0.06)}px system-ui, sans-serif`; cx.fillText(String(cnt), cxc, cyc + u * 0.045); cx.restore(); }
      const l = $("#g-brl"), lab = ph < 4 ? "Breathe in" : ph < 8 ? "Hold" : ph < 12 ? "Breathe out" : "Hold"; if (l && l.textContent !== lab) l.textContent = lab; }
  }
  function drawVis(v, u, t, night, RMs) {
    const x = v.x * u, y = v.y * u, s = u * 0.088, k = v.k, fl = (v.a !== undefined && Math.cos(v.a) < 0) || v.dir === -1 ? -1 : 1;
    const sh = (rx = s * 0.8, oy = s * 0.5) => { cx.fillStyle = night ? "rgba(0,0,0,.4)" : "rgba(80,60,30,.22)"; cx.beginPath(); cx.ellipse(x, y + oy, rx, rx * 0.3, 0, 0, 7); cx.fill(); };
    if (k === "snail" && v.trail.length > 1) { cx.save(); cx.globalAlpha *= 0.55; cx.strokeStyle = night ? "#8fa0c8" : "#d8d4c6"; cx.lineWidth = Math.max(1, 0.006 * u); cx.lineCap = "round"; cx.beginPath(); v.trail.forEach(([a, b], i) => i ? cx.lineTo(a * u, b * u) : cx.moveTo(a * u, b * u)); cx.stroke(); cx.restore(); }
    { const hr = s * 1.7, hg = cx.createRadialGradient(x, y, 0, x, y, hr); hg.addColorStop(0, night ? "rgba(255,244,214,.34)" : "rgba(255,255,255,.55)"); hg.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = hg; cx.beginPath(); cx.arc(x, y, hr, 0, 7); cx.fill(); } // v127: soft halo so visitors stand out
    cx.shadowColor = night ? "rgba(255,244,214,.95)" : "rgba(30,22,12,.85)"; cx.shadowBlur = Math.max(2, s * 0.18); // crisp edge glow
    cx.translate(x, y); cx.scale(fl, 1); cx.translate(-x, -y);
    if (k === "snail") { sh(); cx.fillStyle = "#c9b48e"; cx.beginPath(); cx.ellipse(x, y + s * 0.3, s * 0.9, s * 0.25, 0, 0, 7); cx.fill(); cx.fillStyle = "#b37a45"; cx.beginPath(); cx.arc(x - s * 0.1, y - s * 0.1, s * 0.5, 0, 7); cx.fill(); cx.strokeStyle = "#7a522c"; cx.lineWidth = Math.max(1, s * 0.08); cx.beginPath(); cx.arc(x - s * 0.1, y - s * 0.1, s * 0.25, 0, 5); cx.stroke(); cx.strokeStyle = "#c9b48e"; cx.beginPath(); cx.moveTo(x + s * 0.7, y + s * 0.2); cx.lineTo(x + s * 0.85, y - s * 0.25); cx.stroke(); }
    if (k === "tortoise") { sh(s); cx.fillStyle = "#a5a07a"; cx.beginPath(); cx.arc(x + s * 0.95, y, s * 0.25, 0, 7); cx.fill(); [[-0.5, 0.35], [0.5, 0.35]].forEach(([dx, dy]) => { cx.beginPath(); cx.arc(x + dx * s, y + dy * s, s * 0.18, 0, 7); cx.fill(); }); cx.fillStyle = "#7c8f4e"; cx.beginPath(); cx.ellipse(x, y, s * 0.8, s * 0.5, 0, Math.PI, 0); cx.fill(); cx.strokeStyle = "#5c6b36"; cx.lineWidth = Math.max(1, s * 0.06); cx.beginPath(); cx.moveTo(x - s * 0.4, y - s * 0.1); cx.lineTo(x + s * 0.4, y - s * 0.1); cx.moveTo(x, y - s * 0.5); cx.lineTo(x, y); cx.stroke(); }
    if (k === "sparrow") { const hy = v.ha !== undefined && v.ha < 1 ? -Math.sin(v.ha * Math.PI) * s * 0.4 : 0, py = !RMs && Math.sin(t * 3 + v.ph) > 0.92 ? s * 0.1 : 0; sh(s * 0.5); cx.fillStyle = "#6f5238"; cx.beginPath(); cx.moveTo(x - s * 0.4, y + hy); cx.lineTo(x - s * 0.85, y - s * 0.2 + hy); cx.lineTo(x - s * 0.8, y + s * 0.1 + hy); cx.fill(); cx.fillStyle = "#9b7653"; cx.beginPath(); cx.ellipse(x, y + hy, s * 0.5, s * 0.35, 0, 0, 7); cx.fill(); cx.fillStyle = "#e9dcc4"; cx.beginPath(); cx.ellipse(x + s * 0.05, y + s * 0.12 + hy, s * 0.32, s * 0.18, 0, 0, 7); cx.fill(); cx.fillStyle = "#a9845f"; cx.beginPath(); cx.arc(x + s * 0.4, y - s * 0.25 + hy + py, s * 0.25, 0, 7); cx.fill(); cx.fillStyle = "#e0a43a"; cx.beginPath(); cx.moveTo(x + s * 0.62, y - s * 0.28 + hy + py); cx.lineTo(x + s * 0.8, y - s * 0.22 + hy + py); cx.lineTo(x + s * 0.62, y - s * 0.16 + hy + py); cx.fill(); cx.fillStyle = "#1a1a1a"; cx.beginPath(); cx.arc(x + s * 0.45, y - s * 0.3 + hy + py, s * 0.05, 0, 7); cx.fill(); }
    if (k === "frog") { const bl = !RMs && Math.sin(t * 0.9 + v.ph) > 0.97; cx.fillStyle = night ? "#6fae5c" : "#6aa84f"; cx.beginPath(); cx.ellipse(x, y, s * 0.6, s * 0.42, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x - s * 0.28, y - s * 0.35, s * 0.18, 0, 7); cx.arc(x + s * 0.28, y - s * 0.35, s * 0.18, 0, 7); cx.fill(); cx.fillStyle = "#1b2b12"; if (bl) { cx.fillRect(x - s * 0.38, y - s * 0.36, s * 0.2, s * 0.04); cx.fillRect(x + s * 0.18, y - s * 0.36, s * 0.2, s * 0.04); } else { cx.beginPath(); cx.arc(x - s * 0.28, y - s * 0.35, s * 0.08, 0, 7); cx.arc(x + s * 0.28, y - s * 0.35, s * 0.08, 0, 7); cx.fill(); } cx.strokeStyle = "#2d4a20"; cx.lineWidth = Math.max(1, s * 0.05); cx.beginPath(); cx.arc(x, y - s * 0.08, s * 0.22, 0.3, Math.PI - 0.3); cx.stroke(); }
    if (k === "butterfly") { const fy = RMs ? 0 : Math.sin(t * 1.3 + v.ph) * s * 0.3, w = RMs ? 1 : 0.35 + 0.65 * Math.abs(Math.sin(t * 2.2 + v.ph)); cx.fillStyle = "rgba(80,60,30,.15)"; cx.beginPath(); cx.ellipse(x, y + s * 0.9, s * 0.4, s * 0.1, 0, 0, 7); cx.fill(); [[-1, "#f3a74a", "#e57e3a"], [1, "#f3a74a", "#e57e3a"]].forEach(([d, c1, c2]) => { cx.fillStyle = night ? "#b9a6e0" : c1; cx.beginPath(); cx.ellipse(x + d * s * 0.32 * w, y - s * 0.12 + fy, s * 0.35 * w, s * 0.28, 0, 0, 7); cx.fill(); cx.fillStyle = night ? "#9d88cc" : c2; cx.beginPath(); cx.ellipse(x + d * s * 0.22 * w, y + s * 0.2 + fy, s * 0.22 * w, s * 0.18, 0, 0, 7); cx.fill(); }); cx.fillStyle = "#3b2a1a"; cx.fillRect(x - s * 0.04, y - s * 0.3 + fy, s * 0.08, s * 0.6); }
    if (k === "cat") { const nap = v.st === "nap", br = RMs ? 0 : Math.sin(t * 1.1) * s * 0.03; sh(s * 1.1); cx.fillStyle = "#d9965b";
      if (nap) { cx.beginPath(); cx.ellipse(x, y, s * 0.95, s * 0.5 + br, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x + s * 0.65, y - s * 0.15, s * 0.36, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x + s * 0.45, y - s * 0.4); cx.lineTo(x + s * 0.55, y - s * 0.72); cx.lineTo(x + s * 0.7, y - s * 0.45); cx.moveTo(x + s * 0.72, y - s * 0.45); cx.lineTo(x + s * 0.88, y - s * 0.7); cx.lineTo(x + s * 0.95, y - s * 0.35); cx.fill(); cx.strokeStyle = "#a86a38"; cx.lineWidth = Math.max(1, s * 0.07); cx.beginPath(); cx.arc(x + s * 0.58, y - s * 0.12, s * 0.07, 0, Math.PI); cx.moveTo(x + s * 0.82, y - s * 0.12); cx.arc(x + s * 0.75, y - s * 0.12, s * 0.07, 0, Math.PI); cx.stroke(); cx.strokeStyle = "#d9965b"; cx.lineWidth = Math.max(1, s * 0.18); cx.beginPath(); cx.arc(x - s * 0.2, y + s * 0.1, s * 0.75, 1.2, 2.8); cx.stroke(); if (!RMs) { cx.fillStyle = night ? "#8FF0DA" : "#7a6a52"; cx.font = `700 ${Math.round(s * 0.45)}px system-ui`; cx.globalAlpha *= 0.5 + 0.5 * Math.sin(t); cx.fillText("z", x + s * 1.1, y - s * (0.8 + (t % 3) * 0.15)); } }
      else { cx.beginPath(); cx.ellipse(x, y, s * 0.8, s * 0.38, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x + s * 0.8, y - s * 0.3, s * 0.33, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x + s * 0.6, y - s * 0.5); cx.lineTo(x + s * 0.68, y - s * 0.85); cx.lineTo(x + s * 0.82, y - s * 0.58); cx.moveTo(x + s * 0.85, y - s * 0.58); cx.lineTo(x + s * 1.0, y - s * 0.85); cx.lineTo(x + s * 1.07, y - s * 0.45); cx.fill(); cx.fillRect(x - s * 0.55, y, s * 0.14, s * 0.5); cx.fillRect(x + s * 0.4, y, s * 0.14, s * 0.5); cx.strokeStyle = "#d9965b"; cx.lineWidth = Math.max(1, s * 0.16); cx.beginPath(); cx.moveTo(x - s * 0.75, y - s * 0.05); cx.quadraticCurveTo(x - s * 1.2, y - s * 0.3, x - s * 1.05, y - s * 0.75); cx.stroke(); cx.fillStyle = "#2a1a0a"; cx.beginPath(); cx.arc(x + s * 0.92, y - s * 0.35, s * 0.05, 0, 7); cx.fill(); } }
    if (k === "fireflies") { v.sw.forEach((f) => { const fx = x + (f.dx + (RMs ? 0 : Math.sin(t * f.s + f.p) * 0.03)) * u, fy = y + (f.dy + (RMs ? 0 : Math.cos(t * f.s * 0.8 + f.p) * 0.025)) * u, a = RMs ? 0.8 : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 0.9 + f.p)); const gr = cx.createRadialGradient(fx, fy, 0, fx, fy, s * 0.5); gr.addColorStop(0, `rgba(233,247,122,${a})`); gr.addColorStop(1, "rgba(233,247,122,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(fx, fy, s * 0.5, 0, 7); cx.fill(); cx.fillStyle = `rgba(255,255,220,${a})`; cx.beginPath(); cx.arc(fx, fy, Math.max(1, s * 0.07), 0, 7); cx.fill(); }); }
    if (k === "owl") { const bl = !RMs && Math.sin(t * 0.5 + v.ph) > 0.96; cx.fillStyle = "#7a5a3c"; cx.beginPath(); cx.ellipse(x, y, s * 0.55, s * 0.7, 0, 0, 7); cx.fill(); cx.fillStyle = "#c8a77a"; cx.beginPath(); cx.ellipse(x, y + s * 0.15, s * 0.35, s * 0.45, 0, 0, 7); cx.fill(); cx.fillStyle = "#7a5a3c"; cx.beginPath(); cx.moveTo(x - s * 0.45, y - s * 0.45); cx.lineTo(x - s * 0.35, y - s * 0.85); cx.lineTo(x - s * 0.15, y - s * 0.55); cx.moveTo(x + s * 0.45, y - s * 0.45); cx.lineTo(x + s * 0.35, y - s * 0.85); cx.lineTo(x + s * 0.15, y - s * 0.55); cx.fill(); [-1, 1].forEach((d) => { cx.fillStyle = "#f3e3b5"; cx.beginPath(); cx.arc(x + d * s * 0.22, y - s * 0.3, s * 0.18, 0, 7); cx.fill(); cx.fillStyle = "#1a1a1a"; if (bl) cx.fillRect(x + d * s * 0.22 - s * 0.14, y - s * 0.31, s * 0.28, s * 0.04); else { cx.beginPath(); cx.arc(x + d * s * 0.22, y - s * 0.3, s * 0.08, 0, 7); cx.fill(); } }); cx.fillStyle = "#e0a43a"; cx.beginPath(); cx.moveTo(x - s * 0.06, y - s * 0.15); cx.lineTo(x + s * 0.06, y - s * 0.15); cx.lineTo(x, y - s * 0.02); cx.fill(); }
    if (k === "moth") { const l = placed("lantern"), a = RMs ? 0 : t * 0.7 + v.ph; if (l) { v.x = l.x + Math.cos(a) * 0.06; v.y = l.y - 0.04 + Math.sin(a) * 0.03; } const mx = v.x * u, my = v.y * u, w = RMs ? 1 : 0.5 + 0.5 * Math.abs(Math.sin(t * 3)); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = alphaOf(v); cx.fillStyle = "#cdbfa6"; cx.beginPath(); cx.ellipse(mx - s * 0.25 * w, my, s * 0.3 * w, s * 0.2, -0.4, 0, 7); cx.ellipse(mx + s * 0.25 * w, my, s * 0.3 * w, s * 0.2, 0.4, 0, 7); cx.fill(); cx.fillStyle = "#6d604c"; cx.fillRect(mx - s * 0.04, my - s * 0.2, s * 0.08, s * 0.4); }
    if (k === "fox") { const st2 = !RMs && v.pz > 0; sh(s * 1.1); cx.fillStyle = "#d9773a"; cx.beginPath(); cx.ellipse(x, y, s * 0.8, s * 0.33, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x + s * 0.6, y - s * 0.1); cx.lineTo(x + s * 1.2, y - s * 0.25); cx.lineTo(x + s * 0.7, y - s * 0.55); cx.fill(); cx.beginPath(); cx.moveTo(x + s * 0.72, y - s * 0.5); cx.lineTo(x + s * 0.78, y - s * 0.85); cx.lineTo(x + s * 0.92, y - s * 0.5); cx.fill(); cx.fillRect(x - s * 0.5, y, s * 0.13, s * 0.5); cx.fillRect(x + s * 0.4, y, s * 0.13, s * 0.5); cx.beginPath(); cx.ellipse(x - s * 1.0, y - s * (st2 ? 0.35 : 0.1), s * 0.45, s * 0.2, st2 ? -0.7 : -0.2, 0, 7); cx.fill(); cx.fillStyle = "#f2efe8"; cx.beginPath(); cx.ellipse(x - s * 1.35, y - s * (st2 ? 0.6 : 0.18), s * 0.15, s * 0.12, 0, 0, 7); cx.fill(); cx.fillStyle = "#1a1a1a"; cx.beginPath(); cx.arc(x + s * 1.18, y - s * 0.25, s * 0.06, 0, 7); cx.fill(); }
    if (k === "crane") { sh(s * 0.7, s * 1.2); cx.strokeStyle = "#555"; cx.lineWidth = Math.max(1, s * 0.06); cx.beginPath(); cx.moveTo(x, y + s * 0.2); cx.lineTo(x, y + s * 1.2); if (v.st !== "stand") { cx.moveTo(x + s * 0.15, y + s * 0.2); cx.lineTo(x + s * 0.15, y + s * 1.2); } else { cx.moveTo(x, y + s * 0.6); cx.lineTo(x + s * 0.25, y + s * 0.45); } cx.stroke(); cx.fillStyle = "#f4f4f0"; cx.beginPath(); cx.ellipse(x, y, s * 0.6, s * 0.3, -0.15, 0, 7); cx.fill(); cx.fillStyle = "#222"; cx.beginPath(); cx.ellipse(x - s * 0.45, y + s * 0.05, s * 0.25, s * 0.15, 0.3, 0, 7); cx.fill(); cx.strokeStyle = "#f4f4f0"; cx.lineWidth = Math.max(1, s * 0.12); cx.beginPath(); cx.moveTo(x + s * 0.4, y - s * 0.1); cx.quadraticCurveTo(x + s * 0.7, y - s * 0.6, x + s * 0.55, y - s * 1.0); cx.stroke(); cx.fillStyle = "#d23"; cx.beginPath(); cx.arc(x + s * 0.55, y - s * 1.05, s * 0.09, 0, 7); cx.fill(); cx.fillStyle = "#c9a04a"; cx.beginPath(); cx.moveTo(x + s * 0.6, y - s * 1.0); cx.lineTo(x + s * 0.95, y - s * 0.95); cx.lineTo(x + s * 0.6, y - s * 0.93); cx.fill(); }
    if (k === "cardinal") { const hy = v.ha !== undefined && v.ha < 1 ? -Math.sin(v.ha * Math.PI) * s * 0.4 : 0; sh(s * 0.5);
      cx.fillStyle = "#9b1c1c"; cx.beginPath(); cx.moveTo(x - s * 0.4, y + hy); cx.lineTo(x - s * 0.9, y - s * 0.15 + hy); cx.lineTo(x - s * 0.85, y + s * 0.12 + hy); cx.fill();
      cx.fillStyle = "#d42a2a"; cx.beginPath(); cx.ellipse(x, y + hy, s * 0.52, s * 0.36, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x + s * 0.4, y - s * 0.25 + hy, s * 0.26, 0, 7); cx.fill();
      cx.beginPath(); cx.moveTo(x + s * 0.25, y - s * 0.4 + hy); cx.lineTo(x + s * 0.3, y - s * 0.78 + hy); cx.lineTo(x + s * 0.52, y - s * 0.42 + hy); cx.fill();
      cx.fillStyle = "#1a1a1a"; cx.beginPath(); cx.ellipse(x + s * 0.55, y - s * 0.22 + hy, s * 0.14, s * 0.11, 0, 0, 7); cx.fill();
      cx.fillStyle = "#f2a33a"; cx.beginPath(); cx.moveTo(x + s * 0.62, y - s * 0.3 + hy); cx.lineTo(x + s * 0.84, y - s * 0.22 + hy); cx.lineTo(x + s * 0.62, y - s * 0.12 + hy); cx.fill(); }
    if (k === "hummer") { const hv = RMs ? 0 : Math.sin(t * 2 + v.ph) * s * 0.12; sh(s * 0.35, s * 0.9);
      cx.fillStyle = "rgba(220,240,255,.55)"; [-1, 1].forEach((d) => { cx.beginPath(); cx.ellipse(x - s * 0.05, y - s * 0.2 + hv, s * 0.5, s * 0.14, d * (RMs ? 0.6 : 0.4 + 0.5 * Math.abs(Math.sin(t * 40))), 0, 7); cx.fill(); });
      cx.fillStyle = "#2f9e6a"; cx.beginPath(); cx.ellipse(x, y + hv, s * 0.38, s * 0.22, -0.3, 0, 7); cx.fill(); cx.fillStyle = "#c0284a"; cx.beginPath(); cx.arc(x + s * 0.3, y - s * 0.1 + hv, s * 0.17, 0, 7); cx.fill();
      cx.fillStyle = "#3aa874"; cx.beginPath(); cx.arc(x + s * 0.35, y - s * 0.2 + hv, s * 0.13, 0, 7); cx.fill(); cx.strokeStyle = "#2a2a2a"; cx.lineWidth = Math.max(1, s * 0.05); cx.beginPath(); cx.moveTo(x + s * 0.45, y - s * 0.2 + hv); cx.lineTo(x + s * 0.95, y - s * 0.12 + hv); cx.stroke();
      cx.fillStyle = "#111"; cx.beginPath(); cx.arc(x + s * 0.38, y - s * 0.24 + hv, s * 0.04, 0, 7); cx.fill(); }
    if (k === "dragonfly") { sh(s * 0.5, s * 0.8); const fw = RMs ? 1 : 0.75 + 0.25 * Math.abs(Math.sin(t * 30));
      cx.fillStyle = "rgba(210,235,255,.6)"; [[-0.1, -1], [-0.1, 1], [0.2, -1], [0.2, 1]].forEach(([dx, d]) => { cx.beginPath(); cx.ellipse(x + dx * s, y + d * s * 0.32 * fw, s * 0.14, s * 0.4 * fw, d * 0.2, 0, 7); cx.fill(); });
      cx.fillStyle = "#2a7fc0"; cx.beginPath(); cx.ellipse(x - s * 0.35, y, s * 0.6, s * 0.07, 0, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(x + s * 0.1, y, s * 0.18, s * 0.11, 0, 0, 7); cx.fill();
      cx.fillStyle = "#1d5a8a"; cx.beginPath(); cx.arc(x + s * 0.32, y, s * 0.12, 0, 7); cx.fill(); }
    if (k === "bat") { cx.translate(x, y); cx.scale(1.3, 1.3); cx.translate(-x, -y); const fw = RMs ? 0.7 : Math.sin(t * 9 + v.ph); cx.fillStyle = "#4a3f55";
      [-1, 1].forEach((d) => { cx.beginPath(); cx.moveTo(x, y); cx.quadraticCurveTo(x + d * s * 0.5, y - s * (0.3 + 0.4 * fw), x + d * s * 1.0, y - s * 0.1 * fw); cx.quadraticCurveTo(x + d * s * 0.75, y + s * 0.15, x + d * s * 0.6, y + s * 0.05); cx.quadraticCurveTo(x + d * s * 0.4, y + s * 0.25, x, y + s * 0.12); cx.fill(); });
      cx.fillStyle = "#5c4f68"; cx.beginPath(); cx.ellipse(x, y, s * 0.2, s * 0.3, 0, 0, 7); cx.fill(); cx.beginPath(); cx.moveTo(x - s * 0.15, y - s * 0.2); cx.lineTo(x - s * 0.1, y - s * 0.45); cx.lineTo(x, y - s * 0.25); cx.lineTo(x + s * 0.1, y - s * 0.45); cx.lineTo(x + s * 0.15, y - s * 0.2); cx.fill();
      cx.fillStyle = "#f3e3b5"; cx.beginPath(); cx.arc(x - s * 0.07, y - s * 0.15, s * 0.04, 0, 7); cx.arc(x + s * 0.07, y - s * 0.15, s * 0.04, 0, 7); cx.fill(); }
    if (k === "deer") { const st2 = !RMs && v.pz > 0, bob = RMs || st2 ? 0 : Math.sin(t * 4) * s * 0.04; sh(s * 1.1, s * 0.9); cx.fillStyle = "#a8743f";
      [[-0.55, 0], [-0.35, 0.1], [0.4, 0], [0.6, 0.1]].forEach(([dx, dd]) => cx.fillRect(x + dx * s, y + s * 0.2, s * 0.1, s * (0.7 + dd)));
      cx.beginPath(); cx.ellipse(x, y + bob, s * 0.85, s * 0.36, 0, 0, 7); cx.fill();
      cx.beginPath(); cx.moveTo(x + s * 0.55, y - s * 0.15 + bob); cx.lineTo(x + s * 0.8, y - s * (st2 ? 0.95 : 0.75)); cx.lineTo(x + s * 0.95, y - s * (st2 ? 0.85 : 0.65)); cx.lineTo(x + s * 0.8, y + s * 0.05 + bob); cx.fill();
      cx.beginPath(); cx.ellipse(x + s * 1.0, y - s * (st2 ? 0.95 : 0.75), s * 0.28, s * 0.16, 0.3, 0, 7); cx.fill();
      cx.beginPath(); cx.ellipse(x + s * 0.8, y - s * (st2 ? 1.15 : 0.95), s * 0.08, s * 0.18, -0.6, 0, 7); cx.fill();
      cx.fillStyle = "#f2ece0"; cx.beginPath(); cx.ellipse(x - s * 0.85, y - s * 0.1 + bob, s * 0.12, s * 0.16, 0, 0, 7); cx.fill(); [[-0.3, -0.1], [0, -0.15], [0.25, -0.08]].forEach(([dx, dy]) => { cx.beginPath(); cx.arc(x + dx * s, y + dy * s + bob, s * 0.05, 0, 7); cx.fill(); });
      cx.fillStyle = "#1a1a1a"; cx.beginPath(); cx.arc(x + s * 1.05, y - s * (st2 ? 1.0 : 0.8), s * 0.05, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x + s * 1.27, y - s * (st2 ? 0.9 : 0.7), s * 0.05, 0, 7); cx.fill(); }
    if (k === "hare") { const hp = !RMs && v.st !== "stand" ? Math.abs(Math.sin(t * 2)) * s * 0.2 : 0; const gr = cx.createRadialGradient(x, y, 0, x, y, s * 1.4); gr.addColorStop(0, "rgba(220,230,255,.25)"); gr.addColorStop(1, "rgba(220,230,255,0)"); cx.fillStyle = gr; cx.beginPath(); cx.arc(x, y, s * 1.4, 0, 7); cx.fill(); cx.fillStyle = "#ece9f3"; cx.beginPath(); cx.ellipse(x, y - hp, s * 0.6, s * 0.42, 0, 0, 7); cx.fill(); cx.beginPath(); cx.arc(x + s * 0.5, y - s * 0.3 - hp, s * 0.26, 0, 7); cx.fill(); cx.beginPath(); cx.ellipse(x + s * 0.42, y - s * 0.8 - hp, s * 0.08, s * 0.3, -0.15, 0, 7); cx.ellipse(x + s * 0.6, y - s * 0.78 - hp, s * 0.08, s * 0.3, 0.15, 0, 7); cx.fill(); cx.fillStyle = "#3a3a5a"; cx.beginPath(); cx.arc(x + s * 0.6, y - s * 0.34 - hp, s * 0.04, 0, 7); cx.fill(); }
  }
  function path(p, off, u) {
    cx.beginPath();
    for (let i = 0; i < p.length; i += 2) {
      const j = Math.min(p.length - 2, i + 2), k = Math.max(0, i - 2), dx = p[j] - p[k], dy = p[j + 1] - p[k + 1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
      const x = (p[i] + nx * off) * u, y = (p[i + 1] + ny * off) * u; i ? cx.lineTo(x, y) : cx.moveTo(x, y);
    }
  }
  function stone(s, u, night, C, th) {
    const R = seed(s.k || 1), n = 10, pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, rr = s.r * (0.82 + R() * 0.3); pts.push([s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr * 0.86]); }
    const sh = (dx, dy) => { cx.beginPath(); pts.forEach(([x, y], i) => i ? cx.lineTo((x + dx) * u, (y + dy) * u) : cx.moveTo((x + dx) * u, (y + dy) * u)); cx.closePath(); };
    cx.fillStyle = night ? "rgba(0,0,0,.5)" : "rgba(80,60,30,.28)"; sh(0.01, 0.016); cx.fill();
    const gr = cx.createRadialGradient((s.x - s.r * 0.35) * u, (s.y - s.r * 0.4) * u, s.r * 0.1 * u, s.x * u, s.y * u, s.r * 1.1 * u);
    if (night) { gr.addColorStop(0, "#4A5078"); gr.addColorStop(1, "#1A1D30"); } else { const base = [["#A7A9A6", "#5E625F"], ["#B2A48E", "#6E604B"], ["#8F9696", "#4C5252"]][(s.k || 0) % 3]; gr.addColorStop(0, base[0]); gr.addColorStop(1, base[1]); }
    cx.fillStyle = gr; sh(0, 0); cx.fill();
    if (night) { cx.strokeStyle = C.glow; cx.globalAlpha = 0.5; cx.lineWidth = Math.max(1, 0.004 * u); sh(0, 0); cx.stroke(); cx.globalAlpha = 1; }
    if (th === "snow") { cx.fillStyle = "rgba(255,255,255,.92)"; cx.beginPath(); cx.ellipse((s.x - s.r * 0.08) * u, (s.y - s.r * 0.42) * u, s.r * 0.72 * u, s.r * 0.36 * u, 0, 0, 7); cx.fill(); }
    if (s.m) { cx.strokeStyle = night ? C.glow : "#FFB547"; cx.setLineDash([0.01 * u, 0.01 * u]); cx.lineWidth = Math.max(1, 0.004 * u); cx.beginPath(); cx.arc(s.x * u, s.y * u, (s.r + 0.025) * u, 0, 7); cx.stroke(); cx.setLineDash([]); }
  }
  function sigil(k, r) {
    cx.beginPath();
    if (k === 0) { cx.arc(0, 0, r, 0, 7); cx.moveTo(-r, 0); cx.lineTo(r, 0); cx.moveTo(0, -r); cx.lineTo(0, r); }
    else if (k === 1) { for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + (i * 4 * Math.PI) / 5; i ? cx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : cx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } }
    else if (k === 2) { cx.arc(0, 0, r, 0.3, Math.PI * 2 - 0.3); cx.moveTo(r * 0.4, 0); cx.arc(0, 0, r * 0.4, 0, 7); }
    else { cx.moveTo(0, -r); cx.lineTo(r * 0.9, r * 0.6); cx.lineTo(-r * 0.9, r * 0.6); cx.closePath(); cx.moveTo(0, -r * 0.2); cx.arc(0, r * 0.05, r * 0.22, 0, 7); }
    cx.stroke();
  }
  function idol(u, eye, C) { // an old mossy standing stone with one sleepy eye. It opens when the garden gets messy.
    const x = 0.86 * u, y = 0.13 * u, w = 0.1 * u, h = 0.16 * u;
    cx.fillStyle = "rgba(0,0,0,.45)"; cx.beginPath(); cx.ellipse(x + 0.01 * u, y + h / 2, w * 0.7, 0.02 * u, 0, 0, 7); cx.fill();
    cx.fillStyle = "#2E3350"; cx.beginPath(); cx.moveTo(x - w / 2, y + h / 2); cx.lineTo(x - w * 0.42, y - h / 2 + 0.02 * u); cx.quadraticCurveTo(x, y - h / 2 - 0.02 * u, x + w * 0.42, y - h / 2 + 0.02 * u); cx.lineTo(x + w / 2, y + h / 2); cx.closePath(); cx.fill();
    cx.fillStyle = "#2F5A4A"; cx.beginPath(); cx.ellipse(x - w * 0.2, y - h * 0.38, w * 0.3, 0.014 * u, -0.2, 0, 7); cx.fill();
    const ey = y - h * 0.08, ew = w * 0.3, eh = Math.max(0.0015 * u, 0.03 * u * eye);
    cx.fillStyle = "#0B0D18"; cx.beginPath(); cx.ellipse(x, ey, ew, 0.03 * u, 0, 0, 7); cx.fill();
    cx.fillStyle = C.glow; cx.globalAlpha = 0.3 + 0.7 * eye; cx.beginPath(); cx.ellipse(x, ey, ew * 0.95, eh, 0, 0, 7); cx.fill();
    if (eye > 0.2) { cx.fillStyle = "#0B0D18"; cx.beginPath(); cx.ellipse(x, ey, ew * 0.12, eh * 0.9, 0, 0, 7); cx.fill(); }
    cx.globalAlpha = 1;
  }

  function gInfo() { const G = g(), h = (Date.now() - (G.last || Date.now())) / 3.6e6; return { lf: G.lf.length, mv: G.st.filter((s) => s.m).length, sg: G.sg.length, away: h >= 5, night: isNight(), n: gPending() }; }
  return { mus: () => M && M.style, gInfo, mount, show, stop, begin, took, gPending, needs: () => needs(), MODES: ["breathe", "focus", "spin", "garden"], stats: () => ({ br: dd().br, fo: Math.round(dd().fo * 10) / 10, sp: st().sp.best || 0, g: gPending(), days: streak() }) };
};
