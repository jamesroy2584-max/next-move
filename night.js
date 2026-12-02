/* Can't sleep mode (v185). One tap at night logs that you're up, then a dim, one-thing-at-a-time screen helps you back
   to sleep. No clock anywhere on purpose: clock-watching is the thing to avoid. Guidance follows CBT-I stimulus control
   (VA, Stanford): if you've been stuck a while, get up, go somewhere dim, do something dull, come back when sleepy.
   Wake-ups feed the Sleep tracker (pre-fills "Woke up a lot?") and its patterns. Saved on this phone only. Not medical advice. */
window.NMNight = function (H) {
"use strict";
const { $$, esc, save, toast } = H;
const S = () => H.S();
const N = () => { const n = (S().nt ||= {}); n.L ||= []; return n; };
const MAX = 400;
const iso = (d) => d.toLocaleDateString("en-CA");
// A wake-up at 3 AM belongs to the night before: before noon counts as the previous evening's night.
const nightOf = (ts) => { const d = new Date(ts); if (d.getHours() < 12) d.setDate(d.getDate() - 1); return iso(d); };
const isNight = (ts = Date.now()) => { const h = new Date(ts).getHours(); return h >= 21 || h < 6; };
const tonight = () => nightOf(Date.now());
const lastNight = () => { const d = new Date(); if (d.getHours() >= 12) return iso(d); d.setDate(d.getDate() - 1); return iso(d); };
const WHY = [["pain", "Pain"], ["brain", "Busy brain or worry"], ["pee", "Up to pee"], ["temp", "Too hot or cold"], ["noise", "Noise or light"], ["legs", "Restless legs"], ["hungry", "Hungry or thirsty"], ["dunno", "No idea"]];
const WL = Object.fromEntries(WHY);
const TIP = {
  pain: ["Change position. A pillow between your knees (side) or under them (back) takes load off the hips and low back.", "Heat or cold, whichever usually helps. Use a pad with auto-off, and never sleep on a heating pad.", "Take only what's prescribed, on its schedule. No extra doses at night.", "Pain that wakes you a lot is worth telling your doctor."],
  brain: ["Park it. Type the thought below and it goes on your list for the morning. Your brain can let go once it's written down.", "Then slow your breathing: out longer than in. Breathe walks you through it.", "Worry at night always feels bigger. That's the hour, not the problem."],
  pee: ["Dim light only, or a nightlight. Bright light wakes you up more.", "Go, then straight back. No phone detour.", "Next time, ease off drinks in the last 2 hours before bed.", "Up to pee most nights is worth mentioning to a doctor."],
  temp: ["Cooler sleeps better. Kick off a layer or run a fan.", "Too hot: a cool cloth on your neck or wrists.", "Cold feet: socks. Warm feet help you fall asleep."],
  noise: ["A fan or steady white noise covers most sounds.", "Earplugs or an eye mask if you have them.", "Turn screens and blinking lights away from the bed."],
  legs: ["Get up and walk a few minutes, then stretch your calves.", "Rub your legs or try a warm or cool cloth on them.", "If it happens a lot, tell your doctor. It's common and often treatable."],
  hungry: ["A small, plain snack is fine: toast, a banana, crackers.", "A few sips of water. Skip caffeine and big meals."],
  dunno: ["That's fine. You don't need a reason. Use the steps below."],
};
const SAFE = "Chest pain, trouble breathing, or a sudden bad headache: call 911.";
const SRC = `<a href="https://www.veteranshealthlibrary.va.gov/DiseasesConditions/Sleep/142,41435_VA" target="_blank" rel="noopener">VA: using your bed only for sleep</a> · <a href="https://med.stanford.edu/content/dam/sm/insomnia/documents/cbtigroup/Stimulus-Control-Procedures.pdf" target="_blank" rel="noopener">Stanford: stimulus control</a>`;

let cur = null, parked = 0;
const open = () => { const L = N().L, e = L[L.length - 1]; return e && !e.bed && Date.now() - e.at < 4 * 36e5 ? e : null; };
// One tap at night = one wake-up. Tapping again while still up reuses it instead of counting twice.
function start(logIt) {
  parked = 0;
  if (logIt === false || !isNight()) { cur = open(); return; }
  cur = open();
  if (!cur) { cur = { at: Date.now(), n: tonight(), why: [] }; const L = N().L; L.push(cur); if (L.length > MAX) L.splice(0, L.length - MAX); save(); }
}
const back = () => false;
const ofNight = (n) => N().L.filter((e) => e.n === n);
function nights(nDays) { const from = new Date(); from.setDate(from.getDate() - nDays); const f = iso(from), by = {}; N().L.filter((e) => e.n >= f).forEach((e) => (by[e.n] ||= []).push(e)); return by; }
// "Up in the night: 3 of the last 14 nights, 5 times; usually around 3 AM; most often pain." For Trackers and the doctor summary.
function line(nDays) {
  const by = nights(nDays), K = Object.keys(by); if (!K.length) return "";
  const all = K.flatMap((k) => by[k]), n = all.length, hrs = all.map((e) => new Date(e.at).getHours()), cnt = {};
  hrs.forEach((h) => cnt[h] = (cnt[h] || 0) + 1); const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1])[0][0];
  const hh = top % 12 || 12, ap = top < 12 ? "AM" : "PM", W = {}; all.forEach((e) => (e.why || []).forEach((w) => { if (w !== "dunno") W[w] = (W[w] || 0) + 1; }));
  const tw = Object.entries(W).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([w]) => WL[w].toLowerCase());
  const got = all.filter((e) => e.up).length;
  return `Up in the night: ${K.length} of the last ${nDays} nights${n > K.length ? `, ${n} times` : ""}; usually around ${hh} ${ap}${tw.length ? `; most often ${tw.join(" and ")}` : ""}${got ? `; got up and reset ${got} time${got === 1 ? "" : "s"}` : ""}.`;
}
const lastN = () => ofNight(lastNight()).length;
const lastWhy = () => [...new Set(ofNight(lastNight()).flatMap((e) => e.why || []))];

