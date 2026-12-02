/* Next Move: Money. Household budget, on-device. Balances you type in, income, bills, treat and slush money, savings goals,
   and a day-by-day forecast that answers "how much can I safely spend before payday?" Uses helpers from app.js at runtime. */
window.NMBudget = function (H) {
"use strict";
const { $, $$, esc, uid, isoOff, save, render, toast, confirmBox } = H;
const BF = [["week", "Weekly"], ["2wk", "Every 2 weeks"], ["semi", "1st & 15th"], ["month", "Monthly"], ["quarter", "Every 3 months"], ["year", "Yearly"], ["once", "One time"]];
const BF_INC = BF.filter(([k]) => !["quarter", "year"].includes(k));
const BPER = [["day", "Per day"], ["week", "Per week"], ["month", "Per month"]];
const BCAT = [["home", "Housing"], ["util", "Utilities"], ["car", "Car & gas"], ["ins", "Insurance"], ["med", "Medical"], ["food", "Groceries"], ["debt", "Debt"], ["subs", "Subscriptions"], ["pet", "Pets"], ["other", "Other"]];
const BMO = { week: 52 / 12, "2wk": 26 / 12, semi: 2, month: 1, quarter: 1 / 3, year: 1 / 12, once: 0 };
const BH = 60; // forecast days
let WK = null;
const bud = () => { H.S().bud ||= {}; const b = H.S().bud; b.acct ||= []; b.inc ||= []; b.bills ||= []; b.pots ||= []; b.goals ||= []; b.log ||= []; return b; };
const money = (n, c) => { const v = Math.round((+n || 0) * 100) / 100; return (v < 0 ? "-" : "") + "$" + Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: c === 0 ? 0 : 2, maximumFractionDigits: c === 0 ? 0 : 2 }); };
const money0 = (n) => money(n, Math.abs(n) >= 1000 ? 0 : 2);
const bD = (s) => new Date(s + "T12:00");
const bIso = (d) => d.toLocaleDateString("en-CA");
const bAdd = (s, n) => { const d = bD(s); d.setDate(d.getDate() + n); return bIso(d); };
const bDays = (a, b) => Math.round((bD(b) - bD(a)) / 864e5);
const bFmt = (s) => bD(s).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
const bIn = (n) => n < 0 ? `${-n} day${n === -1 ? "" : "s"} late` : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`;
function bMonths(s, n, dom) { const d = bD(s), y = d.getFullYear(), m = d.getMonth() + n, last = new Date(y, m + 1, 0).getDate(); return bIso(new Date(y, m, Math.min(dom || d.getDate(), last), 12)); }
// next occurrence after date s, on schedule f
function bNext(s, f, dom) {
  if (f === "week") return bAdd(s, 7);
  if (f === "2wk") return bAdd(s, 14);
  if (f === "semi") { const d = bD(s); return d.getDate() < 15 ? bIso(new Date(d.getFullYear(), d.getMonth(), 15, 12)) : bIso(new Date(d.getFullYear(), d.getMonth() + 1, 1, 12)); }
  if (f === "month") return bMonths(s, 1, dom);
  if (f === "quarter") return bMonths(s, 3, dom);
  if (f === "year") return bMonths(s, 12, dom);
  return null;
}
// all dates for item from its next date through end
function bOcc(it, end) { const out = []; let d = it.next, n = 0; while (d && d <= end && (!it.end || d <= it.end) && n++ < 400) { out.push(d); d = bNext(d, it.freq, it.dom); } return out; }
const bLeft = (it) => it.end && it.freq !== "once" ? bOcc(it, it.end).length : 0;
const bEnds = (x) => x.freq === "once" ? "" : x.end ? ` · ${bLeft(x)} left, last ${esc(bFmt(x.end))}` : " · repeats";
const potRate = (p) => (+p.amt || 0) / (p.per === "day" ? 1 : p.per === "week" ? 7 : 365 / 12);
function potStart(p, t) { if (p.per === "day") return t; const d = bD(t); if (p.per === "week") { const k = (d.getDay() + 6) % 7; return bAdd(t, -k); } return bIso(new Date(d.getFullYear(), d.getMonth(), 1, 12)); }
function potEnd(p, t) { if (p.per === "day") return t; if (p.per === "week") return bAdd(potStart(p, t), 6); const d = bD(t); return bIso(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)); }
const potSpent = (p, t) => { const s = potStart(p, t); return bud().log.filter((l) => l.pot === p.id && l.d >= s && l.d <= t).reduce((a, l) => a + l.amt, 0); };
const potLeft = (p, t) => Math.max(0, (+p.amt || 0) - potSpent(p, t));
const goalLeft = (g) => Math.max(0, (+g.target || 0) - (+g.saved || 0));
function goalMo(g, t) { const left = goalLeft(g); if (!left) return 0; if (!g.by) return +g.per || 0; const mo = Math.max(1, (bDays(t, g.by) / (365 / 12))); return left / mo; }

function bCalc() {
  const b = bud(), t = isoOff(0), end = bAdd(t, BH);
  const onHand = b.acct.reduce((a, x) => a + (+x.bal || 0), 0);
  const held = b.goals.reduce((a, g) => a + (+g.saved || 0), 0);
  const avail = onHand - held;
  const incE = b.inc.flatMap((i) => bOcc(i, end).map((d) => ({ d: d < t ? t : d, late: d < t, amt: +i.amt || 0, it: i, k: "inc" })));
  const billE = b.bills.flatMap((x) => bOcc(x, end).map((d) => ({ d: d < t ? t : d, due: d, late: d < t, amt: +x.amt || 0, it: x, k: "bill" })));
  const nextPay = b.inc.map((i) => i.next).filter((d) => d && d > t).sort()[0] || null;
  const payDays = nextPay ? bDays(t, nextPay) : 30;
  const payEnd = nextPay ? bAdd(nextPay, -1) : bAdd(t, 29);
  const billsBefore = billE.filter((e) => e.d <= payEnd).reduce((a, e) => a + e.amt, 0);
  const potRes = b.pots.reduce((a, p) => { const pe = potEnd(p, t); const rest = Math.max(0, bDays(pe, payEnd)); return a + Math.min(potLeft(p, t) + potRate(p) * rest, potRate(p) * 400); }, 0);
  const safe = avail - billsBefore - potRes;
  const nInc = Math.max(1, b.inc.reduce((a, i) => a + (BMO[i.freq] || 0), 0));
  const goalMoT = b.goals.reduce((a, g) => a + goalMo(g, t), 0);
  const goalPerPay = goalMoT / nInc;
  // day-by-day forecast
  const pts = []; let bal = avail, low = { v: Infinity, d: t }, set = 0;
  for (let i = 0; i <= BH; i++) {
    const d = bAdd(t, i);
    for (const e of incE) if (e.d === d) { bal += e.amt; if (goalPerPay) { bal -= goalPerPay; set += goalPerPay; } }
    for (const e of billE) if (e.d === d) bal -= e.amt;
    for (const p of b.pots) bal -= i === 0 ? potLeft(p, t) : (p.per === "day" || d === potStart(p, d) ? +p.amt || 0 : 0);
    pts.push({ d, v: bal }); if (bal < low.v) low = { v: bal, d };
  }
  const mIncome = b.inc.reduce((a, i) => a + (+i.amt || 0) * (BMO[i.freq] || 0), 0);
  const mBills = b.bills.reduce((a, x) => a + (+x.amt || 0) * (BMO[x.freq] || 0), 0);
  const mPots = b.pots.reduce((a, p) => a + potRate(p) * 365 / 12, 0);
  return { t, end, onHand, held, avail, incE, billE, nextPay, payDays, billsBefore, potRes, safe, goalPerPay, goalMoT, pts, low, mIncome, mBills, mPots, mLeft: mIncome - mBills - mPots - goalMoT };
}


/* ---------- suggestions (rules of thumb, matched to the Money guides in guides14.js) ---------- */
const CUSH = /emergenc|cushion|rainy/i, LUMPN = /yearly bills|sinking|lumpy/i;
const isCush = (g) => g.kind === "cushion" || (!g.kind && CUSH.test(g.name || ""));
const isLump = (g) => g.kind === "lumpy" || (!g.kind && LUMPN.test(g.name || ""));
const fl = (v, s) => Math.max(0, Math.floor(v / s) * s);
// Largest treat amount on schedule `per` whose reservation before payday fits in budget B (spent = already spent this period).
const payEndOf = (c) => c.nextPay ? bAdd(c.nextPay, -1) : bAdd(c.t, 29);
const potRes1 = (p, c) => { const rest = Math.max(0, bDays(potEnd(p, c.t), payEndOf(c))); return Math.min(potLeft(p, c.t) + potRate(p) * rest, potRate(p) * 400); };
function potFit(per, B, spent, c) { const rest = Math.max(0, bDays(potEnd({ per }, c.t), payEndOf(c))), len = per === "day" ? 1 : per === "week" ? 7 : 365 / 12; return Math.max(0, (B + spent) / (1 + rest / len)); }
function bRec(c) {
  const b = bud(), t = c.t;
  const free = c.mIncome - c.mBills, room = Math.max(0, free * 0.9);
  const cush = b.goals.find(isCush), saved = cush ? +cush.saved || 0 : 0;
  const starter = Math.round(Math.max(500, Math.min(1000, c.mBills || 1000)));
  const full = Math.max(starter, Math.round(c.mBills * 3 / 50) * 50);
  const stage = saved >= full ? 2 : saved >= starter ? 1 : 0;
  const treatMo = Math.min(room * [0.25, 0.4, 0.5][stage], c.mIncome * 0.3);
  const saveMo = Math.max(0, room - treatMo);
  const week = treatMo / 4.35 >= 20 ? fl(treatMo / 4.35, 5) : fl(treatMo / 4.35, 1);
  const base = { day: fl(treatMo / 30.4, 1) || Math.floor(treatMo / 30.4 * 4) / 4, week, month: fl(treatMo, 10) };
  // Never suggest more than safe-to-spend allows before payday. Existing treat money is already taken out of safe, so add it back.
  const B = Math.max(0, c.safe + c.potRes);
  const fitD = potFit("day", B, 0, c), fitW = potFit("week", B, 0, c), fitM = potFit("month", B, 0, c);
  const capped = fitD < base.day || fitW < base.week;
  const dRound = (v) => v >= 10 ? Math.floor(v) : Math.floor(v * 4) / 4;
  const sug = capped ? { day: dRound(Math.min(fitD, base.day)), week: Math.floor(Math.min(fitW, base.week)), month: Math.floor(Math.min(fitM, base.month)) } : base;
  const debts = b.bills.filter((x) => x.cat === "debt");
  const lumpy = b.bills.filter((x) => x.freq === "quarter" || x.freq === "year");
  const lumpyMo = lumpy.reduce((a, x) => a + (+x.amt || 0) * BMO[x.freq], 0);
  const nextLump = [...lumpy].sort((x, y) => x.next.localeCompare(y.next))[0] || null;
  const hold = c.safe < 0 || c.low.v < 0;
  const pct = c.mIncome ? Math.round(c.mBills / c.mIncome * 100) : 0;
  const buffer = Math.max(100, Math.round(c.mBills * 0.1));
  const debtOn = debts.length && !b.lowDebt;
  const step = !b.inc.length ? 0 : free <= 0 ? 1 : stage === 0 ? 2 : debtOn ? 3 : stage === 1 ? 4 : 5;
  const cushMo = step === 3 ? saveMo / 2 : saveMo;
  const cushTarget = stage === 0 ? starter : full;
  const cushLeft = Math.max(0, cushTarget - saved);
  const cushMonths = cushMo > 0 ? Math.ceil(cushLeft / cushMo) : 0;
  const now = !hold && stage < 2 && c.safe - buffer >= 20 ? Math.min(fl((c.safe - buffer) * 0.5, 10), Math.ceil(cushLeft)) : 0;
  return { base, capped, free, room, cush, saved, starter, full, stage, treatMo, saveMo, sug, debts, lumpyMo, nextLump, lumpG: b.goals.find(isLump), hold, pct, buffer, now, step, cushMo, cushTarget, cushLeft, cushMonths };
}
const gLink = (id, l) => `<button class="lnk sm" data-bd-guide="${id}">${l}</button>`;
const STEPS = ["Bills covered", "Starter cushion", "Costly debt", "Full cushion", "Long game"];
function bStepCard(c, r) {
  const b = bud(); let h, p, btns = "", g = "monstart";
  if (r.step === 0) { h = "Add your income"; p = "Suggestions need to know what comes in. Add each paycheck or benefit, after taxes."; btns = `<button class="btn primary sm" data-bd-new="inc">Add income</button>`; }
  else if (r.step === 1) { h = "Close the gap"; p = `Bills run about ${money0(-r.free)} a month more than income. Before saving or treats, the job is shrinking that gap: lower a bill, or find help you qualify for.`; btns = `<button class="btn primary sm" data-bd-guide="moncut">Lower your bills</button><button class="btn ghost sm" data-bd-guide="monhelp">Benefits you might be missing</button>`; g = "moncut"; }
  else if (r.step === 2 || r.step === 4) {
    h = r.step === 2 ? `Starter cushion: ${money0(r.starter)}` : `Grow the cushion to 3 months: ${money0(r.full)}`;
    p = `${r.cush ? `${money0(r.saved)} saved so far. ` : ""}${r.cushMo > 0 ? `About ${money(Math.ceil(r.cushMo / 5) * 5, 0)} a month gets you there in ${r.cushMonths} month${r.cushMonths === 1 ? "" : "s"}.` : ""} ${r.step === 2 ? "This covers the common surprises without borrowing." : "Three months of bills buys time if income stops or health flares."}`;
    btns = r.cush ? `<button class="btn primary sm" data-bd-save="${esc(r.cush.id)}">Add money</button>` : `<button class="btn primary sm" data-bd-act="cushion">Add my emergency cushion</button>`;
    if (r.now) btns += `<button class="btn ghost sm" data-bd-act="now">Move ${money0(r.now)} now</button>`;
    g = "moncushion";
  } else if (r.step === 3) {
    h = "Extra toward one debt"; g = "mondebt";
    p = `Starter cushion done. You have ${r.debts.length} debt payment${r.debts.length === 1 ? "" : "s"} listed. Pay every minimum, then put about ${money(fl(r.saveMo / 2, 5), 0)} a month extra on one: highest rate first saves the most, smallest balance first feels fastest. The rest keeps growing the cushion. Job offers a retirement match? Get the full match too.`;
    btns = `<button class="btn ghost sm" data-bd-act="lowdebt">These are all low-interest</button>`;
  } else { h = "Retirement and goals"; g = "monretire"; p = `Cushion is at 3 months. About ${money(fl(r.saveMo, 5), 0)} a month can go to retirement and the things you're saving for.`; btns = `<button class="btn ghost sm" data-bd-guide="monretire">Retirement accounts</button><button class="btn ghost sm" data-bd-guide="moninvest">Investing basics</button>`; }
  const dots = STEPS.map((n, i) => `<li class="${i + 1 < r.step ? "done" : i + 1 === r.step ? "on" : ""}"${i + 1 === r.step ? ' aria-current="step"' : ""}><span class="sr">${i + 1 < r.step ? "Done: " : ""}</span>${n}</li>`).join("");
  return `<section class="also bd-step" aria-label="Your next money step"><p class="eyebrow">Your next money step${r.step ? ` · ${r.step} of 5` : ""}</p><h2>${h}</h2>${r.step ? `<ol class="bd-lad">${dots}</ol>` : ""}<p>${p}</p>${r.hold && r.step > 1 ? `<p class="bd-warn sm">Money is tight before ${c.nextPay ? esc(bFmt(c.nextPay)) : "payday"}. Hold new savings and treats until then; pick this back up after.</p>` : ""}<div class="cta-row">${btns}</div><p class="muted fine">${gLink(g === "monstart" ? "monstart" : g, g === "monstart" ? "Why this order" : "Read the guide")}${g !== "monstart" ? ` · ${gLink("monstart", "Why this order")}` : ""} · Rules of thumb, not financial advice.</p></section>`;
}
function bTreatSug(c, r) {
  if (!bud().inc.length) return "";
  if (r.free <= 0 || r.treatMo < 4) return `<p class="bd-sug sm">Suggested: keep treats tiny until bills are covered. A dollar or two still counts, and it's not a moral failing. ${gLink("montreat", "Fun money guide")}</p>`;
  const pay = c.nextPay ? esc(bFmt(c.nextPay)) : "payday", d = (v) => money(v, v >= 10 ? 0 : 2);
  if (r.capped && r.sug.day < 0.25) return `<p class="bd-sug sm"><b>Suggested:</b> hold off on treats until ${pay}. Safe to spend doesn't have room right now. After payday it goes back to about ${d(r.base.day)} a day. ${gLink("montreat", "Fun money guide")}</p>`;
  const myDay = c.mPots / (365 / 12), lim = r.sug.day;
  const fit = c.mPots ? (myDay > lim * 1.15 ? `Yours run about ${d(myDay - lim)} a day over that${r.capped ? " until payday" : ""}.` : myDay < lim * 0.6 ? "Yours fit with room to spare." : "Yours fit.") : "";
  const why = r.capped ? ` until ${pay}, so treats stay inside safe to spend. After payday it goes back to about ${d(r.base.day)} a day.` : `${r.stage ? "" : " while the cushion builds"}.`;
  return `<p class="bd-sug sm"><b>Suggested:</b> about ${d(r.sug.day)} a day, or ${money(r.sug.week, 0)} a week${why} ${fit}</p><div class="cta-row"><button class="btn primary sm" data-bd-act="treat">Use suggested amount</button>${gLink("montreat", "How it's worked out")}</div>`;
}
function bSaveSug(c, r) {
  const b = bud(); if (!b.inc.length) return "";
  const out = [];
  if (r.free <= 0) out.push(`<p class="bd-sug sm">Suggested: no new savings goals until income covers bills. ${gLink("moncut", "Lower your bills")}</p>`);
  else {
    out.push(`<p class="bd-sug sm"><b>Suggested:</b> about ${money(fl(r.saveMo, 5), 0)} a month toward savings${r.step === 3 ? ", half of it as extra on one debt" : ""}.${c.goalMoT > r.saveMo * 1.1 + 5 ? ` <span class="bd-warn">Your goals need ${money0(c.goalMoT)} a month. Push a date back, or trim one.</span>` : ""}</p>`);
    if (!r.cush) out.push(`<div class="cta-row"><button class="btn ghost sm" data-bd-act="cushion">Add my emergency cushion (${money0(r.starter)} to start)</button>${gLink("moncushion", "Why")}</div>`);
  }
  if (r.free > 0 && r.lumpyMo >= 5 && !r.lumpG) out.push(`<p class="bd-sug sm">Your yearly and every-3-months bills average ${money(Math.ceil(r.lumpyMo), 0)} a month. Set that aside and ${esc(r.nextLump.name)} won't be a surprise.</p><div class="cta-row"><button class="btn ghost sm" data-bd-act="lumpy">Set aside for yearly bills</button>${gLink("monlumpy", "How")}</div>`);
  return out.join("");
}
function bGoalEta(g, c, r) {
  if (!goalLeft(g) || g.by || +g.per) return "";
  const b = bud(), undated = b.goals.filter((x) => goalLeft(x) && !x.by && !+x.per).length;
  const pace = Math.max(0, r.saveMo - c.goalMoT) / Math.max(1, undated);
  if (pace < 1) return "";
  const n = Math.ceil(goalLeft(g) / pace);
  return `<p class="muted sm">At the suggested pace, done in about ${n} month${n === 1 ? "" : "s"} (${esc(bD(bMonths(c.t, n)).toLocaleDateString(undefined, { month: "short", year: "numeric" }))}).</p>`;
}

