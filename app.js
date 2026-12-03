(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DAY = 864e5;
const KEY = "nextmove";
const GUIDES = window.GUIDES;
GUIDES.forEach((g) => { if (!g.cheese && g.shortcut) g.cheese = g.shortcut; });
const CATS = window.CATS, IDEAS = window.IDEAS, KEYWORDS = window.KEYWORDS;
const TIMES = [[15, "15 min"], [30, "30 min"], [60, "1 hr"], [120, "2 hr"], [999, "All day"]];
const ENERGY = [[1, "Low"], [2, "OK"], [3, "High"]];
const MINS = [5, 15, 30, 60, 120];
const IMP = [[1, "Low"], [2, "Medium"], [3, "High"]];
const EFF = [[1, "Easy"], [2, "Medium"], [3, "Hard"]];
const fmtMins = (m) => (m >= 60 ? (m % 60 ? `${Math.floor(m / 60)} hr ${m % 60} min` : `${m / 60} hr`) : `${m} min`);

/* ---------- state ---------- */
const fresh = () => ({ tasks: [], ctx: { time: 30, energy: 2, cat: "any", loc: null }, started: false, sitrep: null, lastSitrep: null });
let S = store.get(KEY, null) || store.get("wdidn", null) || fresh();
S.ctx ||= { time: 30, energy: 2, cat: "any" };
S.tasks.forEach((t) => { t.log ||= []; t.where ||= "any"; });
const save = () => store.set(KEY, S);
S.bak ||= { last: 0, base: Date.now(), snooze: 0, on: true };
const BAK_DAYS = 30;
const bakDue = () => S.bak.on && S.tasks.length > 0 && Date.now() - (S.bak.last || S.bak.base) > BAK_DAYS * 864e5 && Date.now() > (S.bak.snooze || 0);
const bakAgo = () => { if (!S.bak.last) return "never"; const d = Math.floor((Date.now() - S.bak.last) / 864e5); return d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`; };
const sessionSkip = new Set();
if (S.sitrep && Date.now() - (S.sitrep.at || 0) > 3 * 3600e3) S.sitrep = null; // a plan lasts 3 hours, then the next open starts fresh
let view = "sitrep", guideId = null, guideFrom = "guides", sq = 0, draftSR = null, lastUndo = null, stuckCat = null, stuckSeed = 0, snoozeOpen = false;
if (!store.persistent) $("#preview-note").hidden = false;

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
const today0 = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const isoOff = (days) => { const d = new Date(today0() + days * DAY); return d.toLocaleDateString("en-CA"); };
const dueDays = (iso) => { if (!iso) return null; const [y, m, d] = iso.split("-").map(Number); return Math.round((new Date(y, m - 1, d).getTime() - today0()) / DAY); };
const fmtAt = (at) => { if (!at) return ""; const [h, m] = at.split(":").map(Number); if (h === 12 && !m) return "noon"; const x = new Date(2000, 0, 1, h, m); return x.toLocaleTimeString(undefined, { hour: "numeric", minute: m ? "2-digit" : undefined }); };
// minutes from now until today's due time (negative = passed), or null
const atLeft = (t) => { if (!t.at || dueDays(t.due) !== 0) return null; const [h, m] = t.at.split(":").map(Number); const x = new Date(); x.setHours(h, m, 0, 0); return Math.round((x - Date.now()) / 6e4); };
const inMins = (n) => n < 60 ? `${n} min` : n < 120 && n % 60 ? `1 hr ${n % 60} min` : `${Math.round(n / 60)} hr`;
const whenLabel = (iso, at) => { const d = dueDays(iso); if (d == null) return ""; const [y, m, dd] = iso.split("-").map(Number), x = new Date(y, m - 1, dd);
  return (d === 1 ? "tomorrow" : d < 7 ? x.toLocaleDateString(undefined, { weekday: "long" }) : x.toLocaleDateString(undefined, { month: "short", day: "numeric" })) + (at ? " at " + fmtAt(at) : ""); };
const dueLabel = (iso, at) => {
  const d = dueDays(iso); if (d == null) return "";
  const T = at ? " at " + fmtAt(at) : "";
  if (d < -1) return `${-d} days overdue`; if (d === -1) return "Overdue since yesterday";
  if (d === 0) { if (at) { const [h, m] = at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0); if (x < Date.now()) return `Was due at ${fmtAt(at)}`; } return "Due today" + T; }
  if (d === 1) return "Due tomorrow" + T;
  const [y, m, dd] = iso.split("-").map(Number);
  if (d < 7) return `Due in ${d} days` + (at ? ", " + fmtAt(at) : "");
  return "Due " + new Date(y, m - 1, dd).toLocaleDateString(undefined, { month: "short", day: "numeric" }) + T;
};
const ageDays = (t) => Math.floor((Date.now() - t.created) / DAY);

/* ---------- scoring ---------- */
const LOCMAP = { home: "home", bed: "home", work: "work", school: "school", car: "out", waiting: "out", out: "out", trapped: "none" };
const WHERE = [["any", "Anywhere"], ["home", "Home"], ["work", "Work"], ["school", "School"], ["out", "Out"]];
function stats(t) {
  const L = t.log || [], m = L.filter((x) => x.a === "done" && x.mins > 0).map((x) => x.mins);
  return { done: L.filter((x) => x.a === "done").length, skips: L.filter((x) => x.a === "skip").length, avg: m.length ? Math.max(1, Math.round(m.reduce((a, b) => a + b, 0) / m.length)) : null };
}
const effMins = (t) => stats(t).avg || t.mins;
function score(t, ctx = S.ctx) {
  const why = []; let s = 0, fits = true;
  const st = stats(t), mins = st.avg || t.mins;
  const d = dueDays(t.due);
  if (d != null) {
    if (d < 0) { s += 40 + Math.min(-d * 3, 20); why.push({ k: "due", up: true, txt: d === -1 ? "Overdue since yesterday" : `Overdue by ${-d} days` }); }
    else if (d === 0) {
      const left = atLeft(t);
      if (left == null) { s += 36; why.push({ k: "due", up: true, txt: "Due today" }); }
      else if (left < 0) { s += 42; why.push({ k: "due", up: true, txt: `Was due at ${fmtAt(t.at)}` }); }
      else if (left <= 120) { s += 46; why.push({ k: "due", up: true, txt: `Due at ${fmtAt(t.at)}, in ${inMins(left)}` }); }
      else { s += 30; why.push({ k: "due", up: true, txt: `Due today at ${fmtAt(t.at)}` }); }
    }
    else if (d === 1) { s += 30; why.push({ k: "due", up: true, txt: "Due tomorrow" + (t.at ? " at " + fmtAt(t.at) : "") }); }
    else if (d <= 7) { s += 28 - d * 3; why.push({ k: "due", up: true, txt: `Due in ${d} days` }); }
    else s += Math.max(0, 8 - d * 0.25);
  }
  s += [0, 0, 12, 24][t.imp];
  if (t.imp === 3) why.push({ k: "imp", up: true, txt: "You marked it high importance" });
  const age = ageDays(t);
  s += Math.min(age * 1.2, 15);
  if (age >= 7) why.push({ k: "age", up: true, txt: `On your list ${age} days` });
  const took = st.avg ? `usually takes you ${fmtMins(mins)}` : fmtMins(mins);
  if (ctx.time && mins > ctx.time) { s -= 45; fits = false; why.push({ k: "time", up: false, txt: `${st.avg ? "Usually takes you" : "Takes"} ${fmtMins(mins)}, you have ${ctx.time >= 999 ? "all day" : fmtMins(ctx.time)}` }); }
  else if (mins <= 15) { s += 8; why.push({ k: "time", up: true, txt: `Quick win: ${took}` }); }
  else why.push({ k: "time", up: true, txt: `Fits your time (${took})` });
  const here = ctx.loc ? LOCMAP[ctx.loc] : null;
  if (here && t.where && t.where !== "any" && t.where !== here) { s -= 60; fits = false; why.push({ k: "where", up: false, txt: `Needs you at ${WHERE.find((w) => w[0] === t.where)[1].toLowerCase()}` }); }
  if (t.care) why.unshift({ k: "care", up: true, txt: `Added by your check-in (${t.careWhy || "how you're doing"}). Clears when you check in better, or by tomorrow` });
  if (st.done >= 2) why.push({ k: "hist", up: true, txt: `You've done this ${st.done} times` });
  if (t.eff > ctx.energy) { s -= 18 * (t.eff - ctx.energy); fits = false; why.push({ k: "eff", up: false, txt: "Needs more energy than you've got right now" }); }
  else if (ctx.energy === 1 && t.eff === 1) { s += 6; why.push({ k: "eff", up: true, txt: "Easy on a low-energy day" }); }
  if (ctx.cat && ctx.cat !== "any" && t.cat !== ctx.cat) { s -= 100; fits = false; }
  if (t.rep > 0 && (t.lastDone || 0) >= today0() && (dueDays(t.due) ?? 1) > 0) { s -= 70; why.unshift({ k: "due", up: false, txt: "Already done today. Next one is " + dueLabel(t.due, t.at).replace(/^Due/, "due") }); }
  // Future-dated tasks and repeats already done today can't be done right now.
  const later = (d != null && d > 0) || (t.rep > 0 && (t.lastDone || 0) >= today0() && (dueDays(t.due) ?? 1) > 0);
  if (later) { fits = false; if (!why.some((w) => w.k === "due" && !w.up)) why.unshift({ k: "due", up: false, txt: "Not until " + whenLabel(t.due, t.at) }); }
  // Time of day: a "best time" window, or a repeating task with a set time later today (meds, routines).
  let notNow = false; const w = winOf(t);
  if (!later && w && !inWin(w)) { notNow = true; fits = false; s -= 30; why.unshift({ k: "tod", up: false, txt: `Best ${winLabel(w)}` }); }
  const lf = atLeft(t);
  if (!later && !notNow && t.rep > 0 && lf != null && lf > 90) { notNow = true; fits = false; s -= 30; why.unshift({ k: "tod", up: false, txt: `Not until ${fmtAt(t.at)}` }); }
  if (ctx.loc === "trapped") fits = false;
  return { s: Math.round(s), fits, why, later, notNow };
}
const TOD = [["any", "Any time"], ["am", "Morning"], ["pm", "Afternoon"], ["eve", "Evening"], ["night", "Night"]];
const TODW = { am: [5, 12], pm: [12, 17], eve: [17, 22], night: [20, 26] };
const winOf = (t) => t.win || TODW[t.tod] || null;
const nowH = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const inWin = ([a, b]) => { const h = nowH(); return (h >= a && h < b) || (h + 24 >= a && h + 24 < b); };
const hLbl = (h) => { h = h % 24; return h === 0 ? "midnight" : h === 12 ? "noon" : h < 12 ? h + " AM" : h - 12 + " PM"; };
const winLabel = (w) => { const k = Object.keys(TODW).find((x) => TODW[x][0] === w[0] && TODW[x][1] === w[1]); return k ? `in the ${TOD.find((x) => x[0] === k)[1].toLowerCase()}`.replace("in the night", "at night") + ` (${hLbl(w[0])} to ${hLbl(w[1])})` : `between ${hLbl(w[0])} and ${hLbl(w[1])}`; };
const active = () => S.tasks.filter((t) => !t.done && !(t.snooze && t.snooze > Date.now()));
const repResting = (t) => t.rep > 0 && !t.done && (t.lastDone || 0) > 0 && (dueDays(t.due) ?? 0) > 0; // repeat done, next one not due yet
const todayRanked = () => ranked().filter((r) => !repResting(r.t) && !RT.missed(r.t)); // missed routines sit on the routine card, not your Top 3 // Today screen: finished repeats live in the list's "Done for now" group
function ranked(ctx = S.ctx, useSkips = true) {
  return active().map((t) => ({ t, ...score(t, ctx) }))
    .sort((a, b) => (useSkips ? sessionSkip.has(a.t.id) - sessionSkip.has(b.t.id) : 0) || (b.fits - a.fits) || (b.s - a.s));
}

/* ---------- annotations ---------- */
function textW(s) { return s.length * 18.5 + 30; }
function shapeSVG(a, ar) {
  const H = 1000 * ar, X = (v) => v * 1000, Y = (v) => v * H, c = /^#[0-9a-f]{3,8}$/i.test(a.c || "") ? a.c : "#FFB547";
  const out = "stroke=\"rgba(0,0,0,.7)\" stroke-width=\"16\" fill=\"none\" stroke-linecap=\"round\" stroke-linejoin=\"round\"";
  const ink = `stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  if (a.t === "arrow") {
    const x1 = X(a.x1), y1 = Y(a.y1), x2 = X(a.x2), y2 = Y(a.y2);
    const ang = Math.atan2(y2 - y1, x2 - x1), L = 38, sp = 0.5;
    const p1 = [x2 - L * Math.cos(ang - sp), y2 - L * Math.sin(ang - sp)], p2 = [x2 - L * Math.cos(ang + sp), y2 - L * Math.sin(ang + sp)];
    const bx = x2 - L * 0.7 * Math.cos(ang), by = y2 - L * 0.7 * Math.sin(ang);
    const head = `M${x2},${y2} L${p1} L${p2} Z`;
    return `<g><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" ${out}/><path d="${head}" fill="rgba(0,0,0,.7)" stroke="rgba(0,0,0,.7)" stroke-width="10" stroke-linejoin="round"/><line x1="${x1}" y1="${y1}" x2="${bx}" y2="${by}" ${ink}/><path d="${head}" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`;
  }
  if (a.t === "circle") { const e = `cx="${X(a.x)}" cy="${Y(a.y)}" rx="${X(a.rx)}" ry="${Y(a.ry)}"`; return `<g><ellipse ${e} ${out}/><ellipse ${e} ${ink}/></g>`; }
  if (a.t === "box") { const r = `x="${X(a.x)}" y="${Y(a.y)}" width="${X(a.w)}" height="${Y(a.h)}" rx="6"`; return `<g><rect ${r} ${out}/><rect ${r} ${ink}/></g>`; }
  if (a.t === "num") return `<g><circle cx="${X(a.x)}" cy="${Y(a.y)}" r="30" fill="${c}" stroke="rgba(0,0,0,.75)" stroke-width="6"/><text x="${X(a.x)}" y="${Y(a.y) + 12}" text-anchor="middle" font-size="34" font-weight="800" fill="#111">${esc(String(a.n ?? ""))}</text></g>`;
  if (a.t === "text") { const w = textW(a.s); let x = X(a.x); x = Math.max(4, Math.min(x, 996 - w)); const y = Y(a.y); return `<g><rect x="${x}" y="${y - 28}" width="${w}" height="56" rx="12" fill="rgba(10,10,12,.82)" stroke="${c}" stroke-width="3"/><text x="${x + 15}" y="${y + 11}" font-size="32" font-weight="700" fill="${c}">${esc(a.s)}</text></g>`; }
  return "";
}
function annoHTML(t, opts = {}) {
  if (!t.photo) return "";
  const ar = t.ar || 0.75;
  const src = t.photo.kind === "url" ? `src="${esc(t.photo.src)}"` : `data-pkey="${esc(t.photo.key)}"`;
  const shapes = (t.anno || []).map((a) => shapeSVG(a, ar)).join("");
  return `<div class="anno ${opts.cls || ""}" style="aspect-ratio:${1 / ar}"${opts.btn ? ` role="button" tabindex="0" data-view-photo="${t.id}" aria-label="Enlarge reference photo"` : ""}><img ${src} alt="${esc(opts.alt || "Reference photo for " + t.title)}" loading="lazy" decoding="async"><svg viewBox="0 0 1000 ${1000 * ar}" preserveAspectRatio="none" aria-hidden="true">${shapes}</svg>${opts.btn ? '<span class="zoom">Tap to enlarge</span>' : ""}</div>`;
}
async function hydrate(root = document) {
  for (const img of $$("img[data-pkey]", root)) { const v = await photos.get(img.dataset.pkey); if (v) img.src = v; img.removeAttribute("data-pkey"); }
}

/* ---------- shared UI bits ---------- */
const catChip = (c) => `<span class="cat" style="--cc:${CATS[c]?.color || "#999"}">${esc(CATS[c]?.label || c)}</span>`;
function seg(name, opts, val, extra = "") {
  return `<div class="seg ${extra}" role="radiogroup" aria-label="${name}">${opts.map(([v, l]) => `<button type="button" role="radio" aria-checked="${v === val}" data-${name.toLowerCase().replace(/\W/g, "")}="${v}">${l}</button>`).join("")}</div>`;
}
function ctxBar(showCat = true) {
  const cats = [["any", "Anything"], ...Object.entries(CATS).map(([k, v]) => [k, v.label])];
  return `<section class="ctx" aria-label="Right now">
    <div class="ctx-i"><span class="lbl">Time I have</span>${seg("Time", TIMES, S.ctx.time)}</div>
    <div class="ctx-i"><span class="lbl">Energy</span>${seg("Energy", ENERGY, S.ctx.energy, "energy")}</div>
    ${showCat ? `<label class="ctx-i"><span class="lbl">Only</span><select id="ctx-cat">${cats.map(([k, l]) => `<option value="${k}" ${S.ctx.cat === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>` : ""}
  </section>`;
}
function bindCtx(root) {
  $$("[data-time]", root).forEach((b) => b.onclick = () => { S.ctx.time = +b.dataset.time; save(); render(); });
  $$("[data-energy]", root).forEach((b) => b.onclick = () => { S.ctx.energy = +b.dataset.energy; save(); render(); });
  const c = $("#ctx-cat", root); if (c) c.onchange = () => { S.ctx.cat = c.value; save(); render(); };
}
function toast(msg, undo) {
  const el = $("#toast");
  el.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button class="t-undo">Undo</button>' : ""}`;
  el.classList.add("on");
  clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("on"), 5000);
  if (undo) $(".t-undo", el).onclick = () => { undo(); el.classList.remove("on"); };
}
function confirmBox(msg, yes = "Yes") {
  return new Promise((res) => {
    const d = $("#confirm"); $("#cf-msg").textContent = msg; $("#cf-yes").textContent = yes;
    $("#cf-yes").onclick = () => { d.close(); res(true); };
    $("#cf-no").onclick = () => { d.close(); res(false); };
    d.onclose = () => res(false);
    d.showModal();
  });
}

/* ---------- actions ---------- */
// Next due date for a repeating task, kept on its schedule: from the old due date
// (not the day you finished), months and years by the calendar, and never in the past.
function nextDue(t) {
  if (t.rep === 1 && t.dow?.length && t.dow.length < 7) { // daily on chosen weekdays: the next allowed day after today
    const [y, m, d] = (t.due && t.due > isoOff(0) ? t.due : isoOff(0)).split("-").map(Number);
    for (let i = 1; i < 9; i++) { const x = new Date(y, m - 1, d + i); if (t.dow.includes(x.getDay())) return x.toLocaleDateString("en-CA"); }
  }
  const base = t.due || isoOff(0), [y0, m0, d0] = base.split("-").map(Number);
  const anchor = t.dom || d0; if ([30, 90, 180, 365].includes(t.rep)) t.dom = anchor;
  const step = (k) => {
    if (t.rep === 30 || t.rep === 90 || t.rep === 180 || t.rep === 365) {
      const months = (t.rep === 30 ? 1 : t.rep === 90 ? 3 : t.rep === 180 ? 6 : 12) * k, x = new Date(y0, m0 - 1 + months, 1);
      const last = new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate(); x.setDate(Math.min(anchor, last)); return x;
    }
    return new Date(y0, m0 - 1, d0 + t.rep * k);
  };
  let k = 1, x = step(k);
  while (x.getTime() <= today0() && k < 5000) x = step(++k);
  return x.toLocaleDateString("en-CA");
}
function snapshot(t) { const copy = JSON.parse(JSON.stringify(t)); return () => { Object.assign(t, copy); save(); render(); }; }
function complete(t, mins = 0, quiet = false) {
  let undo = snapshot(t);
  if (t.fit && !quiet) fitTaskDone(t.fit);
  if (t.trk && !quiet) NMT.fromTask(t.trk);
  if (!quiet) { const rk = RT.akOf(t), k = t.trk ? null : rk !== undefined ? rk : NMT.kindOf(t), e = k && NMT.auto(k, t.id); if (e) { const u0 = undo; undo = () => { NMT.unauto(t.id, e.at); u0(); }; } }
  (t.log ||= []).push({ a: "done", at: Date.now(), mins: Math.round(mins) || 0 });
  if (t.rep > 0) {
    t.due = nextDue(t); t.created = Date.now(); t.skips = 0; t.snooze = null; t.lastDone = Date.now();
    const [y, mo, d] = t.due.split("-").map(Number), dd = dueDays(t.due);
    const when = dd === 1 ? "tomorrow" : new Date(y, mo - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    if (!quiet) toast(`Done. Next one is due ${when}${t.at ? " at " + fmtAt(t.at) : ""}.`, undo);
  } else { t.done = Date.now(); if (!quiet) toast("Done. Nice.", undo); }
  sessionSkip.delete(t.id); snoozeOpen = false; save(); if (!quiet) render();
}
function skip(t) { t.skips = (t.skips || 0) + 1; (t.log ||= []).push({ a: "skip", at: Date.now() }); sessionSkip.add(t.id); snoozeOpen = false; save(); render(); }
function snooze(t, kind) {
  if (kind === "rest" && t.rt) { snoozeOpen = false; RT.rest(t); return; } // routines: rested, not missed, back next time
  const undo = snapshot(t);
  const now = new Date();
  let until;
  if (kind === "hour") until = Date.now() + 36e5;
  else if (kind === "tonight") { const d = new Date(now); d.setHours(18, 0, 0, 0); until = d.getTime() > Date.now() ? d.getTime() : Date.now() + 3 * 36e5; }
  else if (kind === "tomorrow") until = today0() + DAY + 8 * 36e5;
  else if (kind === "rest") { until = today0() + DAY + 5 * 36e5; (t.log ||= []).push({ a: "rest", at: Date.now(), d: isoOff(0) }); }
  else until = today0() + 7 * DAY + 8 * 36e5;
  (t.log ||= []).push({ a: "snooze", at: Date.now() });
  t.snooze = until; snoozeOpen = false; save(); render();
  if (kind === "rest") { t.snooze = until; snoozeOpen = false; save(); render(); toast("Not today. It's back tomorrow.", undo); return; }
  toast(`Snoozed until ${new Date(until).toLocaleString(undefined, { weekday: "short", hour: "numeric", minute: "2-digit" })}.`, undo);
}

/* ---------- views ---------- */
const TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const SAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/></svg>';
let sayBtn = null;
function render() {
  try { CARE.tidy(); } catch (_) {}
  RT.tidy();
  if (sayBtn && !document.getElementById("stepper").open) { speechSynthesis.cancel(); sayBtn = null; }
  $$(".tabs button").forEach((b) => b.dataset.view === tabOf(view) ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  const m = $("#main");
  scrSave(m);
  const V = { shared: [NMSH.view, NMSH.bind], rt: [RT.view, RT.bView], sitrep: [vSitrep, bSitrep], brief: [vBrief, bBrief], list: [vList, bList], guides: [vGuides, bGuides], guide: [vGuide, bGuide], gset: [vGset, bGset], dates: [vDates, bDates], money: [vMoney, bMoney], fit: [vFit, bFit], hx: [NMHX.vHx, NMHX.bHx], more: [vMore, bMore], toys: [vToys, bToys], health: [vHealth, bHealth], tools: [vTools, bTools], sf: [NMSF.view, NMSF.bind], pain: [NMP.vPain, NMP.bPain], pf: [NMPF.view, NMPF.bind], nf: [NMNF.view, NMNF.bind], meds: [MEDS.view, MEDS.bind], night: [NIGHT.view, (m) => { NIGHT.bind(m); bindGuideLinks(m); }], per: [PER.view, PER.bind], coach: [() => COACH.view(), (m) => COACH.bind(m)], trk: [NMT.view, NMT.bView] }[view];
  document.body.dataset.view = view;
  m.innerHTML = V[0]();
  if (/^(sitrep|brief|health)$/.test(view)) { const ns = NIGHT.strip(); if (ns) { m.insertAdjacentHTML("afterbegin", ns); NIGHT.bindStrip(m); } } // v185
  bindCtx(m);
  V[1](m);
  $$("[data-go-dates]", m).forEach((b) => b.onclick = () => go("dates"));
  $$("[data-go-money]", m).forEach((b) => b.onclick = () => go("money"));
  $$("[data-sh-open]", m).forEach((b) => b.onclick = () => go("shared"));
  $$("[data-go-hx]", m).forEach((b) => b.onclick = () => openHx());
  $$("[data-go-meds]", m).forEach((b) => b.onclick = () => { MEDS.start(); go("meds"); });
  $$("[data-go-per]", m).forEach((b) => b.onclick = () => { PER.start(); go("per"); });
  $$("[data-go-night]", m).forEach((b) => b.onclick = () => { NIGHT.start(true); go("night"); });
  $$("[data-go-night-rec]", m).forEach((b) => b.onclick = () => { NIGHT.start(false); go("night"); });
  $$("[data-go-pain]", m).forEach((b) => b.onclick = () => openPain());
  $$("[data-cnote-ok]", m).forEach((b) => b.onclick = () => { S.cnote = wkKey() + b.dataset.cnoteOk; save(); render(); });
  $$("[data-go-pf]", m).forEach((b) => b.onclick = () => openPF());
  NMPF.bindFollow(m);
  $$("[data-go-sf]", m).forEach((b) => b.onclick = () => openSF(b.dataset.goSf, b.dataset.sfSym));
  NMSF.bindFollow(m);
  $$("[data-go-nf]", m).forEach((b) => b.onclick = () => openNF());
  $$("[data-go-trk]", m).forEach((b) => b.onclick = () => go("trk"));
  NMT.bind(m);
  RT.bindRows(m);
  $$("[data-hc]", m).forEach((b) => b.onclick = () => go("health"));
  $$("[data-fit]", m).forEach((b) => b.onclick = () => openFitAt({ cat: b.dataset.fit || "" }));
  $$("[data-fitex]", m).forEach((b) => b.onclick = () => openFitAt({ ex: b.dataset.fitex }));
  $$("[data-fitplan]", m).forEach((b) => b.onclick = () => openFitAt({ plan: true, cat: "" }));
  $$("[data-fitcheck]", m).forEach((b) => b.onclick = () => openFitAt({ check: true }));
  $$("[data-view-photo]", m).forEach((el) => { const open = () => openViewer(S.tasks.find((t) => t.id === el.dataset.viewPhoto)); el.onclick = open; el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } }; });
  hydrate(m);
  if (view === "guide") shownGuide = guideId;
  navBtn();
  scrRestore(m); scrOnly = gOnly;
}
/* v192: Back returns you to where you were. Each screen remembers its scroll spot and open folds when you leave it;
   a back step (header Back, swipe back, or any in-page back button) puts them back. Forward moves still start at the top. */
const SCR = new Map(); let scrOnly = "", scrBack = false, scrBackT = 0;
try { history.scrollRestoration = "manual"; } catch (_) {}
function scrKey(m, v = view) { const h = m.querySelector("h1"), e = m.querySelector(".eyebrow"); return `${v}|${v === "guides" ? scrOnly : ""}|${h ? h.textContent.trim().slice(0, 60) : ""}|${e ? e.textContent.trim().slice(0, 40) : ""}`; }
function scrSave(m) { if (!m.firstElementChild) return; SCR.set(scrKey(m, document.body.dataset.view || view), { y: window.scrollY, open: [...m.querySelectorAll("details")].map((d) => d.open) }); if (SCR.size > 80) SCR.delete(SCR.keys().next().value); }
function scrRestore(m) {
  if (!scrBack) return; scrBack = false;
  const s = SCR.get(scrKey(m)); if (!s) return;
  const D = [...m.querySelectorAll("details")]; if (D.length === s.open.length) D.forEach((d, i) => { if (d.open !== s.open[i]) d.open = s.open[i]; });
  const y = s.y; setTimeout(() => window.scrollTo({ top: y }), 0); setTimeout(() => { if (Math.abs(window.scrollY - y) > 40) window.scrollTo({ top: y }); }, 120);
}
function scrMarkBack() { scrBack = true; clearTimeout(scrBackT); scrBackT = setTimeout(() => { scrBack = false; }, 400); }
document.addEventListener("click", (ev) => {
  const b = ev.target.closest && ev.target.closest("button, a"); if (!b || !b.closest("#main, header")) return;
  const t = b.textContent.trim(), id = b.id || "";
  if (id === "b-back" || /-(back|x|prev)$/.test(id) || id === "fx-list" || /^←/.test(t) || /^back$/i.test(t) || Object.values(b.dataset).includes("back")) scrMarkBack();
}, true);
let fitFrom = "sitrep";
let hxFrom = "health";
let painFrom = "health";
let pfFrom = "health";
let sfFrom = "health";
let nfFrom = "health";
function openNF() { if (view !== "nf") { nfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view === "pf" ? pfFrom : view; NMNF.start(); } window.scrollTo(0, 0); go("nf"); }
function openSF(mode, sym) { if (view !== "sf") sfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view === "pf" ? pfFrom : view; NMSF.start(mode || "", sym ? { sym: [sym] } : {}); window.scrollTo(0, 0); go("sf"); }
function openPF() { if (view !== "pf") { pfFrom = view === "sitrep" ? (S.sitrep && planFresh() ? "brief" : "sitrep") : view; NMPF.start(); } go("pf"); }
function openPain() { if (view !== "pain") { painFrom = view === "sitrep" ? "brief" : view; NMP.reset(); } go("pain"); }
function openHx() { if (view !== "hx") hxFrom = view === "sitrep" ? "brief" : view; go("hx"); }
function openFit() { if (view !== "fit") fitFrom = view === "guide" ? "guides" : view; go("fit"); }
/* Navigation: an in-app back stack, one browser-history guard so a swipe-back steps back instead of closing the app, and a header Back button. */
const ROOTV = new Set(["sitrep", "brief"]);
const TAB_OF = { shared: "list", sitrep: "brief", brief: "brief", coach: "brief", list: "list", toys: "toys", fit: "fit", health: "health", hx: "health", pain: "health", pf: "health", sf: "health", nf: "health", meds: "health", per: "health", night: "health", trk: "health", rt: "list", tools: "tools", guides: "tools", gset: "tools", dates: "tools", money: "tools", more: "tools" };
function tabOf(v) { if (v === "guide") return { health: "health", pf: "health", sf: "health", nf: "health", brief: "brief", sitrep: "brief", list: "list" }[guideFrom] || "tools"; return TAB_OF[v] || v; }
let NAV = [], shownGuide = null, navArmed = false, navExitT = 0;
function navArm() { if (navArmed) return; try { history.pushState({ nm: 1 }, ""); navArmed = true; } catch {} }
function navBack() {
  const d = document.querySelector("dialog[open]");
  if (d) { if (d.requestClose) d.requestClose(); else d.close(); if (d.open) d.close(); return true; }
  scrMarkBack();
  if (view === "sitrep" && draftSR) { $("#sr-back")?.click(); return true; }
  if (view === "sitrep" && (sosView || triKey)) { ($("#tri-back") || $("#sos-back"))?.click(); return true; }
  if (view === "fit" && NMF.back?.()) return true;
  if (view === "pf" && NMPF.back()) return true;
  if (view === "sf" && NMSF.back()) return true;
  if (view === "nf" && NMNF.back()) return true;
  if (view === "meds" && MEDS.back()) return true;
  if (view === "hx" && $("#hx-back") && NAV.length === 0) { go("health", { back: 1 }); return true; }
  const e = NAV.pop();
  if (e) { if (e.v === "guide") guideId = e.g; if (e.v === "guides") gOnly = e.o || ""; go(e.v, { back: 1 }); return true; }
  if (!ROOTV.has(view)) { go(S.sitrep && planFresh() ? "brief" : "sitrep", { back: 1 }); return true; }
  return false;
}
addEventListener("popstate", () => {
  navArmed = false;
  if (navBack()) { navArm(); return; }
  toast("Swipe back again to close the app."); clearTimeout(navExitT); navExitT = setTimeout(navArm, 3500);
});
function navBtn() { const b = $("#b-back"); if (b) b.hidden = ROOTV.has(view) && !NAV.length && !sosView && !triKey || (view === "sitrep" && !!draftSR); }
function go(v, o = {}) { if (v === "brief" && !S.sitrep) v = "sitrep"; if (view === "fit" && v !== "fit") fitLeave();
  if (o.root) NAV = [];
  else if (!o.back && v !== view) { const t = NAV[NAV.length - 1]; if (t && t.v === v && (v !== "guide" || t.g === guideId)) { NAV.pop(); scrMarkBack(); } else { NAV.push({ v: view, g: shownGuide, o: gOnly }); if (NAV.length > 40) NAV.shift(); } }
  else if (!o.back && v === "guide" && shownGuide && shownGuide !== guideId) NAV.push({ v: "guide", g: shownGuide });
  navArm(); view = v; snoozeOpen = false; render(); $("#main").focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }

/* Sitrep */
const SR = [
  { k: "time", q: "How much time do you have?", opts: [[15, "15 min"], [30, "30 min"], [60, "1 hour"], [120, "2 hours"], [999, "All day"]] },
  { k: "fuel", q: "How's your energy?", opts: [[1, "Low"], [2, "Some"], [3, "Good"]] },
  { k: "loc", q: "Where are you?", opts: [["home", "Home"], ["work", "Work"], ["school", "School"], ["car", "In the car"], ["waiting", "Waiting room or line"], ["out", "Out and about"], ["bed", "In bed"]] },
  { k: "body", q: "How's your body?", opts: [[1, "Feeling OK"], [2, "Some pain or symptoms"], [3, "Bad day"]] },
  { k: "head", q: "How are you feeling? Up to two.", multi: 2, opts: [["overwhelmed", "Overwhelmed"], ["cantstart", "Can't get started"], ["anxious", "Anxious"], ["bored", "Bored"], ["lonely", "Lonely"], ["scattered", "Scattered"], ["hungry", "Hungry"], ["sleep", "Can't sleep"], ["fine", "Fine, actually"]] },
  { k: "fire", auto: true, q: "Anything urgent?", opts: [["today", "Something's due today"], ["overdue", "Something's overdue"], ["none", "Nothing urgent"]] },
  { k: "note", q: "Anything else?", text: true },
  { k: "pain", q: "Pain right now, 0 to 10", opts: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => [n, String(n)]) },
  { k: "sleep", q: "Sleep last night", opts: [[1, "Bad"], [2, "OK"], [3, "Good"]] },
  // v137: what kind of symptoms, so the plan can hand you to the right nurse check. Only asked on a pain-or-symptoms day.
  { k: "sym", q: "What kind? Tap any.", multi: 3, opts: [["pain", "Pain"], ["sick", "Sick: cold, flu, fever, stomach"], ["tired", "Wiped out"], ["dizzy", "Dizzy or woozy"], ["skin", "Cut, burn, bite, or rash"], ["flare", "Old symptoms flaring (like MS)"]] },
  // v173: what kind of tired. Only asked on a low-energy day, on the optional last screen.
  { k: "tt", q: "What kind of tired? Tap any.", multi: 3, opts: [["body", "Body tired: heavy, weak"], ["brain", "Brain tired: foggy, slow"], ["sleepy", "Sleepy: could nod off"], ["drained", "Drained by people or noise"], ["wired", "Wired but tired"], ["nowhere", "Out of nowhere, rest doesn't fix it"]] }
];
const SRQ = SR.slice(0, 4), SR_N = SRQ.length + 1; // four one-tap questions, then one optional "on your mind" screen
const PLAN_TTL = 3 * 3600e3; // a plan stays put for 3 hours
const planFresh = () => S.sitrep && Date.now() - (S.sitrep.at || 0) < PLAN_TTL;
let sosView = false;
const LBL = (k, v) => SR.find((x) => x.k === k)?.opts?.find((o) => o[0] === v)?.[1] || "";
// ---- quick triage (start screen + SOS) ----
let triKey = null;
const TRI_E = [
  ["cpr", "Not breathing or collapsed"], ["choking", "Choking"], ["bleeding", "Bad bleeding"], ["stroke", "Face drooping, slurred speech"], ["isitheart", "Chest pain or pressure"],
  ["fire", "Fire or smoke", [["kitchenfire", "Fire in the house or kitchen"], ["wildfire", "Wildfire nearby"]]],
  ["gas", "Gas smell or CO alarm"], ["fallen", "Someone fell, can't get up"],
  ["poison", "Poison or overdose", null, `<p><b>Not awake or not breathing? Call 911.</b> Otherwise call Poison Help. Free, 24/7, any language. Have the container in hand.</p><div class="cta-row"><a class="btn sos lg" href="tel:911">Call 911</a><a class="btn primary lg" href="tel:18002221222">Call Poison Help<span class="sm"> 1-800-222-1222</span></a></div>`],
  ["crisis", "Thoughts of suicide (me or someone)", [["support", "Help someone who isn't OK"]], `<p><b>Call or text 988.</b> Suicide and Crisis Lifeline. Free, 24/7. In immediate danger: 911.</p><div class="cta-row"><a class="btn primary lg" href="tel:988">Call 988</a><a class="btn ghost lg" href="sms:988">Text 988</a></div>`],
  ["person", "Danger from a person", [["intruder", "Someone broke in"], ["followed", "Being followed"], ["attacker", "Attacker or active threat"], ["grabbed", "Grabbed or held"]]],
  ["pet", "Pet emergency", [["petcpr", "Not breathing or collapsed"], ["petchoke", "Choking, pawing at mouth"], ["petbleed", "Hit by a car or bleeding"], ["petpoison", "Ate something bad"], ["petheat", "Overheated, panting hard"], ["petbloat", "Dog retching, belly swollen"], ["petpee", "Cat straining, can't pee"], ["petsnake", "Snakebite"], ["petseize", "Seizure"], ["peter", "Not sure if it's an emergency"]], `<p><b>Call your vet or the nearest emergency vet, and head there.</b> Call on the way so they're ready. 911 is for people, not pets.</p><div class=\"cta-row\"><a class=\"btn primary lg\" href=\"https://www.google.com/maps/search/emergency+vet+near+me\" target=\"_blank\" rel=\"noopener\">Find an emergency vet</a></div><p class=\"sm\"><b>Ate something toxic?</b> Animal poison lines, 24/7, a fee applies:</p><div class=\"cta-row\"><a class=\"btn ghost\" href=\"tel:18884264435\">ASPCA <span class=\"sm\">(888) 426-4435</span></a><a class=\"btn ghost\" href=\"tel:18557647661\">Pet Poison Helpline <span class=\"sm\">(855) 764-7661</span></a></div>`],
  ["animal", "Animal", [["bear", "Bear"], ["lion", "Mountain lion"], ["dog", "Aggressive dog"], ["snake", "Snakebite"], ["bees", "Bees or wasps swarming"]]],
  ["wx", "Weather or disaster", [["tornado", "Tornado warning"], ["flood", "Flooding"], ["wildfire", "Wildfire"], ["heat", "Overheating"], ["hypothermia", "Too cold, shivering"], ["nuclear", "Nuclear or radiation alert"], ["power", "Power's out"]]],
  ["outside", "Lost or stranded", [["lost", "Lost outdoors"], ["water", "Need safe water"], ["hypothermia", "Getting too cold"], ["carbreak", "Car broke down"], ["trapped", "Trapped somewhere"]]],
];
const TRI_U = [
  ["car", "Car trouble", [["jump", "Battery dead"], ["flat", "Flat tire"], ["carbreak", "Broke down on the road"]]],
  ["home", "Water or home problem", [["leak", "Leak or burst pipe"], ["toilet", "Toilet overflowing"], ["power", "Power's out"]]],
  ["money", "Scam or money trouble", [["scam", "Might be a scam"], ["lostwallet", "Lost wallet or phone"], ["medbill", "Bill looks wrong"]]],
  ["mind", "Panicking or overwhelmed", [["anxious", "Anxious, can't settle"], ["calm", "Angry, about to say something"], ["overwhelmed", "Too much at once"], ["feeling", "Don't know what I feel"]]],
  ["body", "In pain or worn out", [["pain", "Pain flare"], ["fatigue", "No energy"], ["hungry", "Haven't eaten"]]],
];
// ---- top 3 on the start screen ----
function dueTag(t) {
  if (!t.due) return "";
  if (t.rep > 0 && (t.lastDone || 0) >= today0() && dueDays(t.due) > 0) return `<b class="plus">Done today</b> · next ${esc(dueLabel(t.due, t.at).replace(/^Due /, ""))}`;
  const d = Math.round((new Date(t.due + "T00:00") - today0()) / DAY), left = atLeft(t);
  if (left != null) return left < 0 ? `<b class="minus">Was due at ${esc(fmtAt(t.at))}</b>` : `<b class="plus">Due at ${esc(fmtAt(t.at))}</b>`;
  if (t.at && d === 1) return `Due tomorrow at ${esc(fmtAt(t.at))}`;
  return d < 0 ? `<b class="minus">${-d} day${d === -1 ? "" : "s"} overdue</b>` : d === 0 ? `<b class="plus">Due today</b>` : d === 1 ? "Due tomorrow" : d < 7 ? `Due in ${d} days` : "";
}
function vTop3(onList) {
  const FL = onList ? "" : `<button class="btn ghost sm" data-go="list">Full list</button>`;
  const R = todayRanked(), resting = active().filter(repResting).length;
  if (!R.length && resting) return `<section class="top3 empty3"><div><h2>Top 3 right now</h2><p class="muted sm">All caught up. ${resting} repeating task${resting === 1 ? " is" : "s are"} done for now and will come back on ${resting === 1 ? "its" : "their"} next date.</p></div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button>${FL}</div></section>`;
  if (!R.length) return `<section class="top3 empty3"><div><h2>Top 3</h2><p class="muted sm">Your list is empty. Add what's on your plate and your top picks show up here.</p></div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button><button class="btn ghost sm" id="t3-demo">Add examples</button></div></section>`;
  const top = R.filter((r) => r.fits).slice(0, 3);
  const soon = R.filter((r) => r.notNow).slice(0, 3), soonL = soon.length ? `<p class="t3-soon muted sm"><b>Later:</b> ${soon.map((r) => `${esc(r.t.title)} <span class="t3-when">(${esc(r.why.find((w) => w.k === "tod").txt.replace(/ \(.*\)$/, "").replace(/^Best /, "").replace(/^Not until /, "at "))})</span>`).join(", ")}. Not the right time yet, so they're not in your top 3.</p>` : "";
  if (!top.length) { const nx = R.filter((r) => r.later).sort((a, b) => (a.t.due || "").localeCompare(b.t.due || ""))[0];
    return `<section class="top3 empty3"><div><h2>Top 3 right now</h2><p class="muted sm">Nothing on your list can be done right now.${nx ? ` Next up: ${esc(nx.t.title)}, ${esc(whenLabel(nx.t.due, nx.t.at))}.` : ""} Rest counts.</p>${soonL}</div><div class="cta-row"><button class="btn ghost sm" data-act="add">Add a task</button>${FL}</div></section>`; }
  return `<section class="top3" aria-label="Top 3 tasks">
    <div class="t3-h"><h2>Top 3 right now</h2>${FL}</div>
    <ol class="t3">${top.map((r) => { const t = r.t, dt = dueTag(t);
      return `<li><button class="t3-main" data-act="edit" data-id="${t.id}"><span class="t3-t">${esc(t.title)}</span><span class="t3-m">${fmtMins(effMins(t))} · ${EFF[(t.eff || 2) - 1][1]}${dt ? " · " + dt : ""}</span></button>
        <button class="btn ghost sm t3-b" data-act="start" data-id="${t.id}" aria-label="Start timer for ${esc(t.title)}">Start</button>
        <button class="btn ghost sm t3-b" data-act="done" data-id="${t.id}" aria-label="Mark ${esc(t.title)} done">Done</button></li>`; }).join("")}</ol>${soonL}${resting && !onList ? `<p class="muted sm t3-rest">${resting} repeating task${resting === 1 ? "" : "s"} done for now. <button class="linkish" data-go="list">See them</button></p>` : ""}
  </section>`;
}

function vTriage() {
  const all = [...TRI_E, ...TRI_U], k = all.find((x) => x[0] === triKey);
  if (k && (k[2] || k[3])) {
    const urgent = TRI_E.includes(k);
    return `<section class="tri ${urgent ? "e" : "u"}" aria-live="polite">
      <div class="tri-top"><button class="btn ghost sm" id="tri-back">← Back</button><h2>${esc(k[1])}</h2></div>
      ${k[3] ? `<div class="tri-act">${k[3]}</div>` : ""}
      ${urgent && !k[3] ? `<p class="muted sm">Anyone hurt or in danger? Call 911 first.</p>` : ""}
      ${k[2] ? `<div class="tri-grid">${k[2].map(([id, l]) => `<button class="tri-b ${urgent ? "e" : ""}" data-guide="${id}">${esc(l)}</button>`).join("")}</div>` : ""}
      ${urgent && !k[3] ? `<a class="btn sos lg tri-911" href="tel:911">Call 911</a>` : ""}
    </section>`;
  }
  const btn = ([key, l, kids, act], e) => `<button class="tri-b ${e ? "e" : ""}" ${kids || act ? `data-tri="${key}"` : `data-guide="${key}"`}>${esc(l)}${kids || act ? `<span aria-hidden="true">›</span>` : ""}</button>`;
  return `<section class="tri e">
      <div class="tri-head"><div><p class="eyebrow red">Need help now?</p><h2>Is anyone in danger?</h2></div><a class="btn sos" href="tel:911">Call 911</a></div>
      <p class="muted sm">Tap what's happening for quick steps.</p>
      <div class="tri-grid">${TRI_E.map((x) => btn(x, 1)).join("")}</div>
    </section>
    <section class="tri u">
      <h2>Something going wrong, but not an emergency?</h2>
      <div class="tri-grid">${TRI_U.map((x) => btn(x, 0)).join("")}</div>
    </section>`;
}
function bTriage(m) {
  $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = "sitrep"; guideId = b.dataset.guide; go("guide"); });
  $$("[data-tri]", m).forEach((b) => b.onclick = () => { triKey = b.dataset.tri; render(); window.scrollTo({ top: 0 }); });
  const bk = $("#tri-back", m); if (bk) bk.onclick = () => { triKey = null; render(); };
}

/* Ask or add: one box on the start screen. Answer = matching guides (offline) + Perplexity; or save it as a task. */
let askQ = "";
function askBox() {
  return `<div class="ask-box" role="group" aria-label="Ask or add">
    <h2>Or ask a quick question, or add a task</h2>
    <label class="fld"><span class="sr">Type a question or a task</span><input id="ask-q" type="text" enterkeyhint="search" autocomplete="off" placeholder="Type a question or a task" value="${esc(askQ)}"></label>
    <div class="cta-row"><button class="btn ghost" id="ask-go">Get an answer</button><button class="btn ghost" id="ask-add">Add as task</button></div>
    <div id="ask-out" aria-live="polite">${askQ ? askOut(askQ) : ""}</div>
  </div>`;
}
function askHits(q) {
  const NS = noteScores({ note: q }), ql = q.toLowerCase(), qw = ql.split(/\s+/).filter((w) => w.length > 2);
  return GUIDES.filter((g) => g.id !== "trapped").map((g) => {
    let s = NS.get(g.id) || 0;
    const h = (g.title + " " + g.short).toLowerCase();
    if (qw.length && qw.every((w) => h.includes(w))) s += 30;
    return { g, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.g);
}
function askOut(q) {
  const G = askHits(q), sr = S.lastSitrep;
  const ctx = sr && Date.now() - (sr.at || 0) < 864e5 ? ` Context: ${readLine(sr)}.` : "";
  const urgent = G.some((g) => URGENT(g));
  return `${urgent ? `<p class="ask-sos"><b>If anyone is in danger, call 911 now.</b> <a class="btn sos sm" href="tel:911">Call 911</a></p>` : ""}
    ${G.length ? `<p class="sg-h">${G.length === 1 ? "This guide fits" : "These guides fit"}. Works offline.</p><div class="g-grid sm">${G.map(gTile).join("")}</div>` : `<p class="muted sm">No guide for that here. Ask Perplexity for a full answer.</p>`}
    <div class="cta-row">${askBtn(q + "." + ctx + " Short, plain steps. Cite sources.", "Ask Perplexity")}</div>`;
}
function bAsk(m) {
  const i = $("#ask-q", m); if (!i) return;
  const out = $("#ask-out", m);
  const go2 = () => { askQ = i.value.trim(); if (!askQ) { i.focus(); return; } out.innerHTML = askOut(askQ); $$("[data-guide]", out).forEach((b) => b.onclick = () => { guideFrom = "sitrep"; guideId = b.dataset.guide; go("guide"); }); };
  $("#ask-go", m).onclick = go2;
  i.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); go2(); } };
  i.oninput = () => { if (!i.value.trim()) { askQ = ""; out.innerHTML = ""; } };
  $("#ask-add", m).onclick = () => { const t = i.value.trim(); askQ = ""; i.value = ""; out.innerHTML = ""; openEditor(null, t ? { title: t.charAt(0).toUpperCase() + t.slice(1), cat: catGuess(t) } : undefined); };
}

// v157: weekly coach note on Today. One honest pattern from the last 4 weeks, dismissed until next Monday.
const wkKey = () => { const d = new Date(today0()); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toLocaleDateString("en-CA"); };
function coachNote() {
  let t = null; try { t = NMHX.weekNote(); } catch (_) {} if (!t || S.cnote === wkKey() + t.tier) return "";
  const k = t.n === 1 ? "day" : "days";
  const C = {
    full: ["Coach note · this week", "A pattern from your last 4 weeks, not proof. It could run either way.", "See all patterns"],
    early: ["Coach note · early look", `Based on just ${t.n} ${k} of check-ins, so it could flip. It gets sharper over the next few weeks, then you'll get real numbers.`, "See early looks"],
    start: ["Coach note · getting to know you", "I'm watching how sleep, heat, and moving line up with pain and energy. An early look usually shows up after about a week of check-ins. No rush. Checking in whenever you feel like it is plenty.", "See history"],
  }[t.tier];
  return `<section class="also cn-card cn-${t.tier}"><p class="eyebrow">${C[0]}</p><p>${esc(t.text)}</p><p class="muted sm">${C[1]}</p><div class="cta-row"><button class="btn ghost" data-cnote-ok="${t.tier}">Got it</button><button class="btn ghost" data-go-hx>${C[2]}</button></div></section>`;
}
function vSitrep() {
  if (!draftSR) {
    if (sosView || triKey) return `<div class="sos-top"><button class="btn ghost sm" id="sos-back">← Back</button></div>` + vTriage();
    const intro = `<section class="sr-intro card-next">
      <p class="eyebrow">Your next move</p>
      <h1>Check in</h1>
      <p class="muted">Four quick taps: time, energy, where you are, and how your body's doing. A fifth step for anything on your mind is optional. Then you get your plan.</p>
      <div class="cta-row stack">
        <button class="btn primary xl" id="sr-new">Check in</button>
        ${active().length ? COACH.btn("ghost") : ""}
        ${NMPF.btn("ghost")}
        ${NMSF.btn("ghost")}
      </div>
      <p class="muted sm">Everything stays on this device. No account.</p>
    </section>`;
    const sosLine = `<section class="sos-line" aria-label="Emergency"><p><b>Emergency?</b> Call 911, or get quick steps.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a><button class="btn ghost sm" id="sos-open">Quick steps</button></div></section>`;
    return NMPF.followCard() + NMSF.followCard() + COACH.card() + intro + NMT.todayRow() + RT.todayCard() + NMHX.heatCard() + dtCard() + coachNote() + sosLine;
  }
  const top = (n) => `<div class="sr-top"><button class="btn ghost sm" id="sr-back">${sq ? "Back" : "Cancel"}</button><span class="muted sm">Step ${sq + 1} of ${SR_N}${sq >= SRQ.length ? " · optional" : ""}</span><button class="btn ghost sm" id="sr-skip">${sq < SRQ.length ? "Skip" : "Done"}</button></div>
    <div class="bar" aria-hidden="true"><i style="width:${Math.round((sq / SR_N) * 100)}%"></i></div>`;
  const chips = (Q, v, many) => `<div class="sr-opts ${many ? "many" : ""}" role="${Q.multi ? "group" : "radiogroup"}" aria-label="${esc(Q.q)}">${Q.opts.filter(([o]) => Q.k !== "sym" || o !== "flare" || meOn("ms")).map(([o, l]) => {
      const on = Q.multi ? (v || []).includes(o) : v === o;
      return `<button type="button" class="sr-o" data-k="${Q.k}" ${Q.multi ? `aria-pressed="${on}"` : `role="radio" aria-checked="${on}"`} data-o="${esc(o)}">${esc(l)}</button>`; }).join("")}</div>`;
  if (sq >= SRQ.length) {
    const H = SR.find((x) => x.k === "head");
    const T = draftSR.tags || [];
    const painQ = `<h2 class="sr-h2">Pain right now, 0 to 10</h2><p class="muted sm pn-tip">Rate it by what it stops you doing, not by how tough you are.</p>${NMP.scale(draftSR.pain, "srp", "Pain right now, 0 to 10")}`;
    return `<section class="sr-q sr-last" aria-live="polite">${top()}
      <h1 class="sr-h">Anything on your mind?</h1><p class="muted">All optional. Tap what fits, or go straight to your plan.</p>
      <div class="cta-row"><button class="btn primary lg" id="sr-finish">Show my plan</button></div>
      ${draftSR.body >= 2 ? `<h2 class="sr-h2">What kind of symptoms?</h2><p class="muted sm">Optional. Your plan will point you to the right nurse check.</p>${chips(SR.find((x) => x.k === "sym"), draftSR.sym, 1)}` + painQ : ""}
      <h2 class="sr-h2">${esc(H.q)}</h2>${chips(H, draftSR.head, 1)}
      ${draftSR.body >= 2 ? "" : painQ}
      <h2 class="sr-h2">Sleep last night</h2>${chips(SR.find((x) => x.k === "sleep"), draftSR.sleep, 0)}
      ${draftSR.fuel === 1 ? `<h2 class="sr-h2">What kind of tired? Tap any.</h2>${chips(SR.find((x) => x.k === "tt"), draftSR.tt, 1)}` : ""}
      <h2 class="sr-h2">What's going on? Tap any.</h2>
      <div class="sr-opts many" role="group" aria-label="What's going on">${sitList(draftSR).map((x) => `<button type="button" class="sr-o sr-t" aria-pressed="${T.includes(x)}" data-t="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <label class="fld sr-else"><span class="sr-h2">Something else?</span><span class="mic-row"><input id="sr-note" type="text" autocomplete="off" placeholder="Optional. A few words is plenty." value="${esc(draftSR.typed || "")}">${micBtn("sr-note")}</span></label>
      <div class="cta-row"><button class="btn primary lg" id="sr-finish2">Show my plan</button></div>
    </section>`;
  }
  const Q = SRQ[sq];
  return `<section class="sr-q" aria-live="polite">${top()}
    <h1 class="sr-h">${esc(Q.q)}</h1>
    ${chips(Q, draftSR[Q.k], Q.opts.length > 5)}
  </section>`;
}
/* v137: Nurse check. Reads the check-in (body, symptom kinds, pain, energy, sleep) and offers the one or two
   checks that fit: Pain finder, Feeling sick, Wiped out, or the flare guide. Each check starts with its own safety screen. */
function nurseCard(sr) {
  if (!sr || sr.loc === "trapped") return "";
  const sym = sr.sym || [], tags = sr.tags || [], B = [], why = [];
  const add = (html, w) => { if (B.length < 3) { B.push(html); if (w) why.push(w); } };
  const pain = sym.includes("pain") || (sr.pain != null && sr.pain >= 4) || tags.includes("In pain");
  if (sym.includes("flare") && meOn("ms")) add(`<button class="btn primary" data-guide="msrelapse">Flare or relapse?</button>`, "old symptoms flaring");
  if (sym.includes("sick")) add(`<button class="btn primary" data-go-sf="sick">Feeling sick check</button>`, "feeling sick");
  if (sym.includes("dizzy")) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="sick" data-sf-sym="dizzy">Dizzy check</button>`, "dizzy");
  if (sym.includes("skin")) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="sick">Skin and first aid</button>`, "a cut, burn, bite, or rash");
  if (pain) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-pf>Pain finder</button>`, sr.pain != null ? `pain at ${sr.pain}` : "pain");
  const tired = sym.includes("tired") || tags.includes("Wiped out") || (sr.fuel === 1 && (sr.sleep === 1 || (sr.body || 1) >= 2));
  if (tired) add(`<button class="btn ${B.length ? "ghost" : "primary"}" data-go-sf="tired">Wiped out check</button>`, sym.includes("tired") || tags.includes("Wiped out") ? "wiped out" : sr.sleep === 1 ? "low energy after a bad night" : "low energy");
  if (!B.length) return "";
  const lst = why.length > 1 ? why.slice(0, -1).join(", ") + " and " + why[why.length - 1] : why[0];
  return `<section class="share-box nurse-card" aria-label="Nurse check"><div><p class="eyebrow">Nurse check</p><h2>You mentioned ${esc(lst)}</h2><p class="muted sm">A few easy questions, starting with a safety check, then a step-by-step plan. Not medical advice.</p></div><div class="cta-row">${B.join("")}</div></section>`;
}
/* v173: kind of tired. One small tip per kind picked, a link to the Kinds of tired guide, and a one-time
   "there's a name for this" note once out-of-nowhere fatigue has come up on 3 or more days. */
const TT_TIP = { body: "Body tired: sit down for tasks and pick the lightest one.", brain: "Brain tired: fewer decisions. One simple task with written steps.", sleepy: "Sleepy: a 20-minute rest beats pushing, before 3 PM if you can.", drained: "Drained by people or noise: quiet and dim first. A calm toy helps.", wired: "Wired but tired: lie down with something boring. Screens down.", nowhere: "Out of nowhere and rest doesn't fix it: rest anyway, keep today tiny, and keep logging it." };
function tiredCard(sr) {
  if (!sr || sr.fuel !== 1 || !(sr.tt || []).length || sr.loc === "trapped") return "";
  const nd = sr.tt.includes("nowhere") ? NMHX.ttDays("nowhere") : 0, name = nd >= 3 && !S.ttSeen;
  return `<section class="share-box tt-card" aria-label="Kind of tired"><div><p class="eyebrow">Low battery</p><h2>${name ? "There's a name for this" : "For this kind of tired"}</h2>
    ${name ? `<p>Tiredness that comes out of nowhere and isn't fixed by rest is a known symptom of some illnesses, like MS, Sjögren's, and lupus. It isn't laziness. You've picked it on ${nd} days. Worth telling a doctor in those words: "fatigue that rest doesn't fix." Not medical advice.</p>` : ""}
    <ul class="tt-tips">${sr.tt.map((k) => TT_TIP[k] ? `<li>${esc(TT_TIP[k])}</li>` : "").join("")}</ul></div>
    <div class="cta-row"><button class="btn ghost" data-guide="homefatigue">Kinds of tired</button>${name ? `<button class="btn ghost" data-tt-ok>Got it</button>` : ""}</div></section>`;
}
function timeAgo(at) { const m = Math.round((Date.now() - at) / 6e4); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : `${Math.round(m / 1440)} days ago`; }
const CARE = window.NMCare({ covered: (k) => RT.covers(k), S: () => S, save: () => save(), newTask: (o) => newTask(o), today: () => isoOff(0), esc: (s) => esc(s), rerender: () => render() });
const COACH = window.NMCoach({ S: () => S, save: () => save(), render: () => render(), go: (v) => go(v), esc: (s) => esc(s), ranked: () => todayRanked(), left: (t) => atLeft(t), at: (t) => fmtAt(t.at), inMins: (n) => inMins(n), complete: (t) => complete(t), focus: (t) => t && openFocus(t),
  task: (id) => S.tasks.find((t) => t.id === id), toy: (k) => openClk(k), guide: (id) => GUIDES.find((g) => g.id === id), fmtMins: (n) => fmtMins(n), effMins: (t) => effMins(t),
  bindGuides: (m) => $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = view === "coach" || view === "sitrep" ? "brief" : view; guideId = b.dataset.guide; go("guide"); }) });
function finishSR(sr) {
  sr = { ...sr, at: Date.now() };
  if (sr.tags || sr.typed != null) { sr.note = [...(sr.tags || []), sr.typed || ""].filter(Boolean).map((x, i) => i ? x.charAt(0).toLowerCase() + x.slice(1) : x).join(", "); }
  if (sr.fire !== "emergency") { const open = S.tasks.filter((t) => !t.done && t.due), dd = open.map((t) => dueDays(t.due)); sr.fire = dd.some((d) => d < 0) ? "overdue" : dd.some((d) => d === 0) ? "today" : "none"; }
  NMHX.log(sr); NMP.adjust(sr); sr.care = CARE.run(sr);
  { const sy = sr.sym || []; if (sy.includes("sick") || sy.includes("dizzy")) NMT.offFrom(sy.includes("dizzy") ? ["dizzy"] : [], "sr"); } // v179: Felt off logs itself
  S.sitrep = sr; S.lastSitrep = sr; S.started = true;
  S.ctx.time = sr.time || S.ctx.time || 30; S.ctx.energy = Math.min(sr.fuel || 2, NMP.energyCap(sr.pain)); S.ctx.loc = sr.loc || null; S.ctx.cat = "any";
  draftSR = null; sq = 0; sessionSkip.clear(); save(); go("brief");
}
function bSitrep(m) {
  bNight(m);
  if (!draftSR) { bTriage(m); bindActs(m); bAsk(m); COACH.bindCard(m); const dm = $("#t3-demo", m); if (dm) dm.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); }; }
  const so = $("#sos-open", m); if (so) so.onclick = () => { sosView = true; render(); window.scrollTo({ top: 0 }); };
  const sb = $("#sos-back", m); if (sb) sb.onclick = () => { if (triKey) triKey = null; else sosView = false; render(); window.scrollTo({ top: 0 }); };
  const n = $("#sr-new", m); if (n) n.onclick = () => { draftSR = {}; sq = 0; render(); };
  if (!draftSR) return;
  const last = sq >= SRQ.length;
  const keepNote = () => { const t = $("#sr-note", m); if (t) draftSR.typed = t.value.trim(); };
  $$(".sr-t", m).forEach((b) => b.onclick = () => { const v = b.dataset.t, T = draftSR.tags || []; draftSR.tags = T.includes(v) ? T.filter((x) => x !== v) : [...T, v]; b.setAttribute("aria-pressed", draftSR.tags.includes(v)); });
  const sn = $("#sr-note", m); if (sn) sn.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); adv(); } };
  const adv = () => { if (sq < SRQ.length) { sq++; render(); window.scrollTo({ top: 0 }); } else { keepNote(); finishSR(draftSR); } };
  $("#sr-back", m).onclick = () => { keepNote(); if (sq) { sq--; render(); } else { draftSR = null; planFresh() ? go("brief") : render(); } };
  $("#sr-skip", m).onclick = adv;
  $$(".sr-o:not(.sr-t)", m).forEach((b) => b.onclick = () => {
    const Q = SR.find((x) => x.k === b.dataset.k), o = Q.opts.find((x) => String(x[0]) === b.dataset.o)[0];
    if (Q.multi) {
      let a = draftSR[Q.k] || [];
      if (a.includes(o)) a = a.filter((x) => x !== o); else { if (o === "fine") a = []; else a = a.filter((x) => x !== "fine"); a.push(o); if (a.length > Q.multi) a.shift(); }
      draftSR[Q.k] = a; $$(`.sr-o[data-k="${Q.k}"]`, m).forEach((x) => x.setAttribute("aria-pressed", a.map(String).includes(x.dataset.o)));
    } else if (last) {
      draftSR[Q.k] = draftSR[Q.k] === o ? undefined : o; $$(`.sr-o[data-k="${Q.k}"]`, m).forEach((x) => x.setAttribute("aria-checked", draftSR[Q.k] != null && String(draftSR[Q.k]) === x.dataset.o));
    } else { draftSR[Q.k] = o; b.setAttribute("aria-checked", "true"); setTimeout(adv, 140); }
  });
  $$("#sr-finish, #sr-finish2", m).forEach((b) => b.onclick = adv);
  NMP.bindScale(m, "srp", () => draftSR.pain, (v) => { draftSR.pain = v; });
}

/* Tap-to-fill suggestions: fewer keystrokes everywhere */
const STEP_BANK = {
  home: ["Grab the supplies first", "Clear the area", "Do the main part", "Put everything back"],
  errands: ["Check the hours", "Make a short list", "Grab keys, wallet, bags", "Go straight there and back"],
  money: ["Log in to the account", "Check the amount and due date", "Pay it or set up autopay", "Save the confirmation number"],
  medical: ["Find the insurance card", "Write down your questions", "Call the office or use the portal", "Put the date on the calendar"],
  work: ["Open the file", "Write a rough first line", "Fix it up", "Send or submit it"],
  social: ["Pick one person", "Write a short message", "Send it"],
  fun: ["Pick one thing", "Set an end time", "Enjoy it, no guilt"],
  selfcare: ["Drink some water", "Set a 10-minute timer", "Do the smallest version"],
};
const GENERIC_STEPS = ["Set a 10-minute timer", "Do the first tiny piece", "Take a short break", "Mark it done"];
const NOTE_SUGG = {
  sos: ["Someone collapsed", "Someone is choking", "Stroke signs", "Bad bleeding", "Something's on fire", "I smell gas", "I fell", "Overheating", "Tornado warning", "Flooded road"],
  surv: ["Bear nearby", "Aggressive dog", "Snakebite", "Bee swarm", "Lost on a trail", "Someone's following me", "Someone broke in", "Wildfire nearby"],
  prep: ["Power's out", "Pipe is leaking", "Car broke down", "Weird call, maybe a scam", "Lost my wallet"],
  life: ["Kitchen's a mess", "Meds not taken", "Haven't showered", "Teeth not brushed", "Can't make myself do basics", "Bills to pay", "Need to call someone", "Inbox is out of control", "Can't focus", "Haven't eaten", "In pain", "Can't sleep", "Big deadline", "Studying for a test", "Stuck waiting", "Angry, about to reply", "Need to apologize", "Hard conversation coming", "Friend is struggling", "Too many asks", "Medical bill looks wrong", "Car won't start", "Toilet's clogged"],
};
const SEARCH_SUGG = ["pain", "can't sleep", "bills", "fire", "bear", "hike", "birds", "flat tire", "apologize", "say no", "holidays", "halloween", "awkward", "paint", "drill"];
const LABEL_SUGG = ["This one", "Turn here", "Push", "Pull", "Off", "On", "Check this", "Don't touch", "Clean this", "Size is here"];
const suggRow = (items, target, mode, extraCls = "") => items.length ? `<div class="sugg ${extraCls}" role="group" aria-label="Suggestions">${items.map((it) => { const [label, val, meta] = Array.isArray(it) ? it : [it, it, ""]; return `<button type="button" class="sg" data-st="${target}" data-sm="${mode}" data-sv="${esc(val)}"${meta ? ` data-meta="${esc(meta)}"` : ""}>${mode === "line" || mode === "comma" ? "+ " : ""}${esc(label)}</button>`; }).join("")}</div>` : "";
function applySugg(b) {
  const el = document.getElementById(b.dataset.st); if (!el) return;
  const v = b.dataset.sv, mode = b.dataset.sm;
  if (mode === "line") el.value = el.value.trim() ? el.value.replace(/\s+$/, "") + "\n" + v : v;
  else if (mode === "comma") el.value = el.value.trim() ? el.value.replace(/[\s,.]+$/, "") + ", " + v.charAt(0).toLowerCase() + v.slice(1) : v;
  else el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  if (mode === "line" || mode === "comma") b.remove();
  if (b.dataset.meta) { try { sgMeta(JSON.parse(b.dataset.meta)); } catch (_) {} }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".sg"); if (b) { e.preventDefault(); applySugg(b); } });
/* editor: title ideas by category, as-you-type matches, step ideas, due dates */
function titleSugg() {
  const q = ($("#f-title")?.value || "").trim().toLowerCase();
  const past = [...new Set(S.tasks.map((t) => t.title))];
  const ideas = Object.entries(IDEAS).flatMap(([c, L]) => L.map((x) => ({ ...x, c })));
  let pool;
  if (q.length >= 2) {
    const hit = (t) => t.toLowerCase().includes(q) && t.toLowerCase() !== q;
    pool = [...past.filter(hit).map((t) => [t, t, ""]), ...ideas.filter((x) => hit(x.t)).map((x) => [x.t, x.t, JSON.stringify({ c: x.c, m: x.m, e: x.e, tiny: x.tiny })]), ...GUIDES.filter((g) => g.id !== "trapped" && (hit(g.title) || [g.short, ...(g.m?.kw || [])].some((k) => k.toLowerCase().includes(q)))).map((g) => [g.title, g.title, JSON.stringify({ g: g.id })])];
  } else {
    pool = ideas.filter((x) => x.c === E.cat).slice(0, 6).map((x) => [x.t, x.t, JSON.stringify({ c: x.c, m: x.m, e: x.e, tiny: x.tiny })]);
  }
  $("#f-title-s").innerHTML = (q.length >= 2 ? "" : `<p class="sg-h">Ideas for ${esc(CATS[E.cat]?.label || "this")}. Tap one, or type your own.</p>`) + suggRow(pool.slice(0, 6), "f-title", "set");
}
// v151: emergency and safety guides never offer their steps for an everyday task ("Feed dog lunch" was getting the loose-dog steps).
const NO_STEP_GRP = new Set(["sos", "surv", "safe", "isit", "bump", "resist"]);
// Only specific keywords count (ones 2 or fewer guides share). "dog" is a search tag on 15 guides; "dog choking" is a match.
let KWN = null; const kwN = () => { if (!KWN) { KWN = {}; GUIDES.forEach((g) => (g.m?.kw || []).forEach((k) => { KWN[k] = (KWN[k] || 0) + 1; })); } return KWN; };
function stepSugg() {
  const title = ($("#f-title")?.value || "").toLowerCase(), have = ($("#f-notes")?.value || "").toLowerCase();
  const g = GUIDES.find((x) => !NO_STEP_GRP.has(x.grp) && (x.m?.kw || []).some((k) => kwN()[k] <= 2 && new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b").test(title)));
  const guess = Object.entries(KEYWORDS).find(([, L]) => L.some((k) => new RegExp("\\b" + k + "\\b").test(title)))?.[0];
  const bank = [...(STEP_BANK[guess || E.cat] || []), ...GENERIC_STEPS].filter((x) => !have.includes(x.toLowerCase()));
  $("#f-notes-s").innerHTML = `<p class="sg-h">Tap to add steps in order.</p>` + (g && !have ? `<div class="sugg"><button type="button" class="sg wide" data-st="f-notes" data-sm="set" data-sv="${esc(g.steps.join("\n"))}">Use the "${esc(g.title)}" guide steps</button></div>` : "") + suggRow([...new Set(bank)].slice(0, 7), "f-notes", "line");
}
function sgMeta(m) {
  if (m.g) { const g = GUIDES.find((x) => x.id === m.g); m = { m: g.mins, e: g.e, steps: g.steps, gid: g.id }; }
  if (m.c && CATS[m.c]) { E.cat = m.c; $$("#f-cat button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === m.c)); }
  if (m.m) { const v = MINS.find((x) => x >= m.m) || 120; E.mins = v; $$("#f-mins button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === String(v))); }
  if (m.e) { E.eff = m.e; $$("#f-eff button").forEach((x) => x.setAttribute("aria-checked", x.dataset.v === String(m.e))); }
  const n = $("#f-notes");
  if (n && !n.value.trim()) { if (m.steps) n.value = m.steps.join("\n"); else if (m.tiny) n.value = "Smallest version: " + m.tiny; }
  if (m.gid) { E.guide = m.gid; fGuide(); }
  stepSugg();
}
function dueSugg() {
  const d = (k) => { const x = new Date(); x.setHours(12); x.setDate(x.getDate() + k); return x.toISOString().slice(0, 10); };
  const wd = new Date().getDay(), toSat = (6 - wd + 7) % 7 || 7, toMon = (8 - wd) % 7 || 7;
  $("#f-due-s").innerHTML = suggRow([["Today", d(0)], ["Tomorrow", d(1)], ["This weekend", d(toSat)], ["Next week", d(toMon)], ["In a month", d(30)], ["No date", ""]], "f-due", "set", "tight");
}
function atSugg() {
  $("#f-at-s").innerHTML = suggRow([["9 AM", "09:00"], ["Noon", "12:00"], ["3 PM", "15:00"], ["6 PM", "18:00"], ["8 PM", "20:00"], ["Any time", ""]], "f-at", "set", "tight");
}
function nextAtDate(at) { const [h, m] = at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0); return isoOff(x > Date.now() ? 0 : 1); }
function sitList(sr) {
  let L = [...NOTE_SUGG.life, ...NOTE_SUGG.prep];
  if (sr.loc === "car" || sr.loc === "out") L = ["Car broke down", "Flooded road", "Overheating", "Stuck waiting", ...L];
  if (sr.body >= 2) L = ["In pain", "Too hot", ...L];
  if (sr.fuel === 1) L = ["Wiped out", ...L];
  L = L.filter((x) => !["Haven't eaten", "Can't sleep", "Can't focus"].includes(x)); // already in the feelings row
  const T = sr.tags || [];
  return [...new Set([...T, ...L])].slice(0, Math.max(14, T.length));
}

/* Ask Perplexity: opens a pre-filled search in a new tab */
const pplx = (q) => "https://www.perplexity.ai/search/new?q=" + encodeURIComponent(q.slice(0, 3000));
const askBtn = (q, label = "Ask Perplexity") => `<a class="btn ghost ask" href="${esc(pplx(q))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>${esc(label)}</a>${navigator.onLine ? "" : `<p class="muted fine off-note">You're offline. Ask Perplexity needs internet. The guides here still work.</p>`}`;
// Curated "second opinion" prompt: every sitrep answer + top tasks + the guide we picked.
const SR_NAMES = { loc: "Where", time: "Time", fuel: "Energy", body: "Body", head: "Head", fire: "Urgent", who: "Who's around", note: "Notes" };
function srMissing(sr) { return SR.filter((q) => !q.auto).filter((q) => { const v = sr[q.k]; return v == null || v === "" || (Array.isArray(v) && !v.length); }).map((q) => SR_NAMES[q.k]).filter(Boolean); }
function fullPrompt(sr) {
  const L = (k) => LBL(k, sr[k]);
  const line = (k, txt) => txt ? `- ${k}: ${txt}` : "";
  const R = (typeof ranked === "function" ? todayRanked() : []);
  const fits = R.filter((r) => r.fits).slice(0, 5), rest = fits.length ? [] : R.slice(0, 3);
  const tl = (r, i) => {
    const t = r.t, d = t.due ? Math.round((new Date(t.due + "T00:00") - today0()) / DAY) : null;
    const due = d == null ? "" : d < 0 ? `, ${-d} day${d === -1 ? "" : "s"} overdue` : d === 0 ? ", due today" : d === 1 ? ", due tomorrow" : `, due in ${d} days`;
    const due2 = due && t.at && d >= 0 ? due + " at " + fmtAt(t.at) : due;
    return `${i + 1}. ${t.title} (about ${fmtMins(effMins(t))}, ${EFF[(t.eff || 2) - 1][1].toLowerCase()}${due2})`;
  };
  const G = rankGuides(sr), g = G[0]?.g;
  const parts = [
    "Help me decide what to do next. Here's my situation right now:",
    line("Where", L("loc")),
    line("Time I have", L("time")),
    line("Energy", L("fuel")),
    line("Body (pain or symptoms)", L("body")),
    line("How I feel", (sr.head || []).map((h) => LBL("head", h)).join(", ")),
    line("Anything urgent", L("fire")),
    line("Who's around", L("who")),
    line("Notes", (sr.note || "").trim()),
    sr.pain != null ? line("Pain (0-10, rated by what it stops me doing)", NMP.word(sr.pain)) : "",
    sr.sleep ? line("Sleep last night", ["", "bad", "OK", "good"][sr.sleep]) : "",
    fits.length ? "\nMy task list, best fits first:\n" + fits.map(tl).join("\n")
      : rest.length ? "\nNothing on my list fits right now. Closest tasks:\n" + rest.map(tl).join("\n")
      : "\nMy task list is empty.",
    g ? `\nThe app suggested this guide: ${g.title} (${g.short}).` : "",
    NMF.prompt(),
    NMHX.prompt(),
    "\nPlease answer in this format:",
    "1. The ONE thing to do first, and why, in two sentences.",
    "2. Three to five short numbered steps to do it, sized to my time and energy.",
    "3. What to do after that, if I still have time and energy.",
    "4. One thing I can skip or put off today without guilt.",
    "Keep it short, plain, and kind. No jargon. If anything here sounds like a safety or health emergency, tell me to call 911 first.",
  ];
  return parts.filter(Boolean).join("\n");
}
function secondOpinion(sr) {
  const miss = srMissing(sr).filter((x) => x !== "Notes");
  const q = fullPrompt(sr);
  return `<section class="second" aria-label="Second opinion">
    <p class="eyebrow">Last option</p>
    <h2>Still not sure? Get a second opinion.</h2>
    <p class="muted">Sends everything you told me, plus your top tasks, to Perplexity as one ready-made question. You get a short plan back.</p>
    ${miss.length ? `<p class="muted sm">You skipped: ${esc(miss.join(", "))}. It still works; more answers give a better plan.</p>` : `<p class="muted sm">All answers in. This is the full picture.</p>`}
    <div class="cta-row">${askBtn(q, "Ask Perplexity with all of this")}</div>
    <details class="sent"><summary>See exactly what gets sent</summary><pre>${esc(q)}</pre></details>
    <p class="muted fine">Your answers and task names go to Perplexity only if you tap. Needs internet.</p>
  </section>`;
}
function briefQuery(sr) { return fullPrompt(sr); }
const SOS_BANNER = `<section class="sos-ban" role="alert"><p><b>If anyone is in danger, call 911 now.</b> Then use a guide while you wait.</p><a class="btn sos lg" href="tel:911">Call 911</a></section>`;

/* Briefing */
/* ---- what the note says: loose word matching plus a few plain-language synonyms ---- */
const stemW = (w) => w.length > 5 && w.endsWith("ing") ? w.slice(0, -3) : w.length > 4 && w.endsWith("ed") ? w.slice(0, -2) : w.length > 4 && w.endsWith("es") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w;
const stemT = (t) => " " + String(t || "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean).map(stemW).join(" ") + " ";
const SPOOKY = /\b(supernatural|paranormal|ghost|ghosts|ghostly|haunt\w*|spirit|spirits|spook\w*|entity|entities|demon\w*|possess\w*|poltergeist|apparition|shadow (people|figure)|presence)\b/;
const NOTE_SYN = [
  [/\b(invad\w*|invasion|intruder|prowler|broke in|break in|breaking in|someone (is )?(in|inside) (my|the) (house|home))\b/, "intruder broke in", (t) => !SPOOKY.test(t)],
  [SPOOKY, "ghost paranormal haunted bump in the night"],
  [/\b(exhaust\w*|wiped out|worn out|tired|no energy)\b/, "fatigue tired no energy"],
  [/\b(sad|depress\w*|down|low mood|crying)\b/, "sad low mood"],
  [/\b(panic\w*|freaking out|scared|afraid|terrified)\b/, "anxious panic scared"],
  [/\b(hurt\w*|ache\w*|aching|sore)\b/, "pain"],
];
// plain words for the core guides, which have no keyword list of their own
const CORE_KW = {
  overwhelmed: ["overwhelmed", "too much", "so much to do", "swamped", "buried", "everything at once", "brain dump"],
  cantstart: ["cant start", "cant get started", "procrastinating", "procrastinate", "stuck", "unmotivated", "no motivation", "putting it off", "avoiding"],
  bored: ["bored", "boring", "nothing to do"],
  fatigue: ["tired", "exhausted", "no energy", "wiped out", "worn out", "fatigue", "drained", "sleepy", "low battery"],
  pain: ["pain", "hurt", "hurting", "ache", "aching", "sore", "flare", "flare up", "headache", "cramps"],
  anxious: ["anxious", "anxiety", "panic", "worried", "nervous", "scared", "freaking out", "racing thoughts"],
  sleep: ["cant sleep", "insomnia", "up all night", "wide awake"],
  waiting: ["waiting", "stuck waiting", "waiting room", "in line"],
  lonely: ["lonely", "isolated", "no one to talk to", "miss my"],
  hungry: ["hungry", "havent eaten", "starving", "need to eat", "snack"],
  weekly: ["plan the week", "week ahead", "weekly reset"],
  maint: ["home repair", "maintenance", "fix the house"],
  deadline: ["deadline", "due today", "big deadline"],
  mess: ["kitchen a mess", "place is a mess", "house is a mess", "dirty"],
};
const kwOf = (g) => [...(g.m?.kw || []), ...(CORE_KW[g.id] || [])];
function noteText(sr) { const t = " " + String(sr.note || "").toLowerCase() + " "; return t + NOTE_SYN.filter(([re, , ok]) => re.test(t) && (!ok || ok(t))).map(([, add]) => add).join(" ") + " "; }
// points per guide from the note alone
function noteScores(sr) {
  const out = new Map(); if (!(sr.note || "").trim()) return out;
  const nt = stemT(noteText(sr));
  for (const g of GUIDES) {
    if (g.id === "trapped") continue;
    let s = 0;
    for (const k of kwOf(g)) { const ks = stemT(k); if (ks.trim().length > 1 && nt.includes(ks)) s += ks.trim().includes(" ") ? 45 : 35; }
    const tw = stemT(g.title).trim().split(" ").filter((w) => w.length >= 5);
    for (const w of tw) if (nt.includes(" " + w + " ")) s += 8;
    if (s) out.set(g.id, Math.min(s, 160));
  }
  // Numbness or weakness on its own is everyday MS. It only points to the stroke check with a real warning sign, or in an arm or hand
  // (sudden, one side, face, arm, speech, vision, worst headache). Otherwise it points to the relapse check.
  const raw = " " + String(sr.note || "").toLowerCase().replace(/[’']/g, "") + " ";
  if (/numb|weak|tingl|pins and needles|cant feel/.test(raw)) {
    const red = /sudden|out of nowhere|all at once|just started|came on fast|one side|whole side|left side|right side|face|droop|arm and leg|slur|speech|cant (speak|talk)|find (the )?words|vision|cant see|blind|double|worst headache|confus/.test(raw);
    // Arm, or hand numbness or weakness: be cautious, stroke check first, relapse check right after.
    // Hand or finger tingling alone is everyday MS: relapse check only.
    const tingOnly = !/numb|weak|cant feel|dropping|drop things/.test(raw);
    const arm = /\barms?\b/.test(raw) || (!tingOnly && /\bhands?\b|\bfingers?\b|\bgrip\b/.test(raw));
    if (red || arm) out.set("stroke", Math.max(out.get("stroke") || 0, 80));
    if (!red && GUIDES.some((x) => x.id === "msrelapse")) out.set("msrelapse", Math.max(out.get("msrelapse") || 0, 50));
  }
  return out;
}
const spookyNote = (sr) => SPOOKY.test(" " + String(sr.note || "").toLowerCase() + " ");
const invadeNote = (sr) => /\b(invad\w*|invasion|intruder|broke in|break in|breaking in)\b/.test(String(sr.note || "").toLowerCase());
function rankGuides(sr) {
  const NS = noteScores(sr);
  const head = sr.head || [], note = " " + (sr.note || "").toLowerCase() + " ";
  return GUIDES.map((g) => {
    const m = g.m || {}; let s = 0;
    if (meHide(g)) s -= 500;
    if (sr.loc === "trapped") s += g.id === "trapped" ? 1000 : -50;
    else if (g.id === "trapped") s -= 1000;
    if (sr.fire === "emergency") s += g.grp === "sos" ? 60 : g.grp === "surv" ? 45 : -40;
    else if (URGENT(g) && g.id !== "trapped") s -= 25;
    if (sr.body === 3 && g.id === "pain") s += 90;
    if (sr.fuel === 1 && g.id === "fatigue") s += 80;
    if (sr.fire === "today" && g.id === "deadline") s += 25;
    if (sr.fire === "overdue" && g.id === "overwhelmed") s += 12;
    head.forEach((h, i) => { if ((m.head || []).includes(h)) s += 50 - i * 6; });
    if (m.body && m.body.includes(sr.body)) s += 20;
    if (m.fuel && m.fuel.includes(sr.fuel)) s += 20;
    if (m.fire && m.fire.includes(sr.fire)) s += 15;
    const ns = NS.get(g.id) || 0; if (ns) s += URGENT(g) ? 200 + ns : 60 + ns * 2; // what you typed counts most
    if (sr.loc && (m.loc || []).includes(sr.loc)) s += 10;
    if (sr.who && (m.who || []).includes(sr.who)) s += 12;
    const fb = { car: "waiting", waiting: "waiting", out: "waiting", school: "study", work: "inbox", home: "mess", bed: "sleep" }[sr.loc];
    if (fb === g.id) s += 8;
    if (sr.time && g.mins > sr.time) s -= 15;
    if (sr.fuel && g.e > sr.fuel) s -= 10;
    return { g, s };
  }).sort((a, b) => b.s - a.s);
}
function readLine(sr) {
  const bits = [];
  const where = { home: "at home", work: "at work", school: "at school", car: "in the car", waiting: "stuck waiting", out: "out and about", bed: "in bed", }[sr.loc];
  if (where) bits.push(`You're ${where}`);
  if (sr.time) bits.push(sr.time >= 999 ? "the whole day's open" : `about ${fmtMins(sr.time)} free`);
  if (sr.fuel) bits.push(["", "low energy", "some energy", "good energy"][sr.fuel]);
  if (sr.body) bits.push(["", "body's OK", "some pain or symptoms", "a bad body day"][sr.body]);
  const h = (sr.head || []).map((x) => ({ overwhelmed: "overwhelmed", cantstart: "can't get started", anxious: "anxious", bored: "bored", lonely: "lonely", scattered: "scattered", hungry: "hungry", sleep: "can't sleep", fine: "head's fine" }[x]));
  if (h.length) bits.push(h[0] === "head's fine" ? "head's fine" : "feeling " + h.join(" and "));
  let s = !bits.length ? "Not much to go on, but that's fine." : (bits.length === 1 ? bits[0] : bits.slice(0, -1).join(", ") + ", and " + bits[bits.length - 1]) + ".";
  const nt = (sr.note || "").trim(); if (nt) s += ` You added: "${nt.length > 90 ? nt.slice(0, 88) + "…" : nt}".`;
  if (sr.fire === "today") s += " Something's due today."; else if (sr.fire === "overdue") s += " Something's overdue."; else if (sr.fire === "none") s += " Nothing urgent."; else if (sr.fire === "emergency") s += " This is an emergency.";
  return s;
}
function guideFirst(sr, top) {
  if (!top) return true;
  if (sr.loc === "trapped" || sr.fire === "emergency" || sr.body === 3 || sr.fuel === 1) return true;
  if ((sr.head || []).some((h) => ["overwhelmed", "anxious", "cantstart", "sleep", "hungry"].includes(h))) return !(sr.fire === "today" && dueDays(top.t.due) === 0);
  return false;
}
function guideCard(g, big) {
  return `<article class="gcard ${big ? "big" : ""}">
    <div class="gc-img"><img src="img/g-${g.id}.webp" alt="Illustrated plate for ${esc(g.title)}" loading="lazy" decoding="async"></div>
    <div class="gc-b">
      <p class="eyebrow">${big ? "Your next move: field guide" : "Field guide for this"}</p>
      <h${big ? 1 : 2} class="gc-t">${esc(g.title)}</h${big ? 1 : 2}>
      <p class="voice">"${esc(g.voice)}"</p>
      <p class="meta">${fmtMins(g.mins)} · ${EFF[g.e - 1][1]} effort · ${g.steps.length} steps</p>
      <div class="cta-row"><button class="btn ${big ? "primary lg" : "ghost"}" data-guide="${g.id}">Open the guide</button>${big ? `<button class="btn ghost lg" data-gstart="${g.id}">Start ${fmtMins(g.mins)} timer</button>` : ""}</div>
    </div>
  </article>`;
}
/* Every issue from the check-in, in a sensible order: safety, eat, pain, energy, sleep, feelings, then the rest */
function needs(sr) {
  if (sr.loc === "trapped" || sr.fire === "emergency") return [];
  const NS = noteScores(sr), out = [], byId = (id) => GUIDES.find((x) => x.id === id);
  const add = (id) => { const g = byId(id); if (g && !meHide(g) && !out.some((x) => x.id === id)) out.push(g); };
  const core = ["hungry", "pain", "fatigue", "sleep"];
  const hits = [...NS].filter(([id, v]) => v >= 45 || (v >= 35 && core.includes(id))).sort((a, b) => b[1] - a[1]).map(([id]) => id);
  hits.filter((id) => URGENT(byId(id))).forEach(add);
  if (hits.includes("caremeds")) add("caremeds"); // meds are time-sensitive
  const head = sr.head || [];
  if (head.includes("hungry") || hits.includes("hungry")) add("hungry");
  if (sr.body === 3 || hits.includes("pain")) add("pain");
  if (sr.fuel === 1 || hits.includes("fatigue")) add("fatigue");
  if (head.includes("sleep") || hits.includes("sleep")) add("sleep");
  head.forEach((h) => add(h));
  hits.forEach(add);
  return out.slice(0, 4);
}
function bNight(m) { $$("[data-night]", m).forEach((b) => b.onclick = () => NMK.open("night")); }
function vBrief() {
  const sr = S.sitrep;
  const R = todayRanked();
  const top = R.find((r) => r.fits);
  const G = rankGuides(sr), NL = needs(sr), g = NL.length >= 2 ? NL[0] : G[0].g;
  const NS = noteScores(sr), noteHit = NS.has(g.id), hasNote = !!(sr.note || "").trim();
  let g2 = G.map((x) => x.g).filter((x) => x.id !== g.id && !NL.includes(x)).slice(0, 2);
  const both = spookyNote(sr) && invadeNote(sr); // "invaded by ghosts": folklore first, but keep the real-intruder guide close
  if (both && g.id !== "intruder") g2 = [GUIDES.find((x) => x.id === "intruder"), ...g2.filter((x) => x.id !== "intruder")].slice(0, 3);
  const multi = NL.length >= 2;
  const gf = guideFirst(sr, top) || noteHit || multi;
  const said = hasNote && noteHit ? (URGENT(g) ? `You mentioned something that could be dangerous. If anyone is in danger, call 911 first. Then open "${g.title}".` : `Going by your note, start with "${g.title}".`) : "";
  const emerg = sr.fire === "emergency";
  const call = emerg ? "Safety first. Everything else waits." : sr.loc === "trapped" ? "Your list can wait. Getting out comes first."
    : multi ? (NL.some(URGENT) ? "If anyone is in danger, call 911 first. " : "") + `You've got ${NL.length} things going on. Take them one at a time, in this order${top ? ", then your top task" : ""}.`
    : said ? said + (both ? " If a real person might be in the house, get out and call 911." : "") + (top && !URGENT(g) ? " Then your top task." : "")
    : gf && top ? `Run the ${g.title.toLowerCase()} guide first, then your top task.`
    : gf ? `Nothing on your list fits right now, so we run the ${g.title.toLowerCase()} guide.`
    : `Your list has a good one. Do it, and the guide's there if you need it.`;
  const listPart = sr.loc === "trapped" || emerg ? "" : !R.length
    ? `<section class="empty"><h2>${active().some(repResting) ? "All caught up. Your repeating tasks are done for now." : S.tasks.some((t) => !t.done) ? "Everything on your list is snoozed." : "Your list is empty."}</h2><p class="muted">Add what's on your plate and I'll rank it next time.</p><div class="cta-row"><button class="btn primary" data-act="add">Add a task</button><button class="btn ghost" id="b-demo">Load example tasks</button></div></section>`
    : top ? card(top, gf ? "Then do this" : "Your next move")
    : `<section class="empty"><h2>Nothing on your list fits right now.</h2><p class="muted">Closest is <b>${esc(R[0].t.title)}</b> (${R[0].why.filter((w) => !w.up).map((w) => esc(w.txt.toLowerCase())).join("; ") || "can't do it from here"}).</p></section>`;
  const guidePart = guideCard(g, gf);
  const noMatch = hasNote && !noteHit && !NS.size ? `<p class="muted sm">Nothing in the guides matches your note exactly. Ask Perplexity below; your note is included.</p>` : "";
  const loop = sr.loc !== "trapped" && (sr.head || []).some((h) => ["anxious", "overwhelmed", "scattered"].includes(h));
  if (emerg) return `${SOS_BANNER}<section class="read" aria-label="Your plan">
      <p class="eyebrow">Emergency mode</p><button class="btn resit" id="b-resit">Check in again</button>
      <p class="read-call"><b>Next:</b> ${esc(call)} Pick what's happening.</p>
    </section>
    <section class="also"><h2>Emergency guides</h2><div class="g-grid sm">${G.filter((x) => URGENT(x.g) && x.g.id !== "trapped").slice(0, 12).map((x) => gTile(x.g)).join("")}</div></section>`;
  return `<section class="read" aria-label="Your plan">
      <p class="eyebrow">Your plan · checked in ${esc(timeAgo(sr.at))}</p><button class="btn resit" id="b-resit">Check in again</button>
      <p class="read-t">${esc(readLine(sr))}</p>
      <p class="read-call"><b>Next:</b> ${esc(call)}</p>${multi ? `<ol class="needs">${NL.map((x) => `<li><button class="nd" data-guide="${x.id}"><span class="nd-t">${esc(x.title)}</span><span class="nd-s">${esc(x.short)} · ${fmtMins(x.mins)}</span></button></li>`).join("")}</ol>` : ""}${noMatch}
    </section>
    <div class="co-row">${active().length ? COACH.btn() : ""}${NMPF.btn("ghost")}${NMSF.btn("ghost")}</div>
    ${NMPF.followCard()}${NMSF.followCard()}
    ${COACH.card()}
    ${CARE.card(sr)}
    ${NMP.planNote(sr)}
    ${nurseCard(sr)}
    ${tiredCard(sr)}
    ${NMT.planCard(sr)}
    ${sr.loc === "trapped" ? "" : NMT.todayRow() + RT.todayCard()}
    ${bakDue() ? bakNudge() : ""}
    ${sr.loc === "trapped" ? "" : NMHX.heatCard() + dtCard() + coachNote()}
    ${gf ? guidePart + listPart : listPart + guidePart}
    ${loop ? `<section class="also soc-loop"><h2>Thought on repeat?</h2>${SOC_CARD}${toyRow("Or give your hands something to do")}</section>` : ""}
    ${top ? after(R.filter((r) => r !== top).slice(0, 4)) : ""}
    ${sr.loc === "trapped" ? "" : `<section class="also"><h2>Other guides that fit</h2><div class="g-grid sm">${g2.map(gTile).join("")}</div></section>`}
    ${secondOpinion(sr)}
    <button class="btn resit" id="b-resit2">Check in again</button>`;
}
function bBrief(m) {
  bNight(m);
  bindActs(m); bindGuideLinks(m); bindBak(m); NMT.bindPlan(m, S.sitrep); COACH.bindCard(m);
  const tk = $("[data-tt-ok]", m); if (tk) tk.onclick = () => { S.ttSeen = 1; save(); render(); };
  $$("#b-resit, #b-resit2", m).forEach((b) => b.onclick = () => { draftSR = {}; sq = 0; go("sitrep"); });
  const d = $("#b-demo", m); if (d) d.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); };
}
function bindGuideLinks(m) {
  $$("[data-guide]", m).forEach((b) => b.onclick = () => { guideFrom = view; guideId = b.dataset.guide; go("guide"); });
  $$("[data-gstart]", m).forEach((b) => b.onclick = () => { const g = GUIDES.find((x) => x.id === b.dataset.gstart); openFocus({ id: "guide-" + g.id, title: g.title, mins: g.mins, guide: true }); });
}

/* Dates: countdown to holidays and personal dates, with prep reminders */
const NMD = window.NM_DATES;
const dtFix = () => { S.dt ||= { mine: [], hide: {}, done: {}, cats: { us: true, rel: true } }; S.dt.cats ||= { us: true, rel: true }; S.dt.hide ||= {}; S.dt.done ||= {}; S.dt.mine ||= []; };
dtFix();
// v151 one-time cleanup: clear safety-guide steps that got pasted onto an unrelated task.
if (!S.mig151) { S.tasks.forEach((t) => { const L = (t.notes || "").split("\n").map((s) => s.trim()).filter(Boolean); if (L.length < 2) return; const g = GUIDES.find((x) => (NO_STEP_GRP.has(x.grp) || x.grp === "pet") && x.steps?.length && L.every((s) => x.steps.includes(s))); if (g && t.guide !== g.id && !(t.title || "").toLowerCase().includes(g.title.toLowerCase())) t.notes = ""; }); S.mig151 = true; save(); }
let dtF = "all";
const dtTo = (iso) => Math.round((new Date(iso + "T12:00") - new Date(today0() + DAY / 2)) / DAY);
const dtFmt = (iso, long) => { const d = new Date(iso + "T12:00"); return d.toLocaleDateString(undefined, { weekday: long ? "long" : "short", month: "short", day: "numeric", ...(d.getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) }); };
const dtIn = (n) => n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n < 0 ? `${-n} days ago` : `${n} days`;
const DT_KIND = [["birthday", "Birthday"], ["anniv", "Anniversary"], ["trip", "Trip"], ["event", "Event or appointment"], ["other", "Other"]];
const DT_PREP = [[14, "2 weeks"], [7, "1 week"], [3, "3 days"], [2, "2 days"], [1, "1 day"]];
function dtEvents(span = 366) {
  if (!NMD) return [];
  const t = isoOff(0), from = NMD.addD(t, -2), to = NMD.addD(t, span);
  const H = NMD.holidays(from, to).filter((h) => S.dt.cats[h.cat] !== false && !S.dt.hide[h.key]);
  const M = S.dt.mine.map((e) => {
    const date = NMD.nextMine(e, from), y = +date.slice(0, 4) - +e.date.slice(0, 4);
    const note = e.yearly && y > 0 && e.kind === "birthday" ? `Turns ${y}` : e.yearly && y > 0 && e.kind === "anniv" ? `${y} years` : e.note || "";
    return { id: e.id + ":" + date, mine: e, key: "mine", name: e.name, cat: "mine", date, end: date, days: 1, note, prep: NMD.minePrep(e) };
  }).filter((e) => e.date >= from && e.date <= to);
  return H.concat(M).sort((a, b) => a.date.localeCompare(b.date) || (a.cat === "mine" ? -1 : 1));
}
function dtPreps(E) {
  const t = isoOff(0), out = [];
  for (const ev of E) for (const p of ev.prep || []) {
    const on = NMD.addD(ev.date, -p.d), k = ev.id + "|" + p.d;
    const live = p.d > 0 ? on <= t && ev.end >= t : on <= t && NMD.addD(on, 2) >= t;
    out.push({ ev, p, on, k, live, done: !!S.dt.done[k] });
  }
  return out.sort((a, b) => a.on.localeCompare(b.on));
}
function dtSoon() { // for the Briefing
  const E = dtEvents(30), t = isoOff(0);
  const next = E.find((e) => e.end >= t && dtTo(e.date) <= 7);
  const due = dtPreps(E).filter((r) => r.live && !r.done);
  return next || due.length ? { next, due } : null;
}
function dtRow(ev) {
  const n = dtTo(ev.date), on = n <= 0 && ev.end >= isoOff(0);
  const lab = on && ev.days > 1 ? `Day ${1 - n} of ${ev.days}` : dtIn(n);
  return `<li class="dt-row ${ev.cat}"><span class="dt-n${n <= 7 ? " soon" : ""}">${esc(lab)}</span><span class="dt-b"><b>${esc(ev.name)}</b><span class="muted sm">${esc(dtFmt(ev.date))}${ev.note ? " · " + esc(ev.note) : ""}</span></span>${ev.mine ? `<button class="btn ghost sm" data-dt-ed="${ev.mine.id}">Edit</button>` : ev.task ? `<button class="btn ghost sm" data-dt-open="${esc(ev.task.id)}">Open</button>` : ""}</li>`;
}
function dtPrepRow(r) {
  const g = r.p.g && GUIDES.find((x) => x.id === r.p.g), n = dtTo(r.ev.date);
  return `<li class="dt-prep${r.done ? " done" : ""}"><p><b>${esc(r.p.t)}</b><span class="muted sm">${esc(r.ev.name)} ${n > 0 ? "in " + dtIn(n).toLowerCase() : n === 0 ? "is today" : "was " + dtIn(n).toLowerCase()}</span></p>
    <div class="cta-row">${g ? `<button class="btn ghost sm" data-guide="${g.id}">Open guide</button>` : ""}<button class="btn ghost sm" data-dt-add="${esc(r.k)}">Add to list</button><button class="btn ghost sm" data-dt-done="${esc(r.k)}">${r.done ? "Undo" : "Done"}</button></div></li>`;
}
// Tasks with a due date, as Dates entries (one-time tasks only; repeats live in Daily routines and the list)
const dtTasks = () => S.tasks.filter((x) => !x.done && !x.rt && !x.rep && x.due && x.due >= isoOff(0)).map((x) => ({ id: "t:" + x.id, key: "task", task: x, name: x.title, cat: "task", date: x.due, end: x.due, days: 1, note: (x.at ? fmtAt(x.at) + " · " : "") + "On your list" }));
function dtAgenda() {
  const td = isoOff(0), L = RT.todays(), dn = L.filter((x) => RT.doneOn(x, td)).length, nx = L.find((x) => !RT.doneOn(x, td) && !RT.missed(x));
  const T = S.tasks.filter((x) => !x.done && !x.rt && x.due && x.due <= td && !repResting(x) && !(x.snooze && x.snooze > Date.now())).sort((a, b) => (a.due || "").localeCompare(b.due || "") || (a.at || "99").localeCompare(b.at || "99"));
  const row = (lab, b, sub, btn) => `<li class="dt-row task"><span class="dt-n soon">${esc(lab)}</span><span class="dt-b"><b>${esc(b)}</b>${sub ? `<span class="muted sm">${esc(sub)}</span>` : ""}</span>${btn}</li>`;
  const rows = [
    ...(L.length ? [row(nx ? fmtAt(nx.at) : "Routine", "Daily routine: " + dn + " of " + L.length + " done", nx ? "Next: " + nx.title : dn === L.length ? "All done" : "", `<button class="btn ghost sm" data-go-rt>Open</button>`)] : []),
    ...T.slice(0, 8).map((x) => row(x.due < td ? "Overdue" : x.at ? fmtAt(x.at) : "Today", x.title, x.due < td ? dueLabel(x.due, x.at) : x.rep ? "Repeats" : "", `<button class="btn ghost sm" data-dt-tdone="${x.id}">Done</button>`)),
  ];
  return `<section class="also dt-today"><h2>Today</h2>${rows.length ? `<ul class="dt-list">${rows.join("")}</ul>` : `<p class="muted sm">Nothing due today. Tasks with a due date show up here and in the months below.</p>`}${!L.length ? `<p class="muted sm">Want teeth, meds, meals, and pets here every day? <button class="lnk" data-go-rt>Daily routines</button></p>` : ""}</section>`;
}
function vDates() {
  const E = dtEvents(), t = isoOff(0), up = E.filter((e) => e.end >= t), upT = up.concat(dtTasks()).sort((a, b) => a.date.localeCompare(b.date));
  const P = dtPreps(E), now = P.filter((r) => r.live && !r.done), soon = P.filter((r) => !r.live && r.on > t && dtTo(r.on) <= 14 && !r.done);
  const hero = up[0];
  const hn = hero ? dtTo(hero.date) : 0;
  const heroH = hero ? `<section class="dt-hero ${hero.cat}" aria-label="Next up"><p class="eyebrow">Next up</p>
      <p class="dt-big">${hn <= 0 ? (hero.days > 1 ? `Day ${1 - hn}<small> of ${hero.days}</small>` : "Today") : hn === 1 ? "Tomorrow" : `${hn}<small> days</small>`}</p>
      <h1>${esc(hero.name)}</h1><p class="muted">${esc(dtFmt(hero.date, true))}${hero.note ? " · " + esc(hero.note) : ""}</p></section>`
    : `<section class="empty"><h2>Nothing coming up.</h2><p class="muted">Add a date or turn some holidays on.</p></section>`;
  const F = { all: () => true, us: (e) => e.cat === "us", rel: (e) => e.cat === "rel", mine: (e) => e.cat === "mine", task: (e) => e.cat === "task" };
  const L = upT.filter(F[dtF] || F.all);
  const byM = []; for (const e of L) { const k = e.date.slice(0, 7); if (!byM.length || byM[byM.length - 1][0] !== k) byM.push([k, []]); byM[byM.length - 1][1].push(e); }
  const mName = (k) => new Date(k + "-15T12:00").toLocaleDateString(undefined, { month: "long", year: "numeric" });
  return `<div class="dt-top"><h1 class="h-sec">Dates</h1><button class="btn primary" id="dt-new">Add a date</button></div>
    ${dtAgenda()}
    ${heroH}
    ${now.length ? `<section class="also"><h2>Prep now</h2><ul class="dt-preps">${now.map(dtPrepRow).join("")}</ul></section>` : ""}
    ${soon.length ? `<section class="also"><h2>Coming in the next two weeks</h2><ul class="dt-list sm">${soon.slice(0, 6).map((r) => `<li class="dt-row"><span class="dt-n">${esc(dtIn(dtTo(r.on)))}</span><span class="dt-b"><b>${esc(r.p.t)}</b><span class="muted sm">${esc(dtFmt(r.on))}</span></span></li>`).join("")}</ul></section>` : ""}
    <section class="also"><h2>The next 12 months</h2>
      <div class="chips" role="radiogroup" aria-label="Show">${[["all", "All"], ["us", "US holidays"], ["rel", "Religious & cultural"], ["mine", "Mine"], ["task", "Tasks"]].map(([k, n]) => `<button role="radio" aria-checked="${dtF === k}" data-dt-f="${k}">${n}</button>`).join("")}</div>
      ${byM.length ? byM.map(([k, es]) => `<h3 class="dt-m">${esc(mName(k))}</h3><ul class="dt-list">${es.map(dtRow).join("")}</ul>`).join("") : `<p class="muted">Nothing here yet.</p>`}
    </section>
    <section class="also"><h2>Settings</h2><div class="cta-row"><button class="btn ghost" id="dt-pick">Choose holidays</button><a class="btn ghost" id="dt-ics" href="#" download="next-move-dates.ics">Put it all on my calendar</a></div>
      <p class="muted fine">Next Move can't buzz you. The calendar file puts every prep reminder for the next year, your own dates, tasks with due dates, and your daily routines in your calendar app, and your calendar does the alerting. Importing it again updates entries instead of doubling them. Jewish holidays start at sundown the night before. Moon-based dates (Islamic, Lunar New Year, Diwali) can shift by a day locally. Diwali shows the India date.</p></section>`;
}
function dtDue(r) { // next prep step for this event after today, else the event itself
  const t = isoOff(0), nx = (r.ev.prep || []).map((p) => NMD.addD(r.ev.date, -p.d)).filter((d) => d > t && d <= r.ev.date).sort()[0];
  return r.on > t ? r.on : nx || (r.ev.date >= t ? r.ev.date : t);
}
function dtTask(r) {
  const t = isoOff(0), g = r.p.g && GUIDES.find((x) => x.id === r.p.g);
  S.tasks.push(newTask({ title: r.p.t, cat: r.ev.cat === "mine" ? "social" : "home", mins: 30, eff: 2, imp: 2, due: dtDue(r), notes: `For ${r.ev.name}, ${dtFmt(r.ev.date)}.${g ? "\nGuide: " + g.title : ""}`, ...(g ? { guide: g.id, photo: { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75 } : {}) }));
  S.started = true; save();
}
function bDates(m) {
  bindGuideLinks(m);
  const E = dtEvents(), P = dtPreps(E), find = (k) => P.find((r) => r.k === k);
  $("#dt-new", m).onclick = () => dtEdit(null);
  $$("[data-dt-ed]", m).forEach((b) => b.onclick = () => dtEdit(S.dt.mine.find((e) => e.id === b.dataset.dtEd)));
  $$("[data-dt-f]", m).forEach((b) => b.onclick = () => { dtF = b.dataset.dtF; render(); });
  $$("[data-dt-open]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.dtOpen); if (t) openEditor(t); });
  $$("[data-dt-done]", m).forEach((b) => b.onclick = () => { const k = b.dataset.dtDone; if (S.dt.done[k]) delete S.dt.done[k]; else S.dt.done[k] = Date.now(); save(); render(); });
  $$("[data-dt-add]", m).forEach((b) => b.onclick = () => { const r = find(b.dataset.dtAdd); if (!r) return; dtTask(r); S.dt.done[r.k] = Date.now(); save(); render(); toast("On your list."); });
  $("#dt-pick", m).onclick = dtPick;
  $$("[data-dt-tdone]", m).forEach((b) => b.onclick = () => { const x = S.tasks.find((y) => y.id === b.dataset.dtTdone); if (x) complete(x); });
  const a = $("#dt-ics", m); a.onclick = () => { const url = URL.createObjectURL(new Blob([dtIcs()], { type: "text/calendar" })); a.href = url; setTimeout(() => URL.revokeObjectURL(url), 60000); toast("Calendar file ready. Open it to add the reminders."); };
}
function dtIcs() {
  const E = dtEvents(), t = isoOff(0), d8 = (s) => s.replace(/-/g, ""), stamp = icsDate(new Date());
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Next Move//Dates//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  const ev = (uid, day, title, desc) => L.push("BEGIN:VEVENT", "UID:" + uid + "@nextmove", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + d8(day), "DTEND;VALUE=DATE:" + d8(NMD.addD(day, 1)),
    icsFold("SUMMARY:" + icsEsc(title)), icsFold("DESCRIPTION:" + icsEsc(desc)), "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", icsFold("DESCRIPTION:" + icsEsc(title)), "TRIGGER:PT9H", "END:VALARM", "END:VEVENT");
  for (const r of dtPreps(E)) if (r.on >= t && !r.done) { const g = r.p.g && GUIDES.find((x) => x.id === r.p.g); ev("p-" + r.k.replace(/[^\w-]/g, "-"), r.on, "Prep: " + r.p.t, `For ${r.ev.name}, ${dtFmt(r.ev.date)}.${g ? `\nGuide: ${g.title}\n${SHARE_URL}#g=${g.id}` : ""}\nOpen Next Move: ${SHARE_URL}`); }
  for (const e of E) if (e.cat === "mine" && e.date >= t) ev("m-" + e.id.replace(/[^\w-]/g, "-"), e.date, e.name, (e.note ? e.note + "\n" : "") + "From Next Move");
  for (const e of dtTasks()) { const x = e.task; if (x.at) { const [y, mo, d] = x.due.split("-").map(Number), [hh, mm] = x.at.split(":").map(Number); L.push(...icsEvent(x, new Date(y, mo - 1, d, hh, mm), "t-" + x.id).map(icsFold)); } else ev("t-" + x.id, x.due, x.title, "On your Next Move list.\nOpen Next Move: " + SHARE_URL); }
  for (const x of RT.tasks()) { L.push(...icsEvent(x, RT.startOf(x), "rt-" + x.rt.replace(/[^\w-]/g, "-")).map(icsFold)); x.rem = { k: RT.remKey(x), at: Date.now() }; }
  save(); L.push("END:VCALENDAR"); return L.join("\r\n");
}
let DTE = null;
function dtEdit(e) {
  DTE = e ? { ...e, prep: [...(e.prep || NMD.MINE_PREP[e.kind] || [1])] } : { id: "", name: "", date: isoOff(7), kind: "birthday", yearly: true, note: "", prep: [...NMD.MINE_PREP.birthday] };
  $("#dt-h").textContent = e ? "Edit date" : "Add a date";
  $("#dt-name").value = DTE.name; $("#dt-date").value = DTE.date; $("#dt-yearly").checked = DTE.yearly; $("#dt-note").value = DTE.note || "";
  $("#dt-del").hidden = !e; dtEdChips(); $("#dt-ed").showModal(); setTimeout(() => $("#dt-name").focus(), 50);
}
function dtEdChips() {
  $("#dt-kind").innerHTML = DT_KIND.map(([k, n]) => `<button type="button" role="radio" aria-checked="${DTE.kind === k}" data-k="${k}">${n}</button>`).join("");
  $("#dt-prep").innerHTML = DT_PREP.map(([d, n]) => `<button type="button" aria-pressed="${DTE.prep.includes(d)}" data-d="${d}">${n} before</button>`).join("");
  $$("#dt-kind button").forEach((b) => b.onclick = () => { const was = DTE.kind; DTE.kind = b.dataset.k; if (was !== DTE.kind) { DTE.prep = [...(NMD.MINE_PREP[DTE.kind] || [1])]; DTE.yearly = $("#dt-yearly").checked = ["birthday", "anniv"].includes(DTE.kind); } dtEdChips(); });
  $$("#dt-prep button").forEach((b) => b.onclick = () => { const d = +b.dataset.d; DTE.prep = DTE.prep.includes(d) ? DTE.prep.filter((x) => x !== d) : [...DTE.prep, d].sort((a, b) => b - a); dtEdChips(); });
}
function dtEdBind() {
  $("#dt-form").onsubmit = (ev) => {
    ev.preventDefault();
    const name = $("#dt-name").value.trim(), date = $("#dt-date").value;
    if (!name || !/^\d{4}-\d\d-\d\d$/.test(date)) { toast(!name ? "Give it a name." : "Pick a date."); return; }
    const rec = { id: DTE.id || uid(), name, date, kind: DTE.kind, yearly: $("#dt-yearly").checked, note: $("#dt-note").value.trim(), prep: DTE.prep };
    const i = S.dt.mine.findIndex((x) => x.id === rec.id); if (i >= 0) S.dt.mine[i] = rec; else S.dt.mine.push(rec);
    save(); $("#dt-ed").close(); if (view === "dates") render(); toast(i >= 0 ? "Saved." : "Added.");
  };
  $("#dt-del").onclick = async () => { if (!(await confirmBox(`Delete ${DTE.name}?`, "Delete"))) return; S.dt.mine = S.dt.mine.filter((x) => x.id !== DTE.id); save(); $("#dt-ed").close(); render(); toast("Deleted."); };
}
function dtPick() {
  const grp = (c, n) => `<fieldset class="dt-fs"><legend><label class="dt-ck"><input type="checkbox" data-cat="${c}" ${S.dt.cats[c] !== false ? "checked" : ""}> <b>${n}</b></label></legend>
    ${NMD.HOLIDAYS.filter((h) => h.cat === c).filter((h, i, a) => a.findIndex((x) => x.key === h.key) === i).map((h) => `<label class="dt-ck"><input type="checkbox" data-key="${h.key}" ${!S.dt.hide[h.key] ? "checked" : ""} ${S.dt.cats[c] === false ? "disabled" : ""}> ${esc(h.name)}</label>`).join("")}</fieldset>`;
  $("#dtp-b").innerHTML = grp("us", "US holidays") + grp("rel", "Religious & cultural days");
  $$("#dtp-b [data-cat]").forEach((c) => c.onchange = () => { S.dt.cats[c.dataset.cat] = c.checked; save(); dtPick(); render(); });
  $$("#dtp-b [data-key]").forEach((c) => c.onchange = () => { if (c.checked) delete S.dt.hide[c.dataset.key]; else S.dt.hide[c.dataset.key] = 1; save(); render(); });
  if (!$("#dt-pk").open) $("#dt-pk").showModal();
}
function dtCard() {
  const s = dtSoon(); if (!s) return "";
  const n = s.next && dtTo(s.next.date);
  const line = s.next ? `${s.next.name} ${n <= 0 ? (s.next.days > 1 ? "is on now" : "is today") : n === 1 ? "is tomorrow" : `in ${n} days`}.` : "";
  const prep = s.due.length ? `${s.due.length} prep ${s.due.length === 1 ? "step is" : "steps are"} ready: ${s.due[0].p.t}${s.due.length > 1 ? ", and more" : ""}.` : "";
  return `<section class="also dt-card"><h2>Coming up</h2><p>${esc([line, prep].filter(Boolean).join(" "))}</p><div class="cta-row"><button class="btn ghost" data-go-dates>Open Dates</button></div></section>`;
}

/* Stim clicker: a heavy, satisfying button. Counts clicks per day so busy-hands days stand out. */
const clkFix = () => { S.clk ||= {}; const c = S.clk; c.d ||= {}; c.h ||= {}; c.tag ||= {}; c.snd ||= "thock"; if (c.buzz === undefined) c.buzz = true; if (c.vol === undefined) c.vol = 0.8; c.skin ||= "auto"; if (c.snd === "theme") c.snd = "thock"; delete c.tsnd; };
clkFix();

/* Clicker looks. Pick one any time, or "auto" follows the calendar. */
const RG = (a, b, c, d) => `radial-gradient(circle at 38% 30%, ${a} 0%, ${b} 38%, ${c} 78%, ${d} 100%)`;
const DISH = (a, b) => `radial-gradient(circle at 50% 60%, ${a}, ${b})`;
const SHINE = "radial-gradient(circle at 36% 28%, rgba(255,255,255,.55), rgba(255,255,255,0) 42%)";
const W = (x) => `<svg viewBox="0 0 100 100" aria-hidden="true">${x}</svg>`;
const CLK_SKINS = [
  // [key, label, group, cap, dish|null, base, baseShadow, emblem]
  ["classic", "Classic amber", "any", RG("#FFD58A", "#FFB547", "#D9861C", "#A8620F"), DISH("#E39A2E", "#C77A14"), "#2A1C08", "#1A1105", ""],
  ["galaxy", "Galaxy", "any", RG("#9C8CFF", "#4A36B0", "#1E1652", "#0C0928"), null, "#120D30", "#08061A", W('<g fill="#fff"><circle cx="30" cy="40" r="2.2"/><circle cx="62" cy="28" r="1.6"/><circle cx="72" cy="58" r="2.6"/><circle cx="44" cy="70" r="1.4"/><circle cx="52" cy="48" r="1.2"/><circle cx="24" cy="62" r="1.3"/><path d="M60 72l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>')],
  ["cookie", "Cookie", "any", RG("#F2C98A", "#D9A25C", "#B87C38", "#8A5A24"), null, "#3A2410", "#221508", W('<g fill="#4A2A14"><circle cx="34" cy="36" r="6"/><circle cx="62" cy="30" r="5"/><circle cx="70" cy="58" r="6.5"/><circle cx="44" cy="62" r="5.5"/><circle cx="30" cy="74" r="4"/><circle cx="58" cy="78" r="4"/><circle cx="50" cy="45" r="3"/></g>')],
  ["donut", "Sprinkle donut", "any", RG("#F3C58A", "#D99A52", "#B5732E", "#8A5220"), null, "#3A2410", "#221508", W('<circle cx="50" cy="50" r="38" fill="#FF8FC1"/><circle cx="50" cy="50" r="13" fill="#5A3412"/><g stroke-width="4" stroke-linecap="round"><path d="M30 36l5-3" stroke="#fff"/><path d="M64 28l4 4" stroke="#7FE3FF"/><path d="M72 60l-2 5" stroke="#FFE066"/><path d="M38 72l5 2" stroke="#9DFF8F"/><path d="M26 56l1 5" stroke="#7FE3FF"/><path d="M60 76l5-2" stroke="#fff"/><path d="M48 24l5 1" stroke="#FFE066"/></g>')],
  ["eye", "Googly eye", "any", RG("#FFFFFF", "#F4F4F4", "#D8D8D8", "#B4B4B4"), null, "#2A2A2E", "#141418", W('<g class="clk-pupil"><circle cx="54" cy="56" r="22" fill="#111"/><circle cx="46" cy="48" r="5" fill="#fff"/></g>')],
  ["slime", "Slime", "any", RG("#D4FF8A", "#8CE04A", "#4FA82A", "#2F7518"), DISH("#7AD040", "#4C9A28"), "#183A0C", "#0C2006", ""],
  ["moon", "Night moon", "any", RG("#5A6A9A", "#2C3866", "#18203E", "#0C1226"), null, "#0C1226", "#060914", W('<path d="M58 22a30 30 0 1 0 22 46A26 26 0 1 1 58 22z" fill="#FFF1C2"/><g fill="#fff"><circle cx="30" cy="30" r="1.6"/><circle cx="76" cy="34" r="1.2"/></g>')],
  ["peppermint", "Peppermint", "winter", `${SHINE}, repeating-conic-gradient(from 8deg, #D7263D 0 15deg, #FFF4F0 15deg 30deg)`, DISH("#FFFFFF", "#F2D6D6"), "#5A0E18", "#33070D", ""],
  ["ornament", "Ornament", "winter", RG("#FF7A7A", "#E02A2A", "#A81414", "#700A0A"), null, "#3A0606", "#200303", W('<g fill="#FFD66B"><path d="M50 26l5 15 16 1-12 10 4 16-13-9-13 9 4-16-12-10 16-1z"/></g><g fill="#FFE9A8"><circle cx="28" cy="34" r="2"/><circle cx="74" cy="68" r="2.4"/><circle cx="70" cy="30" r="1.5"/></g>')],
  ["evergreen", "Evergreen", "winter", RG("#7FD69A", "#2E9A52", "#1A6A34", "#0E4420"), null, "#0A2A14", "#05160A", W('<path d="M50 18l18 26h-9l14 18h-10l12 16H35l12-16H37l14-18h-9z" fill="#E9FFF0" opacity=".95"/><rect x="45" y="78" width="10" height="8" fill="#E9FFF0" opacity=".95"/><g fill="#FF5A5A"><circle cx="44" cy="52" r="2.5"/><circle cx="58" cy="66" r="2.5"/></g><circle cx="56" cy="40" r="2.5" fill="#FFD66B"/>')],
  ["snow", "Snowflake", "winter", RG("#E6F6FF", "#9DD3F2", "#5FA4D2", "#3A78A8"), null, "#12304A", "#08192A", W('<g stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"><path d="M50 20v60M24 35l52 30M24 65l52-30"/><path d="M42 24l8 8 8-8M42 76l8-8 8 8M20 44l11 3-3 11M80 56l-11-3 3-11M20 56l11-3-3-11M80 44l-11 3 3 11"/></g>')],
  ["confetti", "New Year confetti", "winter", RG("#3A3A4A", "#22222E", "#14141C", "#0A0A10"), null, "#0A0A10", "#040406", W('<g><rect x="28" y="30" width="7" height="4" fill="#FFD66B" transform="rotate(25 31 32)"/><rect x="60" y="26" width="7" height="4" fill="#7FE3FF" transform="rotate(-30 63 28)"/><rect x="70" y="56" width="7" height="4" fill="#FF8FC1" transform="rotate(40 73 58)"/><rect x="38" y="66" width="7" height="4" fill="#9DFF8F" transform="rotate(-15 41 68)"/><circle cx="50" cy="46" r="3" fill="#FFD66B"/><circle cx="26" cy="56" r="2.5" fill="#FF8FC1"/><circle cx="58" cy="74" r="2.5" fill="#7FE3FF"/><circle cx="74" cy="38" r="2" fill="#fff"/></g>')],
  ["pumpkin", "Pumpkin", "fall", RG("#FFB86B", "#FF8A1F", "#D9620A", "#A84506"), null, "#2A1404", "#170A02", W('<g fill="#3A1600"><path d="M28 42l12-8 4 14zM72 42l-12-8-4 14z"/><path d="M26 58q24 22 48 0l-6 4-4-5-6 6-6-6-6 6-6-6-4 5z"/></g>')],
  ["ghost", "Friendly ghost", "fall", RG("#A98BE0", "#6A47B8", "#45288A", "#2A165A"), null, "#1A0C36", "#0D061C", W('<path d="M30 80V46a20 20 0 0 1 40 0v34l-7-6-6 6-7-6-7 6-6-6z" fill="#F7F3FF"/><g fill="#2A165A"><ellipse cx="43" cy="48" rx="3.5" ry="5"/><ellipse cx="57" cy="48" rx="3.5" ry="5"/></g><path d="M45 60q5 4 10 0" stroke="#2A165A" stroke-width="3" fill="none" stroke-linecap="round"/>')],
  ["harvest", "Harvest leaf", "fall", RG("#F7C46A", "#E08A2A", "#B85A16", "#86380C"), null, "#2E1606", "#180B03", W('<path d="M50 18l6 14 12-6-2 14 14 2-10 10 8 8-14 2 2 12-12-8-4 14-4-14-12 8 2-12-14-2 8-8-10-10 14-2-2-14 12 6z" fill="#8A2A08" opacity=".85"/><path d="M50 40v46" stroke="#8A2A08" stroke-width="3"/>')],
  ["heart", "Valentine heart", "spring", RG("#FFC2D6", "#FF7AA6", "#E0447A", "#A82556"), null, "#3A0A1C", "#20050F", W('<path d="M50 78S22 60 22 40a14 14 0 0 1 28-4 14 14 0 0 1 28 4c0 20-28 38-28 38z" fill="#fff" opacity=".92"/>')],
  ["clover", "Four-leaf clover", "spring", RG("#B8F0A0", "#5CC458", "#2E8A36", "#1A5E22"), null, "#0C2A10", "#061608", W('<g fill="#E9FFE6"><circle cx="40" cy="38" r="11"/><circle cx="60" cy="38" r="11"/><circle cx="40" cy="58" r="11"/><circle cx="60" cy="58" r="11"/></g><path d="M50 50q4 18 14 28" stroke="#E9FFE6" stroke-width="4" fill="none" stroke-linecap="round"/>')],
  ["flower", "Spring flower", "spring", RG("#D8F2FF", "#9BD8F0", "#62B0D6", "#3C86AE"), null, "#123248", "#081A28", W('<g fill="#FFE3F0"><circle cx="50" cy="30" r="12"/><circle cx="69" cy="44" r="12"/><circle cx="62" cy="67" r="12"/><circle cx="38" cy="67" r="12"/><circle cx="31" cy="44" r="12"/></g><circle cx="50" cy="50" r="10" fill="#FFC94A"/>')],
  ["sun", "Summer sun", "spring", RG("#FFF0A0", "#FFD23A", "#F0A812", "#C07C06"), null, "#3A2804", "#201602", W('<g stroke="#B86A00" stroke-width="4" stroke-linecap="round"><path d="M50 16v10M50 74v10M16 50h10M74 50h10M26 26l7 7M67 67l7 7M26 74l7-7M67 33l7-7"/></g><circle cx="50" cy="50" r="16" fill="#FFF7D0"/>')],
  ["firework", "Fireworks", "spring", RG("#5A6AB8", "#2A3A8A", "#18225A", "#0C1236"), null, "#0C1236", "#060A1E", W('<g stroke-width="4" stroke-linecap="round"><g stroke="#FF6B6B"><path d="M50 30v-10M50 70v10M30 50h-10M70 50h10"/></g><g stroke="#fff"><path d="M36 36l-7-7M64 64l7 7M36 64l-7 7M64 36l7-7"/></g></g><circle cx="50" cy="50" r="6" fill="#FFD66B"/>')],
];
const CLK_SKG = [["any", "Anytime (for the Weird)"], ["winter", "Winter holidays"], ["fall", "Halloween and fall"], ["spring", "Spring and summer"]];
function clkAutoSkin(dt = new Date()) {
  const m = dt.getMonth() + 1, d = dt.getDate(), y = dt.getFullYear();
  const tg = (() => { const f = new Date(y, 10, 1).getDay(); return 1 + ((4 - f + 7) % 7) + 21; })(); // Thanksgiving day-of-month
  if (m === 10) return "pumpkin";
  if (m === 11) return d <= tg ? "harvest" : "ornament";
  if (m === 12) return d <= 14 ? "evergreen" : d <= 26 ? "peppermint" : "confetti";
  if (m === 1) return d <= 2 ? "confetti" : "snow";
  if (m === 2) return d <= 14 ? "heart" : "snow";
  if (m === 3) return d >= 10 && d <= 17 ? "clover" : d >= 20 ? "flower" : "classic";
  if (m === 4 || m === 5) return "flower";
  if ((m === 6 && d >= 28) || (m === 7 && d <= 5)) return "firework";
  if (m >= 6 && m <= 8) return "sun";
  return "classic";
}
const clkSkinKey = () => { const k = S.clk.skin === "auto" ? clkAutoSkin() : S.clk.skin; return CLK_SKINS.some((x) => x[0] === k) ? k : "classic"; };
function clkApplySkin() {
  const sk = CLK_SKINS.find((x) => x[0] === clkSkinKey()), [k, l, , cap, dish, base, bsh, em] = sk;
  const r = document.documentElement.style; r.setProperty("--clk-cap", cap); r.setProperty("--clk-base", base); r.setProperty("--clk-bsh", bsh);
  const b = $("#clk-btn"); if (!b) return;
  b.dataset.skin = k; b.style.setProperty("--clk-dish", dish || "none");
  const c = b.querySelector(".clk-cap"); c.classList.toggle("nodish", !dish); c.innerHTML = em ? `<span class="clk-em">${em}</span>` : "";
  const t = $("#clk-look"); if (t) t.innerHTML = `<span class="clk-sw" style="background:${cap}"></span>Look: ${esc(l)}${S.clk.skin === "auto" ? " (auto)" : ""}`;
}
function clkSkinPaint() {
  const box = $("#clk-skins"); if (!box) return; const cur = S.clk.skin;
  const chip = (k, l, cap) => `<button type="button" role="radio" aria-checked="${cur === k}" data-skin="${k}"><span class="clk-sw" style="background:${cap}"></span>${esc(l)}</button>`;
  box.innerHTML = `<p class="clk-note">Looks change the button only. Pick your sound under Sound.</p>
    <p class="clk-note">Auto changes with the season: pumpkin in October, a harvest leaf until Thanksgiving, then ornament, evergreen and peppermint through Christmas, confetti for New Year, hearts in early February, and so on. Pick any look to keep it all year.</p>
    <div class="chips clk-skg" role="radiogroup" aria-label="Button look">${chip("auto", "Auto: follows the season", CLK_SKINS.find((x) => x[0] === clkAutoSkin())[3])}</div>
    ${CLK_SKG.map(([g, gl]) => `<div class="fld"><span>${gl}</span><div class="chips clk-skg" role="radiogroup" aria-label="${gl}">${CLK_SKINS.filter((x) => x[2] === g).map((x) => chip(x[0], x[1], x[3])).join("")}</div></div>`).join("")}`;
  $$("#clk-skins [data-skin]").forEach((b) => b.onclick = () => { S.clk.skin = b.dataset.skin; save(); clkApplySkin(); clkSkinPaint(); });
}

const SFX = window.NMSfx();
const BOX = window.NMBox(); // music box tunes (v131)
const boxName = (k) => k === "box.season" ? `Music box: ${BOX.seasonName(BOX.season())} tunes` : "Music box: " + (BOX.tune(k.slice(4))?.name || "");
const sfxName = (k) => { if (k === "mix.all") return "Surprise me: every sound"; const [p, n] = k.split("."), P = SFX.PACKS.find((x) => x[0] === p); if (!P) return CLK_SND.find((x) => x[0] === k)?.[1] || ""; return p === "mix" ? "" : n ? (P[2].find((x) => x[0] === n)?.[1] || "") : P[1]; };
const sndLabel = (k) => { if (k && k.startsWith("box.")) return boxName(k); if (!k || !k.includes(".")) return CLK_SND.find((x) => x[0] === k)?.[1] || "Thock"; if (k === "mix.all") return "Surprise me"; if (k.startsWith("mix.")) return "Shuffle: " + (SFX.PACKS.find((x) => x[0] === k.slice(4))?.[1] || ""); const [p, n] = k.split("."), P = SFX.PACKS.find((x) => x[0] === p); return P ? `${P[1]}: ${P[2].find((x) => x[0] === n)?.[1] || ""}` : "Thock"; };
function clkBoardPaint() {
  const box = $("#clk-board"); if (!box) return; const cur = S.clk.snd;
  const ch = (k, l, cls = "") => `<button type="button" role="radio" class="${cls}" aria-checked="${cur === k}" data-sb="${k}">${esc(l)}</button>`;
  const bn = S.clk.boxn === "note" ? "note" : "phrase", sk = BOX.season();
  box.innerHTML = `<div class="clk-box"><h3 class="cr-h">Music box</h3><p class="clk-note">Each press plays the next bit of a tune. Old public-domain music, played like a little chiptune music box.</p>
    <div class="fld"><span>This season</span><div class="chips" role="radiogroup" aria-label="Season tunes">${ch("box.season", `${BOX.seasonName(sk)}: all ${BOX.seasonTunes(sk).length}, one after another`, "sb-mix")}</div></div>
    <div class="fld"><span>Each press plays</span><div class="chips" role="radiogroup" aria-label="Each press plays">${[["phrase", "A short phrase"], ["note", "One note"]].map(([k, l]) => `<button type="button" role="radio" aria-checked="${bn === k}" data-boxn="${k}">${l}</button>`).join("")}</div></div>
    ${BOX.SEAS.map(([g, gl]) => `<div class="fld"><span>${esc(gl)}</span><div class="chips" role="radiogroup" aria-label="${esc(gl)} tunes">${BOX.TUNES.filter((t) => t.seas[0] === g).map((t) => ch("box." + t.id, t.name)).join("")}</div></div>`).join("")}
    <p class="clk-note">This season changes on its own as the year goes. The tune name and composer show under the button as it plays.</p></div>
    <p class="clk-note">One sound per press. Tap a sound to hear it and keep it. Shuffle plays a random one from that pack each press. No voices.</p>
    <div class="fld"><span>Clicks</span><div class="chips" role="radiogroup" aria-label="Clicks">${CLK_SND.map(([k, l]) => ch(k, l)).join("")}</div></div>
    <div class="fld"><span>Random</span><div class="chips" role="radiogroup" aria-label="Random">${ch("mix.all", "Surprise me: every sound", "sb-mix")}</div></div>
    ${SFX.PACKS.map(([p, pl, list]) => `<div class="fld"><span>${esc(pl)}</span><div class="chips" role="radiogroup" aria-label="${esc(pl)}">${ch("mix." + p, "Shuffle", "sb-mix")}${list.map(([n, l]) => ch(p + "." + n, l)).join("")}</div></div>`).join("")}`;
  $$("#clk-board [data-sb]").forEach((b) => { const t = b.dataset.sb.startsWith("box.") && BOX.tune(b.dataset.sb.slice(4)); if (t) b.title = `${t.name}, ${t.by}`;
    b.onclick = () => { if (S.clk.snd !== b.dataset.sb) BOX.pos.list = ""; S.clk.snd = b.dataset.sb; save(); clkBoardPaint(); clkSndShow(); clkSound(true); setTimeout(() => clkSound(false), 120); }; });
  $$("#clk-board [data-boxn]").forEach((b) => b.onclick = () => { S.clk.boxn = b.dataset.boxn; save(); clkBoardPaint(); });
}
function clkBoardOpen(on) { const s = $("#clk-board"); s.hidden = !on; $("#clk-sb").setAttribute("aria-expanded", String(on)); if (on) { $("#clk-skins").hidden = true; $("#clk-look").setAttribute("aria-expanded", "false"); clkBoardPaint(); s.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }
function clkSndShow() { const b = $("#clk-sb"); if (b) b.textContent = "Sound: " + sndLabel(S.clk.snd); const n = $("#clk-now"); if (n) n.textContent = ""; }
const CLK_SND = [["thock", "Thock"], ["clack", "Clack"], ["soft", "Soft"], ["pop", "Pop"], ["off", "Silent"]]; // one sound per press, no voices
const CLK_TAG = [["stressed", "Stressed"], ["excited", "Excited"], ["overwhelmed", "Overwhelmed"], ["bored", "Bored"], ["focused", "Focused"], ["unsure", "Not sure"]];
let clkAC = null, clkNoise = null, clkSaveT = 0, clkHap = null, clkDirty = false;
function clkAudio() {
  if (!clkAC) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; clkAC = new A();
    const n = clkAC.sampleRate * 0.05, b = clkAC.createBuffer(1, n, clkAC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; clkNoise = b; }
  if (clkAC.state === "suspended") clkAC.resume();
  return clkAC;
}
function clkSound(down, force) {
  const kind = force || S.clk.snd; if (S.clk.snd === "off" || kind === "off") return;
  const ac = clkAudio(); if (!ac) return;
  if (kind.startsWith("box.")) { if (!down) return; const r = BOX.play(ac, kind, S.clk.vol, S.clk.boxn); const n = $("#clk-now"); if (r && n) n.textContent = `${r.name} (${BOX.tune(r.id).by}), part ${r.part} of ${r.of}`; return; }
  if (kind.includes(".")) { if (!down) return; const k = SFX.play(ac, kind, S.clk.vol * 0.9); if (k && kind.startsWith("mix.")) { const n = $("#clk-now"); if (n) n.textContent = sfxName(k); } return; }
  const t = ac.currentTime, v = Math.max(0, Math.min(1, S.clk.vol)), out = ac.createGain(); out.gain.value = v; out.connect(ac.destination);
  if (kind === "pop") { // bubble pop: a bright snap plus a short falling body. Nothing on release.
    if (!down) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.setValueAtTime(520 + Math.random() * 120, t); o.frequency.exponentialRampToValueAtTime(110, t + 0.06);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.9, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); o.connect(g).connect(out); o.start(t); o.stop(t + 0.1);
    const n = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain(); n.buffer = clkNoise; f.type = "bandpass"; f.frequency.value = 1700 + Math.random() * 600; f.Q.value = 1.1;
    ng.gain.setValueAtTime(1.1, t); ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.025); n.connect(f).connect(ng).connect(out); n.start(t); n.stop(t + 0.05);
    return;
  }
  const P = { thock: { f0: 150, f1: 48, len: 0.16, body: 0.9, nf: 1600, ng: 0.55, q: 0.8 }, clack: { f0: 340, f1: 140, len: 0.09, body: 0.55, nf: 3800, ng: 0.8, q: 1.6 }, soft: { f0: 110, f1: 55, len: 0.12, body: 0.6, nf: 900, ng: 0.12, q: 0.7 } }[kind];
  const up = !down, body = ac.createOscillator(), bg = ac.createGain();
  body.type = "sine"; body.frequency.setValueAtTime(up ? P.f0 * 1.6 : P.f0, t); body.frequency.exponentialRampToValueAtTime(up ? P.f0 : P.f1, t + (up ? 0.03 : 0.07));
  bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(P.body * (up ? 0.18 : 1), t + 0.003); bg.gain.exponentialRampToValueAtTime(0.0001, t + (up ? 0.04 : P.len));
  body.connect(bg).connect(out); body.start(t); body.stop(t + P.len + 0.02);
  const ns = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain();
  ns.buffer = clkNoise; nf.type = "bandpass"; nf.frequency.value = up ? P.nf * 1.5 : P.nf; nf.Q.value = P.q;
  ng.gain.setValueAtTime(P.ng * (up ? 0.35 : 1), t); ng.gain.exponentialRampToValueAtTime(0.0001, t + (up ? 0.015 : 0.03));
  ns.connect(nf).connect(ng).connect(out); ns.start(t); ns.stop(t + 0.05);
}
// Bubble wrap pops (v105). Short, bright synth pops; "Classic" is the old rounder one.
const BW_POPS = [["snap", "Snap", "Bright and sharp"], ["crisp", "Crisp", "Like real bubble wrap"], ["bloop", "Bloop", "Rising water bubble"], ["cork", "Cork", "Little pop gun"], ["tiny", "Tiny", "High and light"], ["rand", "Random", "A different pop each time"], ["classic", "Classic", "The old rounder pop"]];
let bwLastPop = "";
function bwPopSound(force) {
  if (S.clk.snd === "off") return; const ac = clkAudio(); if (!ac) return;
  let k = force || S.clk.bwp || "snap";
  if (k === "classic") return clkSound(true, "pop");
  if (k === "rand") { const pool = ["snap", "crisp", "bloop", "cork", "tiny"].filter((x) => x !== bwLastPop); k = pool[Math.floor(Math.random() * pool.length)]; }
  bwLastPop = k;
  const t = ac.currentTime + 0.002, out = ac.createGain(), j = 0.92 + Math.random() * 0.16; out.gain.value = Math.max(0, Math.min(1, S.clk.vol)) * 0.6 * (bwAutoNow ? 0.5 : 1); out.connect(ac.destination);
  const osc = (type, f0, f1, at, len, peak) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0 * j, t + at); o.frequency.exponentialRampToValueAtTime(f1 * j, t + at + len); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(peak, t + at + 0.0015); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
  const nz = (type, f, q, at, len, peak) => { const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = type; fl.frequency.value = f * j; fl.Q.value = q; g.gain.setValueAtTime(peak, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); n.connect(fl).connect(g).connect(out); n.start(t + at); n.stop(t + at + len + 0.02); };
  if (k === "snap") { nz("highpass", 2600, 0.7, 0, 0.012, 1.5); osc("sine", 2400, 700, 0, 0.028, 0.5); osc("triangle", 1300, 380, 0, 0.04, 0.3); }
  else if (k === "crisp") { nz("bandpass", 4200, 0.9, 0, 0.007, 1.7); nz("bandpass", 2300, 3, 0.004, 0.02, 0.7); osc("sine", 1050, 460, 0.002, 0.035, 0.45); }
  else if (k === "bloop") { nz("highpass", 3200, 0.7, 0, 0.004, 0.5); osc("sine", 320, 1150, 0, 0.055, 0.75); osc("sine", 640, 2300, 0, 0.03, 0.15); }
  else if (k === "cork") { nz("bandpass", 1500, 1.4, 0, 0.022, 1.3); osc("sine", 950, 260, 0, 0.05, 0.6); nz("highpass", 4500, 0.7, 0, 0.005, 0.6); }
  else { nz("highpass", 5200, 0.7, 0, 0.004, 0.9); osc("sine", 3300, 2500, 0, 0.022, 0.45); }
}
function bwSndPaint() {
  const box = $("#bw-snd"); if (!box) return; const cur = S.clk.bwp || "snap";
  box.innerHTML = `<h3 class="cr-h">Pop sound</h3><p class="sm muted">Tap one to hear it. It's saved right away.${S.clk.snd === "off" ? " Sound is set to Silent in the Clicker, so pops are quiet." : ""}</p><div class="bw-pops" role="radiogroup" aria-label="Pop sound">${BW_POPS.map(([k, n, d]) => `<button type="button" class="bw-pop" role="radio" aria-checked="${k === cur}" data-bwp="${k}"><b>${n}</b><span class="sm muted">${d}</span></button>`).join("")}</div>
    <div class="fld"><span>Auto-pop sound</span><div class="chips" role="radiogroup" aria-label="Auto-pop sound">${[["soft", "Soft"], ["off", "Silent"]].map(([k, n]) => `<button type="button" role="radio" aria-checked="${(S.clk.bwas === "off" ? "off" : "soft") === k}" data-bwas="${k}">${n}</button>`).join("")}</div></div>
    <p class="sm muted">Soft plays auto pops at half volume. Your own taps stay full volume.</p>`;
  $$("#bw-snd [data-bwas]").forEach((b) => b.onclick = () => { S.clk.bwas = b.dataset.bwas; save(); bwSndPaint(); });
  $$("#bw-snd [data-bwp]").forEach((b) => b.onclick = () => { S.clk.bwp = b.dataset.bwp; save(); bwSndPaint(); bwPopSound(); bwSndBtn(); });
}
function bwSndBtn() { const b = $("#bw-sndb"); if (b) b.textContent = "Pop: " + (BW_POPS.find((x) => x[0] === (S.clk.bwp || "snap"))?.[1] || "Snap"); }
function clkBuzz(down) {
  if (!S.clk.buzz) return;
  if (navigator.vibrate) { navigator.vibrate(down ? 22 : 8); return; }
  if (IOS && down) { // iOS 18+: toggling a switch control gives a system haptic tick
    if (!clkHap) { clkHap = document.createElement("label"); clkHap.setAttribute("aria-hidden", "true"); clkHap.style.cssText = "position:fixed;left:-9999px;opacity:0"; const i = document.createElement("input"); i.type = "checkbox"; i.setAttribute("switch", ""); i.tabIndex = -1; clkHap.append(i); $("#clk").append(clkHap); }
    clkHap.click();
  }
}
const clkToday = () => S.clk.d[isoOff(0)] || 0;
function clkCount() {
  const k = isoOff(0), hr = new Date().getHours();
  S.clk.d[k] = (S.clk.d[k] || 0) + 1;
  (S.clk.h[k] ||= Array(24).fill(0))[hr]++; clkDirty = true;
  clearTimeout(clkSaveT); clkSaveT = setTimeout(clkSave, 800);
}
function clkSave() {
  clearTimeout(clkSaveT); if (!clkDirty) return; clkDirty = false;
  const cut = isoOff(-400), cutH = isoOff(-30);
  for (const k of Object.keys(S.clk.d)) if (k < cut) delete S.clk.d[k];
  for (const k of Object.keys(S.clk.h)) if (k < cutH) delete S.clk.h[k];
  save();
}
function clkBase() { // usual = median of the last 14 days that had any clicks (not counting today)
  const v = []; for (let i = 1; i <= 14; i++) { const n = S.clk.d[isoOff(-i)] || 0; if (n > 0) v.push(n); }
  if (v.length < 3) return null;
  v.sort((a, b) => a - b); const m = v.length >> 1; return v.length % 2 ? v[m] : Math.round((v[m - 1] + v[m]) / 2);
}
function clkHigh(n, base) { if (base == null || n < 30) return 0; const r = n / Math.max(base, 1); return n >= Math.max(2 * base, base + 50) ? (r >= 3 ? 2 : 1) : 0; }
function clkStats() {
  const k = isoOff(0), n = clkToday(), base = clkBase(), hi = clkHigh(n, base), tag = S.clk.tag[k];
  const days = []; for (let i = 13; i >= 0; i--) { const d = isoOff(-i); days.push([d, S.clk.d[d] || 0, S.clk.tag[d]]); }
  const max = Math.max(10, ...days.map((x) => x[1]));
  const H = S.clk.h[k]; let pk = -1; if (H) { const m = Math.max(...H); if (m >= 10) pk = H.indexOf(m); }
  const hrName = (h) => new Date(2000, 0, 1, h).toLocaleTimeString(undefined, { hour: "numeric" });
  const tagged = {}; for (const [d, t] of Object.entries(S.clk.tag)) if (t) tagged[t] = (tagged[t] || 0) + 1;
  const tagLine = Object.keys(tagged).length ? "Your tagged high days: " + Object.entries(tagged).sort((a, b) => b[1] - a[1]).map(([t, c]) => `${c} ${CLK_TAG.find((x) => x[0] === t)?.[1].toLowerCase() || t}`).join(", ") + "." : "";
  const read = base == null ? "Click on a few different days and I'll learn your usual." : hi ? `High-click day: about ${Math.round(n / Math.max(base, 1))}× your usual of ${base}.` : `Your usual is about ${base} a day.`;
  return `<p class="clk-read${hi ? " hi" : ""}">${esc(read)}${pk >= 0 ? ` Busiest hour: ${esc(hrName(pk))}.` : ""}</p>
    ${hi || tag ? `<div class="fld"><span>${tag ? "Tagged. Change it?" : "Stress or excitement? Tag it so the pattern means something later."}</span><div class="chips" role="radiogroup" aria-label="What kind of day">${CLK_TAG.map(([t, l]) => `<button role="radio" aria-checked="${tag === t}" data-clk-tag="${t}">${l}</button>`).join("")}</div></div>` : ""}
    <div class="clk-bars" role="img" aria-label="Clicks per day, last 14 days">${days.map(([d, c, t]) => `<span class="${clkHigh(c, base) ? "hi" : ""}${d === k ? " now" : ""}" title="${esc(dtFmt(d))}: ${c}${t ? ", " + t : ""}"><i style="height:${Math.round((c / max) * 100)}%"></i><b>${new Date(d + "T12:00").toLocaleDateString(undefined, { weekday: "narrow" })}</b></span>`).join("")}</div>
    ${tagLine ? `<p class="muted sm">${esc(tagLine)}</p>` : ""}
    <p class="muted fine">A count is a clue, not a diagnosis. High days can mean stress, excitement, boredom, or a long phone call. Counts stay on this device.</p>`;
}
function clkPaint() {
  $("#clk-n").textContent = clkToday().toLocaleString();
  $("#clk-stats").innerHTML = clkStats();
  $$("#clk-stats [data-clk-tag]").forEach((b) => b.onclick = () => { const k = isoOff(0); S.clk.tag[k] = S.clk.tag[k] === b.dataset.clkTag ? undefined : b.dataset.clkTag; if (!S.clk.tag[k]) delete S.clk.tag[k]; save(); clkPaint(); });
  $("#clk-snd").innerHTML = CLK_SND.map(([k, l]) => `<button type="button" role="radio" aria-checked="${S.clk.snd === k}" data-k="${k}">${l}</button>`).join("") + `<button type="button" class="sb-mix" data-k="board">Soundboard: ${esc(sndLabel(S.clk.snd).includes(":") || S.clk.snd.includes(".") ? sndLabel(S.clk.snd) : "49 more")}</button>`;
  $$("#clk-snd button").forEach((b) => b.onclick = () => { if (b.dataset.k === "board") { clkMode("click"); clkBoardOpen(true); return; } S.clk.snd = b.dataset.k; save(); clkPaint(); clkSndShow(); clkSound(true); setTimeout(() => clkSound(false), 120); });
  clkSndShow();
  $("#clk-buzz").checked = !!S.clk.buzz; $("#clk-vol").value = Math.round(S.clk.vol * 100);
}
let wakeL = null;
const T2 = window.NMToys2({ S: () => S, save, toast, isoOff, audio: () => clkAudio(),
  count: () => { clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); },
  hap: (ms) => { if (!S.clk.buzz) return; if (navigator.vibrate) navigator.vibrate(ms); else if (IOS) clkBuzz(true); },
  wake: async (on) => { try { if (on && navigator.wakeLock && !wakeL) wakeL = await navigator.wakeLock.request("screen"); else if (!on && wakeL) { wakeL.release(); wakeL = null; } } catch (e) { wakeL = null; } } });
const CLK_MODES = ["click", "wrap", "spin", "game", "breathe", "focus", "garden"];
// Once a season, offer the season's music box tunes. One tap, remembered. Never switches on its own.
function boxOffer() {
  const old = $("#clk-offer"); if (old) old.remove();
  const sk = BOX.season(), id = sk + "-" + (sk === "ny" && new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear());
  if (S.clk.mode !== "click" || S.clk.boxAsk === "never" || S.clk.boxSeen === id || S.clk.snd === "box.season" || S.clk.snd === "off") return;
  const el = document.createElement("div"); el.className = "clk-offer"; el.id = "clk-offer"; el.setAttribute("role", "group"); el.setAttribute("aria-label", "Season tunes");
  el.innerHTML = `<p><b>${esc(BOX.seasonName(sk))} tunes are in.</b> Each press plays the next bit of ${esc(BOX.seasonTunes(sk).map((t) => t.name).slice(0, 3).join(", "))}.</p><div class="clk-offer-b"><button type="button" class="btn primary sm" data-bo="yes">Play them</button><button type="button" class="btn ghost sm" data-bo="no">Not now</button><button type="button" class="btn ghost sm" data-bo="never">Stop asking</button></div>`;
  $("#clk-stage").append(el);
  el.querySelectorAll("[data-bo]").forEach((b) => b.onclick = () => { const k = b.dataset.bo; S.clk.boxSeen = id; if (k === "never") S.clk.boxAsk = "never";
    if (k === "yes") { S.clk.boxPrev = S.clk.snd; S.clk.snd = "box.season"; BOX.pos.list = ""; toast("Music box on. Change it any time under Sound."); }
    save(); el.remove(); clkPaint(); $("#clk-btn").focus(); });
}
function openClk(mode) { clkAudio(); clkApplySkin(); clkPaint(); T2.begin(); clkMode(CLK_MODES.includes(mode) ? mode : CLK_MODES.includes(S.clk.mode) ? S.clk.mode : "click"); $("#clk").showModal(); setTimeout(() => (S.clk.mode === "wrap" ? $("#bwg-ttl") : S.clk.mode === "garden" ? $("#g-ttl") : S.clk.mode === "click" ? $("#clk-btn") : $("#ts-ttl"))?.focus(), 30); }
function clkBind() {
  const b = $("#clk-btn"), dl = $("#clk"); let held = 0;
  const down = (e) => { e.preventDefault(); held++; b.classList.add("down"); clkSound(true); clkBuzz(true); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); };
  const up = () => { if (!held) return; held = Math.max(0, held - 1); if (!held) b.classList.remove("down"); clkSound(false); clkBuzz(false); };
  b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch (x) {} down(e); });
  b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
  b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) down(e); else if (e.key === " " || e.key === "Enter") e.preventDefault(); });
  b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") up(); });
  b.addEventListener("contextmenu", (e) => e.preventDefault());
  b.addEventListener("click", (e) => e.preventDefault());
  $("#clk-close").onclick = () => dl.close(); clkModesBind();
  dl.addEventListener("close", () => { T2.stop(); bwAutoStop(); clkSave(); const tt = toyDone(); if (["brief", "more", "guide", "toys", "list"].includes(view) || (view === "sitrep" && (tt || $(".gn-card")))) render(); });
  $("#clk-buzz").onchange = (e) => { S.clk.buzz = e.target.checked; save(); if (e.target.checked) clkBuzz(true); };
  $("#clk-vol").oninput = (e) => { S.clk.vol = +e.target.value / 100; };
  $("#clk-vol").onchange = () => { save(); clkSound(true); setTimeout(() => clkSound(false), 120); };
  $("#clk-sb").onclick = () => clkBoardOpen($("#clk-board").hidden);
  $("#clk-look").onclick = () => { $("#clk-board").hidden = true; $("#clk-sb").setAttribute("aria-expanded", "false"); const s = $("#clk-skins"); s.hidden = !s.hidden; $("#clk-look").setAttribute("aria-expanded", String(!s.hidden)); if (!s.hidden) { clkSkinPaint(); s.scrollIntoView({ block: "nearest", behavior: "smooth" }); } };
  $("#clk-more").onclick = () => { const s = $("#clk-panel"); s.hidden = !s.hidden; $("#clk-more").setAttribute("aria-expanded", String(!s.hidden)); };
  document.addEventListener("click", (e) => { const t = e.target.closest("[data-clk]"); if (t) { e.preventDefault(); openClk(t.dataset.clk); return; } const sk = e.target.closest("[data-gn-skip]"); if (sk) { (S.t2 ||= {}).gn = isoOff(0); save(); const c = sk.closest(".gn-card"); if (c) c.remove(); return; } const g = e.target.closest("[data-go-toys]"); if (g) { e.preventDefault(); if ($("#clk").open) $("#clk").close(); toysFrom = view === "toys" ? toysFrom : view; go("toys"); } });
  $("#clk-link").onclick = () => toyCopy(S.clk.mode || "click");
  addEventListener("pagehide", clkSave);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") clkSave(); });
}
/* Stim toy modes: clicker, bubble wrap, tap game. Pops and hits count toward today's clicks. */
function clkMode(m) {
  S.clk.mode = m;
  $$("#clk [data-cm]").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.cm === m)));
  $("#clk-stage").hidden = m !== "click"; $("#clk-skins").hidden = true; $("#clk-look").setAttribute("aria-expanded", "false"); $("#clk-board").hidden = true; $("#clk-sb").setAttribute("aria-expanded", "false");
  $("#bw-stage").hidden = m !== "wrap"; $("#tg-stage").hidden = m !== "game";
  if (m === "wrap" && !$("#bw-grid").childElementCount) bwSheet();
  if (m === "wrap") { CR.show(); bwAutoSync(); bwAutoHint(); evHello(); evIntro(); } else bwAutoStop();
  if (m !== "game") tgStop(true); else tgPaint();
  $("#clk").classList.toggle("bwg", m === "wrap"); $("#clk").classList.toggle("gdn", m === "garden"); if (m === "wrap") { bwgMenu = false; bwgLay(); requestAnimationFrame(bwgFit); setTimeout(() => CR.wx?.(), 60); }
  if (m === "click") boxOffer(); else $("#clk-offer")?.remove();
  T2.show(m); $(".clk-today").hidden = ["breathe", "focus", "garden"].includes(m);
  tsSync(m);
}
/* v127: one big-button shell for Clicker, Spinner, Tap game, Breathe and Focus, same as bubble wrap and the garden.
   Top: Toys / title / ?. Bottom: the toy's main buttons + Menu. Settings live in the Menu sheet. */
const TS_MODES = ["click", "spin", "game", "breathe", "focus"];
const TS = {
  click: { t: "Clicker", bar: [["Look", "#clk-skins"], ["Sound", "#clk-board"]], x: [["Button look", "#clk-skins"], ["Soundboard", "#clk-board"], ["Stats and feel", "#clk-panel"]], how: "Press and hold the big button. It clicks down, then up when you let go. Every press counts toward today's total. Change how it looks and sounds with Look and Sound at the bottom, or in Menu." },
  spin: { t: "Spinner", bar: [["Spinner look", "#sp-skins"]], x: [["Spinner look", "#sp-skins"]], set: ["#sp-stage > .dt-ck"], how: "Flick the spinner with a finger to spin it. Tap the middle to stop it. It clicks as it turns. Pick a different spinner with Spinner look." },
  game: { t: "Tap game", go: "#tg-go", set: ["#tg-stage .tg-foot .chips", "#tg-snd-o"], setH: "Round", how: "Press Start, then tap the dot as it moves. Misses don't count against you. Pick 30 seconds or No timer, and a hit sound, in Menu. Notes climbs a gentle scale as you score." },
  breathe: { t: "Breathe", go: "#br-go", set: ["#br-stage .t2-opts"], how: "Press Start and follow the dot around the box: in, hold, out, hold. With Breath sounds on, you hear an inhale on the in-count, an exhale on the out-count, and a soft tap at each hold, so you can do it with your eyes closed. Change the count, how long, the breath cue, and this toy's music in Menu. If you get light-headed, stop and breathe normally. Not medical advice." },
  focus: { t: "Focus", go: "#fo-go", set: ["#fo-len"], setH: "How long", how: "Press Start and follow the light with your eyes. When it turns gold, tap it. Missing one is fine. Pick how long in Menu." },
};
const TS_OPEN = { "#clk-skins": () => { if ($("#clk-skins").hidden) $("#clk-look").click(); }, "#clk-board": () => clkBoardOpen(true), "#clk-panel": () => { $("#clk-panel").hidden = false; }, "#sp-skins": () => { if ($("#sp-skins").hidden) $("#sp-skin-b").click(); } };
const TS_PANELS = ["#clk-skins", "#clk-board", "#clk-panel", "#sp-skins", "#ts-how"];
let tsBuilt = false;
function tsBuild() {
  if (tsBuilt) return; tsBuilt = true;
  const body = $("#ts-body"); ["#clk-skins", "#clk-board", "#clk-panel"].forEach((q) => body.append($(q)));
  body.append($("#sp-skins"));
  $("#ts-hud").append($(".clk-today"));
  for (const m of TS_MODES) {
    const c = TS[m], bar = document.createElement("span"), set = document.createElement("div");
    bar.className = "ts-grp"; bar.dataset.tsm = m; set.className = "ts-grp"; set.dataset.tsm = m;
    (c.bar || []).forEach(([t, q]) => bar.insertAdjacentHTML("beforeend", `<button type="button" class="btn ghost bwg-big" data-tsp="${q}">${t}</button>`));
    if (c.go) { const g = $(c.go); g.className = "btn ghost bwg-big ts-go"; bar.append(g); }
    if (c.setH) set.insertAdjacentHTML("beforeend", `<p class="bwg-h ts-sh">${c.setH}</p>`);
    (c.set || []).forEach((q) => { const n = $(q); if (n) set.append(n); });
    $("#ts-slot").append(bar); $("#ts-set").append(set);
  }
  $("#ts-toys").innerHTML = [["wrap", "Bubble wrap"], ...BWG_TOYS].map(([k, t]) => `<button type="button" class="btn ghost bwg-tile" data-bwg-toy="${k}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile g-wide" data-go-toys>All fidget toys</button>`;
  $("#clk").addEventListener("click", (e) => { const b = e.target.closest("[data-tsp]"); if (b) tsPanel(b.dataset.tsp, b.textContent.trim()); });
  $("#ts-menu").onclick = () => $("#ts-sheet").hidden ? tsSheet(true) : tsSheet(false);
  $("#ts-back").onclick = () => tsSheet(false);
  $("#ts-up").onclick = () => tsSheet(true);
  $("#clk").addEventListener("click", (e) => { if (e.target.closest("[data-ts-link]")) toyCopy(S.clk.mode || "click"); });
  $("#ts-help").onclick = () => tsPanel("#ts-how", "How to use");
  $("#clk").addEventListener("cancel", (e) => { if (!$("#ts-sheet").hidden) { e.preventDefault(); tsSheet(false); } });
}
function tsSheet(on) { // on: show the tile list; false: back to the toy
  const sh = $("#ts-sheet"); TS_PANELS.forEach((q) => $(q).hidden = true);
  $("#clk-look").setAttribute("aria-expanded", "false"); $("#clk-sb").setAttribute("aria-expanded", "false"); $("#sp-skin-b")?.setAttribute("aria-expanded", "false");
  sh.hidden = !on; $("#ts-tiles").hidden = false; $("#ts-up").hidden = true; $("#ts-sh-t").textContent = "Menu"; $("#ts-menu").setAttribute("aria-expanded", String(on));
  if (on) { $("#ts-body").scrollTop = 0; $("#ts-back").focus(); } else if ($("#clk").open) $("#ts-ttl").focus({ preventScroll: true });
}
function tsPanel(q, title) {
  tsSheet(true); $("#ts-tiles").hidden = true; $("#ts-up").hidden = false; $("#ts-sh-t").textContent = title;
  if (q === "#ts-how") $("#ts-how").innerHTML = `<p>${TS[S.clk.mode]?.how || ""}</p>`;
  (TS_OPEN[q] || (() => { $(q).hidden = false; }))(); $(q).hidden = false; $("#ts-body").scrollTop = 0; $("#ts-up").focus();
}
function tsSync(m) {
  tsBuild(); const on = TS_MODES.includes(m), d = $("#clk"); d.classList.toggle("tsh", on);
  if (!$("#ts-sheet").hidden) tsSheet(false);
  if (!on) return;
  const c = TS[m]; $("#ts-ttl").textContent = c.t;
  $$("#ts-slot .ts-grp, #ts-set .ts-grp").forEach((g) => g.hidden = g.dataset.tsm !== m);
  $("#ts-x").innerHTML = (c.x || []).map(([t, q]) => `<button type="button" class="btn ghost bwg-tile" data-tsp="${q}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile" data-tsp="#ts-how">How to use</button><button type="button" class="btn ghost bwg-tile" data-ts-link>Copy link to this toy</button>`;
  $$("#ts-toys [data-bwg-toy]").forEach((b) => b.hidden = b.dataset.bwgToy === m);
  const snd = $(".t2-snd"); if (snd && snd.parentElement.id !== "g-snd-slot") $("#ts-snd").append(snd);
  $("#ts-snd").hidden = $("#ts-snd-h").hidden = !snd || snd.hidden || snd.parentElement.id !== "ts-snd";
}
const GOB = window.NMGob();
const BW_SZ = [["n", "Normal", 6, 48], ["b", "Big", 5, 35], ["h", "Huge", 4, 24]]; // v126: fewer, bigger bubbles for tired hands
const bwSz = () => BW_SZ.find((x) => x[0] === (S.clk.bwz || "n")) || BW_SZ[0];
window.NMVisitors?.(GOB, () => S.clk.gob?.hol !== false);
window.NMWing?.(GOB);
window.NMWings2?.(GOB);
window.NMWings3?.(GOB);
let bwGob = {};
const CR = window.NMCrawl({ lay: () => bwgLay(), S: () => S, save: () => save(), esc, $, $$, GOB, audio: () => clkAudio(), sheet: () => bwSheet(), left: () => bwLeft(), done: (ms) => bwDone(ms), popAt: (b, from) => bwPop(b, from), auto: () => bwAutoIv > 0, autoOff: () => { S.clk.bwa = "off"; save(); bwAutoSync(); } });
if (/[?&]qa\b/.test(location.search)) { window.__wx = () => CR.wxQa?.(); window.__wxF = (v, f) => CR.wxForce?.(v, f); }
const gobSt = () => (S.clk.gob ??= { odds: "rare", n: {} });
function bwSheet() {
  const [, , BW_C, BW_N] = bwSz(); $("#bw-grid").style.gridTemplateColumns = `repeat(${BW_C}, 1fr)`; $("#bw-grid").dataset.cols = BW_C;
  $("#bw-grid").innerHTML = Array.from({ length: BW_N }, (_, i) => `<button type="button" class="bw-b" data-bw="${i}" aria-label="Bubble"></button>`).join("");
  // Hide goblins. Rare: usually 1 to 3 a sheet. Lots: a small infestation.
  CR.reset(); if (CR.on()) { bwGob = CR.spawn(BW_N, gobSt().odds); bwLeft(); CR.hud(); return; }
  bwGob = {}; const o = gobSt().odds, n = o === "off" ? 0 : o === "lots" ? 5 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 3) + (Math.random() < 0.7 ? 1 : 0);
  while (Object.keys(bwGob).length < n) bwGob[Math.floor(Math.random() * BW_N)] = GOB.pick();
  bwLeft();
}
function gobCount() { return Object.values(gobSt().n).reduce((a, b) => a + b, 0); }
function gobBtn() { const b = $("#bw-gob"); if (b) b.textContent = `Goblins found: ${gobCount()}`; }
function gobLog() {
  const box = $("#bw-log"), G = gobSt(), ch = (v, l) => `<button type="button" role="radio" aria-checked="${G.odds === v}" data-godds="${v}">${l}</button>`;
  box.innerHTML = `<div class="fld"><span>Goblins</span><div class="chips" role="radiogroup" aria-label="Goblin odds">${ch("rare", "Now and then")}${ch("lots", "Infested")}${ch("off", "Off")}</div></div>
    <p class="clk-note">Some bubbles have a goblin inside. Pop one and it screams and splats goo. It's harmless, they respawn. Turn them off if a surprise scream is too much today.</p>
    ${gobHol(G)}
    <ul class="gob-log">${GOB.TYPES.map(([k, nm, , goo, blurb]) => { const c = G.n[k] || 0; return c ? `<li style="--goo:${goo}"><span class="gob-mini">${GOB.face(k)}</span><span><b>${esc(nm)}</b> <span class="muted sm">x${c}</span><br><span class="sm">${esc(blurb)}</span></span></li>` : `<li class="gob-un"><span class="gob-mini">?</span><span><b>???</b><br><span class="muted sm">Not found yet. Keep popping.</span></span></li>`; }).join("")}</ul>`;
  $$("[data-godds]", box).forEach((b) => b.onclick = () => { G.odds = b.dataset.godds; save(); gobLog(); bwSheet(); });
  $$("[data-ghol]", box).forEach((b) => b.onclick = () => { G.hol = b.dataset.ghol === "on"; save(); gobLog(); bwSheet(); });
}
// Holiday visitors: on/off chips, who's visiting now, and the ones found so far.
function gobHol(G) {
  if (!GOB.VIS) return "";
  const s = GOB.season(), on = G.hol !== false, ch = (v, l) => `<button type="button" role="radio" aria-checked="${on === (v === "on")}" data-ghol="${v}">${l}</button>`;
  const row = (v) => { const c = G.n[v[0]] || 0; return c ? `<li style="--goo:${v[3]}"><span class="gob-mini">${GOB.face(v[0])}</span><span><b>${esc(v[1])}</b> <span class="muted sm">x${c} · ${esc(GOB.SEASON_NAMES[v[6]])}</span><br><span class="sm">${esc(v[4])}</span></span></li>` : `<li class="gob-un"><span class="gob-mini">?</span><span><b>???</b><br><span class="muted sm">Visiting for ${esc(GOB.SEASON_NAMES[v[6]])}. Keep popping.</span></span></li>`; };
  const L = GOB.VIS.filter((v) => v[5] > 0 && (G.n[v[0]] || (s && v[6] === s.k)));
  const rest = GOB.VIS.filter((v) => v[5] > 0).length - L.length;
  return `<div class="fld"><span>Holiday visitors</span><div class="chips" role="radiogroup" aria-label="Holiday visitors">${ch("on", "On")}${ch("off", "Off")}</div></div>
    <p class="clk-note">${s ? `Visiting now for ${esc(s.name)}.${on ? "" : " They're switched off."}` : "Nobody's visiting right now. They show up around holidays: ghosts and skeletons for Halloween, angry turkeys for Thanksgiving, Krampus and his minions for Christmas, and more."}</p>
    ${L.length ? `<ul class="gob-log">${L.map(row).join("")}</ul>` : ""}${rest > 0 ? `<p class="sm muted">${rest} more visit at other holidays.</p>` : ""}<h3 class="cr-h">Goblins</h3>`;
}
const GOB_SAY = { grum: ["Grumbleguts is NOT pleased.", "Grumbleguts was eating. Was.", "A Grumbleguts. Damp and furious."], shriek: ["Shriekwick says hi. Loudly.", "That was a Shriekwick. Your ears know.", "Shriekwick! Rude, honestly."], squib: ["A Squibble. Eep eep eep.", "Tiny Squibble, huge opinions.", "Squibble evicted. It'll be back."], bog: ["Bogroot gargles in protest.", "A Bogroot. Smells like a pond.", "Bogroot! Mind the splash."], nan: ["Nan Snorkel was NAPPING.", "Nan Snorkel would like a word.", "You woke Nan Snorkel. Bold."], glitch: ["Glitchling.exe has stopped working.", "A Glitchling. Hear that dial-up?", "Glitchling! Rewind the tape."], gold: ["A Gilded Gubbin. That's the rare one.", "GOLD goblin. Make a wish, maybe.", "Gilded Gubbin! Shiny and shrieking."] };
function gobPop(b, k) {
  const t = GOB.by[k], G = gobSt(), first = !G.n[k]; G.n[k] = (G.n[k] || 0) + 1; save();
  b.classList.add("gob"); b.style.setProperty("--goo", t[3]); b.setAttribute("aria-label", `Popped bubble. A ${t[1]} jumped out.`);
  const drops = Array.from({ length: 9 }, () => { const a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 40; return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d)}px;--s:${(0.6 + Math.random() * 0.8).toFixed(2)}"></i>`; }).join("");
  b.insertAdjacentHTML("beforeend", `<span class="gb-splat"></span><span class="gb-drops">${drops}</span><span class="gb-face">${GOB.face(k)}</span>`);
  setTimeout(() => { b.querySelector(".gb-face")?.remove(); b.querySelector(".gb-drops")?.remove(); }, 1500);
  if (S.clk.snd !== "off" && G.odds !== "off" && !(bwAutoNow && S.clk.bwas === "off")) { const ac = clkAudio(); if (ac) GOB.scream(ac, k, S.clk.vol * (bwAutoNow ? 0.4 : 1)); }
  if (S.clk.buzz && navigator.vibrate && !bwAutoNow) navigator.vibrate([40, 50, 90]);
  const say = GOB_SAY[k] || t[7] || [t[1] + "!"]; $("#bw-say").textContent = (first ? (GOB.isVis?.(k) ? "New visitor! " : "New goblin! ") : "") + say[Math.floor(Math.random() * say.length)];
  gobBtn(); if (!$("#bw-log").hidden) gobLog();
}
function bwLeft() { const n = $$("#bw-grid .bw-b:not(.pp)").length; $("#bw-left").textContent = n ? `${n} left` : "All popped."; return n; }
/* Auto-pop (v109): the sheet pops itself at an easy pace for low-energy days. Pauses when the screen is off,
   the app is in the background, a panel is open, or a stairwell story is waiting. Goblins don't swing at auto pops,
   and auto pops don't count toward today's clicks. Nothing happens while the app is closed. */
const BW_AUTO = [["off", "Off", 0], ["slow", "Slow", 1600], ["steady", "Steady", 800]];
let bwAutoIv = 0, bwAutoNow = false;
const bwAutoK = () => (BW_AUTO.some((x) => x[0] === S.clk.bwa) ? S.clk.bwa : "off");
function bwAutoStop() { clearInterval(bwAutoIv); bwAutoIv = 0; }
function bwAutoBtn() { const b = $("#bw-auto"); if (!b) return; const k = bwAutoK(); b.innerHTML = `<span class="bwg-ak">Auto-pop<span class="bwg-c">:</span></span> <b>${BW_AUTO.find((x) => x[0] === k)[1]}</b>`; b.setAttribute("aria-pressed", String(k !== "off")); }
function bwAutoSync() {
  bwAutoStop(); bwAutoBtn(); const k = bwAutoK(); if (k === "off") return;
  bwAutoIv = setInterval(bwAutoTick, BW_AUTO.find((x) => x[0] === k)[2]);
}
function bwAutoTick() {
  if (!$("#clk")?.open || $("#bw-stage").hidden) return bwAutoStop();
  if (document.hidden || !$("#cr-ev").hidden || !$("#bwg-sheet").hidden || ["bw-log", "bw-snd", "cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr"].some((id) => !$("#" + id).hidden)) return;
  const n = $$("#bw-grid .bw-b:not(.pp)"), foe = $("#bw-grid .bw-b.foe");
  const b = n.length ? n[Math.floor(Math.random() * n.length)] : foe; if (!b) return;
  bwAutoNow = true; try { bwPop(b, "auto"); } finally { bwAutoNow = false; }
}
function bwAutoHint() {
  if (bwAutoK() !== "off" || (S.ctx?.energy || 2) !== 1) return;
  $("#bw-say").textContent = "Low-energy day? Tap Auto-pop and let the sheet pop itself. Join in whenever you feel like it.";
}
let bwT = 0;
function bwDone(ms) { clearTimeout(bwT); bwT = setTimeout(() => { if (CR.on()) CR.cleared(); bwSheet(); }, ms); }
function bwPop(b, from) {
  if (!b) return;
  if (b.classList.contains("foe")) { if (from === "auto") { if (S.clk.bwas !== "off") bwPopSound(); CR.tap(b, "auto"); return; } bwPopSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); CR.tap(b); return; }
  if (b.classList.contains("pp")) return;
  b.classList.add("pp"); b.setAttribute("aria-label", "Popped bubble");
  if (from === "auto") { if (S.clk.bwas !== "off") bwPopSound(); }
  else { bwPopSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString(); }
  const gk = bwGob[b.dataset.bw];
  if (CR.on()) { if (gk) { delete bwGob[b.dataset.bw]; CR.reveal(b, gk, gobPop, from); } else CR.onPop(b, from); if (!bwLeft() && !CR.busy()) bwDone(900); return; }
  if (gk) { delete bwGob[b.dataset.bw]; gobPop(b, gk); }
  if (!bwLeft()) bwDone(gk ? 1600 : 700);
}
let tg = { on: false, score: 0, end: 0, iv: 0, mode: 30 };
function tgPaint() {
  S.clk.tgm ??= 30; tg.mode = S.clk.tgm;
  $$("#tg-stage [data-tgm]").forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.tgm === tg.mode)));
  $("#tg-best").textContent = (S.clk.best || 0).toLocaleString();
  $("#tg-tl").textContent = tg.mode ? "seconds" : "no timer"; if (!tg.on) $("#tg-time").textContent = tg.mode ? tg.mode : "–";
  $("#tg-score").textContent = tg.score;
  $("#tg-go").textContent = tg.on ? "Stop" : "Start";
  if (!tg.on && !$("#tg-msg").textContent) $("#tg-msg").textContent = "Tap the dot as it moves. Misses don't count against you.";
}
function tgMove() {
  const f = $("#tg-field"), d = $("#tg-dot"), W = f.clientWidth, H = f.clientHeight, s = d.offsetWidth || 72;
  d.style.left = Math.round(Math.random() * Math.max(0, W - s)) + "px"; d.style.top = Math.round(Math.random() * Math.max(0, H - s)) + "px";
}
function tgStart() {
  tg = { ...tg, on: true, score: 0, end: tg.mode ? Date.now() + tg.mode * 1000 : 0 };
  $("#tg-msg").textContent = ""; $("#tg-dot").hidden = false; tgMove(); tgPaint();
  clearInterval(tg.iv); tg.iv = setInterval(() => { if (!tg.end) return; const left = Math.max(0, Math.ceil((tg.end - Date.now()) / 1000)); $("#tg-time").textContent = left; if (left <= 0) tgStop(); }, 200);
}
function tgStop(quiet) {
  clearInterval(tg.iv); const was = tg.on; tg.on = false; const d = $("#tg-dot"); if (d) d.hidden = true;
  if (was && !quiet) { const best = S.clk.best || 0, nb = tg.score > best && tg.mode; if (nb) { S.clk.best = tg.score; save(); }
    $("#tg-msg").textContent = tg.mode ? (nb ? `New best: ${tg.score}.` : `${tg.score} hits. Best is ${best}.`) : `${tg.score} hits.`; }
  if ($("#tg-stage") && !$("#tg-stage").hidden) tgPaint();
}
// v165: the Tap game has its own hit sounds, separate from the Clicker. Volume is shared.
const TG_SND = [["ding", "Ding"], ["notes", "Notes"], ["wood", "Wood block"], ["boop", "Boop"], ["drum", "Drum"], ["clicker", "Clicker sound"], ["off", "Off"]];
const TG_SCALE = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
function tgSound(force) {
  const k = force || S.clk.tgs || "ding"; if (k === "off") return;
  if (k === "clicker") { clkSound(true); setTimeout(() => clkSound(false), 60); return; }
  const ac = clkAudio(); if (!ac) return;
  const t = ac.currentTime + 0.002, out = ac.createGain(); out.gain.value = Math.max(0, Math.min(1, S.clk.vol)) * 0.55; out.connect(ac.destination);
  const osc = (type, f0, f1, at, len, peak) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t + at); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + at + len * 0.6); g.gain.setValueAtTime(0.0001, t + at); g.gain.exponentialRampToValueAtTime(peak, t + at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + at + len); o.connect(g).connect(out); o.start(t + at); o.stop(t + at + len + 0.02); };
  if (k === "ding") { osc("sine", 1318.5, 1318.5, 0, 0.5, 0.5); osc("sine", 2637, 2637, 0, 0.18, 0.12); osc("sine", 3950, 3950, 0, 0.08, 0.05); }
  else if (k === "notes") { const f = TG_SCALE[(Math.max(1, tg.score) - 1) % TG_SCALE.length]; osc("triangle", f, f, 0, 0.32, 0.55); osc("sine", f * 2, f * 2, 0, 0.14, 0.12); }
  else if (k === "wood") { osc("triangle", 1100, 900, 0, 0.07, 0.7); osc("sine", 640, 600, 0, 0.05, 0.4); const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = "bandpass"; fl.frequency.value = 2500; fl.Q.value = 2; g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015); n.connect(fl).connect(g).connect(out); n.start(t); n.stop(t + 0.04); }
  else if (k === "boop") { osc("sine", 300, 620, 0, 0.12, 0.7); }
  else if (k === "drum") { osc("sine", 180, 55, 0, 0.22, 0.95); const n = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = clkNoise; fl.type = "lowpass"; fl.frequency.value = 1200; g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03); n.connect(fl).connect(g).connect(out); n.start(t); n.stop(t + 0.05); }
}
function tgSndPaint() { const b = $("#tg-snd"); if (!b) return; const cur = S.clk.tgs || "ding"; b.innerHTML = TG_SND.map(([k, l]) => `<button type="button" role="radio" aria-checked="${k === cur}" data-tgs="${k}">${l}</button>`).join(""); }
function tgHit(e) {
  e.preventDefault(); if (!tg.on) return;
  tg.score++; $("#tg-score").textContent = tg.score;
  tgSound(); clkBuzz(true); setTimeout(() => clkBuzz(false), 30); clkCount(); $("#clk-n").textContent = clkToday().toLocaleString();
  tgMove();
}
/* v125: Bubble wrap game mode. The play area is a fixed, full-screen frame that never scrolls.
   Big bottom bar (Auto-pop, Bag, Shop, Menu). Everything else lives in a Menu sheet with its own scroll. */
let bwgMenu = false;
const BWG_P = [["cr-bty", "Bounty board"], ["cr-bag", "Bag"], ["cr-shop", "Shop"], ["cr-ach", "Achievements"], ["cr-pr", "New dungeon"], ["bw-log", "Goblins found"], ["bw-snd", "Pop sound"], ["bwg-how", "How to play"], ["bw-cal", "Events calendar"], ["bw-mus", "Music"]];
const BWG_TOYS = [["click", "Clicker"], ["spin", "Spinner"], ["game", "Tap game"], ["breathe", "Breathe"], ["focus", "Focus"], ["garden", "Rock garden"]];
function bwgLay() {
  const h = $("#cr-hud"), slot = $("#bwg-slot"), grp = $("#bwg-crawl"); if (!h || !slot) return;
  const btns = $(".cr-btns", h);
  if (btns) { // HUD buttons move out of the play area: Bag + Shop to the bottom bar, the rest into the Menu
    slot.innerHTML = ""; grp.innerHTML = "";
    [...btns.children].forEach((b) => { b.classList.remove("sm"); const k = b.dataset.cr; if (k === "bag" || k === "shop") { b.classList.add("bwg-big"); slot.append(b); } else { b.classList.add("bwg-tile"); grp.append(b); } });
    btns.remove();
  } else if (!$(".cr-stats", h)) { slot.innerHTML = ""; grp.innerHTML = ""; }
  const on = !!$(".cr-stats", h), open = BWG_P.find(([id]) => $("#" + id) && !$("#" + id).hidden), show = bwgMenu || !!open;
  $("#bwg-sheet").hidden = !show; $("#bwg-tiles").hidden = !!open; $("#bwg-up").hidden = !open; $("#cr-back").hidden = !show;
  $("#bwg-sh-t").textContent = open ? open[1] : "Menu";
  $("#bwg-menu").setAttribute("aria-expanded", String(show));
  $("#bwg-menu").classList.toggle("dot", !!$(".btn.primary", grp));
  $("#bwg-ttl").textContent = on ? "Bubble Crawl" : "Bubble wrap";
  const bn = $(".cr-ban", h), f = $("#bwg-frame");
  f.classList.toggle("boss", !!bn?.classList.contains("boss")); f.classList.toggle("wing", !!bn?.classList.contains("wing"));
  bwgSwipeBtn(); requestAnimationFrame(bwgFit);
}
function bwgFit() { // size the sheet to the space left, so all 48 bubbles show at once
  const p = $("#bwg-play"), g = $("#bw-grid"); if (!p || !g || $("#bw-stage").hidden) return;
  const n = g.childElementCount || 48, cols = +g.dataset.cols || 6, rows = Math.ceil(n / cols), gap = 6, pad = 20, cap = ($(".bwg-cap", p)?.offsetHeight || 18) + 4;
  const w = p.clientWidth - 16, hh = p.clientHeight - 16 - cap; if (w <= 0 || hh <= 0) return;
  const cell = Math.max(16, Math.min((w - pad - gap * (cols - 1)) / cols, (hh - pad - gap * (rows - 1)) / rows));
  g.style.width = Math.floor(cell * cols + gap * (cols - 1) + pad) + "px";
}
function bwgSwipeBtn() { const z = $("#bwg-size"); if (z) z.textContent = "Bubble size: " + bwSz()[1]; const b = $("#bwg-swipe"); if (!b) return; const on = S.clk.bwsw !== false; b.textContent = "Swipe to pop: " + (on ? "On" : "Off"); b.setAttribute("aria-pressed", String(on)); }
function bwgHow() {
  return `<p>Tap a bubble to pop it. Slide a finger across to pop a row (turn off Swipe to pop in the Menu if that pops things by accident). Pop the whole sheet and a new one comes.</p>
  <h3>Bubble Crawl</h3>
  <ul class="bwg-leg">
    <li><b>Goblin</b> Hides under a bubble. Keep tapping it to beat it. It drops gold.</li>
    <li><b>Bounties</b> Menu, then Bounties. Three small jobs for extra gold. No timers. Swap any you don't like.</li>
    <li><b>Mastery</b> Beat one kind of goblin 10, 50, 250 times for +5% damage against it per rank.</li>
    <li><b>Auto helpers</b> Auto-buy and Auto-snack start off. If either is on, a strip above the bubbles says so, with a Turn off button.</li>
    <li><b>Health</b> Goblins hit back when Fight back is on (Bag). At 0 you get knocked out and start the floor over.</li>
    <li><b>Snack</b> The button next to Health. Heals half. 2 per floor. Eating is free time: goblins wait.</li>
    <li><b>Weak spot</b> A glowing goblin. Its guard is down for 3 pops: tap that goblin for triple damage.</li>
    <li><b>Wisp</b> A glowing blue bubble. Tap it, it hops. Follow it 5 times for a prize. It waits forever.</li>
    <li><b>Focus</b> Each bubble you pop yourself adds 1, up to 50. At 25: +25% damage and gold. At 50: +50%. It counts pops, never time.</li>
    <li><b>Floors</b> Clear a sheet to go down a floor. Every 10th floor has a boss.</li>
    <li><b>Bag</b> Weapons, treasures, and settings: Fight back, Auto-snack, warnings.</li>
    <li><b>Shop</b> Spend gold on weapons, armor, and upgrades.</li>
    <li><b>Auto-pop</b> Pops for you. Lets Focus drift down. Pauses while the Menu is open.</li>
  </ul>
  <p class="muted sm">Plain bubble wrap: open the Menu and pick Just pop. Want the goblins back: Play Bubble Crawl.</p>`;
}
/* v128: Events calendar. What's on now and what's coming, from the same dates the visitors use. */
const evDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const evIn = (d) => Math.round((evDay(d) - evDay(new Date())) / 864e5);
function evRange(a, b) {
  const f = (d, o) => d.toLocaleDateString(undefined, o);
  if (evDay(a).getTime() === evDay(b).getTime()) return f(a, { month: "short", day: "numeric" });
  return a.getMonth() === b.getMonth() ? `${f(a, { month: "short", day: "numeric" })}–${b.getDate()}` : `${f(a, { month: "short", day: "numeric" })} – ${f(b, { month: "short", day: "numeric" })}`;
}
function evWhen(e) {
  if (e.now) { const n = evIn(e.b); return n <= 0 ? "On now · last day today" : n === 1 ? "On now · ends tomorrow" : `On now · ${n} more days`; }
  const n = evIn(e.a); return n === 1 ? "Starts tomorrow" : n < 8 ? `Starts in ${n} days` : n < 60 ? `In ${Math.round(n / 7)} weeks` : `In about ${Math.round(n / 30)} months`;
}
function calBtn() {
  const b = $("#bw-calb"); if (!b || !GOB.schedule) return; const L = GOB.schedule(new Date(), 366), now = L.find((e) => e.now), nx = L.find((e) => !e.now);
  b.innerHTML = `Events calendar<br><span class="g-sub">${now ? esc(now.name) + " now" : nx ? `Next: ${esc(nx.name)}, ${evIn(nx.a) === 1 ? "tomorrow" : "in " + evIn(nx.a) + " days"}` : ""}</span>`;
}
function evHello() { // once a day, a quiet line when a holiday is on
  if (!GOB.schedule || gobSt().hol === false) return; const e = GOB.schedule(new Date(), 1).find((x) => x.now), d = isoOff(0); if (!e || S.clk.evd === d) return;
  S.clk.evd = d; save(); const n = evIn(e.b); $("#bw-say").textContent = `${e.name} visitors are around ${n <= 0 ? "today only" : n === 1 ? "until tomorrow" : "until " + e.b.toLocaleDateString(undefined, { month: "short", day: "numeric" })}. Menu, then Events calendar, shows what's next.`;
}
// v167: a one-time intro card the first time you play during each holiday event. Seen once per event per year.
// Re-read any time from Events calendar. Follows the Holiday visitors switch.
const evKey = (e) => e.k + "-" + e.a.toLocaleDateString("en-CA");
function evCardHtml(e) {
  const G = gobSt(), r = CR.st?.() || {}, crawl = !!r.on, V = GOB.VIS.filter((v) => v[6] === e.k && v[5] > 0), pic = r.pic !== false;
  const W = (GOB.WINGS2?.W || []).find((w) => w.season === e.k), halo = e.k === "halloween";
  const img = !pic ? "" : W ? `img/${W.door[2]}.webp` : halo ? "img/sc-haunt.webp" : "";
  const n = evIn(e.b), until = n <= 0 ? "Today is the last day." : `Around until ${e.b.toLocaleDateString(undefined, { month: "short", day: "numeric" })}${n === 1 ? " (tomorrow)" : `, ${n} more days`}.`;
  const li = [];
  if (V.length) li.push(`<li><b>${V.length} holiday visitors</b> mix in with the goblins. About 3 in 4 goblins you find will be visitors.<span class="cal-faces hc-faces">${V.map((v) => `<span class="gob-mini${G.n[v[0]] ? "" : " q"}">${G.n[v[0]] ? GOB.face(v[0]) : "?"}</span>`).join("")}</span><span class="sm muted">Faces show once you've met them.</span></li>`);
  if (crawl) {
    li.push(`<li><b>Holiday boss:</b> ${esc(e.boss[1])} takes over boss floors${e.alt ? ` ending in 10, 30, 50. ${esc(e.alt[1])} takes 20, 40, 60` : " ending in 0"}. Beat it for a trophy.</li>`);
    if (W) li.push(`<li><b>Holiday wing:</b> the ${esc(W.door[0].toLowerCase())} can show up between floors. Inside is the ${esc(W.name)}, with its own creatures and a boss, ${esc(W.boss[1])}.</li>`);
    if (halo) li.push(`<li><b>Haunted Wing:</b> the haunted stairway shows up more often during Halloween.</li>`);
    li.push(`<li><b>Stories:</b> Bramble, a goblin historian, may stop you on the stairs to tell this holiday's tale.</li>`);
  } else li.push(`<li>Turn on <b>Bubble Crawl</b> for a holiday boss${W ? ", a holiday wing" : ""} and stories on the stairs.</li>`);
  li.push(`<li>Nothing here is timed. You can't miss anything for good, and it all comes back next year.</li>`);
  return `<div class="hc-card" role="dialog" aria-modal="true" aria-labelledby="hc-t">${img ? `<img class="hc-art" src="${img}" alt="" decoding="async">` : `<div class="hc-boss">${GOB.face(e.boss[2])}</div>`}
    <p class="cr-ev-k">Holiday event</p><h3 id="hc-t">${esc(e.name)} is here</h3><p class="sm">${esc(until)}</p><ul class="hc-l">${li.join("")}</ul>
    <div class="hc-b"><button type="button" class="btn primary" data-hc="ok">Got it</button><button type="button" class="btn ghost" data-hc="cal">Events calendar</button></div>
    <p class="sm muted">Holiday visitors can be turned off in Events calendar. You can reread this card there too.</p></div>`;
}
function evIntro(force) {
  $("#hc-wrap")?.remove();
  if (!GOB.schedule || (!force && gobSt().hol === false)) return false;
  const G = gobSt(); G.intro ||= {};
  const e = force || GOB.schedule(new Date(), 1).find((x) => x.now && !G.intro[evKey(x)]); if (!e) return false; const k = evKey(e); // overlapping holidays: next unseen one, one card per visit
  const w = document.createElement("div"); w.id = "hc-wrap"; w.className = "hc-wrap"; w.innerHTML = evCardHtml(e); ($("#bw-stage") || $("#clk")).append(w);
  const done = (cal) => { G.intro[k] = Date.now(); save(); w.remove(); if (cal) $("#bw-calb")?.click(); else $("#bwg-ttl")?.focus({ preventScroll: true }); };
  w.querySelector('[data-hc="ok"]').onclick = () => done(false); w.querySelector('[data-hc="cal"]').onclick = () => done(true);
  w.addEventListener("keydown", (ev) => { if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); done(false); } });
  w.onclick = (ev) => { if (ev.target === w) done(false); };
  setTimeout(() => w.querySelector('[data-hc="ok"]')?.focus({ preventScroll: true }), 30);
  return true;
}
function bwCal() {
  if (!GOB.schedule) return "<p>No events found.</p>";
  const G = gobSt(), on = G.hol !== false, L = GOB.schedule(new Date(), 366), tro = (CR.st?.() || {}).tro || {};
  const vis = (k) => GOB.VIS.filter((v) => v[6] === k && v[5] > 0);
  const card = (e) => {
    const V = vis(e.k), met = V.filter((v) => G.n[v[0]]).length;
    const boss = (b) => { const c = tro["h_" + b[0]]; return `<span class="cal-row"><span class="gob-mini">${GOB.face(b[2])}</span><span><b>${esc(b[1])}</b><br><span class="muted sm">${c ? `Holiday boss · beaten ${c}x` : "Holiday boss · floors ending in 0"}</span></span></span>`; };
    return `<li class="cal-ev${e.now ? " now" : ""}"><div class="cal-d" aria-hidden="true"><span>${esc(e.a.toLocaleDateString(undefined, { month: "short" }))}</span><b>${e.a.getDate()}</b></div><div class="cal-b">
      <h4>${esc(e.name)}</h4><p class="cal-w"><b>${esc(evWhen(e))}</b><span class="muted">${esc(evRange(e.a, e.b))}</span></p>
      ${boss(e.boss)}${e.alt ? boss(e.alt) : ""}
      ${e.now ? `<button type="button" class="btn ghost sm cal-hc" data-cal-hc="${esc(e.k)}">Read the intro card</button>` : ""}
      ${V.length ? `<span class="cal-row"><span class="cal-faces">${V.map((v) => `<span class="gob-mini${G.n[v[0]] ? "" : " q"}">${G.n[v[0]] ? GOB.face(v[0]) : "?"}</span>`).join("")}</span></span><span class="muted sm">${met} of ${V.length} visitors met${e.now && on ? ". Pop away, they're around." : ""}</span>` : ""}
    </div></li>`;
  };
  const now = L.filter((e) => e.now), next = L.filter((e, i) => !e.now && !L.slice(0, i).some((x) => x.k === e.k));
  return `<p class="clk-note">Around each holiday, themed visitors mix in with the goblins, and in Bubble Crawl a holiday boss takes over floors ending in 0. Some holidays bring a story on the stairs too. Dates use your phone's calendar.</p>
    <button type="button" class="btn ghost bwg-tile g-wide" id="bw-cal-hol" aria-pressed="${on}">Holiday visitors: ${on ? "On" : "Off"}</button>
    <h3 class="cr-h">Happening now</h3>${now.length ? `<ul class="cal-list">${now.map(card).join("")}</ul>` : `<p class="sm">Nothing right now. Regular goblins only.${next[0] ? ` Next up: <b>${esc(next[0].name)}</b>, ${esc(evWhen(next[0]).toLowerCase())}.` : ""}</p>`}
    <h3 class="cr-h">Coming up</h3><ul class="cal-list">${next.map(card).join("")}</ul>`;
}
// v129: chiptunes. Off until you turn it on. Auto follows the floor, boss floors, the Haunted Wing, holidays, seasons and the time of day.
const BWM = window.NMChip ? window.NMChip(() => clkAudio(), () => S.clk.bwmv ?? 0.4, () => S.clk.bwmb || "soft") : null;
let bwmSig = "", bwmVT = 0;
const bwmNight = () => { const h = new Date().getHours(); return S.clk.bwmn !== "off" && (h >= 21 || h < 7); };
function bwmWant(any) {
  const m = S.clk.bwm || "off"; if (!BWM || m === "off") return null;
  const st = $("#bw-stage"); if (!any && (document.visibilityState === "hidden" || !st || st.hidden || !st.getClientRects().length)) return null;
  const night = bwmNight() ? 1 : 0;
  if (m !== "auto") return BWM.BY[m] ? { k: m, o: { boss: 0, night, shift: 0 } } : null;
  const hol = GOB.active?.(), H = hol && BWM.BY[hol.k] ? hol.k : null;
  if (CR.on()) { const r = CR.st();
    if (r.wg) { const wd = r.wg.id && GOB.WINGS2?.BY[r.wg.id], wk = wd && BWM.BY[wd.music] ? wd.music : "wing"; return { k: wk, o: { boss: r.wg.fl === 5 ? 1 : 0, night, shift: wd ? 2 : 0 } }; }
    const fl = r.fl, ai = Math.floor((fl - 1) / 10), inA = ((fl - 1) % 10) + 1, boss = fl % 10 === 0, area = BWM.TRACKS.filter((t) => t.g === "a")[ai % 10].k;
    return { k: H && (boss || inA >= 5) ? H : area, o: { boss: boss ? 1 : 0, night, shift: [0, 2, -2, 3, -3, 5][((r.pr || 0) + Math.floor(ai / 10)) % 6] } };
  }
  const mo = new Date().getMonth();
  return { k: H || (night ? "pop" : mo === 11 || mo < 2 ? "winter" : mo < 5 ? "spring" : mo < 8 ? "summer" : "fall"), o: { boss: 0, night, shift: 0 } };
}
const bwmName = (w) => w ? BWM.BY[w.k].n + (w.o.boss ? " (boss mix)" : "") + (w.o.night ? " · night" : "") : "";
function bwmTick() {
  if (!BWM) return; const w = bwmWant();
  if (!w) { if (BWM.now) BWM.stop(); if (bwmSig) { bwmSig = ""; bwmTile(); } return; }
  if (!clkAC || clkAC.state !== "running") { if (clkAC) clkAC.resume?.(); return; } // starts once a tap has woken the sound
  const sig = w.k + JSON.stringify(w.o); if (sig === bwmSig && BWM.now) return; bwmSig = sig; BWM.play(w.k, w.o); bwmTile();
  const n = $("#bw-mus-now"); if (n) n.textContent = bwmName(w);
}
function bwmTile() { const b = $("#bw-musb"); if (!b || !BWM) return; const m = S.clk.bwm || "off", w = bwmWant(true);
  b.innerHTML = `Music<br><span class="g-sub">${m === "off" ? "Off" : esc(bwmName(w)) || "On"}</span>`; }
function bwMus() {
  if (!BWM) return "<p>Music isn't available in this browser.</p>";
  const m = S.clk.bwm || "off", w = bwmWant(true), beat = S.clk.bwmb || "soft", v = Math.round((S.clk.bwmv ?? 0.4) * 100);
  const t = (attr, val, cur, label, sub) => `<button type="button" class="btn ghost bwg-tile" data-${attr}="${val}" aria-pressed="${cur === val}">${label}${sub ? `<br><span class="g-sub">${esc(sub)}</span>` : ""}</button>`;
  const G = [["a", "Dungeon areas"], ["s", "Special"], ["h", "Holidays"], ["w", "Seasons"]];
  return `<p class="clk-note">Chiptunes made live on your phone, nothing to download. On Auto, every dungeon area has its own song, boss floors get a boss mix, the Haunted Wing has a waltz, and holidays take over the back half of each area. Plain bubbles follow the season. After 9 pm it all slows down and goes soft.</p>
    <div class="bwg-grp">${t("bwm", "off", m, "Off")}${t("bwm", "auto", m, "Auto", "Follows the game")}</div>
    <p class="cal-w"><b>Now playing</b><span class="muted" id="bw-mus-now">${m === "off" ? "Nothing. Pick Auto or a song." : esc(bwmName(w))}</span></p>
    <label class="fld"><span>Music volume</span><input type="range" id="bw-mus-v" min="0" max="100" step="5" value="${v}" aria-label="Music volume"></label>
    <h3 class="cr-h">Beat</h3><div class="bwg-grp">${t("bwmb", "soft", beat, "Soft")}${t("bwmb", "on", beat, "Full")}${t("bwmb", "off", beat, "No drums")}</div>
    <h3 class="cr-h">Night</h3><div class="bwg-grp">${t("bwmn", "on", S.clk.bwmn === "off" ? "off" : "on", "Softer after 9 pm")}${t("bwmn", "off", S.clk.bwmn === "off" ? "off" : "on", "Same all day")}</div>
    <h3 class="cr-h">Jukebox</h3><p class="sm muted">Pick one to keep it playing. Auto puts it back to following the game.</p>
    ${G.map(([g, gl]) => `<h4 class="bwm-g">${gl}</h4><div class="bwg-grp">${BWM.TRACKS.filter((x) => x.g === g).map((x) => t("bwm", x.k, m, esc(x.n), x.b)).join("")}</div>`).join("")}`;
}
function bwgClose() { bwgMenu = false; $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; bwgLay(); $("#bwg-menu").focus(); }
function bwgBind() {
  $("#bwg-toys").innerHTML = BWG_TOYS.map(([k, t]) => `<button type="button" class="btn ghost bwg-tile" data-bwg-toy="${k}">${t}</button>`).join("") + `<button type="button" class="btn ghost bwg-tile" data-go-toys>All fidget toys</button>`;
  $("#clk").addEventListener("click", (e) => { const b = e.target.closest("[data-bwg-toy]"); if (!b) return; bwgMenu = false; CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; clkMode(b.dataset.bwgToy); save(); });
  $("#bwg-menu").onclick = () => { if (!$("#bwg-sheet").hidden) return bwgClose(); calBtn(); bwgMenu = true; bwgLay(); $("#bwg-body").scrollTop = 0; $("#cr-back").focus(); };
  $("#cr-back").addEventListener("click", () => bwgClose());
  $("#bwg-up").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = $("#bw-mus").hidden = true; bwgMenu = true; bwgLay(); $("#bwg-body").scrollTop = 0; };
  $("#bw-calb").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-mus").hidden = true; $("#bw-cal").innerHTML = bwCal(); $("#bw-cal").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bw-cal").addEventListener("click", (e) => { const hc = e.target.closest("[data-cal-hc]"); if (hc) { const ev = GOB.schedule(new Date(), 1).find((x) => x.now && x.k === hc.dataset.calHc); if (ev) evIntro(ev); return; } if (!e.target.closest("#bw-cal-hol")) return; const G = gobSt(); G.hol = G.hol === false; save(); $("#bw-cal").innerHTML = bwCal(); calBtn(); });
  const how = () => { CR.closeAll(); $("#bw-cal").hidden = $("#bw-mus").hidden = true; $("#bwg-how").innerHTML = bwgHow(); $("#bwg-how").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bwg-help").onclick = how; $("#bwg-help2").onclick = how;
  $("#bw-musb").onclick = () => { CR.closeAll(); $("#bwg-how").hidden = $("#bw-cal").hidden = true; clkAudio(); $("#bw-mus").innerHTML = bwMus(); $("#bw-mus").hidden = false; bwgLay(); $("#bwg-body").scrollTop = 0; $("#bwg-up").focus(); };
  $("#bw-mus").addEventListener("click", (e) => { const b = e.target.closest("[data-bwm],[data-bwmb],[data-bwmn]"); if (!b) return; clkAudio();
    if (b.dataset.bwm) S.clk.bwm = b.dataset.bwm; if (b.dataset.bwmb) S.clk.bwmb = b.dataset.bwmb; if (b.dataset.bwmn) S.clk.bwmn = b.dataset.bwmn;
    save(); bwmSig = ""; bwmTick(); const y = $("#bwg-body").scrollTop; $("#bw-mus").innerHTML = bwMus(); $("#bwg-body").scrollTop = y; });
  $("#bw-mus").addEventListener("input", (e) => { if (e.target.id !== "bw-mus-v") return; S.clk.bwmv = +e.target.value / 100; BWM?.setVol(); clearTimeout(bwmVT); bwmVT = setTimeout(save, 400); });
  setInterval(bwmTick, 800); bwmTile();
  if (/[?&]qa\b/.test(location.search)) window.__bwm = { BWM, want: bwmWant, CR, S: () => S, ac: () => clkAC, mode: clkMode };
  if (/[?&]qa\b/.test(location.search)) window.__box = { BOX, S: () => S, save, ac: () => clkAC, mode: clkMode, offer: boxOffer, snd: clkSound };
  $("#bwg-size").onclick = () => { const i = BW_SZ.findIndex((x) => x[0] === bwSz()[0]), z = BW_SZ[(i + 1) % BW_SZ.length]; S.clk.bwz = z[0]; save(); bwgSwipeBtn();
    if (!CR.on() || !$$("#bw-grid .bw-b.pp").length) { bwSheet(); bwgFit(); $("#bw-say").textContent = `${z[1]} bubbles: ${z[3]} a sheet.`; } else $("#bw-say").textContent = `${z[1]} bubbles (${z[3]} a sheet) start with the next sheet, so this floor isn't lost.`; };
  $("#bwg-swipe").onclick = () => { S.clk.bwsw = S.clk.bwsw === false; save(); bwgSwipeBtn(); };
  $("#clk").addEventListener("cancel", (e) => { if (!$("#bw-stage").hidden && !$("#bwg-sheet").hidden) { e.preventDefault(); CR.closeAll(); bwgClose(); } });
  if (window.ResizeObserver) new ResizeObserver(() => bwgFit()).observe($("#bwg-play")); else addEventListener("resize", bwgFit);
}
function clkModesBind() {
  $$("#clk [data-cm]").forEach((b) => b.onclick = () => { clkMode(b.dataset.cm); save(); });
  const g = $("#bw-grid");
  g.addEventListener("pointerdown", (e) => { const b = e.target.closest(".bw-b"); if (b) { e.preventDefault(); bwPop(b); } });
  g.addEventListener("pointerover", (e) => { if (e.buttons && e.pointerType !== "mouse" && S.clk.bwsw !== false) { const b = e.target.closest(".bw-b"); if (b && b !== e.relatedTarget?.closest?.(".bw-b")) bwPop(b); } }); // drag a finger across to pop a row. Moving around inside one foe's art only counts once.
  g.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") { const b = e.target.closest(".bw-b"); if (b) { e.preventDefault(); bwPop(b); } } });
  g.addEventListener("click", (e) => e.preventDefault());
  $("#bw-new").onclick = () => { $("#bw-say").textContent = ""; bwSheet(); };
  $("#bw-auto").onclick = () => { const i = BW_AUTO.findIndex((x) => x[0] === bwAutoK()), k = BW_AUTO[(i + 1) % BW_AUTO.length][0]; S.clk.bwa = k; save(); bwAutoSync();
    $("#bw-say").textContent = k === "off" ? "Auto-pop off. All yours." : `Auto-pop ${k}. Goblins still hit back, so turn on Auto-snack in the Bag. It pauses when your screen turns off or a panel is open, and stops if you keep getting knocked out.`; };
  $("#bw-gob").onclick = () => { const L = $("#bw-log"), o = L.hidden; L.hidden = !o; $("#cr-bty").hidden = $("#cr-bag").hidden = $("#cr-shop").hidden = $("#cr-ach").hidden = $("#cr-pr").hidden = $("#bw-snd").hidden = true; $("#bw-sndb").setAttribute("aria-expanded", "false"); $("#bw-gob").setAttribute("aria-expanded", String(o)); if (o) gobLog(); CR.hud(); CR.syncBack(); if (o) CR.center(L); else CR.toBubbles(); };
  gobBtn(); bwSndBtn(); bwgBind(); calBtn();
  $("#bw-sndb").onclick = () => { const P = $("#bw-snd"), o = P.hidden; ["bw-log", "cr-bty", "cr-bag", "cr-shop", "cr-ach", "cr-pr"].forEach((id) => $("#" + id).hidden = true); $("#bw-gob").setAttribute("aria-expanded", "false"); P.hidden = !o; $("#bw-sndb").setAttribute("aria-expanded", String(o)); if (o) bwSndPaint(); CR.hud(); CR.syncBack(); if (o) CR.center(P); else CR.toBubbles(); };
  $("#tg-dot").addEventListener("pointerdown", tgHit);
  $("#tg-dot").addEventListener("keydown", (e) => { if (e.key === " " || e.key === "Enter") tgHit(e); });
  $("#tg-go").onclick = () => tg.on ? tgStop() : tgStart();
  tgSndPaint(); $("#tg-snd").addEventListener("click", (e) => { const b = e.target.closest("[data-tgs]"); if (!b) return; S.clk.tgs = b.dataset.tgs; save(); tgSndPaint(); tgSound(); });
  $$("#tg-stage [data-tgm]").forEach((b) => b.onclick = () => { if (tg.on) tgStop(true); S.clk.tgm = +b.dataset.tgm; save(); $("#tg-msg").textContent = ""; tgPaint(); });
  $("#clk").addEventListener("close", () => tgStop(true));
}
function gnCard() { // Rock garden nudge: only when it needs tending, skippable for the day
  const i = T2.gInfo(); if (!i.n || (S.t2 && S.t2.gn === isoOff(0))) return "";
  const bits = [i.lf && (i.lf === 1 ? "a leaf" : `${i.lf} leaves`), i.mv && (i.mv === 1 ? "a stone out of place" : `${i.mv} stones out of place`), i.sg && (i.sg === 1 ? "a mark in the sand" : `${i.sg} marks in the sand`)].filter(Boolean);
  const what = bits.length ? `${bits.slice(0, -1).join(", ")}${bits.length > 1 ? " and " : ""}${bits[bits.length - 1]}${i.away ? ", and maybe more since you left" : ""}.` : i.night ? "Something may have stirred while you were away." : "The wind's been through while you were away.";
  return `<section class="also gn-card"><div class="gn-row">${TOY_IC.garden}<div><h2>Your rock garden shifted</h2><p class="muted sm">${what[0].toUpperCase() + what.slice(1)} A minute of raking settles it. No rush.</p></div></div><div class="cta-row"><a class="btn primary" href="#garden" data-clk="garden">Tend it</a><button class="btn ghost" data-gn-skip>Not today</button></div></section>`;
}
function clkCard() { // Briefing nudge: only on a high, untagged day
  const k = isoOff(0), n = clkToday(), hi = clkHigh(n, clkBase());
  if (!hi || S.clk.tag[k]) return "";
  return `<section class="also clk-card"><h2>Busy hands today</h2><p>${n.toLocaleString()} clicks, about ${Math.round(n / Math.max(clkBase(), 1))}× your usual. Stress, excitement, or something else? A one-tap tag helps you spot the pattern.</p><div class="cta-row"><button class="btn ghost" data-clk>Open clicker and tag it</button></div></section>`;
}

/* Guides */
const gTile = (g) => `<button class="gtile ${g.grp === "sos" ? "sos" : g.grp === "surv" ? "surv" : ""}" data-guide="${g.id}"><img src="img/g-${g.id}.webp" alt="" loading="lazy" decoding="async"><span class="gt-t">${esc(g.title)}</span><span class="gt-s">${esc(g.short)} · ${fmtMins(g.mins)}</span></button>`;
let gq = "", gOnly = "";
const GRPS = [["sos", "Emergency", "Act now. Call 911 first if anyone's in danger."], ["isit", "Is it...?", "Heart, stroke, moles, memory, belly, clots, infections, allergies, head bumps, and checkups. Each one sorts it: 911 now, today, this week, or keep an eye on it. Not medical advice, and not a diagnosis."], ["surv", "Survival", "Animals, wilderness, and staying safe around people. Read them before you need them."], ["safe", "Stay safe", "Awareness, gut feelings, talking it down, and self-defense for everyone. Avoid, escape, and fight only if you must."], ["home", "Home nurse", "Colds, flu, fever, sore throat, cough, stomach bugs, constipation, heartburn, allergies, cuts, burns, bites, rashes, dizziness, nosebleeds, and fatigue. Home care, what to watch, and when to call. Written with MS in mind. Not medical advice."], ["coach", "Nurse & coach", "Daily body check, crash recovery, foggy mornings, evening setup, and letting the app decide. Built for fatigue and slow processing. Not medical advice."], ["beard", "Facial hair", "Shaving, stubble, growing, trimming, beard care, and skin trouble underneath. Low-energy setups included. Skin tips mainly from the American Academy of Dermatology; not medical advice."], ["care", "Daily care", "Teeth, showers, food, water, meds, pets, laundry, dishes, bathroom, periods, and energy. Built for low-energy, neurodivergent, and disabled days. Not medical advice."], ["nd", "Autistic & ADHD", "Burnout, meltdowns, shutdowns, recovery, and masking. Words for when words are hard."], ["fod", "Low-FODMAP kitchen", "Swaps, groceries, easy meals, eating out, and flare days, based on Monash University's method. Not medical advice; a dietitian makes it easier."], ["ms", "Living with MS", "Relapses, heat, fatigue, pain, and the rest, mainly from the National MS Society. Not medical advice; bring it to your neurologist."], ["access", "Mobility & access", "Canes, rollators, the disabled parking placard, bathroom and fall-proofing, and gaming with tired hands."], ["meds", "Meds & side effects", "Nerve pain meds, GLP-1 gut trouble, dry mouth and eyes, and sorting out a new symptom. Not medical advice."], ["paper", "Insurance & benefits", "Denials, prior auths, specialty med costs, Medicare, and SSDI. Where rules differ by state, each guide says how to find yours. Not legal or financial advice."], ["pet", "Pet health", "Choking, poison, heat, bloat, and the everyday stuff. First aid until you reach the vet."], ["prep", "Prep & problems", "Home, car, money, and scams. Better read on a calm day."], ["money", "Money", "Budgeting, cushions, debt, bills, benefits, investing, and retirement in plain English. Rules of thumb, not financial advice."], ["adult", "Adulting", "The stuff nobody teaches you: cars, renting, repairs."], ["eq", "People skills", "Feelings, conflict, apologies, boundaries, and showing up for others."], ["aid", "Mutual aid", "Asking, offering, meal trains, family care, neighbors, storm check-ins, swaps, money, and groups. Small asks, small offers, no guilt."], ["social", "Social survival", "Small talk, awkward moments, hard talks, and getting out alive. Lighthearted, but it works."], ["hol", "Holiday edition", "Family, food, gifts, noise, and the drive home. Survive the season, maybe even enjoy it."], ["hal", "Halloween", "Costumes, effects, parties, food, and haunts. Spooky, safe, and low-energy."], ["bump", "Things That Go Bump", "Ghosts, vampires, fae, and everything else that goes bump. Real folklore, handled with a straight face."], ["tech", "Home tech", "Wi-Fi, networks in plain words, router safety, passwords, backups, slow computers, printers, smart plugs, cables, and surge protection."], ["fix", "Fix it", "Plumbing, electrical, walls, car, yard, and the tools to do it."], ["make", "Make", "Painting from color by numbers to a Mona Lisa copy, cooking, sewing, woodworking, and concrete."], ["out", "Outdoors", "Hiking, birding, camping, fishing, stargazing, and staying safe outside."], ["resist", "Quiet resistance", "Peaceful, legal ways to push back, adapted from a 1944 resistance manual. Nothing that hurts people or breaks things."], ["life", "Everyday", "Stuck, tired, sore, or scattered."]];
/* v194: shelves. The 30 categories sit on 6 shelves. The emergency shelf keeps its urgent-first order; the rest are A to Z.
   Inside a category, guides go A to Z after its "start here" guide, except where order matters (emergencies, safety lessons). */
const SHELVES = [["safety", "Emergencies & safety", ["sos", "isit", "surv", "safe", "pet", "prep"]], ["health", "Health", ["nd", "home", "ms", "fod", "meds", "access", "coach"]], ["daily", "Home & daily life", ["care", "life", "beard", "fix", "tech"]], ["money", "Money & paperwork", ["adult", "paper", "money"]], ["people", "People", ["hol", "aid", "eq", "resist", "social"]], ["fun", "Hobbies & fun", ["hal", "make", "out", "bump"]]];
const G_KEEP = new Set(["sos", "isit", "surv", "safe", "pet"]); // order matters here
const G_PIN = new Set(["isitstart", "msstart", "resstart", "carestart", "fodstart", "monstart", "awk", "hol1", "halplan", "bumpid", "safeloop", "coachpick", "beardpick", "aidwhat", "homekit", "maint", "tools", "trail1", "overwhelmed"]);
const gKey = (t) => t.replace(/^(the|a|an) /i, "");
function gSort(k, L) { if (G_KEEP.has(k)) return L; return L.slice().sort((a, b) => (G_PIN.has(b.id) - G_PIN.has(a.id)) || gKey(a.title).localeCompare(gKey(b.title), undefined, { numeric: true, sensitivity: "base" })); }
const shelfOf = (k) => SHELVES.find((x) => x[2].includes(k));
/* v138: About me. Hides sets of guides that only fit some people. Default: everything shown.
   Hidden guides still open from a direct link or a safety check. */
const ME_SETS = [
  ["ms", "MS (multiple sclerosis)", "MS guides, the flare chip in check-in, and neurologist wording.", { grp: ["ms"], ids: ["homesickms"] }],
  ["fod", "IBS and low-FODMAP eating", "Low-FODMAP meal and flare guides.", { grp: ["fod"] }],
  ["nd", "Autism or ADHD", "Burnout, masking, and recovery guides.", { grp: ["nd"] }]];
function meOn(k) { return !S.me || S.me[k] !== false; }
function meHide(g) { if (!g || !S.me) return false; return ME_SETS.some(([k, , , v]) => S.me[k] === false && ((v.grp || []).includes(g.grp) || (v.ids || []).includes(g.id))); }
window.meOn = meOn;
const meBox = () => `<section class="share-box me-box"><div><h2>About me</h2><p class="muted sm">Turn off what doesn't fit you and those guides stay out of the way. Nothing leaves this phone.</p></div>
  <div class="me-list">${ME_SETS.map(([k, h, d]) => `<label class="me-row"><input type="checkbox" data-me="${k}" ${meOn(k) ? "checked" : ""}><span><b>${h}</b><span class="muted sm">${d}</span></span></label>`).join("")}</div></section>`;
function bindMe(m) { $$("[data-me]", m).forEach((b) => b.onchange = () => { S.me ||= {}; S.me[b.dataset.me] = b.checked; save(); toast(b.checked ? "Showing those guides." : "Hidden. Turn it back on anytime here."); }); }
const URGENT = (g) => g.grp === "sos" || g.grp === "surv" || !!g.urg;
function secNote(L) {
  const n = new Set(L.flatMap((g) => (g.sources || []).map((x) => x[1]))).size;
  return `<p class="sec-note">Based on documented folklore, history, and safety guidance: ${n} sources, from Britannica and national libraries to the EPA. <button class="lnk" data-sec-src>See all sources</button> or check the end of any guide.</p>`;
}
const CARDS = {
  sos: { rules: [["Danger now?", "Call 911 first. Read the guide after."], ["Swallowed, breathed, or splashed something?", "Call Poison Help even if they seem fine. Collapse, seizure, or can't breathe: 911."], ["Can't talk?", "Text 911 works in many places. Poison Help also has a free online tool."], ["Give your location first.", "Address, cross street, or what you can see."], ["Unlock the door", "and turn on a light for the crew if you can."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison Help (free, 24/7)", tel("1-800-222-1222") + `, or <a href="https://www.poison.org/" target="_blank" rel="noopener">poison.org online</a>`], ["Crisis or suicide", "Call or text " + tel("988") + " (Veterans: press 1)"], ["After a disaster", "Call or text " + tel("1-800-985-5990")], ["Local help: food, rent, shelter, rides", tel("211")]],
    note: "US numbers. Not medical advice." },
  home: { rules: [["911 now:", "trouble breathing, chest pain, confusion, a seizure, or they won't wake up."], ["Swallowed the wrong thing or double-dosed?", "Poison Help. Free, 24/7, they'll say if it's fine."], ["Not sure if it can wait?", "The nurse line on your insurance card is free."], ["Write it down:", "what, when, how bad, and what you took for it."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison Help", tel("1-800-222-1222")], ["Crisis or suicide", "Call or text " + tel("988")], ["Local help", tel("211")]],
    note: "Not medical advice." },
  pet: { rules: [["Ate something bad?", "Call your vet or an animal poison line now. Don't wait for symptoms."], ["Don't make them throw up", "unless a vet or poison line says to."], ["Bring the package", "or a photo of it."], ["After hours:", "find the nearest 24-hour emergency vet before you need one."]],
    nums: (tel) => [["Your vet", "Save it in your contacts"], ["ASPCA Animal Poison Control", tel("888-426-4435") + " (fee may apply)"], ["Pet Poison Helpline", tel("855-764-7661") + " (fee applies)"]],
    note: "Human Poison Help (1-800-222-1222) is free but some centers don't take pet calls." },
  safe: { rules: [["Avoid, escape, talk, then fight.", "Fighting is the last option, not the plan."], ["Gut says leave? Leave.", "You don't owe anyone a reason."], ["Notice, orient, decide, act.", "Decide early, then make them start over."], ["Two exits, every room.", "Keys in hand, phone away in parking lots."], ["Face them, step back, palms out.", "\"STOP. Back up.\" Loud."], ["Have to fight? Go all in.", "Palms, elbows, knees, eyes. Then run to people and light."], ["After: safe, 911, doctor.", "Write it down tonight. Few words to police until you've talked to a lawyer."]],
    nums: (tel) => [["Emergency", tel("911")], ["Domestic violence", tel("800-799-7233") + `, or <a href="sms:88788?&body=START">text START to 88788</a>`], ["Sexual assault (RAINN)", tel("800-656-4673")], ["Crisis or suicide", "Call or text " + tel("988")], ["Crime victim help", tel("855-484-2846")], ["Hate crime (FBI)", tel("1-800-225-5324", "1-800-CALL-FBI")], ["LGBTQ+ youth (Trevor)", tel("1-866-488-7386")], ["Trans Lifeline", tel("877-565-8860")], ["Child abuse (Childhelp)", "Call or text " + tel("1-800-422-4453")], ["Elder or disabled adult abuse", tel("1-800-677-1116") + " (Eldercare Locator finds your local adult protective services)"]] },
  isit: { rules: [["911 now:", "trouble breathing, chest pressure, face, arm, or speech changes, sudden vision or balance loss, passing out, a seizure, or new confusion."], ["Don't drive yourself", "if it might be heart or stroke. The ambulance starts care on the way."], ["Today:", "pain that keeps getting worse, fever with back or belly pain, can't keep fluids down, one swollen sore leg, a head bump on blood thinners."], ["This week:", "a changing mole, memory slips that worry you or family, belly changes that aren't your usual."], ["Watch it:", "mild, familiar, getting better. Write down what, when, and how bad."], ["Sudden beats slow.", "Seconds to minutes is 911. Hours to days is a call to your doctor."], ["Not sure?", "Call the nurse line on your insurance card. Nobody gets in trouble for a false alarm."]],
    nums: (tel) => [["Emergency", tel("911")], ["Poison help", tel("1-800-222-1222")], ["Crisis or suicide", "Call or text " + tel("988")], ["Medicare questions", tel("1-800-633-4227", "1-800-MEDICARE")]],
    note: "Not medical advice, and not a diagnosis." },
  paper: { rules: [["Get it in writing.", "The denial reason, the deadline, and who regulates the plan."], ["Every call:", "date, name, reference number."], ["Appeal deadlines:", "180 days for most plans, 120 for Original Medicare, 60 for Social Security."], ["Doctor's letter", "of medical necessity plus a peer-to-peer review fixes a lot of denials."], ["Prior auths expire.", "Calendar the renewal 30 days early."], ["Medicare help is free.", "SHIP counselors don't sell anything."]],
    nums: (tel) => [["Free Medicare counseling (SHIP)", tel("1-877-839-2675") + " connects you to your state's program"], ["Your state insurance department", `<a href="https://content.naic.org/state-insurance-departments" target="_blank" rel="noopener">Find it (NAIC map)</a>`], ["Medicare", tel("1-800-633-4227", "1-800-MEDICARE")], ["Social Security", tel("1-800-772-1213")], ["Patient Advocate Foundation", tel("866-512-3861")]],
    note: "Not legal or financial advice." },
  ms: { rules: [["911 now:", "sudden vision loss, sudden weakness on one side, slurred speech, trouble swallowing or breathing, chest pain or pressure, or fever with confusion."], ["Chest squeeze?", "Rule out your heart first, even if it feels like the MS hug."], ["Call your neurologist today:", "new or worse symptoms lasting over 24 hours, new eye pain or blur, or a fall with injury."], ["Check first:", "fever, UTI, heat, stress, bad sleep. They fake relapses."], ["Hot day?", "Pre-cool, outside before 10 am, ice water. Heat symptoms fade."], ["Energy:", "plan, sit, drop one thing, rest before you crash."], ["Never stop", "a DMT, baclofen, or nerve pain meds suddenly. Ask first."]],
    nums: (tel) => [["Emergency", tel("911")], ["MS Navigator (National MS Society)", tel("1-800-344-4867")], ["Crisis or suicide", "Call or text " + tel("988")], ["Quit smoking", tel("1-800-784-8669", "1-800-QUIT-NOW")], ["Poison control", tel("1-800-222-1222")]],
    note: "Not medical advice. Your neurologist's plan wins." }
};
function secCard(k) {
  const c = CARDS[k]; if (!c) return "";
  const tel = (n, t) => `<a href="tel:${n.replace(/[^0-9]/g, "")}">${t || n}</a>`;
  return `<details class="sec-card ${k}" open><summary><h3>Quick reference</h3><span class="muted sm">The whole section on one card</span></summary><ol class="qr-rules">${c.rules.map(([b, s]) => `<li><b>${b}</b> <span class="muted">${s}</span></li>`).join("")}</ol><h4>Numbers to save</h4><dl class="qr-nums">${c.nums(tel).map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>${c.note ? `<p class="muted sm">${c.note}</p>` : ""}</details>`;
}
function secSrcs(L) {
  const seen = new Map();
  L.forEach((g) => (g.sources || []).forEach(([t, u]) => { if (!seen.has(u)) seen.set(u, { t, u, gs: [] }); seen.get(u).gs.push(g.title.split(":")[0]); }));
  const items = [...seen.values()].sort((a, b) => a.t.localeCompare(b.t));
  return `<details class="sec-srcs"><summary><h3>Sources</h3><span class="muted sm">${items.length} folklore, history, and safety references</span></summary><ul class="srcs">${items.map((x) => `<li><a href="${esc(x.u)}" target="_blank" rel="noopener">${esc(x.t)}</a><span class="muted sm"> · ${esc(x.gs.join(", "))}</span></li>`).join("")}</ul></details>`;
}
function vGuides() {
  const q = gq.toLowerCase();
  const qw = q.split(/\s+/).filter(Boolean);
  const list = GUIDES.filter((g) => { if (meHide(g)) return false; if (!qw.length) return true; const h = (g.title + " " + g.short + " " + (g.m?.kw || []).join(" ")).toLowerCase(); return h.includes(q) || qw.every((w) => h.includes(w)); });
  const one = (k) => { const G = GRPS.find((x) => x[0] === k); if (!G) return ""; const [, h, d] = G; const L = gSort(k, list.filter((g) => g.grp === k)); return L.length ? `<section class="g-sec ${k}"><div class="g-sec-h"><h2>${h}</h2>${gPick ? `<button class="btn ghost sm" data-gpick-all="${k}">${L.every((g) => gPick.has(g.id)) ? "Unpick all" : "Pick all"}</button>` : `<button class="btn ghost sm g-sec-sh" data-gshare-c="${k}" aria-label="Share all ${h} guides"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share</button>`}</div><p class="muted">${d}</p>${k === "bump" ? secNote(L) : ""}${k === "care" && !gPick ? RT.gCard() : ""}${secCard(k)}<div class="g-grid${S.gView === "list" ? " g-list" : ""}">${L.map(gTile).join("")}</div>${k === "bump" ? secSrcs(L) : ""}</section>` : ""; };
  const shOn = gOnly.startsWith("@") ? gOnly.slice(1) : gOnly ? shelfOf(gOnly)?.[0] : "";
  const grps = SHELVES.filter(([sk]) => !shOn || sk === shOn).map(([sk, sh, ks]) => { const inner = ks.filter((k) => !gOnly || gOnly.startsWith("@") || k === gOnly).map(one).join(""); return inner ? `<div class="g-shelf-wrap">${gOnly && !gOnly.startsWith("@") ? "" : `<div class="g-shelf" role="heading" aria-level="2">${sh}</div>`}${inner}</div>` : ""; }).join("");
  return `<section class="list-h"><div><h1>Field guides</h1><p class="muted">${GUIDES.filter((g) => !meHide(g)).length} situations, researched ahead of time. Each one has an illustrated plate, steps, a shortcut, and sources.</p></div></section>
    ${gOnly === "sos" ? SOS_BANNER : ""}
    ${!gOnly && !gq && !gPick ? gsCols() : ""}
    ${gq && TOY_Q.test(gq) ? TOY_CARD() : ""}
    ${gq && /exercis|work ?out|stretch|yoga|kettle|balance|strength|fitness|gym|squat|push.?up|rep|sets?\b|chair|seated|walk|move/i.test(gq) ? FIT_CARD : ""}
    ${!gOnly && (!gq || /socrat|claim|logic|argu|stoic|think|philos|belie|true|fallac|reason/i.test(gq)) ? SOC_CARD : ""}
    <div class="g-filt chips" role="group" aria-label="Guide shelves"><button class="chip" aria-pressed="${!gOnly}" data-gf="">All</button>${SHELVES.map(([sk, sh]) => `<button class="chip" aria-pressed="${shOn === sk}" data-gf="@${sk}">${sh}</button>`).join("")}</div>
    ${shOn ? `<div class="g-filt g-filt2 chips" role="group" aria-label="Categories on this shelf">${SHELVES.find((x) => x[0] === shOn)[2].filter((k) => GUIDES.some((g) => g.grp === k && !meHide(g))).map((k) => `<button class="chip ${k}" aria-pressed="${gOnly === k}" data-gf="${gOnly === k ? "@" + shOn : k}">${GRPS.find((x) => x[0] === k)[1]}</button>`).join("")}</div>` : ""}
    <div class="chips g-view" role="group" aria-label="Show guides as"><button class="chip" data-gview="pic" aria-pressed="${S.gView !== "list"}">Pictures</button><button class="chip" data-gview="list" aria-pressed="${S.gView === "list"}">List</button></div>
    <div class="gs-tools">${gPick ? `<p class="gs-hint">Tap guides to pick them. Mix any categories.</p>` : `<button class="btn ghost sm" id="gs-pick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11l3 3 8-8"/><path d="M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>Pick guides to share</button>${gOnly && !gOnly.startsWith("@") ? `<button class="btn primary sm" data-gshare-c="${gOnly}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share all ${GUIDES.filter((g) => g.grp === gOnly).length} ${esc(GRPS.find((x) => x[0] === gOnly)?.[1] || "")} guides</button>` : ""}`}</div>
    <label class="fld"><span class="sr">Search guides</span><input id="g-q" type="search" placeholder="Search: gas, flood, can't sleep…" value="${esc(gq)}"></label>
    ${gq ? "" : suggRow(SEARCH_SUGG, "g-q", "set", "tight")}
    ${grps || `<p class="muted">No guide for that yet.</p>${gq ? askBtn(gq + " — what should I do? Short steps.", "Ask Perplexity instead") : ""}`}
    ${gsPickBar()}`;
}
const FIT_CARD = `<section class="share-box fx-gcard"><div><h2>Exercise</h2><p class="muted sm">Seated, balance, bodyweight, kettlebell, bands, yoga, and easy cardio. Starter plans, sets, reps, and a rep timer.</p></div><button class="btn primary" data-fit>Open Exercise</button></section>`;
// Guides that point at the Exercise screen: [button label, category to open]
const GUIDE_FIT = { msmove: ["Try seated and balance moves", "seat"], msfatigue: ["Gentle seated moves", "seat"], mspain: ["Gentle stretches", "yoga"], msspasm: ["Gentle stretches", "yoga"], pain: ["Gentle stretches", "yoga"], fatigue: ["Gentle seated moves", "seat"], carepace: ["Gentle seated moves", "seat"], caredip: ["Gentle seated moves", "seat"], msheat: ["Cool, seated moves", "seat"], sleep: ["Easy evening stretches", "yoga"], anxious: ["Move it out: easy cardio", "cardio"], bored: ["Try a 4-week starter plan", ""] };
/* Sharing guides: whole categories (#c=grp) and curated sets (#s=id.id.id&n=name&t=note) */
S.cols ||= [];
let gPick = null, gSet = null; // gPick: Set of ids while picking; gSet: { id?, name, note, ids, incoming }
const GS_MAX = 40;
const gsClean = (ids) => [...new Set(ids)].filter((id) => GUIDES.some((g) => g.id === id)).slice(0, GS_MAX);
const gsUrl = (c) => { const p = new URLSearchParams(); p.set("s", c.ids.join(".")); if (c.name) p.set("n", c.name); if (c.note) p.set("t", c.note); return `${SHARE_URL}#${p.toString()}`; };
function gsList(ids, cap = 12) {
  const T = ids.map((id) => GUIDES.find((g) => g.id === id)?.title).filter(Boolean);
  return T.slice(0, cap).map((t) => "• " + t).join("\n") + (T.length > cap ? `\n…and ${T.length - cap} more` : "");
}
function shareCat(k) {
  const G = GRPS.find((x) => x[0] === k); if (!G) return;
  const ids = GUIDES.filter((g) => g.grp === k).map((g) => g.id);
  shareLink(`Next Move: ${G[1]} guides`, `${G[1]}: ${ids.length} illustrated field guides from Next Move. ${G[2]}\n\n${gsList(ids, 8)}\n\nFree, no account, works offline.`, `${SHARE_URL}#c=${k}`);
}
function shareSet(c) {
  const name = c.name || "Guides I picked for you";
  shareLink(`Next Move: ${name}`, `${name}: ${c.ids.length} field ${c.ids.length === 1 ? "guide" : "guides"} from Next Move.${c.note ? "\n" + c.note : ""}\n\n${gsList(c.ids)}\n\nFree, no account, works offline.`, gsUrl(c));
}
function gsSave(c) {
  const i = c.id ? S.cols.findIndex((x) => x.id === c.id) : -1;
  const rec = { id: c.id || uid(), name: (c.name || "My picks").slice(0, 60), note: (c.note || "").slice(0, 200), ids: gsClean(c.ids), at: Date.now() };
  if (i >= 0) S.cols[i] = rec; else S.cols.unshift(rec);
  save(); return rec;
}
function gsCols() {
  if (!S.cols.length) return "";
  return `<section class="gs-cols"><h2>Your collections</h2><ul>${S.cols.map((c) => `<li><button class="gs-open" data-gs-open="${c.id}"><b>${esc(c.name)}</b><span class="muted sm">${c.ids.length} ${c.ids.length === 1 ? "guide" : "guides"}</span></button><button class="btn ghost sm" data-gs-share="${c.id}">Share</button></li>`).join("")}</ul></section>`;
}
function gsPickBar() {
  if (!gPick) return "";
  const n = gPick.size;
  return `<div class="gs-bar" role="region" aria-label="Picked guides"><span><b>${n}</b> picked</span><button class="btn ghost sm" id="gs-cancel">Cancel</button><button class="btn primary sm" id="gs-go" ${n ? "" : "disabled"}>Share ${n || ""}</button></div>`;
}
function gsEdit(c) {
  gSet = { ...c };
  $("#gs-h").textContent = c.id ? "Edit collection" : `Share ${c.ids.length} ${c.ids.length === 1 ? "guide" : "guides"}`;
  $("#gs-name").value = c.name || ""; $("#gs-note").value = c.note || "";
  $("#gs-list").textContent = gsList(c.ids, 40);
  $("#gs-del").hidden = !c.id;
  $("#gs-ed").showModal(); setTimeout(() => $("#gs-name").focus(), 50);
}
function gsEdBind() {
  const read = () => ({ ...gSet, name: $("#gs-name").value.trim().slice(0, 60), note: $("#gs-note").value.trim().slice(0, 200) });
  $("#gs-share").onclick = () => { const c = gsSave(read()); $("#gs-ed").close(); gPick = null; shareSet(c); if (view === "guides" || view === "gset") { gSet = { ...c }; render(); } };
  $("#gs-save").onclick = () => { const c = gsSave(read()); $("#gs-ed").close(); gPick = null; toast("Saved to Your collections."); if (view === "gset") gSet = { ...c }; render(); };
  $("#gs-del").onclick = async () => { if (!(await confirmBox(`Delete "${gSet.name}"? The guides stay. Only the collection goes.`, "Delete"))) return; S.cols = S.cols.filter((x) => x.id !== gSet.id); save(); $("#gs-ed").close(); gSet = null; go("guides"); toast("Collection deleted."); };
}
function vGset() {
  const c = gSet; if (!c) return vGuides();
  const saved = c.id && S.cols.some((x) => x.id === c.id);
  const G = c.ids.map((id) => GUIDES.find((g) => g.id === id)).filter(Boolean);
  return `<div class="g-toprow"><button class="btn ghost sm" id="gs-back">← All guides</button></div>
    <section class="list-h"><div><p class="eyebrow">${c.incoming ? "Shared with you" : "Your collection"} · ${G.length} ${G.length === 1 ? "guide" : "guides"}</p><h1>${esc(c.name || "Guides picked for you")}</h1>${c.note ? `<p class="gs-note">${esc(c.note)}</p>` : ""}</div></section>
    <div class="cta-row">${saved ? `<button class="btn ghost" id="gs-edit">Edit</button>` : `<button class="btn primary" id="gs-keep">Save to my collections</button>`}<button class="btn ${saved ? "primary" : "ghost"}" id="gs-sh">Share</button></div>
    <div class="g-grid gs-grid${S.gView === "list" ? " g-list" : ""}">${G.map(gTile).join("")}</div>`;
}
function bGset(m) {
  bindGuideLinks(m);
  $("#gs-back", m).onclick = () => { gSet = null; go("guides"); };
  $("#gs-sh", m).onclick = () => shareSet(gSet);
  const k = $("#gs-keep", m); if (k) k.onclick = () => { gSet = { ...gsSave(gSet), incoming: gSet.incoming }; render(); toast("Saved. It's at the top of the Guides tab."); };
  const e = $("#gs-edit", m); if (e) e.onclick = () => gsEdit(gSet);
}
function gsFromHash() {
  const p = new URLSearchParams(location.hash.slice(1));
  if (p.has("c")) { const k = p.get("c"); if (GRPS.some((x) => x[0] === k)) { gOnly = k; gq = ""; view = "guides"; return true; } return false; }
  if (p.has("s")) {
    const ids = gsClean((p.get("s") || "").split(/[.,]/)); if (!ids.length) return false;
    gSet = { name: (p.get("n") || "").slice(0, 60), note: (p.get("t") || "").slice(0, 200), ids, incoming: true };
    view = "gset"; return true;
  }
  return false;
}
function gsRepaint(m) {
  $$(".gtile.pick", m).forEach((b) => b.setAttribute("aria-pressed", String(gPick.has(b.dataset.guide))));
  $$("[data-gpick-all]", m).forEach((b) => { const L = GUIDES.filter((g) => g.grp === b.dataset.gpickAll); b.textContent = L.every((g) => gPick.has(g.id)) ? "Unpick all" : "Pick all"; });
  const n = gPick.size, go = $("#gs-go", m); $(".gs-bar b", m).textContent = n; go.textContent = "Share " + (n || ""); go.disabled = !n;
}
function bGuides(m) {
  bindGuideLinks(m);
  if (gPick) {
    $$(".gtile", m).forEach((b) => { const id = b.dataset.guide; b.classList.add("pick"); b.setAttribute("aria-pressed", String(gPick.has(id))); b.onclick = () => { gPick.has(id) ? gPick.delete(id) : gPick.add(id); gsRepaint(m); }; });
    $$("[data-gpick-all]", m).forEach((b) => b.onclick = () => { const L = GUIDES.filter((g) => g.grp === b.dataset.gpickAll).map((g) => g.id); const all = L.every((id) => gPick.has(id)); L.forEach((id) => all ? gPick.delete(id) : gPick.add(id)); render(); });
    $("#gs-cancel", m).onclick = () => { gPick = null; render(); };
    $("#gs-go", m).onclick = () => gsEdit({ name: "", note: "", ids: [...gPick] });
  } else {
    const pk = $("#gs-pick", m); if (pk) pk.onclick = () => { gPick = new Set(); render(); };
  }
  $$("[data-gshare-c]", m).forEach((b) => b.onclick = () => shareCat(b.dataset.gshareC));
  $$("[data-sec-src]", m).forEach((b) => b.onclick = () => { const d = b.closest(".g-sec")?.querySelector(".sec-srcs"); if (!d) return; d.open = true; d.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); d.querySelector("summary")?.focus({ preventScroll: true }); });
  $$("[data-gs-open]", m).forEach((b) => b.onclick = () => { const c = S.cols.find((x) => x.id === b.dataset.gsOpen); if (c) { gSet = { ...c }; go("gset"); } });
  $$("[data-gs-share]", m).forEach((b) => b.onclick = () => { const c = S.cols.find((x) => x.id === b.dataset.gsShare); if (c) shareSet(c); });
  $$("[data-gf]", m).forEach((b) => b.onclick = () => { gOnly = b.dataset.gf; render(); });
  $$("[data-gview]", m).forEach((b) => b.onclick = () => { if ((S.gView === "list") === (b.dataset.gview === "list")) return; S.gView = b.dataset.gview; save(); render(); }); // v194: pictures or list
  const i = $("#g-q", m); i.oninput = () => { gq = i.value; const pos = i.selectionStart; render(); const n = $("#g-q"); n.focus(); n.setSelectionRange(pos, pos); };
}
/* v78: "When to call 911" note on every Is it...? guide */
const CALL911 = `<aside class="box c911" aria-label="When to call 911"><p class="bx-h">When to call 911</p><ul>
  <li>Chest pain, pressure, or squeezing, even if it comes and goes.</li>
  <li>Trouble breathing, or throat or tongue swelling.</li>
  <li>Stroke signs: face drooping, arm weak, speech slurred, sudden vision or balance loss.</li>
  <li>Passed out, or can't be woken up.</li>
  <li>Sudden confusion with fever, clammy skin, or a racing heart.</li>
  <li>Bleeding that won't stop with firm pressure.</li>
  <li>A seizure in someone who doesn't have them, or one lasting over 5 minutes.</li>
</ul><p class="sm"><b>Not sure? Call anyway.</b> Dispatchers would rather come and not be needed. Don't drive yourself.</p><div class="cta-row"><a class="btn sos" href="tel:911">Call 911</a></div></aside>`;
/* v78: mole photo checker. Photo stays on this device. Never says "it's fine". */
const MOLE_Q = [["a", "A: The two halves don't match"], ["b", "B: The edge is ragged, notched, or blurry"], ["c", "C: More than one color"], ["d", "D: Bigger than a pencil eraser (6 mm)"], ["e", "E: It's changed in size, shape, color, or height"], ["o", "It looks different from my other moles"], ["x", "It itches, bleeds, crusts, or won't heal"]];
let moleDraft = null; // { img, ans:{}, where }
S.moles ||= [];
function moleVerdict(ans) {
  const yes = MOLE_Q.filter(([k]) => ans[k] === "y").map(([k]) => k), uns = MOLE_Q.some(([k]) => ans[k] === "u");
  if (yes.includes("x") || yes.includes("e")) return ["soon", "Book a skin check in the next week or two.", "Changing, bleeding, or not healing are the strongest reasons to get it looked at. Tell them which boxes you checked."];
  if (yes.length) return ["book", "Worth a skin check. Book with a dermatologist or your primary doctor.", `You checked ${yes.map((k) => k === "o" ? "odd one out" : k.toUpperCase()).join(", ")}. Not an emergency. Don't let it slide past a few weeks.`];
  if (uns) return ["unsure", "Not sure is a fair answer. Ask someone to look, or book a check.", "Hard-to-see spots, like your back or scalp, are what a skin check is for."];
  return ["watch", "Nothing on the checklist. Keep watching it.", "That doesn't clear it. Recheck in a month, same light, coin next to it, and compare the photos."];
}
function moleTool() {
  S.moles ||= [];
  const d = moleDraft, done = d && MOLE_Q.every(([k]) => d.ans[k]), v = done ? moleVerdict(d.ans) : null;
  const past = S.moles.slice().reverse();
  return `<section class="mole-tool" id="mole-tool" aria-label="Check a mole photo">
    <h2>Check my mole photo</h2>
    <p class="muted sm">Take a photo with a coin or pencil eraser next to it, in good light. Then answer the checklist. The photo stays on this phone. Not medical advice, and not a diagnosis.</p>
    ${d ? `<div class="mole-pic"><img src="${d.img}" alt="Your mole photo"></div>
      <label class="fld"><span>Where is it? (optional)</span><input id="mole-where" type="text" maxlength="40" placeholder="Left forearm" value="${esc(d.where || "")}"></label>
      <ol class="mole-q">${MOLE_Q.map(([k, l]) => `<li><span>${esc(l)}</span><div class="mq-b" role="group" aria-label="${esc(l)}">${[["y", "Yes"], ["n", "No"], ["u", "Not sure"]].map(([a, t]) => `<button class="chip" data-mq="${k}" data-a="${a}" aria-pressed="${d.ans[k] === a}">${t}</button>`).join("")}</div></li>`).join("")}</ol>
      ${v ? `<div class="mole-v ${v[0]}" aria-live="polite"><p><b>${esc(v[1])}</b></p><p class="sm">${esc(v[2])}</p></div>` : `<p class="muted sm">${MOLE_Q.filter(([k]) => !d.ans[k]).length} left to answer.</p>`}
      <div class="cta-row">${v ? `<button class="btn primary" id="mole-save">Save to compare later</button>` : ""}<button class="btn ghost" id="mole-clear">Start over</button></div>
      <aside class="box dig"><p class="bx-h">Want a second look?</p><p class="sm">This opens Perplexity with the checklist filled in. Attach your photo there. It can describe the photo against ABCDE, but it can't clear a mole.</p>${askBtn(`I'm attaching a photo of a mole${d.where ? " on my " + d.where : ""}. Describe it against the ABCDE melanoma checklist (asymmetry, border, color, diameter, evolving) and say which points look concerning. My own answers: ${MOLE_Q.map(([k, l]) => l.split(":")[0].replace(/^It /, "") + "=" + ({ y: "yes", n: "no", u: "unsure" }[d.ans[k]] || "?")).join(", ")}. Don't diagnose. Tell me how soon to see a dermatologist.`, "Describe my photo on Perplexity")}</aside>`
    : `<label class="btn primary lg mole-pick"><input id="mole-file" type="file" accept="image/*" class="sr">Take or pick a photo</label>`}
    ${past.length ? `<h3>Saved checks</h3><p class="muted sm">Side by side makes changes easier to spot. That's the E.</p><ul class="mole-past">${past.map((x) => `<li><img src="${x.img}" alt="Mole photo from ${esc(new Date(x.at).toLocaleDateString())}"><div><b>${esc(x.where || "Mole")}</b><span class="muted sm">${esc(new Date(x.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }))}</span><span class="sm">${esc(moleVerdict(x.ans)[1])}</span><button class="linkish sm" data-mdel="${x.at}">Delete</button></div></li>`).join("")}</ul>` : ""}
  </section>`;
}
function moleRedraw() { const el = $("#mole-tool"); if (!el) return; el.outerHTML = moleTool(); bMole($("#main")); }
// Mutual aid tools (v132): a help-message builder and a people map. Everything stays on this phone.
const AID_H = [["ride", "Rides", "a ride to an appointment", "a ride"], ["meal", "Meals", "a meal or some groceries", "dropping off a meal or groceries"], ["errand", "Errands", "a quick pickup or drop-off", "an errand while I'm out"], ["talk", "Talking", "a phone call or a short visit", "a call or a visit"], ["chore", "Chores", "a chore at my place", "a chore at your place"], ["pet", "Pets", "help with my pet", "pet care"], ["paper", "Money and paperwork", "sorting out a bill or form", "a bill or form"], ["tech", "Tech", "a tech problem", "a tech problem"], ["sos", "Emergencies", "being on call for me", "being on call for you"]];
const AID_W = [["today", "Today", "today"], ["week", "This week", "this week"], ["soon", "Whenever", "sometime soon"]];
let aidD = { mode: "ask", what: "ride", when: "week", out: true }, aidAdd = { n: "", h: [], in: false };
function aidMsg() {
  const h = AID_H.find((x) => x[0] === aidD.what) || AID_H[0], w = AID_W.find((x) => x[0] === aidD.when)[2];
  return aidD.mode === "offer" ? `Hey, I could help with ${h[3]} ${w}. Want me to? No pressure either way.` : `Hey, could you help me with ${h[2]} ${w}?${aidD.out ? " Totally fine if not." : ""}`;
}
function aidBuilder() {
  const pod = S.pod || [], who = pod.filter((p) => p.h.includes(aidD.what)).map((p) => p.n);
  const chip = (attr, k, l, on) => `<button type="button" class="chip" data-${attr}="${k}" aria-pressed="${on}">${esc(l)}</button>`;
  return `<section class="aid-tool" id="aid-b" aria-label="Help message builder"><h2>Write the text for me</h2>
    <p class="muted sm">Pick a few things and it writes a short message. Nothing is sent until you send it.</p>
    <div class="chips" role="group" aria-label="Ask or offer">${chip("aidm", "ask", "I'm asking", aidD.mode === "ask")}${chip("aidm", "offer", "I'm offering", aidD.mode === "offer")}</div>
    <div class="fld"><span>For</span><div class="chips" role="group" aria-label="What kind of help">${AID_H.map(([k, l]) => chip("aidw", k, l, aidD.what === k)).join("")}</div></div>
    <div class="fld"><span>When</span><div class="chips" role="group" aria-label="When">${AID_W.map(([k, l]) => chip("aidt", k, l, aidD.when === k)).join("")}</div></div>
    ${aidD.mode === "ask" ? `<label class="aid-out"><input type="checkbox" id="aid-out" ${aidD.out ? "checked" : ""}> Add "Totally fine if not."</label>` : ""}
    <p class="aid-msg" id="aid-msg" aria-live="polite">${esc(aidMsg())}</p>
    ${who.length ? `<p class="sm">On your people map for ${esc(AID_H.find((x) => x[0] === aidD.what)[1].toLowerCase())}: <b>${esc(who.join(", "))}</b></p>` : `<p class="muted sm">Tip: add people in Map Your People, and it'll show who's good for this.</p>`}
    <div class="cta-row"><button type="button" class="btn primary" id="aid-share">Send it</button><button type="button" class="btn ghost" id="aid-copy">Copy</button></div></section>`;
}
function aidMap() {
  const pod = S.pod || [], inner = pod.filter((p) => p.in), outer = pod.filter((p) => !p.in);
  const row = (p, i) => `<li><div><b>${esc(p.n)}</b><span class="muted sm">${p.h.length ? esc(p.h.map((k) => AID_H.find((x) => x[0] === k)?.[1]).filter(Boolean).join(", ")) : "Not sure yet"}</span></div><button type="button" class="btn ghost sm" data-aidrm="${i}" aria-label="Remove ${esc(p.n)}">Remove</button></li>`;
  const list = (L, h, empty) => `<h3>${h}</h3>${L.length ? `<ul class="aid-pod">${L.map((p) => row(p, pod.indexOf(p))).join("")}</ul>` : `<p class="muted sm">${empty}</p>`}`;
  return `<section class="aid-tool" id="aid-map" aria-label="Your people map"><h2>Your people map</h2>
    <p class="muted sm">Names stay on this phone. Add as many or as few as you like.</p>
    ${list(inner, "Inner ring: I'd call them in a crisis", "Empty for now. One person is a great start.")}
    ${list(outer, "Outer ring: good for one kind of help", "Neighbors, cousins, the friend with a truck.")}
    <div class="aid-add"><label class="fld"><span>Add someone</span><input id="aid-n" type="text" maxlength="30" placeholder="First name or nickname" value="${esc(aidAdd.n)}"></label>
      <div class="fld"><span>Good for</span><div class="chips" role="group" aria-label="Good for">${AID_H.map(([k, l]) => `<button type="button" class="chip" data-aidh="${k}" aria-pressed="${aidAdd.h.includes(k)}">${esc(l)}</button>`).join("")}</div></div>
      <label class="aid-out"><input type="checkbox" id="aid-in" ${aidAdd.in ? "checked" : ""}> I'd call them in a crisis</label>
      <div class="cta-row"><button type="button" class="btn primary" id="aid-addb">Add to my map</button></div></div></section>`;
}
function aidRedraw(m) { const b = $("#aid-b", m), p = $("#aid-map", m); if (b) b.outerHTML = aidBuilder(); if (p) p.outerHTML = aidMap(); bAid(m); }
function bAid(m) {
  $$("[data-aidm]", m).forEach((b) => b.onclick = () => { aidD.mode = b.dataset.aidm; aidRedraw(m); });
  $$("[data-aidw]", m).forEach((b) => b.onclick = () => { aidD.what = b.dataset.aidw; aidRedraw(m); });
  $$("[data-aidt]", m).forEach((b) => b.onclick = () => { aidD.when = b.dataset.aidt; aidRedraw(m); });
  const o = $("#aid-out", m); if (o) o.onchange = () => { aidD.out = o.checked; aidRedraw(m); };
  const sh = $("#aid-share", m); if (sh) sh.onclick = async () => { const t = aidMsg(); if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e && e.name === "AbortError") return; } } try { await navigator.clipboard.writeText(t); toast("Copied. Paste it into a text."); } catch (e) { toast("Couldn't copy. Long-press the message to copy it."); } };
  const cp = $("#aid-copy", m); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(aidMsg()); toast("Copied. Paste it into a text."); } catch (e) { toast("Couldn't copy. Long-press the message to copy it."); } };
  const n = $("#aid-n", m); if (n) n.oninput = () => { aidAdd.n = n.value; };
  $$("[data-aidh]", m).forEach((b) => b.onclick = () => { const k = b.dataset.aidh; aidAdd.h = aidAdd.h.includes(k) ? aidAdd.h.filter((x) => x !== k) : [...aidAdd.h, k]; b.setAttribute("aria-pressed", String(aidAdd.h.includes(k))); });
  const ib = $("#aid-in", m); if (ib) ib.onchange = () => { aidAdd.in = ib.checked; };
  const ad = $("#aid-addb", m); if (ad) ad.onclick = () => { const nm = (aidAdd.n || "").trim().slice(0, 30); if (!nm) { toast("Add a name first."); $("#aid-n", m)?.focus(); return; }
    S.pod ||= []; if (S.pod.length >= 40) { toast("That's a full map. Remove someone first."); return; }
    S.pod.push({ n: nm, h: aidAdd.h.filter((k) => AID_H.some((x) => x[0] === k)), in: !!aidAdd.in }); save(); aidAdd = { n: "", h: [], in: false }; aidRedraw(m); toast(`${nm} added.`); };
  $$("[data-aidrm]", m).forEach((b) => b.onclick = () => { const i = +b.dataset.aidrm, p = S.pod[i]; if (!p) return; S.pod.splice(i, 1); save(); aidRedraw(m); toast(`${p.n} removed.`, () => { S.pod.splice(i, 0, p); save(); aidRedraw(m); }); });
}
if (/[?&]qa\b/.test(location.search)) window.__aid = { S: () => S, GRPS: () => GRPS, ver: () => APP_VER, done: (id) => complete(S.tasks.find((t) => t.id === id)) };
function bMole(m) {
  const f = $("#mole-file", m);
  if (f) f.onchange = () => { const file = f.files && f.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, 480 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      moleDraft = { img: c.toDataURL("image/jpeg", 0.72), ans: {}, where: "" }; moleRedraw(); };
    img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't read that photo. Try another."); };
    img.src = url; };
  const w = $("#mole-where", m); if (w) w.oninput = () => { moleDraft.where = w.value.trim(); };
  $$("[data-mq]", m).forEach((b) => b.onclick = () => { moleDraft.ans[b.dataset.mq] = b.dataset.a; const y = window.scrollY; moleRedraw(); window.scrollTo({ top: y }); });
  const sv = $("#mole-save", m); if (sv) sv.onclick = () => { S.moles.push({ at: Date.now(), img: moleDraft.img, ans: { ...moleDraft.ans }, where: moleDraft.where || "" }); S.moles = S.moles.slice(-8); moleDraft = null;
    save(); toast("Saved. Recheck in a month."); moleRedraw(); };
  const cl = $("#mole-clear", m); if (cl) cl.onclick = () => { moleDraft = null; moleRedraw(); };
  $$("[data-mdel]", m).forEach((b) => b.onclick = () => { if (!confirm("Delete this saved check?")) return; S.moles = S.moles.filter((x) => String(x.at) !== b.dataset.mdel); save(); moleRedraw(); });
}
function vGuide() {
  const g = GUIDES.find((x) => x.id === guideId) || GUIDES[0], n = GUIDES.indexOf(g) + 1;
  const ctx = S.sitrep ? " My situation: " + readLine(S.sitrep) + (S.sitrep.note ? " " + S.sitrep.note : "") : "";
  return `<article class="guide ${URGENT(g) ? "sos" : ""}">${URGENT(g) && !["trapped", "water", "lost"].includes(g.id) ? SOS_BANNER : ""}
    <div class="g-toprow"><button class="btn ghost sm" id="g-back">← ${guideFrom === "health" ? "Health" : guideFrom === "pf" ? "Pain finder" : guideFrom === "sf" ? "Back to my plan" : guideFrom === "nf" ? "Nerve and skin check" : guideFrom === "brief" ? "Your plan" : guideFrom === "sitrep" ? "Back" : guideFrom === "list" ? "My list" : guideFrom === "dates" ? "Dates" : guideFrom === "money" ? "Money" : guideFrom === "gset" && gSet ? esc((gSet.name || "Collection").slice(0, 28)) : "All guides"}</button><button class="btn ghost sm share" id="g-share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share this guide</button></div>
    <p class="eyebrow">Field guide ${String(n).padStart(2, "0")} · ${esc(g.short)}</p>
    <h1>${esc(g.title)}</h1>
    <p class="voice big">"${esc(g.voice)}"</p>
    <p class="meta">${fmtMins(g.mins)} · ${EFF[g.e - 1][1]} effort${lastRun(g.id) ? ` · Your last run: ${fmtSecs(lastRun(g.id).total)}` : ""}</p>
    <figure class="plate">
      <img src="img/g-${g.id}.webp" alt="Illustrated plate for ${esc(g.title)} with numbered callouts 1 to 4">
      <figcaption><ol class="legend">${g.callouts.map((c) => `<li>${esc(c)}</li>`).join("")}</ol></figcaption>
    </figure>
    <div class="cta-row">${g.id === "socguide" ? `<button class="btn primary lg" data-soc>Open Pocket Socrates</button>` : ""}${g.id === "stim" ? `<button class="btn primary lg" data-clk>Open the stim clicker</button>` : ""}${TOY_BR.has(g.id) ? `<a class="btn primary lg" href="#breathe" data-clk="breathe">Breathe with me</a>` : ""}${TOY_G.has(g.id) || TOY_BR.has(g.id) ? `</div>${toyRow(g.id === "stim" ? "All three toys" : "Something for your hands")}<div class="cta-row">` : ""}${g.bud ? `<button class="btn primary lg" data-gbud="${esc(g.bud[1])}">${esc(g.bud[0])}</button>` : ""}${GUIDE_FIT[g.id] ? `<button class="btn ghost lg" ${GUIDE_FIT[g.id][1] ? `data-fit="${GUIDE_FIT[g.id][1]}"` : "data-fitplan"}>${esc(GUIDE_FIT[g.id][0])}</button>` : ""}<button class="btn ${g.id === "socguide" || g.id === "stim" || g.bud ? "ghost" : "primary"} lg" id="g-steps">Step by step</button><button class="btn ghost lg" data-gstart="${g.id}">Start ${fmtMins(g.mins)} timer</button><button class="btn ghost lg" id="g-add">Add to my list</button></div>
    ${g.grp === "isit" ? CALL911 : ""}${g.id === "isitmole" ? moleTool() : ""}${g.id === "aidask" || g.id === "aidoffer" ? (aidD.mode = g.id === "aidoffer" ? "offer" : "ask", aidBuilder()) : ""}${g.id === "aidpod" ? aidMap() : ""}
    ${RT.guideBox(g.id)}
    <div class="wt-h"><h2>Walkthrough</h2>${TTS ? `<button class="btn ghost sm st-say" id="g-say" aria-pressed="false">${SAY_ICON}<span>Read aloud</span></button>` : ""}</div>
    <ol class="steps big">${g.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
    <aside class="box tip"><p class="bx-h">Shortcut</p><p>${esc(g.cheese)}</p></aside>
    <aside class="box warn"><p class="bx-h">Don't</p><ul>${g.avoid.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></aside>
    <h2>Sources</h2>
    <ul class="srcs">${g.sources.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join("")}</ul>
    <aside class="box dig"><p class="bx-h">Dig deeper</p><p>Opens a Perplexity search with this guide and your check-in already filled in.</p>${askBtn(`${g.title}: ${g.short}.${ctx} What else should I know? Short steps, cite sources.`, "Dig deeper on Perplexity")}</aside>
    ${URGENT(g) || g.id === "support" ? `<p class="muted fine">Field guides are a memory aid, not training or medical advice. A CPR or Stop the Bleed class is the real upgrade.</p>` : ""}
  </article>`;
}
function bGuide(m) {
  bindGuideLinks(m);
  if ($("#mole-tool", m)) bMole(m);
  if ($("#aid-b", m) || $("#aid-map", m)) bAid(m);
  $("#g-back", m).onclick = () => go(["brief", "sitrep", "list", "dates", "money", "health", "pf", "sf", "nf"].includes(guideFrom) || (guideFrom === "gset" && gSet) ? guideFrom : "guides");
  const g = GUIDES.find((x) => x.id === guideId) || GUIDES[0];
  $("#g-share", m).onclick = () => shareLink(`Next Move: ${g.title}`, `${g.title}. Quick steps with a picture, from Next Move. Works offline.`, `${SHARE_URL}#g=${g.id}`);
  $("#g-steps", m).onclick = () => openSteps(g);
  $$("[data-gbud]", m).forEach((b) => b.onclick = () => { const a = b.dataset.gbud; go("money"); if (a !== "open") setTimeout(() => bAct(a), 60); });
  const gs = $("#g-say", m);
  if (gs) gs.onclick = () => {
    if (gs.getAttribute("aria-pressed") === "true") { hush(); return; }
    const parts = [g.title + ".", ...g.steps.map((x, i) => `Step ${i + 1}. ${x}`), "Shortcut. " + g.cheese];
    sayAll(parts, gs);
  };
  $("#g-add", m).onclick = (e) => {
    const cat = { pain: "medical", meds: "medical", fatigue: "selfcare", anxious: "selfcare", sleep: "selfcare", hungry: "selfcare", lonely: "social", money: "money", inbox: "work", deadline: "work", study: "work", call: "errands", waiting: "errands", bored: "fun", mess: "home", maint: "home", leak: "home", power: "home", gokit: "home", lostwallet: "money", scam: "money", carbreak: "errands", budget: "money", credit: "money", medbill: "money", complaint: "errands", jump: "errands", flat: "errands", toilet: "home", lease: "home", water: "home", hardtalk: "social", apology: "social", listen: "social", support: "social", boundary: "selfcare" }[g.id] || (g.grp === "money" || g.grp === "paper" ? "money" : g.grp === "meds" ? "medical" : g.grp === "make" ? "fun" : g.grp === "tech" ? "home" : "selfcare");
    S.tasks.push(newTask({ title: g.title, cat, mins: MINS.find((x) => x >= g.mins) || 120, eff: g.e, imp: 2, notes: g.steps.join("\n"), photo: { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75, guide: g.id }));
    S.started = true; save(); e.target.textContent = "On your list"; e.target.disabled = true; toast("Added, steps and all.");
  };
}

/* Task card */
function card(r, label = "Your next move") {
  const t = r.t, steps = (t.notes || "").split("\n").map((s) => s.trim()).filter(Boolean);
  const nag = (t.skips || 0) >= 3 ? `<div class="nag"><b>You've passed on this ${t.skips} times.</b> Make it smaller, snooze it, or delete it. All fine answers. <button class="linkish" data-act="edit" data-id="${t.id}">Edit it</button></div>` : "";
  return `<article class="next" aria-live="polite" aria-labelledby="nx-t">
    <div class="next-h"><p class="eyebrow">${esc(label)}</p>${catChip(t.cat)}</div>
    <h1 id="nx-t">${esc(t.title)}</h1>
    <p class="meta">${[dueLabel(t.due, t.at), (stats(t).avg ? "Usually " : "") + fmtMins(effMins(t)), EFF[t.eff - 1][1] + " effort", t.rep ? "Repeats" : ""].filter(Boolean).map(esc).join(" · ")}</p>
    ${nag}
    <div class="next-grid ${t.photo ? "" : "nophoto"}">
      ${t.photo ? `<div class="next-photo">${annoHTML(t, { btn: true })}${gOf(t) ? `<button class="btn ghost sm" data-guide="${t.guide}">Open the full guide</button>` : ""}</div>` : gOf(t) ? `<div class="next-photo"><button class="btn ghost sm" data-guide="${t.guide}">Open the full guide</button></div>` : ""}
      <div class="next-side">
        ${steps.length ? `<h2>Steps</h2><ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
        <h2>Why this one</h2>
        <ul class="why">${r.why.map((w) => `<li class="${w.up ? "up" : "down"}">${esc(w.txt)}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="acts">
      <button class="btn primary lg" data-act="start" data-id="${t.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>${t.toy ? "Open a toy" : `Start (${fmtMins(effMins(t))} timer)`}</button>
      <button class="btn good lg" data-act="done" data-id="${t.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-11"/></svg>Done</button>
      <button class="btn ghost lg" data-act="skip" data-id="${t.id}">Not this one</button>
      <button class="btn ghost lg" data-act="snooze" data-id="${t.id}" aria-expanded="${snoozeOpen}">Snooze</button>
      <button class="btn ghost lg" data-act="remind" data-id="${t.id}">Remind me</button>
    </div>
    <div class="snooze" ${snoozeOpen ? "" : "hidden"}>
      <button class="btn ghost sm" data-sn="rest" data-id="${t.id}">Not today</button>
      <span class="lbl">Snooze until</span>
      <button class="btn ghost sm" data-sn="hour" data-id="${t.id}">1 hour</button>
      <button class="btn ghost sm" data-sn="tonight" data-id="${t.id}">Tonight</button>
      <button class="btn ghost sm" data-sn="tomorrow" data-id="${t.id}">Tomorrow</button>
      <button class="btn ghost sm" data-sn="week" data-id="${t.id}">Next week</button>
    </div>
  </article>`;
}
function after(list) {
  if (!list.length) return "";
  return `<section class="after"><h2>After that</h2><ol class="rank">${list.map((r) => `<li class="${r.fits ? "" : "nofit"}">
    <button class="row" data-act="edit" data-id="${r.t.id}"><span class="r-t">${esc(r.t.title)}</span><span class="r-m">${catChip(r.t.cat)}<span>${esc([dueLabel(r.t.due, r.t.at), fmtMins(r.t.mins)].filter(Boolean).join(" · "))}</span>${r.fits ? "" : `<span class="tag">${r.why.find((w) => !w.up && w.k !== "cat")?.txt.split(",")[0] || "Not now"}</span>`}</span></button></li>`).join("")}</ol>
    <p class="muted sm">Ranked by due date, importance, how long it's waited, and whether it fits your time and energy. <button class="linkish" data-go="more">How it decides</button></p></section>`;
}
function bindActs(m) {
  const find = (id) => S.tasks.find((t) => t.id === id);
  $$("[data-act]", m).forEach((b) => b.onclick = () => {
    const t = find(b.dataset.id), a = b.dataset.act;
    if (a === "add") openEditor();
    if (a === "cal") openCal();
    else if (a === "edit") openEditor(t);
    else if (a === "done") complete(t);
    else if (a === "skip") skip(t);
    else if (a === "start" && t.fit) openFitAt(t.fit === "plan" ? { plan: true, cat: "" } : t.fit === "check" ? { check: true } : t.fit === "week" ? { week: true } : { ex: t.fit.slice(3) });
    else if (a === "start" && t.toy) toyStart(t);
    else if (a === "start") openFocus(t);
    else if (a === "remind") openRemind(t);
    else if (a === "snooze") { snoozeOpen = !snoozeOpen; render(); }
      });
  $$("[data-sn]", m).forEach((b) => b.onclick = () => snooze(find(b.dataset.id), b.dataset.sn));
  $$("[data-go]", m).forEach((b) => b.onclick = () => go(b.dataset.go));
}

/* List */
let listCat = "all";
function vList() {
  const R0 = ranked({ ...S.ctx, cat: "any" }, false), rest = R0.filter((r) => repResting(r.t)).sort((a, b) => (a.t.due || "").localeCompare(b.t.due || "")), R = R0.filter((r) => !repResting(r.t));
  const shown = R.filter((r) => listCat === "all" || r.t.cat === listCat);
  const counts = {}; R.forEach((r) => counts[r.t.cat] = (counts[r.t.cat] || 0) + 1);
  const snoozed = S.tasks.filter((t) => !t.done && t.snooze && t.snooze > Date.now());
  const done = S.tasks.filter((t) => t.done).sort((a, b) => b.done - a.done);
  const doneToday = done.filter((t) => t.done >= today0()).length + S.tasks.filter((t) => !t.done && t.rep > 0 && (t.lastDone || 0) >= today0()).length;
  return `<section class="list-h">
      <div><h1>Your list</h1><p class="muted">${R.length} to do${doneToday ? ` · ${doneToday} done today` : ""}. Ranked for your last check-in.</p></div>
      <div class="cta-row"><button class="btn ghost" data-go-rt>Routines</button><button class="btn ghost" data-act="cal">From calendar</button><button class="btn primary" data-act="add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add task</button></div>
    </section>
    ${vTop3(true)}
    ${NMSH.card()}
    <div class="chips filt" role="group" aria-label="Filter by category">
      <button aria-pressed="${listCat === "all"}" data-lc="all">All <b>${R.length}</b></button>
      ${Object.entries(CATS).filter(([k]) => counts[k]).map(([k, v]) => `<button aria-pressed="${listCat === k}" data-lc="${k}" style="--cc:${v.color}"><i></i>${v.label} <b>${counts[k]}</b></button>`).join("")}
    </div>
    ${shown.length ? `<ol class="tasks">${shown.map((r, i) => taskRow(r.t, i + 1, r)).join("")}</ol>` : `<div class="empty sm"><p class="muted">Nothing here.</p><div class="cta-row"><button class="btn ghost" data-act="add">Add one</button></div></div>`}
    ${rest.length ? `<details class="grp" id="rep-rest"><summary>Done for now (${rest.length})</summary><p class="muted sm grp-n">Repeating tasks you finished. Each one comes back on its next date.</p><ol class="tasks">${rest.map((r) => taskRow(r.t, null, null, "resting")).join("")}</ol></details>` : ""}
    ${snoozed.length ? `<details class="grp"><summary>Snoozed (${snoozed.length})</summary><ol class="tasks">${snoozed.map((t) => taskRow(t, null, null, "snoozed")).join("")}</ol></details>` : ""}
    ${done.length ? `<details class="grp"><summary>Done (${done.length})</summary><ol class="tasks">${done.slice(0, 30).map((t) => taskRow(t, null, null, "done")).join("")}</ol><button class="btn ghost sm" id="clear-done">Clear done tasks</button></details>` : ""}`;
}
const gOf = (t) => (t.guide && GUIDES.find((x) => x.id === t.guide)) || null;
function taskRow(t, rank, r, state = "") {
  const st = stats(t);
  const meta = [state === "resting" ? ((t.lastDone || 0) >= today0() ? "Done today · back " : "Back ") + whenLabel(t.due, t.at) : dueLabel(t.due, t.at), (st.avg ? "Usually " : "") + fmtMins(effMins(t)), t.where && t.where !== "any" ? WHERE.find((w) => w[0] === t.where)[1] : "", st.done ? `Done ${st.done}×` : "", t.imp === 3 ? "High importance" : "", t.rep === 1 && t.dow?.length ? RT.daysTxt(t.dow) : t.rep ? "Repeats" : "", RT.listTag(t)].filter(Boolean);
  const overdue = dueDays(t.due) != null && dueDays(t.due) < 0 && !t.done;
  return `<li class="task ${state} ${overdue ? "overdue" : ""}">
    ${state === "resting" ? `<button class="chk on" data-repundo="${t.id}" aria-label="Undo: mark ${esc(t.title)} not done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`
      : state === "done" ? `<button class="chk on" data-undone="${t.id}" aria-label="Mark ${esc(t.title)} not done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`
      : `<button class="chk" data-done="${t.id}" aria-label="Mark ${esc(t.title)} done"><svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-11"/></svg></button>`}
    <button class="task-b" data-act="edit" data-id="${t.id}">
      <span class="task-t">${rank ? `<span class="rk">${rank}</span>` : ""}${esc(t.title)}</span>
      <span class="task-m">${catChip(t.cat)}${meta.map((x) => `<span>${esc(x)}</span>`).join("")}${state === "snoozed" ? `<span>Back ${esc(new Date(t.snooze).toLocaleString(undefined, { weekday: "short", hour: "numeric" }))}</span>` : ""}${r && !r.fits ? `<span class="tag">${r.later ? "Not yet" : "Doesn't fit now"}</span>` : ""}</span>
    </button>
    ${gOf(t) ? `<button class="g-link" data-guide="${t.guide}" aria-label="Open the guide: ${esc(gOf(t).title)}">${t.photo ? `<span class="thumb">${annoHTML(t, { cls: "sm" })}</span>` : `<span class="g-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M9 4v12"/></svg></span>`}<span class="g-lt">Open guide</span></button>`
      : t.photo ? `<div class="thumb" aria-hidden="true">${annoHTML(t, { cls: "sm" })}</div>` : ""}
    ${state === "snoozed" ? `<button class="btn ghost sm" data-unsnooze="${t.id}">Wake up</button>` : ""}
    ${state === "done" ? `<button class="btn ghost sm" data-again="${t.id}">Do again</button>` : ""}
  </li>`;
}
function bList(m) {
  const dm3 = $("#t3-demo", m); if (dm3) dm3.onclick = () => { loadDemo(); save(); render(); toast("Example tasks added."); };
  bindActs(m); bindGuideLinks(m);
  $$("[data-lc]", m).forEach((b) => b.onclick = () => { listCat = b.dataset.lc; render(); });
  $$("[data-done]", m).forEach((b) => b.onclick = () => complete(S.tasks.find((t) => t.id === b.dataset.done)));
  $$("[data-undone]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.undone); t.done = null; save(); render(); });
  $$("[data-again]", m).forEach((b) => b.onclick = () => {
    const o = S.tasks.find((x) => x.id === b.dataset.again);
    const t = newTask({ ...JSON.parse(JSON.stringify(o)), id: uid(), created: Date.now(), done: null, snooze: null, skips: 0, due: null });
    if (o.photo?.kind === "idb") t.photo = { ...o.photo };
    S.tasks.push(t); o.again = true; save(); render(); toast(`Back on your list. ${stats(t).avg ? `Usually takes you ${fmtMins(stats(t).avg)}.` : ""}`);
  });
  $$("[data-repundo]", m).forEach((b) => b.onclick = () => {
    const t = S.tasks.find((x) => x.id === b.dataset.repundo); if (!t) return;
    const L = t.log || [], i = L.map((x) => x.a).lastIndexOf("done"); if (i >= 0) L.splice(i, 1);
    t.due = isoOff(0); t.lastDone = [...L].reverse().find((x) => x.a === "done")?.at || 0;
    save(); render(); toast("Back on your list for today.");
  });
  $$("[data-unsnooze]", m).forEach((b) => b.onclick = () => { const t = S.tasks.find((x) => x.id === b.dataset.unsnooze); t.snooze = null; save(); render(); });
  const cd = $("#clear-done", m);
  if (cd) cd.onclick = async () => { if (await confirmBox("Clear all done tasks? Repeating tasks aren't affected.", "Clear")) { const gone = S.tasks.filter((t) => t.done); gone.forEach((t) => t.photo?.kind === "idb" && photos.del(t.photo.key)); S.tasks = S.tasks.filter((t) => !t.done); save(); render(); } };
}

/* More */
function vMore() {
  return `<section class="more">
    <h1>Settings and backup</h1>
    <div class="share-box"><div><h2>Share Next Move</h2><p class="muted sm">Sends the link only. Your tasks stay on your phone.</p></div><button class="btn primary" id="m-share"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/></svg>Share the app</button></div>
    <h1>Works offline</h1>
    <div class="off-box" id="m-off">${offStatus()}</div>
    <h2>How it decides</h2>
    <p class="muted">Your check-in sets your time, energy, and location. Every task gets points. The highest-scoring task that fits wins. If you're in rough shape (bad body day, low energy, anxious, overwhelmed), the matching field guide goes first.</p>
    <table class="pts"><caption class="sr">Scoring</caption><thead><tr><th scope="col">What</th><th scope="col">Effect</th></tr></thead><tbody>
      <tr><td>Overdue</td><td><b class="plus">+40 to +60</b> more the longer it's late</td></tr>
      <tr><td>Due today / tomorrow</td><td><b class="plus">+36</b> / <b class="plus">+30</b></td></tr>
      <tr><td>Due this week</td><td><b class="plus">+7 to +25</b></td></tr>
      <tr><td>Importance high / medium</td><td><b class="plus">+24</b> / <b class="plus">+12</b></td></tr>
      <tr><td>Time on the list</td><td><b class="plus">+1.2 per day</b>, max +15. Old stuff floats up.</td></tr>
      <tr><td>Quick win (15 min or less)</td><td><b class="plus">+8</b></td></tr>
      <tr><td>Easy task on a low-energy day</td><td><b class="plus">+6</b></td></tr>
      <tr><td>Longer than the time you have</td><td><b class="minus">−45</b>, and it won't be picked</td></tr>
      <tr><td>Harder than your energy</td><td><b class="minus">−18 per level</b>, and it won't be picked</td></tr>
      <tr><td>Can't be done where you are</td><td>Won't be picked. Set "Where" on a task.</td></tr>
      <tr><td>Not its time of day</td><td>Won't be picked. Set "Best time" on a task. Repeating tasks with a set time wait until 90 minutes before it. Shown under Top 3 as "Later".</td></tr>
      <tr><td>Auto care</td><td>Check-in adds care tasks (high importance, due today). A better check-in clears them.</td></tr>
      <tr><td>Your real times</td><td>Finish with the timer and it learns how long things take you, then uses that.</td></tr>
    </tbody></table>
    <p class="muted sm">Every Done, pass, and snooze is logged on the task. Finished tasks stay under Done with a "Do again" button that keeps their history. "Not this one" sends a task to the back until you reload. Pass on it three times and it'll ask if it needs to be smaller. Repeating tasks come back on schedule when you finish them.</p>

    ${meBox()}
    ${lookBox()}
    ${tsBox()}
    ${CARE.settings()}

    <h2>Photos with arrows</h2>
    <p class="muted">Open any task, add a photo, then tap <b>Mark up photo</b>. Arrow: drag tail to tip. Circle and Box: drag across. Step #: tap. Label: type, then tap. Good for "which filter," "which bottle," "which breaker."</p>

    <h2>Your data</h2>
    <p class="muted">Saved on this device only. No account. Two exceptions: if you turn on heat warnings, your town's map coordinates go to a weather service, and if you use a shared list, that one list is stored online so the people you invite can see it. Back up if you switch phones or clear your browser. The backup file has everything: tasks, trackers, settings, photos, and your Bubble Crawl game. For just the game, use Bag > Game save code inside Bubble Crawl.</p>
    <p class="keep-line muted sm" id="m-keep">${keepLine()}</p>
    <p class="bak-line">Last backup: <b>${esc(bakAgo())}</b></p>
    <label class="bak-tog"><input type="checkbox" id="m-bak-on" ${S.bak.on ? "checked" : ""}> Remind me to back up once a month</label>
    <div class="cta-row">
      <button class="btn ghost" id="m-export" data-bak="now">Download backup</button>
      <a class="btn ghost" id="m-bak-cal" target="_blank" rel="noopener">Monthly backup on my calendar</a>
      <label class="btn ghost"><input type="file" accept="application/json,.json" id="m-import" hidden>Restore backup</label>
      <button class="btn ghost" data-act="cal">Add from calendar</button>
      <a class="btn ghost" id="m-allcal" href="#" download="next-move-timed-tasks.ics">Timed tasks to my calendar</a>
      <button class="btn ghost" id="m-demo">Add example tasks</button>
      <button class="btn ghost danger" id="m-reset">Erase everything</button>
    </div>

    <h2>Terms</h2>
    <ul class="muted terms">
      <li><b>Not a substitute for help.</b> Guides are general information, not medical, legal, or financial advice. In danger, call 911. In a mental health crisis, call or text 988.</li>
      <li><b>As is.</b> Next Move is free and comes with no guarantees. Use your own judgment.</li>
      <li><b>Your stuff stays yours.</b> Tasks, notes, and check-ins are saved only on this device. Nothing is collected or sold. Heat warnings, if you turn them on, send only your town's coordinates to Open-Meteo for the forecast. A shared list, if you make or join one, is stored with Supabase so everyone with the invite link can see and edit it. Leave it anytime.</li>
      <li><b>Sharing is welcome.</b> Send people the link. Please don't copy, resell, or republish the app or its guides without permission.</li>
      <li><b>Outside links</b> go to other sites with their own rules.</li>
    </ul>
    <details class="muted fine"><summary>Sound credits</summary><p>Clicker sounds from Wikimedia Commons: wild turkey by Jonathon Jongsma via xeno-canto (<a href="https://commons.wikimedia.org/wiki/File:Meleagris_gallopavo_-_Wild_Turkey_XC136045.ogg" target="_blank" rel="noopener">CC BY-SA 3.0</a>); crickets by Rickjpelleg (<a href="https://commons.wikimedia.org/wiki/File:Cricket_Gryllus_bimaculatus_Chirps.oga" target="_blank" rel="noopener">CC BY-SA 4.0</a>); heartbeat by EmilyHopeS (<a href="https://commons.wikimedia.org/wiki/File:Laura%27s_heartbeat_after_exercise.wav" target="_blank" rel="noopener">CC BY-SA 4.0</a>); sea waves by Ganesh Mohan T (<a href="https://commons.wikimedia.org/wiki/File:Sea_waves.wav" target="_blank" rel="noopener">CC BY-SA 4.0</a>); bee by Spanac, Free Sounds Library (<a href="https://commons.wikimedia.org/wiki/File:Bee_buzzing_sound_(animal_noises).opus" target="_blank" rel="noopener">CC BY 3.0</a>); barred owl by the National Park Service, fireworks by stephan, party horn by Flo Sorg (public domain); sleigh bells by The Midnite Wolf and wind by Tvabutzku1234 (CC0). Clips were trimmed and leveled. Voice lines are synthesized speech; the other effects are generated in the app.</p></details>
    <p class="muted fine copy">&copy; 2026 Neoprastrism. Next Move. All rights reserved.</p>
  </section>`;
}
function bMore(m) {
  CARE.bind(m); bindMe(m); bindLook(m);
  $$("[data-act=\"cal\"]", m).forEach((b) => b.onclick = () => openCal());
  const msh = $("#m-share", m); if (msh) msh.onclick = () => shareLink("Next Move: a different kind of to-do list", `Next Move is a different kind of to-do list. It doesn't just hold your tasks. It picks the one you can actually do right now, based on your energy, time and where you are.\n\nRepeating chores, due dates, step-by-step notes, photos you can mark up, and calendar reminders. Plus ${GUIDES.length} quick field guides and emergency help for the bad days.\n\nFree. No account. Works offline. Your list stays on your phone.`, SHARE_URL);
  const sv = $("#m-save", m); if (sv) sv.onclick = () => { navigator.serviceWorker?.controller?.postMessage("save"); OFF.busy = true; $("#m-off").innerHTML = offStatus(); };
  const ins = $("#m-install", m); if (ins) ins.onclick = async () => { OFF.prompt.prompt(); await OFF.prompt.userChoice; OFF.prompt = null; $("#m-off").innerHTML = offStatus(); bMore(m); };
  bindBak(m);
  $$("[data-ts]", m).forEach((b) => b.onclick = () => { S.ts = +b.dataset.ts; save(); applyTs(); render(); });
  const ac = $("#m-allcal", m); if (ac) ac.onclick = () => { const n = allTimedIcs(ac); if (!n) { toast("No tasks with a due date and time of day yet."); return false; } toast(`${n} timed task${n === 1 ? "" : "s"} in the file. Open it to add them to your calendar.`); };
  const bo = $("#m-bak-on", m); bo.onchange = () => { S.bak.on = bo.checked; save(); toast(bo.checked ? "Monthly backup reminder on." : "Backup reminder off."); };
  bakCal($("#m-bak-cal", m));
  $("#m-import", m).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const d = JSON.parse(await f.text());
      if (!["next-move", "what-do-i-do-next"].includes(d.app) || !d.state?.tasks) throw 0;
      const bf = d.state.clk?.rpg?.best, bw = d.saved ? new Date(d.saved).toLocaleDateString() : "";
      if (!(await confirmBox(`Replace everything on this phone with this backup${bw ? ` from ${bw}` : ""}? It has ${d.state.tasks.length} task${d.state.tasks.length === 1 ? "" : "s"}${bf ? `, and your Bubble Crawl game (best floor ${bf})` : ""}.`, "Replace"))) return;
      S = d.state; dtFix(); clkFix(); S.cols ||= []; for (const [k, v] of Object.entries(d.photos || {})) await photos.set(k, v);
      S.bak ||= { last: 0, base: Date.now(), snooze: 0, on: true }; S.bak.last = Date.now(); save(); toast("Backup restored."); go("brief");
    } catch (_) { toast("That file isn't a backup from this app."); }
  };
  $("#m-demo", m).onclick = () => { loadDemo(); S.started = true; save(); toast("Examples added."); go("brief"); };
  $("#m-reset", m).onclick = async () => {
    if (!(await confirmBox("Erase every task and photo on this device? This can't be undone.", "Erase"))) return;
    for (const t of S.tasks) if (t.photo?.kind === "idb") await photos.del(t.photo.key);
    S = fresh(); save(); draftSR = null; go("sitrep");
  };
}

/* ---------- tasks ---------- */
function newTask(o) { return { id: uid(), title: "", cat: "home", due: null, at: null, rep: 0, mins: 15, imp: 2, eff: 1, notes: "", photo: null, ar: 0.75, anno: [], created: Date.now(), done: null, skips: 0, snooze: null, where: "any", log: [], ...o }; }
function loadDemo() {
  const A = "#FFB547", R = "#FF4D4D", W = "#FFFFFF";
  const ago = (d) => Date.now() - d * DAY;
  S.tasks.push(
    newTask({ title: "Refill the weekly pill organizer", where: "home", cat: "medical", due: isoOff(0), at: "20:00", rep: 7, mins: 10, imp: 3, eff: 1, created: ago(6), log: [{ a: "done", at: ago(14), mins: 7 }, { a: "done", at: ago(7), mins: 6 }],
      notes: "Fill the empty days first\nCount what's left in each bottle\nUnder a week left? Call in the refill",
      photo: { kind: "url", src: "img/pills.webp" }, ar: 0.75,
      anno: [{ t: "circle", x: .26, y: .62, rx: .075, ry: .14, c: A }, { t: "circle", x: .503, y: .62, rx: .075, ry: .14, c: A },
        { t: "arrow", x1: .36, y1: .88, x2: .29, y2: .79, c: A }, { t: "arrow", x1: .44, y1: .88, x2: .49, y2: .79, c: A },
        { t: "text", x: .27, y: .925, s: "Fill the empty days", c: A },
        { t: "arrow", x1: .66, y1: .43, x2: .49, y2: .3, c: R }, { t: "text", x: .6, y: .48, s: "Count what's left", c: R }] }),
    newTask({ title: "Swap the AC filter", where: "home", cat: "home", due: isoOff(1), rep: 90, mins: 10, imp: 2, eff: 1, created: ago(12),
      notes: "Slide the old filter straight out\nBuy the size printed on the frame\nNew one in, airflow arrow pointing up into the unit\nWrite the date on the frame",
      photo: { kind: "url", src: "img/hvac.webp" }, ar: 0.75,
      anno: [{ t: "box", x: .245, y: .655, w: .51, h: .105, c: A }, { t: "num", x: .205, y: .71, n: 1, c: A },
        { t: "arrow", x1: .37, y1: .885, x2: .455, y2: .765, c: R }, { t: "text", x: .12, y: .935, s: "Size is printed here", c: R },
        { t: "arrow", x1: .83, y1: .88, x2: .83, y2: .68, c: W }, { t: "text", x: .72, y: .935, s: "Airflow: up", c: W }] }),
    newTask({ title: "Clean the dryer lint screen", where: "home", cat: "home", mins: 5, imp: 2, eff: 1, created: ago(20),
      notes: "Pull the screen up out of the slot\nRoll the lint off with your fingers\nSlide it back until it seats",
      photo: { kind: "url", src: "img/dryer.webp" }, ar: 0.753,
      anno: [{ t: "circle", x: .5, y: .62, rx: .4, ry: .17, c: A }, { t: "arrow", x1: .5, y1: .9, x2: .5, y2: .81, c: A },
        { t: "text", x: .29, y: .945, s: "Peel lint off every load", c: A }, { t: "text", x: .03, y: .06, s: "Lint = fire risk", c: R }] }),
    newTask({ title: "Call to book the overdue dentist cleaning", cat: "medical", due: isoOff(-2), mins: 15, imp: 3, eff: 2, created: ago(15), notes: "Have the insurance card out\nAsk for a morning slot" }),
    newTask({ title: "Pay the electric bill", cat: "money", due: isoOff(3), rep: 30, mins: 10, imp: 3, eff: 1, created: ago(2) }),
    newTask({ title: "Text an old friend back", cat: "social", mins: 5, imp: 1, eff: 1, created: ago(9), notes: "A meme counts" }),
    newTask({ title: "Clear one garage shelf", where: "home", cat: "home", mins: 120, imp: 1, eff: 3, created: ago(30), notes: "Keep / donate / trash piles\nOne shelf only. Not the garage." }),
    newTask({ title: "Finish the chapter you started", cat: "fun", mins: 30, imp: 1, eff: 1, created: ago(4) })
  );
}

/* ---------- editor ---------- */
let E = null;
const ed = $("#editor");
function chipRadios(el, opts, val, onPick) {
  el.innerHTML = opts.map(([v, l, color]) => `<button type="button" role="radio" aria-checked="${v === val}" data-v="${v}" ${color ? `style="--cc:${color}"` : ""}>${color ? "<i></i>" : ""}${l}</button>`).join("");
  $$("button", el).forEach((b) => b.onclick = () => { $$("button", el).forEach((x) => x.setAttribute("aria-checked", x === b)); onPick(b.dataset.v); });
}
function edPhoto() {
  const slot = $("#f-photo");
  if (E.photo) {
    slot.innerHTML = annoHTML({ ...E, title: E.title || "task" });
    if (E.photo.kind === "data") $("img", slot).src = E.photo.data;
    hydrate(slot);
  } else slot.innerHTML = `<p class="muted sm">A photo with arrows on it is great for anything you'll forget how to do.</p>`;
  $("#f-mark").hidden = $("#f-unphoto").hidden = !E.photo;
  $("#f-file-lbl").textContent = E.photo ? "Replace photo" : "Add photo";
}
function fGuide() {
  const el = $("#f-guide"), g = gOf(E);
  el.hidden = !g; if (!g) return;
  el.innerHTML = `<button type="button" class="btn ghost sm" id="f-gopen">Open the guide: ${esc(g.title)}</button>`;
  $("#f-gopen").onclick = () => { ed.close(); guideFrom = view === "guide" ? guideFrom : view; guideId = g.id; go("guide"); };
}
function openEditor(t, pre) {
  E = t ? JSON.parse(JSON.stringify(t)) : newTask(pre || {});
  E._isNew = !t;
  $("#ed-title").textContent = t ? "Edit task" : "New task";
  $("#f-title").value = E.title; $("#f-due").value = E.due || ""; $("#f-at").value = E.at || ""; $("#f-rep").value = String(E.rep || 0); $("#f-notes").value = E.notes || "";
  chipRadios($("#f-cat"), Object.entries(CATS).map(([k, v]) => [k, v.label, v.color]), E.cat, (v) => { E.cat = v; titleSugg(); stepSugg(); });
  chipRadios($("#f-mins"), MINS.map((m) => [String(m), fmtMins(m)]), String(E.mins), (v) => E.mins = +v);
  chipRadios($("#f-imp"), IMP.map(([v, l]) => [String(v), l]), String(E.imp), (v) => E.imp = +v);
  chipRadios($("#f-eff"), EFF.map(([v, l]) => [String(v), l]), String(E.eff), (v) => E.eff = +v);
  chipRadios($("#f-where"), WHERE, E.where || "any", (v) => E.where = v);
  chipRadios($("#f-tod"), TOD, E.win ? "" : E.tod || "any", (v) => { E.tod = v === "any" ? null : v; E.win = null; });
  const st = stats(E), h = $("#f-hist");
  h.hidden = !(st.done || st.skips);
  h.textContent = [st.done ? `Done ${st.done} time${st.done > 1 ? "s" : ""}` : "", st.avg ? `usually takes you ${fmtMins(st.avg)}` : "", st.skips ? `passed on ${st.skips} time${st.skips > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · ").replace(/^./, (c) => c.toUpperCase()) + ".";
  $("#f-del").hidden = !t;
  fGuide();
  edPhoto(); titleSugg(); stepSugg(); dueSugg(); atSugg();
  ed.showModal();
  setTimeout(() => $("#f-title").focus(), 30);
}
$$("[data-close]").forEach((b) => b.onclick = () => b.closest("dialog").close());
$("#f-file").onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  try { const { data, ar } = await shrink(f); E.photo = { kind: "data", data }; E.ar = ar; E.anno = []; edPhoto(); }
  catch (_) { toast("Couldn't read that photo. Try a JPG or PNG."); }
  e.target.value = "";
};
$("#f-unphoto").onclick = () => { E.photo = null; E.anno = []; edPhoto(); };
$("#f-mark").onclick = () => openMarker();
$("#f-del").onclick = async () => {
  if (!(await confirmBox(`Delete "${E.title}"?`, "Delete"))) return;
  const t = S.tasks.find((x) => x.id === E.id);
  if (t?.photo?.kind === "idb") photos.del(t.photo.key);
  S.tasks = S.tasks.filter((x) => x.id !== E.id); save(); ed.close(); render(); toast("Deleted.");
};
$("#ed-form").onsubmit = async (e) => {
  e.preventDefault();
  const title = $("#f-title").value.trim();
  if (!title) { $("#f-title").focus(); return; }
  if (($("#f-due").value || null) !== E.due) delete E.dom;
  E.title = title; E.due = $("#f-due").value || null; E.at = $("#f-at").value || null;
  if (E.at && !E.due) E.due = nextAtDate(E.at); // a time with no date means the next time that clock comes around
  E.rep = +$("#f-rep").value; if (E.rep !== 1) delete E.dow; E.notes = $("#f-notes").value.trim();
  if (E.photo?.kind === "data") { const key = "p_" + E.id; await photos.set(key, E.photo.data); E.photo = { kind: "idb", key }; }
  const isNew = E._isNew; delete E._isNew;
  const i = S.tasks.findIndex((x) => x.id === E.id);
  if (i >= 0) S.tasks[i] = E; else S.tasks.push(E);
  S.started = true; save(); ed.close(); render(); toast(isNew ? "Added." : "Saved.");
};
function shrink(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      c.getContext("2d").drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      try { res({ data: c.toDataURL("image/jpeg", 0.8), ar: h / w }); }
      catch (_) { const fr = new FileReader(); fr.onload = () => res({ data: fr.result, ar: h / w }); fr.onerror = rej; fr.readAsDataURL(file); }
    };
    img.onerror = rej; img.src = url;
  });
}

/* ---------- markup ---------- */
const mk = $("#marker");
let tool = "arrow", color = "#FFB547", draft = null, work = [];
const HINTS = { arrow: "Drag from where the arrow starts to what it points at.", circle: "Drag across the thing you want circled.", box: "Drag from one corner to the other.", num: "Tap to drop the next step number.", text: "Type the label above, then tap where it goes." };
function openMarker() {
  work = JSON.parse(JSON.stringify(E.anno || []));
  drawMarker(); mk.showModal();
}
function drawMarker() {
  const host = $("#mk-anno"), ar = E.ar || 0.75;
  host.style.aspectRatio = 1 / ar;
  const src = E.photo.kind === "data" ? E.photo.data : E.photo.kind === "url" ? E.photo.src : null;
  if (!host.dataset.ready || host.dataset.src !== (src || E.photo.key)) {
    host.innerHTML = `<img alt="Photo being marked up"><svg viewBox="0 0 1000 ${1000 * ar}" preserveAspectRatio="none"></svg>`;
    host.dataset.ready = 1; host.dataset.src = src || E.photo.key;
    if (src) $("img", host).src = src; else photos.get(E.photo.key).then((v) => v && ($("img", host).src = v));
    bindDraw($("svg", host));
  }
  $("svg", host).setAttribute("viewBox", `0 0 1000 ${1000 * ar}`);
  $("svg", host).innerHTML = [...work, ...(draft ? [draft] : [])].map((a) => shapeSVG(a, ar)).join("");
  $("#mk-undo").disabled = !work.length; $("#mk-clear").disabled = !work.length;
}
function bindDraw(svg) {
  const pt = (e) => { const r = svg.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  let start = null;
  svg.onpointerdown = (e) => {
    e.preventDefault(); const [x, y] = pt(e);
    if (tool === "num") { work.push({ t: "num", x, y, n: work.filter((a) => a.t === "num").length + 1, c: color }); drawMarker(); return; }
    if (tool === "text") { const s = $("#mk-text").value.trim(); if (!s) { toast("Type the label first."); $("#mk-text").focus(); return; } work.push({ t: "text", x, y, s, c: color }); $("#mk-text").value = ""; drawMarker(); return; }
    start = [x, y]; svg.setPointerCapture(e.pointerId);
  };
  svg.onpointermove = (e) => {
    if (!start) return; const [x, y] = pt(e), [sx, sy] = start;
    if (tool === "arrow") draft = { t: "arrow", x1: sx, y1: sy, x2: x, y2: y, c: color };
    else if (tool === "circle") draft = { t: "circle", x: (sx + x) / 2, y: (sy + y) / 2, rx: Math.abs(x - sx) / 2, ry: Math.abs(y - sy) / 2, c: color };
    else draft = { t: "box", x: Math.min(sx, x), y: Math.min(sy, y), w: Math.abs(x - sx), h: Math.abs(y - sy), c: color };
    drawMarker();
  };
  svg.onpointerup = svg.onpointercancel = () => {
    if (draft) { const big = draft.t === "arrow" ? Math.hypot(draft.x2 - draft.x1, draft.y2 - draft.y1) > 0.03 : (draft.rx ?? draft.w) > 0.01; if (big) work.push(draft); }
    draft = null; start = null; drawMarker();
  };
}
$$("[data-tool]").forEach((b) => b.onclick = () => { tool = b.dataset.tool; $$("[data-tool]").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#mk-text").hidden = tool !== "text"; $("#mk-hint").textContent = HINTS[tool]; if (tool === "text") $("#mk-text").focus(); });
$$("[data-color]").forEach((b) => b.onclick = () => { color = b.dataset.color; $$("[data-color]").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
$("#mk-undo").onclick = () => { work.pop(); drawMarker(); };
$("#mk-clear").onclick = () => { work = []; drawMarker(); };
$("#mk-done").onclick = () => { E.anno = work; mk.close(); edPhoto(); };

/* ---------- viewer ---------- */
function openViewer(t) { if (!t) return; $("#vw-stage").innerHTML = annoHTML(t, { cls: "big" }); hydrate($("#vw-stage")); $("#viewer").showModal(); }
$("#viewer").onclick = (e) => { if (e.target.id === "viewer" || e.target.id === "vw-stage") $("#viewer").close(); };

/* ---------- focus timer ---------- */
const fo = $("#focus"); let foT = null, foTask = null, foLeft = 0, foTotal = 0, foPaused = false;
function openFocus(t) {
  foTask = t; foTotal = foLeft = effMins(t) * 60; foPaused = false;
  $("#fo-title").textContent = t.title; $("#fo-pause").textContent = "Pause";
  tick(); clearInterval(foT); foT = setInterval(() => { if (!foPaused) { foLeft--; tick(); } }, 1000);
  fo.showModal();
}
function tick() {
  const over = foLeft < 0, a = Math.abs(foLeft);
  $("#fo-time").textContent = (over ? "+" : "") + Math.floor(a / 60) + ":" + String(a % 60).padStart(2, "0");
  const C = 2 * Math.PI * 52, p = over ? 1 : 1 - foLeft / foTotal;
  const ring = $("#fo-ring"); ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C * (1 - p); ring.classList.toggle("over", over);
  $("#fo-sub").textContent = over ? "Time's up. Done, or keep going? Both count." : foPaused ? "Paused." : "Just this. Nothing else.";
}
$("#fo-pause").onclick = () => { foPaused = !foPaused; $("#fo-pause").textContent = foPaused ? "Resume" : "Pause"; tick(); };
$("#fo-done").onclick = () => { clearInterval(foT); fo.close(); if (foTask.guide === true) toast("Guide run done. Good."); else complete(foTask, (foTotal - foLeft) / 60); };
$("#fo-stop").onclick = () => { clearInterval(foT); fo.close(); toast("Stopped. It's still on the list."); };
fo.onclose = () => clearInterval(foT);


/* ---------- Pocket Socrates ---------- */
const SOC_Q = {
  define: { lens: "Socrates", q: "What exactly do the key words mean?", hint: "Pick the fuzziest word in the claim, like \"always,\" \"failure,\" \"everyone,\" or \"dangerous.\" Define it so a stranger would agree.",
    quote: "...the unexamined life is not worth living...", cite: ["Plato, Apology 38a, trans. Benjamin Jowett", "https://standardebooks.org/ebooks/plato/dialogues/benjamin-jowett/text/apology"] },
  epictetus: { lens: "Epictetus", q: "Is this the event, or my judgment of the event?", hint: "Split it in two. What happened, the part a camera could record? And what's the story you're telling about it?",
    quote: "Men are disturbed not by the things which happen, but by the opinions about the things.", cite: ["Epictetus, Enchiridion 5, 19th-century translation", "https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0236:text=enc:chapter=5"] },
  evidence: { lens: "The ladder", q: "What's the evidence?", hint: "Make two piles: what you've seen yourself, and what you heard, read, or assumed. Which pile is bigger?" },
  marcus: { lens: "Marcus Aurelius", q: "What is this, in itself?", hint: "Strip off the labels and the drama. Describe it in plain, boring words. What's left?",
    quote: "This thing, what is it in itself, in its own constitution?", cite: ["Marcus Aurelius, Meditations 8.11, trans. George Long", "https://standardebooks.org/ebooks/marcus-aurelius/meditations/george-long/text/book-8"] },
  seneca: { lens: "Seneca", q: "Am I suffering more in imagination than in reality?", hint: "Is this about something happening now, or something you fear might happen? What has actually happened so far?",
    quote: "There are more things, Lucilius, likely to frighten us than there are to crush us; we suffer more often in imagination than in reality.", cite: ["Seneca, Letter 13, trans. Richard M. Gummere", "https://standardebooks.org/ebooks/seneca/moral-letters-to-lucilius/richard-m-gummere/text/letter-13"] },
  assume: { lens: "The ladder", q: "What has to be true for this to hold?", hint: "List the hidden assumptions underneath it. Which one is the weakest?" },
  diogenes: { lens: "Diogenes", q: "Who benefits if I believe this?", hint: "Who's saying it, and what do they gain? Would it still sound true without the title, the uniform, or the crowd behind it?",
    quote: "He lit a lamp in broad daylight and said, as he went about, \"I am looking for a man.\"", cite: ["Diogenes Laërtius, Lives VI.41, trans. R. D. Hicks", "https://en.wikisource.org/wiki/Lives_of_the_Eminent_Philosophers/Book_VI"] },
  occam: { lens: "Occam", q: "Is there a simpler explanation?", hint: "Count how many things must all be true for this claim to work. Is there an explanation that needs fewer?",
    quote: "Plurality should not be posited without necessity.", cite: ["William of Ockham, as usually translated", "https://en.wikipedia.org/wiki/Occam%27s_razor"] },
  counter: { lens: "The ladder", q: "Can you find one counterexample?", hint: "One clear case where it isn't true. If you find one, the claim needs a \"sometimes\" or \"usually\" in it." },
  hume: { lens: "Hume", q: "Am I jumping from \"is\" to \"ought\"?", hint: "Facts tell you what is. On their own, they don't tell you what you should do. What value is sneaking in?",
    quote: "...I meet with no proposition that is not connected with an ought, or an ought not.", cite: ["David Hume, A Treatise of Human Nature, 3.1.1", "https://en.wikipedia.org/wiki/Is%E2%80%93ought_problem"] },
  conseq: { lens: "The ladder", q: "If it's true, what follows?", hint: "Follow it two steps out. Do the results make sense, or do they clash with something else you believe? A clash means something has to give." },
  camus: { lens: "Camus", q: "Does this promise more certainty than the world can give?", hint: "Some claims comfort us because they make life feel tidy. Could you live with the honest answer being \"we don't know\"?",
    para: "Camus argued that the world never answers our demand for meaning, and that we can keep going anyway, clear-eyed. (Paraphrase.)", cite: ["Stanford Encyclopedia of Philosophy: Albert Camus", "https://plato.stanford.edu/entries/camus/"] },
  steel: { lens: "The ladder", q: "What's the strongest case against it?", hint: "Argue the other side as well as its smartest fan would. No straw men." },
};
const SOC_ORDER = ["define", "epictetus", "evidence", "marcus", "seneca", "assume", "diogenes", "occam", "counter", "hume", "conseq", "camus", "steel"];
const SOC_CORE = ["define", "evidence", "assume", "counter", "conseq", "steel"];
const SOC_LENS = [["epictetus", "Epictetus"], ["marcus", "Marcus Aurelius"], ["seneca", "Seneca"], ["diogenes", "Diogenes"], ["camus", "Camus"], ["occam", "Occam"], ["hume", "Hume"]];
const SOC_DEF = { self: ["epictetus", "marcus", "seneca", "camus"], world: ["diogenes", "occam", "hume", "marcus"] };
S.soc ||= [];
const so = $("#soc"); let SC = null, socView = null;
const socNew = () => ({ id: uid(), at: Date.now(), claim: "", kind: "world", mode: "full", lenses: SOC_DEF.world.slice(), before: 50, after: null, ans: {} });
function socQs(r) {
  if (r.mode === "quick") return ["define", r.kind === "self" ? "epictetus" : "diogenes", "evidence"];
  return SOC_ORDER.filter((k) => SOC_CORE.includes(k) || r.lenses.includes(k));
}
const socSteps = (r) => ["claim", "before", ...socQs(r), "after", "end"];
function openSoc() {
  SC = S.socDraft ? { r: S.socDraft, i: 0 } : { r: socNew(), i: 0 };
  socView = null; socDraw(); so.showModal();
}
const socSure = (v) => (v <= 10 ? "Not at all sure" : v <= 35 ? "Doubtful" : v <= 65 ? "Coin flip" : v <= 90 ? "Pretty sure" : "Certain");
function socMove(r) {
  const d = (r.after ?? r.before) - r.before, n = Math.abs(d);
  return d <= -20 ? `Down ${n} points. The questions found something. That's the method working.`
    : d <= -5 ? `Down ${n} points. Worth holding a little more loosely.`
    : d < 5 ? "About the same. Either it's solid, or it's worth another look on a fresh day."
    : d < 20 ? `Up ${n} points. It held up.` : `Up ${n} points. It survived the questioning.`;
}
function socPrompt(r) {
  const qa = socQs(r).filter((k) => (r.ans[k] || "").trim()).map((k) => `- ${SOC_Q[k].q} ${r.ans[k].trim().slice(0, 280)}`).join("\n");
  return `Check this claim for logical consistency and facts, Socratic style. Name any fallacies, hidden assumptions, or contradictions, and what evidence would settle it. Be brief and plain.\n\nClaim: "${r.claim.trim().slice(0, 400)}"\nAbout: ${r.kind === "self" ? "myself" : "the world"}\nMy confidence: ${r.before}% before questioning, ${r.after ?? r.before}% after.${qa ? "\nMy answers:\n" + qa : ""}`.slice(0, 1900);
}
function socSlider(id, v, label) {
  return `<p class="st-big">${label}</p>
    <div class="soc-conf"><output id="${id}-o" class="soc-num">${v}%</output><p class="muted" id="${id}-w">${socSure(v)}</p>
    <input type="range" id="${id}" min="0" max="100" step="5" value="${v}" aria-label="${esc(label)}">
    <div class="soc-ends"><span>Not at all</span><span>Certain</span></div></div>`;
}
function socSummary(r, saved) {
  const qs = socQs(r).filter((k) => (r.ans[k] || "").trim());
  return `<div class="st-card"><p class="eyebrow" id="soc-title">${saved ? esc(new Date(r.at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })) : "Pocket Socrates"}</p>
    <p class="soc-claim">"${esc(r.claim)}"</p>
    <div class="soc-move"><span class="soc-num sm">${r.before}%</span><span aria-hidden="true">&rarr;</span><span class="soc-num sm">${r.after ?? r.before}%</span></div>
    <p>${esc(socMove(r))}</p>
    ${qs.length ? `<ol class="soc-qa">${qs.map((k) => `<li><p class="eyebrow">${esc(SOC_Q[k].lens)}</p><p class="q">${esc(SOC_Q[k].q)}</p><p>${esc(r.ans[k])}</p></li>`).join("")}</ol>` : `<p class="muted">No written answers this time. Thinking it through still counts.</p>`}
    <div class="cta-row">${askBtn(socPrompt(r), "Ask Perplexity to check it")}</div>
    ${saved ? `<button class="linkish soc-del" id="soc-del">Delete this one</button>` : ""}</div>`;
}
function socDraw() {
  const body = $("#soc-body"), nx = $("#soc-next"), pv = $("#soc-prev");
  hush(); sayMark($("#soc-say"), false); $("#soc-say").hidden = !TTS;
  if (socView) { // reading a saved one from the journal
    $("#soc-count").textContent = "Claims journal"; $("#soc-fill").style.width = "100%";
    body.innerHTML = socSummary(socView, true); pv.disabled = false; pv.textContent = "Back"; nx.textContent = "Close";
    $("#soc-del").onclick = async () => { if (!(await confirmBox("Delete this claim from your journal?", "Delete"))) return; S.soc = S.soc.filter((x) => x.id !== socView.id); save(); socView = null; socDraw(); };
    body.scrollTop = 0; return;
  }
  const r = SC.r, steps = socSteps(r), k = steps[SC.i], nq = socQs(r).length, qi = SC.i - 2;
  $("#soc-count").textContent = k === "claim" ? "Pocket Socrates" : k === "before" || k === "after" ? "Confidence" : k === "end" ? "Done" : `Question ${qi + 1} of ${nq}`;
  $("#soc-fill").style.width = `${Math.round((SC.i / (steps.length - 1)) * 100)}%`;
  pv.disabled = SC.i === 0; pv.textContent = "Back";
  if (k === "claim") {
    const past = S.soc.slice().reverse().slice(0, 20);
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">Pocket Socrates</p>
      <p class="muted">Test a claim one question at a time. You do the thinking; the philosophers ask the questions.</p>
      ${S.socDraft && S.socDraft.claim ? `<p class="soc-resume">Picked up where you left off. <button class="linkish" id="soc-fresh">Start a new one</button></p>` : ""}
      <label class="fld big"><span>What's the claim?</span><textarea id="soc-claim" rows="3" placeholder="e.g. &quot;I always mess things up&quot; or &quot;This diet works for everyone&quot;">${esc(r.claim)}</textarea></label>
      <div class="soc-opt"><p class="soc-lbl">It's about</p><div class="chips" role="group" aria-label="What it's about">
        <button class="chip" data-kind="self" aria-pressed="${r.kind === "self"}">Me</button><button class="chip" data-kind="world" aria-pressed="${r.kind === "world"}">The world</button></div></div>
      <div class="soc-opt"><p class="soc-lbl">How deep</p><div class="chips" role="group" aria-label="How many questions">
        <button class="chip" data-mode="quick" aria-pressed="${r.mode === "quick"}">Quick: 3 questions</button><button class="chip" data-mode="full" aria-pressed="${r.mode === "full"}">Full: ${socQs({ ...r, mode: "full" }).length} questions</button></div></div>
      ${r.mode === "full" ? `<div class="soc-opt"><p class="soc-lbl">Lenses <span class="muted">(Socrates always comes)</span></p><div class="chips" role="group" aria-label="Philosopher lenses">
        ${SOC_LENS.map(([id, nm]) => `<button class="chip" data-lens="${id}" aria-pressed="${r.lenses.includes(id)}">${nm}</button>`).join("")}
        <button class="chip" data-lens="all" aria-pressed="${r.lenses.length === SOC_LENS.length}">All of them</button></div></div>` : ""}
      ${past.length ? `<section class="soc-jr"><h2>Claims journal</h2><ul>${past.map((x) => `<li><button data-socv="${x.id}"><span>${esc(x.claim.slice(0, 70))}${x.claim.length > 70 ? "…" : ""}</span><b>${x.before}% &rarr; ${x.after ?? x.before}%</b></button></li>`).join("")}</ul></section>` : ""}
    </div>`;
    const ta = $("#soc-claim"); ta.oninput = () => { r.claim = ta.value; };
    $$("[data-kind]", body).forEach((b) => b.onclick = () => { r.kind = b.dataset.kind; r.lenses = SOC_DEF[r.kind].slice(); socDraw(); });
    $$("[data-mode]", body).forEach((b) => b.onclick = () => { r.mode = b.dataset.mode; socDraw(); });
    $$("[data-lens]", body).forEach((b) => b.onclick = () => {
      const id = b.dataset.lens;
      if (id === "all") r.lenses = r.lenses.length === SOC_LENS.length ? SOC_DEF[r.kind].slice() : SOC_LENS.map((x) => x[0]);
      else r.lenses = r.lenses.includes(id) ? r.lenses.filter((x) => x !== id) : [...r.lenses, id];
      socDraw();
    });
    $$("[data-socv]", body).forEach((b) => b.onclick = () => { socView = S.soc.find((x) => x.id === b.dataset.socv); socDraw(); });
    const fr = $("#soc-fresh"); if (fr) fr.onclick = () => { S.socDraft = null; save(); SC = { r: socNew(), i: 0 }; socDraw(); };
    nx.textContent = "Start";
  } else if (k === "before" || k === "after") {
    if (k === "after" && r.after == null) r.after = r.before;
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">${k === "before" ? "Before we start" : "After the questions"}</p>
      <p class="soc-claim">"${esc(r.claim)}"</p>
      ${socSlider("soc-r", k === "before" ? r.before : r.after, k === "before" ? "How sure are you that it's true?" : "Now how sure are you?")}
      ${k === "after" ? `<p class="muted">You started at ${r.before}%. Moving is fine. Not moving is fine too.</p>` : ""}</div>`;
    const sl = $("#soc-r"); sl.oninput = () => { const v = +sl.value; if (k === "before") r.before = v; else r.after = v; $("#soc-r-o").textContent = v + "%"; $("#soc-r-w").textContent = socSure(v); };
    nx.textContent = k === "before" ? "Start questions" : "See the result";
  } else if (k === "end") {
    body.innerHTML = socSummary(r, false); nx.textContent = "Save to journal";
  } else {
    const Q = SOC_Q[k];
    body.innerHTML = `<div class="st-card"><p class="eyebrow" id="soc-title">${esc(Q.lens)}${Q.lens === "The ladder" ? "" : " lens"}</p>
      <p class="soc-claim sm">"${esc(r.claim)}"</p>
      <p class="st-big">${esc(Q.q)}</p><p class="muted">${esc(Q.hint)}</p>
      ${Q.quote || Q.para ? `<figure class="soc-quote"><blockquote>${esc(Q.quote || Q.para)}</blockquote><figcaption>— <a href="${Q.cite[1]}" target="_blank" rel="noopener">${esc(Q.cite[0])}</a></figcaption></figure>` : ""}
      <label class="fld"><span>Your answer <em>(optional)</em></span><textarea id="soc-a" rows="4" placeholder="A few words is plenty.">${esc(r.ans[k] || "")}</textarea></label></div>`;
    const ta = $("#soc-a"); ta.oninput = () => { r.ans[k] = ta.value; };
    nx.textContent = qi === nq - 1 ? "Done questioning" : "Next question";
  }
  body.scrollTop = 0;
}
function socGo(d) {
  if (socView) { if (d > 0) so.close(); else { socView = null; socDraw(); } return; }
  const r = SC.r, steps = socSteps(r), k = steps[SC.i];
  if (d > 0 && k === "claim" && !r.claim.trim()) { toast("Type the claim first. One sentence is plenty."); $("#soc-claim")?.focus(); return; }
  if (d > 0 && k === "end") {
    r.at = Date.now(); S.soc.push(r); S.soc = S.soc.slice(-50); S.socDraft = null; save();
    toast("Saved to your claims journal."); SC = { r: socNew(), i: 0 }; so.close(); return;
  }
  SC.i = Math.max(0, Math.min(steps.length - 1, SC.i + d));
  S.socDraft = r.claim.trim() ? r : null; save();
  socDraw();
}
$("#soc-next").onclick = () => socGo(1);
$("#soc-prev").onclick = () => socGo(-1);
$("#soc-close").onclick = () => so.close();
so.onclose = () => { hush(); if (SC && SC.r.claim.trim() && !S.soc.includes(SC.r)) { S.socDraft = SC.r; save(); } };
$("#soc-say").onclick = () => {
  const b = $("#soc-say"); if (b.getAttribute("aria-pressed") === "true") { hush(); return; }
  const card = $("#soc-body .st-card"); if (!card) return;
  const parts = [...card.querySelectorAll(".eyebrow, .soc-claim, .st-big, .muted, blockquote, .q, .soc-qa p:not(.eyebrow):not(.q)")].map((e) => e.textContent.trim()).filter(Boolean);
  sayAll(parts, b);
};
document.addEventListener("click", (e) => { const b = e.target.closest("[data-soc]"); if (b) { e.preventDefault(); openSoc(); } });
const SOC_CARD = `<button class="soc-card" data-soc><span class="soc-ic" aria-hidden="true">?</span><span><b>Pocket Socrates</b><span class="muted">Test a claim, one question at a time. With Socrates, the Stoics, Diogenes, and friends.</span></span></button>`;

/* ---------- monthly backup reminder ---------- */
function bakNudge() {
  return `<section class="bak-nudge" aria-label="Backup reminder">
    <p class="eyebrow">Monthly backup</p>
    <p><b>Your list only lives on this phone.</b> Last backup: ${esc(bakAgo())}. One tap saves a copy to your Downloads.</p>
    <div class="cta-row"><button class="btn primary" data-bak="now">Back up now</button><button class="btn ghost" data-bak="later">Remind me in a week</button></div>
  </section>`;
}
async function doBackup() {
  const data = { app: "next-move", v: 1, saved: new Date().toISOString(), state: S, photos: await photos.all() };
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
  a.download = `next-move-backup-${isoOff(0)}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  S.bak.last = Date.now(); S.bak.snooze = 0; save();
  toast("Backup saved to Downloads. Next reminder in a month.");
}
function bindBak(m) {
  $$("[data-bak]", m).forEach((b) => b.onclick = async () => {
    if (b.dataset.bak === "now") await doBackup();
    else { S.bak.snooze = Date.now() + 7 * 864e5; save(); toast("Okay. I'll ask again in a week."); }
    render();
  });
}
function bakCal(el) {
  if (!el) return;
  const st = new Date(); st.setDate(st.getDate() + 1); st.setHours(10, 0, 0, 0);
  const en = new Date(st.getTime() + 5 * 6e4), title = "Next Move: back up my list";
  const details = "Open Next Move > More > Download backup. Takes one tap. Keep the file somewhere safe, like cloud storage, or email it to yourself.\n" + SHARE_URL;
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details, recur: "RRULE:FREQ=MONTHLY" });
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString(), E2 = encodeURIComponent;
  el.href = IS_ANDROID ? `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};S.rrule=${E2("FREQ=MONTHLY")};S.browser_fallback_url=${E2(gUrl)};end` : gUrl;
}

/* ---------- read aloud ---------- */
function sayMark(btn, on) { if (!btn) return; btn.setAttribute("aria-pressed", on ? "true" : "false"); const l = btn.querySelector("span"); if (l) l.textContent = on ? "Stop reading" : "Read aloud"; }
function hush() { if (!TTS) return; speechSynthesis.cancel(); sayMark(sayBtn, false); sayBtn = null; }
function pickVoice() { const v = speechSynthesis.getVoices(); const lang = (navigator.language || "en-US").slice(0, 2); return v.find((x) => x.lang.startsWith(lang) && x.localService && x.default) || v.find((x) => x.lang.startsWith(lang) && x.localService) || v.find((x) => x.lang.startsWith(lang)) || null; }
function sayAll(parts, btn, onEnd) {
  if (!TTS) return;
  speechSynthesis.cancel(); if (sayBtn && sayBtn !== btn) sayMark(sayBtn, false);
  sayBtn = btn; sayMark(btn, true);
  const voice = pickVoice();
  parts.forEach((p, i) => {
    const u = new SpeechSynthesisUtterance(p); u.rate = 0.92; u.pitch = 1; if (voice) u.voice = voice;
    if (i === parts.length - 1) u.onend = () => { if (sayBtn === btn && !btn.dataset.keep) sayMark(btn, false); onEnd && onEnd(); };
    speechSynthesis.speak(u);
  });
}

/* ---------- step-by-step mode ---------- */
const st = $("#stepper"); let stG = null, stI = 0, stLock = null, stAuto = false, stT0 = 0;
S.glive ||= {}; S.glog ||= {};
const fmtSecs = (x) => { x = Math.round(x); if (x < 60) return `${Math.max(1, x)} sec`; if (x < 600) { const m = Math.floor(x / 60), r = x % 60; return r ? `${m} min ${r} sec` : `${m} min`; } const m = Math.round(x / 60); return m < 60 ? `${m} min` : fmtMins(m); };
const stLive = () => (S.glive[stG.id] ||= { at: Date.now(), secs: [] });
function stClock() { // add time on the current step since it was shown (paused while the app is hidden)
  if (!stG || !stT0 || stI >= stG.steps.length) { stT0 = 0; return; }
  const ms = Math.min(Date.now() - stT0, 2 * 3600e3); stT0 = 0;
  const L = stLive(); L.secs[stI] = (L.secs[stI] || 0) + ms / 1000; save();
}
const stStart = () => { stT0 = document.visibilityState === "hidden" ? 0 : Date.now(); };
const lastRun = (id) => { const r = S.glog[id]; return r && r.length ? r[r.length - 1] : null; };
const stPos = () => { try { return JSON.parse(localStorage.getItem("nm-steps") || "{}"); } catch (e) { return {}; } };
const stSave = (id, i) => { const p = stPos(); if (i == null) delete p[id]; else p[id] = i; try { localStorage.setItem("nm-steps", JSON.stringify(p)); } catch (e) {} };
async function stWake() { try { if ("wakeLock" in navigator && !stLock) { stLock = await navigator.wakeLock.request("screen"); stLock.addEventListener("release", () => { stLock = null; }); } } catch (e) {} }
function openSteps(g) {
  stG = g; const saved = stPos()[g.id]; stI = Number.isInteger(saved) && saved < g.steps.length ? saved : 0;
  try { stAuto = localStorage.getItem("nm-tts") === "1"; } catch (e) { stAuto = false; }
  $("#st-say").hidden = !TTS; $("#st-say").dataset.keep = "1";
  if (stI === 0) delete S.glive[g.id];
  stDraw(stI > 0); st.showModal(); stWake();
}
function stText(i) { const g = stG; return i < g.steps.length ? `Step ${i + 1}. ${g.steps[i]}` : `All done. Shortcut: ${g.cheese}`; }
function stDraw(resumed) {
  const g = stG, n = g.steps.length, end = stI >= n;
  $("#st-count").textContent = end ? "Done" : `Step ${stI + 1} of ${n}`;
  $("#st-fill").style.width = `${Math.round((Math.min(stI + (end ? 0 : 1), n) / n) * 100)}%`;
  $("#st-body").innerHTML = end
    ? `<div class="st-card end"><p class="eyebrow" id="st-title">${esc(g.title)}</p><p class="st-big">Done. That counts.</p>
       ${stTimes(g)}
       <aside class="box tip"><p class="bx-h">Shortcut</p><p>${esc(g.cheese)}</p></aside>
       <aside class="box warn"><p class="bx-h">Don't</p><ul>${g.avoid.map((a) => `<li>${esc(a)}</li>`).join("")}</ul></aside></div>`
    : `<div class="st-card"><p class="eyebrow" id="st-title">${esc(g.title)}</p>
       <button class="st-pic" id="st-pic" aria-label="Show the picture bigger"><img src="img/g-${g.id}.webp" alt=""></button>
       <p class="st-num" aria-hidden="true">${stI + 1}</p><p class="st-big">${esc(g.steps[stI])}</p>
       ${lastRun(g.id)?.secs?.[stI] ? `<p class="muted st-last">Last time this step took ${fmtSecs(lastRun(g.id).secs[stI])}. No rush.</p>` : ""}
       ${resumed ? `<p class="muted st-resume">Picked up where you left off. <button class="linkish" id="st-over">Start over</button></p>` : ""}</div>`;
  $("#st-prev").disabled = stI === 0;
  $("#st-prev").textContent = "Back";
  $("#st-next").textContent = end ? "Finish" : "Done with this step";
  sayMark($("#st-say"), stAuto);
  const pic = $("#st-pic"); if (pic) pic.onclick = () => pic.classList.toggle("big");
  const ov = $("#st-over"); if (ov) ov.onclick = () => { stI = 0; stSave(g.id, null); delete S.glive[g.id]; save(); stDraw(); };
  stStart();
  $("#st-body").scrollTop = 0;
  if (stAuto && TTS) sayAll([stText(stI)], $("#st-say"));
}
function stGo(d) {
  const n = stG.steps.length;
  if (d > 0 && stI >= n) {
    const L = S.glive[stG.id], secs = L ? Array.from({ length: n }, (_, i) => Math.round(L.secs[i] || 0)) : [];
    if (L) { (S.glog[stG.id] ||= []).push({ at: Date.now(), secs, total: secs.reduce((a, b) => a + b, 0) }); S.glog[stG.id] = S.glog[stG.id].slice(-10); delete S.glive[stG.id]; save(); }
    stSave(stG.id, null); st.close(); toast(L ? `Guide done in ${fmtSecs(secs.reduce((a, b) => a + b, 0))}. Saved.` : "Guide done. Good."); render(); return;
  }
  stClock();
  stI = Math.max(0, Math.min(n, stI + d)); stSave(stG.id, stI < n ? stI : null); stDraw();
}
$("#st-next").onclick = () => stGo(1);
$("#st-prev").onclick = () => stGo(-1);
$("#st-close").onclick = () => { stClock(); st.close(); };
st.addEventListener("cancel", () => stClock());
$("#st-say").onclick = () => {
  stAuto = !stAuto; try { localStorage.setItem("nm-tts", stAuto ? "1" : "0"); } catch (e) {}
  if (stAuto) sayAll([stText(stI)], $("#st-say")); else hush();
  sayMark($("#st-say"), stAuto);
};
st.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { e.preventDefault(); stGo(1); } else if (e.key === "ArrowLeft") { e.preventDefault(); stGo(-1); } });
let stX = null, stY = null;
$("#st-body").addEventListener("pointerdown", (e) => { stX = e.clientX; stY = e.clientY; });
$("#st-body").addEventListener("pointerup", (e) => { if (stX == null) return; const dx = e.clientX - stX, dy = e.clientY - stY; stX = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) stGo(dx < 0 ? 1 : -1); });
st.onclose = () => { stClock(); hush(); if (stLock) { stLock.release().catch(() => {}); stLock = null; } };
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && st.open) { stWake(); if (!stT0) stStart(); } if (document.visibilityState === "hidden") { hush(); if (st.open) stClock(); } });
const stShort = (x) => { x = x.split(/[.:!?]/)[0]; if (x.length <= 36) return x; const c = x.slice(0, 36); return c.slice(0, c.lastIndexOf(" ")) + "…"; };
function stTimes(g) {
  const L = S.glive[g.id]; if (!L || !L.secs.some(Boolean)) return "";
  const secs = g.steps.map((_, i) => L.secs[i] || 0), tot = secs.reduce((a, b) => a + b, 0), prev = lastRun(g.id);
  const slow = secs.indexOf(Math.max(...secs));
  return `<section class="st-times" aria-label="Time on each step"><p class="bx-h">Your times</p>
    <ol>${secs.map((x, i) => `<li${i === slow && secs.length > 2 ? ' class="slow"' : ""}><span>${esc(stShort(g.steps[i]))}</span><b>${x ? fmtSecs(x) : "skipped"}</b></li>`).join("")}</ol>
    <p class="st-tot">Total <b>${fmtSecs(tot)}</b>${prev ? ` · last time ${fmtSecs(prev.total)}` : ""}</p></section>`;
}

/* ---------- nav ---------- */
// Fresh start: Briefing tab, app open, and coming back to the app all land on a clean start screen.
// The last sitrep is kept only for the "Same as last time" button.
function freshStart() {
  S.sitrep = null; save();
  draftSR = null; sq = 0; triKey = null; sosView = false; gq = ""; gOnly = ""; snoozeOpen = false; sessionSkip.clear();
  NAV = []; view = "sitrep"; render(); window.scrollTo({ top: 0 });
}
let hiddenAt = 0;
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { hiddenAt = Date.now(); return; }
  if (!hiddenAt || Date.now() - hiddenAt < 30000 || document.querySelector("dialog[open]")) return;
  if (view === "brief") planFresh() ? render() : freshStart(); // plan stays for 3 hours
  else if (view === "sitrep" && !draftSR && !sosView && !triKey) freshStart();
});
$$(".tabs button").forEach((b) => b.onclick = () => { const v = b.dataset.view; sosView = false; triKey = null;
  if (v === "brief") { NAV = []; if (planFresh()) return go("brief", { root: 1 }); return freshStart(); }
  if (v === "fit" && view === "fit") { if (NMF.back()) return; }
  if (v === "toys") toysFrom = view; if (v === "fit") fitFrom = view;
  go(v, { root: 1 }); });
$("#b-back").onclick = () => { navBack(); };
$("#b-sos").onclick = () => { draftSR = null; triKey = null; sosView = true; go("sitrep"); };
$("#f-title").addEventListener("input", () => { titleSugg(); stepSugg(); });
$("#f-notes").addEventListener("input", () => { clearTimeout(window._sgT); window._sgT = setTimeout(stepSugg, 250); });
$("#mk-text").insertAdjacentHTML("afterend", `<div id="mk-text-s" hidden>${suggRow(LABEL_SUGG, "mk-text", "set", "tight")}</div>`);
new MutationObserver(() => { $("#mk-text-s").hidden = $("#mk-text").hidden; }).observe($("#mk-text"), { attributes: true, attributeFilter: ["hidden"] });
// ---- calendar reminders ----
const REP_NAME = { 1: "Daily", 7: "Weekly", 14: "Every 2 weeks", 30: "Monthly", 90: "Every 3 months", 180: "Every 6 months", 365: "Yearly" };
const RRULE = { 1: "FREQ=DAILY", 7: "FREQ=WEEKLY", 14: "FREQ=WEEKLY;INTERVAL=2", 30: "FREQ=MONTHLY", 90: "FREQ=MONTHLY;INTERVAL=3", 180: "FREQ=MONTHLY;INTERVAL=6", 365: "FREQ=YEARLY" };
const IS_ANDROID = /android/i.test(navigator.userAgent);
let RM = null; // { t, day, time, date, clock }
function remindDetails(t) {
  const fmtD = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); };
  const steps = (t.notes || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const g = t.guide && GUIDES.find((x) => x.id === t.guide);
  const sr = S.lastSitrep;
  const L = [
    t.title,
    [t.due ? "Due " + fmtD(t.due) + (t.at ? " at " + fmtAt(t.at) : "") : "", t.rep === 1 && t.dow?.length ? "Repeats " + RT.daysTxt(t.dow).toLowerCase() : REP_NAME[t.rep] ? "Repeats " + REP_NAME[t.rep].toLowerCase() : ""].filter(Boolean).join(" · "),
    [`About ${fmtMins(effMins(t))}`, `${EFF[(t.eff || 2) - 1][1]} effort`, `${IMP[(t.imp || 2) - 1][1]} importance`, t.where && t.where !== "any" ? "Where: " + (WHERE.find((w) => w[0] === t.where)?.[1] || t.where) : "", CATS[t.cat] ? "Category: " + CATS[t.cat].label : ""].filter(Boolean).join(" · "),
    steps.length ? "\nSteps and notes:\n" + steps.map((x, i) => `${i + 1}. ${x}`).join("\n") : "",
    g ? `\nField guide: ${g.title}\n${SHARE_URL}#g=${g.id}` : "",
    sr ? `\nFrom your last check-in (${new Date(sr.at).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}):\n${readLine(sr)}${sr.note ? "\nYour notes: " + sr.note.trim() : ""}` : "",
    `\nOpen Next Move: ${SHARE_URL}`,
  ];
  return L.filter(Boolean).join("\n");
}
function rmStart() {
  const d = new Date();
  let day;
  if (RM.day === "today") day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  else if (RM.day === "tomorrow") day = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
  else { const iso = RM.day === "due" ? RM.t.due : RM.day === "before" ? isoShift(RM.t.due, -1) : RM.date; if (!iso) return null; const [y, m, dd] = iso.split("-").map(Number); day = new Date(y, m - 1, dd); }
  const [hh, mm] = (RM.time === "custom" ? RM.clock : RM.time).split(":").map(Number);
  day.setHours(hh, mm || 0, 0, 0);
  return day;
}
function isoShift(iso, n) { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d + n).toLocaleDateString("en-CA"); }
const icsDate = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEsc = (x) => x.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
function icsFold(line) { // fold at 73 bytes, never inside a character
  const enc = new TextEncoder(), out = []; let cur = "", n = 0;
  for (const ch of line) { const b = enc.encode(ch).length; if (n + b > 73) { out.push(cur); cur = " "; n = 1; } cur += ch; n += b; }
  out.push(cur); return out.join("\r\n");
}
const BYDAY = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const rruleOf = (t) => t.rep === 1 && t.dow?.length && t.dow.length < 7 ? "FREQ=WEEKLY;BYDAY=" + t.dow.map((d) => BYDAY[d]).join(",") : RRULE[t.rep];
// Calendar pieces for one task starting at st: Google link and Android insert intent
function calPieces(t, st) {
  const details = remindDetails(t), title = "Next Move: " + t.title, en = new Date(st.getTime() + Math.max(5, effMins(t)) * 6e4), rr = rruleOf(t);
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details });
  if (rr) gq.set("recur", "RRULE:" + rr);
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString(), E2 = (x) => encodeURIComponent(x);
  const intent = `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};${rr ? "S.rrule=" + E2(rr) + ";" : ""}S.browser_fallback_url=${E2(gUrl)};end`;
  return { title, details, en, rr, gUrl, intent };
}
// One VEVENT (unfolded lines) with an alert at the time. A stable uid means re-importing updates instead of duplicating.
function icsEvent(t, st, uidv) {
  const c = calPieces(t, st);
  return ["BEGIN:VEVENT", `UID:${uidv}@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(c.en)}`, `SUMMARY:${icsEsc(c.title)}`, `DESCRIPTION:${icsEsc(c.details)}`, `URL:${SHARE_URL}`, c.rr ? `RRULE:${c.rr}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"].filter(Boolean);
}
function rmLinks() {
  const t = RM.t, st = rmStart();
  const ok = st && !isNaN(st);
  $("#rm-when").innerHTML = ok ? `Reminder: <b>${esc(st.toLocaleString(undefined, { weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }))}</b>${t.rep === 1 && t.dow?.length ? ", repeats " + esc(RT.daysTxt(t.dow).toLowerCase()) : REP_NAME[t.rep] ? ", repeats " + esc(REP_NAME[t.rep].toLowerCase()) : ""}.${st < Date.now() ? " <b class='minus'>That time has passed.</b>" : ""}` : "Pick a date.";
  const details = remindDetails(t), title = "Next Move: " + t.title;
  $("#rm-prev").textContent = details;
  ["rm-android", "rm-ics", "rm-google"].forEach((id) => $("#" + id).classList.toggle("off", !ok));
  if (!ok) return;
  const en = new Date(st.getTime() + Math.max(5, effMins(t)) * 6e4), rr = rruleOf(t);
  // Google Calendar (web or app)
  const gq = new URLSearchParams({ action: "TEMPLATE", text: title, dates: icsDate(st) + "/" + icsDate(en), details });
  if (rr) gq.set("recur", "RRULE:" + rr);
  const gUrl = "https://calendar.google.com/calendar/render?" + gq.toString();
  $("#rm-google").href = gUrl;
  // Android calendar app: insert-event intent, falls back to Google Calendar
  const E2 = (x) => encodeURIComponent(x);
  $("#rm-android").href = `intent:#Intent;action=android.intent.action.INSERT;type=vnd.android.cursor.item/event;S.title=${E2(title)};S.description=${E2(details)};l.beginTime=${st.getTime()};l.endTime=${en.getTime()};${rr ? "S.rrule=" + E2(rr) + ";" : ""}S.browser_fallback_url=${E2(gUrl)};end`;
  $("#rm-android").hidden = !IS_ANDROID;
  $("#rm-android").classList.toggle("primary", IS_ANDROID); $("#rm-ics").classList.toggle("primary", !IS_ANDROID); $("#rm-ics").classList.toggle("ghost", IS_ANDROID);
  // .ics with two alerts: 10 minutes before and at the time
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Next Move//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${t.id}-${st.getTime()}@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(en)}`,
    `SUMMARY:${icsEsc(title)}`, `DESCRIPTION:${icsEsc(details)}`, `URL:${SHARE_URL}`, rr ? `RRULE:${rr}` : "",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:-PT10M", "END:VALARM",
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"].filter(Boolean).map(icsFold).join("\r\n");
  const old = $("#rm-ics").href; if (old.startsWith("blob:")) URL.revokeObjectURL(old);
  $("#rm-ics").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  $("#rm-ics").download = (t.title.replace(/[^\w ]+/g, "").trim().slice(0, 40) || "reminder").replace(/ +/g, "-") + ".ics";
}
function openRemind(t) {
  if (!t || !t.title) { toast("Give the task a name first."); return; }
  const now = new Date(), H = now.getHours();
  const days = [["today", "Today"], ["tomorrow", "Tomorrow"]];
  if (t.due) { const dd = Math.round((new Date(t.due + "T00:00") - today0()) / DAY); if (dd >= 1) { days.push(["due", "On the due date"]); if (dd >= 2) days.push(["before", "Day before it's due"]); } }
  days.push(["pick", "Pick a date"]);
  const times = [["08:00", "8 AM"], ["09:00", "9 AM"], ["12:00", "Noon"], ["15:00", "3 PM"], ["18:00", "6 PM"], ["20:00", "8 PM"], ["custom", "Other time"]];
  const firstFuture = times.find(([v]) => v !== "custom" && +v.slice(0, 2) > H);
  const day0 = days.some((d) => d[0] === "due") ? "due" : firstFuture ? "today" : "tomorrow";
  RM = { t, day: day0, time: day0 === "today" ? firstFuture[0] : "09:00", date: t.due && t.due > isoOff(0) ? t.due : isoOff(1), clock: "09:00" };
  if (t.at) { // task has a time of day: remind at that time, on the due date if it's still ahead
    const preset = times.find(([v]) => v === t.at);
    const dd = t.due ? dueDays(t.due) : null, [h, m] = t.at.split(":").map(Number), x = new Date(); x.setHours(h, m, 0, 0);
    RM.day = dd >= 1 ? "due" : dd === 0 && x > Date.now() ? "today" : dd === 0 ? "tomorrow" : RM.day;
    if (RM.day === "today" && !(x > Date.now())) RM.day = "tomorrow";
    if (preset) RM.time = t.at; else { RM.time = "custom"; RM.clock = t.at; }
  }
  $("#rm-task").textContent = t.title;
  $("#rm-date").value = RM.date;
  chipRadios($("#rm-day"), days, RM.day, (v) => { RM.day = v; $("#rm-date-w").hidden = v !== "pick"; rmLinks(); });
  chipRadios($("#rm-time"), times, RM.time, (v) => { RM.time = v; $("#rm-clock-w").hidden = v !== "custom"; rmLinks(); });
  $("#rm-date-w").hidden = true; $("#rm-clock").value = RM.clock; $("#rm-clock-w").hidden = RM.time !== "custom";
  rmLinks(); $("#remind").showModal();
}
$("#rm-date").oninput = () => { RM.date = $("#rm-date").value; rmLinks(); };
$("#rm-clock").oninput = () => { RM.clock = $("#rm-clock").value || "09:00"; rmLinks(); };
["rm-android", "rm-ics", "rm-google"].forEach((id) => $("#" + id).addEventListener("click", (e) => {
  if ($("#" + id).classList.contains("off")) { e.preventDefault(); return; }
  const real = RM && S.tasks.find((x) => x.id === RM.t.id); if (real) { real.rem = { k: RT.remKey(RM.t), at: Date.now() }; save(); }
  setTimeout(() => { $("#remind").close(); toast("Opening your calendar. Tap Save there."); if (real) render(); }, 300);
}));
$("#f-remind").onclick = () => {
  const snap = { ...E, title: $("#f-title").value.trim(), due: $("#f-due").value || null, at: $("#f-at").value || null, rep: +$("#f-rep").value, notes: $("#f-notes").value.trim() };
  if (snap.at && !snap.due) snap.due = nextAtDate(snap.at);
  openRemind(snap);
};


// ---- add from calendar: paste, .ics file, or share from another app ----
const MON = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const WDAY = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const pad2 = (n) => String(n).padStart(2, "0");
const isoOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
function catGuess(title) {
  const t = title.toLowerCase();
  const extra = { medical: ["dentist", "dental", "dr", "appt", "doctor", "doctors", "md", "nurse", "neurology", "eye exam", "optometrist", "clinic", "therapy", "therapist", "infusion", "neuro", "neurologist", "mri", "lab", "labs", "pharmacy", "checkup", "physical therapy", "pt"], money: ["bill", "rent", "pay", "payment", "bank", "tax", "taxes", "insurance"], errands: ["pick up", "pickup", "drop off", "store", "grocery", "groceries", "post office", "oil change", "dmv"], social: ["birthday", "party", "dinner with", "lunch with", "visit"] };
  const hit = (L) => L.some((k) => new RegExp("\\b" + k + "\\b").test(t));
  for (const [c, L] of Object.entries(extra)) if (CATS[c] && hit(L)) return c;
  return Object.entries(KEYWORDS).find(([c, L]) => CATS[c] && hit(L))?.[0] || "home";
}
function fixYear(m, d, y) { // no year given: this year, or next year if that's well in the past
  if (y) return new Date(y < 100 ? 2000 + y : y, m, d);
  const now = new Date(), x = new Date(now.getFullYear(), m, d);
  if (x.getTime() < today0() - 60 * DAY) x.setFullYear(x.getFullYear() + 1);
  return x;
}
// Pull a title, date, time and notes out of copied or shared event text.
function parseEventText(raw, givenTitle) {
  const text = String(raw || "").replace(/\r/g, "").replace(/[\u202f\u00a0]/g, " ");
  let date = null, at = null, hits = [];
  const mN = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?";
  let m;
  if ((m = text.match(new RegExp("\\b" + mN + "\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s*(\\d{4}))?", "i")))) { date = fixYear(MON.indexOf(m[1].slice(0, 3).toLowerCase()), +m[2], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?" + mN + "(?:,?\\s*(\\d{4}))?", "i")))) { date = fixYear(MON.indexOf(m[2].slice(0, 3).toLowerCase()), +m[1], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/))) { date = new Date(+m[1], +m[2] - 1, +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) { date = fixYear(+m[1] - 1, +m[2], m[3] && +m[3]); hits.push(m[0]); }
  else if ((m = text.match(/\b(today|tonight|tomorrow)\b/i))) { date = new Date(today0() + (/tomorrow/i.test(m[1]) ? DAY : 0)); hits.push(m[0]); }
  else if ((m = text.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*\b/i)) && /^(sun|mon|tues?|wed|thu|thurs|fri|sat)(day|nesday|rsday|urday)?$/i.test(m[0])) { const w = WDAY.indexOf(m[1].toLowerCase()), d0 = new Date(today0()); d0.setDate(d0.getDate() + ((w - d0.getDay() + 7) % 7)); date = d0; hits.push(m[0]); }
  if (date) { const w = text.match(/\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*,?\s/i); if (w) hits.push(w[0]); }
  const ap = (h, a) => { h = h % 12; return /p/i.test(a) ? h + 12 : h; };
  if (/\ball[- ]day\b/i.test(text)) { at = null; }
  else if ((m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap]\.?\s?m\.?)?\s*(?:[–—-]|to|until)\s*(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\.?/i))) {
    let h = +m[1], mi = +(m[2] || 0);
    if (m[3]) h = ap(h, m[3]); else { const eh = ap(+m[4], m[6]); h = ap(h, m[6]); if (h > eh) h -= 12; }
    if (h >= 0 && h < 24 && mi < 60) at = pad2(h) + ":" + pad2(mi); hits.push(m[0]);
  }
  else if ((m = text.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?\s?m\b\.?/i))) { const h = ap(+m[1], m[3]), mi = +(m[2] || 0); if (h < 24 && mi < 60) at = pad2(h) + ":" + pad2(mi); hits.push(m[0]); }
  else if ((m = text.match(/\bnoon\b/i))) { at = "12:00"; hits.push(m[0]); }
  else if ((m = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/))) { at = pad2(+m[1]) + ":" + m[2]; hits.push(m[0]); }
  // strip the date/time bits to find the title
  const strip = (line) => { let x = line; for (const h of hits) x = x.replace(h, " "); return x.replace(/\b(at|on|from)\s*$/i, "").replace(/^[\s,·•|–—:-]+|[\s,·•|–—:-]+$/g, "").replace(/\s{2,}/g, " ").trim(); };
  const lines = text.split("\n").map((x) => x.trim()).filter(Boolean);
  const isUrl = (x) => /^https?:\/\/\S+$/i.test(x);
  let title = (givenTitle || "").trim(), ti = -1;
  if (!title) for (let i = 0; i < lines.length; i++) { if (isUrl(lines[i])) continue; const st = strip(lines[i]); if (st.length >= 2 && /[a-z]/i.test(st)) { title = st; ti = i; break; } }
  const notes = lines.filter((x, i) => i !== ti && strip(x).length > 1 && strip(x) !== title && !/^all[- ]day$/i.test(strip(x))).join("\n");
  title = title.replace(/^(event|invitation|invite|updated invitation):\s*/i, "").slice(0, 120);
  return { title, due: date && !isNaN(date) ? isoOf(date) : null, at, notes: notes.slice(0, 1500) };
}
// .ics → events
function parseICS(txt) {
  const L = String(txt).replace(/\r\n?/g, "\n").replace(/\n[ \t]/g, "").split("\n");
  const out = []; let ev = null;
  const un = (v) => v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();
  for (const line of L) {
    if (/^BEGIN:VEVENT/i.test(line)) { ev = {}; continue; }
    if (/^END:VEVENT/i.test(line)) { if (ev && ev.title) out.push(ev); ev = null; continue; }
    if (!ev) continue;
    const i = line.indexOf(":"); if (i < 0) continue;
    const key = line.slice(0, i), val = line.slice(i + 1), name = key.split(";")[0].toUpperCase();
    if (name === "SUMMARY") ev.title = un(val).slice(0, 120);
    else if (name === "DESCRIPTION") ev.desc = un(val);
    else if (name === "LOCATION") ev.loc = un(val);
    else if (name === "STATUS") ev.status = val.trim().toUpperCase();
    else if (name === "RRULE") ev.rr = val.toUpperCase();
    else if (name === "DTSTART") {
      const v = val.trim(), dm = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?(Z)?)?/);
      if (!dm) continue;
      if (!dm[4] || /VALUE=DATE(?!-)/i.test(key)) { ev.due = `${dm[1]}-${dm[2]}-${dm[3]}`; ev.at = null; ev.ts = new Date(+dm[1], +dm[2] - 1, +dm[3]).getTime(); }
      else {
        // UTC times convert to this phone's time; zoned times are read as local clock time
        const d = dm[7] ? new Date(Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +dm[4], +dm[5])) : new Date(+dm[1], +dm[2] - 1, +dm[3], +dm[4], +dm[5]);
        ev.due = isoOf(d); ev.at = pad2(d.getHours()) + ":" + pad2(d.getMinutes()); ev.ts = d.getTime();
      }
    }
  }
  const repOf = (rr) => { if (!rr) return 0; const f = (rr.match(/FREQ=(\w+)/) || [])[1], n = +((rr.match(/INTERVAL=(\d+)/) || [])[1] || 1); return f === "DAILY" && n === 1 ? 1 : f === "WEEKLY" ? (n === 2 ? 14 : n === 1 ? 7 : 0) : f === "MONTHLY" ? (n === 3 ? 90 : n === 1 ? 30 : 0) : f === "YEARLY" ? 365 : 0; };
  return out.filter((e) => e.status !== "CANCELLED").map((e) => ({ title: e.title, due: e.due || null, at: e.at || null, ts: e.ts || 0, rep: repOf(e.rr), rr: !!e.rr,
    notes: [e.loc ? "Where: " + e.loc : "", (e.desc || "").slice(0, 1200)].filter(Boolean).join("\n") }));
}
let CAL = null; // events in the picker
const evToTask = (e) => ({ title: e.title, due: e.due, at: e.at, rep: e.rep || 0, notes: e.notes || "", cat: catGuess(e.title) });
const isDupe = (e) => S.tasks.some((t) => !t.done && t.title.trim().toLowerCase() === e.title.trim().toLowerCase() && (t.due || null) === (e.due || null));
function calWhen(e) { if (!e.due) return "No date"; const [y, m, d] = e.due.split("-").map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: y !== new Date().getFullYear() ? "numeric" : undefined }) + (e.at ? " at " + fmtAt(e.at) : ""); }
function openCal() {
  $("#cal-start").hidden = false; $("#cal-pick").hidden = true; $("#cal-f").hidden = true; $("#cal-text").value = "";
  $("#cal-clip").hidden = !(navigator.clipboard && navigator.clipboard.readText);
  const d = $("#cal"); if (!d.open) d.showModal();
}
function pasteToEditor(raw, title) {
  const r = parseEventText(raw, title);
  if (!r.title) { toast("Couldn't find a title in that. Type one in."); }
  if ($("#cal").open) $("#cal").close();
  openEditor(null, { title: r.title, due: r.due, at: r.at, notes: r.notes, cat: catGuess(r.title || "") });
  toast(r.due ? `Found ${calWhen(r)}. Check it, then Save.` : "No date found. Add one if it has one, then Save.");
}
function showPicker(evs, srcName) {
  const today = today0(), up = evs.filter((e) => e.rr || !e.ts || e.ts >= today).sort((a, b) => a.ts - b.ts), past = evs.length - up.length;
  CAL = up.slice(0, 200);
  if (!CAL.length) { toast(evs.length ? "Everything in that file is in the past." : "No events found in that file."); return; }
  $("#cal-pick-h").textContent = `${CAL.length} upcoming event${CAL.length > 1 ? "s" : ""}${srcName ? " in " + srcName : ""}${past ? `. Skipped ${past} past one${past > 1 ? "s" : ""}` : ""}. Tick the ones you want on your list.`;
  const few = CAL.length <= 5;
  $("#cal-list").innerHTML = CAL.map((e, i) => { const dup = isDupe(e); return `<li><label class="${dup ? "dupe" : ""}"><input type="checkbox" data-ci="${i}" ${few && !dup ? "checked" : ""}><span><b>${esc(e.title)}</b><span class="muted sm">${esc(calWhen(e))}${e.rep ? " · Repeats " + esc(REP_NAME[e.rep].toLowerCase()) : e.rr ? " · Repeats (set it in the task)" : ""}${dup ? " · Already on your list" : ""}</span></span></label></li>`; }).join("");
  $("#cal-start").hidden = true; $("#cal-pick").hidden = false; $("#cal-f").hidden = false;
  calCount();
  const d = $("#cal"); if (!d.open) d.showModal();
}
function calCount() { const n = $$("#cal-list input:checked").length; $("#cal-add").textContent = n ? `Add ${n} task${n > 1 ? "s" : ""}` : "Add"; $("#cal-add").disabled = !n; }
$("#cal-list").addEventListener("change", calCount);
$("#cal-all").onclick = () => { $$("#cal-list input").forEach((x) => x.checked = true); calCount(); };
$("#cal-none").onclick = () => { $$("#cal-list input").forEach((x) => x.checked = false); calCount(); };
$("#cal-back").onclick = () => openCal();
$("#cal-add").onclick = () => {
  const pick = $$("#cal-list input:checked").map((x) => CAL[+x.dataset.ci]);
  if (!pick.length) return;
  pick.forEach((e) => S.tasks.push(newTask({ ...evToTask(e), created: Date.now() })));
  S.started = true; save(); $("#cal").close(); render();
  toast(`Added ${pick.length} task${pick.length > 1 ? "s" : ""} from your calendar.`);
};
$("#cal-paste-go").onclick = () => { const v = $("#cal-text").value.trim(); if (!v) { $("#cal-text").focus(); return; } if (/BEGIN:VCALENDAR/i.test(v)) showPicker(parseICS(v)); else pasteToEditor(v); };
$("#cal-clip").onclick = async () => { try { const v = await navigator.clipboard.readText(); if (v) { $("#cal-text").value = v; } else toast("Clipboard is empty."); } catch (e) { toast("Couldn't read the clipboard. Long-press the box and tap Paste."); } };
$("#cal-file").onchange = async (e) => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try { const t = await f.text(); if (!/BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(t)) { toast("That doesn't look like a calendar file."); return; } showPicker(parseICS(t), f.name); }
  catch (_) { toast("Couldn't read that file."); }
};
// Arrived from the Android share menu
async function takeShared() {
  if (!/[?&]shared=1/.test(location.search)) return;
  history.replaceState(null, "", location.pathname + location.hash);
  let data = null;
  try { const c = await caches.open("nm-share"), r = await c.match("shared.json"); if (r) { data = await r.json(); await c.delete("shared.json"); } } catch (e) {}
  if (!data) { toast("Nothing came through from the share. Try copy and paste instead."); openCal(); return; }
  const ics = (data.files || []).find((x) => /BEGIN:VCALENDAR|BEGIN:VEVENT/i.test(x)) || (/BEGIN:VCALENDAR/i.test(data.text) ? data.text : "");
  if (ics) { showPicker(parseICS(ics)); return; }
  const body = [data.text, ...(data.files || []), data.url && !String(data.text).includes(data.url) ? data.url : ""].filter(Boolean).join("\n");
  pasteToEditor(body, data.title && !/^https?:/i.test(data.title) ? data.title : "");
}

// ---- fidget toys: one page, direct links (#click #wrap #tap #toys) ----
const TOY_IC = {
  click: `<span class="clk-ic toy-ic" aria-hidden="true"></span>`,
  wrap: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="7" cy="7" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="7" cy="17" r="4"/><circle cx="17" cy="17" r="4" class="pp"/></svg>`,
  game: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.6" class="dot"/></svg>`,
  spin: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="4.5" r="2.6"/><circle cx="5.5" cy="16" r="2.6"/><circle cx="18.5" cy="16" r="2.6"/><path d="M10.5 9.6 11 6.8M13.5 9.6 13 6.8M9.6 13.4 7.4 14.6M14.4 13.4 16.6 14.6"/></svg>`,
  breathe: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><rect x="8.5" y="8.5" width="7" height="7" rx="1.5" class="pp"/><circle cx="4" cy="20" r="1.8" class="dot"/></svg>`,
  focus: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" class="dot"/><circle cx="12" cy="12" r="8" class="pp"/></svg>`,
  garden: `<svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8c3-1.5 5-1.5 8 0s5 1.5 8 0 3-1 4-1M2 19c3-1.5 5-1.5 8 0s5 1.5 8 0 3-1 4-1"/><ellipse cx="9" cy="13.5" rx="3.6" ry="2.6" class="dot"/><ellipse cx="17" cy="13" rx="2" ry="1.5" class="dot"/></svg>`,
};
const TOYS = [
  { k: "click", n: "Clicker", h: "click", d: "One big button. Hold it, mash it, change the sound and the look." },
  { k: "wrap", n: "Bubble wrap", h: "wrap", d: "A sheet that never runs out. Drag a finger across to pop a whole row." },
  { k: "spin", n: "Spinner", h: "spin", d: "Flick it and it clicks as it turns, with a buzz on each click if your phone can. Tracks your longest spin." },
  { k: "game", n: "Tap game", h: "tap", d: "Chase the dot. 30 seconds or no timer. Keeps your best score." },
  { k: "breathe", n: "Breathe", h: "breathe", d: "Box breathing. In, hold, out, hold. Follow the dot around the square.", calm: 1 },
  { k: "focus", n: "Focus", h: "focus", d: "Follow a slow light with your eyes. Tap it when it turns gold. No losing.", calm: 1 },
  { k: "garden", n: "Rock garden", h: "garden", d: "Rake sand, move stones. It shifts while you're away, so come back and tend it. Day or night.", calm: 1 },
];
const TOY_H = { click: "click", clicker: "click", stim: "click", wrap: "wrap", bubble: "wrap", bubbles: "wrap", bubblewrap: "wrap", pop: "wrap", tap: "game", game: "game", tapgame: "game",
  spin: "spin", spinner: "spin", fidgetspinner: "spin", breathe: "breathe", breath: "breathe", box: "breathe", boxbreathing: "breathe", focus: "focus", light: "focus", garden: "garden", rocks: "garden", rockgarden: "garden", zen: "garden", sand: "garden" };
const TOY_BR = new Set(["calm", "criticism", "holoverload", "mspain", "mspainflare", "msmood", "caresense", "feeling", "stim", "safetalk", "lost", "msrelapse", "mssleep", "msstart"]);
const TOY_G = new Set(["stim", "caresense", "calm", "feeling", "criticism", "msmood", "mscog", "carestuck", "carestart", "msappt", "anxious", "overwhelmed", "scattered", "bored", "panic", "meltdown", "waiting", "wait"]);
const TOY_Q = /fidget|stim|bubble|wrap|clicker|click|pop|toy|restless|antsy|fidgety|bored|tap game|busy hands|hands|spinner|spin|breath|box|calm down|focus|zen|rock garden|garden|sand|meditat/i;
let toysFrom = "more", toyTask = null, toyN0 = 0;
function toyRow(h) {
  return `<nav class="toy-row" aria-label="Fidget toys">${h ? `<span class="toy-h">${esc(h)}</span>` : ""}<div class="toy-chips">${TOYS.map((t) => `<a class="toy-chip${t.k === "garden" && T2.gPending() ? " need" : ""}" href="#${t.h}" data-clk="${t.k}">${TOY_IC[t.k]}<span>${t.n}</span>${t.k === "garden" && T2.gPending() ? `<i class="sr"> (needs tending)</i>` : ""}</a>`).join("")}<a class="toy-chip all" href="#toys" data-go-toys><svg class="toy-ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg><span>All toys</span></a></div></nav>`;
}
const TOY_CARD = () => `<section class="share-box toy-gcard"><div><h2>Fidget toys</h2><p class="muted sm">Not a guide, but maybe what you were after.</p></div>${toyRow("")}</section>`;
function toyBrief() {
  const sr = S.sitrep || {}, hd = [].concat(sr.head || []);
  return hd.some((h) => ["anxious", "overwhelmed", "scattered", "bored"].includes(h)) || /fidget|restless|antsy|stim|wired|can'?t sit still|bored|panic|breath|on edge/i.test(sr.note || "");
}
async function toyCopy(k) {
  const t = TOYS.find((x) => x.k === k), url = SHARE_URL + "#" + (t ? t.h : "toys");
  try { await navigator.clipboard.writeText(url); toast(`Link copied: ${url.replace(/^https:\/\//, "")}`); }
  catch (e) { window.prompt("Copy this link:", url); }
}
const toyListed = () => S.tasks.find((t) => t.toy && !t.done);
function toyStart(t) { toyTask = t.id; toyN0 = clkToday(); openClk(t.toy === "any" ? undefined : t.toy); }
function toyDone() {
  if (!toyTask) return false;
  const t = S.tasks.find((x) => x.id === toyTask); toyTask = null;
  if (!t || t.done || (clkToday() - toyN0 < 10 && !T2.took())) return false;
  complete(t, 0, true); toast("Fidget break done. Checked off."); return true;
}
function toyTile(t) {
  const x = T2.stats(), extra = { breathe: x.br ? `${x.br} round${x.br === 1 ? "" : "s"} today` : "", focus: x.fo ? `${x.fo} min today` : "", spin: x.sp ? `Longest spin: ${Math.round(x.sp)}s` : "", garden: x.g ? "Needs tending" : x.days > 1 ? `Tended ${x.days} days running` : "" }[t.k];
  return `<article class="toy-tile ${t.k}${t.k === "garden" && x.g ? " need" : ""}"><a class="toy-big" href="#${t.h}" data-clk="${t.k}">${TOY_IC[t.k]}<span class="toy-txt"><b>${t.n}</b><span class="muted sm">${t.d}</span>${extra ? `<span class="toy-x">${extra}</span>` : ""}</span></a><button class="btn ghost sm" data-toy-link="${t.k}">Copy link</button></article>`;
}
const tsBox = () => `<div class="share-box"><div><h2>Text size</h2><p class="muted sm">Makes everything bigger, buttons too.</p></div><div class="chips" role="radiogroup" aria-label="Text size">${[[1, "Normal"], [1.12, "Large"], [1.25, "Larger"]].map(([v, l]) => `<button role="radio" aria-checked="${(S.ts || 1) === v}" data-ts="${v}">${l}</button>`).join("")}</div></div>`;
/* Health and Toolbox tabs */
// v157: two cards instead of five, and the guide lists fold, with a few picks for this time of year up top
var hFold = {};
const HN_SEASON = [[[11, 0, 1], ["homeflu", "homecold", "homesickms"]], [[2, 3, 4], ["homeallergy", "homebites", "homecold"]], [[5, 6, 7, 8], ["homedizzy", "homerash", "homebites"]], [[9, 10], ["homeflu", "homeallergy", "homesickms"]]];
function vHealth() {
  const H = GUIDES.filter((g) => g.grp === "isit" && !meHide(g));
  const HN = GUIDES.filter((g) => g.grp === "home" && !meHide(g));
  const li = (g) => `<li><button class="nd" data-guide="${g.id}"><span class="nd-t">${esc(g.title)}</span><span class="nd-s">${esc(g.short)}</span></button></li>`;
  const mo = new Date().getMonth(), want = (HN_SEASON.find(([M]) => M.includes(mo)) || [, []])[1];
  const pick = want.map((id) => HN.find((g) => g.id === id)).filter(Boolean), restN = HN.filter((g) => !pick.includes(g));
  const h0 = H.filter((g) => g.id === "isitstart"), restH = H.filter((g) => g.id !== "isitstart");
  const fold = (id, t, n, L) => L.length ? `<details class="fold hc-fold" id="${id}"${hFold[id] ? " open" : ""}><summary><b>${t}</b><span class="muted sm">${n}</span></summary><ul class="hc-list">${L.map(li).join("")}</ul></details>` : "";
  const hub = NMSF.hub((S.pf || []).filter((e) => !e.flag && e.d >= isoOff(-6)).length).replace(/<\/section>\s*$/, `${NMP.row()}${NMNF.row()}</section>`);
  return `<section class="list-h"><div><h1>Health</h1><p class="muted">Pain, sick days, fatigue, is it serious, and how you've been. Not medical advice.</p></div></section>
    ${NMSF.followCard()}
    ${hub}
    <section class="share-box hb-rec"><div><p class="eyebrow">Your record</p><h2>Logs and history</h2></div>
      ${NMT.hrow()}
      ${MEDS.row()}
      ${PER.row()}
      ${NIGHT.row()}
      <div class="hb-row"><div><b>Daily routines</b><p class="muted sm">Teeth, meds, meals, water, shower, pets. Checking off logs your trackers.</p></div><button class="btn ghost" data-go-rt>Open</button></div>
      <div class="hb-row"><div><b>How you've been</b><p class="muted sm">Check-in history, patterns, and a summary for your doctor.</p></div><button class="btn ghost" data-go-hx>Open</button></div>
    </section>
    ${NMHX.heatCard()}
    ${HN.length ? `<section class="g-sec home"><div class="g-sec-h"><h2>Home nurse guides</h2></div><p class="muted sm">Sick-day care: what to do, what to watch, when to call.${pick.length ? " Picks for this time of year:" : ""}</p><ul class="hc-list">${pick.map(li).join("")}</ul>${fold("hf-home", "All home nurse guides", `${HN.length} guides, cold to nosebleed`, restN)}</section>` : ""}
    <section class="g-sec isit"><div class="g-sec-h"><h2>Health check: is it serious?</h2></div><p class="muted sm">Each one sorts it: 911 now, today, this week, or watch it.</p><ul class="hc-list">${h0.map(li).join("")}</ul>${fold("hf-isit", "All health checks", `${H.length} checks, heart to head injury`, restH)}</section>
    <section class="sos-line" aria-label="Emergency"><p><b>Emergency?</b> Call 911 first.</p><div class="cta-row"><a class="btn sos sm" href="tel:911">Call 911</a></div></section>`;
}
function bHealth(m) { bindGuideLinks(m); $$(".hc-fold", m).forEach((d) => d.ontoggle = () => { hFold[d.id] = d.open; }); }
function vTools() {
  const T = [["guides", "Field guides", `${GUIDES.length} situations, with steps and sources.`, '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 5v16M8 7h6"/>'],
    ["rt", "Daily routines", "Teeth, meds, meals, pets, chores. Switch on what you need.", '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5 2.5-2.5"/>'],
    ["dates", "Dates", "Holidays, your dates, and today's agenda.", '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
    ["money", "Money", "Bills, budgets, and money guides. Rules of thumb, not financial advice.", '<path d="M12 3v18M16.5 7.5C16 6 14.3 5 12 5 9.2 5 7.5 6.4 7.5 8.3c0 4.4 9 2.6 9 7.2 0 2-1.9 3.5-4.5 3.5-2.4 0-4.2-1-4.8-2.7"/>'],
    ["soc", "Pocket Socrates", "Talk a looping thought through, one question at a time.", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'],
    ["more", "Settings and backup", "Back up, restore, offline, sharing, and how it picks.", '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>']];
  return `<section class="list-h"><div><h1>Toolbox</h1><p class="muted">Everything else, one tap each.</p></div></section>
    <h2 class="toy-gh">Phone tools</h2>${NMK.tiles()}
    <section class="share-box light-box"><div><h2>Flashlight on your home screen</h2><p class="muted sm">Its own red icon. Opens straight to red light, with White and Strobe one tap away. Open it in ${/iPhone|iPad|iPod/.test(navigator.userAgent) ? "Safari, tap Share, then Add to Home Screen" : "Chrome, tap the ⋮ menu, then Add to Home screen"}.</p></div><div class="cta-row"><a class="btn primary" href="light/index.html" target="_blank" rel="noopener">Open it</a><button class="btn ghost" id="light-copy">Copy link</button></div></section>
    <h2 class="toy-gh">The rest</h2>
    <div class="tool-grid">${T.map(([k, h, d, ic]) => `<button class="tool" ${k === "soc" ? "data-soc" : `data-tool="${k}"`}><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg><span><b>${h}</b><span class="muted sm">${d}</span></span></button>`).join("")}</div>
    ${lookBox()}
    ${tsBox()}`;
}
function bTools(m) {
  bindLook(m);
  $$("[data-tool]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tool; if (k === "guides") { gOnly = ""; gPick = null; } go(k); });
  $$("[data-ts]", m).forEach((b) => b.onclick = () => { S.ts = +b.dataset.ts; save(); applyTs(); render(); });
  NMK.bindTiles(m);
  const lc = $("#light-copy", m); if (lc) lc.onclick = async () => { const u = SHARE_URL + "light/index.html"; try { await navigator.clipboard.writeText(u); toast("Link copied. Paste it in Safari or Chrome."); } catch (e) { window.prompt("Copy this link:", u); } };
}
function vToys() {
  const n = clkToday(), best = S.clk.best || 0, on = toyListed();
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  return `<section class="list-h"><div><h1>Fidget toys</h1><p class="muted">Something for your hands, or for slowing down. Everything stays on this phone.</p></div></section>
    <p class="toy-stat"><span><b>${n.toLocaleString()}</b> clicks, pops, and taps today</span><span><b>${best.toLocaleString()}</b> best tap score</span></p>
    ${[["Busy hands", 0], ["Slow down", 1]].map(([h, c]) => `<h2 class="toy-gh">${h}</h2><div class="toy-grid">${TOYS.filter((t) => !!t.calm === !!c).map(toyTile).join("")}</div>`).join("")}
    <section class="share-box"><div><h2>Fidget break on your list</h2><p class="muted sm">A 5-minute task. Start opens a toy. It checks itself off after about 10 clicks, a minute of breathing, or a little raking.</p></div><button class="btn primary" id="toy-add" ${on ? "disabled" : ""}>${on ? "On your list" : "Add it"}</button></section>
    <section class="share-box"><div><h2>One tap away</h2><p class="muted sm">${ios ? "iPhone doesn't do app-icon shortcuts for web apps. Fastest route: the Toys tab. Or save a toy link below as a Safari bookmark." : "Installed the app? Long-press its icon. Clicker, Bubble wrap, Breathe, and Rock garden are in the shortcut menu."}</p></div></section>
    <p class="muted sm toy-urls">Direct links: ${TOYS.map((t) => `<a href="#${t.h}" data-clk="${t.k}">/#${t.h}</a>`).join(" · ")} · <a href="#toys" data-go-toys>/#toys</a></p>`;
}
function bToys(m) {
  $$("[data-toy-link]", m).forEach((b) => b.onclick = () => toyCopy(b.dataset.toyLink));
  const a = $("#toy-add", m); if (a) a.onclick = () => { if (toyListed()) return; const t = newTask({ title: "Fidget break", cat: "selfcare", imp: 1, mins: 5, eff: 1, due: isoOff(0), toy: "any", notes: "Any toy: clicker, bubble wrap, spinner, breathing, focus, or the rock garden. Checks itself off once you've used one for a bit." }); S.tasks.push(t); save(); render(); toast("Added to your list.", () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); }); };
}

// ---- sharing + deep links ----
const SHARE_URL = "https://jamesroy2584-max.github.io/next-move/";
async function shareLink(title, textMsg, url) {
  if (navigator.share) { try { await navigator.share({ title, text: textMsg, url }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); toast("Link copied. Paste it anywhere."); }
  catch (e) { window.prompt("Copy this link:", url); }
}
let pfInit = false, pfReady = false, sfInit = null;
const KIT_H = { nightlight: "night", redlight: "night", flashlight: "flash", torch: "flash", level: "level", plumb: "plumb", plumbbob: "plumb", ruler: "ruler", magnifier: "mag", magnify: "mag", compass: "comp", sound: "snd", decibel: "snd", decibels: "snd", shopmath: "shop", tapemath: "shop", concrete: "shop" };
function openFromHash() {
  if (/^#join=/.test(location.hash)) { const ok = NMSH.fromHash(); history.replaceState(null, "", location.pathname + location.search); if (ok) view = "shared"; return ok; }
  const th = location.hash.toLowerCase().replace(/^#\/?/, "");
  if (TOY_H[th]) { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => openClk(TOY_H[th]), 0); return false; }
  if (window.NMKit && /^[a-z]+$/.test(th) && KIT_H[th]) { history.replaceState(null, "", location.pathname + location.search); setTimeout(() => NMK.open(KIT_H[th]), 0); return false; }
  if (th === "toys" || th === "fidget" || th === "fidgets") { view = "toys"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#move") { view = "fit"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(hurt|pain-?finder|ouch)$/.test(th)) { view = "pf"; pfFrom = "health"; pfInit = true; if (pfReady) NMPF.start(); history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(sick|ill|unwell|tired|fatigue|wiped)$/.test(th)) { view = "sf"; sfFrom = "health"; sfInit = /^(tired|fatigue|wiped)$/.test(th) ? "tired" : th === "unwell" ? "" : "sick"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(cantsleep|cant-sleep|insomnia|awake|sleepless)$/.test(th)) { NIGHT.start(true); view = "night"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(period|periods|cycle|menstrual)$/.test(th)) { view = "per"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(meds|medications?|medicines?|allerg(y|ies))$/.test(th)) { view = "meds"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(nerve|nerves|tingle|numb|rls)$/.test(th)) { view = "nf"; nfFrom = "health"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#hx") { view = "hx"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^(routines?|daily)$/.test(th)) { view = "rt"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (location.hash === "#dates") { view = "dates"; history.replaceState(null, "", location.pathname + location.search); return true; }
  if (/^#(c|s)=/.test(location.hash)) { const ok = gsFromHash(); history.replaceState(null, "", location.pathname + location.search); return ok; }
  if (/^#add=/.test(location.hash)) { const ok = addFromHash(); history.replaceState(null, "", location.pathname + location.search); return ok; }
  const h = (location.hash.match(/^#g=([\w-]+)/) || [])[1];
  if (h && GUIDES.some((g) => g.id === h)) { guideId = h; guideFrom = "guides"; view = "guide"; history.replaceState(null, "", location.pathname + location.search); return true; }
  return false;
}
// #add=<guide>&rep=7&dow=0&tod=pm : one-tap "put this guide on my list as a repeat" (dow 0 = Sunday)
const DOWN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
function addFromHash() {
  const p = new URLSearchParams(location.hash.slice(1)), g = GUIDES.find((x) => x.id === p.get("add")); if (!g) return false;
  const rep = [0, 1, 7, 14, 30, 90, 365].includes(+p.get("rep")) ? +p.get("rep") : 0, dw = p.has("dow") ? Math.min(6, Math.max(0, +p.get("dow") | 0)) : null;
  const tod = Object.hasOwn(TODW, p.get("tod") || "") ? p.get("tod") : null, due = dw == null ? isoOff(0) : isoOff((dw - new Date().getDay() + 7) % 7);
  const o = { title: g.title, cat: "selfcare", mins: MINS.find((x) => x >= g.mins) || 120, eff: g.e, imp: 2, notes: g.steps.join("\n"), photo: { kind: "url", src: `img/g-${g.id}.webp` }, ar: 0.75, guide: g.id, rep, due, ...(tod ? { tod } : {}) };
  const old = S.tasks.find((t) => t.guide === g.id && !t.done);
  if (old) Object.assign(old, { rep, due, ...(tod ? { tod } : {}) }); else S.tasks.push(newTask(o));
  S.started = true; save(); view = "list";
  const when = rep === 7 && dw != null ? `every ${DOWN[dw]}` : rep ? REP_NAME[rep].toLowerCase() : "today";
  setTimeout(() => toast(`${old ? "Updated" : "Added"}: ${g.title}, ${when}${tod ? " " + TOD.find((x) => x[0] === tod)[1].toLowerCase() : ""}. First one ${dueDays(due) === 0 ? "today" : dueDays(due) === 1 ? "tomorrow" : DOWN[dw]}.`), 300);
  return true;
}
NMSH.init({ S: () => S, save: () => save(), render: () => render(), toast: (t) => toast(t), esc: (x) => esc(x), view: () => view, confirm: (a, b) => confirmBox(a, b), shareUrl: () => SHARE_URL, shareLink: (a, b, c) => shareLink(a, b, c), addTask: (title) => { S.tasks.push(newTask({ title, cat: "home", mins: 15 })); S.started = true; save(); } });
addEventListener("hashchange", () => { if (openFromHash()) render(); });
openFromHash();

// ---- offline / install ----
const APP_VER = "Dec 3, 2026 (194)";
const APP_HOME = /github\.io$/.test(location.hostname) ? "GitHub copy" : /pplx\.app$/.test(location.hostname) ? "pplx.app copy" : location.hostname || "local copy";
const OFF = { n: 0, of: 0, ok: "serviceWorker" in navigator, prompt: null, busy: false };
const IOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
const STANDALONE = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
function offStatus() {
  if (!OFF.ok) return `<p class="muted">This browser can't save the app for offline use. Try Chrome, Edge, or Safari.</p>`;
  const full = OFF.of && OFF.n >= OFF.of;
  const line = full ? `<p class="off-ok"><b>Ready offline.</b> All ${G_ALL()} guides and pictures are saved on this device. Works with no signal.</p>`
    : OFF.of ? `<p class="muted"><b>Saving for offline…</b> ${OFF.n} of ${OFF.of} pictures and sounds saved. Keep the app open on Wi-Fi for a minute.</p>`
    : `<p class="muted"><b>Getting ready…</b> Open the app once with internet and it saves itself.</p>`;
  const install = STANDALONE ? `<p class="muted sm">Installed on this device.</p>`
    : OFF.prompt ? `<button class="btn" id="m-install">Add to home screen</button>`
    : IOS ? `<p class="muted sm">To add it to your home screen: tap Share, then <b>Add to Home Screen</b>.</p>`
    : `<p class="muted sm">To add it to your home screen, use your browser's menu: <b>Install app</b> or <b>Add to Home screen</b>.</p>`;
  return `${line}<p class="muted sm">Version ${APP_VER} · ${APP_HOME}. Your tasks always stay on this device. Calling 911 works without data. Ask Perplexity needs internet.</p><div class="cta-row">${install}${full || !OFF.of ? "" : `<button class="btn ghost" id="m-save">Save now</button>`}</div>`;
}
const G_ALL = () => (window.GUIDES || []).length;
function offRefresh() { const b = $("#m-off"); if (b) { b.innerHTML = offStatus(); const m = b.closest("main") || document; bMore(m); } }
if (OFF.ok && location.protocol !== "file:") {
  const hadSW = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((reg) => {
    // Android keeps installed apps paused, so check for updates whenever the app comes back to the screen.
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg?.update?.().catch?.(() => {}); });
    return navigator.serviceWorker.ready;
  }).then((r) => { r.active?.postMessage("save"); }).catch(() => { OFF.ok = false; offRefresh(); });
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadSW || reloaded) return;
    const busy = draftSR || document.querySelector("dialog[open]") || /input|textarea/i.test(document.activeElement?.tagName || "");
    if (busy) { toast("Update ready. It applies next time you open the app."); return; }
    reloaded = true; location.reload();
  });
  navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.t === "offline") { OFF.n = e.data.n; OFF.of = e.data.of; OFF.busy = false; offRefresh(); } });
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); OFF.prompt = e; offRefresh(); });
addEventListener("offline", () => { document.body.classList.add("is-off"); toast("You're offline. Guides and your list still work."); });
addEventListener("online", () => { document.body.classList.remove("is-off"); });
if (!navigator.onLine) document.body.classList.add("is-off");
const fitTask = (key) => S.tasks.find((t) => t.fit === key && !t.done);
function addLinked(o, quiet) {
  if (fitTask(o.fit)) { if (!quiet) toast("Already on your list."); return; }
  const t = newTask({ cat: "selfcare", imp: 2, due: isoOff(0), ...o }); S.tasks.push(t); save(); if (quiet) return;
  toast(`Added to your list${o.rep ? `, repeating every ${o.rep} days` : ""}.`, () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); });
}
function linkDone(key) { const t = fitTask(key); if (!t || repResting(t) || (t.due && dueDays(t.due) > 0)) return false; complete(t, 0, true); return true; }
const NMP = window.NMPain({ $, $$, esc, isoOff, save, toast, S: () => S, back: () => go(painFrom) });
const NMPF = window.NMPainFind({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), back: () => { navBack(); }, NMP, toy: (k) => openClk(k), guide: (id) => { guideFrom = "pf"; guideId = id; go("guide"); }, fit: (c) => openFitAt({ cat: c }), sick: () => openSF(""), nf: () => openNF() });
pfReady = true; if (pfInit) NMPF.start();
const NMSF = window.NMSickFind({ $, $$, esc, isoOff, save, toast, S: () => S, offLog: (sy) => NMT.offFrom(sy, "sf"), render: () => render(), back: () => { navBack(); }, toy: (k) => openClk(k), guide: (id) => { guideFrom = "sf"; guideId = id; go("guide"); }, fit: (c) => openFitAt({ cat: c }), open: (fn) => { if (view !== "sf") sfFrom = view; fn(); window.scrollTo(0, 0); go("sf"); } });
if (sfInit != null) NMSF.start(sfInit);
if (/[?&]qa\b/.test(location.search)) window.__sf = NMSF.qa;
const NMNF = window.NMNerveFind({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), back: () => { navBack(); }, toy: (k) => openClk(k), guide: (id) => { guideFrom = "nf"; guideId = id; go("guide"); }, fit: (c) => openFitAt({ cat: c }) });
if (/[?&]qa\b/.test(location.search)) window.__nf = NMNF.qa;
const MEDS = window.NMMeds({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render() });
if (/[?&]qa\b/.test(location.search)) window.__meds = MEDS.qa;
const PER = window.NMPeriod({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render() });
if (/[?&]qa\b/.test(location.search)) window.__per = PER.qa;
const NIGHT = window.NMNight({ $, $$, esc, isoOff, save, toast, S: () => S, render: () => render(), home: () => go("brief", { root: 1 }),
  park: (t) => { S.tasks.push(newTask({ title: t, due: isoOff(new Date().getHours() < 12 ? 0 : 1), notes: "Parked at night." })); save(); toast("Parked on your list for the morning."); } });
if (/[?&]qa\b/.test(location.search)) window.__nt = NIGHT.qa;
if (/[?&]qa\b/.test(location.search)) window.__fin = (sr) => finishSR(sr); // v179 test hook
const NMK = window.NMKit({ $, $$, esc, save, toast, S: () => S });
const NMHX = window.NMHealth({ $, $$, esc, isoOff, save, render, toast, S: () => S, back: () => go(hxFrom), painInter: (f) => NMP.inter(f), painAreas: (f) => NMPF.areas(f), painHeat: (c) => NMPF.heatFig(c), painRL: () => NMPF.RNAME, painLines: (f) => [...NMP.lines(f), ...NMPF.lines(f), ...NMSF.lines(f), ...NMNF.lines(f)], pfPick: (f) => NMPF.docPick(f) + NMSF.docPick(f) + MEDS.docPick() + PER.docPick(), pfBind: (m, c) => { NMPF.bindPick(m, c); NMSF.bindPick(m, c); MEDS.bindPick(m, c); PER.bindPick(m, c); }, perLines: () => PER.lines(), medLines: (f) => MEDS.lines(f), trkLines: (f) => [...NMT.lines(f), ...RT.lines(f)], painDays: (f) => NMP.days(f) });
const NMF = window.NMFit({ checkin: () => { draftSR = {}; sq = 0; go("sitrep"); }, heat: () => NMHX.heatLine(), pain: () => NMP.fitLine(), $, $$, esc, uid, isoOff, save, render, toast, S: () => S, back: () => go(fitFrom), addLinked, hasLinked: (k) => !!fitTask(k), linkDone, moved: () => NMT.auto("move", "fx") });
const NMT = window.NMTrack({ $, $$, esc, isoOff, save, toast, render: () => render(), S: () => S, medPick: () => MEDS.pick(), sick: () => openSF("sick"), hxDays: (f) => NMHX.days(f), nightLine: (n) => NIGHT.line(n), nightN: () => NIGHT.lastN(), nightWhy: () => NIGHT.lastWhy(),
  taskFor: (k) => { // the open one due now: today's, closest to this time (morning vs evening meds)
    const L = S.tasks.filter((t) => !t.done && t.trk === k && !repResting(t) && !(t.due && dueDays(t.due) > 0)), nm = new Date().getHours() * 60 + new Date().getMinutes();
    const dist = (t) => { if (!t.at) return 720; const [h, mm] = t.at.split(":").map(Number); return Math.abs(h * 60 + mm - nm); };
    return L.sort((a, b) => dist(a) - dist(b))[0] || S.tasks.find((t) => !t.done && t.trk === k); },
  doneTask: (t) => { if (!repResting(t) && !(t.due && dueDays(t.due) > 0)) complete(t, 0, true); },
  addTask: (o) => { const t = newTask({ imp: 2, due: isoOff(0), ...o }); S.tasks.push(t); save(); toast("Added to your list, every day.", () => { S.tasks = S.tasks.filter((x) => x !== t); save(); render(); }); } });
const RT = window.NMRoutines({ $, $$, esc, isoOff, save, toast, render: () => render(), go: (v) => go(v), S: () => S, GUIDES, newTask: (o) => newTask(o), complete: (t) => complete(t), fmtAt, confirmBox, trkOn: () => NMT.on(), unauto: (id, at) => NMT.unauto(id, at),
  bindGuideLinks: (m) => bindGuideLinks(m), openGuide: (id) => { guideFrom = view; guideId = id; go("guide"); }, openRemind: (t) => openRemind(t), cal: (t, st) => calPieces(t, st), icsEvent, icsFold, IS_ANDROID });
const { vFit, bFit, fitCard, leave: fitLeave } = NMF, fitTaskDone = (k) => NMF.taskDone(k);
function openFitAt(o) { NMF.open(o); openFit(); }
const { vMoney, bMoney, bdCard, bEdBind, bAct } = window.NMBudget({ $, $$, esc, uid, isoOff, save, render, toast, confirmBox, S: () => S, rt: () => RT, guide: (id) => { guideFrom = "money"; guideId = id; go("guide"); } });
bEdBind(); dtEdBind(); clkBind(); gsEdBind(); clkApplySkin();
if (view === "sitrep" && planFresh()) view = "brief";
applyTs(); applyTheme(); render(); keepAsk(); NMHX.wxFetch();
document.addEventListener("visibilitychange", () => { if (!document.hidden) NMHX.wxFetch(); });
/* v68: storage protection, text size, voice input, timed-task calendar export */
var KEEP = null; // true = browser promised to keep data
async function keepAsk() {
  try { if (!navigator.storage?.persist) return; KEEP = await navigator.storage.persisted(); if (!KEEP && S.tasks.length + (S.hx?.length || 0) > 0) KEEP = await navigator.storage.persist(); } catch (_) {}
  const k = document.getElementById("m-keep"); if (k) k.innerHTML = keepLine();
}
function keepLine() {
  if (KEEP === true) return `Storage: <b>protected</b>. The browser won't clear it on its own.`;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent), app = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  return `Storage: <b>not protected yet</b>. ${ios && !app ? "On iPhone, Safari can clear sites you haven't opened in a week. Add Next Move to your Home Screen to keep it safe, and" : "The browser could clear it if space runs low, so"} keep backups on.`;
}
/* v138: Light or dark look. "auto" follows the phone. */
const lookBox = () => `<div class="share-box"><div><h2>Look</h2><p class="muted sm">Light is easier for some eyes in daylight. Auto follows your phone.</p></div><div class="chips" role="radiogroup" aria-label="Look">${[["dark", "Dark"], ["light", "Light"], ["auto", "Auto"]].map(([v, l]) => `<button role="radio" aria-checked="${(S.theme || "dark") === v}" data-look="${v}">${l}</button>`).join("")}</div></div>`;
function bindLook(m) { $$("[data-look]", m).forEach((b) => b.onclick = () => { S.theme = b.dataset.look; save(); applyTheme(); render(); }); }
const darkMQ = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
function applyTheme() {
  const t = S.theme || "dark", light = t === "light" || (t === "auto" && darkMQ && darkMQ.matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
  const mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = light ? "#F6F3EC" : "#0E0F11";
}
darkMQ?.addEventListener?.("change", () => { if (S.theme === "auto") applyTheme(); });
function applyTs() { const z = S.ts || 1; document.documentElement.style.zoom = z === 1 ? "" : String(z); }
var SRec = window.SpeechRecognition || window.webkitSpeechRecognition;
function micBtn(id) { return SRec ? `<button type="button" class="mic" data-mic="${id}" aria-label="Speak instead of typing"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>` : ""; }
var recOn = null;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-mic]"); if (!b || !SRec) return; e.preventDefault();
  if (recOn) { recOn.stop(); return; }
  const inp = document.getElementById(b.dataset.mic); if (!inp) return;
  const r = new SRec(); r.lang = navigator.language || "en-US"; r.interimResults = false; r.maxAlternatives = 1; recOn = r; b.classList.add("on"); b.setAttribute("aria-label", "Listening. Tap to stop.");
  r.onresult = (ev) => { const t = ev.results[0][0].transcript.trim(); if (!t) return; inp.value = (inp.value ? inp.value.trim() + " " : "") + t.charAt(0).toUpperCase() + t.slice(1); inp.dispatchEvent(new Event("input", { bubbles: true })); };
  r.onerror = (ev) => { if (ev.error === "not-allowed") toast("Microphone is blocked. Allow it in your browser settings, or use the keyboard's mic."); else if (ev.error !== "aborted" && ev.error !== "no-speech") toast("Couldn't hear that. Try again."); };
  r.onend = () => { recOn = null; b.classList.remove("on"); b.setAttribute("aria-label", "Speak instead of typing"); };
  try { r.start(); } catch (_) { recOn = null; b.classList.remove("on"); }
});
(function micTitle() { const i = document.getElementById("f-title"); if (!i || !SRec || i.parentElement.classList.contains("mic-row")) return; const w = document.createElement("span"); w.className = "mic-row"; i.parentNode.insertBefore(w, i); w.appendChild(i); w.insertAdjacentHTML("beforeend", micBtn("f-title")); })();
function allTimedIcs(aEl) {
  const T = S.tasks.filter((t) => !t.done && t.due && t.at);
  if (!T.length) { aEl.removeAttribute("href"); return 0; }
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Next Move//Tasks//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const t of T) { const [h, mi] = t.at.split(":").map(Number), st = new Date(t.due + "T00:00"); st.setHours(h, mi, 0, 0); const en = new Date(st.getTime() + Math.max(15, t.mins || 15) * 6e4);
    L.push("BEGIN:VEVENT", `UID:${t.id}-all@mynextmove`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART:${icsDate(st)}`, `DTEND:${icsDate(en)}`, `SUMMARY:${icsEsc(t.title)}`, `DESCRIPTION:${icsEsc((t.notes || "").slice(0, 300))}`, t.rep > 0 ? `RRULE:FREQ=DAILY;INTERVAL=${t.rep}` : "",
      "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:-PT10M", "END:VALARM", "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${icsEsc(t.title)}`, "TRIGGER:PT0M", "END:VALARM", "END:VEVENT"); }
  L.push("END:VCALENDAR");
  const old = aEl.href; if (old && old.startsWith("blob:")) URL.revokeObjectURL(old);
  aEl.href = URL.createObjectURL(new Blob([L.filter(Boolean).map(icsFold).join("\r\n")], { type: "text/calendar" })); return T.length;
}
takeShared();
})();

