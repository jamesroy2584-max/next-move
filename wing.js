/* The Haunted Wing: a side mission for Bubble Crawl. Original spooky creatures, synthesized sounds, cartoon only.
   Wing-only monsters plus the Halloween visitors (who come out year-round in here). */
window.NMWing = function (GOB) {
  const { voice, chirp, noiseBuf, R } = GOB.sx;
  const SV = (inner) => `<svg viewBox="-6 -8 112 110" aria-hidden="true">${inner}</svg>`;
  const mouth = (cx, cy, rx, ry, c = "#3a0d1a") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  const glow = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.4}" fill="#fff" opacity=".8"/>`;
  // [key, name, skin, goo, blurb, weight (0 = never on normal sheets), season tag]
  const MON = [
    ["moth", "Mothwidow", "#8A7A9E", "#D9C7FF", "Eats sweaters. Has eaten yours. Not sorry.", 0, "wing"],
    ["doll", "Porcelain Peg", "#F3E3D8", "#FFB3C1", "A cracked doll that blinks one eye at a time. Nobody wound her up.", 0, "wing"],
    ["wraith", "Candlewraith", "#4E5A6E", "#7DFFC8", "A candle that went out and stayed out. Very bitter about it.", 0, "wing"],
    ["mirror", "Mirrorgrin", "#9FB4C8", "#C8F0FF", "Shows you, but grinning. You are not grinning.", 0, "wing"],
    ["butler", "The Hollow Butler", "#B8B6C8", "#9EF0FF", "Runs the Haunted Wing. Rings a bell nobody hears. Expects a tip.", 0, "wing"],
  ];
  const FACE = {
    moth: () => SV(`<path d="M46 50 Q10 10 0 30 Q-2 56 40 58Z M54 50 Q90 10 100 30 Q102 56 60 58Z" fill="#6E5F84" stroke="#4a3e5c" stroke-width="2"/><path d="M44 60 Q10 70 10 90 Q30 96 46 70Z M56 60 Q90 70 90 90 Q70 96 54 70Z" fill="#8A7A9E" stroke="#4a3e5c" stroke-width="2"/>${glow(20, 34, 6, "#D9C7FF")}${glow(80, 34, 6, "#D9C7FF")}<path d="M42 18 Q34 2 26 4 M58 18 Q66 2 74 4" fill="none" stroke="#3a3048" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="56" rx="13" ry="30" fill="#5A4C6E"/><circle cx="44" cy="40" r="5" fill="#E0303A"/><circle cx="56" cy="40" r="5" fill="#E0303A"/>${mouth(50, 56, 5, 6)}<path d="M40 70 h20 M41 78 h18" stroke="#3a3048" stroke-width="2.5"/>`),
    doll: () => SV(`<path d="M18 40 Q14 6 50 6 Q86 6 82 40 Q86 70 76 92 L66 60 Q50 52 34 60 L24 92 Q14 70 18 40Z" fill="#5A3A28"/><ellipse cx="50" cy="50" rx="28" ry="32" fill="#F3E3D8" stroke="#cdb8a8" stroke-width="2"/><path d="M58 22 L54 36 L62 44 L56 58" fill="none" stroke="#8a6a5a" stroke-width="1.8"/><ellipse cx="38" cy="46" rx="8" ry="9" fill="#fff" stroke="#3a2a2a" stroke-width="1.5"/><circle cx="38" cy="47" r="4.5" fill="#3A6EA8"/><circle cx="38" cy="47" r="2" fill="#111"/><path d="M54 46 Q62 42 70 46" fill="none" stroke="#3a2a2a" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="62" r="5" fill="#F4A6B8" opacity=".7"/><circle cx="68" cy="62" r="5" fill="#F4A6B8" opacity=".7"/><path d="M42 68 Q50 76 58 68" fill="#8a1f2e" stroke="#5a1520" stroke-width="2"/><path d="M30 18 Q50 10 70 18" fill="none" stroke="#E0607A" stroke-width="6" stroke-linecap="round"/>`),
    wraith: () => SV(`<path d="M50 -4 Q38 12 44 22 Q50 14 50 22 Q58 12 56 0 Q66 14 60 26" fill="#7DFFC8" opacity=".85"/><path d="M26 30 Q26 22 50 22 Q74 22 74 30 L78 96 Q66 88 60 98 Q54 88 50 98 Q44 88 38 98 Q32 88 22 96Z" fill="#4E5A6E" stroke="#2f3746" stroke-width="2"/><path d="M28 34 Q40 40 36 52 M72 34 Q60 42 66 54" fill="none" stroke="#D8E0EA" stroke-width="4" stroke-linecap="round" opacity=".7"/>${glow(39, 50, 7, "#7DFFC8")}${glow(61, 50, 7, "#7DFFC8")}${mouth(50, 72, 9, 12, "#111820")}`),
    mirror: () => SV(`<ellipse cx="50" cy="50" rx="40" ry="46" fill="#B08A3A" stroke="#7a5e22" stroke-width="2"/><circle cx="50" cy="2" r="6" fill="#B08A3A" stroke="#7a5e22" stroke-width="2"/><ellipse cx="50" cy="50" rx="32" ry="38" fill="#9FB4C8"/><path d="M28 24 L40 40 L34 58 M70 30 L60 46" fill="none" stroke="#e8f4ff" stroke-width="1.8"/><ellipse cx="37" cy="42" rx="7" ry="8" fill="#fff"/><ellipse cx="63" cy="42" rx="7" ry="8" fill="#fff"/><circle cx="37" cy="44" r="3.4" fill="#111"/><circle cx="63" cy="44" r="3.4" fill="#111"/><path d="M24 60 Q50 92 76 60 Q50 72 24 60Z" fill="#2a1520"/><path d="M28 62 l4 6 l4 -5 l4 6 l4 -6 l4 6 l4 -6 l4 6 l4 -5 l4 6 l4 -6" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`),
    butler: () => SV(`<rect x="30" y="-6" width="40" height="22" rx="2" fill="#1d1d24"/><rect x="20" y="14" width="60" height="6" rx="2" fill="#1d1d24"/><path d="M26 22 Q24 70 34 84 L66 84 Q76 70 74 22Z" fill="#B8B6C8" stroke="#8a889c" stroke-width="2"/><path d="M30 34 Q38 30 44 36 M70 34 Q62 30 56 36" stroke="#2a2a33" stroke-width="3" fill="none" stroke-linecap="round"/>${glow(38, 44, 6, "#9EF0FF")}${glow(62, 44, 6, "#9EF0FF")}<path d="M48 50 L46 62 L52 62" fill="none" stroke="#8a889c" stroke-width="2"/><path d="M40 70 Q50 66 60 70" fill="none" stroke="#2a2a33" stroke-width="3" stroke-linecap="round"/><path d="M18 84 L82 84 L92 104 L8 104Z" fill="#1d1d24"/><path d="M40 86 L50 92 L60 86 L60 98 L50 92 L40 98Z" fill="#E0303A" stroke="#8a1f27" stroke-width="1.5"/><path d="M50 84 L46 104 M50 84 L54 104" stroke="#f4f4f4" stroke-width="3"/>`),
  };
  function hiss(ac, o, t, dur, f, q, amp, type = "bandpass") {
    const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = noiseBuf(ac, dur + 0.05); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(amp, t + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(fl).connect(g).connect(o); n.start(t); n.stop(t + dur + 0.05);
  }
  const SND = {
    moth: (ac, o, t) => { for (let i = 0; i < 10; i++) hiss(ac, o, t + i * 0.05, 0.05, R(500, 900), 2, 0.35, "lowpass"); voice(ac, o, t + 0.5, { pitch: [700, 1100, 600], dur: 0.4, form: [[1100, 5, 1], [2200, 6, 0.4]], vib: [12, 40], amp: 0.6 }); },
    doll: (ac, o, t) => { [1568, 1319, 1175, 1047, 988].forEach((f, i) => chirp(ac, o, t + i * 0.16, f, f * 0.97, 0.22, 0.25, "triangle")); voice(ac, o, t + 0.85, { pitch: [600, 800, 300], dur: 0.45, form: [[1200, 5, 1], [2400, 6, 0.4]], vib: [7, 25], amp: 0.6 }); },
    wraith: (ac, o, t) => { hiss(ac, o, t, 0.5, 2500, 0.8, 0.3, "highpass"); voice(ac, o, t + 0.25, { wave: "triangle", pitch: [200, 330, 180], dur: 0.9, form: [[420, 3, 1], [800, 4, 0.4]], vib: [4, 18], att: 0.15, amp: 0.5 }); },
    mirror: (ac, o, t) => { [0, 0.06, 0.13].forEach((d) => chirp(ac, o, t + d, R(3000, 4200), R(1800, 2400), 0.18, 0.3, "sine")); voice(ac, o, t + 0.3, { pitch: [300, 520, 260, 480, 240], dur: 0.6, form: [[800, 5, 1], [1500, 6, 0.5]], amp: 0.8 }); },
    butler: (ac, o, t) => { [0, 0.5].forEach((d) => { chirp(ac, o, t + d, 2093, 2080, 0.6, 0.3, "sine"); chirp(ac, o, t + d, 5200, 5150, 0.3, 0.1, "sine"); }); voice(ac, o, t + 1.0, { pitch: [110, 95, 70], dur: 1.0, form: [[420, 4, 1], [800, 5, 0.6]], growl: 7, amp: 1.2, att: 0.08 }); },
  };
  // Rare surprise encounters (any floor, any mode). Weight 0: crawl.js places them on purpose.
  const RARE = [
    ["mimic", "Mimic Chest", "#9A6A3A", "#FFD95A", "A treasure chest with teeth. Bites, but pays out.", 0, "rare"],
    ["toad", "Wishing Toad", "#6FAF7A", "#B8FFCF", "Sits in one bubble a year. Grants small wishes. Mostly snacks.", 0, "rare"],
    ["hare", "Moon Hare", "#DDE3F0", "#F2E7A0", "Seen once a blue moon. Carries relics in its cheeks.", 0, "rare"],
  ];
  Object.assign(FACE, {
    mimic: () => SV(`<rect x="10" y="44" width="80" height="46" rx="6" fill="#9A6A3A" stroke="#5e3e1e" stroke-width="2.5"/><path d="M10 44 Q10 10 50 10 Q90 10 90 44Z" fill="#B07A44" stroke="#5e3e1e" stroke-width="2.5"/><path d="M14 44 h72" stroke="#F2C94C" stroke-width="5"/><rect x="44" y="38" width="12" height="16" rx="2" fill="#F2C94C" stroke="#8a6a1c" stroke-width="1.5"/><path d="M16 50 l6 10 l6 -10 l6 10 l6 -10 M60 50 l6 10 l6 -10 l6 10 l6 -10" fill="#fff" stroke="#ccc" stroke-width="1"/><path d="M40 60 Q50 76 60 60" fill="#e0607a"/>${glow(30, 28, 6, "#FFD95A")}${glow(70, 28, 6, "#FFD95A")}`),
    toad: () => SV(`<ellipse cx="50" cy="62" rx="40" ry="30" fill="#6FAF7A" stroke="#3f7a4a" stroke-width="2"/><circle cx="30" cy="34" r="14" fill="#6FAF7A" stroke="#3f7a4a" stroke-width="2"/><circle cx="70" cy="34" r="14" fill="#6FAF7A" stroke="#3f7a4a" stroke-width="2"/><circle cx="30" cy="34" r="8" fill="#fff"/><circle cx="70" cy="34" r="8" fill="#fff"/><circle cx="31" cy="35" r="4" fill="#1a1a1a"/><circle cx="69" cy="35" r="4" fill="#1a1a1a"/><path d="M26 66 Q50 80 74 66" fill="none" stroke="#2f5a36" stroke-width="3" stroke-linecap="round"/><path d="M38 14 L42 2 L46 12 L50 0 L54 12 L58 2 L62 14Z" fill="#F2C94C" stroke="#a8861c" stroke-width="1.5"/><circle cx="36" cy="58" r="3" fill="#4f8f5a"/><circle cx="64" cy="56" r="3" fill="#4f8f5a"/>`),
    hare: () => SV(`<ellipse cx="36" cy="16" rx="8" ry="24" fill="#DDE3F0" stroke="#aab2c4" stroke-width="2" transform="rotate(-10 36 16)"/><ellipse cx="64" cy="16" rx="8" ry="24" fill="#DDE3F0" stroke="#aab2c4" stroke-width="2" transform="rotate(10 64 16)"/><circle cx="50" cy="58" r="32" fill="#DDE3F0" stroke="#aab2c4" stroke-width="2"/><path d="M58 30 a9 9 0 1 0 7 14 a7 7 0 1 1 -7 -14Z" fill="#F2E7A0"/><ellipse cx="38" cy="54" rx="6" ry="7" fill="#2a2f4a"/><ellipse cx="62" cy="54" rx="6" ry="7" fill="#2a2f4a"/><circle cx="36" cy="52" r="2" fill="#fff"/><circle cx="60" cy="52" r="2" fill="#fff"/><path d="M46 66 L50 70 L54 66Z" fill="#F4A6B8"/><circle cx="30" cy="70" r="7" fill="#F4E8F0"/><circle cx="70" cy="70" r="7" fill="#F4E8F0"/>`),
  });
  Object.assign(SND, {
    mimic: (ac, o, t) => { [0, 0.12, 0.24].forEach((d) => chirp(ac, o, t + d, 160, 70, 0.1, 0.7, "square")); [1319, 1568, 2093].forEach((f, i) => chirp(ac, o, t + 0.45 + i * 0.07, f, f, 0.25, 0.25, "triangle")); },
    toad: (ac, o, t) => { [0, 0.3].forEach((d) => voice(ac, o, t + d, { pitch: [180, 140], dur: 0.22, form: [[400, 4, 1], [800, 5, 0.5]], growl: 40, amp: 0.9, att: 0.01 })); chirp(ac, o, t + 0.7, 1568, 2093, 0.3, 0.2, "triangle"); },
    hare: (ac, o, t) => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => chirp(ac, o, t + i * 0.09, f, f, 0.5, 0.18, "sine")); },
  });
  RARE.forEach((m) => GOB.by[m[0]] = m); GOB.RARE = RARE;
  MON.forEach((m) => GOB.by[m[0]] = m);
  Object.assign(GOB.SCREAM, SND); Object.assign(GOB.LVL, { moth: 0.85, doll: 0.8, wraith: 0.85, mirror: 0.85, butler: 0.8, mimic: 0.8, toad: 0.85, hare: 0.85 });
  const baseFace = GOB.face; GOB.face = (k) => (FACE[k] ? FACE[k]() : baseFace(k));
  // The wing's own picker: mostly wing monsters, plus Halloween visitors if they're loaded.
  const POOL = [["moth", 22], ["doll", 18], ["wraith", 20], ["mirror", 16], ["ghost", 10], ["skel", 8], ["pump", 6], ["bat", 6]].filter(([k]) => GOB.by[k]);
  GOB.wingPick = () => { const tot = POOL.reduce((a, p) => a + p[1], 0); let r = Math.random() * tot; for (const [k, w] of POOL) if ((r -= w) < 0) return k; return "moth"; };
  GOB.WING = MON;
};
