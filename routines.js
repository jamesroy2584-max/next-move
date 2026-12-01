/* Daily routines (v124): a standard menu of everyday-care entries (teeth, meds, meals, water, shower, pets, chores, bedtime)
   you switch on and off. Each one is a normal repeating task on your list with a time, optional days, a guide, and,
   where it fits, a tracker link so checking it off also logs it. Missed ones roll forward without piling up. */
window.NMRoutines = function (H) {
"use strict";
const { $, $$, esc } = H;
const S = () => H.S();
const R = () => { const s = S(); s.rt ||= {}; s.rt.pets ||= []; return s.rt; };
const today = () => H.isoOff(0);
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], DOWL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MISS_MIN = 360; // 6 hours past its time and not done = missed for today

const GRP = [["am", "Morning"], ["food", "Food and water"], ["body", "Body care"], ["meds", "Meds"], ["home", "Home"], ["eve", "Evening"]];
// key, group, title, time, minutes, effort, category, guide, tracker, days (null = every day), steps, importance
// Which built-in tracker each routine feeds when checked off (meds, water, and the like use trk instead)
const AK = { bed: "tidy", tidy: "tidy", dishes: "tidy", trash: "tidy", laundry: "tidy", sheets: "tidy" };
const CAT = [
  ["up", "am", "Up and out of bed", "07:00", 2, 1, "selfcare", "coachmorning", "up", null, "Sit up first, feet on the floor\nLights on or curtains open\nGlass of water"],
  ["teetham", "am", "Brush teeth: morning", "07:30", 4, 1, "selfcare", "careteeth", "teeth", null, "Pea of fluoride toothpaste\nTwo minutes, sitting is fine\nSpit, don't rinse"],
  ["medsam", "am", "Morning meds", "08:00", 2, 1, "medical", "caremeds", "meds", null, "Check today's pillbox slot\nTake them the way your doctor said", 3],
  ["groom", "am", "Deodorant, face, hair", "08:15", 5, 1, "selfcare", "caregroom", null, null, "Deodorant\nWater on your face\nComb or brush"],
  ["dress", "am", "Get dressed", "08:30", 10, 1, "selfcare", "caredress", null, null, "Clothes you laid out last night\nSit for socks and shoes\nComfy counts"],
  ["bed", "am", "Pull the covers up", "08:45", 2, 1, "home", null, null, null, "Covers up counts as made"],
  ["breakfast", "food", "Breakfast", "08:30", 10, 1, "selfcare", "careeat", "eat", null, "Something easy\nWater with it"],
  ["lunch", "food", "Lunch", "12:30", 10, 1, "selfcare", "careeat", "eat", null, "Something easy\nWater with it"],
  ["snack", "food", "Afternoon snack", "15:30", 5, 1, "selfcare", "hungry", "eat", null, "Protein plus something crunchy"],
  ["dinner", "food", "Dinner", "18:00", 20, 2, "selfcare", "careeat", "eat", null, "Something easy\nWater with it"],
  ["wateram", "food", "Glass of water: morning", "09:00", 2, 1, "selfcare", "carewater", "water", null, "One full glass, sip it"],
  ["watermid", "food", "Glass of water: afternoon", "14:00", 2, 1, "selfcare", "carewater", "water", null, "One full glass, sip it"],
  ["waterpm", "food", "Glass of water: evening", "19:00", 2, 1, "selfcare", "carewater", "water", null, "One full glass, sip it"],
  ["shower", "body", "Shower or wash up", "19:00", 20, 2, "selfcare", "carebathe", "wash", null, "Sit if you can, lukewarm water\nA washcloth wash counts on a bad day"],
  ["toilet", "body", "Bathroom break", "14:00", 5, 1, "selfcare", "caretoilet", null, null, "Go even if you don't feel it\nFeet on a stool"],
  ["shave", "body", "Shave or trim", "08:20", 10, 2, "selfcare", "beardeasy", null, [0, 3], "Sit down\nWarm water first"],
  ["nails", "body", "Check nails, trim if needed", "19:30", 10, 1, "selfcare", "caregroom", null, [0], "After a shower, when they're soft\nStraight across"],
  ["medsmid", "meds", "Midday meds", "13:00", 2, 1, "medical", "caremeds", "meds", null, "Check the pillbox slot", 3],
  ["medspm", "meds", "Evening meds", "20:00", 2, 1, "medical", "caremeds", "meds", null, "Check the pillbox slot", 3],
  ["pillbox", "meds", "Fill the pillbox", "19:00", 10, 1, "medical", "caremeds", null, [0], "Fill the empty days\nUnder a week left? Call in the refill", 3],
  ["tidy", "home", "10-minute reset", "18:30", 10, 1, "home", "mess", null, null, "Timer for 10 minutes\nTrash first, then dishes, then stuff on the floor"],
  ["dishes", "home", "Dishes, or load the dishwasher", "19:30", 15, 2, "home", "carekitchen", null, null, "Soak the crusty stuff\nSit on a stool\nAir-dry in the rack"],
  ["trash", "home", "Trash to the curb", "19:00", 5, 2, "home", "carekitchen", null, [1], "Night before pickup\nChange the day to match your street"],
  ["laundry", "home", "Laundry: one load", "10:00", 20, 2, "home", "carelaundry", null, [6], "Start it\nMove it\nUnload it sitting down\nBins count as put away"],
  ["sheets", "home", "Change the sheets", "11:00", 15, 2, "home", "carelaundry", null, [6], "Strip it\nWash hot if they're cotton\nSecond set means no waiting"],
  ["tomorrow", "eve", "Set up tomorrow", "20:30", 10, 1, "selfcare", "coachevening", null, null, "Clothes out\nMeds where you'll see them\nWrite down the first thing"],
  ["teethpm", "eve", "Brush teeth: night", "21:00", 4, 1, "selfcare", "careteeth", "teeth", null, "Pea of fluoride toothpaste\nTwo minutes, sitting is fine\nSpit, don't rinse"],
  ["charge", "eve", "Plug in your phone", "21:15", 2, 1, "home", null, null, null, "Phone, cane light, anything else that needs it"],
  ["bedtime", "eve", "Get ready for bed", "21:30", 15, 1, "selfcare", "sleep", "bed", null, "Meds if they're due\nTeeth\nPhone across the room"],
].map(([k, g, title, at, mins, eff, cat, guide, trk, dow, steps, imp]) => ({ k, g, title, at, mins, eff, cat, guide, trk, dow, steps, imp: imp || 2, ak: AK[k] ?? null }));
const PACKS = [
  ["floor", "Just the floor", "The six that matter most on a bad day.", ["medsam", "teetham", "breakfast", "wateram", "teethpm", "bedtime"]],
  ["full", "A full day", "Meals, water, dressed, shower, dishes, and the floor.", ["up", "medsam", "teetham", "dress", "breakfast", "wateram", "lunch", "watermid", "dinner", "shower", "dishes", "tomorrow", "teethpm", "bedtime"]],
];
// Guide page button: guide id -> the entries it turns on
const GUIDE_RT = { careteeth: ["teetham", "teethpm"], caremeds: ["medsam"], careeat: ["breakfast", "lunch", "dinner"], carewater: ["wateram", "watermid"], carebathe: ["shower"], caredress: ["dress"], caregroom: ["groom"], caretoilet: ["toilet"], carekitchen: ["dishes"], carelaundry: ["laundry"], coachmorning: ["up"], coachevening: ["tomorrow"], sleep: ["bedtime"], mess: ["tidy"] };
const KINDS = [["dog", "Dog"], ["cat", "Cat"], ["fish", "Fish"], ["bird", "Bird"], ["small", "Rabbit or small pet"], ["reptile", "Reptile"], ["other", "Other"]];

