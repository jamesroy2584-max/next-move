/* My meds (v178): the answer to "what are you taking, and how much?" when your mind goes blank at the front desk.
   A list of meds with dose, how often, what for, and who prescribed it. Allergies up top. Dose changes keep the old dose
   with dates. One tap opens a big plain card to hand to staff or read off, or copies the list for an intake form.
   Saved on this phone only. Never part of the shared list. Goes in the doctor summary only if you check the box.
   No interaction checks: that's a pharmacist's job. Not medical advice. */
window.NMMeds = function (H) {
"use strict";
const { $, $$, esc, save, toast } = H;
const S = () => H.S();
const M = () => { const m = (S().meds ||= {}); m.list ||= []; m.allg ||= []; return m; };
const today = () => H.isoOff(0);
const uid = () => "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const HOW = [["1d", "Once a day"], ["2d", "Twice a day"], ["3d", "3 times a day"], ["bed", "At bedtime"], ["wk", "Once a week"], ["4wk", "Every 4 weeks"], ["prn", "Only when needed"], ["oth", "Other"]];
const HOWW = { "1d": "once a day", "2d": "twice a day", "3d": "3 times a day", bed: "at bedtime", wk: "once a week", "4wk": "every 4 weeks", prn: "as needed" };
const TY = [["rx", "Prescription"], ["otc", "Over the counter"], ["sup", "Vitamin or supplement"]];
const howTxt = (x) => (x.hw === "oth" ? (x.ho || "").trim() : HOWW[x.hw] || "");
const prn = (x) => x.hw === "prn";
const fmt = (d, o) => d ? new Date(d + "T12:00").toLocaleDateString(undefined, o || { month: "short", day: "numeric", year: "numeric" }) : "";
const mo = (d) => fmt(d, { month: "short", year: "numeric" });
const cur = () => M().list.filter((x) => !x.off);
const past = () => M().list.filter((x) => x.off);
const byName = (a, b) => (a.n || "").localeCompare(b.n || "");
const line = (x) => [x.n, x.ds].filter(Boolean).join(" ") + (howTxt(x) ? `, ${howTxt(x)}` : "") + (x.w ? `, for ${x.w}` : "") + (x.ty === "otc" ? " (over the counter)" : x.ty === "sup" ? " (supplement)" : "");
const sub = (x) => [x.st ? `since ${mo(x.st)}` : "", x.by ? `prescribed by ${x.by}` : ""].filter(Boolean).join(" · ");
const oldTxt = (h) => [h.ds, h.hw ? howTxt(h) : ""].filter(Boolean).join(", ");
const yrAgo = () => H.isoOff(-365);
const changes = (from) => M().list.flatMap((x) => (x.h || []).filter((h) => h.d >= from).map((h, i, A) => ({ x, h, to: (x.h || [])[x.h.indexOf(h) + 1] || x }))).sort((a, b) => b.h.d.localeCompare(a.h.d));
const allgTxt = () => { const m = M(); return m.allg.length ? m.allg.map((a) => a.n + (a.r ? ` (${a.r})` : "")).join("; ") : m.nka ? "No known drug allergies" : ""; };
const reviewed = () => M().rv || "";
const touch = () => { M().rv = today(); };

// ---- plain text: for intake forms, portals, and the doctor summary ----
function text(opts = {}) {
  const C = cur().sort(byName), R = C.filter((x) => !prn(x)), P = C.filter(prn), m = M(), ch = changes(yrAgo()), st = past().filter((x) => x.off.d >= yrAgo());
  const L = [`My medicines${reviewed() ? ` (checked ${fmt(reviewed())})` : ""}:`];
  if (!C.length) L.push("- None listed.");
  R.forEach((x) => L.push("- " + line(x) + "."));
  if (P.length) { L.push("As needed:"); P.forEach((x) => L.push("- " + line(x) + ".")); }
  L.push(`Allergies: ${allgTxt() || "not listed"}.`);
  if (ch.length) { L.push("Dose changes in the last year:"); ch.forEach(({ x, h, to }) => L.push(`- ${x.n}: ${oldTxt(h) || "earlier dose"} until ${fmt(h.d)}, then ${oldTxt(to) || "new dose"}.`)); }
  if (st.length) { L.push("Stopped in the last year:"); st.forEach((x) => L.push(`- ${[x.n, x.ds].filter(Boolean).join(" ")}, stopped ${fmt(x.off.d)}${x.off.why ? ` (${x.off.why})` : ""}.`)); }
  if (m.ph && !opts.noPh) L.push(`Pharmacy: ${m.ph}.`);
  return L.join("\n");
}

// ---- screens: list, edit, staff card ----
let mode = "list", dr = null, stopFor = null;
function start() { mode = "list"; dr = null; stopFor = null; }
function back() { if (mode !== "list") { mode = "list"; dr = null; stopFor = null; H.render(); window.scrollTo(0, 0); return true; } return false; }
const chip = (attr, k, l, on) => `<button type="button" role="radio" aria-checked="${on}" data-${attr}="${k}">${esc(l)}</button>`;

function vList() {
  const C = cur().sort(byName), R = C.filter((x) => !prn(x)), P = C.filter(prn), Ps = past().sort((a, b) => b.off.d.localeCompare(a.off.d)), m = M();
  const card = (x) => { const hs = (x.h || []).slice(-3).reverse(); return `<li class="mm-it"><div><b>${esc([x.n, x.ds].filter(Boolean).join(" "))}</b><span class="sm">${esc([howTxt(x), x.w ? "for " + x.w : ""].filter(Boolean).join(" · "))}</span>${sub(x) ? `<span class="muted sm">${esc(sub(x))}</span>` : ""}${hs.length ? `<span class="muted sm">Before: ${hs.map((h) => esc(`${oldTxt(h) || "earlier dose"} until ${fmt(h.d)}`)).join("; ")}</span>` : ""}</div><button class="btn ghost sm" data-mm-ed="${esc(x.id)}" aria-label="Edit ${esc(x.n)}">Edit</button></li>`; };
  return `<section class="list-h"><div><h1>My meds</h1><p class="muted">For when someone asks what you take and how much. Saved on this phone only, never shared.</p></div></section>
    ${C.length || m.allg.length || m.nka ? `<div class="cta-row mm-top"><button class="btn primary lg" data-mm="card">Show staff</button><button class="btn ghost" data-mm="copy">Copy list</button></div>` : ""}
    <section class="fx-sec mm-sec"><h2>Allergies</h2>
      ${m.allg.length ? `<ul class="mm-list">${m.allg.map((a, i) => `<li class="mm-it"><div><b>${esc(a.n)}</b>${a.r ? `<span class="sm">${esc(a.r)}</span>` : ""}</div><button class="btn ghost sm" data-mm-ax="${i}" aria-label="Remove ${esc(a.n)}">Remove</button></li>`).join("")}</ul>` : m.nka ? `<p class="sm"><b>No known drug allergies.</b></p>` : `<p class="muted sm">Medicine, food, latex, tape. Staff ask this almost every time.</p>`}
      <form class="mm-af" id="mm-af"><label class="fld"><span>Allergic to</span><input id="mm-an" autocomplete="off" placeholder="Like: penicillin, latex"></label><label class="fld"><span>What happens <em>(optional)</em></span><input id="mm-ar" autocomplete="off" placeholder="Like: hives"></label><button class="btn ghost" type="submit">Add allergy</button></form>
      ${m.allg.length ? "" : `<div class="chips"><button type="button" role="checkbox" aria-checked="${!!m.nka}" data-mm="nka">No known drug allergies</button></div>`}
    </section>
    <section class="fx-sec mm-sec"><h2>Taking now</h2>
      ${R.length ? `<ul class="mm-list">${R.map(card).join("")}</ul>` : P.length ? "" : `<p class="muted sm">Nothing yet. Add each med once, the way it reads on the bottle or box. Shots, infusions, inhalers, and creams count too.</p>`}
      ${P.length ? `<h3 class="mm-h3">As needed</h3><ul class="mm-list">${P.map(card).join("")}</ul>` : ""}
      <div class="cta-row"><button class="btn ${C.length ? "ghost" : "primary"}" data-mm="add">Add a med</button>${C.length ? `<button class="btn ghost" data-mm="ok">Still right</button>` : ""}</div>
      ${reviewed() ? `<p class="muted fine">Last checked ${esc(fmt(reviewed()))}.</p>` : ""}
    </section>
    ${Ps.length ? `<details class="fold mm-past"><summary><b>Stopped</b><span class="muted sm">${Ps.length}</span></summary><ul class="mm-list">${Ps.map((x) => `<li class="mm-it"><div><b>${esc([x.n, x.ds].filter(Boolean).join(" "))}</b><span class="muted sm">${esc([x.st ? mo(x.st) + " to " + fmt(x.off.d) : "stopped " + fmt(x.off.d), x.off.why].filter(Boolean).join(" · "))}</span></div><button class="btn ghost sm" data-mm-re="${esc(x.id)}">Taking again</button></li>`).join("")}</ul></details>` : ""}
    <section class="fx-sec mm-sec"><h2>Pharmacy</h2><label class="fld"><span class="sr">Pharmacy name and phone</span><input id="mm-ph" autocomplete="off" placeholder="Name and phone (optional)" value="${esc(m.ph || "")}"></label></section>
    <p class="muted fine mm-fine">Not sure two meds are OK together? Ask your pharmacist; it's free and it's their job. This list doesn't check. Not medical advice.</p>`;
}

function vEdit() {
  const x = dr, ex = M().list.find((y) => y.id === x.id), chg = ex && (ex.ds !== x.ds || ex.hw !== x.hw || (ex.hw === "oth" && ex.ho !== x.ho));
  if (stopFor) return `<section class="list-h"><div><p class="eyebrow">My meds</p><h1>Stop ${esc(ex.n)}</h1><p class="muted">It moves to Stopped, with the date, so you can still answer "have you tried this before?"</p></div></section>
    <section class="fx-sec mm-form"><label class="fld"><span>Last day</span><input type="date" id="mm-sd" value="${esc(stopFor.d)}" max="${today()}"></label>
    <label class="fld"><span>Why <em>(optional)</em></span><input id="mm-sw" autocomplete="off" placeholder="Side effects, didn't help, course finished" value="${esc(stopFor.why || "")}"></label>
    <div class="pf-nav"><button class="btn ghost" data-mm="stopx">Cancel</button><button class="btn primary lg" data-mm="stopok">Stop it</button></div></section>`;
  return `<section class="list-h"><div><p class="eyebrow">My meds</p><h1>${ex ? "Edit " + esc(ex.n) : "Add a med"}</h1><p class="muted">Copy it from the bottle or box. Only the name is needed.</p></div></section>
    <form class="fx-sec mm-form" id="mm-f" autocomplete="off">
      <label class="fld"><span>Name</span><input id="mm-n" value="${esc(x.n || "")}" placeholder="Like: pregabalin" required></label>
      <label class="fld"><span>Dose <em>(how much each time)</em></span><input id="mm-ds" value="${esc(x.ds || "")}" placeholder="Like: 150 mg, 1 tablet, 2 puffs"></label>
      <div class="fld"><span>How often</span><div class="chips" role="radiogroup" aria-label="How often">${HOW.map(([k, l]) => chip("mm-hw", k, l, x.hw === k)).join("")}</div></div>
      ${x.hw === "oth" ? `<label class="fld"><span>Say how often</span><input id="mm-ho" value="${esc(x.ho || "")}" placeholder="Like: every 6 months"></label>` : ""}
      <label class="fld"><span>What it's for <em>(optional)</em></span><input id="mm-w" value="${esc(x.w || "")}" placeholder="Like: nerve pain"></label>
      <div class="fld"><span>Kind <em>(optional)</em></span><div class="chips" role="radiogroup" aria-label="Kind">${TY.map(([k, l]) => chip("mm-ty", k, l, x.ty === k)).join("")}</div></div>
      <label class="fld"><span>Prescribed by <em>(optional)</em></span><input id="mm-by" value="${esc(x.by || "")}" placeholder="Like: Dr. Lee, neurology"></label>
      <label class="fld"><span>Started <em>(optional, a guess is fine)</em></span><input type="date" id="mm-st" value="${esc(x.st || "")}" max="${today()}"></label>
      ${chg ? `<div class="pf-wrap mm-chg"><p class="sm"><b>Dose or timing changed.</b> Was ${esc(oldTxt(ex) || "blank")}.</p><div class="chips" role="radiogroup" aria-label="Kind of change">${chip("mm-real", "1", "Real change: keep the old dose in history", x.real !== false)}${chip("mm-real", "0", "Just fixing a typo", x.real === false)}</div></div>` : ""}
      <div class="pf-nav"><button class="btn ghost" type="button" data-mm="cancel">Cancel</button><button class="btn primary lg" type="submit">Save</button></div>
      ${ex ? `<div class="cta-row mm-more"><button class="btn ghost sm" type="button" data-mm="stop">Stopped taking it</button><button class="btn ghost sm" type="button" data-mm="del">Delete (added by mistake)</button></div>` : ""}
    </form>`;
}

function vCard() {
  const C = cur().sort(byName), R = C.filter((x) => !prn(x)), P = C.filter(prn), m = M(), ch = changes(yrAgo()).slice(0, 6);
  const it = (x) => `<li><b>${esc([x.n, x.ds].filter(Boolean).join(" "))}</b><span>${esc([howTxt(x), x.w ? "for " + x.w : ""].filter(Boolean).join(", "))}</span></li>`;
  return `<section class="mm-card" aria-label="Medicine list for staff">
    <div class="mm-ch"><h1>My medicines</h1><button class="btn ghost" data-mm="done">Done</button></div>
    <p class="mm-al${m.allg.length ? " on" : ""}"><b>Allergies:</b> ${esc(allgTxt() || "not listed")}</p>
    ${R.length ? `<ul>${R.map(it).join("")}</ul>` : ""}
    ${P.length ? `<h2>As needed</h2><ul>${P.map(it).join("")}</ul>` : ""}
    ${!C.length ? `<p>No medicines listed.</p>` : ""}
    ${ch.length ? `<h2>Recent dose changes</h2><ul class="mm-cc">${ch.map(({ x, h, to }) => `<li><span>${esc(x.n)}: ${esc(oldTxt(h) || "earlier dose")} until ${esc(fmt(h.d))}, now ${esc(oldTxt(to) || "new dose")}</span></li>`).join("")}</ul>` : ""}
    ${m.ph ? `<p class="mm-ph"><b>Pharmacy:</b> ${esc(m.ph)}</p>` : ""}
    <p class="mm-ft">${reviewed() ? `Checked ${esc(fmt(reviewed()))}. ` : ""}From my own list, kept in the Next Move app.</p>
  </section>`;
}
function view() { return mode === "card" ? vCard() : mode === "edit" ? vEdit() : vList(); }

function readForm(m) {
  const g = (id) => $("#" + id, m); if (!dr || !g("mm-n")) return;
  dr.n = g("mm-n").value.trim(); dr.ds = g("mm-ds").value.trim(); dr.w = g("mm-w").value.trim(); dr.by = g("mm-by").value.trim(); dr.st = g("mm-st").value || "";
  if (g("mm-ho")) dr.ho = g("mm-ho").value.trim();
}
function bind(m) {
  const re = (top) => { H.render(); if (top) window.scrollTo(0, 0); };
  $$("[data-mm]", m).forEach((b) => b.onclick = async () => {
    const a = b.dataset.mm, ms = M();
    if (a === "card") { mode = "card"; re(true); }
    else if (a === "done") { mode = "list"; re(true); }
    else if (a === "copy") { try { await navigator.clipboard.writeText(text()); toast("Copied. Paste it into the intake form or portal."); } catch (_) { toast("Couldn't copy here. Show staff works offline."); } }
    else if (a === "add") { dr = { id: uid(), hw: "", ty: "" }; mode = "edit"; re(true); }
    else if (a === "ok") { touch(); save(); toast("Marked as checked today."); re(); }
    else if (a === "nka") { ms.nka = !ms.nka; touch(); save(); re(); }
    else if (a === "cancel") { mode = "list"; dr = null; re(true); }
    else if (a === "stop") { readForm(m); stopFor = { d: today(), why: "" }; re(true); }
    else if (a === "stopx") { stopFor = null; re(true); }
    else if (a === "stopok") { const ex = ms.list.find((y) => y.id === dr.id); if (ex) { ex.off = { d: $("#mm-sd", m).value || today(), why: $("#mm-sw", m).value.trim() }; touch(); save(); toast(`${ex.n} moved to Stopped.`); } mode = "list"; dr = null; stopFor = null; re(true); }
    else if (a === "del") { const i = ms.list.findIndex((y) => y.id === dr.id); if (i >= 0 && confirm(`Delete ${ms.list[i].n}? Use "Stopped taking it" instead if you really took it.`)) { ms.list.splice(i, 1); save(); mode = "list"; dr = null; re(true); } }
  });
  $$("[data-mm-ed]", m).forEach((b) => b.onclick = () => { const x = M().list.find((y) => y.id === b.dataset.mmEd); if (!x) return; dr = JSON.parse(JSON.stringify(x)); mode = "edit"; re(true); });
  $$("[data-mm-re]", m).forEach((b) => b.onclick = () => { const x = M().list.find((y) => y.id === b.dataset.mmRe); if (!x) return; delete x.off; touch(); save(); toast(`${x.n} is back on your list.`); re(); });
  $$("[data-mm-ax]", m).forEach((b) => b.onclick = () => { M().allg.splice(+b.dataset.mmAx, 1); touch(); save(); re(); });
  const tog = (attr, key, clear) => $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => { readForm(m); const v = b.getAttribute("data-" + attr); dr[key] = dr[key] === v && clear ? "" : v; re(); });
  tog("mm-hw", "hw", false); tog("mm-ty", "ty", true);
  $$("[data-mm-real]", m).forEach((b) => b.onclick = () => { readForm(m); dr.real = b.dataset.mmReal === "1"; re(); });
  const af = $("#mm-af", m); if (af) af.onsubmit = (e) => { e.preventDefault(); const n = $("#mm-an", m).value.trim(); if (!n) { toast("Type what you're allergic to first, like penicillin."); $("#mm-an", m).focus(); return; } M().allg.push({ n, r: $("#mm-ar", m).value.trim() }); M().nka = false; touch(); save(); re(); toast(`${n} added to allergies.`); };
  const ph = $("#mm-ph", m); if (ph) ph.onchange = () => { M().ph = ph.value.trim(); save(); };
  const f = $("#mm-f", m); if (f) f.onsubmit = (e) => {
    e.preventDefault(); readForm(m); if (!dr.n) { toast("Add the name first, the way it reads on the bottle."); $("#mm-n", m)?.focus(); return; }
    const L = M().list, i = L.findIndex((y) => y.id === dr.id), ex = L[i];
    const x = { id: dr.id, n: dr.n, ds: dr.ds, hw: dr.hw, ho: dr.hw === "oth" ? dr.ho : "", w: dr.w, ty: dr.ty, by: dr.by, st: dr.st, h: ex?.h || [], at: ex?.at || Date.now() };
    if (ex && dr.real !== false && (ex.ds !== x.ds || ex.hw !== x.hw || ex.ho !== x.ho) && (ex.ds || ex.hw)) x.h = [...x.h, { d: today(), ds: ex.ds, hw: ex.hw, ho: ex.ho }].slice(-20);
    if (i >= 0) L[i] = x; else L.push(x);
    touch(); save(); toast(ex ? "Saved." : `${x.n} added.`); mode = "list"; dr = null; re(true);
  };
  // the edit form re-renders on chip taps; keep typed text
  if (f) $$("input", f).forEach((inp) => inp.oninput = () => readForm(m));
}

