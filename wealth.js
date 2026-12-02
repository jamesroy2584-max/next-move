/* Next Move: Money workout (v189). A monthly money date that snapshots net worth and savings rate, a short "long game" checklist,
   gentle milestones, and a switch for the money check-in routines. On-device only. Called from budget.js with its helpers. */
window.NMWealth = function (W) {
"use strict";
const { $, $$, esc, uid, save, render, toast, bud, bCalc, bRec, money0, bFmt, bD, bDays } = W;
const RTK = () => (W.rt ? W.rt() : null);
const wk = () => { const b = bud(); b.wk ||= {}; const w = b.wk; w.snaps ||= []; w.own ||= []; w.owe ||= []; w.lg ||= {}; return w; };
const last = () => wk().snaps.at(-1) || null;
const n2 = (v) => Math.round((+v || 0) * 100) / 100;
const mon = (d) => bD(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const LG = [
  ["match", "Get the full match at work", "If a job offers a 401(k) match, put in at least enough to get all of it. Skipping it turns down part of the pay. HR knows the match."],
  ["hsa", "HSA, if the health plan allows one", "Only with an HSA-eligible high-deductible plan. 2027 limits: $4,500 self-only, $9,000 family. In pre-tax, out tax-free for medical costs."],
  ["ira", "An IRA for whoever has a paycheck", "Up to $7,500 each in 2027, plus $1,100 at 50 or older."],
  ["spira", "Spousal IRA, if one of you has no paycheck", "Married and filing jointly? The working spouse's pay can fund an IRA for the other, up to the same limit, as long as your combined pay covers both. Disability benefits don't count as pay, so this is how a spouse on SSDI can still have an IRA. Single, or both working? Skip it."],
  ["p15", "Work up to 15% of pay", "Counting any match. Raise it 1% at a time, like at each raise, so you never feel the drop."],
  ["more", "Then the rest", "Other goals, extra on the mortgage, or a regular brokerage account."],
];
const Q = [
  "What went well with money this month? Name one thing.",
  "Anything surprise us? Does it need a bill or a goal?",
  "Is the cushion where we want it?",
  "One bill to lower, or one subscription to drop?",
  "What's one fun thing we're saving for?",
];
const MILES = [
  ["first", "First money date", (s) => !!s],
  ["cush1", "Starter cushion", (s, r) => r.stage >= 1],
  ["costly", "No costly debt", (s) => s && !(s.owe || []).some((x) => +x.rate >= 10 && +x.bal > 0)],
  ["nw0", "Net worth above $0", (s) => s && s.nw > 0],
  ["r10", "Saving 10%", (s) => s && s.rate >= 10],
  ["cush3", "3-month cushion", (s, r) => r.stage >= 2],
  ["r15", "Saving 15%", (s) => s && s.rate >= 15],
  ["nw10", "Net worth $10,000", (s) => s && s.nw >= 1e4],
  ["nw100", "Net worth $100,000", (s) => s && s.nw >= 1e5],
];

function chart(S) {
  const Wd = 640, Hh = 140, pad = 10, vs = S.map((s) => s.nw), sp = Math.max(...vs) - Math.min(...vs) || Math.abs(vs[0]) || 1, mx = Math.max(...vs) + sp * .25, mn = Math.min(...vs) - sp * .25, rg = mx - mn;
  const x = (i) => pad + (i / (S.length - 1)) * (Wd - 2 * pad), y = (v) => pad + (1 - (v - mn) / rg) * (Hh - 2 * pad);
  const path = S.map((s, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(s.nw).toFixed(1)}`).join(" ");
  const ends = [0, S.length - 1].map((i) => `<text x="${x(i)}" y="${Hh + 14}" text-anchor="${i ? "end" : "start"}">${esc(mon(S[i].d))}</text>`).join("");
  return `<figure class="bd-chart wk-chart"><svg viewBox="0 0 ${Wd} ${Hh + 20}" role="img" aria-label="Net worth over ${S.length} money dates, from ${money0(S[0].nw)} to ${money0(S.at(-1).nw)}.">${mn < 0 && mx > 0 ? `<line class="z" x1="${pad}" x2="${Wd - pad}" y1="${y(0)}" y2="${y(0)}"/>` : ""}<path class="ln" d="${path}"/>${S.map((s, i) => `<circle class="lo ${s.nw < 0 ? "neg" : ""}" cx="${x(i)}" cy="${y(s.nw)}" r="4"/>`).join("")}${ends}</svg></figure>`;
}

function lgFold() {
  const w = wk(), dn = LG.filter(([k]) => w.lg[k]).length;
  return `<details class="wk-lg"><summary><b>The long game, in order</b><span class="muted sm">${dn} of ${LG.length}</span></summary>
    <ol class="wk-lgl">${LG.map(([k, h, p]) => `<li><label class="dt-ck"><input type="checkbox" data-wk-lg="${k}"${w.lg[k] ? " checked" : ""}> <b>${h}</b></label><p class="muted sm">${p}</p></li>`).join("")}</ol>
    <p class="muted fine">Skip what doesn't apply. Inside these accounts, a low-fee broad index fund or target-date fund does the heavy lifting; fees compound against you the same way returns compound for you. <button class="lnk sm" data-bd-guide="monrich">The long game guide</button></p></details>`;
}

function card(c, r) {
  const w = wk(), s = last(), rt = RTK(), on = rt ? rt.moneyOn() : 0;
  const rtBtn = on < 4 ? `<button class="btn ghost sm" data-wk-rt>Turn on the check-ins</button>` : "";
  const ben = `<p class="muted fine">On SSI, Medicaid, or Medicare help programs? Some count savings. SSDI itself doesn't. <button class="lnk sm" data-bd-guide="monbenefits">Saving on disability benefits</button></p>`;
  if (!s) return `<section class="also wk-card" aria-label="Money workout"><p class="eyebrow">Money workout</p><h2>Getting richer, on a schedule</h2>
    <p>Two habits do most of it: a 5-minute money minute each week, and a 30-minute money date once a month to see your net worth and pick one next step.</p>
    <div class="cta-row"><button class="btn primary sm" data-wk-date>Start a money date</button>${rtBtn}<button class="btn ghost sm" data-bd-guide="mondate">How it works</button></div>
    ${lgFold()}${ben}</section>`;
  const S = w.snaps, prev = S.length > 1 ? S.at(-2) : null, ch = prev ? s.nw - prev.nw : null;
  const ago = bDays(s.d, c.t), due = rt && rt.moneyDue();
  const got = MILES.filter(([, , f]) => f(s, r)), nx = MILES.find(([, , f]) => !f(s, r));
  return `<section class="also wk-card" aria-label="Money workout"><p class="eyebrow">Money workout · net worth</p>
    <p class="bd-big wk-nw ${s.nw < 0 ? "neg" : ""}">${money0(s.nw)}</p>
    <p class="muted sm">${ch === null ? `First snapshot, ${esc(mon(s.d))}. The next money date shows the change.` : `${ch >= 0 ? "Up" : "Down"} ${W.money(Math.abs(ch), 0)} since ${esc(mon(prev.d))}.`}${s.rate !== null ? ` Saving ${s.rate}% of income.` : ""}</p>
    ${S.length > 1 ? chart(S.slice(-12)) : ""}
    <ul class="wk-mi" aria-label="Milestones">${got.map(([k, n]) => `<li class="on">${esc(n)}</li>`).join("")}${nx ? `<li class="nx"><span class="sr">Next: </span>${esc(nx[1])}</li>` : ""}</ul>
    ${s.step ? `<p class="wk-one"><b>This month:</b> ${esc(s.step)}</p>` : ""}
    <p class="muted sm">${ago > 45 ? `Last money date was ${esc(mon(s.d))}. Whenever you're ready.` : due ? `Next money date: ${esc(bFmt(due))}.` : `Last money date: ${esc(mon(s.d))}.`}</p>
    <div class="cta-row"><button class="btn primary sm" data-wk-date>Money date</button>${rtBtn}<button class="btn ghost sm" data-bd-guide="mondate">Guide</button></div>
    ${lgFold()}${ben}</section>`;
}

/* ---------- money date dialog ---------- */
const ownRow = (x = {}) => `<div class="wk-row" data-row><input type="text" data-f="name" aria-label="What" placeholder="401(k), IRA, savings bond" value="${esc(x.name || "")}"><input type="number" inputmode="decimal" step="0.01" data-f="val" aria-label="Worth" placeholder="Worth" value="${x.val ?? ""}"><button type="button" class="icon-btn" data-wk-x aria-label="Remove">&times;</button></div>`;
const oweRow = (x = {}) => `<div class="wk-row owe" data-row><input type="text" data-f="name" aria-label="Debt" placeholder="Card, car, loan" value="${esc(x.name || "")}"><input type="number" inputmode="decimal" step="0.01" data-f="bal" aria-label="Balance" placeholder="Balance" value="${x.bal ?? ""}"><input type="number" inputmode="decimal" step="0.1" data-f="rate" aria-label="Interest rate percent" placeholder="Rate %" value="${x.rate ?? ""}"><button type="button" class="icon-btn" data-wk-x aria-label="Remove">&times;</button></div>`;
function dateOpen() {
  const w = wk(), c = bCalc(), b = bud(), s = last();
  const owe = w.owe.length ? w.owe : b.bills.filter((x) => x.cat === "debt").map((x) => ({ name: x.name }));
  const old = b.acct.length && b.acct.some((a) => !a.at || Date.now() - a.at > 2 * 864e5);
  $("#wkd-b").innerHTML = `
    <p class="muted sm">Same team. No blame for money already spent. Skip anything; numbers can be rough.</p>
    <div class="fld"><span>1. Cash in the bank</span><p class="wk-cash"><b>${money0(c.onHand)}</b> from Money${old ? ` · <button type="button" class="lnk sm" data-wk-bal>update it first</button>` : ""}</p></div>
    <div class="fld"><span>2. What else you own</span><p class="muted fine">Retirement, investments, savings outside Money, home equity if you own. Skip cars and stuff.</p><div data-wk-rows="own">${(w.own.length ? w.own : [{}]).map(ownRow).join("")}</div><button type="button" class="lnk sm" data-wk-add="own">+ Add a line</button></div>
    <div class="fld"><span>3. What you owe</span><p class="muted fine">Balance left, not the monthly payment. Rate is on the statement.</p><div data-wk-rows="owe">${(owe.length ? owe : [{}]).map(oweRow).join("")}</div><button type="button" class="lnk sm" data-wk-add="owe">+ Add a line</button></div>
    <label class="fld"><span>4. Put toward the future this month</span><input type="number" inputmode="decimal" step="0.01" id="wkd-saved" placeholder="Savings + retirement + extra on debt"></label>
    <label class="fld"><span>Taken out of paychecks for retirement, per month</span><input type="number" inputmode="decimal" step="0.01" id="wkd-pay" value="${w.payroll ? esc(w.payroll) : ""}" placeholder="0 if none"></label>
    <div class="fld"><span>5. Talk it over</span><ol class="wk-q">${Q.map((q) => `<li>${q}</li>`).join("")}</ol></div>
    <label class="fld"><span>Our one step this month</span><input type="text" id="wkd-step" maxlength="120" placeholder="Raise the 401(k) 1%, cancel the streaming app" value=""></label>
    <p class="muted fine">Education, not financial advice. Rules of thumb, not rules.</p>`;
  bindRows();
  $("#wk-date").showModal();
}
function bindRows() {
  const m = $("#wkd-b");
  $$("[data-wk-x]", m).forEach((x) => x.onclick = () => x.closest("[data-row]").remove());
  $$("[data-wk-add]", m).forEach((x) => x.onclick = () => { const k = x.dataset.wkAdd, box = $(`[data-wk-rows="${k}"]`, m); box.insertAdjacentHTML("beforeend", k === "own" ? ownRow() : oweRow()); bindRows(); box.lastElementChild.querySelector("input").focus(); });
  const bb = $("[data-wk-bal]", m); if (bb) bb.onclick = () => { $("#wk-date").close(); W.bBalOpen(); };
}
function rows(k) { return $$(`[data-wk-rows="${k}"] [data-row]`).map((r) => { const o = {}; $$("[data-f]", r).forEach((i) => o[i.dataset.f] = i.type === "number" ? n2(i.value) : i.value.trim()); return o; }).filter((o) => o.name || o.val || o.bal); }
function dateSave(e) {
  e.preventDefault();
  const w = wk(), c = bCalc(), copy = JSON.stringify(w);
  const own = rows("own"), owe = rows("owe"), saved = n2($("#wkd-saved").value), pay = n2($("#wkd-pay").value), step = $("#wkd-step").value.trim();
  w.own = own.map((o) => ({ id: uid(), name: o.name, val: o.val })); w.owe = owe.map((o) => ({ id: uid(), name: o.name, bal: o.bal, rate: o.rate })); w.payroll = pay;
  const nw = n2(c.onHand + own.reduce((a, o) => a + o.val, 0) - owe.reduce((a, o) => a + o.bal, 0));
  const base = c.mIncome + pay, rate = base > 0 ? Math.round(((saved + pay) / base) * 100) : null;
  const snap = { d: c.t, cash: n2(c.onHand), own: w.own, owe: w.owe, nw, saved, payroll: pay, inc: n2(c.mIncome), rate, step };
  const i = w.snaps.findIndex((x) => x.d.slice(0, 7) === c.t.slice(0, 7));
  if (i >= 0) w.snaps[i] = snap; else w.snaps.push(snap);
  save(); $("#wk-date").close(); render();
  toast(`Money date saved. Net worth ${money0(nw)}.`, () => { bud().wk = JSON.parse(copy); save(); render(); });
}
const f = $("#wkd-form"); if (f) f.onsubmit = dateSave;

function bind(m) {
  $$("[data-wk-date]", m).forEach((x) => x.onclick = dateOpen);
  $$("[data-wk-rt]", m).forEach((x) => x.onclick = () => { const rt = RTK(); if (!rt) return; rt.moneyAll(true); render(); toast("Check-ins on: Sunday money minute, monthly money date, quarterly and yearly. They're in Routines.", () => { rt.moneyAll(false); render(); }); });
  $$("[data-wk-lg]", m).forEach((x) => x.onchange = () => { const w = wk(); if (x.checked) w.lg[x.dataset.wkLg] = 1; else delete w.lg[x.dataset.wkLg]; save(); const d = x.closest("details"), sp = d && d.querySelector("summary .muted"); if (sp) sp.textContent = `${Object.keys(w.lg).length} of ${LG.length}`; });
}
return { card, bind, dateOpen };
};