/* ---- pets ---- */
const petName = (p) => p.name || "the " + (p.kind === "other" ? (p.other || "pet") : p.kind === "small" ? "rabbit" : p.kind).toLowerCase();
const petPos = (p) => { const n = petName(p); return n + (/s$/i.test(n) ? "'" : "'s"); };
function petItems(p) {
  const N = petName(p), P = petPos(p), cap = (s) => s.charAt(0).toUpperCase() + s.slice(1), k = (s) => `p:${p.id}:${s}`;
  const it = (sub, title, at, mins, eff, dow, def, steps, guide = "carepets") => ({ k: k(sub), g: "pet", pet: p.id, title: cap(title), at, mins, eff, cat: "home", guide, trk: null, dow, steps, imp: sub === "meds" ? 3 : 2, def, ak: sub === "walk" ? "move" : null });
  const L = [it("feedam", `Feed ${N}: breakfast`, "07:30", 5, 1, null, true, "Measured scoop\nCheck it off so nobody feeds twice")];
  if (p.kind !== "fish") L.push(it("feedmid", `Feed ${N}: lunch`, "12:00", 5, 1, null, false, "Measured scoop"));
  if (p.kind !== "fish") L.push(it("feedpm", `Feed ${N}: dinner`, "17:30", 5, 1, null, true, "Measured scoop\nCheck it off so nobody feeds twice"));
  if (p.kind !== "fish") L.push(it("water", `Fresh water for ${N}`, "07:35", 2, 1, null, true, "Dump, rinse, refill"));
  if (p.kind === "dog") L.push(it("outam", `Let ${N} out, or walk`, "07:00", 10, 2, null, true, "Leash and bags by the door\nYard trip counts on a bad day"),
    it("outmid", `Midday potty break for ${N}`, "13:00", 10, 1, null, false, "Leash and bags by the door"),
    it("outpm", `Last potty break for ${N}`, "21:15", 10, 1, null, true, "Flashlight by the door"),
    it("walk", `Walk ${N}`, "17:00", 20, 2, null, true, "Short loop is fine\nBad day? Around the yard counts\nChecks off Move in your trackers"));
  if (p.kind === "cat") L.push(it("litter", `Scoop ${P} litter box`, "19:00", 5, 1, null, true, "Long-handled scoop, sit if you need to\nWash your hands after"));
  if (p.kind === "fish") L.push(it("tank", `Check ${P} tank`, "10:00", 10, 1, [0], true, "Filter running\nTemperature\nWater level"));
  if (["bird", "small", "reptile", "other"].includes(p.kind)) L.push(it("habitat", `Clean ${P} cage or habitat`, "10:00", 20, 2, [6], true, "Old bedding out\nWipe it down\nWash your hands after"));
  L.push(it("meds", `${P} meds`, "08:00", 3, 1, null, false, "Pill pocket or a little food", "petpill"));
  return L;
}
const ALL = () => [...CAT, ...R().pets.flatMap(petItems)];
const item = (k) => ALL().find((x) => x.k === k);
const gOk = (id) => id && H.GUIDES.some((g) => g.id === id);