// ---- hooks: Health hub row, doctor summary, Meds tracker ----
function row() {
  const n = cur().length;
  return `<div class="hb-row"><div><b>My meds</b><p class="muted sm">${n ? `${n} med${n === 1 ? "" : "s"}${M().allg.length ? `, ${M().allg.length} allerg${M().allg.length === 1 ? "y" : "ies"}` : ""}. One tap to show staff.` : "Meds, doses, and allergies, ready for when staff ask. Phone only."}</p></div><button class="btn ghost" data-go-meds>Open</button></div>`;
}
function docPick() {
  if (!cur().length && !M().allg.length) return "";
  const on = !!M().doc;
  return `<div class="pf-pick"><p class="sm"><b>My meds</b> <span class="muted">Left out unless you add it.</span></p><div class="pf-opts"><button type="button" class="pf-step${on ? " on" : ""}" role="checkbox" aria-checked="${on}" data-mm-doc><span class="pf-box" aria-hidden="true"></span><span><b>Add my meds list and allergies</b><span class="sm">${cur().length} med${cur().length === 1 ? "" : "s"}, plus dose changes</span></span></button></div></div>`;
}
function bindPick(m, changed) { const b = $("[data-mm-doc]", m); if (b) b.onclick = () => { M().doc = !M().doc; save(); b.classList.toggle("on", M().doc); b.setAttribute("aria-checked", M().doc); changed(); }; }
// Which-ones chips in the Meds quick-log pop-up. Optional.
function pick() { return cur().sort((a, b) => prn(a) - prn(b) || byName(a, b)).map((x) => ({ id: x.id, l: [x.n, x.ds].filter(Boolean).join(" ") })); }
function lines(from) {
  if (!M().doc || (!cur().length && !M().allg.length)) return [];
  const L = ["", ...text({ noPh: true }).split("\n")];
  const T = (S().trk?.log || []).filter((e) => e.k === "meds" && e.d >= from && e.mi?.length), P = cur().filter(prn);
  const used = P.map((x) => [x, new Set(T.filter((e) => e.mi.includes(x.id)).map((e) => e.d)).size]).filter(([, n]) => n);
  if (used.length) L.push("As-needed use (from my Meds log): " + used.map(([x, n]) => `${[x.n, x.ds].filter(Boolean).join(" ")} on ${n} day${n === 1 ? "" : "s"}`).join("; ") + ".");
  return L;
}
const qa = () => ({ mode, n: cur().length, past: past().length, allg: M().allg.length, text: text() });
return { view, bind, start, back, row, docPick, bindPick, lines, pick, text, qa };
};
