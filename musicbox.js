/* Music box clicker (v131). Public-domain melodies, our own simple arrangements, synthesized live.
   Each press plays the next phrase (or the next note). No recordings, no lyrics. */
window.NMBox = function () {
  // [id, name, by, seasons, sec per beat, octave shift, phrases]. Notes: name+octave[:beats], r = rest.
  const T = [
    ["elise", "Für Elise", "Beethoven, 1810", ["any", "val", "win", "fall"], 0.42, 1,
      "e5:.25 d#5:.25 e5:.25 d#5:.25 e5:.25 b4:.25 d5:.25 c5:.25 a4:.75|c4:.25 e4:.25 a4:.25 b4:.75 e4:.25 g#4:.25 b4:.25 c5:.75|e4:.25 e5:.25 d#5:.25 e5:.25 d#5:.25 e5:.25 b4:.25 d5:.25 c5:.25 a4:.75|c4:.25 e4:.25 a4:.25 b4:.75 e4:.25 c5:.25 b4:.25 a4:1|b4:.25 c5:.25 d5:.25 e5:.75 g4:.25 f5:.25 e5:.25 d5:.75|f4:.25 e5:.25 d5:.25 c5:.75 e4:.25 d5:.25 c5:.25 b4:1"],
    ["ode", "Ode to Joy", "Beethoven, 1824", ["any", "ny"], 0.34, 1,
      "e4 e4 f4 g4 g4 f4 e4 d4|c4 c4 d4 e4 e4:1.5 d4:.5 d4:2|e4 e4 f4 g4 g4 f4 e4 d4|c4 c4 d4 e4 d4:1.5 c4:.5 c4:2|d4 d4 e4 c4 d4 e4:.5 f4:.5 e4 c4|d4 e4:.5 f4:.5 e4 d4 c4 d4 g3:2"],
    ["twinkle", "Twinkle, Twinkle", "French folk tune, 1761", ["any", "spr"], 0.36, 1,
      "c4 c4 g4 g4 a4 a4 g4:2|f4 f4 e4 e4 d4 d4 c4:2|g4 g4 f4 f4 e4 e4 d4:2|g4 g4 f4 f4 e4 e4 d4:2"],
    ["brahms", "Lullaby", "Brahms, 1868", ["any", "win", "val"], 0.36, 1,
      "e4:.5 e4:.5 g4:2|e4:.5 e4:.5 g4:2|e4:.5 g4:.5 c5 b4:1.5 a4:.5 a4 g4|d4:.5 e4:.5 f4 d4 d4:.5 e4:.5 f4:2|d4:.5 f4:.5 b4:.5 a4:.5 g4 b4 c5:2"],
    ["nacht", "Eine kleine Nachtmusik", "Mozart, 1787", ["any", "spr", "sum", "ny"], 0.3, 1,
      "g4 r:.5 d4:.5 g4 r:.5 d4:.5|g4:.5 d4:.5 g4:.5 b4:.5 d5:2|c5 r:.5 a4:.5 c5 r:.5 a4:.5|c5:.5 a4:.5 f#4:.5 a4:.5 d4:2"],
    ["mountain", "In the Hall of the Mountain King", "Grieg, 1875", ["hal"], 0.3, 1,
      "a3:.5 b3:.5 c4:.5 d4:.5 e4:.5 c4:.5 e4|d#4:.5 b3:.5 d#4 d4:.5 a#3:.5 d4|a3:.5 b3:.5 c4:.5 d4:.5 e4:.5 c4:.5 e4:.5 a4:.5|g4:.5 e4:.5 c4:.5 e4:.5 g4:2"],
    ["toccata", "Toccata and Fugue in D minor", "Bach, about 1704", ["hal"], 0.36, 1,
      "a4:.25 g4:.25 a4:2|g4:.25 f4:.25 e4:.25 d4:.25 c#4:.75 d4:2|a3:.25 g3:.25 a3:2|e3:.5 f3:.5 c#3:.5 d3:2|a2:.25 g2:.25 a2:2|g2:.25 f2:.25 e2:.25 d2:.25 c#2:.75 d2:2.5"],
    ["chopin", "Funeral March", "Chopin, 1839", ["hal"], 0.5, 1,
      "bb3 bb3:.75 bb3:.25 bb3:2|db4:.75 c4:.25 c4:.75 bb3:.25 bb3:.75 a3:.25 bb3:2"],
    ["swan", "Swan Lake", "Tchaikovsky, 1876", ["fall", "hal", "win"], 0.36, 0,
      "f#5:3|b4:.5 c#5:.5 d5:.5 e5:.5 f#5:1.5 d5:.5|f#5:1.5 d5:.5 f#5:1.5 b4:.5|d5:.5 b4:.5 g4:.5 d5:.5 b4:3"],
    ["green", "Greensleeves", "English folk tune, 1580", ["fall", "win", "val"], 0.32, 0,
      "a4 c5:2 d5 e5:1.5 f5:.5 e5|d5:2 b4 g4:1.5 a4:.5 b4|c5:2 a4 a4:1.5 g#4:.5 a4|b4:2 g#4 e4:2|a4 c5:2 d5 e5:1.5 f5:.5 e5|d5:2 b4 g4:1.5 a4:.5 b4|c5:1.5 b4:.5 a4 g#4:1.5 f#4:.5 g#4|a4:3"],
    ["jingle", "Jingle Bells", "Pierpont, 1857", ["xmas"], 0.26, 0,
      "e5 e5 e5:2|e5 e5 e5:2|e5 g5 c5 d5 e5:4|f5 f5 f5 f5 f5 e5 e5 e5|e5 d5 d5 e5 d5:2 g5:2|e5 e5 e5:2 e5 e5 e5:2|e5 g5 c5 d5 e5:4|f5 f5 f5 f5 f5 e5 e5 e5|g5 g5 f5 d5 c5:4"],
    ["wish", "We Wish You a Merry Christmas", "English carol", ["xmas"], 0.3, 0,
      "g4 c5 c5:.5 d5:.5 c5:.5 b4:.5|a4 a4 a4|d5 d5:.5 e5:.5 d5:.5 c5:.5 b4 g4 g4|e5 e5:.5 f5:.5 e5:.5 d5:.5 c5 a4|g4:.5 g4:.5 a4 d5 b4 c5:2"],
    ["deck", "Deck the Halls", "Welsh carol", ["xmas"], 0.3, 1,
      "g4:1.5 f4:.5 e4 d4 c4 d4 e4 c4|d4:.5 e4:.5 f4:.5 d4:.5 e4:1.5 d4:.5 c4 b3 c4:2|g4:1.5 f4:.5 e4 d4 c4 d4 e4 c4|d4:.5 e4:.5 f4:.5 d4:.5 e4:1.5 d4:.5 c4 b3 c4:2"],
    ["joy", "Joy to the World", "Handel tune, 1839", ["xmas"], 0.34, 1,
      "c5 b4:.75 a4:.25 g4:1.5 f4:.5 e4 d4 c4:1.5|g4:.5 a4:1.5 a4:.5 b4:1.5 b4:.5 c5:3|c5:.5 c5:.5 b4:.5 a4:.5 g4:.5 g4:.75 f4:.25 e4:.5|c5:.5 c5:.5 b4:.5 a4:.5 g4:.5 g4:.75 f4:.25 e4:.5"],
    ["silent", "Silent Night", "Gruber, 1818", ["xmas"], 0.22, 0,
      "g4:3 a4 g4:2 e4:6|g4:3 a4 g4:2 e4:6|d5:4 d5:2 b4:6|c5:4 c5:2 g4:6|a4:4 a4:2 c5:3 b4 a4:2|g4:3 a4 g4:2 e4:6|a4:4 a4:2 c5:3 b4 a4:2|g4:3 a4 g4:2 e4:6|d5:4 d5:2 f5:3 d5 b4:2|c5:6 e5:6|c5:3 g4 e4:2 g4:3 f4 d4:2|c4:9"],
    ["tree", "O Christmas Tree", "German carol", ["xmas"], 0.36, 1,
      "d4 g4:.75 g4:.25 g4:1.5|a4:.5 b4:.75 b4:.25 b4:1.5|b4:.5 a4:.5 b4:.5 c5 f#4 a4 g4:2"],
    ["carol", "Bell Carol (Shchedryk)", "Leontovych, 1916", ["xmas"], 0.3, 0,
      "bb4 a4:.5 bb4:.5 g4|bb4 a4:.5 bb4:.5 g4|bb4 a4:.5 bb4:.5 g4|bb4 a4:.5 bb4:.5 g4|d5 c5:.5 d5:.5 bb4|d5 c5:.5 d5:.5 bb4|g5 f5:.5 eb5:.5 d5 c5:.5 bb4:.5 a4 g4:2"],
    ["auld", "Auld Lang Syne", "Scottish tune, 1799", ["ny"], 0.36, 1,
      "c4 f4:1.5 e4:.5 f4 a4|g4:1.5 f4:.5 g4 a4|f4:1.5 f4:.5 a4 c5 d5:3|d5 c5:1.5 a4:.5 a4 f4|g4:1.5 f4:.5 g4 a4|f4:1.5 d4:.5 d4 c4 f4:3"],
    ["canon", "Canon in D", "Pachelbel, about 1690", ["val", "win", "spr", "fall"], 0.32, 1,
      "f#5:2 e5:2 d5:2 c#5:2|b4:2 a4:2 b4:2 c#5:2|d5 c#5 b4 a4 g4 f#4 g4 e4|d4:.5 f#4:.5 a4:.5 g4:.5 f#4:.5 d4:.5 f#4:.5 e4:.5 d4:.5 b3:.5 d4:.5 a4:.5 g4:.5 b4:.5 a4:.5 g4:.5"],
    ["morning", "Morning Mood", "Grieg, 1875", ["spr"], 0.3, 0,
      "g5 e5:.5 d5 c5:.5|d5 e5:.5 g5 e5:.5|d5 c5:.5 d5:.5 e5:.5 d5:.5|e5 g5:.5 e5 g5:.5|a5 e5:.5 a5 g5:.5|e5 d5:.5 c5:3"],
    ["spring", "Spring", "Vivaldi, 1725", ["spr"], 0.3, 0,
      "e5 g#5 g#5 g#5 f#5:.5 e5:.5 b5:2|b5:.5 a5:.5 g#5 g#5 g#5 f#5:.5 e5:.5 b5:2|b5:.5 a5:.5 g#5 a5:.5 b5:.5 a5 g#5 f#5:2"],
    ["enter", "The Entertainer", "Joplin, 1902", ["sum"], 0.34, 0,
      "d5:.25 d#5:.25 e5:.25 c6:.5 e5:.25 c6:.5 e5:.25 c6:1.5|c6:.25 d6:.25 d#6:.25 e6:.25 c6:.25 d6:.25 e6:.5 b5:.25 d6:.5 c6:1.5|d5:.25 d#5:.25 e5:.25 c6:.5 e5:.25 c6:.5 e5:.25 c6:1.5|a5:.25 g5:.25 f#5:.25 a5:.25 c6:.25 e6:.5 d6:.25 c6:.25 a5:.25 d6:1.5"],
    ["susanna", "Oh! Susanna", "Foster, 1848", ["sum"], 0.26, 1,
      "c4:.5 d4:.5 e4 g4 g4:1.5 a4:.5 g4 e4|c4:1.5 d4:.5 e4 e4 d4 c4 d4:2|c4:.5 d4:.5 e4 g4 g4:1.5 a4:.5 g4 e4|c4:1.5 d4:.5 e4 e4 d4 d4 c4:2"],
    ["yankee", "Yankee Doodle", "American folk tune", ["sum"], 0.26, 1,
      "c4 c4 d4 e4 c4 e4 d4 g3|c4 c4 d4 e4 c4:2 b3:2|c4 c4 d4 e4 f4 e4 d4 c4|b3 g3 a3 b3 c4:2 c4:2"],
  ];
  const SEAS = [["hal", "Halloween"], ["fall", "Fall"], ["xmas", "Christmas"], ["ny", "New Year"], ["val", "Valentine's"], ["win", "Winter"], ["spr", "Spring"], ["sum", "Summer"], ["any", "Anytime"]];
  const N = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
  const parse = (s, sh) => s.split("|").map((ph) => ph.trim().split(/\s+/).map((tok) => {
    const [n, d] = tok.split(":"), dur = d ? parseFloat(d) : 1;
    if (n === "r") return [null, dur];
    const m = /^([a-g])(#|b)?(\d)$/.exec(n); if (!m) throw new Error("bad note " + tok);
    return [12 * (+m[3] + 1 + sh) + N[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0), dur];
  }));
  const TUNES = T.map(([id, name, by, seas, beat, sh, src]) => ({ id, name, by, seas, beat, ph: parse(src, sh) }));
  const tune = (id) => TUNES.find((t) => t.id === id);
  function season(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    if (m === 10) return "hal";
    if (m === 12 && day >= 27 || m === 1 && day <= 7) return "ny";
    if (m === 12) return "xmas";
    if (m === 2 && day <= 14) return "val";
    if (m <= 2) return "win";
    if (m <= 5) return "spr";
    if (m <= 8) return "sum";
    return "fall";
  }
  const seasonName = (k) => SEAS.find((x) => x[0] === k)?.[1] || "";
  const seasonTunes = (k) => TUNES.filter((t) => t.seas.includes(k));
  // Where each press picks up. pos: tune id, phrase, note.
  const pos = { t: "", p: 0, n: 0, list: "" };
  let wave = null, waveAC = null, bus = null;
  function pulse(ac) { // 25% pulse wave: the chiptune part
    if (wave && waveAC === ac) return wave;
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25) * 0.9 ** k;
    wave = ac.createPeriodicWave(re, im); waveAC = ac; return wave;
  }
  function tone(ac, out, t, midi, beats, beat) {
    const f = 440 * 2 ** ((midi - 69) / 12), len = Math.min(1.4, Math.max(0.35, beats * beat * 1.6));
    const o = ac.createOscillator(), g = ac.createGain(); o.setPeriodicWave(pulse(ac)); o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = Math.min(9000, f * 6);
    o.connect(lp).connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
    const b = ac.createOscillator(), bg = ac.createGain(); b.type = "sine"; b.frequency.value = f * 2; // the music box tine
    bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.22, t + 0.002); bg.gain.exponentialRampToValueAtTime(0.0001, t + len * 0.5);
    b.connect(bg).connect(out); b.start(t); b.stop(t + len * 0.5 + 0.02);
  }
  // key: "box.season" or "box.<id>". mode: "phrase" or "note". Returns what played.
  function play(ac, key, vol, mode = "phrase", d = new Date()) {
    const id = key.slice(4), sk = season(d), list = id === "season" ? seasonTunes(sk).map((t) => t.id) : [id];
    if (!list.length || !tune(list[0])) return null;
    const lk = list.join(",");
    if (pos.list !== lk || !list.includes(pos.t)) { pos.list = lk; pos.t = list[0]; pos.p = 0; pos.n = 0; }
    let tu = tune(pos.t);
    if (pos.p >= tu.ph.length) { pos.t = list[(list.indexOf(pos.t) + 1) % list.length]; pos.p = 0; pos.n = 0; tu = tune(pos.t); }
    const t0 = ac.currentTime + 0.01, v = Math.max(0, Math.min(1, vol));
    if (mode !== "note" && bus) { const old = bus; try { old.gain.cancelScheduledValues(t0); old.gain.setValueAtTime(old.gain.value, t0); old.gain.linearRampToValueAtTime(0, t0 + 0.04); } catch (e) {} setTimeout(() => { try { old.disconnect(); } catch (e) {} }, 300); }
    bus = ac.createGain(); bus.gain.value = v * 1.4; bus.connect(ac.destination);
    const ph = tu.ph[pos.p], part = pos.p + 1;
    if (mode === "note") {
      while (pos.n < ph.length && ph[pos.n][0] == null) pos.n++;
      const nt = ph[pos.n]; if (nt) tone(ac, bus, t0, nt[0], Math.min(nt[1], 1), tu.beat);
      pos.n++; if (pos.n >= ph.length) { pos.p++; pos.n = 0; }
    } else {
      let t = t0; for (const [m, b] of ph) { if (m != null) tone(ac, bus, t, m, b, tu.beat); t += b * tu.beat; }
      pos.p++; pos.n = 0;
    }
    return { id: tu.id, name: tu.name, part, of: tu.ph.length, season: id === "season" ? sk : "" };
  }
  function next(key, d = new Date()) { // skip to the next tune in the season list
    const id = key.slice(4); if (id !== "season") { pos.p = 0; pos.n = 0; return; }
    const list = seasonTunes(season(d)).map((t) => t.id); const i = list.indexOf(pos.t);
    pos.list = list.join(","); pos.t = list[(i + 1) % list.length]; pos.p = 0; pos.n = 0; return tune(pos.t)?.name;
  }
  function stop() { if (bus) { try { bus.disconnect(); } catch (e) {} bus = null; } }
  return { TUNES, SEAS, season, seasonName, seasonTunes, tune, play, next, stop, pos };
};