/* ---- time helpers ---- */
const dowOf = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).getDay(); };
const dowOk = (t, iso) => !t.dow || !t.dow.length || t.dow.includes(dowOf(iso));
const minsOf = (at) => { const [h, m] = (at || "00:00").split(":").map(Number); return h * 60 + (m || 0); };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const dOf = (ms) => new Date(ms).toLocaleDateString("en-CA");
const doneOn = (t, iso) => (t.log || []).some((a) => a.a === "done" && dOf(a.at) === iso);
const doneAt = (t, iso) => { const a = (t.log || []).filter((x) => x.a === "done" && dOf(x.at) === iso).pop(); return a ? a.at : 0; };
const tm = (ms) => new Date(ms).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
// first day on or after today this routine is scheduled; skip today if its time is more than an hour gone
function firstDue(at, dow, allowPast) {
  for (let i = 0; i < 8; i++) { const iso = H.isoOff(i); if (dow && dow.length && !dow.includes(dowOf(iso))) continue; if (i === 0 && !allowPast && at && minsOf(at) < nowMin() - 60) continue; return iso; }
  return H.isoOff(1);
}
const daysTxt = (dow) => !dow || !dow.length || dow.length === 7 ? "Every day" : dow.length === 1 ? DOWL[dow[0]] + "s" : String(dow) === "1,2,3,4,5" ? "Weekdays" : String(dow) === "0,6" ? "Weekends" : dow.map((d) => DOW[d]).join(", ");

/* ---- tasks ---- */
const tasks = () => S().tasks.filter((t) => t.rt && !t.done);
const taskOf = (k) => S().tasks.find((t) => t.rt === k && !t.done);
const covers = (trk) => tasks().some((t) => t.trk === "trk:" + trk);
function mk(it) {
  const g = gOk(it.guide) ? it.guide : null;
  return H.newTask({ title: it.title, cat: it.cat, mins: it.mins, eff: it.eff, imp: it.imp, rep: 1, at: it.at, due: firstDue(it.at, it.dow), rt: it.k, rtOn: today(), notes: it.steps || "",
    ...(it.dow ? { dow: [...it.dow] } : {}), ...(it.trk ? { trk: "trk:" + it.trk } : {}), ...(g ? { guide: g, photo: { kind: "url", src: `img/g-${g}.webp` }, ar: 0.75 } : {}) });
}
function turnOn(k, quiet) {
  if (taskOf(k)) return taskOf(k); const it = item(k); if (!it) return null;
  // adopt a matching "Link to your list" tracker task instead of making a twin
  const twin = it.trk && S().tasks.find((t) => !t.done && !t.rt && t.rep === 1 && t.trk === "trk:" + it.trk);
  let t;
  if (twin) { t = Object.assign(twin, mk(it), { id: twin.id, log: twin.log, created: twin.created, lastDone: twin.lastDone }); if (doneOn(t, today())) t.due = H.isoOff(1); }
  else { t = mk(it); S().tasks.push(t); }
  S().started = true; if (!quiet) H.save(); return t;
}
function turnOff(k) { const t = taskOf(k); if (!t) return null; S().tasks = S().tasks.filter((x) => x !== t); H.save(); return t; }
// scheduled for today: on today's days and either due today or done today
const todays = () => tasks().filter((t) => dowOk(t, today()) && (t.due === today() || doneOn(t, today()))).sort((a, b) => minsOf(a.at) - minsOf(b.at));
const missed = (t) => !!t.rt && !t.done && t.due === today() && !!t.at && !doneOn(t, today()) && nowMin() - minsOf(t.at) > MISS_MIN;
// Missed days roll forward to the next scheduled day, quietly, so nothing piles up as "overdue".
function tidy() {
  let ch = false; const td = today();
  for (const t of tasks()) {
    if (t.due && t.due < td) { (t.log ||= []).push({ a: "miss", at: Date.now(), d: t.due }); t.due = firstDue(t.at, t.dow, true); ch = true; }
    if (t.due === td && !dowOk(t, td)) { t.due = firstDue(t.at, t.dow, true); ch = true; }
  }
  if (ch) H.save();
}
function record(t, n = 7) { // [done, scheduled] over the last n days since it was turned on
  let d = 0, s = 0; const on = t.rtOn || dOf(t.created);
  for (let i = n - 1; i >= 0; i--) { const iso = H.isoOff(-i); if (iso < on || !dowOk(t, iso)) continue; const did = doneOn(t, iso); if (i === 0 && !did) continue; s++; if (did) d++; }
  return [d, s];
}
function done(t) { H.complete(t); }
function undo(t) {
  const L = t.log || [], i = L.map((a) => a.a === "done" && dOf(a.at) === today()).lastIndexOf(true); if (i < 0) return;
  const at = L[i].at; L.splice(i, 1);
  const prev = L.filter((a) => a.a === "done").pop(); t.lastDone = prev ? prev.at : 0; t.due = today();
  H.unauto?.(t.id, at);
  const tr = S().trk; if (tr?.log && t.trk) { const k = t.trk.replace(/^trk:/, ""), j = tr.log.findIndex((e) => e.k === k && Math.abs(e.at - at) < 5000); if (j >= 0) tr.log.splice(j, 1); }
  H.save(); H.render();
}

