/* Trackers: opt-in one-tap logs (bed, bathroom, meals, meds...) with optional yes/no follow-ups,
   plus yes/no "what's behind it" questions after a rough check-in. Off until you turn it on. Not medical advice. */
window.NMTrack = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, toast } = H;
const S = () => H.S();
const T = () => { const t = (S().trk ||= {}); t.use ||= {}; t.custom ||= []; t.log ||= []; t.ans ||= []; if (t.today == null) t.today = true; if (t.ask == null) t.ask = true; if (!t.v90) { t.v90 = 1; if (t.on) { t.use.mood ??= true; t.use.stress ??= true; } } if (!t.v91) { t.v91 = 1; if (t.on) t.use.sleep ??= true; } if (!t.v140) { t.v140 = 1; mig140(t); } return t; };
// v140: Move and Tidy became built-in. Fold matching homemade trackers into them, logs and all.
function mig140(t) {
  const to = (n) => /exercis|workout|work out|walk|move|moving|movement|activ|stretch/i.test(n) ? "move" : /tidy|tidi|clean|chore|declutter|house/i.test(n) ? "tidy" : null;
  t.custom = t.custom.filter((c) => { const k = to(c.name || ""); if (!k) return true; t.log.forEach((e) => { if (e.k === c.k) e.k = k; }); if (t.use[c.k]) t.use[k] = true; delete t.use[c.k]; return false; });
  if (t.on) { t.use.move ??= true; t.use.tidy ??= true; }
}
const LOG_MAX = 3000, ANS_MAX = 600;
const today = () => isoOff(0);
const dOf = (at) => new Date(at).toLocaleDateString("en-CA");
const tm = (at) => new Date(at).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
const I = {
  bed: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  up: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  meds: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-35 12 12)"/><path d="M9.5 8.5l5 7"/>',
  eat: '<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2.5-3 6h3v12"/>',
  bath: '<path d="M4 12h16v2a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM6 12V6a2 2 0 0 1 4 0"/>',
  water: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  flare: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  crash: '<rect x="2" y="8" width="17" height="8" rx="2"/><path d="M22 11v2M5 11v2"/>',
  mood: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5s1.2 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01"/>',
  sleep: '<path d="M4 8h6l-6 8h6M14 4h6l-6 8h6"/>',
  stress: '<path d="M3 12h3l2-6 3 12 3-9 2 3h5"/>',
  teeth: '<path d="M7 3c-2 0-3.5 1.6-3.5 4 0 3 1.5 4 2 7 .4 2.6.8 7 2.3 7 1.6 0 1.4-5 4.2-5s2.6 5 4.2 5c1.5 0 1.9-4.4 2.3-7 .5-3 2-4 2-7 0-2.4-1.5-4-3.5-4-2 0-3 1-5 1S9 3 7 3z"/>',
  wash: '<path d="M4 4h4M6 4v3M6 7c4 0 8 2 8 6M3 14v1M7 16v1M11 17v1M5 19v1M9 20v1"/>',
  move: '<circle cx="13" cy="4" r="2"/><path d="M9 21l2-6 3 3v3M7 12l3-4 4 1 2 4 3 1M10 8l1 7"/>',
  tidy: '<path d="M14 3l-4 9M7 12h9l1 9H6zM9 16v3M12 16v3M15 16v3"/>',
  off: '<path d="M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
  dot: '<circle cx="12" cy="12" r="5"/>'
};
// key, button label, log name, follow-up yes/no questions, daily list task
const PRE = [
  ["bed", "Bed", "Went to bed", [], "Get ready for bed"],
  ["up", "Up", "Woke up", [["rest", "Feel rested?"]], ""],
  ["sleep", "Sleep", "Sleep", [["wake", "Woke up a lot?"], ["pain", "Pain kept you up?"], ["bath", "Up to pee?"]], "", ["Awful", "Poor", "OK", "Good", "Great"]],
  ["meds", "Meds", "Took meds", [], "Take meds"],
  ["eat", "Ate", "Ate", [["trig", "Possible trigger food?"]], ""],
  ["bath", "Bathroom", "Bathroom", [["urg", "Urgent?"], ["pain", "Pain or cramping?"]], ""],
  ["water", "Water", "Water", [], "Drink some water"],
  ["teeth", "Teeth", "Brushed teeth", [], ""],
  ["wash", "Wash", "Washed up", [], ""],
  ["move", "Move", "Moved", [], ""],
  ["tidy", "Tidy", "Tidied up", [], ""],
  ["flare", "Pain flare", "Pain flare", [["new", "New spot or new kind?"], ["worse", "Worse than usual?"]], ""],
  ["crash", "Crash", "Energy crash", [["heat", "Overheated?"], ["meal", "Skipped a meal?"]], ""],
  ["off", "Felt off", "Felt off", [], ""],
  ["mood", "Mood", "Mood", [["trig", "Something set it off?"], ["pain", "Pain dragging it down?"]], "", ["Awful", "Low", "OK", "Good", "Great"]],
  ["stress", "Stress", "Stress", [["pain", "Pain adding to it?"], ["body", "Feel it in your body?"]], "", ["None", "A little", "Some", "A lot", "Too much"]]
];
// v179: Felt off. Symptom chips + 3-step severity. Keys match the Feeling sick check so its saves can log here too.
const OFF = [["head", "Headache"], ["nausea", "Queasy"], ["vomit", "Throwing up"], ["dizzy", "Dizzy"], ["fever", "Fever or chills"], ["throat", "Sore throat"], ["cough", "Cough"], ["nose", "Stuffy or runny nose"], ["belly", "Stomach ache"], ["diarr", "Diarrhea"], ["aches", "Body aches"], ["wiped", "Wiped out"], ["itch", "Rash or itchy"], ["sleep", "Can't sleep"]];
const OL = Object.fromEntries(OFF), SEV = ["Mild", "Rough", "Bad"], SEVL = ["can still do things", "slowed me down", "can't do much"];
const SAFE = "Trouble breathing, chest pain, the worst headache of your life, a stiff neck with fever, or face drooping: call 911.";
const DEF_ON = ["bed", "up", "sleep", "meds", "eat", "bath", "mood", "stress", "move", "tidy"];
const all = () => [...PRE, ...T().custom.map((c) => [c.k, c.name, c.name, [], ""])];
const def = (k) => all().find((p) => p[0] === k);
const on = () => !!T().on;
const used = () => all().filter((p) => T().use[p[0]]);

