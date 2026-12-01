/* Pain scale: rate pain by what it stops you doing, not by how tough you are.
   Based on the Defense and Veterans Pain Rating Scale (DVPRS), a free U.S. Defense Department scale. Wording and drawing are our own. */
window.NMPain = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const pc = () => (S().pc ||= []);
const PC_MAX = 400;
const today = () => isoOff(0);
// [number, short, what it does to you]
const SCALE = [
  [0, "No pain", ""],
  [1, "Hardly notice it", ""],
  [2, "Notice it", "Doesn't get in the way."],
  [3, "Sometimes distracts me", ""],
  [4, "Distracts me", "I can still do my usual things."],
  [5, "Interrupts some things", ""],
  [6, "Hard to ignore", "I avoid my usual things."],
  [7, "Takes over my attention", "Stops me doing daily things."],
  [8, "Awful", "Hard to do anything."],
  [9, "Can't bear it", "Can't do anything."],
  [10, "As bad as it could be", "Nothing else matters."]
];
const COL = ["#9aa0a6", "#3fa34d", "#4caf50", "#7cbf3a", "#a8c62c", "#e8d32a", "#f2b81f", "#f08a24", "#ec6a24", "#e0432b", "#c62828"];
const band = (n) => n == null ? "" : n === 0 ? "none" : n <= 4 ? "mild" : n <= 6 ? "moderate" : "severe";
const BAND_W = { none: "No pain", mild: "Mild", moderate: "Moderate", severe: "Severe" };
const desc = (n) => { const s = SCALE[n]; return s ? s[1] + (s[2] ? ". " + s[2] : ".") : ""; };
const word = (n) => n == null ? "" : `${n}: ${desc(n).replace(/\.$/, "").toLowerCase()}`;
const dot = (n) => `<span class="pn-dot" style="--pc:${COL[n]}">${n}</span>`;