/* ---- calendar ---- */
const remKey = (t) => [t.at || "", (t.dow || []).join(""), t.rep || 0].join("|");
const calState = (t) => !t.rem ? "" : t.rem.k === remKey(t) ? "on" : "old";
function startOf(t) { const iso = firstDue(t.at, t.dow, false), [y, m, d] = iso.split("-").map(Number), [hh, mm] = (t.at || "09:00").split(":").map(Number); const x = new Date(y, m - 1, d, hh, mm); if (x < Date.now()) x.setDate(x.getDate() + 1); return x; }
function icsAll() {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Next Move//Routines//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  for (const t of tasks()) L.push(...H.icsEvent(t, startOf(t), "rt-" + t.rt.replace(/[^\w-]/g, "-")));
  L.push("END:VCALENDAR"); return L.map(H.icsFold).join("\r\n");
}
let CQ = null; // calendar walk-through queue
function calOpen() {
  CQ = { L: tasks().filter((t) => calState(t) !== "on").sort((a, b) => minsOf(a.at) - minsOf(b.at)).map((t) => t.id), i: 0, added: 0 };
  if (!CQ.L.length) { H.toast("Everything's already on your calendar."); return; }
  calStep(); $("#rt-cal").showModal();
}
function calStep() {
  const b = $("#rtc-b"), id = CQ.L[CQ.i], t = id && S().tasks.find((x) => x.id === id);
  if (!t) { b.innerHTML = `<p class="rt-big">Done. ${CQ.added} added.</p><p class="muted sm">Your calendar app does the buzzing now. Change a time here later and Next Move will tell you which ones to update.</p><div class="cta-row"><button class="btn primary" data-close-rt>Close</button></div>`; $("[data-close-rt]", b).onclick = () => { $("#rt-cal").close(); H.render(); }; return; }
  const st = startOf(t), c = H.cal(t, st);
  b.innerHTML = `<p class="muted sm">${CQ.i + 1} of ${CQ.L.length}</p><p class="rt-big">${esc(t.title)}</p><p class="muted">${esc(daysTxt(t.dow))} at ${esc(H.fmtAt(t.at))}. Starts ${esc(st.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }))}.</p>
    <p class="muted sm">${H.IS_ANDROID ? "Opens your calendar app with it filled in. Tap Save there, then come back here for the next one." : "Opens Google Calendar with it filled in. Tap Save there, then come back here for the next one."}</p>
    <div class="cta-row stack"><a class="btn primary lg" id="rtc-go" href="${esc(H.IS_ANDROID ? c.intent : c.gUrl)}" ${H.IS_ANDROID ? "" : `target="_blank" rel="noopener"`}>Add to calendar</a><button class="btn ghost" id="rtc-skip">Skip this one</button></div>`;
  $("#rtc-go", b).onclick = () => { t.rem = { k: remKey(t), at: Date.now() }; H.save(); CQ.added++; setTimeout(() => { CQ.i++; calStep(); }, 600); };
  $("#rtc-skip", b).onclick = () => { CQ.i++; calStep(); };
}