// ---- logging ----
let pop = null, popT = 0;
// v186: forgiving taps. The count on the button updates right away, a second tap on the same one within a few seconds
// is treated as a fat-finger (no double count), and the pop has Cancel plus a -/+ to fix today's count.
const cnt = (k) => T().log.filter((e) => e.k === k && e.d === today()).length;
function badge(k) {
  const n = cnt(k);
  $$(`[data-trk="${k}"]`).forEach((b) => { let i = b.querySelector("i"); if (!n) { i?.remove(); return; } if (!i) { i = document.createElement("i"); b.appendChild(i); } i.textContent = n; });
  $$(`[data-tfix-n="${k}"]`).forEach((x) => x.textContent = n); $$(`[data-tfix="${k}"][data-by="-1"]`).forEach((x) => x.disabled = !n);
}
function hit(k) { $$(`[data-trk="${k}"]`).forEach((b) => { b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }); }
function bump(k, by) { // fix today's count: + adds one now, - removes today's latest
  const L = T().log;
  if (by > 0) { L.push({ k, at: Date.now(), d: today(), a: {}, fix: 1 }); }
  else { for (let i = L.length - 1; i >= 0; i--) if (L[i].k === k && L[i].d === today()) { L.splice(i, 1); break; } }
  save(); badge(k);
}
function log(k) {
  const p = def(k); if (!p) return;
  const L0 = T().log, last = L0[L0.length - 1];
  if (last && last.k === k && !last.auto && Date.now() - last.at < 3000) { hit(k); showPop(last, true); return; } // double tap: don't count twice
  const e = { k, at: Date.now(), d: today(), a: {} }; const L = T().log; L.push(e); if (L.length > LOG_MAX) L.splice(0, L.length - LOG_MAX);
  const tk = H.taskFor("trk:" + k); if (tk) H.doneTask(tk);
  save(); badge(k); hit(k); showPop(e);
}
function showPop(e, dup) {
  const p = def(e.k);
  const nN = e.k === "sleep" ? H.nightN?.() || 0 : 0; if (nN) { if (e.a.wake == null) e.a.wake = 1; const Wy = H.nightWhy?.() || []; if (Wy.includes("pain") && e.a.pain == null) e.a.pain = 1; if (Wy.includes("pee") && e.a.bath == null) e.a.bath = 1; save(); } // v185: Can't sleep taps pre-fill this
 hidePop(); document.getElementById("toast")?.classList.remove("on");
  const mi = e.k === "meds" ? H.medPick?.() || [] : []; // v178: tap which meds, from My meds
  pop = document.createElement("div"); pop.className = "trk-pop"; pop.setAttribute("role", "status");
  const sc = p[5] ? `<div class="trk-sc" role="radiogroup" aria-label="${esc(p[2])}, 1 to 5">${p[5].map((l, i) => `<button type="button" role="radio" aria-checked="false" data-tv="${i + 1}" class="tv${p[0] === "stress" ? " st" : ""}" style="--tv:${i}"><b>${i + 1}</b><span>${esc(l)}</span></button>`).join("")}</div>` : "";
  const isOff = e.k === "off";
  const offH = isOff ? `<div class="trk-mi trk-off"><span class="sm">What's off? <span class="muted">Tap any. Optional.</span></span><div class="chips">${OFF.map(([k, l]) => `<button type="button" aria-pressed="${!!e.s?.includes(k)}" data-toff="${k}">${esc(l)}</button>`).join("")}</div><span class="sm">How bad?</span><div class="chips trk-sev" role="radiogroup" aria-label="How bad">${SEV.map((l, i) => `<button type="button" role="radio" aria-checked="${e.sev === i + 1}" data-tsev="${i + 1}"><b>${l}</b><span>${SEVL[i]}</span></button>`).join("")}</div><p class="trk-flag sm" aria-live="polite"></p></div>` : "";
  pop.innerHTML = `<p><b>${esc(p[2])}</b> ${p[5] ? (p[0] === "sleep" ? "last night?" : "right now?") : `logged, ${esc(tm(e.at))}.`}</p>${sc}${p[3].map(([q, l]) => `<div class="trk-q"><span>${esc(l)}</span><span class="yn">${yn("tq-" + q, e.a[q] ?? null)}</span></div>`).join("")}${nN ? `<p class="sm muted">From Can't sleep: up ${nN === 1 ? "once" : nN + " times"} last night.</p>` : ""}${offH}${mi.length ? `<div class="trk-mi"><span class="sm">Which ones? <span class="muted">Optional.</span></span><div class="chips">${mi.map((x) => `<button type="button" aria-pressed="false" data-tmi="${esc(x.id)}">${esc(x.l)}</button>`).join("")}</div></div>` : ""}${dup ? `<p class="sm trk-dup">Already counted a second ago, so that tap didn't add another.</p>` : ""}<div class="trk-cnt"><span class="sm">Today: <b data-tfix-n="${e.k}">${cnt(e.k)}</b></span><button type="button" class="btn ghost" data-tp="minus" aria-label="One fewer today">−</button><button type="button" class="btn ghost" data-tp="plus" aria-label="One more today">+</button></div><div class="cta-row"><button class="btn ghost" data-tp="undo">${dup ? "Cancel the first one too" : "Cancel, tapped by mistake"}</button><button class="btn primary" data-tp="ok">${p[3].length ? "Done" : "OK"}</button></div>`;
  document.body.appendChild(pop);
  pop.onclick = (ev) => {
    clearTimeout(popT); const b = ev.target.closest("button"); if (!b) return;
    if (b.dataset.tp === "undo") { const L = T().log, i = L.indexOf(e); if (i >= 0) L.splice(i, 1); save(); hidePop(); toast("Canceled. Not counted."); H.render(); return; }
    if (b.dataset.tp === "minus" || b.dataset.tp === "plus") { bump(e.k, b.dataset.tp === "plus" ? 1 : -1); if (!T().log.includes(e)) { const u = pop.querySelector('[data-tp="undo"]'); if (u) u.disabled = true; } popT = setTimeout(() => { hidePop(); H.render(); }, 10000); return; }
    if (b.dataset.tp === "ok") { hidePop(); H.render(); return; }
    if (b.dataset.toff) { const k = b.dataset.toff; e.s ||= []; const j = e.s.indexOf(k); if (j >= 0) e.s.splice(j, 1); else e.s.push(k); save(); b.setAttribute("aria-pressed", j < 0); offNote(e); popT = setTimeout(() => { hidePop(); H.render(); }, 25000); return; }
    if (b.dataset.tsev) { const v = +b.dataset.tsev; e.sev = e.sev === v ? undefined : v; save(); $$("[data-tsev]", pop).forEach((x) => x.setAttribute("aria-checked", e.sev === +x.dataset.tsev)); offNote(e); popT = setTimeout(() => { hidePop(); H.render(); }, 25000); return; }
    if (b.dataset.tsick) { hidePop(); H.sick?.(); return; }
    if (b.dataset.tmi) { const id = b.dataset.tmi; e.mi ||= []; const j = e.mi.indexOf(id); if (j >= 0) e.mi.splice(j, 1); else e.mi.push(id); save(); b.setAttribute("aria-pressed", j < 0); popT = setTimeout(() => { hidePop(); H.render(); }, 15000); return; }
    if (b.dataset.tv) { const v = +b.dataset.tv; e.v = e.v === v ? undefined : v; save(); $$("[data-tv]", pop).forEach((x) => x.setAttribute("aria-checked", e.v === +x.dataset.tv)); return; }
    if (b.dataset.yn) { const q = b.dataset.yn.slice(3), v = +b.dataset.v; e.a[q] = e.a[q] === v ? undefined : v; save(); $$(`[data-yn="${b.dataset.yn}"]`, pop).forEach((x) => x.setAttribute("aria-pressed", e.a[q] === +x.dataset.v)); }
  };
  if (isOff) offNote(e);
  popT = setTimeout(() => { hidePop(); H.render(); }, p[5] || isOff ? 25000 : p[3].length || mi.length ? 15000 : 9000);
}
function offNote(e) { // the 911 line when it's bad, plus any gentle flag this log just tipped over
  const el = pop && $(".trk-flag", pop); if (!el) return;
  const F = offFlags(30, e.s);
  el.innerHTML = [e.sev === 3 ? `<b>${esc(SAFE)}</b> <button type="button" class="btn ghost sm" data-tsick>Feeling sick check</button>` : "", ...F.map(esc)].filter(Boolean).join("<br>");
}
function hidePop() { clearTimeout(popT); if (pop) pop.remove(); pop = null; }
const yn = (id, v) => `<button type="button" data-yn="${id}" data-v="1" aria-pressed="${v === 1}">Yes</button><button type="button" data-yn="${id}" data-v="0" aria-pressed="${v === 0}">No</button>`;
// Called when a linked list task is checked off
// Auto-logs from finished list items, routines, and Exercise sets. Only for trackers you use.
const NOT = /^(work|money|medical)$/;
const MOVE_RE = /\b(walk(s|ed|ing)?|stroll\w*|exercis\w*|work ?outs?|stretch\w*|yoga|tai chi|pilates|swim\w*|bike|biking|cycl(e|ing)|jog\w*|treadmill|danc(e|ing)|weights|strength|hik(e|es|ing)|gym|mow\w*|rak(e|ing)|physical therapy|pt exercises|chair stands?|balance practice|march in place)\b/i;
const TIDY_RE = /\b(tidy\w*|tidi\w*|clean\w*|clean-up|declutter\w*|dish(es|washer)|laundry|vacuum\w*|sweep\w*|mop(ping)?|dust(ing)?|wipe\w*|put away|trash|garbage|recycling|organi[sz]\w*|straighten\w*|fold\w*|make the bed|sheets|chores?)\b/i;
function kindOf(t) { if (!t || t.trk) return null; if (t.fit) return "move"; if (NOT.test(t.cat || "")) return null; const s = t.title || ""; return MOVE_RE.test(s) ? "move" : TIDY_RE.test(s) ? "tidy" : null; }
function auto(k, src) {
  if (!k || !on() || !T().use[k]) return null; const now = Date.now();
  if (src === "fx" && T().log.some((e) => e.k === k && e.auto === "fx" && now - e.at < 2 * 36e5)) return null; // one per Exercise session, not per set
  const e = { k, at: now, d: today(), a: {}, auto: src }; T().log.push(e); save(); return e;
}
function offFrom(syms, src) { // v179: check-in "Sick"/"Dizzy" and Feeling sick saves. One Felt off per day; later ones add symptoms.
  if (!on() || !T().use.off) return null;
  const AL = { spin: "dizzy", sneeze: "nose", sinus: "nose" }, S2 = [...new Set((syms || []).map((k) => AL[k] || k).filter((k) => OL[k]))], d = today(), L = T().log;
  let e = [...L].reverse().find((x) => x.k === "off" && x.d === d);
  if (e) { e.s ||= []; S2.forEach((k) => { if (!e.s.includes(k)) e.s.push(k); }); save(); return null; }
  e = { k: "off", at: Date.now(), d, a: {}, auto: src, s: S2 }; L.push(e); save(); return e;
}
function unauto(src, at) { const L = T().log, j = L.findIndex((e) => e.auto === src && Math.abs(e.at - at) < 5000); if (j >= 0) { L.splice(j, 1); save(); } }
function fromTask(key) { const k = key.replace(/^trk:/, ""); if (def(k)) { const e = { k, at: Date.now(), d: today(), a: {} }; T().log.push(e); save(); } }