/* ---------- view ---------- */
let bWhat = "";
function vMoney() {
  const b = bud(), c = bCalc(), t = c.t;
  const empty = !b.acct.length && !b.inc.length && !b.bills.length;
  if (empty) return `<div class="dt-top"><h1 class="h-sec">Money</h1></div>
    <section class="empty bd-empty"><h2>Know what's safe to spend.</h2><p class="muted">Three quick steps. You can fill in the rest later.</p>
      <ol class="bd-steps"><li><button class="btn primary" data-bd-new="acct">1. What's in the bank right now?</button></li><li><button class="btn ghost" data-bd-new="inc">2. Add your income</button></li><li><button class="btn ghost" data-bd-new="bill">3. Add a bill</button></li></ol>
      <p class="muted fine">Everything stays on this device. Numbers are what you type in; Next Move never connects to your bank.</p></section>`;
  const stale = b.acct.length && b.acct.every((a) => a.at && Date.now() - a.at > 3 * 864e5);
  const due = c.billE.filter((e) => e.d <= bAdd(t, 7)).sort((x, y) => x.due.localeCompare(y.due));
  const up = [...c.incE, ...c.billE].filter((e) => e.d > bAdd(t, 7) && e.d <= bAdd(t, 30) || e.k === "inc" && e.d <= bAdd(t, 7)).sort((x, y) => x.d.localeCompare(y.d) || (x.k === "inc" ? -1 : 1));
  const pay = c.nextPay ? `until payday, ${esc(bFmt(c.nextPay))}` : "for the next 30 days";
  const tight = c.low.v < 0, r = bRec(c);
  return `<div class="dt-top"><h1 class="h-sec">Money</h1><button class="btn primary" id="bd-bal">Update balance</button></div>
    <section class="bd-hero ${c.safe < 0 ? "neg" : ""}" aria-label="Safe to spend"><p class="eyebrow">Safe to spend ${pay}</p>
      <p class="bd-big">${money0(c.safe)}</p>
      <p class="muted sm">${money0(c.avail)} available${c.held ? ` (${money0(c.onHand)} on hand, ${money0(c.held)} saved for goals)` : ""} − ${money0(c.billsBefore)} bills before payday − ${money0(c.potRes)} treats &amp; slush</p>
      ${stale ? `<p class="bd-warn sm">Balance is ${Math.floor((Date.now() - Math.max(...b.acct.map((a) => a.at))) / 864e5)} days old. Update it for real numbers.</p>` : ""}
    </section>
    ${tight ? `<section class="bd-alert" role="status"><b>Heads up:</b> money runs short around ${esc(bFmt(c.low.d))}, about ${money0(-c.low.v)} under. Move a bill, trim treats, or plan for it now.</section>` : c.pts.length ? `<p class="muted sm bd-ok">Lowest point in the next ${BH} days: ${money0(c.low.v)} on ${esc(bFmt(c.low.d))}.</p>` : ""}
    <div class="cta-row bd-acts"><button class="btn ghost" data-bd-spend="">Log spending</button><button class="btn ghost" id="bd-what">Can I afford it?</button><button class="btn ghost" data-bd-new="bill">Add bill</button><button class="btn ghost" data-bd-new="inc">Add income</button></div>
    ${bWhatBox(c)}
    ${bStepCard(c, r)}
    ${WK ? WK.card(c, r) : ""}
    <section class="also"><h2>Due now</h2>${due.length ? `<ul class="bd-list">${due.map((e) => `<li class="bd-row ${e.late ? "late" : ""}"><span class="bd-n">${esc(bIn(bDays(t, e.due)))}</span><span class="bd-b"><b>${esc(e.it.name)}</b><span class="muted sm">${money(e.amt)}${e.it.end && e.due === e.it.end ? " · last payment" : ""}${e.it.auto ? " · autopay" : ""}</span></span><button class="btn sm ${e.late ? "primary" : "ghost"}" data-bd-paid="${esc(e.it.id)}" data-bd-due="${esc(e.due)}">Paid</button></li>`).join("")}</ul>` : `<p class="muted">Nothing due in the next 7 days.</p>`}</section>
    <section class="also"><h2>Coming up</h2>${up.length ? `<ul class="bd-list sm">${up.map((e) => `<li class="bd-row ${e.k}"><span class="bd-n">${esc(bFmt(e.d))}</span><span class="bd-b"><b>${esc(e.it.name)}</b></span><span class="bd-amt">${e.k === "inc" ? "+" : "−"}${money(e.amt)}</span>${e.k === "inc" && e.d <= bAdd(t, 7) ? `<button class="btn sm ghost" data-bd-got="${esc(e.it.id)}">Got it</button>` : ""}</li>`).join("")}</ul>` : `<p class="muted">Nothing else in the next 30 days.</p>`}</section>
    <section class="also"><h2>The next ${BH} days</h2>${bChart(c)}<p class="muted fine">Starts from what's available now, adds income, takes out bills, treats, slush, and goal savings on schedule.</p></section>
    <section class="also"><h2>Treats &amp; slush</h2>${b.pots.length ? `<div class="bd-pots">${b.pots.map((p) => { const left = potLeft(p, t), pct = p.amt ? Math.min(100, (left / p.amt) * 100) : 0; return `<div class="bd-pot"><div class="bd-pot-h"><b>${esc(p.name)}</b><button class="lnk sm" data-bd-ed="pot:${esc(p.id)}">Edit</button></div><p class="bd-pot-v">${money(left)} <span class="muted sm">left ${p.per === "day" ? "today" : p.per === "week" ? "this week" : "this month"} of ${money(p.amt)}</span></p><div class="bd-bar" role="img" aria-label="${Math.round(pct)}% left"><i style="width:${pct}%"></i></div><button class="btn sm ghost" data-bd-spend="${esc(p.id)}">Spent some</button></div>`; }).join("")}</div>` : `<p class="muted">Set a daily treat allowance or a weekly slush fund. Guilt-free money, already counted.</p>`}${bTreatSug(c, r)}<div class="cta-row"><button class="btn ghost sm" data-bd-new="pot">Add treat or slush money</button></div></section>
    <section class="also"><h2>Saving for</h2>${b.goals.length ? `<div class="bd-pots">${b.goals.map((g) => { const pct = g.target ? Math.min(100, ((+g.saved || 0) / g.target) * 100) : 0, mo = goalMo(g, t); return `<div class="bd-pot goal"><div class="bd-pot-h"><b>${esc(g.name)}</b><button class="lnk sm" data-bd-ed="goal:${esc(g.id)}">Edit</button></div><p class="bd-pot-v">${money0(+g.saved || 0)} <span class="muted sm">of ${money0(g.target)}${g.by ? ` by ${esc(bFmt(g.by))}` : ""}</span></p><div class="bd-bar" role="img" aria-label="${Math.round(pct)}% saved"><i style="width:${pct}%"></i></div><p class="muted sm">${goalLeft(g) ? `${money0(mo)} a month${c.goalPerPay && b.inc.length ? `, about ${money0(mo / Math.max(1, b.inc.reduce((a, i) => a + (BMO[i.freq] || 0), 0)))} each payday` : ""}` : "Done. Nice."}</p>${bGoalEta(g, c, r)}<button class="btn sm ghost" data-bd-save="${esc(g.id)}">Add money</button></div>`; }).join("")}</div>` : `<p class="muted">A big purchase, an emergency cushion, a trip. Set a target and a date, and it tells you what to put aside each payday.</p>`}${bSaveSug(c, r)}<div class="cta-row"><button class="btn ghost sm" data-bd-new="goal">Add a savings goal</button></div></section>
    <section class="also"><h2>Monthly plan</h2><dl class="bd-plan"><div><dt>Estimated income</dt><dd>${money0(c.mIncome)}</dd></div><div><dt>Bills</dt><dd>−${money0(c.mBills)}</dd></div><div><dt>Treats &amp; slush</dt><dd>−${money0(c.mPots)}</dd></div><div><dt>Savings goals</dt><dd>−${money0(c.goalMoT)}</dd></div><div class="tot ${c.mLeft < 0 ? "neg" : ""}"><dt>${c.mLeft < 0 ? "Short each month" : "Left over each month"}</dt><dd>${money0(Math.abs(c.mLeft))}</dd></div></dl>${c.mIncome ? `<p class="muted sm bd-pct">Bills are ${r.pct}% of income. Rule of thumb: keep needs to about half${r.pct > 70 ? ", so trimming bills is the biggest lever right now" : ""}. ${gLink(r.pct > 70 ? "moncut" : "budget", r.pct > 70 ? "Lower your bills" : "Budget guide")}</p>` : ""}</section>
    <section class="also"><h2>Your setup</h2>
      ${bSet("Money on hand", b.acct, "acct", (a) => `${money(a.bal)}${a.at ? ` · updated ${esc(new Date(a.at).toLocaleDateString(undefined, { month: "short", day: "numeric" }))}` : ""}`)}
      ${bSet("Income", b.inc, "inc", (i) => `${money(i.amt)} · ${esc((BF.find(([k]) => k === i.freq) || [, ""])[1])} · next ${esc(bFmt(i.next))}`)}
      ${bSet("Bills", b.bills, "bill", (x) => `${money(x.amt)} · ${esc((BF.find(([k]) => k === x.freq) || [, ""])[1])} · next ${esc(bFmt(x.next))}${bEnds(x)}${x.auto ? " · autopay" : ""}`)}
      ${b.log.length ? `<details class="bd-log"><summary>Recent spending (${b.log.length})</summary><ul class="bd-list sm">${b.log.slice(-15).reverse().map((l) => `<li class="bd-row"><span class="bd-n">${esc(bFmt(l.d))}</span><span class="bd-b"><b>${esc(l.what || (b.pots.find((p) => p.id === l.pot) || {}).name || "Spending")}</b></span><span class="bd-amt">−${money(l.amt)}</span><button class="icon-btn sm" data-bd-unlog="${esc(l.id)}" aria-label="Remove">&times;</button></li>`).join("")}</ul></details>` : ""}
      <p class="muted fine">Stays on this device and goes in your backup. Not financial advice. Numbers are only as live as your last balance update, so update it after payday and big purchases.</p></section>`;
}
function bSet(h, L, k, sub) { return `<h3 class="bd-h3">${h}</h3>${L.length ? `<ul class="bd-list sm">${L.map((x) => `<li><button class="bd-ed" data-bd-ed="${k}:${esc(x.id)}"><b>${esc(x.name)}</b><span class="muted sm">${sub(x)}</span></button></li>`).join("")}</ul>` : ""}<button class="lnk sm" data-bd-new="${k}">+ Add</button>`; }
function bWhatBox(c) {
  if (bWhat === "") return "";
  const v = +bWhat || 0, after = c.safe - v, low = c.low.v - v;
  const msg = !v ? "Type a price." : after >= 0 && low >= 0 ? `Yes. You'd still have ${money0(after)} safe to spend, and never dip below ${money0(low)}.` : after >= 0 ? `Maybe. Fine until payday, but it runs short about ${money0(-low)} around ${bFmt(c.low.d)}.` : `Not yet. You'd be ${money0(-after)} short before payday. Wait until ${c.nextPay ? bFmt(c.nextPay) : "next payday"}, or make it a savings goal.`;
  return `<section class="bd-what"><label class="fld"><span>Can I afford it? Price:</span><input id="bd-wv" type="number" inputmode="decimal" min="0" step="0.01" value="${esc(bWhat)}" placeholder="0.00"></label><p class="bd-wr ${v && after >= 0 && low >= 0 ? "ok" : v ? "no" : ""}" aria-live="polite">${esc(msg)}</p><div class="cta-row">${v && after < 0 ? `<button class="btn ghost sm" id="bd-w2g">Make it a savings goal</button>` : ""}<button class="btn ghost sm" id="bd-wx">Close</button></div></section>`;
}
function bChart(c) {
  const P = c.pts; if (!P.length) return "";
  const W = 640, H = 180, pad = 8, vs = P.map((p) => p.v), mx = Math.max(0, ...vs), mn = Math.min(0, ...vs), rg = mx - mn || 1;
  const x = (i) => pad + (i / (P.length - 1)) * (W - 2 * pad), y = (v) => pad + (1 - (v - mn) / rg) * (H - 2 * pad);
  const path = P.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  const li = P.findIndex((p) => p.d === c.low.d);
  const ticks = [0, 15, 30, 45, 60].filter((i) => i < P.length).map((i) => `<text x="${x(i)}" y="${H + 14}" text-anchor="${i === 0 ? "start" : i === P.length - 1 ? "end" : "middle"}">${esc(bD(P[i].d).toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</text>`).join("");
  return `<figure class="bd-chart"><svg viewBox="0 0 ${W} ${H + 20}" role="img" aria-label="Forecast balance over ${BH} days. Lowest ${money0(c.low.v)} on ${bFmt(c.low.d)}."><line class="z" x1="${pad}" x2="${W - pad}" y1="${y(0)}" y2="${y(0)}"/><path class="ln" d="${path}"/><circle class="lo ${c.low.v < 0 ? "neg" : ""}" cx="${x(li)}" cy="${y(c.low.v)}" r="5"/>${ticks}</svg><figcaption class="muted sm">Now ${money0(P[0].v)} · Low ${money0(c.low.v)} on ${esc(bFmt(c.low.d))} · Day ${BH}: ${money0(P[P.length - 1].v)}</figcaption></figure>`;
}