/* ---- views ---- */
let petOpen = false, petKind = "dog";
const ICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-11"/></svg>';
function rowState(t) {
  if (doneOn(t, today())) return `<span class="rt-ok">${ICK}Done ${esc(tm(doneAt(t, today())))}</span><button class="btn ghost sm" data-rt-undo="${t.id}">Undo</button>`;
  if (!dowOk(t, today()) || t.due !== today()) return `<span class="muted sm">Not today</span>`;
  return `${missed(t) ? `<span class="muted sm">Missed earlier</span>` : ""}<button class="btn primary sm" data-rt-done="${t.id}">${missed(t) ? "Did it" : "Done"}</button>`;
}
function todayList(L) {
  return `<ul class="rt-today">${L.map((t) => `<li class="${doneOn(t, today()) ? "ok" : missed(t) ? "miss" : ""}"><span class="rt-at">${esc(H.fmtAt(t.at))}</span><button class="rt-tt" data-rt-ed="${esc(t.rt)}">${esc(t.title)}</button><span class="rt-st">${rowState(t)}</span></li>`).join("")}</ul>`;
}
function entry(it) {
  const t = taskOf(it.k), on = !!t, at = on ? t.at : it.at, dow = on ? t.dow : it.dow;
  const rec = on ? record(t) : null, cs = on ? calState(t) : "";
  const meta = [H.fmtAt(at), daysTxt(dow), on && rec[1] ? `${rec[0]} of last ${rec[1]} days` : "", cs === "on" ? "On your calendar" : cs === "old" ? "Time changed, update your calendar" : ""].filter(Boolean);
  return `<li class="rt-e${on ? " on" : ""}"><input type="checkbox" class="rt-sw" role="switch" data-rt-on="${esc(it.k)}" ${on ? "checked" : ""} aria-label="${esc((on ? t.title : it.title))}">
    <button class="rt-eb" data-rt-ed="${esc(it.k)}"><b>${esc(on ? t.title : it.title)}</b><span class="muted sm${cs === "old" ? " rt-warn" : ""}">${esc(meta.join(" · "))}</span></button></li>`;
}
function view() {
  const T = tasks(), L = todays(), dn = L.filter((t) => doneOn(t, today())).length, rt = R();
  const packs = !T.length ? `<section class="pn-wrap"><h2>Quick start</h2><p class="muted sm">Pick one. You can change any of it after.</p><div class="rt-packs">${PACKS.map(([k, n, d, ks]) => `<button class="rt-pack" data-rt-pack="${k}"><b>${n}</b><span class="muted sm">${d}</span><span class="sm">${ks.map((x) => esc(item(x).title)).join(", ")}</span></button>`).join("")}</div></section>` : "";
  const pets = rt.pets.map((p) => `<section class="rt-g"><div class="rt-gh"><h3>${esc(p.name || "Your " + (p.kind === "other" ? (p.other || "pet") : KINDS.find((x) => x[0] === p.kind)[1].toLowerCase()))}</h3><button class="btn ghost sm" data-rt-petdel="${p.id}">Remove</button></div><ul class="rt-es">${petItems(p).map(entry).join("")}</ul></section>`).join("");
  const petForm = petOpen ? `<form class="rt-petf" id="rt-petf"><label class="fld"><span>Name (optional)</span><input id="rt-pn" maxlength="24" autocomplete="off" placeholder="Like: Biscuit"></label>
      <div class="fld"><span>What kind?</span><div class="chips" role="radiogroup" aria-label="Kind of pet" id="rt-pk">${KINDS.map(([k, n]) => `<button type="button" role="radio" aria-checked="${petKind === k}" data-pk="${k}">${n}</button>`).join("")}</div></div>
      <label class="fld" id="rt-po-w" ${petKind === "other" ? "" : "hidden"}><span>What animal?</span><input id="rt-po" maxlength="24" autocomplete="off" placeholder="Like: goat, chickens, hermit crab"></label>
      <div class="cta-row"><button class="btn primary" type="submit">Add pet</button><button class="btn ghost" type="button" id="rt-petx">Cancel</button></div></form>` : `<button class="btn ghost" id="rt-petadd">Add a pet</button>`;
  const old = T.filter((t) => calState(t) === "old"), onCal = T.filter((t) => calState(t) === "on").length;
  return `<section class="list-h"><div><p class="eyebrow">Daily care</p><h1>Daily routines</h1><p class="muted">Turn on what you need. Each one lands on your list at its time, with the guide attached. Miss one and it just comes back next time. No streaks, no guilt.</p></div></section>
    ${L.length ? `<section class="pn-wrap rt-tw"><h2>Today <span class="muted sm">${dn} of ${L.length} done</span></h2>${todayList(L)}</section>` : ""}
    ${packs}
    ${GRP.map(([g, h]) => `<section class="rt-g"><h3>${h}</h3><ul class="rt-es">${CAT.filter((x) => x.g === g).map(entry).join("")}</ul></section>`).join("")}
    <section class="rt-g rt-pets"><h3>Pets</h3><p class="muted sm">Feeding, water, walks, litter, and tanks. Checking one off shows the time, so nobody feeds twice.</p></section>${pets}${petForm}
    ${T.length ? `<section class="share-box rt-cal"><div><h2>Reminders</h2><p class="muted sm">A web app can't buzz your phone, so your calendar does it. ${onCal ? `${onCal} of ${T.length} on your calendar.` : "Add them once and they repeat on their own."}${old.length ? ` <b class="rt-warn">Update ${old.length === 1 ? esc(old[0].title) : old.length + " of them"}: the time changed.</b>` : ""}</p></div>
      <div class="cta-row">${H.IS_ANDROID ? `<button class="btn primary" id="rt-calgo">Add to calendar, one at a time</button><a class="btn ghost" id="rt-ics" href="#" download="next-move-routines.ics">One calendar file</a>` : `<a class="btn primary" id="rt-ics" href="#" download="next-move-routines.ics">Put them on my calendar</a><button class="btn ghost" id="rt-calgo">One at a time</button>`}</div></section>` : ""}
    <section class="share-box"><div><h2>Trackers</h2><p class="muted sm">Checking off meds, meals, water, teeth, a shower, waking up, or bedtime also logs it in Trackers${H.trkOn() ? "" : " (turn Trackers on to see it)"}. The doctor summary in How you've been counts the rest, like "Got dressed 10 of 14 days."</p></div><button class="btn ghost" data-go-trk>Trackers</button></section>
    <p class="muted fine">Not medical advice. Times are a starting point. Change any of them to fit your day.</p>`;
}
function bView(m) {
  H.bindGuideLinks(m); bindRows(m);
  $$("[data-rt-on]", m).forEach((c) => c.onchange = () => { const k = c.dataset.rtOn; if (c.checked) { const t = turnOn(k); H.toast(`On. ${t ? "First one: " + (t.due === today() ? "today" : "tomorrow") + " at " + H.fmtAt(t.at) : ""}.`); } else { const t = turnOff(k); if (t) H.toast("Off.", () => { S().tasks.push(t); H.save(); H.render(); }); } H.render(); });
  $$("[data-rt-pack]", m).forEach((b) => b.onclick = () => { const P = PACKS.find((p) => p[0] === b.dataset.rtPack); P[3].forEach((k) => turnOn(k, true)); H.save(); H.render(); H.toast(`${P[3].length} routines on. Change any time.`); });
  const pa = $("#rt-petadd", m); if (pa) pa.onclick = () => { petOpen = true; H.render(); setTimeout(() => $("#rt-pn")?.focus(), 50); };
  const px = $("#rt-petx", m); if (px) px.onclick = () => { petOpen = false; H.render(); };
  $$("[data-pk]", m).forEach((b) => b.onclick = () => { petKind = b.dataset.pk; $$("[data-pk]", m).forEach((x) => x.setAttribute("aria-checked", x === b)); $("#rt-po-w", m).hidden = petKind !== "other"; });
  const pf = $("#rt-petf", m); if (pf) pf.onsubmit = (e) => { e.preventDefault(); const p = { id: Math.random().toString(36).slice(2, 8), name: $("#rt-pn", m).value.trim().slice(0, 24), kind: petKind, other: petKind === "other" ? $("#rt-po", m).value.trim().slice(0, 24) : "" };
    R().pets.push(p); petItems(p).filter((x) => x.def).forEach((x) => turnOn(x.k, true)); petOpen = false; H.save(); H.render(); H.toast(`Added ${petName(p)}. Feeding and the basics are on.`); };
  $$("[data-rt-petdel]", m).forEach((b) => b.onclick = async () => { const p = R().pets.find((x) => x.id === b.dataset.rtPetdel); if (!p || !(await H.confirmBox(`Remove ${petName(p)} and their routines?`, "Remove"))) return; S().tasks = S().tasks.filter((t) => !(t.rt || "").startsWith(`p:${p.id}:`)); R().pets = R().pets.filter((x) => x !== p); H.save(); H.render(); });
  const cg = $("#rt-calgo", m); if (cg) cg.onclick = calOpen;
  const ic = $("#rt-ics", m); if (ic) ic.onclick = () => { const url = URL.createObjectURL(new Blob([icsAll()], { type: "text/calendar" })); ic.href = url; setTimeout(() => URL.revokeObjectURL(url), 60000); tasks().forEach((t) => t.rem = { k: remKey(t), at: Date.now() }); H.save(); setTimeout(() => H.render(), 400); H.toast("Calendar file ready. Open it and tap Add or Import."); };
}
function bindRows(m) {
  $$("[data-rt-done]", m).forEach((b) => b.onclick = () => { const t = S().tasks.find((x) => x.id === b.dataset.rtDone); if (t) done(t); });
  $$("[data-rt-undo]", m).forEach((b) => b.onclick = () => { const t = S().tasks.find((x) => x.id === b.dataset.rtUndo); if (t) undo(t); });
  $$("[data-rt-ed]", m).forEach((b) => b.onclick = () => edit(b.dataset.rtEd));
  $$("[data-go-rt]", m).forEach((b) => b.onclick = () => H.go("rt"));
  $$("[data-rt-offno]", m).forEach((b) => b.onclick = () => { R().offerNo = 1; H.save(); H.render(); });
  $$("[data-rt-g]", m).forEach((b) => b.onclick = () => { const ks = GUIDE_RT[b.dataset.rtG] || []; ks.forEach((k) => turnOn(k, true)); H.save(); H.render(); H.toast(`On your daily routine: ${ks.map((k) => item(k).title).join(", ")}.`); });
}