// ---- buttons ----
function row(cls) {
  const U = used(); if (!U.length) return "";
  const n = (k) => T().log.filter((e) => e.k === k && e.d === today()).length;
  return `<div class="trk-row ${cls || ""}">${U.map((p) => `<button class="trk-b" data-trk="${p[0]}" aria-label="Log: ${esc(p[2])}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[p[0]] || I.dot}</svg><span>${esc(p[1])}</span>${n(p[0]) ? `<i>${n(p[0])}</i>` : ""}</button>`).join("")}</div>`;
}
function todayRow() {
  if (!on() || !T().today || !used().length) return "";
  return `<section class="trk-today" aria-label="Quick log"><div class="t3-h"><h2>Quick log</h2><button class="btn ghost sm" data-go-trk>Patterns</button></div>${row()}</section>`;
}
function bind(m) { $$("[data-trk]", m).forEach((b) => b.onclick = () => log(b.dataset.trk)); $$("[data-tfix]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tfix; bump(k, +b.dataset.by); toast(+b.dataset.by > 0 ? "Added one." : "Took one off."); if (m.querySelector(".trk-fixf")) { H.render(); document.querySelector(`[data-tfix="${k}"][data-by="${b.dataset.by}"]:not([disabled])`)?.focus({ preventScroll: true }); } }); $$(".trk-fixf", m).forEach((d) => d.ontoggle = () => { fixOpen = d.open; }); }

// ---- yes/no questions after a rough check-in ----
const SETS = {
  pain: { h: "About your pain", when: (sr) => (sr.pain ?? 0) >= 5 || sr.body >= 2, qs: [
    ["worse", "Worse than yesterday?", (v) => v ? "Climbing. Note what changed: activity, sleep, weather, meds." : ""],
    ["new", "New spot or new kind of pain?", (v) => v ? "New pain is worth a call to your doctor. Sooner if it's sudden or severe." : ""],
    ["sleep", "Kept you up or woke you?", (v) => v ? "Pain that breaks sleep is worth telling your doctor about." : ""],
    ["meds", "Took something for it, and it didn't help?", (v) => v ? "Not working is useful information. Tell your doctor; don't double up on your own." : ""]] },
  tired: { h: "About your energy", when: (sr) => sr.fuel === 1, qs: [
    ["ate", "Nothing to eat in 4+ hours?", (v) => v ? "Eat something small first. Low fuel feels a lot like fatigue." : ""],
    ["hot", "Hot or overheated today?", (v) => v ? "Cool down first: cold drink, fan, shade. Heat makes fatigue worse for many people, especially with MS." : ""],
    ["slept", "Less than 6 hours of sleep?", (v) => v ? "Sleep debt. A 20-minute lie-down may beat pushing through." : ""],
    ["drowsy", "Took meds that make you drowsy in the last few hours?", (v) => v ? "Could be the meds. If it's every day around the same time, ask your doctor about timing." : ""],
    ["did", "Did more than usual yesterday?", (v) => v ? "Could be payback from yesterday. Pace today and count rest as a task." : ""]] },
  belly: { h: "About your belly", when: (sr) => /belly|stomach|ibs|cramp|bathroom|diarrh|constip|bloat|nause/i.test((sr.note || "") + " " + (sr.tags || []).join(" ")), qs: [
    ["food", "Ate a possible trigger food?", (v) => v ? "Log it with the Ate button next time. Patterns show up after a couple of weeks." : ""],
    ["urg", "Urgent bathroom trips today?", (v) => v ? "Stay close to a bathroom and drink water." : ""],
    ["blood", "Any blood, black stool, or a fever?", (v) => v ? "Call your doctor today. Heavy bleeding, fainting, or severe pain: call 911." : ""]] }
};
const setsFor = (sr) => Object.entries(SETS).filter(([, s]) => s.when(sr)).map(([k]) => k);
const ansFor = (sr) => T().ans.find((a) => a.at0 === sr.at);
function planCard(sr) {
  if (!sr || sr.fire === "emergency" || sr.loc === "trapped") return "";
  const ks = setsFor(sr); if (!ks.length) return "";
  if (!on()) {
    if (T().offerNo) return "";
    return `<section class="also trk-offer"><h2>Want to dig into why?</h2><p class="muted sm">Turn on Trackers for a few yes/no questions when pain or energy is off, plus one-tap logs for sleep, meals, meds, and bathroom trips. Off until you say so. You can shut it off anytime.</p><div class="cta-row"><button class="btn primary" data-trk-yes>Turn on</button><button class="btn ghost" data-trk-no>No thanks</button></div></section>`;
  }
  if (!T().ask) return "";
  const A = ansFor(sr)?.a || {};
  return `<section class="also trk-ask"><h2>Quick yes or no</h2><p class="muted sm">Tap what fits. Skip any. Answers go in your history so patterns can show up.</p>
    ${ks.map((k, i) => { const body = SETS[k].qs.map(([q, l, hint]) => { const v = A[k + "." + q]; const h = v != null ? hint(v) : ""; return `<div class="trk-q"><span>${esc(l)}</span><span class="yn">${yn("aq-" + k + "." + q, v)}</span></div>${h ? `<p class="trk-hint sm">${esc(h)}</p>` : ""}`; }).join("");
      const touched = SETS[k].qs.some(([q]) => A[k + "." + q] != null);
      return i === 0 ? `<h3>${esc(SETS[k].h)}</h3>${body}` : `<details class="trk-more"${touched ? " open" : ""}><summary>${esc(SETS[k].h)} (${SETS[k].qs.length})</summary>${body}</details>`; }).join("")}
    <p class="muted fine">Rules of thumb. Not medical advice.</p></section>`;
}
function bindPlan(m, sr) {
  const y = $("[data-trk-yes]", m); if (y) y.onclick = () => { const t = T(); t.on = true; DEF_ON.forEach((k) => t.use[k] ??= true); save(); H.render(); toast("Trackers on. Change what's tracked under Health.", () => { t.on = false; save(); H.render(); }); };
  const n = $("[data-trk-no]", m); if (n) n.onclick = () => { T().offerNo = true; save(); H.render(); toast("OK. You can turn Trackers on under Health anytime."); };
  $$("[data-yn^='aq-']", m).forEach((b) => b.onclick = () => {
    const id = b.dataset.yn.slice(3), v = +b.dataset.v; let a = ansFor(sr);
    if (!a) { a = { at0: sr.at, d: today(), a: {} }; const L = T().ans; L.push(a); if (L.length > ANS_MAX) L.splice(0, L.length - ANS_MAX); }
    a.a[id] = a.a[id] === v ? undefined : v; save(); const y = scrollY; H.render(); scrollTo(0, y);
  });
}

// ---- patterns ----
const mins = (at) => { const d = new Date(at); return d.getHours() * 60 + d.getMinutes(); };
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
const hm = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; const d = new Date(2000, 0, 1, Math.floor(m / 60), m % 60); return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); };
function stats(k, nDays) {
  const from = isoOff(-nDays + 1), L = T().log.filter((e) => e.k === k && e.d >= from); if (!L.length) return null;
  const first = L[0].d, span = Math.max(1, Math.round((new Date(today() + "T00:00") - new Date(first + "T00:00")) / 864e5) + 1);
  const byD = {}; L.forEach((e) => byD[e.d] = (byD[e.d] || 0) + 1);
  const out = { n: L.length, perDay: L.length / span, days: Object.keys(byD).length, span, byD };
  if (["bed", "up", "meds"].includes(k)) { const t = L.map((e) => { const m = mins(e.at); return k === "bed" && m < 720 ? m + 1440 : m; }); out.usual = hm(med(t)); }
  if (k === "meds") out.missed = span - out.days;
  const pd = def(k); if (pd?.[5]) { const V = L.filter((e) => e.v != null).map((e) => e.v); if (V.length) { out.avg = V.reduce((s, x) => s + x, 0) / V.length; out.rated = V.length; out.hi = V.filter((v) => k === "stress" ? v >= 4 : v <= 2).length; out.vpain = valPain(k, L); } }
  const p = def(k); if (p) out.q = p[3].map(([q, l]) => { const v = L.filter((e) => e.a?.[q] != null); return v.length ? `${l.replace(/\?$/, "").toLowerCase()} ${v.filter((e) => e.a[q] === 1).length} of ${v.length}` : ""; }).filter(Boolean);
  return out;
}
function sleepHours(nDays) {
  const from = Date.now() - nDays * 864e5, L = T().log.filter((e) => (e.k === "bed" || e.k === "up") && e.at >= from).sort((a, b) => a.at - b.at), hrs = [];
  for (let i = 0; i < L.length - 1; i++) if (L[i].k === "bed" && L[i + 1].k === "up") { const h = (L[i + 1].at - L[i].at) / 36e5; if (h > 1 && h < 16) hrs.push(h); }
  return hrs.length ? { avg: hrs.reduce((s, x) => s + x, 0) / hrs.length, n: hrs.length } : null;
}
// Rated trackers vs pain: average rating on higher-pain days (5+) vs lower, only with 4+ days each way and a real gap
function valPain(k, L) {
  const D = H.hxDays?.() || [], P = {}; D.forEach((d) => { if (d.pain != null) P[d.d] = d.pain; });
  const by = {}; L.forEach((e) => { if (e.v != null && P[e.d] != null) (by[e.d] ||= []).push(e.v); });
  const hi = [], lo = []; Object.entries(by).forEach(([d, v]) => (P[d] >= 5 ? hi : lo).push(v.reduce((s, x) => s + x, 0) / v.length));
  if (hi.length < 4 || lo.length < 4) return "";
  const a = hi.reduce((s, x) => s + x, 0) / hi.length, b = lo.reduce((s, x) => s + x, 0) / lo.length;
  return Math.abs(a - b) >= 1 ? `averaged ${a.toFixed(1)} on days pain was 5+, ${b.toFixed(1)} on lower-pain days` : "";
}
// Honest and small: only when there are at least 4 days each way and the gap is real-sized
function painLink(k, nDays) {
  const D = (H.hxDays?.(isoOff(-nDays + 1)) || []).filter((d) => d.pain != null); if (D.length < 8) return "";
  const has = new Set(T().log.filter((e) => e.k === k).map((e) => e.d));
  const a = D.filter((d) => has.has(d.d)).map((d) => d.pain), b = D.filter((d) => !has.has(d.d)).map((d) => d.pain);
  if (a.length < 4 || b.length < 4) return "";
  const ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length;
  return Math.abs(ma - mb) >= 1.5 ? `pain averaged ${ma.toFixed(1)} on days with this logged, ${mb.toFixed(1)} on days without` : "";
}
function offDays(k, from) { const D = new Set(); T().log.forEach((e) => { if (e.k === "off" && e.d >= from && (!k || e.s?.includes(k))) D.add(e.d); }); return D; }
function run(k) { // span of days in a row (one skipped day allowed) ending today or yesterday
  const D = offDays(k, isoOff(-40)), st = D.has(isoOff(0)) ? 0 : 1; if (!D.has(isoOff(-st))) return 0;
  let last = st; for (let i = st + 1; i <= 40 && i - last <= 2; i++) if (D.has(isoOff(-i))) last = i;
  return last - st + 1;
}
function offLine(nDays) {
  const from = isoOff(-nDays + 1), L = T().log.filter((e) => e.k === "off" && e.d >= from); if (!L.length) return "";
  const days = new Set(L.map((e) => e.d)).size, c = {};
  L.forEach((e) => new Set(e.s || []).forEach((k) => { (c[k] ||= new Set()).add(e.d); }));
  const top = Object.entries(c).sort((a, b) => b[1].size - a[1].size).slice(0, 4).map(([k, v]) => `${OL[k].toLowerCase()} ${v.size} day${v.size > 1 ? "s" : ""}`);
  const sv = [0, 0, 0]; L.forEach((e) => { if (e.sev) sv[e.sev - 1]++; });
  const sb = sv.some(Boolean) ? sv.map((n, i) => n ? `${SEV[i].toLowerCase()} ${n}` : "").filter(Boolean).join(", ") : "";
  return `Felt off: ${days} of ${nDays} days${top.length ? `. Most: ${top.join(", ")}` : ""}${sb ? `. How bad: ${sb}` : ""}.`;
}
// Gentle "worth a call" flags. Thresholds: fever over 3 days, vomiting over 2, diarrhea over 7 (same as the Feeling sick check);
// cough over 3 weeks (NHS); headache on 15+ days a month, painkillers on 10 to 15+ days can cause rebound headaches (ICHD-3).
function offFlags(nDays, only) {
  const F = [], has = (k) => !only || only.includes(k), from30 = isoOff(-29), from14 = isoOff(-13);
  if (has("fever") && run("fever") > 3) F.push(`Fever logged ${run("fever")} days running. A fever that lasts more than 3 days is worth a call to your doctor.`);
  if (has("vomit") && run("vomit") > 2) F.push(`Throwing up ${run("vomit")} days running. Over 2 days is worth a call to your doctor today, sooner if you can't keep fluids down.`);
  if (has("diarr") && run("diarr") > 7) F.push(`Diarrhea ${run("diarr")} days running. Over a week is worth a call to your doctor.`);
  const cg = [...offDays("cough", isoOff(-34))].sort();
  if (has("cough") && cg.length >= 5 && cg[cg.length - 1] >= isoOff(-3) && (new Date(cg[cg.length - 1]) - new Date(cg[0])) / 864e5 >= 21) F.push("Cough on and off for over 3 weeks. That's worth a regular doctor visit.");
  const hd = offDays("head", from30).size;
  if (has("head") && hd >= 15) F.push(`Headache on ${hd} of the last 30 days. Headaches on 15 or more days a month are worth a doctor visit. If you take a painkiller for most of them, say so: using them on 10 to 15 or more days a month can cause rebound headaches.`);
  const dz = offDays("dizzy", from14).size;
  if (has("dizzy") && dz >= 4) F.push(`Dizzy on ${dz} of the last 14 days. Dizzy spells that keep coming back are worth telling your doctor, especially with falls or near-falls.`);
  const all14 = offDays(null, from14).size;
  if (!only && all14 >= 10) F.push(`Felt off on ${all14} of the last 14 days. Feeling off most days for 2 weeks is worth a regular doctor visit, even if each day seems minor.`);
  return F;
}
function lineFor(p, nDays) {
  if (p[0] === "off") return offLine(nDays);
  const s = stats(p[0], nDays); if (!s) return "";
  const bits = [`${s.perDay >= 1 ? s.perDay.toFixed(1) + " a day" : `${s.days} of ${s.span} days`}`];
  if (s.avg != null) { bits.push(`average ${s.avg.toFixed(1)} of 5 (1 ${p[5][0].toLowerCase()}, 5 ${p[5][4].toLowerCase()})`); if (s.hi) bits.push(`${p[0] === "stress" ? "a lot or more" : (p[5][1] + " or " + p[5][0]).toLowerCase()} ${s.hi} of ${s.rated} times`); if (s.vpain) bits.push(s.vpain); }
  if (s.usual) bits.push(`usually around ${s.usual}`);
  if (s.missed) bits.push(`${s.missed} day${s.missed === 1 ? "" : "s"} with none logged`);
  if (s.q?.length) bits.push(...s.q);
  const pl = p[5] ? "" : painLink(p[0], nDays); if (pl) bits.push(pl);
  return `${p[2]}: ${bits.join("; ")}.`;
}
function ansLines(nDays) {
  const from = isoOff(-nDays + 1), A = T().ans.filter((a) => a.d >= from), out = [];
  for (const [k, s] of Object.entries(SETS)) {
    const R = s.qs.map(([q, l]) => { const v = A.map((a) => a.a[k + "." + q]).filter((x) => x != null); return v.length ? `${l.replace(/\?$/, "").toLowerCase()} ${v.filter((x) => x === 1).length} of ${v.length}` : ""; }).filter(Boolean);
    if (R.length) out.push(`${s.h.replace(/^About your /, "")[0].toUpperCase() + s.h.replace(/^About your /, "").slice(1)} questions: ${R.join("; ")}.`);
  }
  return out;
}
function lines(from) { // doctor summary
  const nDays = Math.round((new Date(today() + "T00:00") - new Date(from + "T00:00")) / 864e5) + 1;
  const L = all().map((p) => lineFor(p, nDays)).filter(Boolean), sh = sleepHours(nDays), A = ansLines(nDays);
  if (!L.length && !A.length && !H.nightLine?.(nDays)) return [];
  const OF = T().use.off || T().log.some((e) => e.k === "off") ? offFlags(nDays) : [];
  return ["", "Tracked with one-tap logs (self-reported):", ...L.map((x) => "- " + x), ...OF.map((x) => "- Noted: " + x.split(". ")[0] + "."), ...(sh ? [`- Sleep from bed and wake taps: about ${sh.avg.toFixed(1)} hours a night (${sh.n} nights).`] : []), ...(H.nightLine?.(nDays) ? ["- " + H.nightLine(nDays)] : []), ...A.map((x) => "- " + x)];
}

