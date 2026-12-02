/* Bubble Crawl, pass 1 of perils (v144): stats, perils on the sheet, doors between floors, forge materials, and the forge.
   Same rules as the rest of the game: no timers, no reflex tests, every peril can be skipped, and nothing here knocks you
   out. The worst outcome is a little gold or a point or two of health, never below 1. Odds are always shown before you pick.
   Pictures are plain webp files in img/ (sc-* scenes, ic-* icons). Cards reuse the stairwell story box (#cr-ev). */
/* v147: mini boss keepsakes and a Bosses beaten list, locked doors (stat or material), four more perils (rope bridge,
   trapdoor, riddle statue, goblin bard), charms and relic polishing at the forge. Keepsakes, charms, and polish are kept forever. */
window.NMCrawlPk = function (C) {
  const { st, fmt, esc, $, $$, save, say, snd } = C;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pic = () => st().pic !== false;
  const art = (k) => (pic() && k ? `<img class="cr-ev-art" src="img/${k}.webp" alt="" decoding="async">` : "");
  const G = () => Math.max(3, Math.round(5 * 1.12 ** (C.curFl() - 1) * C.goldMul())); // a handful of gold for this floor

  // ---- Stats ----
  // [key, name, short, what it does]
  const STATS = [
    ["oo", "Oomph", "Hit harder", "+5% damage per point. Slams things shut."],
    ["hop", "Hop", "Jump and dodge", "Jumps and climbs. Dodges some goblin swings."],
    ["gr", "Grit", "Tougher", "+1 max health per point. Shrugs off traps."],
    ["sm", "Smarts", "Spot tricks", "Inspects chests, finds another way, sometimes saves a forge material."],
    ["hu", "Hunch", "Sense things", "Prays at shrines, reads sleeping beasts, finds more materials."],
    ["gab", "Gab", "Talk", "Bluffs, haggles, and talks beasts down. Cheaper merchant prices."],
  ];
  const SN = Object.fromEntries(STATS.map((s) => [s[0], s[1]]));
  const ic = (k, cls = "") => `<img class="cr-ic${cls}" src="img/ic-${k}.webp" alt="" aria-hidden="true">`;
  function ps() {
    const r = st();
    if (!r.ps) { r.ps = { lv: 1, xp: 0, pts: 2 + (r.best > 1 ? Math.min(10, Math.floor(r.best / 4)) : 0), s: {}, tu: {} }; }
    const p = r.ps; STATS.forEach(([k]) => { p.s[k] ??= 1; p.tu[k] ??= 0; }); return p;
  }
  const cap = () => 8 + 2 * (st().pr || 0);
  const sv = (k) => ps().s[k];
  const eff = (k) => { const v = sv(k); return v <= 10 ? v : 10 + (v - 10) * 0.5; }; // points past 10 count half
  const bn = (k) => eff(k) - 1;
  const need = (L) => Math.round(10 * 1.25 ** (L - 1));
  function xp(n) {
    const p = ps(); if (C.auto()) n *= 0.5; n *= C.difRw?.() || 1; p.xp += n; let up = 0;
    while (p.xp >= need(p.lv)) { p.xp -= need(p.lv); p.lv++; p.pts++; up++; }
    if (up) { snd("floor"); return ` Level ${p.lv}! +${up} stat point${up > 1 ? "s" : ""}. Tap the Level button to spend ${up > 1 ? "them" : "it"}.`; }
    return "";
  }
  // Training: using a stat in a check slowly raises it. Successes count double. Never while Auto-pop runs.
  function train(k, ok) {
    if (C.auto()) return ""; const p = ps(); p.tu[k] += ok ? 2 : 1;
    if (p.tu[k] < 12) return ""; p.tu[k] = 0;
    if (p.s[k] >= cap()) return ""; p.s[k]++; return ` ${SN[k]} went up from practice (now ${p.s[k]}).`;
  }
  const odds = (k, base = 0.45) => Math.max(0.1, Math.min(0.95, base + 0.07 * bn(k) - 0.04 * Math.floor((C.curFl() - 1) / 10)));
  const pct = (k, base) => Math.round(odds(k, base) * 100);
  const roll = (k, base) => Math.random() < odds(k, base);
  // effects other code asks for
  const dmgM = () => (1 + 0.05 * bn("oo")) * (1 + 0.08 * wL(st().eq)) * (ks("bramble") ? 1.05 : 1) * (chOn("locket") ? 1.05 : 1);
  const hpB = () => Math.round(bn("gr")) + (ks("beast") ? 2 : 0) + (chOn("pillow") ? 2 : 0);
  const dodge = () => Math.min(0.25, 0.025 * bn("hop")) + (ks("rattle") ? 0.03 : 0) + (chOn("moon") ? 0.02 : 0);
  const blockB = () => 0.015 * aL() + (ks("ladle") ? 0.02 : 0) + (chOn("moon") ? 0.03 : 0);
  const priceM = () => (1 - Math.min(0.3, 0.03 * bn("gab"))) * (ks("duchess") ? 0.9 : 1);
  const goldM = () => (chOn("bead") ? 1.05 : 1);
  const matM = () => (ks("wyrm") ? 1.1 : 1) * (chOn("magnet") ? 1.15 : 1); // more material drops from goblins
  // ---- v147 keepsakes: the first win against each mini boss. r.mbw = { key: wins }. Kept forever. ----
  const ks = (k) => (st().mbw?.[k] || 0) > 0;
  // ---- v147 charms: made once from materials, wear 2 at a time. Kept forever. r.chm = { own: {k:1}, on: [k] } ----
  const CH = [
    ["bead", "Glass Bead", "+5% gold", { gl: 15, sc: 2 }],
    ["locket", "Ember Locket", "+5% damage", { em: 3, sc: 4 }],
    ["pillow", "Tuft Pillow", "+2 max health", { tf: 3, gl: 8 }],
    ["magnet", "Scrap Magnet", "+15% materials from goblins", { sc: 6, gl: 10 }],
    ["moon", "Moon Charm", "+3% block, +2% dodge", { gm: 2, em: 2 }],
  ];
  const chm = () => { const r = st(); r.chm ??= { own: {}, on: [] }; return r.chm; };
  const chOn = (k) => (st().chm?.on || []).includes(k);

  // ---- Materials ----
  const MAT = [["gl", "Bubble Glass", "Common. From goblins."], ["sc", "Goblin Scrap", "Mini bosses, mimics, goblin camps."], ["em", "Wisp Ember", "Finished wisp trails."], ["gm", "Moon Gem", "Bosses, Moon Hares, deep floors."], ["tf", "Beast Tuft", "Sleeping beasts."]];
  const MN = Object.fromEntries(MAT.map((m) => [m[0], m[1]]));
  const mats = () => { const r = st(); r.mat ??= {}; MAT.forEach(([k]) => { r.mat[k] ??= 0; }); return r.mat; };
  // v146 tally: quiet counts for tuning odds and drops later. Shown (collapsed) at the bottom of Bag > Stats, with a Copy button.
  const tl = () => { const r = st(); r.tl ??= {}; const t = r.tl; t.p ??= {}; t.d ??= {}; t.m ??= {}; t.mb ??= [0, 0]; t.fg ??= 0; t.sx ??= 0; return t; };
  const tick = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
  function mat(k, n = 1) { if (n <= 0) return ""; mats()[k] += n; tick(tl().m, k, n); return ` +${n} ${MN[k]}.`; }
  // Kill drops. Hunch finds more. Auto-pop finds half as much glass.
  function onKill(f) {
    const r = st(), hu = (1 + 0.06 * bn("hu")) * matM(); let m = "";
    if (Math.random() < 0.3 * hu * (C.auto() ? 0.5 : 1)) m += mat("gl", 1);
    if (f.boss) m += mat("gm", 2) + mat("gl", 3);
    if (f.k === "hare") m += mat("gm", 1);
    if (f.k === "mimic") m += mat("sc", 1 + (f.pk ? 1 : 0));
    if (f.mb) { tl().mb[0]++; m += mat("sc", 2) + (f.beast ? mat("tf", 2) : "") + mbWin(f); }
    if (r.el === r.fl && Math.random() < 0.35 * hu) m += mat("sc", 1); // v148: camps were stingy with scrap
    else if (!f.boss && !f.mb && Math.random() < 0.04 * hu * (C.auto() ? 0.5 : 1)) m += mat("sc", 1); // v148: a little scrap from anyone
    if (!f.boss && C.curFl() >= 15 && Math.random() < 0.015 * hu) m += mat("gm", 1);
    return m + xp(f.boss ? 12 : f.mb ? 8 : f.k === "mimic" || f.k === "hare" || f.k === "toad" ? 3 : 1);
  }

  // ---- Forge: +1 to +10 on your equipped weapon and worn armor. Costs materials, never gold. ----
  const fg = () => { const r = st(); r.fg ??= { w: {}, a: 0 }; return r.fg; };
  const wL = (i) => fg().w[i] || 0;
  const aL = () => fg().a || 0;
  function cost(kind, L) {
    if (L < 3) return { gl: [3, 5, 8][L] };
    if (L < 6) return { gl: 10, sc: L - 2 };
    return { gm: L - 5, sc: 3, [kind === "w" ? "em" : "tf"]: L < 8 ? 1 : 2 };
  }
  const can = (c) => Object.entries(c).every(([k, n]) => mats()[k] >= n);
  // v153: quiet tag on the Shop button when a forge is affordable. The tally showed 58 glass sitting unused.
  const fgReady = () => { const r = st(); if (r.eq == null) return false; const w = wL(r.eq); if (w < 10 && can(cost("w", w))) return true; return !!C.arm() && aL() < 10 && can(cost("a", aL())); };
  const costHtml = (c) => Object.entries(c).map(([k, n]) => `<span class="cr-cost${mats()[k] >= n ? "" : " no"}">${ic(k)}${n} <span class="sm">${esc(MN[k])}</span> <span class="muted sm">(${fmt(mats()[k])})</span></span>`).join("");
  function forgeHtml() {
    const r = st(), w = C.wpn(), a = C.arm(), wl = wL(r.eq), al = aL();
    const row = (kind, name, L, eff2) => {
      if (L >= 10) return `<li><span class="cr-lv">+10</span><span><b>${esc(name)}</b><br><span class="sm">${eff2}. Fully forged.</span></span></li>`;
      const c = cost(kind, L), ok = can(c);
      const just = lastFg && lastFg.kind === kind && lastFg.to === L;
      return `<li class="${just ? "cr-fgj" : ""}"><span class="cr-lv${just ? " cr-fgb" : ""}">+${L}</span><span><b>${esc(name)}</b>${just ? ` <span class="cr-fgn">Forged! +${L - 1} → +${L}</span>` : ""}<br><span class="sm">${eff2}. Next: +${L + 1}.</span><span class="cr-costs">${costHtml(c)}</span></span><button class="btn ${ok ? "primary" : "ghost"} sm" data-pk="fg${kind}"${ok ? "" : " disabled"}>Forge</button></li>`;
    };
    return `<h3 class="cr-h" id="cr-fgh">Forge</h3>${fgBanner()}<p class="clk-note">Upgrades cost materials, not gold. Weapon: +8% damage per level. Armor: +1.5% block per level. Levels stay with that item and reset with a new dungeon.${bn("sm") > 0 ? ` Smarts: ${Math.round(4 * bn("sm"))}% chance to save a material.` : ""}</p>
      <ul class="cr-list">${row("w", w[0], wl, `+${wl * 8}% damage`)}${a ? row("a", a[0], al, `+${(al * 1.5).toFixed(1).replace(/\.0$/, "")}% block`) : `<li class="cr-un"><span class="cr-lv">-</span><span><b>No armor yet</b><br><span class="sm muted">Buy some in the Shop, then forge it.</span></span></li>`}</ul>
      ${tradeHtml()}${charmHtml()}${relHtml()}
      <p class="sm cr-mats">${MAT.map(([k, n]) => `<span title="${esc(n)}">${ic(k)}<b>${fmt(mats()[k])}</b></span>`).join("")}</p>`;
  }
  // ---- v149 scrap trade: spare Bubble Glass into Goblin Scrap, since scrap gates forge levels +3 and up ----
  const TR = 6;
  const tradeHtml = () => `<h3 class="cr-h">Scrap trade</h3><ul class="cr-list"><li><span class="cr-lv">${ic("sc")}</span><span><b>${TR} Bubble Glass → 1 Goblin Scrap</b><br><span class="sm muted">You have ${fmt(mats().gl)} glass, ${fmt(mats().sc)} scrap.</span></span><button class="btn ${mats().gl >= TR ? "primary" : "ghost"} sm" data-pk="trd"${mats().gl >= TR ? "" : " disabled"}>Trade</button></li></ul>`;
  function trade() { if (mats().gl < TR) return; mats().gl -= TR; mats().sc++; tick(tl(), "tr"); save(); snd("buy"); say(`Traded ${TR} Bubble Glass for 1 Goblin Scrap. You have ${fmt(mats().sc)} scrap.`); C.hud(); }
  // ---- v147 charms ----
  function charmHtml() {
    const c = chm(), n = c.on.length;
    return `<h3 class="cr-h" id="cr-chh">Charms <span class="muted sm">wearing ${n}/2</span></h3><p class="clk-note">Make each charm once. Wear any 2 and swap for free. Kept forever, even through a new dungeon.</p>
      <ul class="cr-list">${CH.map(([k, nm, d, co]) => { const own = c.own[k], on = c.on.includes(k), ok = can(co);
        if (own) return `<li class="${on ? "on" : ""}"><span class="cr-lv">${on ? "On" : "-"}</span><span><b>${esc(nm)}</b><br><span class="sm">${esc(d)}.</span></span>${on ? `<button class="btn ghost sm" data-pk="chx_${k}">Take off</button>` : `<button class="btn ${n < 2 ? "primary" : "ghost"} sm" data-pk="chw_${k}"${n < 2 ? "" : " disabled"}>Wear</button>`}</li>`;
        return `<li${lastCh === k ? ` class="cr-fgj"` : ""}><span class="cr-lv">-</span><span><b>${esc(nm)}</b><br><span class="sm">${esc(d)}.</span><span class="cr-costs">${costHtml(co)}</span></span><button class="btn ${ok ? "primary" : "ghost"} sm" data-pk="chm_${k}"${ok ? "" : " disabled"}>Make</button></li>`; }).join("")}</ul>${n >= 2 ? `<p class="sm muted">Both slots full. Take one off to wear another.</p>` : ""}`;
  }
  let lastCh = null;
  function charm(a, k) {
    const c = chm(), d = CH.find((x) => x[0] === k); if (!d) return;
    if (a === "m") { if (c.own[k] || !can(d[3])) return; for (const [m, n] of Object.entries(d[3])) mats()[m] -= n; c.own[k] = 1; if (c.on.length < 2) c.on.push(k); tick(tl(), "ch"); lastCh = k; snd("forge"); say(`${d[1]} made.${c.on.includes(k) ? " You're wearing it." : ""}`); }
    else if (a === "w") { if (!c.own[k] || c.on.includes(k) || c.on.length >= 2) return; c.on.push(k); snd("buy"); say(`Wearing the ${d[1]}: ${d[2]}.`); }
    else if (a === "x") { c.on = c.on.filter((x) => x !== k); snd("buy"); say(`Took off the ${d[1]}.`); }
    const r = st(); r.hp = Math.min(C.maxHp(), C.hpNow()); save(); C.hud();
  }
  // ---- v147 relic polishing: Moon Gems and Wisp Embers raise a relic you own, +2% damage and gold per level, up to 3. Kept forever. ----
  const rup = () => { const r = st(); r.rup ??= {}; return r.rup; };
  const rupCost = (L) => ({ gm: 2 * (L + 1), em: L + 1 });
  const relB = () => { const r = st(); return 0.02 * Object.entries(r.rup || {}).reduce((a, [k, L]) => a + (r.rel?.[k] ? L : 0), 0); };
  function relHtml() {
    const r = st(), R = (C.rel?.() || []).filter(([k]) => r.rel?.[k]);
    if (!R.length) return `<h3 class="cr-h">Relic polishing</h3><p class="clk-note">Find a relic first. Then Moon Gems polish it for more damage and gold.</p>`;
    return `<h3 class="cr-h">Relic polishing</h3><p class="clk-note">Moon Gems and Wisp Embers polish a relic: +2% damage and gold per level, up to 3. Kept forever.</p><ul class="cr-list">${R.map(([k, nm]) => { const L = rup()[k] || 0;
      if (L >= 3) return `<li><span class="cr-lv">+3</span><span><b>${esc(nm)}</b><br><span class="sm">+${4 + 2 * L}% damage and gold. Fully polished.</span></span></li>`;
      const co = rupCost(L), ok = can(co);
      return `<li class="${lastRu === k ? "cr-fgj" : ""}"><span class="cr-lv${lastRu === k ? " cr-fgb" : ""}">+${L}</span><span><b>${esc(nm)}</b><br><span class="sm">+${4 + 2 * L}% now. Next: +${6 + 2 * L}%.</span><span class="cr-costs">${costHtml(co)}</span></span><button class="btn ${ok ? "primary" : "ghost"} sm" data-pk="ru_${k}"${ok ? "" : " disabled"}>Polish</button></li>`; }).join("")}</ul>`;
  }
  let lastRu = null;
  function polish(k) {
    const r = st(), L = rup()[k] || 0, t = (C.rel?.() || []).find((x) => x[0] === k); if (!t || !r.rel?.[k] || L >= 3) return; const co = rupCost(L); if (!can(co)) return;
    for (const [m, n] of Object.entries(co)) mats()[m] -= n; rup()[k] = L + 1; tick(tl(), "ru"); lastRu = k; save(); snd("forge"); say(`${t[1]} polished to +${L + 1}. +${6 + 2 * L}% damage and gold from it now.`); C.hud();
  }
  // v145: the last forge result, shown as a banner at the top of the forge until the next forge or the next floor.
  let lastFg = null;
  const effOf = (kind, L) => (kind === "w" ? `+${L * 8}% damage` : `+${(L * 1.5).toFixed(1).replace(/\.0$/, "")}% block`);
  function fgBanner() {
    if (!lastFg) return ""; const f = lastFg;
    return `<div class="cr-fgd" role="status">${pic() ? `<img class="cr-ev-art" src="img/sc-forge.webp" alt="">` : ""}<p class="cr-fgd-t"><b>Forged!</b> ${esc(f.name)} <span class="cr-fgd-l">+${f.from}</span> → <span class="cr-fgd-l on">+${f.to}</span></p><p class="sm">${esc(effOf(f.kind, f.from))} → <b>${esc(effOf(f.kind, f.to))}</b>.${esc(f.saved)}</p></div>`;
  }
  function forge(kind) {
    const r = st(), L = kind === "w" ? wL(r.eq) : aL(); if (L >= 10 || (kind === "a" && !C.arm())) return;
    const c = cost(kind, L); if (!can(c)) return; let saved = "";
    for (const [k, n] of Object.entries(c)) mats()[k] -= n;
    if (Math.random() < 0.04 * bn("sm")) { const k = pick(Object.keys(c)); mats()[k]++; saved = ` Smarts saved 1 ${MN[k]}.`; }
    if (kind === "w") fg().w[r.eq] = L + 1; else fg().a = L + 1;
    tl().fg++; const nm = kind === "w" ? C.wpn()[0] : C.arm()[0]; lastFg = { kind, name: nm, from: L, to: L + 1, saved };
    save(); snd("forge"); say(`${nm} forged to +${L + 1}.${saved}`); C.hud();
  }

  // ---- Doors between floors ----
  const DOOR = {
    // [name, short description, picture, one-word tag for the doors-ahead line]
    plain: ["Stairs", "Next floor.", "sc-doors", "Stairs"],
    treasure: ["Treasure", "A safe chest.", "sc-treasure", "Chest"],
    elite: ["Goblin camp", "Tough goblins, 2x gold.", "sc-elite", "Camp"],
    rest: ["Campfire", "Heal + a snack.", "sc-camp", "Fire"],
    merchant: ["Merchant", "Shop and forge.", "sc-merchant", "Cart"],
    bounty: ["Bounty board", "Bounties count 2x.", "sc-bounty", "Bounty"],
    mystery: ["Strange stairs", "A story or a peril.", "sc-mystery", "???"],
    portal: ["Portal", "New dungeon.", "sc-portal", "Portal"],
    // v152: a second way into the Haunted Wing. The Bag button still works.
    haunt: ["Haunted stairway", "Into the Haunted Wing.", "sc-haunt", "Haunted"],
    // v160: wings that come and go (wings2.js) are added by syncW2() from the wing list
    // v147 locked doors: need a stat (or, for the vault, materials). Floor 5 and deeper.
    vault: ["Locked vault", "2 treasures + gold.", "sc-vault", "Vault"],
    rubble: ["Rubble", "Shove through, skip a floor.", "sc-rubble", "Rubble"],
    ledge: ["High ledge", "Ember + gold.", "sc-ledge", "Ledge"],
    grotto: ["Hidden grotto", "Heal, blessing, tuft.", "sc-grotto", "Grotto"],
  };
  const LOCK = { vault: ["sm", 4, { sc: 2 }], rubble: ["oo", 4], ledge: ["hop", 4], grotto: ["hu", 4] };
  // How a locked door opens right now: "stat", "mat", or null (locked).
  const lockOk = (k) => { const L = LOCK[k]; if (!L) return "stat"; if (sv(L[0]) >= L[1]) return "stat"; if (L[2] && can(L[2])) return "mat"; return null; };
  const lockTxt = (k) => { const L = LOCK[k], v = sv(L[0]), how = lockOk(k);
    if (how === "stat") return `${SN[L[0]]} ${L[1]}+`; if (how === "mat") return `Uses ${Object.entries(L[2]).map(([m, n]) => `${n} ${MN[m]}`).join(", ")}`;
    return `Needs ${SN[L[0]]} ${L[1]} (you have ${v})${L[2] ? ` or ${Object.entries(L[2]).map(([m, n]) => `${n} ${MN[m]}`).join(", ")}` : ""}`; };
  const DW = { plain: 3, treasure: 2, elite: 2, rest: 2, merchant: 2, bounty: 1.5, mystery: 2, portal: 1, haunt: 1, vault: 1, rubble: 1, ledge: 1, grotto: 1 };
  // v160: one door per side wing. Pop-ups are rare; a holiday wing's door is common while its holiday is on.
  function syncW2() { for (const w of C.w2?.()?.W || []) { DOOR["w2_" + w.id] = w.door; DW["w2_" + w.id] = w.season ? 1.5 : 0.35; } }
  // v161: Halloween boost. All of October (and the Halloween visitor window), the Haunted Wing door shows up about 3x as often.
  const hauntW = () => (new Date().getMonth() === 9 || C.w2?.()?.season?.() === "halloween" ? 3 : 1);
  function rollDoors() { syncW2(); DW.haunt = hauntW();
    const ks = Object.keys(DW).filter((k) => (k !== "portal" || C.canP()) && (k !== "haunt" || (C.wingOpen?.() && !C.inW())) && (!k.startsWith("w2_") || (C.wingOpen?.() && !C.inW() && !!C.w2?.()?.avail().some((w) => "w2_" + w.id === k))) && (!LOCK[k] || st().fl >= 4)), out = [];
    while (out.length < 3) { const left = ks.filter((k) => !out.includes(k)), tot = left.reduce((a, k) => a + DW[k], 0); let x = Math.random() * tot;
      for (const k of left) if ((x -= DW[k]) < 0) { out.push(k); break; } }
    return out;
  }
  const doorsOn = () => st().drs !== false;
  const w2ok = (k) => !k.startsWith("w2_") || (!!DOOR[k] && !!C.w2?.()?.avail().some((w) => "w2_" + w.id === k)); // a queued holiday door goes stale when the holiday ends
  const dq = () => { const r = st(); syncW2(); if (Array.isArray(r.dq)) r.dq = r.dq.map((set) => (Array.isArray(set) && set.every(w2ok) ? set : rollDoors())); if (!Array.isArray(r.dq) || r.dq.length < 2) { r.dq = Array.isArray(r.dq) ? r.dq : []; while (r.dq.length < 2) r.dq.push(rollDoors()); } return r.dq; };
  // Called after a floor clears and the next sheet is ready, when no stairwell story showed up.
  function afterFloor() {
    const r = st(); if (!doorsOn() || C.auto() || C.inW() || C.isBossFl() || r.pk) return false;
    const q = dq(); let set = q.shift(); q.push(rollDoors());
    if ((r.fl + 1) % 10 === 0) set = set.map((k) => (k === "rubble" ? (set.includes("plain") ? "rest" : "plain") : k)).filter((k, i, a) => a.indexOf(k) === i); // no skipping onto a boss floor
    r.pk = { t: "door", set }; save(); render(); return true;
  }
  // Route strip under the banner: which doors are coming, so you can plan a little.
  function strip() {
    syncW2(); const r = st(); if (!r.on || !doorsOn() || C.inW() || C.auto()) return "";
    const nextBoss = (r.fl + 1) % 10 === 0;
    const th = (set) => set.map((k) => esc(DOOR[k][3])).join(" · ");
    const names = (set) => set.map((k) => DOOR[k][0]).join(", ");
    if (nextBoss) return `<p class="cr-route"><span class="sm">Next: boss floor. No doors, just stairs.</span></p>`;
    const q = dq();
    return `<p class="cr-route" aria-label="Doors after this floor: ${esc(names(q[0]))}. After that: ${esc(names(q[1]))}."><span class="sm muted">Next doors</span><span class="sm cr-rt">${th(q[0])}</span><span class="sm muted cr-rt dim">then ${th(q[1])}</span></p>`;
  }
  function door(k) {
    const r = st(), prev = r.pk; r.pk = null; if (LOCK[k] && !lockOk(k)) { r.pk = prev; return; } tick(tl().d, k);
    if (k === "treasure") { place("chest", true); save(); return `Floor ${r.fl}. Treasure room: a safe chest is on the sheet. Pop the bubble with the chest in it.`; }
    if (k === "elite") { r.el = r.fl; C.addGob(2); save(); return `Floor ${r.fl}. Goblin camp: tougher goblins, double gold, and they carry scrap.`; }
    if (k === "rest") { r.hp = C.maxHp(); r.fsn = Math.min(3, (r.fsn || 0) + 1); r.pk = { t: "msg", art: "sc-camp", kind: "Door", title: "Campfire", res: "You sit by the fire a while. Health full, and a snack saved for later." }; save(); return; }
    if (k === "merchant") { r.pk = { t: "shop" }; save(); return; }
    if (k === "bounty") { r.bd = r.fl; save(); return `Floor ${r.fl}. Bounty board: everything on this floor counts double toward your bounties.`; }
    if (k === "mystery") { save(); if (Math.random() < 0.5 && C.forceStory?.()) return; place(pick(okPerils()), false); return `Floor ${r.fl}. Strange stairs. Something odd is on this sheet: look for the bubble with a picture in it.`; }
    if (k === "portal") { save(); setTimeout(() => C.panel("pr"), 0); return "The portal hums. New dungeon explains what you keep and what resets."; }
    if (k === "haunt") { save(); setTimeout(() => C.wing?.(), 0); return "The stairs creak."; }
    if (k.startsWith("w2_")) { save(); setTimeout(() => C.wing?.(k.slice(3)), 0); return "The door swings open."; }
    if (LOCK[k]) {
      const how = lockOk(k), L = LOCK[k];
      if (how === "mat") for (const [m, n] of Object.entries(L[2])) mats()[m] -= n;
      const pre = how === "mat" ? "You pick the lock with bent scrap. Click." : "", tr = how === "stat" ? train(L[0], true) : "";
      const card = (title, res) => { r.pk = { t: "msg", art: DOOR[k][2], kind: "Locked door", title, res: `${pre} ${res}${tr}${xp(3)}`.replace(/\s+/g, " ").trim() }; save(); };
      if (k === "vault") return card("Locked vault", `${how === "stat" ? "You work out the combination from the scratches on the lid." : ""} Inside: ${C.giveTri()} ${C.giveTri()}${gold(4 * G())}`);
      if (k === "rubble") { r.lad = r.fl; return card("Rubble", `You shove the boxes aside. A shortcut: when this floor clears, you skip the next one.${mat("gl", 2)}`); }
      if (k === "ledge") return card("High ledge", `One careful step at a time. The lantern at the end holds a live ember.${mat("em", 1)}${gold(3 * G())}`);
      if (k === "grotto") { r.hp = C.maxHp(); return card("Hidden grotto", `A quiet pool. You sit a while. Health full.${buff(pick(["dmg", "gold", "tri", "weak"]))}${mat("tf", 1)}`); }
    }
    save(); return "";
  }

  // ---- Perils on the sheet ----
  const PER = {
    ladder: ["Rickety ladder", "sc-ladder"], hole: ["A hole", "sc-hole"], beast: ["Sleeping beast", "sc-beast"],
    chest: ["A lone chest", "sc-chest"], mb: ["Wandering mini boss", "sc-miniboss"], shrine: ["Tiny shrine", "sc-shrine"],
    bridge: ["Rope bridge", "sc-bridge"], trap: ["Trapdoor", "sc-trapdoor"], statue: ["Riddle statue", "sc-statue-owl"], bard: ["Goblin bard", "sc-bard"],
  };
  // v147 riddle statue: [question, answer, two wrong answers]
  const SRID = [
    ["What has one eye but can't see?", "A needle", ["A pirate", "A potato"]],
    ["What can you catch but not throw?", "A cold", ["A ball", "A fish"]],
    ["What goes up but never comes down?", "Your age", ["A balloon", "A goblin"]],
    ["What has many teeth but can't bite?", "A comb", ["A mimic", "A zipper"]],
    ["What runs but never walks?", "Water", ["A goblin late for lunch", "A clock"]],
    ["What has a thumb and four fingers but isn't alive?", "A glove", ["A statue", "A rake"]],
  ];
  // v147: each one drops a keepsake the first time (a small forever perk), and its favorite material after that.
  const MB = [
    { k: "ladle", name: "Sir Ladle", base: "grum", art: "sc-miniboss", min: 3, text: "Sir Ladle, a wandering knight in a saucepan helmet, blocks the way and raises his spoon.",
      line: "\"Well fought. A knight knows when he's been out-spooned.\" He bows, and his helmet falls off.", ks: ["Saucepan Helm", "+2% block"], rep: ["sc", 1] },
    { k: "duchess", name: "The Dust Duchess", base: "nan", art: "sc-mb2", min: 3, text: "The Dust Duchess sweeps in, feather duster high. \"Kneel, or duel.\"",
      line: "\"Hmph. You may keep your dust.\" She hands you her duster like it's a knighthood.", ks: ["Golden Duster", "10% off at Mossbottom's cart"], rep: ["gl", 3] },
    { k: "bramble", name: "Bramblejaw", base: "bog", art: "sc-mb3", min: 3, text: "Bramblejaw bounces on his toes inside a ring of string. \"Spar? Winner gets the good stuff.\"",
      line: "\"Ha! Good spar. Same time next week?\" He tosses you his tape.", ks: ["Sparring Tape", "+5% damage"], rep: ["em", 1] },
    { k: "rattle", name: "Old Rattlecan", base: "glitch", art: "sc-mb4", min: 10, text: "Old Rattlecan clanks out of a side hall in tin-can armor, colander helmet bobbing on a spring. He points a whisk at you.",
      line: "Old Rattlecan sits down with a long clank. \"Fair. My knees were going anyway.\" He unscrews the spring from his helmet and hands it over.", ks: ["Rattlecan Spring", "+3% dodge"], rep: ["sc", 2] },
    { k: "wyrm", name: "The Tape Wyrm", base: "shriek", art: "sc-mb5", min: 20, text: "The Tape Wyrm uncoils from a hoard of tape rolls, button eyes narrowing. \"Everything sticks to me eventually. Including you.\"",
      line: "The Tape Wyrm curls up around its tape roll and sulks. \"Take a scale. Things stick to it. You'll see.\"", ks: ["Sticky Scale", "+10% materials from goblins"], rep: ["gm", 1] },
  ];
  const BEAST = { k: "beast", name: "The Grumpy Beast", art: "sc-beast-awake", line: "The beast flops onto its coins, sighs, and goes back to sleep. You won, apparently. It leaves its blanket out for you.", ks: ["Beast's Blanket", "+2 max health"], rep: ["tf", 1] };
  const MBS = [...MB, BEAST], mbBy = Object.fromEntries(MBS.map((m) => [m.k, m]));
  const mbN = () => MBS.filter((m) => ks(m.k)).length;
  // Called from onKill. First win: keepsake. Later wins: its favorite material.
  function mbWin(f) {
    const m = mbBy[f.mk]; if (!m) return ""; const r = st(); r.mbw ??= {}; const first = !r.mbw[m.k]; r.mbw[m.k] = (r.mbw[m.k] || 0) + 1; tick(tl().mk ??= {}, m.k);
    if (first) { mbJust = { k: m.k, first: true }; if (m.k === "beast") r.hp = Math.min(C.maxHp(), C.hpNow() + 2); return ` Keepsake: ${m.ks[0]} (${m.ks[1]}, forever).`; }
    mbJust = { k: m.k, first: false }; return mat(m.rep[0], m.rep[1]);
  }
  let mbJust = null;
  // After the kill message is built: show the boss's parting line on a card. The floor waits for Onward.
  function mbCard(f, msg) {
    if (!f.mb || !mbJust || C.auto()) { mbJust = null; return; } const m = mbBy[mbJust.k], first = mbJust.first; mbJust = null;
    const r = st(); r.pk = { t: "msg", art: m.art, kind: first ? "Mini boss beaten" : `Mini boss beaten (${r.mbw[m.k]}x)`, title: m.name, res: m.line, sub: msg.replace(/ Keepsake: .*?, forever\)\./, ""), ks: first ? m.ks : null }; save();
    setTimeout(() => { if (st().pk?.t === "msg" && st().pk.title === m.name) render(); }, 450);
  }
  function mbHtml() {
    return `<h3 class="cr-h">Mini bosses <span class="muted sm">${mbN()}/${MBS.length}</span></h3><p class="clk-note">They wander onto the sheet as perils. Beat each one once for a keepsake: a small perk, kept forever.</p><ul class="cr-list cr-mbl">${MBS.map((m) => { const w = st().mbw?.[m.k] || 0;
      return w ? `<li>${pic() ? `<img class="cr-mbt" src="img/${m.art}.webp" alt="">` : ""}<span><b>${esc(m.name)}</b> <span class="muted sm">beaten ${w}x</span><br><span class="sm">${esc(m.ks[0])}: ${esc(m.ks[1])}</span></span></li>`
        : `<li class="cr-un"><span class="cr-mbt q">?</span><span><b>???</b><br><span class="sm muted">${m.k === "beast" ? "Sleeps on coins. Wake it up." : `Wanders floor ${m.min} and deeper.`}</span></span></li>`; }).join("")}</ul>`;
  }
  const perilsOn = () => st().pks !== false;
  let pkB = null; // { i, k, safe } the one peril bubble on this sheet
  function okPerils() {
    const r = st(), L = ["hole", "hole", "beast", "chest", "shrine", "bridge", "statue", "bard"];
    if ((r.fl + 1) % 10 !== 0) L.push("ladder", "ladder", "trap");
    if (r.fl >= 3) L.push("mb", "mb", "mb"); // v149: about 1 peril in 5 is a mini boss (was 1 in 13)
    return L;
  }
  function paint() {
    $$("#bw-grid .bw-b.pk").forEach((b) => { b.classList.remove("pk"); b.querySelector(".cr-pk")?.remove(); });
    if (!pkB) return; const b = $(`#bw-grid [data-bw="${pkB.i}"]`); if (!b || b.classList.contains("pp")) { pkB = null; return; }
    b.classList.add("pk"); b.insertAdjacentHTML("beforeend", `<span class="cr-pk" style="background-image:url(img/${PER[pkB.k][1]}.webp)" aria-hidden="true"></span>`);
    b.setAttribute("aria-label", `Peril bubble: ${PER[pkB.k][0]}. Pop it to take a look.`);
  }
  function place(k, safe) {
    const fr = C.free(); if (!fr.length) return false;
    pkB = { i: pick(fr), k, safe: !!safe }; paint(); return true;
  }
  // New sheet: maybe one peril. Never on boss floors, in the Wing, or while Auto-pop runs.
  function onSheet() {
    pkB = null; lastFg = lastCh = lastRu = null; const r = st();
    if (!perilsOn() || C.auto() || C.inW() || C.isBossFl() || !r.on) return;
    if (Math.random() < 0.3) place(pick(okPerils()), false);
  }
  const at = () => pkB?.i;
  // A regular pop landed. True if it was the peril bubble.
  function popped(b, from) {
    if (!pkB || +b.dataset.bw !== pkB.i) return false;
    const k = pkB.k, safe = pkB.safe; b.querySelector(".cr-pk")?.remove(); b.classList.remove("pk"); pkB = null;
    if (from === "auto") { say(`Auto-pop took the safe way around the ${PER[k][0].toLowerCase()}.`); return true; }
    if (from) return true; // a pet or splash popped it: it's gone, no harm
    const r = st(); r.pk = { t: "peril", k, sc: k === "chest" ? "chest" : k, b: +b.dataset.bw, safe };
    if (k === "mb") { const ok = MB.map((m, j) => j).filter((j) => MB[j].min <= C.curFl()), nw = ok.filter((j) => !ks(MB[j].k)); r.pk.m = pick(nw.length && Math.random() < 0.6 ? nw : ok); } // new faces come first
    if (k === "chest") r.pk.mim = !safe && Math.random() < 0.3;
    if (k === "statue") Object.assign(r.pk, { ri: Math.floor(Math.random() * SRID.length), ord: [0, 1, 2].sort(() => Math.random() - 0.5) });
    save(); render(); return true;
  }

  // ---- outcome helpers ----
  const hurt = (n) => { const r = st(), h = C.hpNow(), d = Math.min(n, h - 1); if (d <= 0) return " No harm done."; r.hp = h - d; return ` -${d} health.`; };
  const gold = (n) => { const r = st(); n = Math.round(n); if (n < 0) n = -Math.min(r.gold, -n); r.gold += n; return n ? (n > 0 ? ` +${fmt(n)} gold.` : ` -${fmt(-n)} gold.`) : ""; };
  const BUFF = { dmg: "Pumped: +50% damage this floor.", gold: "Lucky: +50% gold this floor.", tri: "Sharp-eyed: more treasure this floor.", weak: "Hawk-eyed: more weak spots this floor." };
  const buff = (k) => { const r = st(); r.bf = { k, fl: r.fl }; return " " + BUFF[k]; };
  const ck = (k, label, base) => `${label} (${SN[k]} ${sv(k)}): ${pct(k, base)}%`;
  const gate = (k, n, label, fn) => [sv(k) >= n ? `${label} (${SN[k]} ${n}+)` : `${label} (needs ${SN[k]} ${n}, you have ${sv(k)})`, fn, sv(k) < n];
  const done = (t) => ({ t });
  const peril = () => { C.bEv("peril"); };
  // Each scene: art, title, text, and options [label, fn -> {t} or {next}, disabled]
  function scene(p) {
    const r = st(), mb = MB[p.m || 0];
    const S = {
      ladder: () => ["sc-ladder", "Rickety ladder", "A ladder made of popsicle sticks and hope leads down through the floor. It would skip the next floor. It creaks when you look at it.", [
        [ck("hop", "Climb down", 0.5), () => { peril(); if (roll("hop", 0.5)) { r.lad = r.fl; return done("You make it down, every rung complaining. When this floor clears, you skip the next one." + mat("gl", 1) + train("hop", true) + xp(3)); } return done("A rung snaps and you slide back up." + hurt(1) + gold(-G()) + train("hop", false)); }],
        gate("sm", 3, "Wedge it steady first", () => { peril(); r.lad = r.fl; return done("You wedge the feet with a bottle cap. Solid. When this floor clears, you skip the next one." + train("sm", true) + xp(3)); }),
        ["Leave it", () => done("You leave the ladder for someone braver. Or lighter.")]]],
      hole: () => ["sc-hole", "A hole", "A gap in the bubble floor, a short hop across. A little pouch sits on the far side.", [
        [ck("hop", "Jump it"), () => { peril(); if (roll("hop")) { C.bEv("jump"); return done("You land it. The pouch is yours." + gold(3 * G()) + mat("gl", 2) + train("hop", true) + xp(3)); } return done("You land short and climb out the hard way." + hurt(1) + train("hop", false)); }],
        gate("sm", 4, "Toss a rope across", () => { peril(); C.bEv("jump"); return done("You loop a rope over the pouch and reel it in. Easy." + gold(2 * G()) + mat("gl", 1) + train("sm", true) + xp(2)); }),
        ["Go around", () => done("You take the long way. Nothing lost.")]]],
      beast: () => ["sc-beast", "Sleeping beast", "A huge furry beast snores on a pile of coins. One tuft of that fur would make great armor padding.", [
        [ck("hop", "Pick its pocket", 0.4), () => { peril(); if (roll("hop", 0.4)) { C.bEv("pick"); return done("Light fingers. It doesn't even twitch." + mat("tf", 1 + (Math.random() < 0.4 ? 1 : 0)) + gold(2 * G()) + train("hop", true) + xp(4)); } return { next: "awake", t: "A coin clinks. One eye opens." + train("hop", false) }; }],
        gate("hu", 4, "Read its dreams first", () => { peril(); C.bEv("pick"); return done("It's dreaming about snacks. You wait for the big snore, then take a tuft." + mat("tf", 1) + train("hu", true) + xp(3)); }),
        ["Sneak past", () => done("You tiptoe by. It keeps snoring. Probably for the best.")]]],
      awake: () => ["sc-beast-awake", "It's awake", "The beast sits up on its coins and stares at you, very unimpressed.", [
        [ck("gab", "Talk it down", 0.45), () => { if (roll("gab", 0.45)) return done("You compliment its coin pile. It yawns, decides you're fine, and sheds a tuft." + mat("tf", 1) + train("gab", true) + xp(3)); return done("It does not care for your tone, and swipes your coin purse." + gold(-Math.max(G(), Math.round(st().gold * 0.1))) + train("gab", false)); }],
        ["Fight it", () => { C.spawnFoe(p.b, { k: "grum", name: "The Grumpy Beast", mult: 4, mb: true, beast: true, mk: "beast" }); return done(`It rolls off the coins and squares up. It's on the sheet now: tap it to fight. Win for Beast Tufts and Goblin Scrap${ks("beast") ? "" : ", plus a keepsake"}. Lose and you just back off with less gold.`); }],
        ["Back away slowly", () => done("You back away. It keeps a few coins as rent." + gold(-G()))]]],
      chest: () => ["sc-chest", "A lone chest", "A chest sits on the bubbles, all alone. Chests in here aren't always chests.", [
        ["Open it", () => { peril(); if (p.mim) return { next: "mimic", t: "The lid opens. So does a mouth." }; return done("Just a chest. A nice one." + " " + C.giveTri() + mat("gl", 2) + xp(2)); }],
        [p.ins ? "Inspect it (already looked)" : ck("sm", "Inspect it first", 0.55), () => { if (roll("sm", 0.55)) { peril(); if (p.mim) return { next: "mimic", t: "You spot teeth marks on the inside of the lid. It's a mimic, and it knows you know." + train("sm", true) }; return done("Hinges, wood, no teeth. You open it safely." + " " + C.giveTri() + mat("gl", 3) + train("sm", true) + xp(2)); } p.ins = 1; save(); return { stay: "Can't tell. It looks like a chest. That's the problem." + train("sm", false) }; }, !!p.ins],
        ["Leave it", () => done("You leave the chest alone. It seems disappointed. Suspicious.")]]],
      mimic: () => ["sc-mimic", "Mimic!", "The chest has teeth, a tongue, and opinions. It's stuffed with loot.", [
        ["Fight it for double loot", () => { C.spawnFoe(p.b, { k: "mimic", name: "Mimic Chest", mult: 3, pk: true }); return done("The mimic hops onto the sheet. Tap it to fight. It bites back."); }],
        [ck("oo", "Slam the lid shut", 0.45), () => { if (roll("oo", 0.45)) return done("You slam it shut and sit on it until it gives up a little loot." + gold(2 * G()) + mat("sc", 1) + train("oo", true) + xp(3)); return done("It wriggles free and nips you." + hurt(1) + train("oo", false)); }],
        ["Run", () => done("You leave. It grumbles and goes back to pretending.")]]],
      mb: () => [mb.art, mb.name, mb.text, [
        ["Fight it", () => { peril(); C.spawnFoe(p.b, { k: mb.base, name: mb.name, mult: mb.min >= 20 ? 6 : 5, mb: true, mk: mb.k }); return done(`${mb.name} steps onto the sheet. Tap to fight. Win: Goblin Scrap, a treasure, lots of gold${ks(mb.k) ? "" : ", and a keepsake (first win only)"}. Lose: you just retreat with a little less gold, no knockout.`); }],
        [ck("gab", "Bluff your way past", 0.4), () => { peril(); if (roll("gab", 0.4)) return done(`${mb.name} believes you're much scarier than you look, and leaves a gift to stay friends.` + mat("sc", 1) + gold(2 * G()) + train("gab", true) + xp(3)); return done(`${mb.name} laughs, pats your head, and wanders off with some of your gold.` + gold(-Math.max(G(), Math.round(st().gold * 0.08))) + train("gab", false)); }],
        ["Let it pass", () => done(`${mb.name} nods and wanders on. You might see them again.`)]]],
      bridge: () => ["sc-bridge", "Rope bridge", "A bridge of shoelaces and popsicle sticks sways over a gap in the floor. One stick in the middle is missing. A coin purse is tied to the far post.", [
        [ck("hop", "Hop across", 0.55), () => { peril(); if (roll("hop", 0.55)) { C.bEv("jump"); return done("Over the gap in three bouncy steps. The purse is yours." + gold(3 * G()) + mat("gl", 1) + (Math.random() < 0.3 ? mat("em", 1) : "") + train("hop", true) + xp(3)); } return done("The bridge bucks like a pony. You scramble back to the start." + hurt(1) + train("hop", false)); }],
        gate("gr", 4, "Hold the ropes and walk it slow", () => { peril(); return done("Slow and steady. The bridge complains the whole way, but holds." + gold(2 * G()) + mat("gl", 1) + train("gr", true) + xp(2)); }),
        ["Go around", () => done("You find a perfectly good floor the long way round.")]]],
      trap: () => ["sc-trapdoor", "Trapdoor", "A square of floor with a welcome mat on it. A very welcoming mat. Suspiciously welcoming. Light glows around the edges.", [
        [p.ins ? "Check the hinges (already looked)" : ck("sm", "Check the hinges", 0.55), () => { if (roll("sm", 0.55)) { peril(); return done("You find the latch. Taped under the lid: somebody's stash." + gold(2 * G()) + mat("sc", 1) + train("sm", true) + xp(3)); } p.ins = 1; save(); return { stay: "Hinges? Floor? Hard to say. The mat smiles at you." + train("sm", false) }; }, !!p.ins],
        ["Step on the mat", () => { peril(); r.lad = r.fl; return done("Whoosh. A chute, a pile of packing peanuts, a short nap. When this floor clears, you skip the next one." + hurt(1) + xp(2)); }],
        [ck("hop", "Jump it and grab the mat", 0.5), () => { peril(); if (roll("hop", 0.5)) { C.bEv("jump"); return done("You snatch the mat mid-jump. There were coins under it." + gold(G()) + mat("gl", 2) + train("hop", true) + xp(2)); } return done("The mat slides. So do you." + hurt(1) + train("hop", false)); }],
        ["Leave it", () => done("You step around the mat. It looks hurt.")]]],
      statue: () => { const q = SRID[p.ri || 0], ans = [q[1], ...q[2]];
        return ["sc-statue-owl", "Riddle statue", `A stone owl in a teacup hat. Three buttons sit in front of it. A voice like gravel: "${q[0]}"`, [
          ...(p.ord || [0, 1, 2]).map((j) => [p.hn === j ? `${ans[j]} (crossed out)` : ans[j], () => { peril(); if (j === 0) return done("The owl's eyes glow. A drawer slides out of the plinth." + " " + C.giveTri() + (C.curFl() >= 15 ? mat("gm", 1) : mat("gl", 3)) + train("sm", true) + xp(3)); return done("The statue sighs, deeply disappointed, and goes back to being a statue. No harm done." + train("sm", false)); }, p.hn === j]),
          gate("sm", 4, p.hn != null ? "Hint used" : "Ask for a hint", () => { p.hn = 1 + Math.floor(Math.random() * 2); save(); return { stay: "\"Fine.\" One button goes dark." }; }).map((x, i) => (i === 2 ? x || p.hn != null : x)),
          ["Leave it", () => done("You leave the owl to its thoughts.")]]]; },
      bard: () => ["sc-bard", "Goblin bard", "A goblin bard sits square in the middle of the stairs, strumming a spoon lute, eyes closed. He's on verse nine of forty. He will not move until it's done.", [
        [ck("gab", "Sing along", 0.5), () => { peril(); if (roll("gab", 0.5)) return done("You nail the chorus. He's thrilled and plays you through." + buff("gold") + gold(G()) + train("gab", true) + xp(2)); return done("You don't know the words. He starts over from verse one. You wait. It's fine." + train("gab", false)); }],
        [`Tip him (${fmt(G())} gold)`, () => { peril(); return done("He bows, scoots aside, and plays you a fast one for the road." + gold(-G()) + buff("dmg") + xp(1)); }, st().gold < G() && `needs ${fmt(G())} gold, you have ${fmt(st().gold)}`],
        gate("hu", 3, "Request his favorite song", () => { peril(); return done("He tears up. Nobody ever asks. He gives you his lucky pick, still warm." + mat("em", 1) + buff("tri") + train("hu", true) + xp(2)); }),
        ["Sit and listen", () => { const h0 = C.hpNow(); r.hp = Math.min(C.maxHp(), h0 + 2); return done(`Forty verses. Honestly, pretty good.${r.hp > h0 ? ` +${r.hp - h0} health.` : ""}`); }]]],
      shrine: () => ["sc-shrine", "Tiny shrine", "A shrine made of a teacup, a saucer, and candle stubs. It hums.", [
        [ck("hu", "Pray", 0.5), () => { peril(); if (roll("hu", 0.5)) { r.hp = C.maxHp(); return done("Warmth. Health full." + buff(pick(["dmg", "gold", "tri", "weak"])) + train("hu", true) + xp(2)); } return done("Nothing happens. The candle flickers politely." + train("hu", false)); }],
        ["Trade 2 health for a blessing", () => { peril(); return done("The candles flare." + hurt(2) + buff(pick(["dmg", "gold"])) + xp(1)); }, !st().atk || C.hpNow() <= 2],
        [`Leave an offering (${fmt(G())} gold)`, () => { peril(); return done("The teacup rattles happily." + gold(-G()) + buff("tri") + train("hu", true) + xp(1)); }, st().gold < G() && `needs ${fmt(G())} gold, you have ${fmt(st().gold)}`],
        ["Leave it", () => done("You nod at the shrine and move on.")]]],
    };
    return (S[p.sc] || S.hole)();
  }

  // ---- Merchant (door) ----
  function shopOpts(p) {
    const g = G(), m = priceM() * (p.hg === 1 ? 0.75 : 1), pr = (n) => Math.max(1, Math.round(n * g * m)), r = st();
    const items = [["gl", 3, 4], ["sc", 1, 10], ...(C.curFl() >= 15 ? [["gm", 1, 40]] : [])];
    return [
      ...items.map(([k, n, c]) => [`${n} ${MN[k]} (${fmt(pr(c))} gold)`, () => { if (r.gold < pr(c)) return { stay: "Not enough gold." }; r.gold -= pr(c); mats()[k] += n; save(); snd("buy"); return { stay: `"Pleasure." +${n} ${MN[k]}. You have ${fmt(mats()[k])}.` }; }, r.gold < pr(c), k]),
      [`A snack to go (${fmt(pr(3))} gold)`, () => { if (r.gold < pr(3) || (r.fsn || 0) >= 3) return { stay: "Can't carry more." }; r.gold -= pr(3); r.fsn = (r.fsn || 0) + 1; save(); snd("buy"); return { stay: "Wrapped in wax paper. Saved for later." }; }, r.gold < pr(3) || (r.fsn || 0) >= 3],
      [p.hg ? (p.hg === 1 ? "Haggled: 25% off this visit" : "He won't haggle again") : ck("gab", "Haggle", 0.5), () => { if (roll("gab", 0.5)) { p.hg = 1; save(); return { stay: "\"Fine, fine. Friend price.\" 25% off this visit." + train("gab", true) }; } p.hg = 2; save(); return { stay: "\"Prices are prices.\"" + train("gab", false) }; }, !!p.hg],
    ];
  }

  // ---- Stats card ----
  function statsHtml() {
    const p = ps(), c = cap();
    return `<p class="sm">Level <b>${p.lv}</b> · <span class="muted">${Math.floor(p.xp)}/${need(p.lv)} XP to next</span>${p.pts ? ` · <b class="cr-pts">${p.pts} point${p.pts > 1 ? "s" : ""} to spend</b>` : ""}</p>
      <span class="cr-bar" role="progressbar" aria-label="XP" aria-valuemin="0" aria-valuemax="${need(p.lv)}" aria-valuenow="${Math.floor(p.xp)}"><b style="width:${Math.round(p.xp / need(p.lv) * 100)}%"></b></span>
      <ul class="cr-list cr-statl">${STATS.map(([k, n, sh, d]) => `<li>${ic(k, " big")}<span><b>${n}</b> <span class="cr-sv">${p.s[k]}</span><span class="muted sm">/${c}</span><br><span class="sm">${esc(d)}</span><br><span class="sm muted">Practice: ${p.tu[k]}/12</span></span>${p.pts && p.s[k] < c ? `<button class="btn primary sm" data-pk="st_${k}" aria-label="Add a point to ${n}">+1</button>` : p.s[k] >= c ? `<span class="sm cr-tag">Max</span>` : ""}</li>`).join("")}</ul>
      <p class="clk-note">Level up by beating goblins and facing perils. Using a stat in a check also trains it: 12 practice and it goes up by itself. Max ${c} each this dungeon, +2 more every new dungeon. Auto-pop earns half XP and never trains.</p>`;
  }
  function addPt(k) { const p = ps(); if (!p.pts || p.s[k] >= cap()) return; p.pts--; p.s[k]++; if (k === "gr") st().hp = Math.min(C.maxHp(), (st().hp ?? C.maxHp()) + 1); save(); snd("buy"); }

  // ---- Card rendering (shares #cr-ev with stairwell stories) ----
  const open = () => !!st().pk;
  function render(quiet) {
    syncW2(); const r = st(), p = r.pk, box = $("#cr-ev"), grid = $("#bw-grid"); if (!box) return false;
    if (!p) return false;
    grid.hidden = true; box.hidden = false; let h = "";
    if (p.t === "door") {
      h = `${pic() ? `<img class="cr-ev-art cr-door-art" src="img/sc-doors.webp" alt="">` : ""}<p class="cr-ev-k">Floor ${r.fl}</p><h3>Pick a door</h3>
        <div class="cr-doors">${p.set.map((k) => { const lk = LOCK[k], ok = !lk || lockOk(k); return `<button class="cr-door${lk ? " lock" : ""}" data-pkd="${k}"${ok ? "" : " disabled"}>${pic() ? `<img src="img/${DOOR[k][2]}.webp" alt="">` : ""}<b>${esc(DOOR[k][0])}</b><span class="sm">${esc(DOOR[k][1])}</span>${lk ? `<span class="sm cr-lk${ok ? " ok" : ""}">${lockOk(k) === "stat" ? ic(lk[0]) : ""}${esc(lockTxt(k))}</span>` : ""}</button>`; }).join("")}</div>
        <button class="btn ghost sm cr-ev-skip" data-pkd="plain">Just take the stairs</button>`;
    } else if (p.t === "msg") {
      h = `${art(p.art)}<p class="cr-ev-k">${esc(p.kind)}</p><h3>${esc(p.title)}</h3><p class="cr-ev-res">${esc(p.res)}</p>${p.ks ? `<p class="cr-ks"><b>New keepsake: ${esc(p.ks[0])}</b><br><span class="sm">${esc(p.ks[1])}. Kept forever. It's in the Bag.</span></p>` : ""}${p.sub ? `<p class="sm muted">${esc(p.sub)}</p>` : ""}<button class="btn primary" data-pkgo>Onward</button>`;
    } else if (p.t === "stats") {
      h = `<p class="cr-ev-k">You</p><h3>Stats</h3>${statsHtml()}<button class="btn primary" data-pkgo>${p.back ? "Back" : "Back to bubbles"}</button>`;
    } else if (p.t === "shop") {
      // v169: Buy and Forge are tabs at the top of the cart. Each tab keeps its own scroll spot.
      const fv = p.v === "forge", tabs = `<div class="cr-tabs" role="tablist" aria-label="Mossbottom's cart"><button type="button" role="tab" aria-selected="${!fv}" data-pkv="shop">Buy</button><button type="button" role="tab" aria-selected="${fv}" data-pkv="forge">Forge${!fv && fgReady() ? ` <span class="cr-fgr">ready</span>` : ""}</button></div>`;
      if (fv) h = `${tabs}${art("sc-forge")}<p class="cr-ev-k">Mossbottom's cart</p><h3>The forge</h3>${forgeHtml()}<button class="btn primary" data-pkgo>Onward</button>`;
      else { const o = shopOpts(p);
        h = `${tabs}${art("sc-merchant")}<p class="cr-ev-k">Door</p><h3>Mossbottom's cart</h3><p>"Materials, snacks, and a forge out back. Gold only, no IOUs."${bn("gab") > 0 ? ` <span class="sm muted">Gab discount: ${Math.round((1 - priceM()) * 100)}%.</span>` : ""}</p><p class="cr-ev-res" role="status">${esc(p.msg || "\"What'll it be?\"")}</p><p class="sm">You have <b>${fmt(r.gold)}</b> gold.</p>
          <div class="cr-ev-o">${o.map(([l, , dis, k], i) => `<button class="btn ghost" data-pko="${i}"${dis ? " disabled" : ""}>${k ? ic(k) : ""}${esc(l)}${typeof dis === "string" ? ` <span class="sm muted">(${esc(dis)})</span>` : ""}</button>`).join("")}</div><button class="btn primary" data-pkgo>Onward</button>`; }
    } else if (p.t === "peril") {
      const [a, title, text, opts] = scene(p);
      if (p.res != null) h = `${art(a)}<p class="cr-ev-k">Peril</p><h3>${esc(title)}</h3><p class="cr-ev-res">${esc(p.res)}</p><button class="btn primary" data-pkgo>Onward</button>`;
      else h = `${art(a)}<p class="cr-ev-k">Peril</p><h3>${esc(title)}</h3>${p.pre ? `<p class="cr-ev-pre">${esc(p.pre)}</p>` : ""}<p>${esc(text)}</p><div class="cr-ev-o">${opts.map(([l, , dis], i) => `<button class="btn ghost" data-pko="${i}"${dis ? " disabled" : ""}>${esc(l)}${typeof dis === "string" ? ` <span class="sm muted">(${esc(dis)})</span>` : ""}</button>`).join("")}</div>`;
    }
    box.innerHTML = h;
    $$("[data-pkd]", box).forEach((b) => b.onclick = () => { snd("buy"); const m = door(b.dataset.pkd); if (!st().pk) close(m); else render(); });
    $$("[data-pkgo]", box).forEach((b) => b.onclick = () => (p.t === "stats" && p.back ? stats() : close()));
    $$("[data-pkv]", box).forEach((b) => b.onclick = () => { const v = b.dataset.pkv, was = p.v || "shop"; if (v === was) return; tabY[was] = box.scrollTop; p.v = v; save(); render(true); box.scrollTop = Math.min(tabY[v] || 0, box.scrollHeight); box.querySelector(`[data-pkv="${v}"]`)?.focus({ preventScroll: true }); });
    $$("[data-pko]", box).forEach((b) => b.onclick = () => choose(+b.dataset.pko));
    bindIn(box);
    if (quiet) return true; // v147b: refreshed from the Bag or Shop (new stat points), no focus jump
    box.querySelector("button:not([disabled])")?.focus({ preventScroll: true }); C.center?.(box); box.scrollTop = 0;
    return true;
  }
  // v168: redraw in place after a purchase or forge, so several buys in a row don't jump back to the top of the cart.
  // Keeps the scroll position and puts focus back on the same button (or the next usable one).
  const tabY = {};
  function keep() {
    const box = $("#cr-ev"); if (!box || box.hidden) return render();
    const sc = []; for (let el = box; el; el = el.parentElement) if (el.scrollTop) sc.push([el, el.scrollTop]);
    const f = document.activeElement, key = f && box.contains(f) ? (f.dataset.pko != null ? `[data-pko="${f.dataset.pko}"]` : f.dataset.pk ? `[data-pk="${f.dataset.pk}"]` : "") : "";
    const y0 = key ? box.querySelector(key)?.getBoundingClientRect().top : null;
    render(true); sc.forEach(([el, t]) => el.scrollTop = t);
    const b = key && box.querySelector(key);
    if (b && y0 != null) box.scrollTop += b.getBoundingClientRect().top - y0; // the Forged! banner grows above: shift so the button doesn't move
    (b && !b.disabled ? b : box.querySelector("[data-pko]:not([disabled]), [data-pk]:not([disabled])"))?.focus({ preventScroll: true });
  }
  function choose(i) {
    const r = st(), p = r.pk; if (!p) return;
    const opts = p.t === "shop" ? shopOpts(p) : scene(p)[3], o = opts[i]; if (!o || o[2]) return;
    const g0 = r.gold, h0 = C.hpNow(), res = o[1]() || {};
    if (p.t === "peril") { const t = tl().p, key = `${p.sc}:${i}`; t[key] ??= [0, 0, 0]; t[key][0]++; t[key][1] += r.gold - g0; t[key][2] += C.hpNow() - h0; }
    if (p.t === "shop") { const v0 = p.v; p.msg = res.stay || ""; save(); C.hud(); return p.v !== v0 ? render() : keep(); }
    if (res.next) { p.sc = res.next; p.pre = res.t; delete p.ins; save(); snd("buy"); return render(); }
    if (res.stay != null) { p.pre = res.stay; save(); return render(); }
    p.res = (res.t || "").trim(); save(); snd("buy"); C.hud(); C.checkAch(); render();
  }
  function close(m) {
    const r = st(); r.pk = null; save();
    if (C.evPending?.()) { C.evRender(); C.hud(); return; } // strange stairs led to a stairwell story
    const box = $("#cr-ev"); if (box) { box.hidden = true; box.innerHTML = ""; } const g = $("#bw-grid"); if (g) g.hidden = false;
    C.hud(); paint(); say(typeof m === "string" && m ? m : `Floor ${r.fl}. Pop to fight.`); C.center?.($("#bw-grid"));
    if (!C.left() && !C.busy()) C.done(400);
  }
  // v147b: the Lv button opens stats over any card (a peril, a door). Back returns to that card, with options re-checked.
  function stats() { const r = st();
    if (r.pk?.t === "stats") { const back = r.pk.back || null; r.pk = back; save(); if (back) render(); else close(); return; }
    r.pk = { t: "stats", back: r.pk || null }; save(); render(); }
  function bindIn(root) {
    // v166: redraw where the click came from, and the other view too. Before, a forge in the Shop panel
    // redrew the merchant cart behind it (when one was open), so the Shop kept showing old costs and a lit button.
    const inEv = root.id === "cr-ev";
    $$("[data-pk]", root).forEach((b) => b.onclick = () => {
      const a = b.dataset.pk, r = st(), after = () => { C.repaint?.(); if (r.pk) inEv ? keep() : render(true); };
      if (a.startsWith("st_")) { addPt(a.slice(3)); C.hud(); if (r.pk?.t === "stats") { if (!inEv) C.repaint?.(); keep(); } else // v182: stats card stays put after +1
        { C.repaint?.(); if (r.pk) render(true); } return; }
      if (/^ch[mwx]_/.test(a)) { charm(a[2], a.slice(4)); after(); return; }
      if (a === "trd") { trade(); after(); return; }
      if (a.startsWith("ru_")) { polish(a.slice(3)); after(); return; }
      if (a === "fgw" || a === "fga") { forge(a[2]); after(); const bn2 = !inEv && root.querySelector(".cr-fgd"); if (bn2) bn2.scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
      if (/^(drs|pks|pic|rib|wxs|wxa)[01]$/.test(a)) { r[a.slice(0, 3)] = a[3] === "1"; if (a === "pks0") { pkB = null; paint(); } save(); C.repaint?.(); C.hud(); return; }
      if (a === "stats") stats();
      if (a === "tlc") { const t = root.querySelector(".cr-tlt"); if (t) { t.select(); navigator.clipboard?.writeText(t.value).then(() => { b.textContent = "Copied"; }, () => { b.textContent = "Select and copy"; }); } }
    });
  }
  // HUD pill: level and unspent points. Opens the stats card over the sheet, no menu needed.
  const pill = () => { const p = ps(); return `<button class="btn ${p.pts ? "primary" : "ghost"} sm cr-lvb" data-pk="stats" aria-label="Level ${p.lv}${p.pts ? `, ${p.pts} stat points to spend` : ""}. Open stats">Lv ${p.lv}${p.pts ? ` <span class="cr-cnt">+${p.pts}</span>` : ""}</button>`; };
  // Bag: stats, materials, and the on/off switches.
  function bag() {
    const r = st(), sw = (lbl, k, on, note) => `<p class="sm cr-wl">${lbl}</p><div class="chips" role="radiogroup" aria-label="${lbl}"><button class="chip" role="radio" aria-checked="${on}" data-pk="${k}1">On</button><button class="chip" role="radio" aria-checked="${!on}" data-pk="${k}0">Off</button></div><p class="clk-note">${note}</p>`;
    return `<h3 class="cr-h">Stats</h3>${statsHtml()}
      <h3 class="cr-h">Materials</h3><ul class="cr-list">${MAT.map(([k, n, d]) => `<li>${ic(k, " big")}<span><b>${esc(n)}</b> <span class="cr-sv">${fmt(mats()[k])}</span><br><span class="sm muted">${esc(d)}</span></span></li>`).join("")}</ul><p class="clk-note">For the forge in the Shop, or at Mossbottom's cart. Kept through new dungeons.</p>
${(() => { const c = chm(); return c.on.length ? `<p class="sm">Charms on: ${c.on.map((k) => { const d = CH.find((x) => x[0] === k); return `<b>${esc(d[1])}</b> <span class="muted">(${esc(d[2])})</span>`; }).join(", ")}. Make and swap them at the forge.</p>` : ""; })()}
      ${mbHtml()}
      <h3 class="cr-h">Perils and doors</h3>${sw("Perils on the sheet", "pks", perilsOn(), "Now and then one bubble has a picture in it: a ladder, a hole, a sleeping beast. Pop it to choose what to do. Odds always shown. Auto-pop walks around them.")}${sw("Doors between floors", "drs", doorsOn(), "Pick how you enter the next floor: treasure, a goblin camp, a campfire, the merchant, and more. Off: plain stairs.")}${sw("Pictures", "pic", pic(), "Illustrations on story and peril cards.")}${sw("Weather", "wxs", st().wxs !== false, "Faint rain, snow, leaves, and the like behind the bubbles, to match the floor, wing, or holiday. It comes and goes, and boss floors always get some. Never over buttons or bubbles. Stays off if your phone is set to reduce motion.")}${st().wxs !== false ? sw("Weather sound", "wxa", st().wxa === true, "A very quiet rain hiss or soft wind, only with rain, drips, and snow. Uses your pop volume. Off unless you turn it on.") : ""}${sw("Bounty bars", "rib", st().rib !== false, "Your 3 bounties as small bars under your health. Tap them to open the board.")}`;
  }
  // New dungeon: levels reset, each stat keeps 1 trained point, forge levels on regular gear reset. Materials stay.
  function prestige() {
    const p = ps(); STATS.forEach(([k]) => { p.s[k] = p.s[k] >= 2 ? 2 : 1; p.tu[k] = 0; }); Object.assign(p, { lv: 1, xp: 0, pts: 2 + Math.min(6, st().pr || 0) }); // v148: deeper dungeons start with more points
    const f = fg(); f.w = f.w[6] ? { 6: f.w[6] } : {}; f.a = 0; const r = st(); r.dq = null; r.lad = r.el = r.bd = null; r.pk = null;
  }
  const tallyHtml = () => { const t = tl(), r = st();
    const per = (a, b) => (b ? Math.round((a || 0) / b * 10) / 10 : 0);
    const txt = `Next Move tally v4 | floor ${r.fl} best ${r.best} dungeon ${(r.pr || 0) + 1} lv ${ps().lv} | challenge ${C.difN?.() || "?"} | taps per kill ${per(t.kh, t.kn)} health lost per floor ${per(t.hl, t.fl)} knockouts ${t.ko || 0} floors ${t.fl || 0} | doors ${JSON.stringify(t.d)} | perils (n, gold, health) ${JSON.stringify(t.p)} | mats ${JSON.stringify(t.m)} | have ${JSON.stringify(mats())} | forges ${t.fg} charms ${t.ch || 0} polish ${t.ru || 0} trades ${t.tr || 0} | mini boss won/lost ${t.mb.join("/")} by ${JSON.stringify(t.mk || {})} | story stat choices ${t.sx}`;
    return `<details class="cr-tl"><summary class="sm">Your tally (for tuning)</summary><p class="sm muted">Quiet counts of doors, perils, and drops. If something feels off, copy this and paste it to whoever tunes the game.</p><textarea readonly rows="4" class="cr-tlt" aria-label="Tally text">${esc(txt)}</textarea><button class="btn ghost sm" data-pk="tlc">Copy</button></details>`; };
  const tallyAdd = (k, n) => { const t = tl(); t[k] = (t[k] || 0) + n; };
  return { tallyAdd, fgReady, goldM, relB, mbCard, mbN, tallyHtml, tallyMb: () => { tl().mb[1]++; }, tallySx: () => { tl().sx++; }, train, SN, ic, STATS, ps, sv, dmgM, hpB, dodge, blockB, onKill, mat, forgeHtml, bag, bindIn, pill, strip, afterFloor, onSheet, popped, at, render, open, close, prestige, xp, MB, wL };
};
