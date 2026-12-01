/* Next Move: clicker soundboard. Every sound is made live with Web Audio: short, no voices, no clips, works offline.
   NMSfx() -> { PACKS, play(ac, key, vol), has(key) }. Keys look like "game.coin". */
window.NMSfx = function () {
  let NZ = null;
  const nzBuf = (ac) => { if (NZ && NZ.sampleRate === ac.sampleRate) return NZ; const n = ac.sampleRate, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return (NZ = b); };
  const J = (x, a = 0.03) => x * (1 + (Math.random() * 2 - 1) * a); // a little jitter so repeats feel alive
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  let PW = {};
  const pulse = (ac, d) => { const k = d + ":" + ac.sampleRate; if (PW[k] && PW[k].c === ac) return PW[k].w; const N = 40, re = new Float32Array(N), im = new Float32Array(N); for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * d); const w = ac.createPeriodicWave(re, im); PW[k] = { c: ac, w }; return w; };

  // tone: o = { f, f2, len, g, type, a, at, curve:"exp"|"lin", det, duty, dest }
  function T(ac, out, t, o) {
    const s = ac.createOscillator(), e = ac.createGain(), at = t + (o.at || 0), len = o.len || 0.15, a = o.a ?? 0.003, g = o.g ?? 0.5;
    if (o.duty) s.setPeriodicWave(pulse(ac, o.duty)); else s.type = o.type || "sine";
    s.frequency.setValueAtTime(o.f, at); if (o.f2) (o.curve === "lin" ? s.frequency.linearRampToValueAtTime(o.f2, at + (o.fl || len)) : s.frequency.exponentialRampToValueAtTime(o.f2, at + (o.fl || len)));
    if (o.det) s.detune.value = o.det;
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(s.frequency); l.start(at); l.stop(at + len + 0.05); }
    e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(g, at + a); if (o.hold) e.gain.setValueAtTime(g, at + o.hold);
    e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    let node = s; if (o.lp) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.q || 0.7; s.connect(f); node = f; }
    node.connect(e).connect(o.dest || out); s.start(at); s.stop(at + len + 0.05);
  }
  // noise: o = { len, g, type, f, f2, q, at, a }
  function N(ac, out, t, o) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(), at = t + (o.at || 0), len = o.len || 0.05, a = o.a ?? 0.002;
    s.buffer = nzBuf(ac); f.type = o.type || "bandpass"; f.frequency.setValueAtTime(o.f || 2000, at); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, at + len); f.Q.value = o.q ?? 1;
    e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(o.g ?? 0.5, at + a); if (o.hold) e.gain.setValueAtTime(o.g ?? 0.5, at + o.hold); e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    s.connect(f).connect(e).connect(out); s.start(at, Math.random() * 0.8); s.stop(at + len + 0.05);
  }
  // FM bell: carrier c, ratio r, index i
  function FM(ac, out, t, o) {
    const c = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), e = ac.createGain(), at = t + (o.at || 0), len = o.len || 0.6;
    c.frequency.value = o.f; m.frequency.value = o.f * (o.r || 3.5); mg.gain.setValueAtTime(o.f * (o.i || 2), at); mg.gain.exponentialRampToValueAtTime(o.f * 0.05, at + len);
    e.gain.setValueAtTime(0.0001, at); e.gain.exponentialRampToValueAtTime(o.g ?? 0.4, at + 0.002); e.gain.exponentialRampToValueAtTime(0.0001, at + len);
    m.connect(mg).connect(c.frequency); c.connect(e).connect(out); c.start(at); m.start(at); c.stop(at + len + 0.05); m.stop(at + len + 0.05);
  }
  function chorus(ac, out, t, notes, o) { notes.forEach((m) => [-12, 0, 12].forEach((d) => T(ac, out, t, { ...o, f: mtof(m), det: d + (Math.random() * 4 - 2) }))); }

  const S = {
    // ---- retro game ----
    "game.coin": (a, o, t) => { T(a, o, t, { f: 988, len: 0.07, g: 0.22, duty: 0.25, hold: 0.06 }); T(a, o, t, { at: 0.07, f: 1319, len: 0.3, g: 0.22, duty: 0.25 }); },
    "game.jump": (a, o, t) => T(a, o, t, { f: J(220), f2: 660, fl: 0.12, len: 0.16, g: 0.22, duty: 0.5 }),
    "game.blip": (a, o, t) => T(a, o, t, { f: J(1760, 0.01), len: 0.05, g: 0.18, duty: 0.125, hold: 0.04 }),
    "game.laser": (a, o, t) => T(a, o, t, { f: J(1800), f2: 120, fl: 0.18, len: 0.2, g: 0.2, duty: 0.25 }),
    "game.power": (a, o, t) => [0, 4, 7, 12, 16].forEach((s, i) => T(a, o, t, { at: i * 0.035, f: mtof(72 + s), len: 0.06, g: 0.16, duty: 0.25, hold: 0.04 })),
    "game.bump": (a, o, t) => { T(a, o, t, { f: 180, f2: 90, len: 0.09, g: 0.35, type: "triangle" }); N(a, o, t, { len: 0.04, g: 0.2, f: 800, q: 0.8 }); },
    "game.hit": (a, o, t) => { N(a, o, t, { len: 0.12, g: 0.45, type: "lowpass", f: 3500, f2: 300 }); T(a, o, t, { f: 140, f2: 50, len: 0.12, g: 0.3, duty: 0.5 }); },
    "game.select": (a, o, t) => { T(a, o, t, { f: 1046, len: 0.04, g: 0.16, duty: 0.5, hold: 0.03 }); T(a, o, t, { at: 0.045, f: 1568, len: 0.06, g: 0.16, duty: 0.5, hold: 0.04 }); },
    // ---- vaporwave ----
    "vapor.stab": (a, o, t) => chorus(a, o, t, [J(60, 0) , 64, 67, 71], { len: 0.45, g: 0.035, type: "sawtooth", lp: 1600, a: 0.006 }),
    "vapor.chime": (a, o, t) => { FM(a, o, t, { f: mtof(76), r: 3.01, i: 1.2, len: 0.9, g: 0.22 }); FM(a, o, t, { at: 0.16, f: mtof(71), r: 3.01, i: 1.2, len: 1, g: 0.2 }); },
    "vapor.tape": (a, o, t) => T(a, o, t, { f: J(660), f2: 70, fl: 0.32, len: 0.34, g: 0.22, type: "triangle", lp: 1400 }),
    "vapor.pluck": (a, o, t) => { const m = [67, 69, 71, 74, 76][Math.floor(Math.random() * 5)]; T(a, o, t, { f: mtof(m), len: 0.5, g: 0.25, type: "sine", vib: [5, 4] }); T(a, o, t, { f: mtof(m + 12), len: 0.18, g: 0.06, type: "triangle" }); },
    "vapor.gated": (a, o, t) => { N(a, o, t, { len: 0.22, g: 0.5, f: 1800, q: 0.5, hold: 0.18 }); T(a, o, t, { f: 200, f2: 140, len: 0.12, g: 0.35, type: "triangle" }); },
    "vapor.drop": (a, o, t) => FM(a, o, t, { f: J(mtof(84), 0.02), r: 1.5, i: 0.8, len: 0.5, g: 0.22 }),
    // ---- movie night (generic effects, no clips) ----
    "movie.whoosh": (a, o, t) => N(a, o, t, { len: 0.35, g: 0.5, f: 300, f2: 3500, q: 1.2, a: 0.15 }),
    "movie.sword": (a, o, t) => { T(a, o, t, { f: J(110), f2: 160, fl: 0.25, len: 0.35, g: 0.18, type: "sawtooth", lp: 900, vib: [28, 6], a: 0.03 }); N(a, o, t, { len: 0.25, g: 0.15, f: 1200, f2: 400, q: 3, a: 0.03 }); },
    "movie.shutter": (a, o, t) => { N(a, o, t, { len: 0.025, g: 0.6, f: 4000, q: 1.5 }); N(a, o, t, { at: 0.06, len: 0.03, g: 0.45, f: 2500, q: 1.5 }); },
    "movie.typewriter": (a, o, t) => { N(a, o, t, { len: 0.03, g: 0.7, f: 2800, q: 2 }); T(a, o, t, { f: 300, f2: 120, len: 0.04, g: 0.3, type: "triangle" }); },
    "movie.ding": (a, o, t) => FM(a, o, t, { f: 2093, r: 2.76, i: 0.6, len: 0.9, g: 0.22 }),
    "movie.computer": (a, o, t) => [0, 1, 2].forEach((i) => T(a, o, t, { at: i * 0.05, f: [1200, 1800, 1500][i] * J(1, 0.04), len: 0.04, g: 0.13, type: "square", hold: 0.03, lp: 3000 })),
    "movie.boom": (a, o, t) => { T(a, o, t, { f: 90, f2: 30, len: 0.6, g: 0.6 }); N(a, o, t, { len: 0.5, g: 0.35, type: "lowpass", f: 900, f2: 80 }); },
    "movie.scratch": (a, o, t) => { N(a, o, t, { len: 0.08, g: 0.5, f: 900, f2: 2400, q: 4 }); N(a, o, t, { at: 0.08, len: 0.08, g: 0.45, f: 2400, f2: 700, q: 4 }); },
    // ---- cartoon ----
    "toon.boing": (a, o, t) => T(a, o, t, { f: J(180), f2: 420, fl: 0.08, len: 0.4, g: 0.3, type: "triangle", vib: [18, 45] }),
    "toon.squeak": (a, o, t) => T(a, o, t, { f: J(1400), f2: 2100, fl: 0.06, len: 0.12, g: 0.15, type: "sine", vib: [40, 60] }),
    "toon.slide": (a, o, t) => T(a, o, t, { f: J(500), f2: 1800, fl: 0.25, len: 0.28, g: 0.18, type: "sine", curve: "lin" }),
    "toon.honk": (a, o, t) => { T(a, o, t, { f: J(300), len: 0.18, g: 0.18, type: "sawtooth", lp: 1500, q: 4, hold: 0.14 }); T(a, o, t, { f: J(450), len: 0.18, g: 0.1, type: "sawtooth", lp: 1500, hold: 0.14 }); },
    "toon.cork": (a, o, t) => { N(a, o, t, { len: 0.02, g: 0.8, f: 1500, q: 1 }); T(a, o, t, { f: 600, f2: 200, len: 0.06, g: 0.4, type: "sine" }); },
    "toon.bloop": (a, o, t) => T(a, o, t, { f: J(300), f2: 900, fl: 0.07, len: 0.1, g: 0.35, type: "sine" }),
    "toon.zip": (a, o, t) => N(a, o, t, { len: 0.12, g: 0.4, f: 800, f2: 5000, q: 8 }),
    // ---- instruments ----
    "inst.marimba": (a, o, t) => { const m = [60, 62, 64, 67, 69, 72][Math.floor(Math.random() * 6)]; T(a, o, t, { f: mtof(m), len: 0.35, g: 0.4 }); T(a, o, t, { f: mtof(m) * 4, len: 0.05, g: 0.08 }); },
    "inst.kalimba": (a, o, t) => { const m = [72, 74, 76, 79, 81][Math.floor(Math.random() * 5)]; FM(a, o, t, { f: mtof(m), r: 5.4, i: 0.4, len: 0.7, g: 0.25 }); },
    "inst.musicbox": (a, o, t) => { const m = [79, 81, 83, 86, 88, 91][Math.floor(Math.random() * 6)]; FM(a, o, t, { f: mtof(m), r: 4.1, i: 0.5, len: 0.9, g: 0.18 }); },
    "inst.steel": (a, o, t) => { const m = [62, 65, 67, 69, 72][Math.floor(Math.random() * 5)]; FM(a, o, t, { f: mtof(m), r: 2, i: 1.1, len: 0.5, g: 0.25 }); },
    "inst.cowbell": (a, o, t) => { T(a, o, t, { f: 545, len: 0.25, g: 0.14, duty: 0.5, lp: 2500, q: 3 }); T(a, o, t, { f: 815, len: 0.25, g: 0.14, duty: 0.5, lp: 2500, q: 3 }); },
    "inst.clap": (a, o, t) => [0, 0.01, 0.022].forEach((d, i) => N(a, o, t, { at: d, len: i === 2 ? 0.14 : 0.012, g: 0.5, f: 1200, q: 0.8 })),
    "inst.woodblock": (a, o, t) => T(a, o, t, { f: J(1000, 0.02), len: 0.06, g: 0.5, type: "sine", lp: 2500 }),
    "inst.kick": (a, o, t) => T(a, o, t, { f: 140, f2: 42, fl: 0.08, len: 0.25, g: 0.8 }),
    // ---- nature ----
    "nat.drop": (a, o, t) => T(a, o, t, { f: J(900, 0.1), f2: 2200, fl: 0.04, len: 0.08, g: 0.3 }),
    "nat.bamboo": (a, o, t) => { T(a, o, t, { f: J(420, 0.05), len: 0.18, g: 0.45, type: "sine" }); T(a, o, t, { f: J(420, 0.05) * 2.6, len: 0.06, g: 0.1 }); },
    "nat.chirp": (a, o, t) => [0, 0.07].forEach((d) => T(a, o, t, { at: d, f: J(3200), f2: 4800, fl: 0.04, len: 0.05, g: 0.1, vib: [60, 300] })),
    "nat.frog": (a, o, t) => T(a, o, t, { f: J(140), len: 0.16, g: 0.25, type: "sawtooth", lp: 700, q: 6, vib: [32, 40], hold: 0.1 }),
    "nat.pebble": (a, o, t) => { N(a, o, t, { len: 0.025, g: 0.6, f: J(3000, 0.2), q: 4 }); N(a, o, t, { at: 0.03, len: 0.02, g: 0.3, f: J(3600, 0.2), q: 4 }); },
    "nat.cricket": (a, o, t) => [0, 0.025, 0.05].forEach((d) => T(a, o, t, { at: d, f: 4400, len: 0.018, g: 0.08, hold: 0.012 })),
    // ---- holiday (no voices) ----
    "hol.jingle": (a, o, t) => [0, 0.03, 0.055, 0.09].forEach((d) => { FM(a, o, t, { at: d, f: J(2600, 0.08), r: 1.41, i: 1.5, len: 0.25, g: 0.07 }); N(a, o, t, { at: d, len: 0.04, g: 0.08, f: 7000, q: 2 }); }),
    "hol.ornament": (a, o, t) => FM(a, o, t, { f: J(2400, 0.05), r: 2.4, i: 0.3, len: 0.5, g: 0.18 }),
    "hol.spooky": (a, o, t) => T(a, o, t, { f: J(700), f2: 450, fl: 0.4, len: 0.45, g: 0.14, type: "sine", vib: [6, 18], a: 0.05 }),
    "hol.firework": (a, o, t) => { N(a, o, t, { len: 0.05, g: 0.6, type: "lowpass", f: 2000 }); for (let i = 0; i < 6; i++) N(a, o, t, { at: 0.06 + Math.random() * 0.25, len: 0.015, g: 0.2, f: 5000, q: 2 }); },
    "hol.gobble": (a, o, t) => [0, 0.05, 0.1, 0.15].forEach((d) => T(a, o, t, { at: d, f: J(520), f2: 360, len: 0.045, g: 0.12, type: "sawtooth", lp: 1800, q: 4 })),
    "hol.sparkle": (a, o, t) => [0, 0.04, 0.08].forEach((d, i) => FM(a, o, t, { at: d, f: mtof(91 + [0, 4, 7][i]), r: 3, i: 0.3, len: 0.25, g: 0.07 })),
  };
  const PACKS = [
    ["game", "Retro game", [["coin", "Coin"], ["jump", "Jump"], ["blip", "Blip"], ["laser", "Laser"], ["power", "Power-up"], ["bump", "Block bump"], ["hit", "Hit"], ["select", "Menu select"]]],
    ["vapor", "Vaporwave", [["stab", "Synth stab"], ["chime", "Mall chime"], ["tape", "Tape stop"], ["pluck", "Dream pluck"], ["gated", "Gated snare"], ["drop", "Glass drop"]]],
    ["movie", "Movie night", [["whoosh", "Whoosh"], ["sword", "Laser sword"], ["shutter", "Camera"], ["typewriter", "Typewriter"], ["ding", "Bell ding"], ["computer", "Ship computer"], ["boom", "Trailer boom"], ["scratch", "Record scratch"]]],
    ["toon", "Cartoon", [["boing", "Boing"], ["squeak", "Squeak"], ["slide", "Slide whistle"], ["honk", "Bike horn"], ["cork", "Cork pop"], ["bloop", "Bloop"], ["zip", "Zip"]]],
    ["inst", "Instruments", [["marimba", "Marimba"], ["kalimba", "Kalimba"], ["musicbox", "Music box"], ["steel", "Steel drum"], ["cowbell", "Cowbell"], ["clap", "Clap"], ["woodblock", "Wood block"], ["kick", "Kick drum"]]],
    ["nat", "Nature", [["drop", "Water drop"], ["bamboo", "Bamboo"], ["chirp", "Bird chirp"], ["frog", "Frog"], ["pebble", "Pebbles"], ["cricket", "Cricket"]]],
    ["hol", "Holiday", [["jingle", "Jingle bells"], ["ornament", "Glass ornament"], ["spooky", "Spooky"], ["firework", "Firework"], ["gobble", "Gobble"], ["sparkle", "Sparkle"]]],
  ];
  const ALL = Object.keys(S);
  function resolve(key, last) {
    if (key === "mix.all") { let k; do k = ALL[Math.floor(Math.random() * ALL.length)]; while (k === last && ALL.length > 1); return k; }
    if (key && key.startsWith("mix.")) { const p = PACKS.find((x) => x[0] === key.slice(4)); if (!p) return null; const ks = p[2].map(([k]) => p[0] + "." + k); let k; do k = ks[Math.floor(Math.random() * ks.length)]; while (k === last && ks.length > 1); return k; }
    return S[key] ? key : null;
  }
  const GAIN = {"game.coin":2.59,"game.jump":2.59,"game.blip":3.14,"game.laser":2.93,"game.power":1.69,"game.bump":1.63,"game.hit":1.0,"game.select":3.38,"vapor.stab":3.14,"vapor.chime":2.2,"vapor.tape":2.59,"vapor.pluck":1.91,"vapor.gated":1.02,"vapor.drop":2.59,"movie.whoosh":1.83,"movie.sword":3.38,"movie.shutter":1.63,"movie.typewriter":1.1,"movie.ding":2.44,"movie.computer":3.38,"movie.boom":0.81,"movie.scratch":3.38,"toon.boing":1.91,"toon.squeak":3.67,"toon.slide":3.14,"toon.honk":1.69,"toon.cork":1.22,"toon.bloop":1.63,"toon.zip":6,"inst.marimba":1.19,"inst.kalimba":2.2,"inst.musicbox":3.14,"inst.steel":2.2,"inst.cowbell":1.76,"inst.clap":2.44,"inst.woodblock":1.05,"inst.kick":0.73,"nat.drop":1.91,"nat.bamboo":1.16,"nat.chirp":5.5,"nat.frog":1.47,"nat.pebble":2.2,"nat.cricket":6,"hol.jingle":4.89,"hol.ornament":3.14,"hol.spooky":4.0,"hol.firework":2.0,"hol.gobble":4.0,"hol.sparkle":6}; // evens out loudness across sounds (measured peaks)
  let last = null, LIM = null;
  const lim = (ac) => { if (LIM && LIM.context === ac) return LIM; const c = ac.createDynamicsCompressor(); c.threshold.value = -6; c.knee.value = 4; c.ratio.value = 12; c.attack.value = 0.002; c.release.value = 0.1; c.connect(ac.destination); return (LIM = c); };
  function play(ac, key, vol) {
    const k = resolve(key, last); if (!k || !ac) return null; last = k;
    const out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, vol)) * (GAIN[k] || 1); out.connect(ac.destination);
    try { S[k](ac, out, ac.currentTime + 0.002); } catch (e) {}
    return k;
  }
  const has = (key) => !!S[key] || key === "mix.all" || (key && key.startsWith("mix.") && PACKS.some((p) => "mix." + p[0] === key));
  return { PACKS, play, has, keys: ALL };
};