/* ---------- editors ---------- */
let BE = null;
const BFORM = {
  acct: { h: "Money on hand", list: "acct", f: [["name", "Account", "text", "Checking, Savings, Cash"], ["bal", "Balance right now", "money"]] },
  inc: { h: "Income", list: "inc", f: [["name", "What is it?", "text", "Paycheck, Disability, Partner's pay"], ["amt", "Amount each time (after taxes)", "money"], ["freq", "How often?", "chips", BF_INC], ["next", "Next one arrives", "date"]] },
  bill: { h: "Bill", list: "bills", f: [["name", "What is it?", "text", "Rent, Electric, Phone"], ["amt", "Amount", "money"], ["freq", "Repeats?", "chips", BF], ["next", "Next due", "date"], ["cat", "Kind", "chips", BCAT], ["auto", "Autopay", "check"]] },
  pot: { h: "Treat or slush money", list: "pots", f: [["name", "Name it", "text", "Daily treat, Slush fund, Fun money"], ["amt", "Amount", "money"], ["per", "How often?", "chips", BPER]] },
  goal: { h: "Savings goal", list: "goals", f: [["name", "Saving for", "text", "New mower, Emergency fund, Trip"], ["target", "Target amount", "money"], ["saved", "Already saved", "money"], ["by", "Target date (optional)", "date"]] }
};
const BDEF = { acct: { name: "Checking", bal: "" }, inc: { name: "", amt: "", freq: "2wk", next: () => isoOff(7) }, bill: { name: "", amt: "", freq: "month", next: () => isoOff(7), cat: "other", auto: false, endMode: "never", end: "" }, pot: { name: "Daily treat", amt: 5, per: "day" }, goal: { name: "", target: "", saved: 0, by: "" } };
function bEdit(k, it, pre) {
  const F = BFORM[k], d = BDEF[k];
  BE = { k, isNew: !it || !!(it && !bud()[F.list].some((x) => x.id === it.id)), it: { ...(it ? it : Object.fromEntries(Object.entries(d).map(([a, v]) => [a, typeof v === "function" ? v() : v]))), ...(pre || {}) } };
  $("#bd-h").textContent = (it ? "Edit " : "Add ") + F.h.toLowerCase();
  $("#bd-b").innerHTML = F.f.map(([key, lab, ty, opt]) => ty === "chips" ? `<div class="fld"><span>${lab}</span><div class="chips" role="radiogroup" aria-label="${lab}" data-bk="${key}">${opt.map(([v, n]) => `<button type="button" role="radio" aria-checked="${BE.it[key] === v}" data-v="${esc(v)}">${n}</button>`).join("")}</div></div>`
    : ty === "check" ? `<label class="dt-ck"><input type="checkbox" data-bk="${key}" ${BE.it[key] ? "checked" : ""}> ${lab}</label>`
    : `<label class="fld"><span>${lab}</span><input data-bk="${key}" ${ty === "money" ? `type="number" inputmode="decimal" step="0.01" placeholder="0.00"` : ty === "date" ? `type="date"` : `maxlength="60" autocomplete="off" placeholder="${esc(opt || "")}"`} value="${esc(BE.it[key] ?? "")}"></label>`).join("")
    + (k === "acct" ? `<p class="muted fine">Add each account you spend from. Savings you don't touch can go in a savings goal instead.</p>` : k === "pot" ? `<p class="muted fine">Treats and slush come out of "safe to spend" automatically, so spending them is already planned. Unspent daily treat money doesn't roll over.</p>` : k === "goal" ? `<p class="muted fine">Money in "already saved" is set aside: it stays in your accounts but isn't counted as spendable.</p>` : "");
  if (k === "bill") bEndsUI();
  $$("#bd-b .chips").forEach((g) => $$("button", g).forEach((bt) => bt.onclick = () => { BE.it[g.dataset.bk] = bt.dataset.v; $$("button", g).forEach((x) => x.setAttribute("aria-checked", x === bt)); if (BE.k === "bill") bEndsSync(); }));
  if (k === "bill") { bEndsSync(); $('#bd-b [data-bk="next"]').addEventListener("input", bEndsSync); }
  $("#bd-del").hidden = BE.isNew; $("#bd-ed").showModal(); setTimeout(() => $("#bd-b input")?.focus(), 50);
}
const BEND = [["never", "Never, until I delete it"], ["date", "On a date"], ["count", "After a number of payments"]];
function bEndsUI() {
  const o = BE.it; o.endMode ||= o.end ? "date" : "never";
  const left = o.end ? bLeft(o) : "";
  const fr = $('#bd-b [data-bk="freq"]').closest(".fld");
  fr.insertAdjacentHTML("afterend", `<div id="bd-ends"><div class="fld"><span>Ends</span><div class="chips" role="radiogroup" aria-label="Ends" data-bk="endMode">${BEND.map(([v, n]) => `<button type="button" role="radio" aria-checked="${o.endMode === v}" data-v="${v}">${n}</button>`).join("")}</div></div>
    <label class="fld" id="bd-end-d"><span>Last payment date</span><input type="date" id="bd-end" value="${esc(o.end || "")}"></label>
    <label class="fld" id="bd-end-n"><span>Payments left, counting the next one</span><input type="number" id="bd-left" inputmode="numeric" min="1" max="360" step="1" value="${esc(left || "")}" placeholder="6"></label>
    <p class="muted fine" id="bd-end-p" aria-live="polite"></p></div>`);
  $("#bd-left").oninput = $("#bd-end").oninput = bEndsSync;
}
function bEndsSync() {
  const o = BE.it, box = $("#bd-ends"); if (!box) return;
  box.hidden = o.freq === "once";
  $("#bd-end-d").hidden = o.endMode !== "date"; $("#bd-end-n").hidden = o.endMode !== "count";
  const nx = $('#bd-b [data-bk="next"]')?.value || o.next, e = bEndCalc(o.endMode, nx, o.freq);
  $("#bd-end-p").textContent = o.endMode === "never" ? "Stays in your bills until you delete it." : e ? `${bOcc({ next: nx, freq: o.freq, dom: bD(nx).getDate(), end: e }, e).length} payments, last one ${bFmt(e)}. Then it drops off on its own.` : "";
}
function bEndCalc(mode, nx, freq) {
  const ok = (v) => /^\d{4}-\d\d-\d\d$/.test(v || "");
  if (!ok(nx)) return "";
  if (mode === "date") { const v = $("#bd-end")?.value || ""; return ok(v) && v >= nx ? v : ""; }
  if (mode === "count") { const n = Math.floor(+$("#bd-left")?.value || 0); if (n < 1 || n > 360) return ""; let d = nx; for (let i = 1; i < n; i++) d = bNext(d, freq, bD(nx).getDate()); return d; }
  return "";
}
function bEdBind() {
  $("#bd-form").onsubmit = (ev) => {
    ev.preventDefault();
    const F = BFORM[BE.k], o = BE.it;
    for (const [key, , ty] of F.f) { const el = $(`#bd-b [data-bk="${key}"]`); if (!el || ty === "chips") continue; o[key] = ty === "check" ? el.checked : ty === "money" ? (el.value === "" ? "" : Math.round(+el.value * 100) / 100) : el.value.trim(); }
    if (!o.name) return toast("Give it a name.");
    const needAmt = { acct: "bal", inc: "amt", bill: "amt", pot: "amt", goal: "target" }[BE.k];
    if (o[needAmt] === "" || isNaN(o[needAmt])) return toast("Add an amount.");
    if ((BE.k === "inc" || BE.k === "bill") && !/^\d{4}-\d\d-\d\d$/.test(o.next || "")) return toast("Pick a date.");
    if (BE.k === "acct") o.at = Date.now();
    if (o.next) o.dom = bD(o.next).getDate();
    if (BE.k === "bill") {
      if (o.freq === "once" || !o.endMode || o.endMode === "never") { o.end = ""; o.endMode = "never"; }
      else { const e = bEndCalc(o.endMode, o.next, o.freq); if (!e) return toast(o.endMode === "date" ? "Pick a last payment date on or after the next due date." : "Enter how many payments are left."); o.end = e; }
    }
    if (BE.k === "goal") o.saved = +o.saved || 0;
    const L = bud()[F.list]; o.id ||= uid();
    const i = L.findIndex((x) => x.id === o.id); if (i >= 0) L[i] = o; else L.push(o);
    save(); $("#bd-ed").close(); render(); toast(i >= 0 ? "Saved." : "Added.");
  };
  $("#bd-del").onclick = async () => { if (!(await confirmBox(`Delete ${BE.it.name}?`, "Delete"))) return; const L = bud()[BFORM[BE.k].list]; const j = L.findIndex((x) => x.id === BE.it.id); if (j >= 0) L.splice(j, 1); save(); $("#bd-ed").close(); render(); toast("Deleted."); };
  $("#bdb-form").onsubmit = (ev) => {
    ev.preventDefault(); const b = bud();
    $$("#bdb-b input[data-acct]").forEach((el) => { const a = b.acct.find((x) => x.id === el.dataset.acct); if (a && el.value !== "") { a.bal = Math.round(+el.value * 100) / 100; a.at = Date.now(); } });
    save(); $("#bd-balx").close(); render(); toast("Balance updated.");
  };
  $("#bds-form").onsubmit = (ev) => {
    ev.preventDefault(); const amt = Math.round(+$("#bds-amt").value * 100) / 100; if (!amt || amt < 0) return toast("Add an amount.");
    const b = bud(), pot = $("#bds-pots [aria-checked=true]")?.dataset.v || "", what = $("#bds-what").value.trim(), take = $("#bds-take").checked;
    const rec = { id: uid(), d: isoOff(0), amt, pot, what, take }; b.log.push(rec); if (b.log.length > 500) b.log.splice(0, b.log.length - 500);
    if (take && b.acct[0]) b.acct[0].bal = Math.round((b.acct[0].bal - amt) * 100) / 100;
    save(); $("#bd-sp").close(); render(); toast(`Logged ${money(amt)}.`, () => bUnlog(rec.id));
  };
}
function bUnlog(id) { const b = bud(), i = b.log.findIndex((l) => l.id === id); if (i < 0) return; const l = b.log[i]; if (l.take && b.acct[0]) b.acct[0].bal = Math.round((b.acct[0].bal + l.amt) * 100) / 100; b.log.splice(i, 1); save(); render(); }
function bBalOpen() {
  const b = bud(); if (!b.acct.length) return bEdit("acct");
  $("#bdb-b").innerHTML = b.acct.map((a) => `<label class="fld"><span>${esc(a.name)}</span><input type="number" inputmode="decimal" step="0.01" data-acct="${esc(a.id)}" value="${esc(a.bal)}"></label>`).join("") + `<p class="muted fine">Check your bank app and type what it says. Pending charges count; take them out if your bank doesn't.</p>`;
  $("#bd-balx").showModal(); setTimeout(() => $("#bdb-b input")?.select(), 50);
}
function bSpendOpen(pot) {
  const b = bud();
  $("#bds-pots").innerHTML = [["", "Regular spending"], ...b.pots.map((p) => [p.id, p.name])].map(([v, n]) => `<button type="button" role="radio" aria-checked="${v === pot}" data-v="${esc(v)}">${esc(n)}</button>`).join("");
  $$("#bds-pots button").forEach((bt) => bt.onclick = () => $$("#bds-pots button").forEach((x) => x.setAttribute("aria-checked", x === bt)));
  $("#bds-amt").value = ""; $("#bds-what").value = ""; $("#bds-take").checked = true; $("#bds-take-l").hidden = !b.acct.length;
  $("#bd-sp").showModal(); setTimeout(() => $("#bds-amt").focus(), 50);
}
function bMoney(m) {
  const b = bud();
  $$("[data-bd-new]", m).forEach((x) => x.onclick = () => bEdit(x.dataset.bdNew));
  $$("[data-bd-ed]", m).forEach((x) => x.onclick = () => { const [k, id] = x.dataset.bdEd.split(":"); bEdit(k, b[BFORM[k].list].find((y) => y.id === id)); });
  $("#bd-bal", m) && ($("#bd-bal", m).onclick = bBalOpen);
  $$("[data-bd-spend]", m).forEach((x) => x.onclick = () => bSpendOpen(x.dataset.bdSpend));
  $$("[data-bd-unlog]", m).forEach((x) => x.onclick = () => bUnlog(x.dataset.bdUnlog));
  $$("[data-bd-paid]", m).forEach((x) => x.onclick = () => {
    const it = b.bills.find((y) => y.id === x.dataset.bdPaid); if (!it) return;
    const copy = JSON.stringify(b), take = true, a = b.acct[0];
    if (take && a) a.bal = Math.round((a.bal - it.amt) * 100) / 100;
    let nx = bNext(it.next, it.freq, it.dom); if (nx && it.end && nx > it.end) nx = null;
    const fin = !nx && it.freq !== "once";
    if (nx) it.next = nx; else b.bills.splice(b.bills.indexOf(it), 1);
    save(); render(); toast(`${it.name} paid${a ? `, ${money(it.amt)} out of ${a.name}` : ""}.${nx ? ` Next: ${bFmt(nx)}.` : fin ? " That was the last payment. It's off your list." : ""}`, () => { H.S().bud = JSON.parse(copy); save(); render(); });
  });
  $$("[data-bd-got]", m).forEach((x) => x.onclick = () => {
    const it = b.inc.find((y) => y.id === x.dataset.bdGot); if (!it) return;
    const copy = JSON.stringify(b), a = b.acct[0];
    if (a) { a.bal = Math.round((a.bal + it.amt) * 100) / 100; }
    const nx = bNext(it.next, it.freq, it.dom); if (nx) it.next = nx; else b.inc.splice(b.inc.indexOf(it), 1);
    save(); render(); toast(`${it.name} added${a ? ` to ${a.name}` : ""}. Update the balance if the bank shows something different.`, () => { H.S().bud = JSON.parse(copy); save(); render(); });
  });
  $$("[data-bd-act]", m).forEach((x) => x.onclick = () => bAct(x.dataset.bdAct));
  WK && WK.bind(m);
  $$("[data-bd-guide]", m).forEach((x) => x.onclick = () => H.guide && H.guide(x.dataset.bdGuide));
  $$("[data-bd-save]", m).forEach((x) => x.onclick = () => { const g = b.goals.find((y) => y.id === x.dataset.bdSave); if (g) bEdit("goal", g); });
  const w = $("#bd-what", m); if (w) w.onclick = () => { bWhat = bWhat === "" ? "0" : ""; render(); setTimeout(() => $("#bd-wv")?.select(), 30); };
  const wv = $("#bd-wv", m); if (wv) wv.onchange = wv.onkeyup = (e) => { if (e.type === "keyup" && e.key !== "Enter") return; bWhat = wv.value || "0"; render(); setTimeout(() => { const n = $("#bd-wv"); n?.focus(); }, 30); };
  const wx = $("#bd-wx", m); if (wx) wx.onclick = () => { bWhat = ""; render(); };
  const wg = $("#bd-w2g", m); if (wg) wg.onclick = () => { const v = +bWhat; bWhat = ""; bEdit("goal"); $('#bd-b [data-bk="target"]').value = v; $('#bd-b [data-bk="name"]').focus(); };
}

