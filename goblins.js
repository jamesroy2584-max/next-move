/* Bubble wrap goblins. Original creatures, synthesized screeches (no recordings), cartoon goo only. */
window.NMGob = function () {
  // [key, name, skin, goo, blurb, weight]
  const TYPES = [
    ["grum", "Grumbleguts", "#7DBF5A", "#8EE04F", "Lives in bubble 23 of every sheet ever made. Rent is free. Complains anyway.", 22],
    ["shriek", "Shriekwick", "#A77BD6", "#C68CFF", "Not scared. Just loud. Considers this a form of greeting.", 20],
    ["squib", "Squibble", "#5FC7B8", "#5FF0D8", "Fits in a bubble with room to spare. Has a tiny lease. Very proud of it.", 18],
    ["bog", "Bogroot", "#8C9A4A", "#C9C34A", "Gargles swamp water to keep the voice smooth. It is not smooth.", 15],
    ["nan", "Nan Snorkel", "#C98B5A", "#FFA552", "Oldest goblin on the sheet. Was napping. You will hear about it.", 12],
    ["glitch", "Glitchling", "#E07BC8", "#5FE6FF", "Moved in from a 1995 screensaver. Speaks only in dial-up.", 9],
    ["gold", "Gilded Gubbin", "#E8C14A", "#FFD95A", "Rare. Shiny. Screams in a major key. Counts as good luck, probably.", 3],
  ];
  const by = Object.fromEntries(TYPES.map((t) => [t[0], t]));
  const pick = () => { const tot = TYPES.reduce((a, t) => a + t[5], 0); let r = Math.random() * tot; for (const t of TYPES) { if ((r -= t[5]) < 0) return t[0]; } return "grum"; };

  // Face: pointy ears, big eyes, open screaming mouth. Extras per type.
  function face(k) {
    const [, , s, g] = by[k] || by.grum, dk = "rgba(0,0,0,.28)";
    const ears = k === "squib" ? `<path d="M14 40 L2 18 L26 32Z M86 40 L98 18 L74 32Z" fill="${s}"/>` : k === "nan" ? `<path d="M16 44 L0 40 L20 32Z M84 44 L100 40 L80 32Z" fill="${s}"/>` : `<path d="M16 42 L-2 22 L24 34Z M84 42 L102 22 L76 34Z" fill="${s}"/><path d="M14 38 L4 27 L20 34Z M86 38 L96 27 L80 34Z" fill="${dk}"/>`;
    const eyes = k === "glitch" ? `<rect x="26" y="34" width="48" height="13" rx="3" fill="#1b1030"/><path d="M28 38h44M28 42h44" stroke="${g}" stroke-width="2"/>`
      : k === "nan" ? `<circle cx="38" cy="40" r="9" fill="#fff" stroke="#3a2a1a" stroke-width="2.5"/><circle cx="62" cy="40" r="9" fill="#fff" stroke="#3a2a1a" stroke-width="2.5"/><path d="M47 40h6" stroke="#3a2a1a" stroke-width="2.5"/><circle cx="38" cy="41" r="3.4" fill="#1a1a1a"/><circle cx="62" cy="41" r="3.4" fill="#1a1a1a"/>`
      : `<ellipse cx="37" cy="40" rx="${k === "squib" ? 10 : 8}" ry="${k === "squib" ? 11 : 9}" fill="#fff"/><ellipse cx="63" cy="40" rx="${k === "squib" ? 10 : 8}" ry="${k === "squib" ? 11 : 9}" fill="#fff"/><circle cx="38" cy="42" r="3.6" fill="#1a1a1a"/><circle cx="62" cy="42" r="3.6" fill="#1a1a1a"/><path d="M27 29 L45 34 M73 29 L55 34" stroke="#2a2a2a" stroke-width="3" stroke-linecap="round"/>`;
    const mouthH = k === "grum" || k === "bog" ? 12 : k === "squib" ? 9 : 15;
    const mouth = `<ellipse cx="50" cy="66" rx="${k === "squib" ? 7 : 11}" ry="${mouthH}" fill="#3a0d1a"/><path d="M42 ${66 - mouthH + 3} l3 5 l3 -5 M52 ${66 - mouthH + 3} l3 5 l3 -5" fill="#fff"/><ellipse cx="50" cy="${66 + mouthH - 4}" rx="6" ry="3" fill="#e0607a"/>`;
    const extra = k === "gold" ? `<path d="M32 18 L36 6 L44 14 L50 2 L56 14 L64 6 L68 18Z" fill="#FFE27A" stroke="#b8901c" stroke-width="2"/>`
      : k === "nan" ? `<path d="M30 22 Q50 4 70 22" fill="none" stroke="#ddd" stroke-width="7" stroke-linecap="round"/>`
      : k === "bog" ? `<circle cx="70" cy="22" r="4" fill="${g}" opacity=".7"/><circle cx="78" cy="14" r="2.5" fill="${g}" opacity=".6"/>`
      : k === "shriek" ? `<path d="M40 22 Q44 8 50 20 Q56 6 60 22" fill="none" stroke="${s}" stroke-width="4" stroke-linecap="round"/>` : "";
    return `<svg viewBox="-4 0 108 100" aria-hidden="true">${extra}${ears}<path d="M16 46 Q16 18 50 18 Q84 18 84 46 Q84 92 50 92 Q16 92 16 46Z" fill="${s}"/><path d="M20 60 Q50 98 80 60 Q78 90 50 90 Q22 90 20 60Z" fill="${dk}" opacity=".5"/>${eyes}${mouth}</svg>`;
  }

  // Synth helpers
  function noiseBuf(ac, sec) { const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  // A "voice": sawtooth through two formant bands, pitch path, optional vibrato and growl.
  function voice(ac, out, t, o) {
    const osc = ac.createOscillator(), g = ac.createGain(), mix = ac.createGain(); osc.type = o.wave || "sawtooth";
    const pts = o.pitch, dur = o.dur; osc.frequency.setValueAtTime(pts[0], t);
    pts.slice(1).forEach((p, i) => osc.frequency.exponentialRampToValueAtTime(p, t + dur * (i + 1) / (pts.length - 1)));
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(osc.frequency); l.start(t); l.stop(t + dur + 0.05); }
    (o.form || [[700, 6, 1], [1800, 8, 0.6]]).forEach(([f, q, a]) => { const bp = ac.createBiquadFilter(), ga = ac.createGain(); bp.type = "bandpass"; bp.frequency.value = f; bp.Q.value = q; ga.gain.value = a; osc.connect(bp).connect(ga).connect(mix); });
    let tail = mix;
    if (o.growl) { const tr = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); tr.gain.value = 0.55; l.frequency.value = o.growl; lg.gain.value = 0.45; l.connect(lg).connect(tr.gain); l.start(t); l.stop(t + dur + 0.05); mix.connect(tr); tail = tr; }
    const pk = o.amp || 1; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pk, t + (o.att || 0.02)); g.gain.setValueAtTime(pk, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    tail.connect(g).connect(out); osc.start(t); osc.stop(t + dur + 0.05);
  }
  function chirp(ac, out, t, f0, f1, len, amp, type) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02); }
  function splat(ac, out, t) { // wet squelch + blorp
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf(ac, 0.3); f.type = "lowpass"; f.Q.value = 6;
    f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(1400, t + 0.06); f.frequency.exponentialRampToValueAtTime(180, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + 0.3);
    chirp(ac, out, t + 0.02, 220, 60, 0.18, 0.6); chirp(ac, out, t + 0.16, 500, 900, 0.05, 0.12);
  }
  const R = (a, b) => a + Math.random() * (b - a);
  const SCREAM = {
    grum: (ac, o, t) => { voice(ac, o, t, { pitch: [130, 190, 150, 85], dur: 0.75, form: [[550, 5, 1], [1000, 6, 0.5]], growl: 28, amp: 1.2 }); },
    shriek: (ac, o, t) => { const b = R(0.9, 1.15); voice(ac, o, t, { pitch: [900 * b, 1700 * b, 1500 * b, 1100 * b], dur: 0.6, form: [[2400, 5, 1], [3400, 7, 0.5]], vib: [17, 70], amp: 0.6 }); },
    squib: (ac, o, t) => { [0, 0.13, 0.26].forEach((d, i) => voice(ac, o, t + d, { pitch: [1700 + i * 200, 2700 + i * 250, 2100], dur: 0.11, form: [[2600, 4, 1], [3600, 5, 0.6]], amp: 0.55, att: 0.005 })); },
    bog: (ac, o, t) => { voice(ac, o, t, { pitch: [210, 260, 170], dur: 0.7, form: [[500, 4, 1], [900, 5, 0.6]], growl: 11, amp: 1.1 }); for (let i = 0; i < 7; i++) chirp(ac, o, t + 0.1 + i * 0.08 + R(0, 0.03), R(300, 500), R(700, 1100), 0.05, 0.22); },
    nan: (ac, o, t) => { voice(ac, o, t, { pitch: [480, 560, 240], dur: 0.42, form: [[800, 5, 1], [1300, 6, 0.6]], vib: [7, 18], amp: 0.9 }); voice(ac, o, t + 0.5, { pitch: [330, 300], dur: 0.2, form: [[700, 5, 1], [1200, 6, 0.5]], amp: 0.7 }); },
    glitch: (ac, o, t) => { const ws = ac.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) c[i] = Math.round((i / 128 - 1) * 4) / 4; ws.curve = c; ws.connect(o);
      const s = ac.createOscillator(), g = ac.createGain(); s.type = "square"; for (let i = 0; i < 14; i++) s.frequency.setValueAtTime(R(300, 2400), t + i * 0.04); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.setValueAtTime(0.35, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.58); s.connect(g).connect(ws); s.start(t); s.stop(t + 0.6);
      chirp(ac, o, t + 0.58, 1800, 2400, 0.08, 0.15, "square"); },
    gold: (ac, o, t) => { voice(ac, o, t, { pitch: [600, 1000, 1500, 2000], dur: 0.6, form: [[2000, 4, 1], [3000, 6, 0.5]], vib: [9, 40], amp: 0.6 }); [1319, 1568, 1976, 2637].forEach((f, i) => chirp(ac, o, t + 0.55 + i * 0.07, f, f, 0.3, 0.18, "triangle")); },
  };
  const LVL = { grum: 0.9, shriek: 0.8, squib: 0.9, bog: 0.85, nan: 0.85, glitch: 0.9, gold: 0.9 };
  function scream(ac, k, vol, dest) {
    const out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, vol)) * (LVL[k] || 0.8); out.connect(dest || ac.destination);
    const t = ac.currentTime + 0.01; splat(ac, out, t); (SCREAM[k] || SCREAM.grum)(ac, out, t + 0.05);
  }
  // Shared with visitors.js (holiday creatures plug into the same tables).
  return { TYPES, by, pick, face, scream, SCREAM, LVL, sx: { voice, chirp, noiseBuf, R } };
};
