/* Period tracker (v180). Optional and off until you turn it on. Flow and symptoms per day, cycle math from the days you log,
   a rough next-period estimate, and gentle "worth a doctor visit" notes using ACOG's typical ranges:
   cycles 21 to 35 days, periods up to 7 days, soaking through a pad or tampon every hour is a heavy-bleeding sign, and
   soaking hourly for more than 2 hours with chest pain, shortness of breath, or dizziness needs emergency care.
   Saved on this phone only. Never part of the shared list. In the doctor summary only if you check the box.
   Not birth control and not medical advice. */
window.NMPeriod = function (H) {
"use strict";
const { $, $$, esc, save, toast } = H;
const S = () => H.S();
const P = () => { const p = (S().per ||= {}); p.d ||= {}; return p; };
const today = () => H.isoOff(0);
const FLOW = [[1, "Spotting"], [2, "Light"], [3, "Medium"], [4, "Heavy"]];
const SYM = [["cramps", "Cramps"], ["bloat", "Bloating"], ["head", "Headache"], ["back", "Back pain"], ["breast", "Sore breasts"], ["mood", "Moody"], ["tired", "Tired"], ["gut", "Upset stomach"], ["acne", "Breakouts"], ["soak", "Soaking through in an hour"], ["clots", "Clots quarter-size or bigger"]];
const SL = Object.fromEntries(SYM);
const SAFE = "Soaking a pad or tampon every hour for more than 2 hours, with chest pain, shortness of breath, or feeling faint or dizzy: call 911.";
const D0 = (d) => new Date(d + "T12:00");
const add = (d, n) => { const x = D0(d); x.setDate(x.getDate() + n); return x.toLocaleDateString("en-CA"); };
const diff = (a, b) => Math.round((D0(b) - D0(a)) / 864e5);
const fmt = (d, o) => D0(d).toLocaleDateString(undefined, o || { month: "short", day: "numeric" });
const fmtY = (d) => fmt(d, { month: "short", day: "numeric", year: "numeric" });
const fl = (d) => P().d[d]?.f || 0;

// ---- cycle math ----
// A period starts on a light-or-more day with no light-or-more bleeding in the 2 days before. It runs through the
// last bleeding day (spotting counts) before a 2-day gap.
function periods() {
  const days = Object.keys(P().d).filter((d) => fl(d) >= 1).sort(), out = [];
  for (const d of days) {
    if (fl(d) < 2) continue;
    if (out.length && diff(out[out.length - 1].end, d) <= 2) { out[out.length - 1].end = d; continue; }
    if (fl(add(d, -1)) >= 2 || fl(add(d, -2)) >= 2) continue;
    out.push({ s: d, end: d });
  }
  out.forEach((p) => { let e = p.end; while (fl(add(e, 1)) >= 1) e = add(e, 1); p.end = e; p.len = diff(p.s, e) + 1; });
  out.forEach((p, i) => { if (out[i + 1]) p.cyc = diff(p.s, out[i + 1].s); });
  return out;
}
const inPeriod = (d, Ps) => Ps.some((p) => d >= add(p.s, -2) && d <= add(p.end, 2));
function stats() {
  const Ps = periods(), C = Ps.filter((p) => p.cyc).slice(-6).map((p) => p.cyc), L = Ps.slice(-6).map((p) => p.len);
  const avg = (a) => a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null;
  const last = Ps[Ps.length - 1] || null, ac = avg(C);
  return { Ps, C, last, ac, lo: C.length ? Math.min(...C) : null, hi: C.length ? Math.max(...C) : null, al: avg(L), day: last ? diff(last.s, today()) + 1 : null, next: last && ac ? add(last.s, ac) : null };
}
function flags(st) {
  st ||= stats(); const F = [], { Ps, C } = st, from90 = H.isoOff(-89);
  const odd = C.filter((c) => c < 21 || c > 35);
  if (odd.length >= 2 || (C.length && C.length < 3 && odd.length)) F.push(`${odd.length} of your last ${C.length} cycle${C.length === 1 ? " was" : "s were"} shorter than 21 days or longer than 35. That's outside the usual range and worth a doctor visit.`);
  const long = Ps.slice(-3).filter((p) => p.len > 7 && p.end < today());
  if (long.length) F.push(`Your period starting ${fmt(long[long.length - 1].s)} lasted ${long[long.length - 1].len} days. Bleeding more than 7 days is worth a doctor visit.`);
  const sn = (k) => Object.entries(P().d).filter(([d, v]) => d >= from90 && v.s?.includes(k)).length;
  if (sn("soak")) F.push(`Soaking through in an hour, on ${sn("soak")} day${sn("soak") === 1 ? "" : "s"} lately. That's a sign of heavy bleeding, worth a doctor visit. Heavy periods can also leave you low on iron.`);
  if (sn("clots")) F.push(`Clots quarter-size or bigger, on ${sn("clots")} day${sn("clots") === 1 ? "" : "s"} lately. Another heavy-bleeding sign worth mentioning.`);
  const btw = Object.keys(P().d).filter((d) => d >= from90 && fl(d) >= 1 && !inPeriod(d, Ps));
  if (btw.length) F.push(`Bleeding or spotting between periods on ${btw.length} day${btw.length === 1 ? "" : "s"}. Worth mentioning to your doctor.`);
  if (st.last && st.day > 90 && P().on) F.push(`No period logged in ${st.day - 1} days. If that's real and not just a gap in logging, 3 months without one is worth a doctor visit.`);
  return F;
}

// ---- screen ----
let sel = null;
function start() { sel = null; }
function back() { return false; }
function cal(st) { // the last 6 weeks, Sunday first, tap a day to log it
  const t = today(), first = add(t, -(35 + D0(t).getDay())), cells = [];
  for (let i = 0; i < 42; i++) { const d = add(first, i), f = fl(d), fut = d > t, est = st.next && d >= st.next && d < add(st.next, st.al || 5) && !f;
    cells.push(`<button type="button" class="pe-c f${f}${d === sel ? " sel" : ""}${d === t ? " now" : ""}${est ? " est" : ""}" data-pe-day="${d}" ${fut ? "disabled" : ""} aria-label="${esc(fmt(d, { weekday: "short", month: "short", day: "numeric" }))}${f ? ", " + FLOW[f - 1][1].toLowerCase() : ""}${est ? ", estimate" : ""}">${D0(d).getDate()}</button>`); }
  return `<div class="pe-cal" role="group" aria-label="Last 6 weeks">${["S", "M", "T", "W", "T", "F", "S"].map((x) => `<span class="pe-dow" aria-hidden="true">${x}</span>`).join("")}${cells.join("")}</div>
    <p class="pe-key muted fine">${[["f1", "Spotting"], ["f2", "Light"], ["f3", "Medium"], ["f4", "Heavy"], ...(st.next ? [["est", "Estimate"]] : [])].map(([c, l]) => `<span><i class="pe-c ${c}"></i>${l}</span>`).join("")}</p>`;
}
function view() {
  const p = P(), n = Object.keys(p.d).length;
  const head = `<section class="list-h"><div><p class="eyebrow">Health</p><h1>Period tracker</h1><p class="muted">Optional. Flow, symptoms, and how long your cycles run. Saved on this phone only, never shared, never in the shared list.</p></div></section>`;
  if (!p.on) return head + `<section class="fx-sec"><p class="sm">Log the days you bleed and anything that comes with it. After a couple of cycles you get your usual cycle length, a rough guess at the next one, and plain notes on anything a doctor would want to hear about.</p><div class="cta-row"><button class="btn primary" data-pe="on">Turn on</button></div>${n ? `<p class="muted sm">Off. Your ${n} logged day${n === 1 ? "" : "s"} are kept until you delete them.</p><button class="btn ghost sm" data-pe="del">Delete period data</button>` : ""}</section>`;
  const st = stats(), d = sel || today(), e = p.d[d] || {}, F = flags(st);
  const sum = st.last ? `<p class="pe-big">Day ${st.day}</p><p class="sm">Last period started ${esc(fmt(st.last.s))}${st.last.end >= add(today(), -1) && st.day <= 10 ? "" : `, lasted ${st.last.len} day${st.last.len === 1 ? "" : "s"}`}.</p>${st.ac ? `<p class="sm">Your cycles: about ${st.ac} days${st.C.length > 1 && st.lo !== st.hi ? ` (${st.lo} to ${st.hi})` : ""}, from ${st.C.length} cycle${st.C.length === 1 ? "" : "s"}.</p>${st.next ? `<p class="sm">Next one: ${st.next >= today() ? `around <b>${esc(fmt(st.next))}</b>, give or take a few days` : `was guessed for ${esc(fmt(st.next))}. Cycles shift with stress, illness, and sleep`}.</p>` : ""}` : `<p class="muted sm">Log one more period to see your cycle length.</p>`}` : `<p class="muted sm">Nothing yet. Tap the first day of your last period on the calendar, or log today.</p>`;
  return head + `
    <section class="fx-sec pe-sum">${sum}</section>
    <section class="fx-sec pe-log"><h2>${d === today() ? "Today" : esc(fmt(d, { weekday: "long", month: "short", day: "numeric" }))}</h2>
      <div class="fld"><span>Bleeding</span><div class="chips" role="radiogroup" aria-label="Bleeding">${FLOW.map(([v, l]) => `<button type="button" role="radio" aria-checked="${e.f === v}" data-pe-f="${v}">${l}</button>`).join("")}</div></div>
      <div class="fld"><span>Anything else? <em>(optional)</em></span><div class="chips">${SYM.map(([k, l]) => `<button type="button" aria-pressed="${!!e.s?.includes(k)}" data-pe-s="${k}">${esc(l)}</button>`).join("")}</div></div>
      ${e.f === 4 || e.s?.includes("soak") ? `<p class="pe-safe sm"><b>${esc(SAFE)}</b></p>` : ""}
      ${d !== today() ? `<button class="btn ghost sm" data-pe="today">Back to today</button>` : ""}
    </section>
    <section class="fx-sec"><h2>Last 6 weeks</h2><p class="muted sm">Tap a day to log or fix it.</p>${cal(st)}</section>
    ${F.length ? `<div class="trk-worth"><h3>Worth mentioning</h3><ul class="hx-pat">${F.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
    ${st.Ps.length ? `<section class="fx-sec"><h2>Past periods</h2><ul class="trk-recent">${st.Ps.slice(-6).reverse().map((x) => `<li><span><b>${esc(fmtY(x.s))}</b> <span class="muted sm">${x.len} day${x.len === 1 ? "" : "s"}${x.cyc ? ` · next came ${x.cyc} days later` : ""}</span></span></li>`).join("")}</ul></section>` : ""}
    <p class="muted fine">Estimates only, from what you log. Not birth control and not medical advice.</p>
    <div class="cta-row"><button class="btn ghost sm" data-pe="off">Turn off</button><button class="btn ghost sm" data-pe="del">Delete period data</button></div>`;
}
function bind(m) {
  const p = P(), d = () => sel || today(), ent = () => (p.d[d()] ||= {}), tidy = () => { const e = p.d[d()]; if (e && !e.f && !e.s?.length) delete p.d[d()]; };
  $$("[data-pe]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.pe;
    if (a === "on") { p.on = true; save(); H.render(); toast("Period tracker on. Phone only."); }
    else if (a === "off") { p.on = false; save(); H.render(); toast("Off. Your logs are kept until you delete them."); }
    else if (a === "del") { if (!confirm("Delete all period logs? This can't be undone.")) return; p.d = {}; p.doc = false; save(); H.render(); toast("Period data deleted."); }
    else if (a === "today") { sel = null; H.render(); }
  });
  $$("[data-pe-f]", m).forEach((b) => b.onclick = () => { const v = +b.dataset.peF, e = ent(); e.f = e.f === v ? undefined : v; if (!e.f) delete e.f; tidy(); save(); H.render(); });
  $$("[data-pe-s]", m).forEach((b) => b.onclick = () => { const k = b.dataset.peS, e = ent(); e.s ||= []; const j = e.s.indexOf(k); if (j >= 0) e.s.splice(j, 1); else e.s.push(k); if (!e.s.length) delete e.s; tidy(); save(); H.render(); });
  $$("[data-pe-day]", m).forEach((b) => b.onclick = () => { sel = b.dataset.peDay === today() ? null : b.dataset.peDay; H.render(); $(".pe-log")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); });
}

// ---- hooks: Health hub row, doctor summary ----
function row() {
  const p = P(), st = p.on ? stats() : null;
  return `<div class="hb-row"><div><b>Period tracker</b><p class="muted sm">${p.on ? (st.last ? `Day ${st.day}.${st.next && st.next >= today() ? ` Next around ${esc(fmt(st.next))}.` : ""}` : "On. Nothing logged yet.") : "Optional. Flow, symptoms, and cycle length. Phone only."}</p></div><button class="btn ghost" data-go-per>${p.on ? "Open" : "Set up"}</button></div>`;
}
function docPick() {
  if (!Object.keys(P().d).length) return "";
  const on = !!P().doc;
  return `<div class="pf-pick"><p class="sm"><b>Period tracker</b> <span class="muted">Left out unless you add it.</span></p><div class="pf-opts"><button type="button" class="pf-step${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-pe-doc><span class="pf-box" aria-hidden="true"></span><span><b>Add my period log</b><span class="sm">Cycle length, period length, flow, and symptoms</span></span></button></div></div>`;
}
function bindPick(m, changed) { const b = $("[data-pe-doc]", m); if (b) b.onclick = () => { P().doc = !P().doc; save(); b.classList.toggle("on", P().doc); b.setAttribute("aria-checked", P().doc); changed(); }; }
function lines() {
  const p = P(); if (!p.doc || !Object.keys(p.d).length) return [];
  const st = stats(), yr = H.isoOff(-364), E = Object.entries(p.d).filter(([d]) => d >= yr), L = ["", "Period log (self-reported, last 12 months):"];
  if (st.last) L.push(`- Last period started ${fmtY(st.last.s)}.`);
  if (st.C.length) L.push(`- Cycle length: about ${st.ac} days${st.lo !== st.hi ? ` (range ${st.lo} to ${st.hi})` : ""}, ${st.C.length} cycle${st.C.length === 1 ? "" : "s"}.`);
  if (st.al) L.push(`- Period length: about ${st.al} days.`);
  const fc = [0, 0, 0, 0]; E.forEach(([, v]) => { if (v.f) fc[v.f - 1]++; });
  if (fc.some(Boolean)) L.push(`- Flow days: ${FLOW.map(([, l], i) => fc[i] ? `${l.toLowerCase()} ${fc[i]}` : "").filter(Boolean).join(", ")}.`);
  const sc = {}; E.forEach(([, v]) => (v.s || []).forEach((k) => sc[k] = (sc[k] || 0) + 1));
  const top = Object.entries(sc).sort((a, b) => b[1] - a[1]).slice(0, 6);
  if (top.length) L.push(`- Logged with it: ${top.map(([k, n]) => `${SL[k].toLowerCase()} ${n} day${n === 1 ? "" : "s"}`).join(", ")}.`);
  flags(st).forEach((f) => L.push("- Noted: " + f.split(". ")[0] + "."));
  return L;
}
const qa = () => ({ st: stats(), flags: flags(), lines: lines() });
return { view, bind, start, back, row, docPick, bindPick, lines, qa };
};
