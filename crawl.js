/* Bubble Crawl: a tiny no-lose RPG on top of the bubble wrap goblins.
   Each sheet is a floor. Goblins fight back by having health. Pops hit them. Loot, shop, bosses, prestige.
   Rules: no timers, nothing decays, saves every action, works offline. Goblins only swing back when you pop
   (and that can be turned off). A knockout drops you back one floor with your gold kept. */
window.NMCrawl = function (A) {
  const { esc, $, $$, GOB } = A;
  const S = () => A.S();
  let PK = null; // v144 crawl-pk.js, set at the bottom
  let WX = null; // v176 crawl-wx.js weather, set at the bottom
  // Sprite sheet img/cr-sprites.webp: 128px cells, 8 columns. Row 0 weapons 0-5, chest 6, coins 7. Row 1 trinkets 0-7, row 2 trinkets 8-11, cup 12 (col 4).
  const SPR = (i) => `<span class="cr-spr" style="background-position:${((i % 8) / 7 * 100).toFixed(3)}% ${(Math.floor(i / 8) / 2 * 100)}%" aria-hidden="true"></span>`;
  // [name, damage, cost, perk text, sprite]
  const WPN = [
    ["Bent Spoon", 1, 0, "It tries. It really does.", 0],
    ["Rusty Fork", 2, 25, "Double poke: 1 in 4 hits land twice.", 1],
    ["Butter Knife", 3, 90, "Crits: 1 in 5 hits do triple damage.", 2],
    ["Garden Trowel", 5, 250, "Splash: hits also pop a nearby bubble.", 3],
    ["Fence Post", 8, 700, "Heavy: every 5th hit on a goblin does 4x.", 4],
    ["Legendary Pool Noodle", 13, 2000, "Bonk: double gold and double treasure luck.", 5],
  ];
  // [key, name, desc, base cost, max level]
  const UPG = [
    ["luck", "Lucky Coin", "+20% gold per level.", 30, 5],
    ["whet", "Whetstone", "+25% damage per level.", 50, 5],
    ["sack", "Loot Sack", "+4% treasure chance per level.", 40, 5],
    ["pet", "Bubble Pet", "Sometimes pops a bubble for you.", 120, 3],
    ["armor", "Bubble Armor", "+3 max health per level.", 60, 5],
  ];
  // [key, name, blurb]; rows of 4 make sets
  const TRI = [
    ["lint", "Pocket Lint of Destiny", "Fluffy. Prophetic. Mostly fluffy."],
    ["clip", "Bent Paperclip", "Held a tax form together in 1997. Retired with honors."],
    ["key", "Mystery Key", "Opens something. Nobody knows what. Probably a shed."],
    ["coupon", "Half a Coupon", "Expired, half missing, still emotionally valuable."],
    ["sock", "Cursed Sock", "Its partner is lost forever. It knows."],
    ["spork", "Haunted Spork", "Whispers about soup at night."],
    ["button", "Whispering Button", "Says 'press me' in a voice you don't like."],
    ["duck", "Moody Rubber Duck", "Floats. Judges."],
    ["crown", "Tiny Crown", "Fits a goblin. Or a very confident hamster."],
    ["teeth", "Goblin Tooth Necklace", "Freely given. Goblins lose teeth like confetti."],
    ["eye", "Glass Eye Marble", "Watches the room so you don't have to."],
    ["map", "Map to Nowhere", "X marks the spot. The spot is also nowhere."],
  ];
  // Second sheet img/cr-sprites2.webp, same grid: row 0 relics 0-7, row 1 armor 8-12 + set 13-15, row 2 set 16, candelabra 17, bell 18.
  const SPR2 = (i) => SPR(i).replace('class="cr-spr"', 'class="cr-spr s2"');
  const SPRK = (sp) => (typeof sp === "string" ? SPR2(+sp.slice(3)) : SPR(sp));
  // Relics: super rare, kept forever (even through a new dungeon). Each one: +4% damage and gold.
  const REL = [
    ["moon", "Moon in a Jar", "A whole moon. A small one. Glows brighter on bad days."],
    ["watch", "Grandpa's Stopped Watch", "Stopped at 3:17. Insists it is still 3:17."],
    ["sockmate", "The Other Sock", "The Cursed Sock's long-lost partner. The curse is lifting. Slowly."],
    ["thunder", "Jar of Thunder", "Rattles before storms. And during. And after."],
    ["phoenix", "Phoenix Feather Duster", "Dusts things back to life. Mostly lamps."],
    ["retainer", "Dragon's Retainer", "Somewhere, a dragon's teeth are drifting. Big teeth."],
    ["globe", "Snow Globe That Snows Up", "Defies gravity. Refuses to explain."],
    ["candle", "Candle That Won't Go Out", "You've tried everything. It just waits."],
  ];
  // Armor from the shop: [name, block chance, cost, blurb, sprite]. Your best one is always worn. Resets with a new dungeon.
  const ARM = [
    ["Cardboard Box Plate", 0.1, 120, "It's a box. You're in it. Blocks 10% of hits.", 8],
    ["Oven Mitt Gauntlets", 0.18, 450, "Heat-proof, goblin-resistant, smell like toast. Blocks 18%.", 9],
    ["Colander Helm", 0.26, 1500, "Holes for ventilation. Pasta optional. Blocks 26%.", 10],
    ["Couch Cushion Shield", 0.34, 5000, "Had 40 cents inside. Keep it. Blocks 34%.", 11],
    ["Bathrobe of Warding", 0.42, 15000, "Fluffy. Enchanted. The belt keeps coming undone. Blocks 42%.", 12],
  ];
  // Gravewarden set: one piece per Haunted Wing floor. Kept forever. Each piece blocks +4%; all four: +3 health and hits do 1 less.
  const SET = [["hood", "Gravewarden Hood", "Keeps the rain and the whispers out.", 13], ["cloak", "Cobweb Cloak", "Mostly cobweb. Some cloak.", 14], ["lantern", "Lantern of Small Hours", "Burns blue-green from 2 to 4 a.m. Off duty otherwise.", 15], ["boots", "Iron-Toe Boots", "For kicking open crypt doors and stubbing nothing ever again.", 16]];
  const CAND = ["Haunted Candelabra", 10, 0, "Haunted: 1 in 3 hits echo for double. Triple damage in the Haunted Wing. Kept forever.", 17];
  const W = (i) => (i === 6 ? CAND : WPN[i]);
  // v144: better gear unlocks by depth (best floor this dungeon), so you can't buy your way to the top on floor 6.
  const WG = [0, 0, 0, 8, 15, 30], AG = [0, 0, 8, 15, 25];
  const wOk = (i) => (st().best || 1) >= (WG[i] || 0), aOk = (i) => (st().best || 1) >= (AG[i] || 0);
  const SPRW = (w) => (w === CAND ? SPR2(17) : SPR(w[4]));
  const ROWS = [["Junk drawer", "+10% gold"], ["Cursed closet", "+10% damage"], ["Royal vault", "+5% treasure chance"]];
  const BOSS = [["king", "The Goblin King", "gold"], ["hag", "The Bog Hag", "bog"], ["glitchma", "Glitchmother", "glitch"]];
  const HPM = { squib: 0, grum: 1, shriek: 1, bog: 2, glitch: 2, nan: 3, gold: 4, moth: 1, doll: 2, wraith: 2, mirror: 3, butler: 4, c_eel: 1, c_crab: 2, c_mold: 2, c_gutter: 4, g_vine: 2, g_spore: 1, g_snail: 3, g_queen: 4, a_mouse: 1, a_jack: 2, a_twirl: 2, a_tinker: 4, x_tinsel: 1, x_ginger: 2, x_crack: 3, x_globe: 4, n_spark: 1, n_balloon: 2, n_horn: 2, n_glass: 4 };
  const st = () => { const c = S().clk; const r = (c.rpg ??= {}); r.on ??= true; r.fl ??= 1; r.best ??= 1; r.gold ??= 0; r.own ??= 0; r.eq ??= 0; r.up ??= {}; r.tr ??= {}; r.tro ??= {}; r.pr ??= 0; r.kills ??= 0; r.seen ??= Date.now(); r.ach ??= {}; r.atk ??= true; r.ko ??= 0; r.rel ??= {}; r.ws ??= {}; r.fc ??= 0; r.rs ??= {}; r.wt ??= 0; r.fcMax = Math.max(r.fcMax || 0, r.fc); r.arm ??= 0; r.wc ??= 0; r.kb ??= {}; r.bt ??= { L: [], n: 0 }; if (r.eq === 6 && !r.cand) r.eq = 0; r.armMax = Math.max(r.armMax || 0, r.arm); r.top = Math.max(r.top || 1, r.best); r.ownMax = Math.max(r.ownMax || 0, r.own); return r; };
  const lv = (k) => st().up[k] || 0;
  const inW = () => !!st().wg;
  // v160: other side wings (wings2.js). wDef() is null in the Haunted Wing.
  const W2 = () => GOB.WINGS2 || null;
  const wDef = () => { const id = st().wg?.id; return (id && W2()?.BY[id]) || null; };
  const wName = () => wDef()?.name || "Haunted Wing";
  const isWB = (b) => !!b && (b === "wing" || /^w_/.test(b)); // a wing boss trophy key
  const w2Clr = () => (W2() ? W2().W.filter((w) => !w.season && st().tro[w.boss[0]]).length : 0);
  const w2Hol = () => (W2() ? W2().W.filter((w) => w.season && st().tro[w.boss[0]]).length : 0);
  const curFl = () => (inW() ? Math.max(st().fl, 15) + 2 * (st().wg.fl - 1) : st().fl); // difficulty floor
  const wingOpen = () => st().top >= 15 || st().pr > 0;
  const relN = () => REL.filter(([k]) => st().rel[k]).length;
  const relMul = () => 1 + 0.04 * relN() + (PK ? PK.relB() : 0); // v147: polished relics add more
  const setN = () => SET.filter(([k]) => st().ws[k]).length;
  const setFull = () => setN() === SET.length;
  const blockCh = () => Math.min(0.6, (st().arm ? ARM[st().arm - 1][1] : 0) + 0.04 * setN() + (PK ? PK.blockB() : 0));
  // Focus: your own pops build it (+1 each), Auto-pop lets it drift down (-1 each). Counted in pops, never in time.
  // 25 = Focused, 50 = Locked in. Bonuses only apply while Auto-pop is off.
  const FC_MAX = 50;
  const fcTier = () => (A.auto?.() ? 0 : st().fc >= 50 ? 2 : st().fc >= 25 ? 1 : 0);
  const fcMul = () => [1, 1.25, 1.5][fcTier()];
  const maxHp = () => 10 + 3 * lv("armor") + 2 * st().pr + (st().sq?.end === "hp" ? 1 : 0) + (setFull() ? 3 : 0) + (PK ? PK.hpB() : 0);
  const hpNow = () => { const r = st(); if (r.hp == null || r.hp > maxHp()) r.hp = maxHp(); return r.hp; };
  const canP = () => st().best >= 20;
  const rowDone = (i) => TRI.slice(i * 4, i * 4 + 4).every(([k]) => st().tr[k]);
  const pm = () => 1 + 0.25 * st().pr;
  const bfOn = (k) => { const r = st(); return r.bf && r.bf.fl === r.fl && r.bf.k === k; };
  // v154 Challenge: Gentle is the old balance. Normal and Tough cancel most or all of the new-dungeon damage boost, so gear and forging matter.
  const DIF = [["Gentle", "The old balance. Relaxed."], ["Normal", "Goblins are sturdier and hit a bit harder, more so in deeper dungeons. Plan on forging."], ["Tough", "Much sturdier, hit harder, swing more. +25% gold and XP."]];
  const dif = () => { const d = st().dif; return d === 0 || d === 2 ? d : 1; };
  const difHp = () => { const pr = st().pr || 0; return [1, 1.25 * (1 + 0.2 * pr), 1.6 * (1 + 0.25 * pr)][dif()]; };
  const difSw = () => [0, 0.05, 0.1][dif()], difHit = () => [1, 1.5, 2][dif()], difRw = () => (dif() === 2 ? 1.25 : 1);
  const dmgOf = () => (bfOn("dmg") ? 1.5 : 1) * W(st().eq)[1] * (1 + 0.25 * lv("whet")) * (rowDone(1) ? 1.1 : 1) * pm() * relMul() * (st().eq === 6 && inW() ? 3 : 1) * fcMul() * (PK ? PK.dmgM() : 1);
  const goldMul = () => difRw() * (bfOn("gold") ? 1.5 : 1) * (st().sf?.end === "gold" && st().sf.s >= 4 ? 1.1 : 1) * (1 + 0.2 * lv("luck")) * (rowDone(0) ? 1.1 : 1) * pm() * (st().eq === 5 ? 2 : 1) * relMul() * fcMul() * (PK ? PK.goldM() : 1);
  const triChance = () => (0.12 + (bfOn("tri") ? 0.12 : 0) + 0.04 * lv("sack") + (rowDone(2) ? 0.05 : 0)) * (st().eq === 5 ? 2 : 1) * (fcTier() === 2 ? 1.5 : 1);
  const upCost = (u) => Math.round(u[3] * 2.2 ** lv(u[0]));
  const isBossFl = () => (inW() ? st().wg.fl === 5 : st().fl % 10 === 0);
  const fmt = (n) => Math.floor(n).toLocaleString();
  // ---- Goblin mastery: beat one kind of goblin enough and you learn its tells. +5% damage vs that kind per rank. ----
  const MST = [10, 50, 250];
  const mst = (k) => { const n = st().kb[k] || 0; return MST.filter((x) => n >= x).length; };
  const BASE = () => (GOB.TYPES || []).map((t) => t[0]).filter((k) => !["gold"].includes(k));
  const mstAll = (lvl) => BASE().filter((k) => mst(k) >= lvl).length;
  // ---- Bounty board: 3 small jobs at a time. No timers, no expiry, swap any you don't like for free. ----
  // Each one done pays gold. Every 5th one done also opens a bounty chest (a treasure, small relic chance).
  const BT_N = 3;
  function btMake(have) {
    const r = st(), ks = BASE().filter((k) => GOB.by[k]), used = new Set(have.map((b) => b.t + (b.k || "")));
    const T = [
      () => { const k = ks[Math.floor(Math.random() * ks.length)]; return { t: "kill", k, n: 3 + Math.floor(Math.random() * 4) }; },
      () => ({ t: "any", n: 12 + 3 * Math.floor(Math.random() * 3) }),
      () => ({ t: "floor", n: 2 + Math.floor(Math.random() * 3) }),
      () => ({ t: "tri", n: 2 }),
      () => ({ t: "weak", n: 3 }),
      () => ({ t: "pop", n: 50 + 10 * Math.floor(Math.random() * 3) }),
      () => ({ t: "boss", n: 1 }),
      () => (r.atk ? { t: "nohit", n: 1 } : null),
      () => ({ t: "wisp", n: 1 }),
      () => (r.pks !== false ? { t: "jump", n: 2 } : null),
      () => (r.pks !== false ? { t: "pick", n: 1 } : null),
      () => (r.pks !== false && r.best >= 6 ? { t: "mb", n: 1 } : null),
      () => (r.pks !== false ? { t: "peril", n: 3 } : null),
    ];
    for (let i = 0; i < 40; i++) { const b = T[Math.floor(Math.random() * T.length)](); if (b && !used.has(b.t + (b.k || ""))) return Object.assign(b, { c: 0 }); }
    return { t: "any", n: 15, c: 0 };
  }
  function btList() { const r = st(); while (r.bt.L.length < BT_N) r.bt.L.push(btMake(r.bt.L)); return r.bt.L; }
  const btName = (b) => { const nm = b.k && GOB.by[b.k] ? GOB.by[b.k][1] : "goblin";
    return { kill: `Beat ${b.n} ${nm}${b.n > 1 && !/s$/.test(nm) ? "s" : ""}`, any: `Beat ${b.n} goblins of any kind`, floor: `Clear ${b.n} floors`, tri: `Find ${b.n} treasures`, weak: `Land ${b.n} weak-spot hits`, pop: `Pop ${b.n} bubbles yourself`, boss: "Beat a boss", nohit: "Clear a floor without getting hit", wisp: "Follow a wisp trail to the end", jump: `Jump ${b.n} holes`, pick: "Pick a sleeping beast's pocket", mb: "Beat a wandering mini boss", peril: `Face ${b.n} perils` }[b.t]; };
  const btShort = (b) => ({ kill: `${b.n} ${b.k && GOB.by[b.k] ? GOB.by[b.k][1] : "goblin"}`, any: `${b.n} goblins`, floor: `${b.n} floors`, tri: `${b.n} treasures`, weak: `${b.n} weak spots`, pop: `${b.n} pops`, boss: "Boss", nohit: "No-hit floor", wisp: "Wisp trail", jump: `${b.n} jumps`, pick: "Pick a pocket", mb: "Mini boss", peril: `${b.n} perils` }[b.t] || "Bounty");
  const btGold = () => Math.round(25 * 1.12 ** (curFl() - 1) * goldMul());
  function bEv(t, k) {
    const r = st(); if (!r.on) return; const L = btList(), out = [];
    for (let i = 0; i < L.length; i++) { const b = L[i]; if (b.t !== t && !(t === "kill" && b.t === "any")) continue; if (b.t === "kill" && b.k !== k) continue;
      b.c += r.bd === r.fl && !inW() ? 2 : 1; if (b.c < b.n) continue;
      const g = btGold(); r.gold += g; r.bt.n++; let m = `Bounty done: ${btName(b)}. +${fmt(g)} gold.`;
      if (r.bt.n % 5 === 0) { m += ` Bounty chest! ${giveTri()}`; if (Math.random() < 0.1) m += " " + giveRel(false); }
      out.push(m); L[i] = btMake(L); }
    if (!out.length) return; A.save(); setTimeout(() => { const e = $("#bw-say"); if (e) e.textContent = `${e.textContent} ${out.join(" ")}`.trim(); snd("chest"); hud(); checkAch(); if (!$("#cr-bty")?.hidden) paintBty(); }, 60);
  }
  function paintBty() {
    const r = st(), box = $("#cr-bty"), L = btList(), left = 5 - (r.bt.n % 5);
    const rows = L.map((b, i) => `<li><span class="cr-lv">${Math.min(b.c, b.n)}/${b.n}</span><span><b>${esc(btName(b))}</b><span class="cr-bar" role="progressbar" aria-label="${esc(btName(b))}" aria-valuemin="0" aria-valuemax="${b.n}" aria-valuenow="${Math.min(b.c, b.n)}"><i style="width:${Math.round(Math.min(b.c, b.n) / b.n * 100)}%"></i></span></span><button class="btn ghost sm" data-bsw="${i}" aria-label="Swap ${esc(btName(b))} for a different bounty">Swap</button></li>`).join("");
    const mrow = BASE().map((k) => { const n = r.kb[k] || 0, m = mst(k), nx = MST[m], g = GOB.by[k]; if (!g) return ""; return n ? `<li><span class="gob-mini">${GOB.face(k)}</span><span><b>${esc(g[1])}</b> <span class="cr-stars" aria-hidden="true">${"★".repeat(m)}${"☆".repeat(3 - m)}</span><br><span class="sm">Rank ${m} of 3 · beaten ${fmt(n)}${nx ? ` · next rank at ${nx}` : " · mastered"}</span>${m ? `<br><span class="sm muted">+${m * 5}% damage against them</span>` : ""}</span></li>` : `<li class="cr-un"><span class="cr-spr q">?</span><span><b>???</b><br><span class="muted sm">Not beaten yet.</span></span></li>`; }).join("");
    box.innerHTML = `<p class="sm">Three small jobs. Each one pays <b>${fmt(btGold())}</b> gold right now. Every 5th one opens a bounty chest: ${left} more to go.</p>
      <ul class="cr-list">${rows}</ul>
      <p class="clk-note">No timers and nothing expires. Swap any bounty you don't feel like, as often as you like. Bounties done so far: ${fmt(r.bt.n)}.</p>
      <h3 class="cr-h">Goblin mastery <span class="muted sm">${mstAll(1)}/${BASE().length}</span></h3><p class="sm muted">Beat a kind of goblin 10, 50, and 250 times to learn its tells. Each rank: +5% damage against that kind, forever. Kept through new dungeons.</p>
      <ul class="cr-list">${mrow}</ul>`;
    $$("[data-bsw]", box).forEach((b) => b.onclick = () => { const i = +b.dataset.bsw, L2 = btList(), old = L2[i]; L2[i] = btMake(L2.filter((x) => x !== old).concat(old)); A.save(); snd("buy"); paintBty(); $(`[data-bsw="${i}"]`, box)?.focus(); say(`Swapped. New bounty: ${btName(L2[i])}.`); });
  }
  const autoTxt = () => { const r = st(), a = []; if (r.abuy) a.push("Auto-buy"); if (r.asn) a.push(`Auto-snack at ${r.asn}%`); return a; };
  // ---- Achievements: [key, group, name, desc, sprite, () => [current, goal]] ----
  const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
  const nTri = () => TRI.filter(([k]) => st().tr[k]).length;
  const inRow = (i) => TRI.slice(i * 4, i * 4 + 4).filter(([k]) => st().tr[k]).length;
  const ACH = [
    ["t1", "Treasures", "First find", "Find any treasure.", 8, () => [nTri(), 1]],
    ["t6", "Treasures", "Half a shelf", "Find 6 different treasures.", 13, () => [nTri(), 6]],
    ["t12", "Treasures", "Full shelf", "Find all 12 treasures.", 19, () => [nTri(), 12]],
    ["row0", "Treasures", "Junk drawer", "Complete the top row.", 9, () => [inRow(0), 4]],
    ["row1", "Treasures", "Cursed closet", "Complete the middle row.", 12, () => [inRow(1), 4]],
    ["row2", "Treasures", "Royal vault", "Complete the bottom row.", 16, () => [inRow(2), 4]],
    ["dup5", "Treasures", "Matching set", "Own 5 of the same treasure.", 15, () => [Math.max(0, ...Object.values(st().tr)), 5]],
    ["t25", "Treasures", "Pack rat", "Find 25 treasures in total.", 7, () => [sum(st().tr), 25]],
    ["rel1", "Treasures", "Relic hunter", "Find a super-rare relic.", "s2:0", () => [relN(), 1]],
    ["rel8", "Treasures", "Relic hoard", "Find all 8 relics.", "s2:6", () => [relN(), 8]],
    ["king", "Trophies", "Goblin King", "Beat the Goblin King.", 20, () => [Math.min(1, st().tro.king || 0), 1]],
    ["hag", "Trophies", "Bog Hag", "Beat the Bog Hag.", 20, () => [Math.min(1, st().tro.hag || 0), 1]],
    ["glitchma", "Trophies", "Glitchmother", "Beat Glitchmother.", 20, () => [Math.min(1, st().tro.glitchma || 0), 1]],
    ["b3", "Trophies", "Full set", "Beat all three bosses.", 20, () => [BOSS.filter(([k]) => st().tro[k]).length, 3]],
    ["b3x", "Trophies", "Old rivals", "Beat each boss 3 times.", 20, () => [Math.min(...BOSS.map(([k]) => st().tro[k] || 0)), 3]],
    ["b10", "Trophies", "Regular customer", "Beat 10 bosses in total.", 20, () => [sum(st().tro), 10]],
    ["wing", "Trophies", "Hollow Butler", "Clear the Haunted Wing.", "s2:18", () => [Math.min(1, st().tro.wing || 0), 1]],
    ["w2a", "Trophies", "Wanderer", "Clear a wing that comes and goes.", 20, () => [Math.min(1, w2Clr()), 1]],
    ["w2b", "Trophies", "Every odd door", "Clear all three wings that come and go.", 20, () => [w2Clr(), 3]],
    ["w2h", "Trophies", "Holiday hall", "Clear a holiday wing.", 20, () => [Math.min(1, w2Hol()), 1]],
    ["w2y", "Trophies", "All year round", "Clear every holiday wing. That takes a full year of holidays.", 40, () => [w2Hol(), W2() ? W2().W.filter((w) => w.season).length : 9]],
    ["h1", "Trophies", "Seasonal guest", "Beat a holiday boss.", 20, () => [Math.min(1, hTro()), 1]],
    ["h4", "Trophies", "Holiday regular", "Beat 4 different holiday bosses.", 20, () => [hTro(), 4]],
    ["mb1", "Trophies", "Keepsake", "Beat a wandering mini boss.", 20, () => [Math.min(1, PK ? PK.mbN() : 0), 1]],
    ["mb6", "Trophies", "Keepsake collector", "Beat all 6 mini bosses once.", 20, () => [PK ? PK.mbN() : 0, 6]],
    ["f10", "Milestones", "Down the stairs", "Reach floor 10.", 6, () => [st().top, 10]],
    ["f25", "Milestones", "Deep end", "Reach floor 25.", 6, () => [st().top, 25]],
    ["f50", "Milestones", "Basement of the basement", "Reach floor 50.", 6, () => [st().top, 50]],
    ["k100", "Milestones", "Goblin problem", "Beat 100 goblins.", 1, () => [st().kills, 100]],
    ["k1000", "Milestones", "Goblin solution", "Beat 1,000 goblins.", 4, () => [st().kills, 1000]],
    ["noodle", "Milestones", "Nothing above the Noodle", "Own the Legendary Pool Noodle.", 5, () => [st().ownMax, 5]],
    ["set4", "Milestones", "Gravewarden", "Collect the full Gravewarden set.", "s2:15", () => [setN(), 4]],
    ["cand", "Milestones", "Lights out", "Own the Haunted Candelabra.", "s2:17", () => [st().cand ? 1 : 0, 1]],
    ["arm5", "Milestones", "Fully robed", "Buy the Bathrobe of Warding.", "s2:12", () => [st().armMax || 0, 5]],
    ["fc50", "Milestones", "Locked in", "Reach Focus 50 by tapping yourself.", 11, () => [st().fcMax || 0, 50]],
    ["wt5", "Milestones", "Wisp walker", "Follow 5 wisp trails to the end.", 13, () => [st().wt || 0, 5]],
    ["rare3", "Trophies", "Rare sightings", "Meet the Mimic Chest, Wishing Toad, and Moon Hare.", 19, () => [["mimic", "toad", "hare"].filter((k) => st().rs[k]).length, 3]],
    ["pr1", "Milestones", "Fresh start", "Start a new dungeon.", 6, () => [st().pr, 1]],
    ["st6", "Milestones", "Storyteller", "Find 6 different stairwell stories.", 11, () => [EV ? EV.seenN() : 0, 6]],
    ["sq1", "Milestones", "Matched set", "Finish the odd sock quest.", 11, () => [(st().sq?.s || 0) >= 4 ? 1 : 0, 1]],
    ["sf1", "Milestones", "Family laundry", "End the sock feud.", 11, () => [(st().sf?.s || 0) >= 4 ? 1 : 0, 1]],
    ["hs4", "Milestones", "Holiday folklorist", "Find 4 holiday stories.", 20, () => [EV ? EV.holN() : 0, 4]],
    ["hz5", "Milestones", "Ghost whisperer", "Finish all 5 haunted encounters.", "s2:18", () => [EV ? EV.hzN() : 0, EV ? EV.hzTot : 5]],
    ["bt1", "Milestones", "Odd jobs", "Finish a bounty.", 7, () => [st().bt.n, 1]],
    ["bt25", "Milestones", "Bounty hunter", "Finish 25 bounties.", 7, () => [st().bt.n, 25]],
    ["m1", "Milestones", "Field notes", "Reach mastery rank 1 on every kind of goblin.", 1, () => [mstAll(1), BASE().length || 1]],
    ["m3", "Milestones", "Goblin expert", "Master one kind of goblin (rank 3).", 4, () => [mstAll(3), 1]],
    ["gs3", "Milestones", "Goblin whisperer", "Get the goblins to think you're beloved.", 1, () => [Math.max(0, st().gs || 0), 3]],
  ];
  const hTro = () => (GOB.HBOSS || []).filter(([k]) => st().tro["h_" + k]).length;
  const achN = () => ACH.filter(([k]) => st().ach[k]).length;
  // Award anything newly met. quiet = no announcement (used when catching up old saves).
  function checkAch(quiet) {
    const r = st(), got = [];
    for (const a of ACH) { if (r.ach[a[0]]) continue; const [c, g] = a[5](); if (c >= g) { r.ach[a[0]] = Date.now(); got.push(a[2]); } }
    if (!got.length) return; A.save();
    if (!quiet) { const el = $("#bw-say"); if (el) el.textContent = `${el.textContent} Achievement: ${got.join(", ")}.`.trim(); setTimeout(() => snd("chest"), 350); }
    if (!$("#cr-ach")?.hidden) paintAch(); hud();
  }
  let foes = [], petBusy = false, splashBusy = false, chestShown = false, koBusy = false;

  // ---- Sounds (synthesized, short, quiet) ----
  function snd(kind) {
    const c = S().clk; if (c.snd === "off") return; const ac = A.audio(); if (!ac) return;
    const t = ac.currentTime + 0.005, out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, c.vol)) * 0.7; out.connect(ac.destination);
    const tone = (f0, f1, at, len, amp, type = "sine") => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + at + len * 0.8);
      g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(amp, t + at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
    if (kind === "hit") { tone(180, 70, 0, 0.12, 0.8, "triangle"); tone(900, 300, 0, 0.04, 0.25, "square"); }
    else if (kind === "crit") { tone(220, 60, 0, 0.18, 0.9, "triangle"); tone(1400, 500, 0, 0.06, 0.3, "square"); tone(1800, 1800, 0.06, 0.08, 0.2); }
    else if (kind === "coin") { tone(1568, 1568, 0, 0.08, 0.35, "triangle"); tone(2093, 2093, 0.07, 0.18, 0.35, "triangle"); }
    else if (kind === "treasure") { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone(f, f, i * 0.06, 0.35, 0.22, "triangle")); }
    else if (kind === "floor") { [523, 659, 784].forEach((f, i) => tone(f, f, i * 0.09, 0.22, 0.3, "triangle")); tone(1047, 1047, 0.27, 0.4, 0.3, "triangle"); }
    else if (kind === "roar") { const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = "sawtooth"; o.frequency.setValueAtTime(90, t); o.frequency.linearRampToValueAtTime(140, t + 0.3); o.frequency.exponentialRampToValueAtTime(55, t + 0.9);
      f.type = "lowpass"; f.frequency.value = 700; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.08); g.gain.setValueAtTime(0.9, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 1); o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 1.05); }
    else if (kind === "chest") { tone(300, 120, 0, 0.15, 0.5, "triangle"); [784, 988, 1175, 1568].forEach((f, i) => tone(f, f, 0.15 + i * 0.07, 0.3, 0.25, "triangle")); }
    else if (kind === "ouch") { tone(140, 90, 0, 0.14, 0.5, "sine"); }
    else if (kind === "warn") { tone(520, 520, 0, 0.14, 0.22); tone(390, 390, 0.18, 0.2, 0.22); }
    else if (kind === "forge") { // v145: hammer on steel. Two taps, then the big strike. Inharmonic partials = metal, a noise burst = impact.
      const clang = (at, amp, len) => { [[820, 1], [2265, 0.55], [4430, 0.32], [7300, 0.16]].forEach(([f, a]) => tone(f, f * 0.995, at, len * (1.2 - a * 0.4), amp * a, "sine"));
        const n = ac.createBufferSource(), buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.04), ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
        const bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = "bandpass"; bp.frequency.value = 3000; bp.Q.value = 0.8; g.gain.value = amp * 0.9; n.buffer = buf; n.connect(bp).connect(g).connect(out); n.start(t + at); };
      clang(0, 0.22, 0.35); clang(0.28, 0.26, 0.4); clang(0.62, 0.5, 1.1); tone(140, 90, 0.62, 0.12, 0.35, "triangle"); }
    else if (kind === "buy") { tone(660, 660, 0, 0.08, 0.3, "triangle"); tone(990, 990, 0.08, 0.16, 0.3, "triangle"); }
  }
  const say = (s) => { const e = $("#bw-say"); if (e) e.textContent = s; };
  const floatAt = (b, txt, cls = "") => { if (!b) return; const s = document.createElement("span"); s.className = "cr-float " + cls; s.textContent = txt; b.append(s); setTimeout(() => s.remove(), 900); };

  // ---- Sheet setup ----
  let wisp = null; // { i: bubble index, n: hops so far }
  let curM = null, curN = 0, hauntK = null; // current sheet's hidden map, for haunted-encounter fights
  // A haunted encounter's "fight" choice: hide that monster in a free bubble on the current sheet.
  function haunt(k) {
    if (!curM || !GOB.by[k]) return; const f = []; for (let i = 0; i < curN; i++) if (!(i in curM) && i !== wisp?.i && i !== PK?.at()) { const b = $(`#bw-grid [data-bw="${i}"]`); if (b && !b.classList.contains("pp")) f.push(i); }
    if (!f.length) return; curM[f[Math.floor(Math.random() * f.length)]] = k; hauntK = k;
  }
  function spawn(N, odds) {
    foes = []; wisp = null; hauntK = null; const m = {}; curM = m; curN = N;
    if (isBossFl()) { m[Math.floor(N / 2 - 3 + Math.random() * 6)] = "boss"; return m; }
    setTimeout(() => { placeExtras(N, m); PK?.onSheet(); }, 0);
    const wing = inW() && GOB.wingPick, n = wing ? 3 + Math.floor(Math.random() * 3) : odds === "lots" ? 5 + Math.floor(Math.random() * 4) : 2 + (Math.random() < 0.5 ? 1 : 0);
    while (Object.keys(m).length < n) m[Math.floor(Math.random() * N)] = wing ? (wDef() ? W2().pickIn(wDef()) : GOB.wingPick()) : GOB.pick();
    return m;
  }
  // Rare surprise encounters and wisp trails, placed after the regular goblins.
  // Rare odds per sheet: Mimic 1 in 25, Wishing Toad 1 in 40, Moon Hare 1 in 120. Locked in doubles them.
  function placeExtras(N, m) {
    if (!GOB.by.mimic) return; const free = () => { const f = []; for (let i = 0; i < N; i++) if (!(i in m)) { const b = $(`#bw-grid [data-bw="${i}"]`); if (b && !b.classList.contains("pp")) f.push(i); } return f; };
    const x = fcTier() === 2 ? 2 : 1, roll = Math.random(), rk = roll < x / 120 ? "hare" : roll < x / 120 + x / 40 ? "toad" : roll < x / 120 + x / 40 + x / 25 ? "mimic" : null;
    if (rk) { const f = free(); if (f.length) m[f[Math.floor(Math.random() * f.length)]] = rk; }
    // Wisp trail: only when you're tapping yourself. Tap the glowing bubble, it hops, follow it 5 times. It waits forever.
    if (!A.auto?.() && Math.random() < 0.2) { const f = free(); if (f.length) { wisp = { i: f[Math.floor(Math.random() * f.length)], n: 0 }; paintWisp();
      const r = st(), tip = r.wt0 ? "A wisp is glowing in one bubble. Follow it if you like." : "A wisp is glowing in one bubble. Tap it, it hops, tap it again. Follow it 5 times for a prize. No rush, it waits."; r.wt0 = 1; A.save();
      const e = $("#bw-say"); if (e) e.textContent = `${e.textContent} ${tip}`.trim(); } }
  }
  function paintWisp() { $$("#bw-grid .bw-b.wisp").forEach((b) => { b.classList.remove("wisp"); b.setAttribute("aria-label", "Bubble"); }); if (!wisp) return; const b = $(`#bw-grid [data-bw="${wisp.i}"]`); if (b) { b.classList.add("wisp"); b.setAttribute("aria-label", `Glowing wisp bubble, hop ${wisp.n + 1} of 5. Tap to follow it.`); } }
  function wispPop(b, from) {
    if (!wisp || +b.dataset.bw !== wisp.i) return;
    if (from === "auto") { wisp = null; paintWisp(); say("The wisp drifts off. Wisps only follow people who tap."); return; }
    if (from) { moveWisp(); return; } // a pet or splash popped it: it just hops, no credit
    wisp.n++; const r = st(); r.fc = Math.min(FC_MAX, r.fc + 2);
    if (wisp.n >= 5) {
      wisp = null; paintWisp(); r.wt++; bEv("wisp"); const g = Math.round(8 * 1.12 ** (curFl() - 1) * goldMul()); r.gold += g; let msg = `Wisp trail followed. +${fmt(g)} gold${PK ? PK.mat("em", 1).replace(/[.]$/, "") : ""}`;
      if (Math.random() < 0.5) msg += `. ${giveTri()}`; else msg += ".";
      if (Math.random() < 0.04) msg += ` ${giveRel(false)}`;
      A.save(); snd("treasure"); floatAt(b, "+" + fmt(g), "gold"); say(msg); hud(); checkAch(); return;
    }
    snd("coin"); say(`Wisp ${wisp.n} of 5. It hopped. Find the glow.`); moveWisp(); A.save();
  }
  function moveWisp() { const n = $$("#bw-grid .bw-b:not(.pp):not(.foe)").filter((x) => (!curM || !(x.dataset.bw in curM)) && !x.classList.contains("pk")); if (!n.length) { wisp = null; paintWisp(); return; } wisp.i = +n[Math.floor(Math.random() * n.length)].dataset.bw; paintWisp(); }
  function fcBump(from) {
    const r = st(), was = fcTier(); if (!from) r.fc = Math.min(FC_MAX, r.fc + 1); else if (from === "auto") r.fc = Math.max(0, r.fc - 1); else return;
    r.fcMax = Math.max(r.fcMax || 0, r.fc); const now = fcTier();
    if (now > was) { say(now === 2 ? "Locked in. +50% damage and gold, and better treasure and rare odds while you tap." : "Focused. +25% damage and gold while you tap."); checkAch(); }
    paintFc();
  }
  function paintFc() { const e = $("#cr-fc"); if (!e) return; const r = st(), t = fcTier(); e.innerHTML = fcHtml(); e.className = "cr-fc" + (t ? " on" : ""); }
  const fcHtml = () => { const r = st(), t = fcTier(); return `Focus <b>${r.fc}</b>/${FC_MAX}<span class="cr-fct">${A.auto?.() ? " · paused" : t === 2 ? " · Locked in" : t === 1 ? " · Focused" : ""}</span>`; };
  function hpFor(k) { const fl = curFl(), el = st().el === st().fl && !inW() ? 1.5 : 1; return Math.max(2, Math.round((3 + (HPM[k] ?? 1)) * 1.17 ** (fl - 1) * el * difHp())); }
  function reveal(b, k, gobPop, from) {
    wispPop(b, from); // a wisp sharing a goblin's bubble still counts, then hops clear
    const fl = st().fl;
    if (k === "boss") {
      const wd = inW() ? wDef() : null, wb = inW() && (wd || GOB.by.butler), hs = wb ? null : GOB.active?.(), hb = hs ? (hs.alt && Math.floor(fl / 10) % 2 === 0 ? hs.alt : hs.boss) : null, bs = wb ? (wd ? wd.boss : ["wing", "The Hollow Butler", "butler"]) : hb ? ["h_" + hb[0], hb[1], hb[2]] : BOSS[(Math.floor(fl / 10) - 1) % BOSS.length], base = GOB.by[bs[2]];
      b.classList.add("pp", "gob"); b.style.setProperty("--goo", base[3]);
      b.insertAdjacentHTML("beforeend", `<span class="gb-splat"></span>`);
      if (S().clk.snd !== "off") { snd("roar"); const ac = A.audio(); if (ac && S().clk.gob?.odds !== "off") setTimeout(() => GOB.scream(ac, bs[2], S().clk.vol), 250); }
      const max = Math.round(hpFor(bs[2]) * 8);
      const f = { b, k: bs[2], name: bs[1], hp: max, max, boss: bs[0], hits: 0 }; foes.push(f); paintFoe(f, true); paintHp();
      say(wd ? `${bs[1]} is in charge down here. Pop away.` : wb ? "The Hollow Butler rings his bell. Nobody comes. Pop away." : hs ? `${bs[1]} is visiting for ${hs.name}. Pop away.` : `${bs[1]} blocks the stairs. Pop away.`); return;
    }
    // Normal goblin: the scream and splat come from the classic reveal, silenced if goblin odds are Off.
    gobPop(b, k);
    b.querySelector(".gb-face")?.remove();
    const haunted = k === hauntK && !inW(); if (haunted) hauntK = null;
    const RM = { mimic: 3, toad: 1, hare: 2 }, rare = k in RM, max = Math.round(hpFor(k) * (RM[k] || (haunted ? 2 : 1))), f = { b, k, name: GOB.by[k][1], hp: max, max, hits: 0, rare, haunt: haunted };
    if (haunted) say(`${GOB.by[k][1]} followed you here. Beat it for 4x gold and a treasure.`); foes.push(f); paintFoe(f, true); paintHp();
    if (rare) { const r = st(); r.rs[k] = (r.rs[k] || 0) + 1; A.save(); snd("treasure"); say({ mimic: "A Mimic Chest! It bites, but it's full of loot.", toad: "A Wishing Toad. It won't fight back. Beat it for a full heal and a saved snack.", hare: "A Moon Hare. Very rare. It won't fight back. It might have a relic." }[k]); }
  }
  function paintFoe(f, fresh) {
    const b = f.b; b.classList.add("foe"); if (f.boss) b.classList.add("boss");
    let el = b.querySelector(".cr-foe");
    if (!el) { b.insertAdjacentHTML("beforeend", `<span class="cr-foe${fresh ? " in" : ""}">${f.boss ? `<svg class="cr-crown" viewBox="0 0 40 20" aria-hidden="true"><path d="M2 18 L4 4 L12 12 L20 2 L28 12 L36 4 L38 18Z" fill="#F2C94C" stroke="#7a5a10" stroke-width="1.5"/><circle cx="20" cy="12" r="2.4" fill="#d6455d"/></svg>` : ""}${GOB.face(f.k)}<i class="cr-hp"><b></b></i></span>`); el = b.querySelector(".cr-foe"); }
    el.querySelector(".cr-hp b").style.width = Math.max(0, (f.hp / f.max) * 100) + "%";
    b.classList.toggle("weak", f.weak > 0); let wk = el.querySelector(".cr-wk");
    if (f.weak > 0) { if (!wk) { el.insertAdjacentHTML("beforeend", `<span class="cr-wk" aria-hidden="true"></span>`); wk = el.querySelector(".cr-wk"); } wk.textContent = f.weak; } else wk?.remove();
    b.setAttribute("aria-label", `${f.name}, ${fmt(Math.max(0, f.hp))} of ${fmt(f.max)} health.${f.weak > 0 ? ` Weak spot open for ${f.weak} more pop${f.weak > 1 ? "s" : ""}: tap it for triple damage.` : " Tap to hit."}`);
  }
  const near = (a, b) => { const r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect(); return Math.hypot(r1.x - r2.x, r1.y - r2.y) < r1.width * 1.6; };

  // ---- Combat ----
  function hit(f, mult, from) {
    const w = st().eq; let d = dmgOf() * mult, crit = false; f.hits++;
    if (w === 1 && Math.random() < 0.25) d *= 2;
    if (w === 2 && Math.random() < 0.2) { d *= 3; crit = true; }
    if (w === 4 && f.hits % 5 === 0) { d *= 4; crit = true; }
    if (w === 6 && Math.random() < 1 / 3) { d *= 2; crit = true; }
    let weak = false; if (from === "tap" && f.weak > 0) { d *= 3; weak = crit = true; f.weak = 0; weakCd = WEAK_POPS; }
    if (!f.boss) d *= 1 + 0.05 * mst(f.k); if (weak) bEv("weak");
    d = Math.max(1, Math.round(d)); f.hp -= d;
    snd(crit ? "crit" : "hit"); floatAt(f.b, (weak ? "WEAK SPOT " : crit ? "CRIT " : "") + "-" + fmt(d), crit ? "crit" : "");
    const el = f.b.querySelector(".cr-foe"); if (el) { el.classList.remove("in", "ow"); void el.offsetWidth; el.classList.add("ow"); }
    if (f.hp <= 0) return kill(f);
    paintFoe(f); say(`${f.name}: ${fmt(f.hp)} / ${fmt(f.max)} health`);
    if (w === 3 && !splashBusy && from !== "splash") { const n = $$("#bw-grid .bw-b:not(.pp)").filter((x) => near(x, f.b)); if (n.length) { splashBusy = true; A.popAt(n[Math.floor(Math.random() * n.length)], "splash"); splashBusy = false; } }
  }
  function pickTri() { // commons more likely; the vault row is rare
    const w = TRI.map((_, i) => i < 4 ? 6 : i < 8 ? 3 : 1), tot = w.reduce((a, b) => a + b, 0); let r = Math.random() * tot;
    for (let i = 0; i < TRI.length; i++) if ((r -= w[i]) < 0) return TRI[i]; return TRI[0];
  }
  function giveTri() {
    const r = st(), t = pickTri(), first = !r.tr[t[0]]; r.tr[t[0]] = (r.tr[t[0]] || 0) + 1;
    let msg = first ? `New treasure: ${t[1]}.` : `Found another ${t[1]}.`; setTimeout(() => bEv("tri"), 0);
    const row = Math.floor(TRI.indexOf(t) / 4); if (first && rowDone(row)) msg += ` ${ROWS[row][0]} set complete: ${ROWS[row][1]}.`;
    return msg;
  }
  // Relics: super rare. A first-time Hollow Butler win always gives one you don't have.
  function giveRel(fresh) {
    const r = st(), pool = fresh ? REL.filter(([k]) => !r.rel[k]) : REL, t = (pool.length ? pool : REL)[Math.floor(Math.random() * (pool.length || REL.length))];
    const first = !r.rel[t[0]]; r.rel[t[0]] = (r.rel[t[0]] || 0) + 1;
    return first ? `RELIC: ${t[1]}. Super rare. +4% damage and gold, forever.` : `Another ${t[1]}. Still super rare. Still yours.`;
  }
  const relChance = (f) => (f.boss ? (isWB(f.boss) ? 0.15 : 0.03) : inW() ? 0.01 : 0.0025) * (1 + 0.1 * lv("sack"));
  function kill(f) {
    const r = st(), fl = curFl(); foes = foes.filter((x) => x !== f); r.kills++;
    let g = Math.round((2 + (HPM[f.k] ?? 1)) * 1.12 ** (fl - 1) * goldMul()); if (f.boss) g *= 15; if (f.k === "mimic") g *= f.pk ? 12 : 6; if (f.mb) g *= 5; if (st().el === st().fl && !inW()) g *= 2; if (f.k === "hare") g *= 3; if (f.haunt) { g *= 4; r.hk = (r.hk || 0) + 1; r.hkBy = r.hkBy || {}; r.hkBy[f.k] = (r.hkBy[f.k] || 0) + 1; }
    r.gold += g; let msg = `${f.name} is out. +${fmt(g)} gold.`, treasure = false;
    if (!f.boss && GOB.by[f.k]) { const m0 = mst(f.k); r.kb[f.k] = (r.kb[f.k] || 0) + 1; const m1 = mst(f.k); if (m1 > m0 && BASE().includes(f.k)) msg += ` ${f.name} mastery rank ${m1}: +${m1 * 5}% damage against them.`; }
    if (f.boss) bEv("boss"); else if (f.mb) { bEv("mb"); bEv("kill", f.k); } else bEv("kill", f.k);
    if (r.atk && !f.boss && hpNow() < maxHp()) r.hp++;
    if (f.boss) { r.tro[f.boss] = (r.tro[f.boss] || 0) + 1; msg = `${f.name} defeated. Trophy and +${fmt(g)} gold.`; }
    if (f.k === "toad") { r.hp = maxHp(); r.fsn = (r.fsn || 0) + 1; msg += " Wish granted: full health and a saved snack."; }
    if (f.boss || f.haunt || f.mb || f.k === "gold" || f.k === "mimic" || Math.random() < triChance()) {
      treasure = true; msg += " " + giveTri();
    }
    { const firstW = isWB(f.boss) && (r.tro[f.boss] || 0) === 1; if (firstW || Math.random() < (f.k === "hare" ? 0.35 : f.k === "mimic" || f.haunt ? 0.08 : f.mb ? 0.05 : relChance(f))) { treasure = true; msg += " " + giveRel(firstW); } }
    if (PK) { PK.tallyAdd?.("kn", 1); PK.tallyAdd?.("kh", f.hits || 0); msg += PK.onKill(f); PK.mbCard(f, msg); } A.save(); snd(treasure ? "treasure" : "coin"); say(msg); hud(); checkAch(); paintHp();
    const b = f.b, el = b.querySelector(".cr-foe"); b.classList.remove("foe", "boss", "weak"); b.querySelector(".cr-wk")?.remove(); b.setAttribute("aria-label", "Popped bubble");
    floatAt(b, "+" + fmt(g), "gold");
    if (el) { el.classList.add("out"); setTimeout(() => el.remove(), 500); }
    if (!foes.length && !A.left() && !PK?.open()) A.done(900); // a mini boss card waits for Onward first
  }
  // Every regular pop in crawl mode lands here.
  function onPop(b, from) {
    const r = st(); r.seen = Date.now(); if (koBusy) return; fcBump(from); if (PK?.popped(b, from)) return; wispPop(b, from); if (!from) bEv("pop");
    if (foes.length) { const f = foes.find((x) => near(x.b, b)) || foes[0]; hit(f, near(f.b, b) ? 2 : 1, from); if (!from || from === "auto") { weakTick(); foeTurn(); } }
    else if (Math.random() < 0.08) { const g = Math.max(1, Math.round(Math.ceil(r.fl / 2) * goldMul() * 0.5)); r.gold += g; floatAt(b, "+" + fmt(g), "gold"); snd("coin"); hud(); A.save(); }
    if (!petBusy && lv("pet") && Math.random() < 0.06 * lv("pet")) {
      const n = $$("#bw-grid .bw-b:not(.pp)"); if (n.length) { petBusy = true; setTimeout(() => { const x = n[Math.floor(Math.random() * n.length)]; if (!x.classList.contains("pp")) { A.popAt(x, "pet"); floatAt(x, "pet!", "pet"); } petBusy = false; }, 250); }
    }
  }
  function tap(b, from) { if (koBusy) return; const f = foes.find((x) => x.b === b); if (!f) return; st().seen = Date.now(); fcBump(from === "auto" ? "auto" : undefined); hit(f, 1, from === "auto" ? "auto" : "tap"); weakTick(f); foeTurn(); }
  // Weak spots: sometimes a goblin drops its guard for the next 3 pops. Tap that goblin itself for triple damage.
  // Counted in pops, not seconds, so there's no rush.
  const WEAK_POPS = 3; let weakCd = 0;
  function weakTick(just) {
    for (const f of foes) if (f.weak > 0 && f !== just) { f.weak--; paintFoe(f); if (!f.weak) weakCd = WEAK_POPS + 1; }
    if (weakCd > 0) { weakCd--; return; }
    if (foes.some((f) => f.weak > 0) || !foes.length || Math.random() >= (bfOn("weak") ? 0.35 : 0.15)) return;
    const f = foes[Math.floor(Math.random() * foes.length)]; f.weak = WEAK_POPS; paintFoe(f);
    say(`${f.name} left a weak spot. Tap it in the next ${WEAK_POPS} pops for triple damage.`);
  }
  // Goblins swing back only after you act. No timers. Small hits; a little harder every 10 floors.
  function foeTurn() {
    const r = st(); if (!r.atk || koBusy || !foes.length || bfOn("calm")) return;
    let hp = hpNow(), took = 0, who = null, blocked = null, dodged = null;
    for (const f of foes) { if (f.k === "toad" || f.k === "hare") continue; if (Math.random() < (f.boss ? 0.2 : 0.15) + difSw()) { if (Math.random() < blockCh()) { blocked = f; continue; } if (PK && Math.random() < PK.dodge()) { dodged = f; continue; } took += hitSize(); who = f; } }
    if (!took) { if (blocked) { floatAt(blocked.b, "blocked", "pet"); say(`${blocked.name} swung. Your armor took it.`); } else if (dodged) { floatAt(dodged.b, "dodged", "pet"); say(`${dodged.name} swung. You hopped out of the way.`); } return; }
    { const el = f0(who.b); if (el) { el.classList.remove("in", "ow", "atk"); void el.offsetWidth; el.classList.add("atk"); } }
    r.hp = hp = Math.max(0, hp - took); r.fh = 1; PK?.tallyAdd?.("hl", took); snd("ouch"); paintHp(took);
    if (hp <= 0) return knockout(who);
    if (autoSnack()) return;
    if (hp <= maxHp() * 0.3) say(`Ouch. ${fmt(hp)} health left. ${snacksLeft() > 0 && st().gold >= snackCost() ? "Tap Snack to heal, or beat" : "Beat"} a goblin for +1.`);
    A.save();
  }
  const f0 = (b) => b?.querySelector(".cr-foe");
  function knockout(f) {
    if (foes.some((x) => x.mb)) return retreat(f);
    const r = st(); koBusy = true; r.ko++; r.fh = 0; PK?.tallyAdd?.("ko", 1);
    if (inW()) { const at = r.wg.fl, hw = !wDef(), wn = wName(); r.wg = null; r.hp = maxHp(); A.save(); say(`${f ? f.name : "Something"} chased you out of the ${hw ? "Haunted Wing" : wn} on wing floor ${at}.${hw ? " Set pieces you found are yours." : " Gold you found is yours."} Back to floor ${r.fl}.`); }
    else { const from = r.fl; r.fl = Math.max(1, r.fl - 1); r.hp = maxHp(); A.save();
    // Auto-pop guard: 3 knockouts near the same floor means you've hit the wall. Stop instead of looping all night.
    let wall = "";
    if (A.auto?.()) { r.akN = Math.abs((r.akFl || 0) - from) <= 1 ? (r.akN || 0) + 1 : 1; r.akFl = from; if (r.akN >= 3) { r.akN = 0; A.autoOff?.(); wall = ` Auto-pop stopped: 3 knockouts around floor ${from}. That's the wall. ${canP() ? "Time for a new dungeon." : "Check the Shop for armor and upgrades."}`; } A.save(); }
    say(`${f ? f.name : "The goblins"} knocked you out. ${from > 1 ? `Back to floor ${r.fl}.` : "Fresh sheet."} Gold kept, health refilled.${wall || (canP() ? " A new dungeon would make you tougher (see New dungeon)." : "")}`); }
    setTimeout(() => { koBusy = false; foes = []; A.sheet(); hud(); }, 1200);
  }
  // v144: losing to a wandering mini boss is a retreat, not a knockout: it wanders off, you drop 10% gold, same floor.
  function retreat(f) {
    const r = st(), m = foes.find((x) => x.mb) || f; koBusy = true;
    foes.filter((x) => x.mb).forEach((x) => { x.b?.querySelector(".cr-foe")?.remove(); x.b?.classList.remove("gob"); });
    PK?.tallyMb(); foes = foes.filter((x) => !x.mb); const lost = Math.floor(r.gold * 0.1); r.gold -= lost; r.hp = maxHp(); r.fh = 0; A.save();
    say(`${m ? m.name : "The mini boss"} won that round and wandered off. You dropped ${fmt(lost)} gold. Same floor, health refilled.`);
    setTimeout(() => { koBusy = false; hud(); paintHp(); if (!foes.length && !A.left()) A.done(600); }, 900);
  }
  function cleared() {
    if (!on()) return; const r = st(); if (!inW()) PK?.tallyAdd?.("fl", 1);
    { const clean = r.atk && !r.fh; r.fh = 0; bEv("floor"); if (clean) bEv("nohit"); }
    setTimeout(() => { const m = autoBuy(); if (m) { const e = $("#bw-say"); if (e) e.textContent = `${e.textContent} ${m}`.trim(); } }, 80);
    if (inW()) {
      const at = r.wg.fl; r.hp = maxHp(); snd("floor"); let msg;
      const d = wDef();
      if (d) { // v160: other wings give a strongbox each floor, and the boss gives the trophy
        if (at >= 5) { r.wx = r.wx || {}; r.wx[d.id] = (r.wx[d.id] || 0) + 1; r.wg = null; A.save(); say(`${d.name} cleared. Back to floor ${r.fl}.`); hud(); checkAch(); return; }
        const g = Math.round(20 * 1.12 ** (curFl() - 1) * goldMul()); r.gold += g; r.wg.fl++; A.save();
        say(`Wing floor ${r.wg.fl} of 5. ${d.lines[r.wg.fl - 2] || ""} A strongbox: +${fmt(g)} gold.${r.wg.fl === 5 ? ` ${d.boss[1]} is here.` : ""}`); hud(); checkAch(); return;
      }
      if (at >= 5) {
        r.wc++; r.wg = null; msg = "Haunted Wing cleared.";
        if (!r.cand) { r.cand = true; msg += " The Haunted Candelabra is yours. Equip it in the Bag."; }
        A.save(); say(`${msg} Back to floor ${r.fl}.`); hud(); checkAch(); return;
      }
      const miss = SET.filter(([k]) => !r.ws[k]);
      if (miss.length) { const p = miss[Math.floor(Math.random() * miss.length)]; r.ws[p[0]] = 1; msg = `Found the ${p[1]} (${setN()} of 4).${setFull() ? " Gravewarden set complete: +3 health, hits do 1 less." : ""}`; }
      else { const g = Math.round(20 * 1.12 ** (curFl() - 1) * goldMul()); r.gold += g; msg = `A dusty strongbox: +${fmt(g)} gold.`; }
      r.wg.fl++; A.save(); say(`Wing floor ${r.wg.fl} of 5. ${msg}${r.wg.fl === 5 ? " Someone's ringing a bell." : ""}`); hud(); checkAch(); return;
    } const wasP = canP(); r.fl++; let lad = "";
    if (r.lad != null) { if (r.lad === r.fl - 1 && !isBossFl()) { r.fl++; lad = " You took the ladder down and skipped a floor."; } r.lad = null; }
    r.best = Math.max(r.best, r.fl); r.hp = maxHp(); A.save(); snd("floor");
    if (!wasP && canP()) { setTimeout(() => say(`Floor ${r.fl}. New dungeon unlocked: start over stronger for good. Tap New dungeon to see how it works.`), 50); hud(); checkAch(); return; }
    say((isBossFl() ? `Floor ${r.fl}. Something big lives here.` : r.fl % 10 === 1 ? `Floor ${r.fl}. New area: ${areaOf(r.fl)}.` : `Floor ${r.fl}.`) + lad); hud(); checkAch();
    if (EV?.maybe()) say(`Floor ${r.fl}. Something's on the stairs.`);
    else if (PK) setTimeout(() => PK.afterFloor(), 30);
  }

  // ---- Areas: every 10 floors gets a name, boss on the 10th. Past floor 100 they loop as "Deep" areas. ----
  const AREAS = ["The Packing Room", "Cardboard Caves", "Tape Tunnels", "Foam Forest", "Mailroom Depths", "Lost Sock Sewers", "Static Shelves", "Shredder Hall", "Peanut Pits", "The Sealed Vault"];
  const areaOf = (fl) => { const i = Math.floor((fl - 1) / 10), n = AREAS[i % 10], loop = Math.floor(i / 10); return loop ? `Deep ${n.replace(/^The /, "")}${loop > 1 ? " " + (loop + 1) : ""}` : n; };
  function banner() {
    const r = st(); if (r.ban === false) return "";
    if (inW()) { const d = wDef(); return `<div class="cr-ban wing${d ? " w2" : ""}"${d ? ` style="--wt:${d.tint}"` : ""}><span class="cr-ban-n">Wing floor ${r.wg.fl}<span class="cr-ban-of"> of 5</span></span><span class="cr-ban-a">${esc(wName())}${r.wg.fl === 5 ? (d ? ` · ${esc(d.boss[1])} waits` : " · the Butler waits") : ""}</span></div>`; }
    const inA = ((r.fl - 1) % 10) + 1, boss = isBossFl();
    return `<div class="cr-ban${boss ? " boss" : ""}"><span class="cr-ban-n">Floor ${r.fl}</span><span class="cr-ban-a">${esc(areaOf(r.fl))}<span class="cr-ban-of"> · ${boss ? "boss floor" : `${inA} of 10`}</span></span>${r.pr ? `<span class="cr-ban-of">Dungeon ${r.pr + 1}</span>` : ""}</div>`;
  }
  // ---- HUD and panels ----
  function on() { return !!st().on; }
  function hud() {
    const h = $("#cr-hud"); if (!h) return; const r = st(); setTimeout(() => WX?.kick(), 0);
    if (!r.on) { h.innerHTML = `<button class="btn ghost sm" data-cr="on">Play Bubble Crawl</button>`; bind(h); A.lay?.(); return; }
    const w = W(r.eq);
    h.innerHTML = `${banner()}${PK ? PK.strip() : ""}<div class="cr-stats">${r.ban === false ? `<span class="cr-fl">${inW() ? `${esc(wName())} ${r.wg.fl}/5` : `Floor ${r.fl}`}${r.pr && !inW() ? ` <span class="muted sm">Dungeon ${r.pr + 1}</span>` : ""}</span>` : ""}<span class="cr-gold">${SPR(7)}<b id="cr-g">${fmt(r.gold)}</b></span><span class="cr-w">${SPRW(w)}<span class="sm">${esc(w[0])}</span>${PK && PK.wL(r.eq) ? `<b class="cr-fgl">+${PK.wL(r.eq)}</b>` : ""}</span>${r.atk ? hpHtml() : ""}<span id="cr-fc" class="cr-fc${fcTier() ? " on" : ""}">${fcHtml()}</span>${EV ? EV.chip() : ""}${PK ? PK.pill() : ""}</div>${ribbon()}${autoTxt().length ? `<p class="cr-autos" id="cr-autos"><span>On: ${autoTxt().join(" · ")}.</span><button class="btn ghost sm" data-cr="autooff">Turn off</button></p>` : ""}
      <div class="cr-btns">${chestReady() ? `<button class="btn primary sm" data-cr="chest">${SPR(6)}Welcome back chest</button>` : ""}<button class="btn ghost sm" data-cr="bag" aria-expanded="${!$("#cr-bag").hidden}">Bag</button><button class="btn ghost sm" data-cr="shop" aria-expanded="${!$("#cr-shop").hidden}"${PK?.fgReady?.() ? ' aria-label="Shop. Forge ready"' : ""}>Shop${PK?.fgReady?.() ? ' <span class="cr-cnt cr-fgr">Forge</span>' : ""}</button><button class="btn ghost sm" data-cr="bty" aria-expanded="${!$("#cr-bty").hidden}">Bounties</button><button class="btn ghost sm" data-cr="ach" aria-expanded="${!$("#cr-ach").hidden}" aria-label="Achievements, ${achN()} of ${ACH.length}">Achievements <span class="cr-cnt">${achN()}/${ACH.length}</span></button>${r.best >= 10 || r.pr ? `<button class="btn ${canP() ? "primary" : "ghost"} sm cr-prb" data-cr="pr" aria-expanded="${!$("#cr-pr").hidden}">New dungeon${canP() ? " ready" : ""}</button>` : ""}${inW() ? `<button class="btn ghost sm" data-cr="wleave">Leave wing</button>` : wingOpen() ? `<button class="btn ghost sm" data-cr="wing">Haunted Wing</button>` : ""}<button class="btn ghost sm" data-cr="off">Just pop</button></div>`;
    bind(h); if (PK) PK.bindIn(h); paintWarn(); A.lay?.();
  }
  // v144 bounty ribbon: the 3 bounties as tiny bars under the stats. Tap to open the board.
  function ribbon() {
    const r = st(); if (r.rib === false || inW()) return "";
    const L = btList(), it = L.map((b) => { const p = Math.round(Math.min(b.c, b.n) / b.n * 100); return `<span class="cr-rb"><span class="cr-rb-t">${esc(btShort(b))}</span><i><b style="width:${p}%"></b></i></span>`; }).join("");
    return `<button class="cr-rib" data-cr="bty" aria-label="Bounties: ${esc(L.map((b) => `${btName(b)}, ${Math.min(b.c, b.n)} of ${b.n}`).join("; "))}${r.bd === r.fl ? ". Counting double this floor" : ""}">${r.bd === r.fl ? `<span class="cr-rb-x">x2</span>` : ""}${it}</button>`;
  }
  // Snack: spend gold to heal half your health mid-fight. 2 per floor. Eating isn't a turn, so goblins don't swing.
  const SNK_MAX = 2;
  const snackCost = () => Math.round(6 * 1.06 ** (st().fl - 1)); // ~1 goblin of gold on floor 10; gold income grows faster than this
  const snacksLeft = () => { const r = st(), key = inW() ? "w" + r.wg.fl : r.fl; if (r.snkFl !== key) { r.snkFl = key; r.snk = 0; } return SNK_MAX - (r.snk || 0); };
  const hpHtml = (took) => { const r = st(), m = maxHp(), h = hpNow(), p = Math.round(h / m * 100), c = snackCost(), left = snacksLeft();
    const fr = (r.fsn || 0) > 0, can = fr || r.gold >= c;
    const sn = foes.length && h < m && left > 0 ? `<button class="btn ${can ? "primary" : "ghost"} sm cr-snack" data-cr="snack"${can ? "" : " disabled"} aria-label="Snack: heal ${Math.ceil(m / 2)} for ${fr ? "free" : fmt(c) + " gold"}, ${left} left this floor${can ? "" : `. ${fmt(c - r.gold)} gold short`}">Snack <span class="cr-sc">${fr ? `Free x${r.fsn}` : SPR(7) + fmt(c)}</span></button>` : "";
    return `<span class="cr-mew" id="cr-me"><span class="cr-me${p <= 30 ? " low" : ""}" role="meter" aria-valuemin="0" aria-valuemax="${m}" aria-valuenow="${h}" aria-label="Your health ${h} of ${m}"><span class="sm">Health <b>${h}</b>/${m}${took ? ` <em class="cr-dmg">-${took}</em>` : ""}</span><i><b style="width:${p}%"></b></i></span>${sn}</span>`; };
  // Auto-snack (Bag setting, off by default): after a goblin hit leaves you at or under the line, eat one for you. Saved snacks first.
  function autoSnack() {
    const r = st(), at = r.asn | 0; if (!at || !foes.length || hpNow() > maxHp() * at / 100) return false;
    const before = r.snk || 0; snack(true); if ((r.snk || 0) === before) return false;
    r.asnN = (r.asnN || 0) + 1; A.save(); return true;
  }
  // Auto-buy (Bag setting, off by default): only while auto-pop is on, after each floor. Buys the cheapest useful
  // thing (next weapon, next armor, shop upgrades) until gold runs low, always keeping 2 snacks' worth for Auto-snack.
  function autoBuy() {
    const r = st(); if (!r.abuy || !A.auto?.()) return ""; const got = [];
    for (let n = 0; n < 12; n++) {
      const keep = 2 * snackCost(), opts = [];
      const w = wOk(r.own + 1) && WPN[r.own + 1]; if (w) opts.push([w[2], () => { const best = r.eq === r.own; r.own++; if (best) r.eq = r.own; return w[0]; }]);
      const a = aOk(r.arm) && ARM[r.arm]; if (a) opts.push([a[2], () => { r.arm++; return a[0]; }]);
      UPG.forEach((u) => { if (lv(u[0]) < u[4]) opts.push([upCost(u), () => { r.up[u[0]] = lv(u[0]) + 1; return "+" + u[1]; }]); });
      const ok = opts.filter(([c]) => r.gold - c >= keep).sort((x, y) => x[0] - y[0]); if (!ok.length) break;
      r.gold -= ok[0][0]; got.push(ok[0][1]()); st();
    }
    if (!got.length) return ""; r.abN = (r.abN || 0) + got.length; A.save(); snd("buy"); hud(); checkAch();
    const ups = got.filter((x) => x[0] === "+"), gear = got.filter((x) => x[0] !== "+");
    const parts = [...gear, ...(ups.length === 1 ? [ups[0].slice(1)] : ups.length ? [`${ups.length} upgrades`] : [])];
    return `Auto-buy: ${parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : parts[0]}.`;
  }
  function snack(auto) {
    const r = st(), fr = (r.fsn || 0) > 0, c = fr ? 0 : snackCost(); if (koBusy || snacksLeft() <= 0 || r.gold < c || hpNow() >= maxHp()) return;
    const heal = Math.min(maxHp() - r.hp, Math.ceil(maxHp() / 2)); if (fr) r.fsn--; else r.gold -= c; r.snk = (r.snk || 0) + 1; r.hp += heal; A.save(); snd("buy");
    say(`${auto ? "Auto-snack" : "Snack break"}. +${heal} health ${fr ? "from a saved snack" : `for ${fmt(c)} gold`}.${snacksLeft() ? ` ${snacksLeft()} more this floor.` : " That was the last one this floor."}`); hud();
  }
  // ---- Warnings (optional, set in the Bag). Plain banner above the sheet: no flashing, no timers. ----
  const WRN = () => Object.assign({ hp: true, at: 30, beep: false, boss: true }, st().warn || {});
  const hitSize = () => Math.max(1, Math.ceil(Math.ceil(curFl() / 10) * difHit()) - (setFull() ? 1 : 0));
  let wasLow = false;
  function paintWarn() {
    const box = $("#cr-warn"); if (!box) return; const r = st(), w = WRN(); let cls = "", html = "";
    const h = hpNow(), m = maxHp(), low = r.on && r.atk && w.hp && foes.length > 0 && h > 0 && h <= m * w.at / 100 && !bfOn("calm");
    if (low) {
      const fr = (r.fsn || 0) > 0, c = snackCost(), left = snacksLeft(), can = left > 0 && (fr || r.gold >= c), worst = hitSize() * foes.length;
      cls = h <= worst ? "bad" : "low";
      html = `<b>Health low: ${h} of ${m}.</b> <span>${h <= hitSize() ? "One more hit could knock you out." : h <= worst ? "A bad turn could knock you out." : "Heal up when you can."} ${can ? "" : left > 0 ? "Not enough gold for a snack. Beat a goblin for +1." : "No snacks left this floor. Beat a goblin for +1."}</span>${can ? `<button class="btn primary sm" data-cr="snack">Snack: +${Math.min(m - h, Math.ceil(m / 2))} health</button>` : ""}`;
      if (!wasLow && w.beep) { snd("warn"); navigator.vibrate?.(60); }
    } else if (r.on && w.boss && inW() && r.wg.fl === 4) {
      cls = "info"; html = `<b>${esc(wDef() ? wDef().boss[1] : "The Hollow Butler")} is next.</b> <span>Last wing floor. Top up health first if you can.</span>`;
    } else if (r.on && w.boss && !inW() && !isBossFl() && (r.fl + 1) % 10 === 0) {
      cls = "info"; html = `<b>Boss on the next floor.</b> <span>Good time to check the Shop.${r.atk ? ` After it, goblins hit for ${hitSize() + 1}.` : ""}</span>`;
    }
    wasLow = low;
    if (!html) { box.hidden = true; box.dataset.k = ""; return; }
    const k = cls + html; if (box.dataset.k !== k) { box.className = "cr-warn " + cls; box.innerHTML = html; box.dataset.k = k; bind(box); }
    box.hidden = false;
  }
  function paintHp(ouch) { paintWarn(); const e = $("#cr-me"); if (!e) return; e.outerHTML = hpHtml(ouch); const n = $("#cr-me"); bind(n); if (ouch) { const mt = n.querySelector(".cr-me"); mt.classList.add("ouch"); setTimeout(() => mt.classList.remove("ouch"), 400); } }
  const chestReady = () => { const r = st(); return r.chest || (Date.now() - r.seen > 8 * 36e5 && (r.chest = 1)); };
  function claimChest() {
    const r = st(), days = Math.min(3, Math.max(1, Math.floor((Date.now() - r.seen) / 864e5) + 1));
    const g = Math.round(20 * 1.12 ** (r.fl - 1) * goldMul() * days); r.gold += g; r.chest = 0; r.seen = Date.now(); A.save();
    snd("chest"); say(`Welcome back. The chest had ${fmt(g)} gold in it.`); hud();
  }
  const PANELS = { bty: () => paintBty(), bag: () => paintBag(), shop: () => paintShop(), ach: () => paintAch(), pr: () => paintPr() };
  // Prestige, explained for people who've never heard the word.
  function paintPr() {
    const r = st(), box = $("#cr-pr"), n = r.pr, pct = (k) => `+${k * 25}%`;
    box.innerHTML = `<h3 class="cr-h">New dungeon <span class="muted sm">(games call this prestige)</span></h3>
      <p>Start over at floor 1, but stronger for good. Every new dungeon stacks.</p>
      <ul class="cr-pr-l"><li><b>You keep</b> treasures, relics, trophies, achievements, the Gravewarden set, and the Candelabra.</li><li><b>You reset</b> floor, gold, weapons, armor, shop upgrades, and forge levels. Your level goes back to 1; each stat keeps 1 trained point, and you start with extra stat points (up to 8).</li><li><b>Also kept</b> forge materials, charms, relic polish, and mini boss keepsakes. Each new dungeon raises the stat cap by 2.</li><li><b>You gain</b> +25% damage, +25% gold, and +2 max health. Forever.</li></ul>
      <p class="sm muted">Why: deep floors hit hard and goblins get tanky. A new dungeon gets you back there faster and tougher.</p>
      <p class="sm">Now: dungeon ${n + 1}, ${n ? `${pct(n)} damage and gold, +${2 * n} health` : "no bonus yet"}. After: dungeon ${n + 2}, ${pct(n + 1)} damage and gold, +${2 * (n + 1)} health.</p>
      ${canP() ? `<button class="btn primary" data-cr="prestige">Start dungeon ${n + 2}</button><p class="sm muted">Asks once more before it resets.</p>` : `<p class="clk-note">Unlocks at floor 20. Your best so far: floor ${r.best}.</p>`}`;
    bind(box);
  }
  // Keep the eyes in one place: opening a panel scrolls to it, closing scrolls back to the bubbles.
  // A pinned "Back to bubbles" button shows while any panel is open, since the HUD is off screen by then.
  const PIDS = ["cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr", "bw-log", "bw-snd"];
  function center(el) { // v125: panels live in the game menu sheet; the play area never scrolls
    if (!el || el.hidden) return;
    const b = el.closest(".bwg-sh-body"); if (b) b.scrollTop = 0;
  }
  const toBubbles = () => center($("#cr-ev")?.hidden === false ? $("#cr-ev") : $("#bw-grid"));
  function syncBack() { const b = $("#cr-back"); if (b) b.hidden = !PIDS.some((id) => $("#" + id) && !$("#" + id).hidden); A.lay?.(); }
  function closeAll() { PIDS.forEach((id) => { const p = $("#" + id); if (p) p.hidden = true; }); $("#bw-gob")?.setAttribute("aria-expanded", "false"); $("#bw-sndb")?.setAttribute("aria-expanded", "false"); syncBack(); hud(); toBubbles(); }
  function panel(which) {
    const show = $("#cr-" + which), open = show.hidden;
    for (const k in PANELS) { const p = $("#cr-" + k); if (p) p.hidden = true; }
    show.hidden = !open; if (open) PANELS[which]();
    $("#bw-log").hidden = true; if ($("#bw-snd")) $("#bw-snd").hidden = true; $("#bw-gob")?.setAttribute("aria-expanded", "false"); $("#bw-sndb")?.setAttribute("aria-expanded", "false"); hud(); syncBack();
    if (open) center(show); else toBubbles();
  }
  function paintBag() {
    const r = st(), box = $("#cr-bag");
    const WL = r.cand ? [...WPN, CAND] : WPN;
    const wl = WL.map((w, i) => i <= r.own || i === 6 ? `<li class="${i === r.eq ? "on" : ""}">${SPRW(w)}<span><b>${esc(w[0])}</b>${PK && PK.wL(i) ? ` <b class="cr-fgl">+${PK.wL(i)}</b>` : ""} <span class="muted sm">${w[1]} dmg</span><br><span class="sm">${esc(w[3])}</span></span>${i === r.eq ? `<span class="sm cr-tag">Equipped</span>` : `<button class="btn ghost sm" data-eq="${i}">Equip</button>`}</li>` : `<li class="cr-un"><span class="cr-spr q">?</span><span><b>???</b><br><span class="muted sm">Unlock in the shop.</span></span></li>`).join("");
    const shelf = [0, 1, 2].map((row) => `<div class="cr-row"><p class="sm"><b>${ROWS[row][0]}</b> <span class="muted">${rowDone(row) ? "Complete: " : "Set bonus: "}${ROWS[row][1]}</span></p><div class="cr-shelf">${TRI.slice(row * 4, row * 4 + 4).map(([k, nm, bl], j) => r.tr[k] ? `<button type="button" class="cr-tri" data-tri="${row * 4 + j}" aria-label="${esc(nm)}">${SPR(8 + row * 4 + j)}${r.tr[k] > 1 ? `<i>x${r.tr[k]}</i>` : ""}</button>` : `<span class="cr-tri un" aria-label="Not found yet">?</span>`).join("")}</div></div>`).join("");
    const tro = BOSS.map(([k, nm]) => `<li class="${r.tro[k] ? "" : "cr-un"}">${r.tro[k] ? SPR(20) : `<span class="cr-spr q">?</span>`}<span><b>${r.tro[k] ? esc(nm) : "???"}</b><br><span class="muted sm">${r.tro[k] ? `Beaten ${r.tro[k]}x` : "Waits on a floor ending in 0."}</span></span></li>`).join("");
    const hs = GOB.active?.(), HB = GOB.HBOSS || [];
    const WL2 = W2() ? W2().W : [], hsN = (k) => GOB.SEASON_NAMES?.[k] || k;
    const wtro = WL2.length ? `<h3 class="cr-h">Wing trophies <span class="muted sm">${WL2.filter((w) => r.tro[w.boss[0]]).length}/${WL2.length}</span></h3><p class="sm muted">Other wings show up at random as a door once the Haunted Wing is open. Holiday wings only open during their holiday.</p><ul class="cr-list">${WL2.map((w) => { const c = r.tro[w.boss[0]]; return `<li class="${c ? "" : "cr-un"}">${c ? SPR(20) : `<span class="cr-spr q">?</span>`}<span><b>${c ? esc(w.boss[1]) : "???"}</b><br><span class="muted sm">${c ? `Beaten ${c}x · ${esc(w.name)}` : w.season ? `Waits in a holiday wing (${esc(hsN(w.season))}).` : "Waits at the end of a wing that comes and goes."}</span></span></li>`; }).join("")}</ul>` : "";
    const htro = HB.length ? `<h3 class="cr-h">Holiday trophies <span class="muted sm">${hTro()}/${HB.length}</span></h3><p class="sm muted">${hs ? (hs.alt ? `For ${esc(hs.name)}, ${esc(hs.boss[1])} guards floors 10, 30, 50 and up. ${esc(hs.alt[1])} guards 20, 40, 60 and up.` : `${esc(hs.boss[1])} is guarding floors ending in 0 for ${esc(hs.name)}.`) : "Holiday bosses replace the regular ones around holidays."}</p><ul class="cr-list">${HB.map(([k, nm, fk, , sn]) => { const c = r.tro["h_" + k]; return `<li class="${c ? "" : "cr-un"}">${c ? SPR(20) : `<span class="cr-spr q">?</span>`}<span><b>${c ? esc(nm) : "???"}</b><br><span class="muted sm">${c ? `Beaten ${c}x · ${esc(sn)}` : `Visits around ${esc(sn)}.`}</span></span></li>`; }).join("")}</ul>` : "";
    const autos = `<h3 class="cr-h" id="cr-autoh">Auto helpers <span class="muted sm">${autoTxt().length ? autoTxt().length + " on" : "all off"}</span></h3>
      <p class="clk-note">Both start off. Nothing turns them on for you.${autoTxt().length ? ` <button class="btn ghost sm" data-cr="autooff">Turn all off</button>` : ""}</p>
      <p class="sm cr-wl">Auto-buy</p><div class="chips" role="radiogroup" aria-label="Auto-buy">${[[0, "Off"], [1, "On"]].map(([v, t]) => `<button class="chip" role="radio" aria-checked="${(r.abuy ? 1 : 0) === v}" data-cr="abuy${v}">${t}</button>`).join("")}</div>
      <p class="clk-note">Only while Auto-pop is on. After each floor it buys the cheapest useful thing: next weapon, next armor, or a shop upgrade. Keeps 2 snacks of gold. Never starts a new dungeon.${r.abN ? ` Bought so far: ${fmt(r.abN)}.` : ""}</p>
      <p class="sm cr-wl">Auto-snack (auto health)</p><div class="chips" role="radiogroup" aria-label="Auto-snack">${[[0, "Off"], [30, "At 30%"], [50, "At 50%"]].map(([v, t]) => `<button class="chip" role="radio" aria-checked="${(r.asn | 0) === v}" data-cr="asn${v}">${t}</button>`).join("")}</div>
      <p class="clk-note">Eats a snack for you when a goblin hit drops your health to the line. Saved free snacks first, then gold. Still 2 per floor.${r.atk ? "" : " Goblins fight back is off, so it has nothing to do right now."}${r.asnN ? ` Auto-snacks so far: ${fmt(r.asnN)}.` : ""}</p>`;
    box.innerHTML = `${PK ? PK.bag() : ""}${autos}<h3 class="cr-h">Weapons</h3><ul class="cr-list">${wl}</ul>
      <h3 class="cr-h">Treasure shelf</h3><p class="cr-tri-say sm muted" id="cr-tri-say">Tap a treasure to read it. Fill a row for a permanent bonus.</p>${shelf}
      <h3 class="cr-h">Relics <span class="muted sm">${relN()}/${REL.length}</span></h3><p class="sm muted">Super rare. Kept forever. Each one: +4% damage and gold. Polish them with Moon Gems at the forge.</p><div class="cr-shelf cr-rel">${REL.map(([k, nm], j) => r.rel[k] ? `<button type="button" class="cr-tri" data-rel="${j}" aria-label="${esc(nm)}">${SPR2(j)}${r.rel[k] > 1 ? `<i>x${r.rel[k]}</i>` : ""}${PK && st().rup?.[k] ? `<b class="cr-rupl">+${st().rup[k]}</b>` : ""}</button>` : `<span class="cr-tri un" aria-label="Not found yet">?</span>`).join("")}</div>
      <h3 class="cr-h">Armor</h3><ul class="cr-list">${r.arm ? `<li class="on">${SPR2(ARM[r.arm - 1][4])}<span><b>${esc(ARM[r.arm - 1][0])}</b><br><span class="sm">${esc(ARM[r.arm - 1][3])}</span></span><span class="sm cr-tag">Worn</span></li>` : `<li class="cr-un"><span class="cr-spr q">?</span><span><b>No armor yet</b><br><span class="muted sm">Buy some in the Shop.</span></span></li>`}</ul>
      <p class="sm"><b>Gravewarden set</b> <span class="muted">${setN()}/4 · ${setFull() ? "Complete: +3 health, hits do 1 less" : "Each piece blocks +4%. All four: +3 health, hits do 1 less"}</span></p><div class="cr-shelf">${SET.map(([k, nm, , sp]) => r.ws[k] ? `<button type="button" class="cr-tri" data-set="${k}" aria-label="${esc(nm)}">${SPR2(sp)}</button>` : `<span class="cr-tri un" aria-label="Not found yet">?</span>`).join("")}</div>
      <p class="sm muted">Block chance now: ${Math.round(blockCh() * 100)}%. ${wingOpen() ? `Set pieces come from the Haunted Wing.${r.wc ? ` Wing clears: ${r.wc}.` : ""}` : "Set pieces come from the Haunted Wing, which opens at floor 15."}</p>
      <h3 class="cr-h">Trophies</h3><ul class="cr-list">${tro}<li class="${r.tro.wing ? "" : "cr-un"}">${r.tro.wing ? SPR2(18) : `<span class="cr-spr q">?</span>`}<span><b>${r.tro.wing ? "The Hollow Butler" : "???"}</b><br><span class="muted sm">${r.tro.wing ? `Beaten ${r.tro.wing}x` : "Waits at the end of the Haunted Wing."}</span></span></li></ul>${wtro}${htro}
      <p class="sm muted">Best floor ${r.best}. Goblins beaten ${fmt(r.kills)}. Damage per hit ${fmt(dmgOf())}.</p>
      <h3 class="cr-h">Challenge</h3><div class="chips" role="radiogroup" aria-label="Challenge">${DIF.map(([n], i) => `<button class="chip" role="radio" aria-checked="${dif() === i}" data-cr="dif${i}">${n}</button>`).join("")}</div><p class="clk-note">${DIF[dif()][1]} Change it any time; it takes effect on the next goblin.</p>
      <h3 class="cr-h">Goblins fight back</h3><div class="chips" role="radiogroup" aria-label="Goblins fight back"><button class="chip" role="radio" aria-checked="${!!r.atk}" data-cr="atk1">On</button><button class="chip" role="radio" aria-checked="${!r.atk}" data-cr="atk0">Off</button></div>
      <p class="clk-note">${r.atk ? `When you pop (Auto-pop too), goblins on the sheet sometimes swing back. Armor can block a swing. Health ${hpNow()}/${maxHp()}. Beating a goblin heals 1, a new floor heals all. Mid-fight, Snack heals half for gold, twice per floor. A glowing goblin has a weak spot: tap it within 3 pops for triple damage. Knocked out means back one floor, gold kept.${r.ko ? ` Knockouts so far: ${r.ko}.` : ""}` : "Off: goblins just take hits. Nothing can knock you back."}</p>
      <h3 class="cr-h">Focus</h3><p class="clk-note">Every bubble you pop yourself adds 1 Focus, up to 50. Auto-pop lets it drift down by 1 a pop. At 25 you're Focused: +25% damage and gold. At 50 you're Locked in: +50%, better treasure odds, and double the odds of rare encounters. It counts pops, never time. Wisps only show up when you're tapping: follow one for 5 hops for a prize.</p>
      <h3 class="cr-h">Rare encounters</h3><p class="clk-note">${["mimic", "toad", "hare"].map((k) => r.rs[k] ? `<b>${esc(GOB.by[k]?.[1] || k)}</b> seen ${r.rs[k]}x` : "??? not seen yet").join(" · ")}. They show up on any floor, now and then.</p>
      <h3 class="cr-h">Floor banner</h3><div class="chips" role="radiogroup" aria-label="Floor banner">${[[1, "On"], [0, "Off"]].map(([v, t]) => `<button class="chip" role="radio" aria-checked="${(r.ban === false ? 0 : 1) === v}" data-cr="ban${v}">${t}</button>`).join("")}</div>
      <p class="clk-note">The big floor number and area name above the bubbles. Every 10 floors is a new area, with a boss on the last floor.</p>
      <h3 class="cr-h">Warnings</h3>${(() => { const w = WRN(), ch = (lbl, on, a1, a0, t1 = "On", t0 = "Off") => `<p class="sm cr-wl">${lbl}</p><div class="chips" role="radiogroup" aria-label="${lbl}"><button class="chip" role="radio" aria-checked="${on}" data-cr="${a1}">${t1}</button><button class="chip" role="radio" aria-checked="${!on}" data-cr="${a0}">${t0}</button></div>`;
        return ch("Health low", w.hp, "wh1", "wh0") + (w.hp ? ch("Warn at", w.at === 30, "wa30", "wa50", "30% health", "50% health") + ch("Beep when it starts", w.beep, "wx1", "wx0") : "") + ch("Boss ahead", w.boss, "wb1", "wb0"); })()}
      <p class="clk-note">A plain banner above the sheet. Health low only shows mid-fight with Goblins fight back on. Boss ahead shows on the floor before a boss.</p>
      ${EV ? EV.bag() : ""}
      <h3 class="cr-h">New dungeon</h3><p class="clk-note">${canP() ? "Ready. Start over stronger for good." : `Unlocks at floor 20 (best so far ${r.best}).`} <button class="btn ghost sm" data-cr="pr">How it works</button></p>
      <p class="clk-note">No timers, nothing decays, and it saves after every pop.</p>`;
    $$("[data-eq]", box).forEach((b) => b.onclick = () => { r.eq = +b.dataset.eq; A.save(); snd("buy"); paintBag(); hud(); });
    $$("[data-tri]", box).forEach((b) => b.onclick = () => { const t = TRI[+b.dataset.tri]; $("#cr-tri-say").textContent = `${t[1]}: ${t[2]}`; });
    $$("[data-rel]", box).forEach((b) => b.onclick = () => { const t = REL[+b.dataset.rel]; say(`${t[1]}: ${t[2]}`); });
    $$("[data-set]", box).forEach((b) => b.onclick = () => { const t = SET.find((x) => x[0] === b.dataset.set); say(`${t[1]}: ${t[2]}`); });
    box.insertAdjacentHTML("beforeend", saveHtml()); if (PK) box.insertAdjacentHTML("beforeend", PK.tallyHtml()); bind(box); if (PK) PK.bindIn(box);
  }
  function paintAch() {
    const r = st(), box = $("#cr-ach"), n = achN();
    const groups = ["Treasures", "Trophies", "Milestones"].map((g) => {
      const items = ACH.filter((a) => a[1] === g).map(([k, , nm, d, sp, f]) => {
        const has = r.ach[k], [c, goal] = f(), cur = Math.min(c, goal), pct = Math.round(cur / goal * 100);
        const when = has ? new Date(has).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "";
        return `<li class="${has ? "cr-got" : "cr-un"}">${has ? SPRK(sp) : `<span class="cr-spr q">?</span>`}<span><b>${esc(nm)}</b><br><span class="sm">${esc(d)}</span>${has ? `<br><span class="sm cr-tag">Earned ${when}</span>` : `<span class="cr-bar" role="progressbar" aria-label="${esc(nm)} progress" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${cur}"><b style="width:${pct}%"></b></span><span class="sm muted">${fmt(cur)} / ${fmt(goal)}</span>`}</span></li>`;
      }).join("");
      const got = ACH.filter((a) => a[1] === g && r.ach[a[0]]).length, all = ACH.filter((a) => a[1] === g).length;
      return `<h3 class="cr-h">${g} <span class="muted sm">${got}/${all}</span></h3><ul class="cr-list">${items}</ul>`;
    }).join("");
    box.innerHTML = `<p class="sm"><b>${n}</b> of ${ACH.length} earned.${n === ACH.length ? " All of them. The goblins are filing a complaint." : ""}</p>${groups}<p class="clk-note">Achievements stay through new dungeons. They're for bragging rights only.</p>`;
  }
  function paintShop() {
    const r = st(), box = $("#cr-shop"), nx = r.own + 1;
    const short = (c) => r.gold >= c ? "" : `<span class="cr-need">${fmt(c - r.gold)} short</span>`; // v156: say how far off a grey buy is
    const wpn = nx < WPN.length ? `<li>${SPR(WPN[nx][4])}<span><b>${esc(WPN[nx][0])}</b> <span class="muted sm">${WPN[nx][1]} dmg</span><br><span class="sm">${esc(WPN[nx][3])}</span></span>${wOk(nx) ? `<button class="btn ${r.gold >= WPN[nx][2] ? "primary" : "ghost"} sm" data-buyw ${r.gold >= WPN[nx][2] ? "" : "disabled"}>${fmt(WPN[nx][2])}${short(WPN[nx][2])}</button>` : `<span class="sm cr-tag">Unlocks at floor ${WG[nx]}</span>`}</li>` : `<li>${SPR(5)}<span><b>Every weapon owned.</b><br><span class="sm muted">The Noodle is final. There is nothing above the Noodle.</span></span></li>`;
    const ups = UPG.map((u) => { const l = lv(u[0]), mx = l >= u[4], c = upCost(u); return `<li><span class="cr-lv">${l}/${u[4]}</span><span><b>${esc(u[1])}</b><br><span class="sm">${esc(u[2])}</span></span>${mx ? `<span class="sm cr-tag">Maxed</span>` : `<button class="btn ${r.gold >= c ? "primary" : "ghost"} sm" data-buyu="${u[0]}" ${r.gold >= c ? "" : "disabled"}>${fmt(c)}${short(c)}</button>`}</li>`; }).join("");
    const an = ARM[r.arm], arm = an ? `<li>${SPR2(an[4])}<span><b>${esc(an[0])}</b><br><span class="sm">${esc(an[3])}</span></span>${aOk(r.arm) ? `<button class="btn ${r.gold >= an[2] ? "primary" : "ghost"} sm" data-buya ${r.gold >= an[2] ? "" : "disabled"}>${fmt(an[2])}${short(an[2])}</button>` : `<span class="sm cr-tag">Unlocks at floor ${AG[r.arm]}</span>`}</li>` : `<li>${SPR2(12)}<span><b>Best armor owned.</b><br><span class="sm muted">The Bathrobe holds. The belt does not.</span></span></li>`;
    box.innerHTML = `<p class="sm">You have <b>${fmt(r.gold)}</b> gold.</p><h3 class="cr-h">Next weapon</h3><ul class="cr-list">${wpn}</ul><h3 class="cr-h">Next armor</h3><ul class="cr-list">${arm}</ul><h3 class="cr-h">Upgrades</h3><ul class="cr-list">${ups}</ul>${PK ? PK.forgeHtml() : ""}`;
    if (PK) PK.bindIn(box);
    const bw = $("[data-buyw]", box); if (bw) bw.onclick = () => { const w = WPN[r.own + 1]; if (!w || r.gold < w[2] || !wOk(r.own + 1)) return; r.gold -= w[2]; r.own++; r.eq = r.own; st(); A.save(); snd("buy"); say(`Equipped the ${w[0]}.`); paintShop(); hud(); checkAch(); };
    const ba = $("[data-buya]", box); if (ba) ba.onclick = () => { const a = ARM[r.arm]; if (!a || r.gold < a[2] || !aOk(r.arm)) return; r.gold -= a[2]; r.arm++; st(); A.save(); snd("buy"); say(`Wearing the ${a[0]}.`); paintShop(); hud(); checkAch(); };
    $$("[data-buyu]", box).forEach((b) => b.onclick = () => { const u = UPG.find((x) => x[0] === b.dataset.buyu), c = upCost(u); if (r.gold < c || lv(u[0]) >= u[4]) return; r.gold -= c; r.up[u[0]] = lv(u[0]) + 1; A.save(); snd("buy"); say(`${u[1]} is now level ${r.up[u[0]]}.`); paintShop(); hud(); });
  }
  let pConfirm = 0;
  // The Bag button and (v152) the Haunted stairway door both come in here.
  function enterWing(door, id) { const r = st(); if (!wingOpen() || inW()) return;
    const d = id && W2()?.BY[id]; if (d) { r.wg = { fl: 1, id }; foes = []; A.save(); closeAll(); EV?.hide(); A.sheet(); say(`${d.intro} Five floors, a strongbox on each, and ${d.boss[1]} at the end. Leave or finish, and you're back on floor ${r.fl}.`); hud(); return; }
    r.wg = { fl: 1 }; foes = []; A.save(); closeAll(); EV?.hide(); A.sheet(); say(`${door ? "The stairs creak. " : ""}The Haunted Wing. Five floors of things that aren't goblins. Each floor gives a piece of the Gravewarden set, and the Hollow Butler waits at the end. ${door ? `Leave or finish, and you're back on floor ${r.fl}.` : "Leave any time."}`); hud(); }
  // v150 game save code: just the Bubble Crawl save, as text you can paste into notes or an email. Loading it leaves the task list alone.
  const SVP = "NMBC1.";
  const svMake = () => { const j = JSON.stringify({ v: 1, t: Date.now(), rpg: st() }); return SVP + btoa(unescape(encodeURIComponent(j))); };
  const svRead = (txt) => {
    const s = String(txt || "").replace(/\s+/g, ""); if (!s.startsWith(SVP) || s.length > 400000) return null;
    let j; try { j = decodeURIComponent(escape(atob(s.slice(SVP.length)))); } catch (e) { return null; }
    if (/[<>&]/.test(j)) return null; // game text never has these; keeps pasted junk out of the page
    let d; try { d = JSON.parse(j); } catch (e) { return null; }
    const g = d && d.rpg; if (!g || typeof g !== "object" || Array.isArray(g) || !(g.fl >= 1) || !(g.best >= 1)) return null;
    return d;
  };
  let svPend = null;
  const saveHtml = () => `<details class="cr-tl cr-gsv"><summary class="sm">Game save code</summary>
    <p class="sm muted">Your whole game as one line of text. Copy it into your notes or an email to yourself. On a new phone, paste it here and tap Load. Your task list isn't touched. (Settings > Download backup saves everything, game included.)</p>
    <button class="btn ghost sm" data-cr="svc">Copy save code</button>
    <textarea rows="3" class="cr-tlt" id="cr-svin" aria-label="Paste a save code" placeholder="Paste a save code here"></textarea>
    <button class="btn ghost sm" data-cr="svl">Load</button> <span class="sm muted" id="cr-svmsg" aria-live="polite"></span></details>`;
  function bind(root) {
    $$("[data-cr]", root).forEach((b) => b.onclick = () => {
      const a = b.dataset.cr, r = st();
      if (a === "on" || a === "off") { r.on = a === "on"; A.save(); $("#cr-bty").hidden = $("#cr-bag").hidden = $("#cr-shop").hidden = $("#cr-ach").hidden = $("#cr-pr").hidden = true; say(r.on ? `Floor ${r.fl}. Pop to fight.` : "Just bubble wrap. Goblins still scream, nobody fights."); A.sheet(); hud(); if (r.on) EV?.render(); else EV?.hide(); syncBack(); }
      else if (a in PANELS) panel(a);
      else if (a === "chest") claimChest();
      else if (a === "snack") snack();
      else if (a === "wing" && wingOpen() && !inW()) enterWing();
      else if (a === "wleave" && inW()) { const hw = !wDef(); r.wg = null; foes = []; A.save(); A.sheet(); say(`Back to floor ${r.fl}. ${hw ? "Set pieces" : "Gold"} you found ${hw ? "are" : "is"} yours.`); hud(); }
      else if (/^w[hxb][01]$|^wa(30|50)$/.test(a)) { const w = WRN(); if (a[1] === "a") w.at = +a.slice(2); else w[{ h: "hp", x: "beep", b: "boss" }[a[1]]] = a[2] === "1"; r.warn = w; A.save(); paintBag(); paintWarn(); }
      else if (a === "ban0" || a === "ban1") { r.ban = a === "ban1"; A.save(); paintBag(); hud(); say(r.ban ? "Floor banner on." : "Floor banner off. The floor number is still in the stats row."); }
      else if (a === "autooff") { r.abuy = false; r.asn = 0; A.save(); if (!$("#cr-bag").hidden) paintBag(); hud(); say("Auto-buy and Auto-snack are off. Turn them back on in the Bag, under Auto helpers."); }
      else if (a === "abuy0" || a === "abuy1") { r.abuy = a === "abuy1"; A.save(); paintBag(); hud(); say(r.abuy ? "Auto-buy on. It shops after each floor while Auto-pop runs." : "Auto-buy off."); }
      else if (/^asn(0|30|50)$/.test(a)) { r.asn = +a.slice(3); A.save(); paintBag(); hud(); say(r.asn ? `Auto-snack on. It eats one when you drop to ${r.asn}% health.` : "Auto-snack off."); if (r.asn && hpNow() > 0) autoSnack(); }
      else if (a === "sto1" || a === "sto0") { r.sto = a === "sto1"; if (!r.sto) { r.evP = null; EV?.hide(); } A.save(); paintBag(); }
      else if (/^dif[012]$/.test(a)) { r.dif = +a[3]; r.difSeen = true; A.save(); paintBag(); hud(); say(`Challenge: ${DIF[r.dif][0]}. ${DIF[r.dif][1]}`); }
      else if (a === "atk1" || a === "atk0") { r.atk = a === "atk1"; r.hp = maxHp(); A.save(); paintBag(); hud(); }
      else if (a === "svc") { const c = svMake(), ta = $("#cr-svin"); navigator.clipboard?.writeText(c).then(() => { b.textContent = "Copied"; r.svAt = Date.now(); A.save(); }, () => { if (ta) { ta.value = c; ta.select(); } b.textContent = "Select and copy the box"; }) ?? (ta && (ta.value = c, ta.select(), b.textContent = "Select and copy the box")); }
      else if (a === "svl") {
        const ta = $("#cr-svin"), msg = $("#cr-svmsg"), d = svRead(ta?.value);
        if (!d) { svPend = null; if (msg) msg.textContent = "That isn't a Bubble Crawl save code. Check you copied the whole thing."; return; }
        const g = d.rpg, when = d.t ? new Date(d.t).toLocaleDateString() : "an unknown date";
        if (!svPend || svPend !== ta.value) { svPend = ta.value; b.textContent = "Tap again to load"; if (msg) msg.textContent = `Saved ${when}: floor ${g.fl}, best ${g.best}, dungeon ${(g.pr || 0) + 1}. This replaces your current game (floor ${r.fl}, best ${r.best}).`; return; }
        svPend = null; S().clk.rpg = g; foes = []; st(); A.save(); closeAll(); EV?.hide(); A.sheet(); hud(); checkAch(true); snd("floor"); say(`Game loaded. Floor ${st().fl}, best ${st().best}.`);
      }
      else if (a === "prestige") {
        if (Date.now() - pConfirm > 4000) { pConfirm = Date.now(); b.textContent = "Tap again to start over"; return; }
        Object.assign(r, { fl: 1, best: 1, gold: 0, own: 0, eq: 0, arm: 0, up: {}, pr: r.pr + 1, wg: null, akN: 0, evFl: null }); PK?.prestige(); r.hp = maxHp(); pConfirm = 0; A.save(); snd("floor"); say(`Dungeon ${r.pr + 1}. You hit harder, earn more, and have ${maxHp()} health.`); A.sheet(); $("#cr-pr").hidden = true; hud(); checkAch();
      }
    });
  }
  function show() { st(); checkAch(true); hud(); if (on() && !st().difSeen) { st().difSeen = true; A.save(); setTimeout(() => say("New: Challenge is set to Normal. Goblins are sturdier now, so forging matters. Bag > Challenge has Gentle if you want the old pace."), 60); } if (on()) EV?.render(); else EV?.hide(); if (on() && !$("#bw-say").textContent) say(chestReady() ? "You were away a while. There's a chest for you." : `Floor ${st().fl}. Pop to fight.`); }
  const EV = window.NMCrawlEv ? window.NMCrawlEv({ center: (el) => center(el), season: () => GOB.active?.(), st, fmt, esc, $, save: () => A.save(), say, snd, hud: () => hud(), maxHp, hpNow, giveTri, checkAch: () => checkAch(), face: (k) => GOB.face(k), gob: (k) => GOB.by[k], haunt: (k) => haunt(k), giveRel: () => giveRel(false), pk: () => !!PK?.render(), sv: (k) => (PK ? PK.sv(k) : 0), SN: { oo: "Oomph", hop: "Hop", gr: "Grit", sm: "Smarts", hu: "Hunch", gab: "Gab" }, ic: (k) => (PK ? PK.ic(k) : ""), train: (k, ok) => (PK ? PK.train(k, ok) : ""), xp: (n) => (PK ? PK.xp(n) : ""), mat: (k, n) => (PK ? PK.mat(k, n) : ""), tallySx: () => PK?.tallySx(), hauntOk: () => !!GOB.by.moth && (st().best >= 6 || st().pr > 0) }) : null;
  // v144 perils, doors, stats, forge (crawl-pk.js)
  const freeCells = () => { const f = []; if (!curM) return f; for (let i = 0; i < curN; i++) if (!(i in curM) && i !== wisp?.i) { const b = $(`#bw-grid [data-bw="${i}"]`); if (b && !b.classList.contains("pp") && !b.classList.contains("pk")) f.push(i); } return f; };
  function spawnFoe(i, o) {
    const b = typeof i === "number" ? $(`#bw-grid [data-bw="${i}"]`) : i, t = GOB.by[o.k]; if (!b || !t) return null;
    b.classList.add("pp", "gob"); b.style.setProperty("--goo", t[3]); b.querySelector(".cr-pk")?.remove(); b.classList.remove("pk");
    const max = Math.round(hpFor(o.k) * (o.mult || 1)), f = { b, k: o.k, name: o.name || t[1], hp: max, max, hits: 0, mb: !!o.mb, mk: o.mk || null, beast: !!o.beast, pk: !!o.pk, rare: o.k === "mimic" };
    foes.push(f); paintFoe(f, true); paintHp(); hud(); return f;
  }
  const repaint = () => { if (!$("#cr-bag").hidden) paintBag(); if (!$("#cr-shop").hidden) paintShop(); };
  PK = window.NMCrawlPk ? window.NMCrawlPk({ st, fmt, esc, $, $$, save: () => A.save(), say, snd, hud: () => hud(), maxHp: () => maxHp(), hpNow: () => hpNow(), curFl, goldMul: () => goldMul(), giveTri: () => giveTri(), checkAch: () => checkAch(), canP: () => canP(), inW: () => inW(), difRw: () => difRw(), difN: () => DIF[dif()][0], wingOpen: () => wingOpen(), wing: (id) => enterWing(true, id), w2: () => W2(), isBossFl: () => isBossFl(), auto: () => !!A.auto?.(), wpn: () => W(st().eq), arm: () => (st().arm ? ARM[st().arm - 1] : null), free: freeCells, addGob: (n) => { const f = freeCells(); for (let j = 0; j < n && f.length; j++) curM[f.splice(Math.floor(Math.random() * f.length), 1)[0]] = GOB.pick(); }, spawnFoe, bEv, panel: (w) => { if ($("#cr-" + w)?.hidden) panel(w); }, left: () => A.left(), done: (ms) => A.done(ms), busy: () => foes.length > 0, center: (el) => center(el), rel: () => REL, forceStory: () => !!EV?.force?.(), evPending: () => !!st().evP, evRender: () => EV?.render(), repaint }) : null;
  WX = window.NMCrawlWx ? window.NMCrawlWx({ st, inW: () => inW(), wDef: () => wDef(), isBossFl: () => isBossFl(), curFl: () => curFl(), season: () => GOB.active?.()?.k || null, audio: () => A.audio(), clk: () => S().clk }) : null;
  if ($("#cr-back")) $("#cr-back").onclick = closeAll;
  return { PK, wx: () => WX?.kick(), wxQa: () => WX?.qa(), wxForce: (v, f) => WX?.force(v, f), qa: () => ({ m: curM, wisp, pk: PK?.at() }), center, toBubbles, syncBack, closeAll, on, spawn, reveal, onPop, tap, cleared, hud, show, busy: () => foes.length > 0 || !!PK?.open(), ACH, reset: () => { foes = []; weakCd = 0; }, maxHp, WPN, TRI, BOSS, st, _hp: hpFor };
};