/* ---- one entry: time, days, reminder ---- */
let ED = null;
function edit(k) {
  const it = item(k); if (!it) return; const t = taskOf(k);
  ED = { k, at: t ? t.at : it.at, dow: [...((t ? t.dow : it.dow) || [])], title: t ? t.title : it.title };
  const rec = t ? record(t, 14) : null, cs = t ? calState(t) : "";
  $("#rte-h").textContent = ED.title;
  $("#rte-b").innerHTML = `<label class="fld"><span>Name</span><input id="rte-t" maxlength="80" value="${esc(ED.title)}"></label>
    <label class="fld"><span>Time</span><input type="time" id="rte-at" value="${esc(ED.at || "09:00")}"></label>
    <div class="fld"><span>Days</span><div class="chips" id="rte-d" aria-label="Days"></div></div>
    ${t ? `<p class="muted sm">${rec[1] ? `Done ${rec[0]} of the last ${rec[1]} days it was on.` : "Just turned on."}${cs === "on" ? " On your calendar." : cs === "old" ? ` <b class="rt-warn">Time or days changed since you put it on your calendar.</b>` : ""}</p>` : `<p class="muted sm">Off right now. Save turns it on.</p>`}
    <div class="cta-row">${gOk(it.guide) ? `<button type="button" class="btn ghost sm" id="rte-g">Open guide</button>` : ""}${t ? `<button type="button" class="btn ghost sm" id="rte-rem">${cs === "old" ? "Update calendar reminder" : "Remind me on my calendar"}</button>` : ""}</div>`;
  $("#rte-f").innerHTML = `${t ? `<button type="button" class="btn ghost" id="rte-off">Turn off</button>` : ""}<button class="btn primary" type="submit">${t ? "Save" : "Turn on"}</button>`;
  edChips();
  const g = $("#rte-g"); if (g) g.onclick = () => { $("#rt-ed").close(); H.openGuide(it.guide); };
  const rm = $("#rte-rem"); if (rm) rm.onclick = () => { save(); $("#rt-ed").close(); H.openRemind(taskOf(k)); };
  const off = $("#rte-off"); if (off) off.onclick = () => { const x = turnOff(k); $("#rt-ed").close(); H.render(); if (x) H.toast("Off.", () => { S().tasks.push(x); H.save(); H.render(); }); };
  $("#rte-form").onsubmit = (e) => { e.preventDefault(); save(); $("#rt-ed").close(); H.render(); H.toast("Saved."); };
  $("#rt-ed").showModal();
}
function edChips() {
  const all = !ED.dow.length;
  $("#rte-d").innerHTML = `<button type="button" aria-pressed="${all}" data-d="all">Every day</button>` + [1, 2, 3, 4, 5, 6, 0].map((d) => `<button type="button" aria-pressed="${!all && ED.dow.includes(d)}" data-d="${d}">${DOW[d]}</button>`).join("");
  $$("#rte-d button").forEach((b) => b.onclick = () => { const v = b.dataset.d; if (v === "all") ED.dow = []; else { const d = +v; ED.dow = ED.dow.includes(d) ? ED.dow.filter((x) => x !== d) : [...ED.dow, d].sort(); if (ED.dow.length === 7) ED.dow = []; } edChips(); });
}
function save() {
  const at = $("#rte-at").value || ED.at || "09:00", title = $("#rte-t").value.trim() || ED.title, dow = ED.dow.length ? ED.dow : null;
  let t = taskOf(ED.k); if (!t) t = turnOn(ED.k, true);
  const ch = t.at !== at || String(t.dow || "") !== String(dow || "");
  t.title = title; t.at = at; if (dow) t.dow = [...dow]; else delete t.dow;
  if (ch && !doneOn(t, today())) t.due = firstDue(at, dow, false);
  H.save();
}

