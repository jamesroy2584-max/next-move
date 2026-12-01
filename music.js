/* Next Move: background music for the calm toys. All generated live with Web Audio, so it works offline and ships no audio files.
   Styles: chip (soft chiptune lullaby), vapor (slowed, wobbly synth pads), rain, waves.
   NMMusic(getCtx, getVol) -> { play(style), stop(), setVol(), style } */
window.NMMusic = function (getCtx, getVol) {
  let ac = null, bus = null, style = null, timer = 0, next = 0, step = 0, beds = [], pulse = null, NB = null, echo = null;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const SG = { chip: 4.2, vapor: 1.5, rain: 2.4, waves: 2.6 };
  const level = () => Math.max(0, Math.min(1, getVol())) * 0.55 * (SG[style] || 1);

  function noiseBuf() { if (NB) return NB; const n = ac.sampleRate * 4, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let p = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; p = 0.97 * p + 0.03 * w; d[i] = w * 0.5 + p * 3; } // white plus a bit of brown, softer
    return (NB = b); }
  function pulseWave(duty) { const N = 32, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty) * Math.pow(0.86, n); // rolled-off highs: chip, but gentle
    return ac.createPeriodicWave(re, im); }
  function mkEcho(time, fb, lp) { const d = ac.createDelay(2), g = ac.createGain(), f = ac.createBiquadFilter(), w = ac.createGain();
    d.delayTime.value = time; g.gain.value = fb; f.type = "lowpass"; f.frequency.value = lp; w.gain.value = 0.35;
    d.connect(f).connect(g).connect(d); f.connect(w).connect(bus); return d; }

  function note(f, t, len, g, type, dest, opt = {}) {
    const o = ac.createOscillator(), e = ac.createGain();
    if (type === "pulse") o.setPeriodicWave(pulse); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (opt.det) o.detune.value = opt.det;
    if (opt.wob) opt.wob.connect(o.detune);
    const a = opt.a || 0.01, r = opt.r || len;
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a);
    if (opt.hold) e.gain.setValueAtTime(g, t + Math.max(a, len - r)); e.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(e); e.connect(dest || bus); if (opt.send) e.connect(opt.send);
    o.start(t); o.stop(t + len + 0.05);
  }

  // ---------- chip: 76 bpm lullaby, eighth-note arp over Fmaj7 Em7 Dm7 Cmaj7 ----------
  const CHIP = { bpm: 76, ch: [[53, [65, 69, 72, 76]], [52, [64, 67, 71, 74]], [50, [62, 65, 69, 72]], [48, [64, 67, 71, 72]]], pent: [72, 74, 76, 79, 81, 84] };
  function chipStep(t) {
    const e8 = 60 / CHIP.bpm / 2, bar = Math.floor(step / 16) % 4, i = step % 16, [root, tones] = CHIP.ch[bar];
    const arp = [0, 1, 2, 3, 2, 1, 2, 3][i % 8];
    note(mtof(tones[arp]), t, e8 * 1.6, 0.045, "pulse", null, { send: echo });
    if (i === 0 || i === 8) note(mtof(root - 12 + (i === 8 ? 7 : 0)), t, e8 * 6, 0.1, "triangle", null, { r: e8 * 5 });
    if (i % 4 === 2 && Math.random() < 0.45) { const c = CHIP.pent.filter((m) => tones.some((x) => (x - m) % 12 === 0)); note(mtof(pick(c.length ? c : CHIP.pent)), t, e8 * 3.5, 0.035, "triangle", null, { send: echo, a: 0.02 }); }
    step++; return e8;
  }
  // ---------- vapor: 62 bpm, slowed pads with tape wobble, sparse e-piano, vinyl hiss ----------
  const VAP = { bpm: 62, ch: [[44, [56, 60, 63, 67, 70]], [43, [55, 58, 62, 65, 70]], [41, [53, 56, 60, 63, 67]], [46, [58, 62, 65, 68, 72]]] };
  let wob = null, padF = null;
  function vapStep(t) {
    const q = 60 / VAP.bpm, bar = Math.floor(step / 8) % 4, i = step % 8, [root, tones] = VAP.ch[bar];
    if (i === 0) { const L = q * 8 + 1.2;
      tones.slice(0, 4).forEach((m) => [-9, 9].forEach((d) => note(mtof(m), t, L, 0.022, "sawtooth", padF, { det: d, wob, a: 1.4, r: 1.6, hold: 1 })));
      note(mtof(root - 12), t, q * 7.5, 0.09, "sine", null, { wob, a: 0.05, r: q * 4, hold: 1 }); }
    if (i % 2 === 1 && Math.random() < 0.4) { const m = pick(tones.slice(1)) + 12; note(mtof(m), t, q * 2.5, 0.05, "sine", null, { send: echo, wob, a: 0.005 }); note(mtof(m) * 2, t, q * 0.6, 0.012, "triangle", null, { send: echo }); }
    step++; return q;
  }
  // ---------- beds: rain, waves, hiss ----------
  function bed(fl, fh, g) { const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noiseBuf(); s.loop = true; hp.type = "highpass"; hp.frequency.value = fl; lp.type = "lowpass"; lp.frequency.value = fh; e.gain.value = g;
    s.connect(hp).connect(lp).connect(e).connect(bus); s.start(ac.currentTime, Math.random() * 3); beds.push(s); return { e, lp }; }
  function drop(t) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain();
    s.buffer = noiseBuf(); f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 3500; f.Q.value = 6; const g = 0.02 + Math.random() * 0.05;
    e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.04 + Math.random() * 0.05); s.connect(f).connect(e).connect(bus); s.start(t, Math.random() * 3); s.stop(t + 0.12); }
  function rainStep(t) { drop(t); if (Math.random() < 0.5) drop(t + Math.random() * 0.05); return 0.04 + Math.random() * 0.12; }
  let wv = null;
  function waveStep(t) { const L = 7 + Math.random() * 4, pk = 0.12 + Math.random() * 0.08;
    wv.e.gain.setValueAtTime(0.02, t); wv.e.gain.linearRampToValueAtTime(pk, t + L * 0.45); wv.e.gain.linearRampToValueAtTime(0.015, t + L);
    wv.lp.frequency.setValueAtTime(350, t); wv.lp.frequency.exponentialRampToValueAtTime(1600, t + L * 0.45); wv.lp.frequency.exponentialRampToValueAtTime(300, t + L);
    return L; }

  const STEP = { chip: chipStep, vapor: vapStep, rain: rainStep, waves: waveStep };
  function loop() { if (!style) return; const now = ac.currentTime; if (next < now) next = now + 0.05; const H = (window.OfflineAudioContext && ac instanceof OfflineAudioContext) ? ac.length / ac.sampleRate : now + 0.35; while (next < H) next += STEP[style](next); }

  function play(s) {
    if (!STEP[s]) return stop();
    if (s === style) return;
    stop(true);
    ac = getCtx(); if (!ac) return; if (ac.state === "suspended" && !(window.OfflineAudioContext && ac instanceof OfflineAudioContext)) ac.resume();
    style = s; step = 0; next = ac.currentTime + 0.1;
    bus = ac.createGain(); bus.gain.setValueAtTime(0.0001, ac.currentTime); bus.gain.exponentialRampToValueAtTime(Math.max(0.0002, level()), ac.currentTime + 2);
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3; bus.connect(comp).connect(ac.destination);
    if (s === "chip") { pulse = pulseWave(0.125); echo = mkEcho(60 / CHIP.bpm * 1.5, 0.32, 2200); }
    if (s === "vapor") { echo = mkEcho(0.72, 0.42, 1600);
      const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 0.23; lg.gain.value = 7; l.connect(lg); l.start(); beds.push(l); wob = lg;
      padF = ac.createBiquadFilter(); padF.type = "lowpass"; padF.frequency.value = 950; padF.Q.value = 0.6; padF.connect(bus);
      bed(3000, 9000, 0.006); }
    if (s === "rain") { bed(250, 1700, 0.12); bed(3000, 8000, 0.02); }
    if (s === "waves") { wv = bed(80, 1600, 0.02); bed(4000, 9000, 0.004); }
    loop(); timer = setInterval(loop, 100);
  }
  function stop(fast) {
    clearInterval(timer); timer = 0;
    if (bus && ac) { const b = bus, bs = beds, t = ac.currentTime, f = fast ? 0.25 : 1.2;
      b.gain.cancelScheduledValues(t); b.gain.setValueAtTime(Math.max(0.0002, b.gain.value), t); b.gain.exponentialRampToValueAtTime(0.0001, t + f);
      setTimeout(() => { bs.forEach((x) => { try { x.stop(); } catch (e) {} }); try { b.disconnect(); } catch (e) {} }, f * 1000 + 100); }
    bus = null; beds = []; style = null; echo = null; wob = null; padF = null; wv = null;
  }
  function setVol() { if (bus && ac) bus.gain.setTargetAtTime(Math.max(0.0002, level()), ac.currentTime, 0.2); }
  return { play, stop, setVol, get style() { return style; } };
};
