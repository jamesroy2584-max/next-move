/* Next Move: chiptunes for the bubble game. All composed and played live with Web Audio: no audio files, works offline.
   Each track is a small spec (key, mode, tempo, chords, groove). A seeded composer turns it into a 16-bar loop
   (A A' B A'), so every track always plays the same tune. Four voices like an old console: lead pulse, harmony pulse,
   triangle bass, soft noise drums. Variants: boss mix (a bit faster, driving bass), night (slower, darker, no drums),
   and a key shift per dungeon.
   NMChip(getCtx, getVol, getBeat) -> { TRACKS, BY, play(key, opts), stop(), setVol(), render(ac, key, opts), now } */
window.NMChip = function (getCtx, getVol, getBeat) {
  const SC = { maj: [0, 2, 4, 5, 7, 9, 11], min: [0, 2, 3, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], mix: [0, 2, 4, 5, 7, 9, 10], lyd: [0, 2, 4, 6, 7, 9, 11], hm: [0, 2, 3, 5, 7, 8, 11] };
  // [key, name, group, blurb, spec]. Groups: a = dungeon areas, s = special, w = seasons, h = holidays.
  const T = [
    ["packing", "The Packing Room", "a", "Floors 1 to 10", { bpm: 96, key: 60, mode: "maj", prog: [0, 4, 5, 3], d1: 0.25, arp: "up", bass: "root", dr: "soft" }],
    ["caves", "Cardboard Caves", "a", "Floors 11 to 20", { bpm: 84, key: 62, mode: "dor", prog: [0, 3, 0, 6], arp: "updown", bass: "pedal", dr: "soft", echo: 0.45, lp: 3200 }],
    ["tape", "Tape Tunnels", "a", "Floors 21 to 30", { bpm: 100, key: 57, mode: "min", prog: [0, 3, 6, 2], sw: 1, arp: "stab", bass: "walk", dr: "swing" }],
    ["foam", "Foam Forest", "a", "Floors 31 to 40", { bpm: 80, key: 67, mode: "lyd", m: 3, prog: [0, 1, 5, 4], arp: "alb", bass: "waltz", dr: "waltz", sparse: 0.2 }],
    ["mail", "Mailroom Depths", "a", "Floors 41 to 50", { bpm: 92, key: 65, mode: "maj", prog: [1, 4, 0, 5], sev: 1, sw: 1, arp: "stab", bass: "walk", dr: "swing" }],
    ["sewer", "Lost Sock Sewers", "a", "Floors 51 to 60", { bpm: 72, key: 64, mode: "min", prog: [0, 5, 3, 4], arp: "updown", bass: "pedal", dr: "soft", echo: 0.55, lp: 2600, sparse: 0.25 }],
    ["static", "Static Shelves", "a", "Floors 61 to 70", { bpm: 104, key: 58, mode: "mix", prog: [0, 6, 3, 0], arp: "fast", bass: "oct", dr: "drive", d1: 0.25 }],
    ["shred", "Shredder Hall", "a", "Floors 71 to 80", { bpm: 108, key: 62, mode: "min", prog: [0, 5, 2, 6], arp: "stab", bass: "oct", dr: "march" }],
    ["peanut", "Peanut Pits", "a", "Floors 81 to 90", { bpm: 112, key: 65, mode: "maj", prog: [0, 3, 0, 4], arp: "up", bass: "alt", dr: "soft", d1: 0.25 }],
    ["vault", "The Sealed Vault", "a", "Floors 91 to 100", { bpm: 70, key: 60, mode: "hm", prog: [0, 3, 4, 0], progB: [5, 3, 4, 4], arp: "hold", bass: "pedal", dr: "none", echo: 0.5, lp: 2400 }],
    ["wing", "Haunted Wing", "s", "The wing's five floors", { bpm: 76, key: 64, mode: "hm", m: 3, prog: [0, 3, 4, 0], arp: "alb", bass: "waltz", dr: "waltz", echo: 0.5, lp: 2800, wob: 1 }],
    ["pop", "Just Pop", "s", "Plain bubbles after 9 pm", { bpm: 72, key: 60, mode: "maj", prog: [0, 5, 3, 4], arp: "hold", bass: "pedal", dr: "none", pent: 1, sparse: 0.35 }],
    ["spring", "Spring Sheet", "w", "March to May", { bpm: 78, key: 67, mode: "maj", m: 3, prog: [0, 3, 4, 0], arp: "alb", bass: "waltz", dr: "none", pent: 1 }],
    ["summer", "Summer Sheet", "w", "June to August", { bpm: 84, key: 62, mode: "mix", prog: [0, 6, 3, 0], sw: 1, arp: "updown", bass: "alt", dr: "soft", pent: 1 }],
    ["fall", "Autumn Sheet", "w", "September to November", { bpm: 74, key: 57, mode: "dor", prog: [0, 3, 6, 0], arp: "updown", bass: "root", dr: "none", echo: 0.4 }],
    ["winter", "Winter Sheet", "w", "December to February", { bpm: 68, key: 65, mode: "lyd", prog: [0, 1, 0, 4], arp: "fast", bass: "pedal", dr: "none", echo: 0.5, lp: 3000 }],
    ["newyear", "Countdown Confetti", "h", "New Year's", { bpm: 100, key: 65, mode: "maj", prog: [0, 5, 1, 4], arp: "up", bass: "oct", dr: "soft" }],
    ["valentine", "Heart-Shaped Box", "h", "Valentine's Day", { bpm: 84, key: 63, mode: "maj", prog: [0, 5, 1, 4], sev: 1, sw: 1, arp: "stab", bass: "walk", dr: "swing" }],
    ["stpat", "Clover Jig", "h", "St. Patrick's Day", { bpm: 76, key: 62, mode: "mix", m: 6, prog: [0, 6, 0, 4], arp: "jig", bass: "jig", dr: "jig" }],
    ["easter", "Egg Hunt Hop", "h", "Easter", { bpm: 104, key: 67, mode: "maj", prog: [0, 3, 4, 0], arp: "up", bass: "alt", dr: "soft", pent: 1 }],
    ["fishc", "Custard Time Machine", "h", "Fish Sticks & Custard Day", { bpm: 108, key: 59, mode: "lyd", prog: [0, 1, 6, 4], arp: "fast", bass: "oct", dr: "soft", wob: 1 }],
    ["wiz", "Spellbook Shuffle", "h", "Wizard School Day", { bpm: 64, key: 62, mode: "hm", m: 6, prog: [0, 5, 3, 4], arp: "jig", bass: "jig", dr: "jig", echo: 0.45 }],
    ["july4", "Backyard Fireworks", "h", "Fourth of July", { bpm: 112, key: 58, mode: "maj", prog: [0, 3, 4, 0], arp: "stab", bass: "alt", dr: "march" }],
    ["pirate", "Bubble Shanty", "h", "Talk Like a Pirate Day", { bpm: 70, key: 57, mode: "min", m: 6, prog: [0, 6, 5, 4], arp: "jig", bass: "jig", dr: "jig" }],
    ["halloween", "Pumpkin Patch Waltz", "h", "Halloween", { bpm: 88, key: 62, mode: "hm", m: 3, prog: [0, 5, 3, 4], arp: "alb", bass: "waltz", dr: "waltz", wob: 1, echo: 0.4 }],
    ["wolf", "Moon Howl", "h", "Wolfenoot", { bpm: 72, key: 57, mode: "min", prog: [0, 5, 6, 0], arp: "hold", bass: "pedal", dr: "soft", echo: 0.6, wob: 1, sparse: 0.3 }],
    ["thanks", "Second Helpings", "h", "Thanksgiving", { bpm: 88, key: 65, mode: "maj", m: 3, prog: [0, 3, 0, 4], arp: "alb", bass: "waltz", dr: "waltz", pent: 1 }],
    ["xmas", "Snowed-In Sheet", "h", "Christmas", { bpm: 96, key: 67, mode: "maj", prog: [0, 3, 4, 0], progB: [5, 1, 4, 4], arp: "up", bass: "alt", dr: "jingle" }],
  ];
  const BY = Object.fromEntries(T.map(([k, n, g, b, sp]) => [k, { k, n, g, b, ...sp }]));

  // ---------- composer ----------
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const rng = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const RT = { // lead rhythms, one bar each
    4: ["x...x...x.x.x...", "x.x.x...x...x...", "x...x.x.x...x...", "x.....x.x...x...", "x...x...x.......", "x.x.x.x.x...x...", "x...x.....x.x...", "x.....x...x.x.x."],
    3: ["x...x...x...", "x.....x.x...", "x...x.x.x...", "x.......x...", "x.x.x...x...", "x...x.....x."],
    6: ["x.x.x.x.x.x.", "x...x.x...x.", "x.x.x.x.....", "x...x.x.x.x.", "x.....x.x.x.", "x.x.x.x...x."],
  };
  const CAD = { 4: "x...x...x.......", 3: "x...x.......", 6: "x.x.x.x....." };
  const DR = {
    soft: { k: "x.......x.......", s: "....x.......x...", h: "..x...x...x...x." },
    drive: { k: "x...x...x...x...", s: "....x.......x...", h: "x.x.x.x.x.x.x.x." },
    march: { k: "x.......x.......", s: "....x..x....x.x." },
    swing: { k: "x.......x.......", s: "....x.......x...", h: "x...x.x.x...x.x." },
    jingle: { k: "x.......x.......", s: "....x.......x...", j: "x.x.x.x.x.x.x.x." },
    waltz: { k: "x...........", s: "....x...x...", h: "..x...x...x." },
    jig: { k: "x.....x.....", s: "...x.....x..", h: "..x.x...x.x." },
  };
  function compose(sp0, o) {
    const sp = { ...sp0 }, m = sp.m || 4, spb = m === 4 ? 16 : 12, beat = m === 6 ? 6 : 4;
    if (o.boss) { sp.bpm *= 1.12; if (m === 4) { sp.bass = "oct"; sp.dr = "drive"; } else sp.bossK = 1; sp.lp = (sp.lp || 4200) + 800; sp.sparse = 0; }
    if (o.night) { sp.bpm *= 0.88; sp.dr = "none"; }
    const R = rng(hash(sp.k)), sc = SC[sp.mode], key = sp.key + (o.shift || 0);
    const N = (i) => key + sc[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7);
    const okP = (i) => !sp.pent || ![3, 6].includes(((i % 7) + 7) % 7);
    const ct = (d) => [d, d + 2, d + 4].concat(sp.sev ? [d + 6] : []);
    const A = sp.prog, B = sp.progB || [A[2], A[3], A[2], 4], prog = [...A, ...A, ...B, ...A];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const len = spb * 16, ev = Array.from({ length: len }, () => []), put = (s, e) => ev[s % len].push(e);
    // lead: a phrase is 4 bars. Bars 1 and 3 share a rhythm so it sounds like a tune, bar 4 cadences.
    let pos = 9;
    function bar(b0, rh, deg, lo, hi, end) {
      const on = []; for (let s = 0; s < spb; s++) if (rh[s] === "x") on.push(s);
      on.forEach((s, j) => {
        if (j && !end && sp.sparse && R() < sp.sparse) return;
        const nx = j + 1 < on.length ? on[j + 1] : spb, last = j === on.length - 1;
        let i;
        if (last && end != null) { const c = [end, end + 7, end - 7].filter((x) => x >= lo - 2 && x <= hi + 2); i = c.reduce((a, x) => (Math.abs(x - pos) < Math.abs(a - pos) ? x : a), c[0] ?? end); }
        else if (s % beat === 0) { const c = []; for (const d of ct(deg)) for (let k = -14; k <= 21; k += 7) if (d + k >= lo && d + k <= hi && okP(d + k)) c.push(d + k); c.sort((a, b) => Math.abs(a - pos) - Math.abs(b - pos)); i = c[R() < 0.7 ? 0 : Math.min(1, c.length - 1)] ?? pos; }
        else { let dir = pos > hi - 2 ? -1 : pos < lo + 2 ? 1 : R() < 0.5 ? -1 : 1; i = pos + dir * (R() < 0.72 ? 1 : 2); if (!okP(i)) i += dir; i = Math.max(lo, Math.min(hi, i)); }
        pos = i; put(b0 + s, { c: "L", m: N(i), l: Math.max(1, (nx - s) * (nx - s > 2 ? 0.85 : 1)) });
      });
    }
    const rA = [pick(RT[m]), pick(RT[m])], rB = [pick(RT[m]), pick(RT[m]), pick(RT[m])];
    const sec = (bi, rh, lo, hi, end) => { const s0 = bi * spb; rh.forEach((r, j) => bar(s0 + j * spb, r, prog[bi + j], lo, hi, j === 3 ? end : null)); };
    const q = key >= 64 ? -3 : 0; pos += q; // high keys sit a little lower so nothing gets shrill
    sec(0, [rA[0], rA[1], rA[0], CAD[m]], 7 + q, 16 + q, 11);   // A, ends on the 5th
    sec(4, [rA[0], rA[1], rA[0], CAD[m]], 7 + q, 16 + q, 7);    // A', home
    sec(8, [rB[0], rB[1], rB[2], CAD[m]], 9 + q, 18 + q, 11);   // B, a little higher
    sec(12, [rA[0], rA[1], rA[0], CAD[m]], 7 + q, 16 + q, 7);   // A' again
    // harmony, bass, drums
    const ARP = { up: [[0, 1, 2, 3], 2], updown: [[0, 1, 2, 3, 2, 1], 2], alb: [[0, 2, 1, 2], 2], fast: [[0, 1, 2, 3], 1], jig: [[0, 2, 1, 2, 1, 2], 2] };
    for (let b = 0; b < 16; b++) {
      const d = prog[b], c = ct(d), c4 = [c[0], c[1], c[2], c[0] + 7], s0 = b * spb, nd = prog[(b + 1) % 16];
      if (ARP[sp.arp]) { const [seq, rate] = ARP[sp.arp]; for (let s = 0, n = 0; s < spb; s += rate, n++) put(s0 + s, { c: "A", m: N(c4[seq[n % seq.length]]), l: rate * 0.9, f: sp.arp === "fast" }); }
      else if (sp.arp === "stab") { for (let s = beat / 2; s < spb; s += beat) put(s0 + s, { c: "A", m: N(c[1 + ((s / beat) | 0) % 2]), l: 1.2 }); }
      else if (sp.arp === "hold") { put(s0, { c: "A", m: N(c[1]), l: spb / 2, h: 1 }); put(s0 + spb / 2, { c: "A", m: N(c[2]), l: spb / 2, h: 1 }); }
      const BS = (i, s, l) => put(s0 + s, { c: "B", m: N(i) - 12, l });
      const bs = sp.bass;
      if (bs === "pedal") BS(d, 0, spb);
      else if (bs === "root") { if (m === 4) { BS(d, 0, 7); BS(d, 8, 7); } else BS(d, 0, spb - 1); }
      else if (bs === "oct") for (let s = 0, n = 0; s < spb; s += 2, n++) put(s0 + s, { c: "B", m: N(d) - (n % 2 ? 0 : 12), l: 1.6 });
      else if (bs === "walk") { const st = [d, d + 2, d + 4, nd + (nd > d ? -1 : 1)]; st.forEach((x, n) => BS(x, n * 4, 3.4)); }
      else if (bs === "alt") for (let s = 0, n = 0; s < spb; s += 4, n++) BS(n % 2 ? d - 3 : d, s, 3);
      else if (bs === "waltz") { BS(d, 0, 3.5); BS(d - 3, 8, 3.5); }
      else if (bs === "jig") { BS(d, 0, 5); BS(d - 3, 6, 5); }
      const P = DR[sp.dr];
      if (P) for (const [k, pat] of Object.entries(P)) for (let s = 0; s < spb; s++) if (pat[s] === "x") put(s0 + s, { c: k });
      if (sp.bossK) for (let s = 0; s < spb; s += beat) put(s0 + s, { c: "k" });
    }
    const st = 60 / sp.bpm / (m === 6 ? 6 : 4), SW = [4 / 3, 4 / 3, 2 / 3, 2 / 3];
    return { len, ev, st, sp, dur: (p) => (sp.sw && m !== 6 ? st * SW[p % 4] : st) };
  }

  // ---------- sound ----------
  const mtof = (x) => 440 * Math.pow(2, (x - 69) / 12);
  function pulseWave(ac, d) { ac.__pw = ac.__pw || {}; if (ac.__pw[d]) return ac.__pw[d]; const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * d) * Math.pow(0.85, i); // rolled-off highs: chip, but easy on the ears
    return (ac.__pw[d] = ac.createPeriodicWave(re, im)); }
  function noise(ac) { if (ac.__nb) return ac.__nb; const n = ac.sampleRate, b = ac.createBuffer(1, n, ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; return (ac.__nb = b); }
  function tone(c, f, t, len, g, wave, o = {}) {
    const ac = c.ac, os = ac.createOscillator(), e = ac.createGain();
    if (typeof wave === "number") os.setPeriodicWave(pulseWave(ac, wave)); else os.type = wave;
    os.frequency.setValueAtTime(f, t);
    if (o.vib && len > 0.3) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(o.vib, t + 0.25); l.connect(lg).connect(os.detune); l.start(t); l.stop(t + len + 0.1); }
    const a = o.a || 0.006;
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.setTargetAtTime(g * (o.sus ?? 0.65), t + a, 0.08);
    e.gain.setValueAtTime(g * (o.sus ?? 0.65), t + Math.max(a + 0.01, len - 0.04)); e.gain.exponentialRampToValueAtTime(0.0001, t + len + (o.r || 0.06));
    os.connect(e).connect(c.bus); if (o.send && c.echo) e.connect(c.echo);
    os.start(t); os.stop(t + len + (o.r || 0.06) + 0.05);
  }
  function hit(c, t, kind, g) {
    const ac = c.ac;
    if (kind === "k") { const os = ac.createOscillator(), e = ac.createGain(); os.type = "sine"; os.frequency.setValueAtTime(150, t); os.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.16 * g, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); os.connect(e).connect(c.bus); os.start(t); os.stop(t + 0.2); return; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), e = ac.createGain(); s.buffer = noise(ac);
    const P = { s: ["bandpass", 1900, 0.9, 0.055, 0.09], h: ["highpass", 7000, 0.7, 0.014, 0.03], j: ["bandpass", 8200, 5, 0.03, 0.11] }[kind];
    f.type = P[0]; f.frequency.value = P[1]; f.Q.value = P[2];
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(P[3] * g, t + 0.003); e.gain.exponentialRampToValueAtTime(0.0001, t + P[4]);
    s.connect(f).connect(e).connect(c.bus); s.start(t, Math.random() * 0.8); s.stop(t + P[4] + 0.02);
    if (kind === "j") { const e2 = ac.createGain(), s2 = ac.createBufferSource(); s2.buffer = s.buffer; e2.gain.setValueAtTime(0.0001, t + 0.045); e2.gain.linearRampToValueAtTime(P[3] * g * 0.6, t + 0.05); e2.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); s2.connect(f); f.connect(e2).connect(c.bus); s2.start(t + 0.045, Math.random() * 0.8); s2.stop(t + 0.17); }
  }
  function sched(c, p, t) {
    const S = c.song, sp = S.sp, st = S.st, beat = getBeat ? getBeat() : "soft", bg = beat === "off" ? 0 : beat === "on" ? 1 : 0.55;
    for (const e of S.ev[p]) {
      if (e.c === "L") tone(c, mtof(e.m), t, e.l * st, 0.06, sp.d1 || 0.125, { send: 1, vib: sp.wob ? 14 : 7 });
      else if (e.c === "A") tone(c, mtof(e.m), t, e.l * st, e.h ? 0.024 : e.f ? 0.018 : 0.028, sp.d2 || 0.5, e.h ? { a: 0.25, sus: 0.85, r: 0.3 } : { sus: 0.5 });
      else if (e.c === "B") tone(c, mtof(e.m), t, e.l * st, 0.13, "triangle", { sus: 0.85 });
      else if (bg) hit(c, t, e.c, bg);
    }
  }
  // ---------- transport ----------
  let ac = null, cur = null, timer = 0;
  const lvl = (o) => Math.max(0.0002, Math.max(0, Math.min(1, getVol())) * 1.8 * (o && o.night ? 0.8 : 1));
  function start(a, k, o, t0) {
    const song = compose(BY[k], o), bus = a.createGain(), lp = a.createBiquadFilter(), comp = a.createDynamicsCompressor();
    lp.type = "lowpass"; lp.frequency.value = o.night ? 1500 : song.sp.lp || 4200; comp.threshold.value = -16; comp.ratio.value = 3;
    bus.gain.setValueAtTime(0.0001, t0); bus.gain.exponentialRampToValueAtTime(lvl(o), t0 + 1.5); bus.connect(lp).connect(comp).connect(a.destination);
    const d = a.createDelay(2), fb = a.createGain(), ef = a.createBiquadFilter(), w = a.createGain();
    d.delayTime.value = song.st * 3; fb.gain.value = song.sp.echo ?? 0.28; ef.type = "lowpass"; ef.frequency.value = 2200; w.gain.value = 0.3;
    d.connect(ef).connect(fb).connect(d); ef.connect(w).connect(bus);
    return { ac: a, k, o, song, bus, out: comp, echo: d, pos: 0, next: t0 };
  }
  function run(c, end) { if (c.next < c.ac.currentTime) c.next = c.ac.currentTime + 0.05; while (c.next < end) { sched(c, c.pos, c.next); c.next += c.song.dur(c.pos); c.pos = (c.pos + 1) % c.song.len; } }
  function tick() { if (!cur) return; run(cur, cur.ac.currentTime + 0.4); }
  function fade(c, f) { const t = c.ac.currentTime; c.bus.gain.cancelScheduledValues(t); c.bus.gain.setValueAtTime(Math.max(0.0002, c.bus.gain.value), t); c.bus.gain.exponentialRampToValueAtTime(0.0001, t + f); setTimeout(() => { try { c.out.disconnect(); } catch (e) {} }, f * 1000 + 300); }
  function play(k, o = {}) {
    if (!BY[k]) return stop();
    const sig = k + "|" + JSON.stringify(o); if (cur && cur.sig === sig) return;
    ac = getCtx(); if (!ac) return; if (ac.state === "suspended") ac.resume();
    const old = cur; cur = start(ac, k, o, ac.currentTime + (old ? 0.6 : 0.08)); cur.sig = sig;
    if (old) fade(old, 1.4);
    if (!timer) timer = setInterval(tick, 100); tick();
  }
  function stop() { clearInterval(timer); timer = 0; if (cur) fade(cur, 1); cur = null; }
  function setVol() { if (cur) cur.bus.gain.setTargetAtTime(lvl(cur.o), cur.ac.currentTime, 0.2); }
  function render(a, k, o = {}) { const c = start(a, k, o, 0); run(c, a.length / a.sampleRate); return c; } // offline, for samples and tests
  return { TRACKS: T.map(([k, n, g, b]) => ({ k, n, g, b })), BY, play, stop, setVol, render, compose, get now() { return cur ? cur.k : null; }, get opts() { return cur ? cur.o : null; } };
};