// ---- Trackers screen ----
let addOpen = false, fixOpen = false;
function view() {
  const t = T(), sh = sleepHours(14);
  const chip = (id, v, l) => `<button role="radio" aria-checked="${v}" data-tset="${id}">${l}</button>`;
  const head = `<section class="list-h"><div><p class="eyebrow">Health</p><h1>Trackers</h1><p class="muted">One tap when you go to bed, eat, take meds, or hit the bathroom. Add yes/no questions when pain or energy is off. Over a couple of weeks, patterns show up. Everything stays on this phone.</p></div></section>
    <div class="fld"><span>Trackers</span><div class="chips" role="radiogroup" aria-label="Trackers">${chip("on", !!t.on, "On")}${chip("off", !t.on, "Off")}</div></div>`;
  if (!t.on) return head + `<p class="muted sm">Off. Nothing is tracked and nothing shows up anywhere else.${t.log.length ? ` Your ${t.log.length} earlier logs are kept until you delete them.` : ""}</p>${t.log.length ? `<button class="btn ghost sm" id="trk-del">Delete tracker data</button>` : ""}`;
  const U = used(), recent = t.log.slice(-8).reverse();
  return head + `
    <section class="pn-wrap"><h2>What to track</h2><p class="muted sm">Pick only what helps. Fewer is better. Felt off is for sick days, headaches, nausea, and other small stuff; a check-in that says sick or dizzy logs it for you. Move and Tidy also log themselves when you check off a walk, exercise, or chore on your list, a routine like the 10-minute reset, or a set on the Exercise screen.</p>
      <div class="trk-pick">${all().map((p) => `<button class="trk-b sm" aria-pressed="${!!t.use[p[0]]}" data-tuse="${p[0]}"><svg viewBox="0 0 24 24" aria-hidden="true">${I[p[0]] || I.dot}</svg><span>${esc(p[1])}</span></button>`).join("")}<button class="trk-b sm add" id="trk-add" aria-expanded="${addOpen}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Your own</span></button></div>
      ${addOpen ? `<form class="mic-row trk-addf" id="trk-addf"><input id="trk-name" maxlength="20" placeholder="Like: Headache, Spasm, Pregabalin" autocomplete="off"><button class="btn primary">Add</button></form>` : ""}
    </section>
    ${U.length ? `<section class="pn-wrap"><h2>Log it</h2>${row()}</section>
    <details class="fold trk-fixf"${fixOpen ? " open" : ""}><summary><b>Fix today's counts</b><span class="muted sm">Counted something by accident? Take it off here.</span></summary><ul class="trk-fix">${U.map((p) => `<li><span>${esc(p[1])}</span><b data-tfix-n="${p[0]}">${cnt(p[0])}</b><button type="button" class="btn ghost" data-tfix="${p[0]}" data-by="-1"${cnt(p[0]) ? "" : " disabled"} aria-label="One fewer ${esc(p[1])} today">−</button><button type="button" class="btn ghost" data-tfix="${p[0]}" data-by="1" aria-label="One more ${esc(p[1])} today">+</button></li>`).join("")}</ul></details>` : ""}
    <div class="fld"><span>Show Quick log on Today</span><div class="chips" role="radiogroup" aria-label="Show on Today">${chip("today1", !!t.today, "Yes")}${chip("today0", !t.today, "No")}</div></div>
    <div class="fld"><span>Yes/no questions after a rough check-in</span><div class="chips" role="radiogroup" aria-label="Yes/no questions">${chip("ask1", !!t.ask, "Yes")}${chip("ask0", !t.ask, "No")}</div></div>
    ${U.some((p) => p[4]) ? `<section class="pn-wrap"><h2>Link to your list</h2><p class="muted sm">Adds a daily task. Checking it off logs the tracker, and logging the tracker checks it off.</p><div class="cta-row">${U.filter((p) => p[4]).map((p) => H.taskFor("trk:" + p[0]) ? `<span class="muted sm">${esc(p[4])}: on your list</span>` : `<button class="btn ghost sm" data-tlink="${p[0]}">Add "${esc(p[4])}"</button>`).join("")}</div></section>` : ""}
    <section class="fx-sec"><h2>Patterns, last 14 days</h2>${(() => { const L = [...all().map((p) => lineFor(p, 14)), H.nightLine?.(14) || ""].filter(Boolean), A = ansLines(14); return L.length || A.length || sh ? `<ul class="hx-pat">${L.map((x) => `<li>${esc(x)}</li>`).join("")}${sh ? `<li>Sleep: about ${sh.avg.toFixed(1)} hours a night, from ${sh.n} bed-and-wake pairs.</li>` : ""}${A.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>${(() => { const F = offFlags(30); return F.length ? `<div class="trk-worth"><h3>Worth mentioning</h3><ul class="hx-pat">${F.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""; })()}<p class="muted fine">From your own taps. A hint worth mentioning to your doctor, not proof. These also go in the doctor summary.</p>` : `<p class="muted sm">Nothing yet. Tap a few logs and check back in a few days.</p>`; })()}</section>
    ${recent.length ? `<section class="fx-sec"><h2>Recent</h2><ul class="trk-recent">${recent.map((e) => { const p = def(e.k); return `<li><span><b>${esc(p ? p[2] : e.k)}</b> <span class="muted sm">${esc(e.d === today() ? "Today" : e.d)} ${esc(tm(e.at))}${e.auto ? " · auto" : ""}${e.k === "off" && e.s?.length ? ` · ${esc(e.s.map((k) => OL[k]?.toLowerCase() || k).join(", "))}` : ""}${e.k === "off" && e.sev ? ` · ${SEV[e.sev - 1].toLowerCase()}` : ""}${e.v != null && p?.[5] ? ` · ${+e.v} ${esc(p[5][e.v - 1].toLowerCase())}` : ""}${Object.entries(e.a || {}).filter(([, v]) => v != null).map(([q, v]) => ` · ${esc((p?.[3].find((x) => x[0] === q)?.[1] || q).replace(/\?$/, "").toLowerCase())}: ${v ? "yes" : "no"}`).join("")}</span></span><button class="icon-btn" data-tdel="${e.at}" aria-label="Delete this log">&times;</button></li>`; }).join("")}</ul></section>` : ""}
    <button class="btn ghost sm" id="trk-del">Delete tracker data</button>`;
}
function bView(m) {
  const t = T(); bind(m);
  $$("[data-tset]", m).forEach((b) => b.onclick = () => { const v = b.dataset.tset; if (v === "on") { t.on = true; if (!used().length) DEF_ON.forEach((k) => t.use[k] = true); } else if (v === "off") { t.on = false; hidePop(); } else if (v.startsWith("today")) t.today = v === "today1"; else if (v.startsWith("ask")) t.ask = v === "ask1"; save(); H.render(); });
  $$("[data-tuse]", m).forEach((b) => b.onclick = () => { const k = b.dataset.tuse; t.use[k] = !t.use[k]; save(); H.render(); });
  const a = $("#trk-add", m); if (a) a.onclick = () => { addOpen = !addOpen; H.render(); if (addOpen) $("#trk-name")?.focus(); };
  const f = $("#trk-addf", m); if (f) f.onsubmit = (e) => { e.preventDefault(); const n = $("#trk-name", m).value.trim(); if (!n) return; const k = "c" + Date.now().toString(36); t.custom.push({ k, name: n.slice(0, 20) }); t.use[k] = true; addOpen = false; save(); H.render(); toast(`Tracking ${n}.`); };
  $$("[data-tlink]", m).forEach((b) => b.onclick = () => { const p = def(b.dataset.tlink); H.addTask({ title: p[4], trk: "trk:" + p[0], rep: 1, cat: "selfcare", mins: 5, eff: 1 }); H.render(); });
  $$("[data-tdel]", m).forEach((b) => b.onclick = () => { const at = +b.dataset.tdel; t.log = t.log.filter((e) => e.at !== at); save(); H.render(); });
  const d = $("#trk-del", m); if (d) d.onclick = () => { if (!confirm("Delete all tracker logs and yes/no answers? Your settings stay.")) return; t.log = []; t.ans = []; save(); H.render(); toast("Tracker data deleted."); };
}
function card() {
  const t = T(), n = t.log.filter((e) => e.d === today()).length;
  return `<section class="share-box"><div><h2>Trackers</h2><p class="muted sm">${t.on ? `On. ${used().length} tracked${n ? `, ${n} logged today` : ""}.` : "Off. One-tap logs for sleep, meals, meds, and bathroom trips, plus yes/no questions to find what's behind pain or fatigue."}</p></div><button class="btn primary" data-go-trk>${t.on ? "Open" : "Set up"}</button></section>`;
}
function hrow() { // v157: one row inside the Health tab's "Your record" card
  const t = T(), n = t.log.filter((e) => e.d === today()).length;
  return `<div class="hb-row"><div><b>Trackers</b><p class="muted sm">${t.on ? `On. ${used().length} tracked${n ? `, ${n} logged today` : ""}.` : "Off. One-tap logs for sleep, meals, meds, and bathroom trips."}</p></div><button class="btn ghost" data-go-trk>${t.on ? "Open" : "Set up"}</button></div>`;
}
return { log, fromTask, auto, offFrom, unauto, kindOf, todayRow, bind, planCard, bindPlan, view, bView, card, hrow, lines, on, hidePop };
};