function bAct(a) {
  if (a === "date") return WK && WK.dateOpen();
  const b = bud(), c = bCalc(), r = bRec(c);
  const byM = (left, mo) => mo > 0 ? bMonths(c.t, Math.max(1, Math.ceil(left / mo))) : "";
  if (a === "cushion") return r.cush ? bEdit("goal", r.cush) : bEdit("goal", null, { name: "Emergency cushion", kind: "cushion", target: r.starter, saved: 0, by: byM(r.starter, r.cushMo) });
  if (a === "treat") {
    const p = b.pots[0];
    if (p) { const per = p.per || "week", fit = Math.floor(potFit(per, Math.max(0, c.safe + potRes1(p, c)), potSpent(p, c.t), c) * 100) / 100; return bEdit("pot", p, { amt: Math.min(r.base[per], fit) >= 10 ? Math.floor(Math.min(r.base[per], fit)) : Math.min(r.base[per], fit) }); }
    return bEdit("pot", null, { name: "Fun money", per: "week", amt: r.sug.week });
  }
  if (a === "lumpy") { if (r.lumpG) return bEdit("goal", r.lumpG); const n = r.nextLump; return bEdit("goal", null, { name: "Yearly bills", kind: "lumpy", target: n ? +n.amt || "" : "", saved: 0, by: n ? n.next : "" }); }
  if (a === "retire") { const g = b.goals.find((x) => x.kind === "retire"); return g ? bEdit("goal", g) : bEdit("goal", null, { name: "Retirement", kind: "retire", target: "", saved: 0, by: "" }); }
  if (a === "debt") return bEdit("bill", null, { name: "", cat: "debt" });
  if (a === "bill" || a === "inc") return bEdit(a);
  if (a === "what") { bWhat = "0"; render(); setTimeout(() => $("#bd-wv")?.select(), 30); return; }
  if (a === "lowdebt") { b.lowDebt = true; save(); render(); toast("Got it. Skipping ahead to the full cushion.", () => { delete bud().lowDebt; save(); render(); }); return; }
  if (a === "now") {
    if (!r.now) return; const copy = JSON.stringify(b);
    let g = r.cush; if (!g) { g = { id: uid(), name: "Emergency cushion", kind: "cushion", target: r.cushTarget, saved: 0, by: "" }; b.goals.push(g); }
    g.saved = Math.round(((+g.saved || 0) + r.now) * 100) / 100;
    save(); render(); toast(`${money0(r.now)} set aside for your cushion. It stays in the bank, just not counted as spendable.`, () => { H.S().bud = JSON.parse(copy); save(); render(); });
    return;
  }
  $(".bd-step")?.scrollIntoView({ block: "start" });
}
// Briefing card: bills due in 3 days or money running short
function bdCard() {
  const b = H.S().bud; if (!b || (!b.bills?.length && !b.acct?.length)) return "";
  const c = bCalc(), t = c.t, soon = c.billE.filter((e) => e.d <= bAdd(t, 3));
  if (!soon.length && c.low.v >= 0) return "";
  const parts = [];
  if (soon.length) parts.push(`${soon.length === 1 ? esc(soon[0].it.name) + " is" : soon.length + " bills are"} due ${soon.some((e) => e.late) ? "or late" : "soon"} (${money0(soon.reduce((a, e) => a + e.amt, 0))}).`);
  if (c.low.v < 0) parts.push(`Money runs short around ${esc(bFmt(c.low.d))}.`);
  return `<section class="also dt-card bd-card"><h2>Money</h2><p>${parts.join(" ")} Safe to spend: ${money0(c.safe)}.</p><div class="cta-row"><button class="btn ghost" data-go-money>Open Money</button></div></section>`;
}
WK = window.NMWealth ? window.NMWealth({ ...H, bud, bCalc, bRec, money, money0, bFmt, bD, bDays, bBalOpen }) : null;
return { vMoney, bMoney, bdCard, bEdBind, bAct };
};