/* ---- Today card, guide button, doctor summary ---- */
function todayCard() {
  const L = todays();
  if (!tasks().length) return R().offerNo || !S().started ? "" : `<section class="share-box rt-offer"><div><h2>Daily routines</h2><p class="muted sm">Teeth, meds, meals, water, pets, bedtime. Switch on what you need, at the times you pick.</p></div><div class="cta-row"><button class="btn primary" data-go-rt>Set up</button><button class="btn ghost sm" data-rt-offno>No thanks</button></div></section>`;
  if (!L.length) return "";
  const dn = L.filter((t) => doneOn(t, today())), open = L.filter((t) => !doneOn(t, today()) && !missed(t)), miss = L.filter(missed);
  const next = open.slice(0, 2);
  return `<section class="rt-card" aria-label="Today's routine"><div class="rt-ch"><h2>Routine today</h2><span class="muted sm">${dn.length} of ${L.length} done</span><button class="btn ghost sm" data-go-rt>All</button></div>
    <div class="rt-bar" aria-hidden="true"><i style="width:${Math.round(dn.length / L.length * 100)}%"></i></div>
    ${next.length ? todayList(next) : `<p class="sm">${miss.length ? "Nothing else coming up." : "All done for today. Nice."}</p>`}
    ${miss.length ? `<details class="rt-miss"><summary class="muted sm">Missed earlier (${miss.length})</summary>${todayList(miss)}</details>` : ""}</section>`;
}
function guideBox(id) {
  if (id === "carepets") return `<section class="share-box rt-gbox"><div><h2>Pets on your daily routine</h2><p class="muted sm">Feeding times, water, walks, and litter, checked off so nobody feeds twice.</p></div><button class="btn primary" data-go-rt>Set up your pets</button></section>`;
  if (["carestart", "careroutine"].includes(id)) return `<section class="share-box rt-gbox"><div><h2>Daily routines</h2><p class="muted sm">A ready-made list you switch on and off, with times and guides.</p></div><button class="btn primary" data-go-rt>Open Daily routines</button></section>`;
  const ks = GUIDE_RT[id]; if (!ks) return "";
  const on = ks.filter((k) => taskOf(k)).length;
  return `<section class="share-box rt-gbox"><div><h2>${on === ks.length ? "On your daily routine" : "Make it a daily routine"}</h2><p class="muted sm">${ks.map((k) => { const t = taskOf(k), it = item(k); return esc((t || it).title) + ", " + esc(H.fmtAt((t || it).at)); }).join(" · ")}</p></div>${on === ks.length ? `<button class="btn ghost" data-go-rt>Change times</button>` : `<button class="btn primary" data-rt-g="${id}">Turn on</button>`}</section>`;
}
const gCard = () => `<section class="share-box rt-gbox"><div><h2>Daily routines</h2><p class="muted sm">${tasks().length ? `${tasks().length} on. ` : ""}These guides as a list you switch on: teeth, meds, meals, water, shower, chores, pets, bedtime.</p></div><button class="btn primary" data-go-rt>Open</button></section>`;
function lines(from) { // doctor summary: self-care routines without their own tracker
  const out = [], n = Math.round((new Date(today() + "T00:00") - new Date(from + "T00:00")) / 864e5) + 1;
  let D = 0, Sc = 0;
  for (const t of tasks()) { const [d, s] = record(t, n); if (!s) continue; D += d; Sc += s; if (!t.trk && !(t.rt || "").startsWith("p:")) out.push(`${t.title}: ${d} of ${s} days.`); }
  if (!Sc) return [];
  return ["", "Daily routines (self-reported check-offs):", `- All routines together: ${Math.round(D / Sc * 100)}% done (${D} of ${Sc}).`, ...out.map((x) => "- " + x)];
}
const listTag = (t) => { const c = calState(t); return c === "on" ? "On your calendar" : c === "old" ? "Calendar time is old" : ""; };
// v141: Walk is on by default for dogs; switch it on once for dogs added before that
const walk141 = () => { const r = R(); if (r.w141) return; r.w141 = true; r.pets.filter((p) => p.kind === "dog").forEach((p) => turnOn(`p:${p.id}:walk`, true)); H.save(); };
const tidyHook = () => { try { walk141(); } catch (_) {} try { tidy(); } catch (_) {} };
const akOf = (t) => { if (!t?.rt) return undefined; const it = item(t.rt); return it ? it.ak ?? null : /^p:/.test(t.rt) ? (/:walk$/.test(t.rt) ? "move" : null) : undefined; };
return { akOf, view, bView, todayCard, bindRows, guideBox, gCard, lines, covers, missed, tidy: tidyHook, remKey, calState, listTag, daysTxt, todays, doneOn, tasks, icsAll, startOf };
};