// The scale as a tappable list, grouped Mild / Moderate / Severe. attr = data attribute name for the buttons.
function scale(sel, attr, label) {
  const row = (n) => `<button type="button" class="pn-row${sel === n ? " on" : ""}" role="radio" aria-checked="${sel === n}" data-${attr}="${n}" style="--pc:${COL[n]}">${dot(n)}<span class="pn-t"><b>${esc(SCALE[n][1])}</b>${SCALE[n][2] ? `<span>${esc(SCALE[n][2])}</span>` : ""}</span><i class="pn-bar" style="--h:${Math.max(n, .4) * 10}%"></i></button>`;
  const grp = (h, cls, a, b) => `<div class="pn-g ${cls}"><p class="pn-gh">${h}</p>${Array.from({ length: b - a + 1 }, (_, i) => row(a + i)).join("")}</div>`;
  return `<div class="pn-scale" role="radiogroup" aria-label="${esc(label || "Pain, 0 to 10")}">${row(0)}${grp("Mild", "mild", 1, 4)}${grp("Moderate", "mod", 5, 6)}${grp("Severe", "sev", 7, 10)}</div>`;
}
function bindScale(m, attr, get, set) {
  $$(`[data-${attr}]`, m).forEach((b) => b.onclick = () => {
    const n = +b.dataset[attr.replace(/-(\w)/g, (_, c) => c.toUpperCase())], v = get() === n ? undefined : n; set(v);
    $$(`[data-${attr}]`, m).forEach((x) => { const on = v != null && +x.getAttribute("data-" + attr) === v; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
  });
}

// Latest pain number for today, from a check-in or a pain check
function todayPain() {
  const d = today(); let best = null, at = 0;
  const sr = S().sitrep; if (sr && sr.pain != null && new Date(sr.at).toLocaleDateString("en-CA") === d && sr.at > at) { best = sr.pain; at = sr.at; }
  for (const e of pc()) if (e.d === d && e.at > at) { best = e.p; at = e.at; }
  for (const e of (S().hx || [])) if (e.d === d && e.pain != null && e.at > at) { best = e.pain; at = e.at; }
  return best;
}
const todayPc = () => pc().filter((e) => e.d === today()).pop();

// Check-in effects: if the number says more than "body's OK" does, believe the number.
function adjust(sr) {
  const p = sr.pain; if (p == null) return sr;
  const said = sr.body || 1;
  if (p >= 7 && said < 3) { sr.bodySaid = said; sr.body = 3; }
  else if (p >= 5 && said < 2) { sr.bodySaid = said; sr.body = 2; }
  return sr;
}
function energyCap(p) { return p == null ? 3 : p >= 7 ? 1 : p >= 5 ? 2 : 3; }

// A short note on the plan screen
function planNote(sr) {
  const p = sr.pain; if (p == null || p < 5) return "";
  const did = todayPc();
  const bump = sr.bodySaid ? `You said your body's ${sr.bodySaid === 1 ? "OK" : "so-so"}, but a ${p} means ${p >= 7 ? "pain is running the show" : "pain is getting in the way"}. I planned for that. ` : "";
  const msg = p >= 9 ? `${bump}Pain at ${p} is serious. If it's new, sudden, the worst you've had, or comes with chest pain, weakness, numbness, fever, or a head injury, call 911 or get seen now.`
    : p >= 7 ? `${bump}Severe range. The plan is set for a bad day: pain help first, small easy tasks only. If it's new or keeps climbing, call your doctor.`
    : `${bump}Moderate range. Tasks are capped at medium effort today.`;
  return `<section class="pn-note ${band(p)}" style="--pc:${COL[p]}"><p>${dot(p)}<span><b>${esc(SCALE[p][1])}.</b> ${esc(msg)}</span></p>
    <div class="cta-row">${did ? `<span class="muted sm">Pain check logged today.</span>` : `<button class="btn ghost" data-go-pain>Log a pain check</button>`}${p >= 9 ? `<a class="btn sos sm" href="tel:911">Call 911</a>` : ""}</div><p class="muted fine">Not medical advice.</p></section>`;
}

// Exercise banner
function fitLine() {
  const p = todayPain(); if (p == null || p < 5) return "";
  return p >= 7 ? `<b>Pain is ${p} today.</b> Rest counts. If you move, keep it to a seated stretch and stop if it climbs.`
    : `<b>Pain is ${p} today.</b> Go gentle: fewer reps, more rest, and stop if it goes up 2 points.`;
}

// Supplemental questions, past 24 hours
const SUP = [["act", "Your usual activity", "Didn't get in the way", "Stopped me completely"], ["slp", "Your sleep", "Didn't get in the way", "Stopped me completely"], ["mood", "Your mood", "No effect", "Took over completely"], ["str", "Your stress", "Added nothing", "Added a great deal"]];
let draft = null;
function vPain() {
  const L = pc().slice(-14).reverse();
  draft ||= { p: todayPain() ?? undefined };
  const sup = ([k, h, lo, hi]) => `<section class="pn-sup"><h3>${esc(h)}</h3><div class="pn-chips" role="radiogroup" aria-label="${esc(h)}, 0 to 10">${Array.from({ length: 11 }, (_, n) => `<button type="button" role="radio" aria-checked="${draft[k] === n}" data-pns="${k}" data-n="${n}" style="--pc:${COL[n]}">${n}</button>`).join("")}</div><p class="pn-ends muted sm"><span>0 ${esc(lo)}</span><span>10 ${esc(hi)}</span></p></section>`;
  return `<section class="list-h"><div><p class="eyebrow">Health</p><h1>Pain check</h1><p class="muted">Rate it by what pain stops you from doing, not by how tough you are. Used to pain? This is where the number usually comes out higher.</p></div></section>
    <section class="pn-wrap"><h2>Pain right now</h2>${scale(draft.p, "pnp", "Pain right now, 0 to 10")}</section>
    <section class="pn-wrap"><h2>Past 24 hours: how much has pain gotten in the way of...</h2><p class="muted sm">Optional. Skip any you want. Your doctor can use these.</p>${SUP.map(sup).join("")}</section>
    <div class="cta-row"><button class="btn primary lg" id="pn-save">Save pain check</button></div>
    ${L.length ? `<section class="fx-sec"><h2>Recent pain checks</h2><ul class="pn-hist">${L.map((e) => `<li>${dot(e.p)}<span><b>${esc(fmtD(e.d))}</b> ${esc(SCALE[e.p][1])}${SUP.some(([k]) => e[k] != null) ? `<br><span class="muted sm">${SUP.filter(([k]) => e[k] != null).map(([k, h]) => `${h.replace(/^Your /, "")} ${e[k]}`).join(" · ")}</span>` : ""}</span></li>`).join("")}</ul></section>` : ""}
    <p class="muted fine">Based on the Defense and Veterans Pain Rating Scale (DVPRS). Saved on this phone only. Not medical advice.</p>`;
}
function fmtD(d) { return new Date(d + "T00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }); }
function bPain(m) {
  bindScale(m, "pnp", () => draft.p, (v) => { draft.p = v; });
  $$("[data-pns]", m).forEach((b) => b.onclick = () => { const k = b.dataset.pns, n = +b.dataset.n; draft[k] = draft[k] === n ? undefined : n; $$(`[data-pns="${k}"]`, m).forEach((x) => x.setAttribute("aria-checked", draft[k] === +x.dataset.n)); });
  $("#pn-save", m).onclick = () => {
    if (draft.p == null) { toast("Tap a pain number first."); $(".pn-scale", m)?.scrollIntoView({ block: "center" }); return; }
    const e = { d: today(), at: Date.now(), p: draft.p }; SUP.forEach(([k]) => { if (draft[k] != null) e[k] = draft[k]; });
    const L = pc(); L.push(e); if (L.length > PC_MAX) L.splice(0, L.length - PC_MAX); save(); draft = null;
    toast(`Pain check saved: ${e.p}, ${SCALE[e.p][1].toLowerCase()}.`); H.back();
  };
}
function reset() { draft = null; }

// Health tab card
function card() {
  const p = todayPain(), L = pc().filter((e) => e.d >= isoOff(-6));
  return `<section class="share-box pn-card"><div><h2>Pain check</h2><p class="muted sm">${p != null ? `Today: ${dot(p)} ${esc(SCALE[p][1])}.` : "Rate pain by what it stops you doing. Takes a minute."}${L.length ? ` ${L.length} check${L.length === 1 ? "" : "s"} this week.` : ""}</p></div><button class="btn primary" data-go-pain>${todayPc() ? "Check again" : "Start"}</button></section>`;
}

function row() { // v157: one row inside the Health tab's "How are you feeling?" card
  const p = todayPain(), L = pc().filter((e) => e.d >= isoOff(-6));
  return `<div class="hb-row"><div><b>Pain check</b><p class="muted sm">${p != null ? `Today: ${dot(p)} ${esc(SCALE[p][1])}.` : "Rate pain by what it stops you doing. One minute."}${L.length ? ` ${L.length} this week.` : ""}</p></div><button class="btn ghost" data-go-pain>${todayPc() ? "Check again" : "Rate pain"}</button></div>`;
}
// Doctor summary lines
function lines(from) {
  const E = pc().filter((e) => e.d >= from); if (!E.length) return [];
  const avg = (k) => { const v = E.filter((e) => e[k] != null).map((e) => e[k]); return v.length ? (v.reduce((s, x) => s + x, 0) / v.length).toFixed(1) : null; };
  const P = E.map((e) => e.p), B = { mild: 0, moderate: 0, severe: 0 }; P.forEach((p) => { if (B[band(p)] != null) B[band(p)]++; });
  const inter = SUP.map(([k, h]) => avg(k) != null ? `${h.replace(/^Your /, "")} ${avg(k)}` : "").filter(Boolean);
  return [`Pain checks (DVPRS-style, 0-10): ${E.length}, average ${avg("p")}, highest ${Math.max(...P)}. Mild ${B.mild}, moderate ${B.moderate}, severe ${B.severe}.`,
    inter.length ? `Pain interference, past 24 hours (average 0-10): ${inter.join(", ")}.` : ""].filter(Boolean);
}
// v172: interference averages for the doctor charts
function inter(from) { const E = pc().filter((e) => e.d >= from); return SUP.map(([k, h]) => { const v = E.filter((e) => e[k] != null).map((e) => e[k]); return v.length ? { k, l: h.replace(/^Your /, ""), v: v.reduce((a, x) => a + x, 0) / v.length, n: v.length } : null; }).filter(Boolean); }
// Folded into the day-by-day history
const days = (from) => pc().filter((e) => !from || e.d >= from);

return { SCALE, COL, band, BAND_W, desc, word, dot, scale, bindScale, todayPain, adjust, energyCap, planNote, fitLine, vPain, bPain, reset, card, row, lines, inter, days };
};