// ---- screen ----
function view() {
  const e = cur && N().L.includes(cur) ? cur : null, nightNow = isNight(), up = ofNight(tonight()).length;
  if (!e) { // daytime visit from Health: the record, plus a manual log
    const ln = line(14), R = [...N().L].reverse().slice(0, 8);
    return `<section class="list-h"><div><p class="eyebrow">Health</p><h1>Can't sleep</h1><p class="muted">At night, one tap logs that you're up and walks you back toward sleep. Between 9 PM and 6 AM a "Can't sleep?" button shows on Today and Health.</p></div></section>
      <section class="fx-sec"><h2>Last 14 nights</h2><p class="sm">${ln ? esc(ln) : "Nothing logged yet."}</p>
      ${R.length ? `<ul class="trk-recent">${R.map((x) => `<li><span><b>Night of ${esc(new Date(x.n + "T12:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }))}</b> <span class="muted sm">${nightNow ? "" : esc(new Date(x.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }))}${x.why?.length ? (nightNow ? "" : " · ") + x.why.map((w) => WL[w]).join(", ") : ""}${x.up ? " · got up" : ""}</span></span><button class="btn ghost sm" data-nt-del="${x.at}" aria-label="Delete this one">Delete</button></li>`).join("")}</ul>` : ""}
      </section>
      <div class="cta-row"><button class="btn primary" data-nt="log">I'm up now</button><button class="btn ghost" data-guide="sleep">Sleep guide</button></div>
      <p class="muted fine">Wake-ups also show in your Sleep tracker and its patterns. Saved on this phone only. Not medical advice.</p>`;
  }
  const W = (e.why || []).filter((w) => TIP[w]), tips = W.length ? W.map((w) => `<div class="nt-tip"><h3>${esc(WL[w])}</h3><ul>${TIP[w].map((t) => `<li>${esc(t)}</li>`).join("")}</ul>${w === "pain" ? `<button class="btn ghost sm" data-go-pf>Pain finder</button>` : ""}</div>`).join("") : "";
  return `<section class="nt">
    <p class="eyebrow">Can't sleep</p>
    <h1>Noted. You're up.</h1>
    <p class="nt-sub">${up > 1 ? `That's ${up} times tonight. ` : ""}No clock on this screen, on purpose. Checking the time makes it harder.</p>
    <h2>What's keeping you up?</h2><p class="nt-sub">Tap any. Optional.</p>
    <div class="chips nt-why">${WHY.map(([k, l]) => `<button type="button" aria-pressed="${W.includes(k)}" data-nt-why="${k}">${esc(l)}</button>`).join("")}</div>
    ${tips}
    ${W.includes("brain") ? `<form class="mic-row nt-park" id="nt-park"><label class="sr" for="nt-pk">A thought to park</label><input id="nt-pk" maxlength="120" placeholder="Like: call the pharmacy" autocomplete="off"><button class="btn primary">Park it</button></form><p class="nt-sub">Goes on your list for the morning.${parked ? ` Parked ${parked}.` : ""}</p>` : ""}
    <div class="nt-rule"><h2>Been stuck a while?</h2><ol>
      <li>Get up. Go somewhere dim, or at least sit up in a chair.</li>
      <li>Do something dull: slow breathing, calm sounds, a boring book.</li>
      <li>Go back to bed when your eyelids get heavy. Not before.</li>
      <li>Still stuck? Do it again. Repeating is normal.</li></ol>
      <div class="cta-row"><button class="btn ghost" data-clk="breathe">Breathe</button><button class="btn ghost" data-clk="garden">Rock garden</button><button class="btn ghost" data-guide="sleep">Sleep guide</button></div>
    </div>
    <div class="cta-row nt-go">${e.up ? "" : `<button class="btn ghost lg" data-nt="up">Got up for a bit</button>`}<button class="btn primary lg" data-nt="bed">Going back to bed</button></div>
    <p class="nt-sub">Tomorrow: get up at your usual time, even after a rough night, and keep any nap short.</p>
    <p class="nt-sub"><b>${esc(SAFE)}</b></p>
    <p class="nt-src fine">${SRC}. Not medical advice.</p>
    <button class="btn ghost sm" data-nt="undo">Logged by mistake</button>
  </section>`;
}
function bind(m) {
  $$("[data-nt-why]", m).forEach((b) => b.onclick = () => { const k = b.dataset.ntWhy, W = (cur.why ||= []), j = W.indexOf(k); if (j >= 0) W.splice(j, 1); else W.push(k); save(); H.render(); m.querySelector(`[data-nt-why="${k}"]`)?.focus({ preventScroll: true }); });
  $$("[data-nt-del]", m).forEach((b) => b.onclick = () => { const L = N().L, j = L.findIndex((x) => String(x.at) === b.dataset.ntDel); if (j >= 0) L.splice(j, 1); save(); H.render(); toast("Deleted."); });
  $$("[data-nt]", m).forEach((b) => b.onclick = () => {
    const a = b.dataset.nt;
    if (a === "log") { cur = null; const L = N().L; cur = { at: Date.now(), n: tonight(), why: [] }; L.push(cur); save(); H.render(); }
    else if (a === "up") { cur.up = 1; save(); H.render(); toast("Good call. Come back to bed when your eyes get heavy."); }
    else if (a === "bed") { cur.bed = Date.now(); cur = null; save(); H.home(); toast("Logged. Rest well."); }
    else if (a === "undo") { const L = N().L, j = L.indexOf(cur); if (j >= 0) L.splice(j, 1); cur = null; save(); H.home(); toast("Removed."); }
  });
  const f = m.querySelector("#nt-park");
  if (f) f.onsubmit = (ev) => { ev.preventDefault(); const i = f.querySelector("input"), t = i.value.trim(); if (!t) { i.focus(); return; } H.park(t); parked++; i.value = ""; save(); H.render(); setTimeout(() => document.getElementById("nt-pk")?.focus({ preventScroll: true }), 0); };
}
// The small night-only strip on Today and Health. "Not tonight" hides it until tomorrow night.
function strip() {
  if (!isNight() || N().hide === tonight()) return "";
  return `<section class="nt-strip" aria-label="Can't sleep"><button class="nt-sb" data-go-night><b>Can't sleep?</b><span>One tap logs it and helps you settle.</span></button><button class="btn ghost sm" data-nt-hide>Not tonight</button></section>`;
}
function bindStrip(m) { $$("[data-nt-hide]", m).forEach((b) => b.onclick = () => { N().hide = tonight(); save(); H.render(); }); }
function row() {
  const n = Object.keys(nights(14)).length;
  return `<div class="hb-row"><div><b>Can't sleep</b><p class="muted sm">${n ? `Up in the night ${n} of the last 14 nights.` : "Up at night? One tap logs it and helps you settle."}</p></div><button class="btn ghost" data-go-night-rec>Open</button></div>`;
}
const qa = { N, nightOf, line, lastN, isNight };
return { view, bind, start, back, strip, bindStrip, row, line, lastN, lastWhy, isNight, qa };
};
