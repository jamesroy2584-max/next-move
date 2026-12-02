/* Health: check-in history, simple patterns, a doctor-visit summary, and opt-in heat warnings. */
window.NMHealth = function (H) {
"use strict";
const { $, $$, esc, isoOff, save, render, toast } = H;
const today = () => isoOff(0);
const S = () => H.S();
const hx = () => (S().hx ||= []);
const HX_MAX = 800; // about a year of 2 check-ins a day
const BODYW = ["", "OK", "Some symptoms", "Bad day"], FUELW = ["", "Low", "Some", "Good"], SLEEPW = ["", "Bad", "OK", "Good"];
const HEADW = { overwhelmed: "overwhelmed", cantstart: "can't get started", anxious: "anxious", bored: "bored", lonely: "lonely", scattered: "scattered", hungry: "hungry", sleepy: "sleepy", sad: "sad", angry: "angry", fine: "fine" };
const SYM = /numb|tingl|vision|blur|double|dizz|vertigo|fall|fell|trip|spasm|stiff|weak|bladder|bowel|heat|fatigue|tired|pain|burn|balance|walk|speech|swallow|headache|migraine|memory|fog|tremor|flare|relapse|infusion|med|dose|side effect/i;

// ---- logging ----
function log(sr) {
  const w = wxToday();
  const e = { d: today(), at: sr.at || Date.now(), time: sr.time, fuel: sr.fuel, loc: sr.loc, body: sr.body, head: sr.head || [], ...(sr.pain != null ? { pain: sr.pain } : {}), ...(sr.sleep ? { sleep: sr.sleep } : {}), ...(sr.sym && sr.sym.length ? { sym: sr.sym.slice(0, 6) } : {}), ...(sr.fuel === 1 && sr.tt && sr.tt.length ? { tt: sr.tt.slice(0, 6) } : {}), ...(sr.note ? { note: String(sr.note).slice(0, 200) } : {}), ...(w ? { feels: w.max } : {}) };
  const L = hx(); L.push(e); if (L.length > HX_MAX) L.splice(0, L.length - HX_MAX); save();
}
// One row per day: worst body, lowest energy, highest pain, worst sleep
function days(from) {
  const by = {};
  for (const e of hx()) { if (from && e.d < from) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.n++;
    if (e.body) x.body = Math.max(x.body || 0, e.body); if (e.fuel) x.fuel = Math.min(x.fuel || 9, e.fuel); if (e.pain != null) x.pain = Math.max(x.pain ?? -1, e.pain);
    if (e.sleep) x.sleep = Math.min(x.sleep || 9, e.sleep); if (e.feels != null) x.feels = Math.max(x.feels ?? -99, e.feels); (e.head || []).forEach((h) => x.head.add(h)); (e.tt || []).forEach((t) => (x.tt ||= new Set()).add(t)); if (e.note) x.notes.push(e.note); }
  for (const e of (H.painDays?.(from) || [])) { const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.pain = Math.max(x.pain ?? -1, e.p); }
  // Quick-log sleep ratings (1-5) fold into the same bad/OK/good scale: 1-2 bad, 3 OK, 4-5 good. Worst of the day wins.
  for (const e of (S().trk?.log || [])) { if (e.k !== "sleep" || e.v == null || (from && e.d < from)) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] });
    x.sleep = Math.min(x.sleep || 9, e.v <= 2 ? 1 : e.v === 3 ? 2 : 3); x.s5 = Math.min(x.s5 || 9, e.v); }
  // v173: energy crashes from the one-tap tracker, per day
  for (const e of (S().trk?.log || [])) { if (e.k !== "crash" || (from && e.d < from)) continue; const x = (by[e.d] ||= { d: e.d, n: 0, head: new Set(), notes: [] }); x.crash = (x.crash || 0) + 1; }
  return Object.values(by).sort((a, b) => a.d < b.d ? -1 : 1);
}
const TTW = { body: "body tired", brain: "brain tired", sleepy: "sleepy", drained: "drained by people or noise", wired: "wired but tired", nowhere: "out of nowhere, rest doesn't fix it" };
const TTS = { body: "Body", brain: "Brain", sleepy: "Sleepy", drained: "Drained", wired: "Wired", nowhere: "Rest won't fix" };
const ttCount = (D) => { const c = {}; D.forEach((d) => d.tt && d.tt.forEach((t) => c[t] = (c[t] || 0) + 1)); return Object.entries(c).sort((a, b) => b[1] - a[1]); };
const ttDays = (k) => days().filter((d) => d.tt && d.tt.has(k)).length;
// v173: tasks done per day, for the payback pattern
function doneByDay() { const c = {}; for (const t of (S().tasks || [])) { const L = (t.log || []).filter((l) => l.a === "done"); if (L.length) L.forEach((l) => { const d = new Date(l.at).toLocaleDateString("en-CA"); c[d] = (c[d] || 0) + 1; }); else if (t.done) { const d = new Date(t.done).toLocaleDateString("en-CA"); c[d] = (c[d] || 0) + 1; } } return c; }
const fitDays = () => new Set([...(S().fit?.log || []).map((l) => l.d), ...(S().fit?.prog?.hist || []).map((h) => h.d)]);

// ---- patterns: honest and simple, only with enough data ----
// early (v157): 2+ of each instead of 3+, but a bigger gap (25 points / 2 pain points), and direction-only wording, no numbers
function patterns(D, early) {
  const out = [], pct = (a) => Math.round(100 * a.filter((x) => x.body === 3).length / a.length);
  const N = early ? 2 : 3, G = early ? 25 : 15, GP = early ? 2 : 1, ok = (A, B) => A.length >= N && B.length >= N;
  const mo = (a, b) => a > b ? "more" : "less";
  const cmp = (lbl, A, B, aw, bw, ew) => { if (!ok(A, B)) return; const a = pct(A), b = pct(B); if (Math.abs(a - b) < G) return; out.push(early ? `Bad body days have come up ${mo(a, b)} often ${ew}, so far.` : `${lbl}: bad body days ${a}% of the time ${aw}, ${b}% ${bw}.`); };
  const prevSleep = (d) => d.sleep; // sleep is asked about last night, so same-day row
  const withB = D.filter((d) => d.body);
  cmp("Sleep", withB.filter((d) => prevSleep(d) === 1), withB.filter((d) => prevSleep(d) >= 2), "after bad sleep", "after OK or good sleep", "after a bad night's sleep");
  cmp("Heat", withB.filter((d) => d.feels >= 90), withB.filter((d) => d.feels != null && d.feels < 90), "when it felt 90°F or hotter", "on cooler days", "on days that felt 90°F or hotter");
  const F = fitDays(), next = (d) => { const x = new Date(d + "T12:00"); x.setDate(x.getDate() + 1); return x.toLocaleDateString("en-CA"); };
  const byD = Object.fromEntries(D.map((d) => [d.d, d])), after = (act) => D.filter((d) => byD[next(d.d)]?.fuel && F.has(d.d) === act).map((d) => byD[next(d.d)]);
  const A = after(true), B = after(false);
  if (ok(A, B)) { const lo = (a) => Math.round(100 * a.filter((x) => x.fuel === 1).length / a.length), a = lo(A), b = lo(B); if (Math.abs(a - b) >= G) out.push(early ? `Low energy the next day has come up ${mo(a, b)} often after days you moved, so far.` : `Exercise: low energy the next day ${a}% of the time after you moved, ${b}% after you didn't.`); }
  // v157: pain on days you moved vs days you didn't (same day)
  const wp = D.filter((d) => d.pain != null), PM = wp.filter((d) => F.has(d.d)), PN = wp.filter((d) => !F.has(d.d));
  // v173: payback. Low energy or a crash the day after a busy day (4+ tasks done) vs a lighter day.
  const DN = doneByDay(), rough = (x) => x.fuel === 1 || x.crash > 0, hasE = (x) => x && (x.fuel || x.crash);
  const nxt = (busy) => D.filter((d) => hasE(byD[next(d.d)]) && ((DN[d.d] || 0) >= 4) === busy).map((d) => byD[next(d.d)]);
  const PB = nxt(true), PL = nxt(false);
  if (ok(PB, PL)) { const r = (a) => Math.round(100 * a.filter(rough).length / a.length), a = r(PB), b = r(PL); if (Math.abs(a - b) >= G) out.push(early ? `Low energy or a crash the next day has come up ${mo(a, b)} often after busy days, so far.` : `Day after a busy day: low energy or a crash the next day ${a}% of the time after busy days (4+ tasks done), ${b}% after lighter days.`); }
  if (ok(PM, PN)) { const av = (a) => a.reduce((s, x) => s + x.pain, 0) / a.length, a = av(PM), b = av(PN); if (Math.abs(a - b) >= GP) out.push(early ? `Pain has run ${a < b ? "lower" : "higher"} on days you moved, so far.` : `Pain: averaged ${a.toFixed(1)} on days you moved, ${b.toFixed(1)} on days you didn't.`); }
  return out;
}

// ---- doctor summary text ----
function summary(sinceDays) {
  const from = isoOff(-sinceDays + 1), D = days(from), n = D.length, E = hx().filter((e) => e.d >= from);
  const f = S().fit || {}, F = fitDays(), act = [...F].filter((d) => d >= from).length;
  const cnt = (k, v) => D.filter((d) => d[k] === v).length;
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  const heads = {}; E.forEach((e) => (e.head || []).forEach((h) => { if (h !== "fine") heads[h] = (heads[h] || 0) + 1; }));
  const topH = Object.entries(heads).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([h, c]) => `${HEADW[h] || h} (${c})`);
  const notes = E.filter((e) => e.note && SYM.test(e.note)).slice(-12).map((e) => `- ${e.d}: ${e.note}`);
  const C = (f.checks || []).filter((c) => c.d >= from), c0 = (f.checks || []).filter((c) => c.d < from).pop() || C[0], c1 = C[C.length - 1];
  const chk = (c) => !c ? "" : [c.a.legs ? (c.a.legs.cant ? "needs help to stand" : `${c.a.legs.n} chair stands in 30 sec${c.a.legs.hands ? " (used hands)" : ""}`) : "", c.a.squat ? `${c.a.squat.n} squats in 60 sec` : "", c.a.push ? `${c.a.push.n} ${({ chair: "chair", wall: "wall", knee: "knee", full: "full" })[c.a.push.v] || ""} push-ups in 60 sec` : "", c.a.core ? `${c.a.core.n} ${({ lean: "seated lean-backs", bug: "dead bugs", curl: "curl-ups" })[c.a.core.v] || "core reps"} in 60 sec` : "", c.a.bal != null ? ["can't stand unsupported", "balance: feet side by side", "balance: half step", "balance: heel to toe", "balance: one foot", "balance: one foot, eyes closed"][c.a.bal] : "", c.a.end != null ? `seated march ${c.a.end >= 120 ? "2 min" : c.a.end + " sec"}` : "", c.a.step != null ? `step test ${c.a.step >= 180 ? "3 min" : c.a.step + " sec"}` : "", c.body && c.body.wt ? `weight ${c.body.wt} lb` : "", c.hr && c.hr.rest ? `resting pulse ${c.hr.rest}` : "", c.hr && c.hr.post && c.hr.rec ? `pulse ${c.hr.post} after stamina test, ${c.hr.rec} a minute later` : ""].filter(Boolean).join(", ");
  const L = [
    `Symptom summary, ${fmt(from)} to ${fmt(today())} (${sinceDays} days)`,
    `Self-reported in the Next Move app. ${E.length} check-ins on ${n} days.`,
    ...(H.medLines?.(from) || []),
    "",
    `Body (days): ${cnt("body", 3)} bad, ${cnt("body", 2)} with some pain or symptoms, ${cnt("body", 1)} OK.`,
    P.length ? `Pain (0-10, worst of the day): average ${(P.reduce((s, x) => s + x, 0) / P.length).toFixed(1)}, highest ${Math.max(...P)}, on ${P.length} days rated.` : "",
    ...(H.painLines?.(from) || []),
    `Energy: low on ${cnt("fuel", 1)} days, some on ${cnt("fuel", 2)}, good on ${cnt("fuel", 3)}.`,
    ...(() => { const T = ttCount(D), nw = (T.find(([k]) => k === "nowhere") || [0, 0])[1]; return T.length ? [`Kind of tired, on low-energy days: ${T.map(([k, c]) => `${TTW[k] || k} ${c}`).join(", ")}.`, ...(nw ? [`Fatigue that came on without exertion and wasn't relieved by rest: ${nw} day${nw === 1 ? "" : "s"}.`] : [])] : []; })(),
    D.some((d) => d.sleep) ? `Sleep: bad ${cnt("sleep", 1)} nights, OK ${cnt("sleep", 2)}, good ${cnt("sleep", 3)}${D.some((d) => d.s5) ? " (check-ins plus quick-log 1-5 ratings: 1-2 bad, 3 OK, 4-5 good)" : ""}.` : "",
    topH.length ? `Most common feelings: ${topH.join(", ")}.` : "",
    `Exercise: active on ${act} of ${sinceDays} days.${f.prog ? ` Starter plan: ${f.prog.track === "sstr" ? "seated strength" : f.prog.track === "seat" ? "seated gentle" : f.prog.track === "bal" ? "balance" : f.prog.track === "stand" ? "standing strength" : f.prog.track === "yoga" ? "stretch and yoga" : "kettlebell"}, ${f.prog.hist?.length || 0} sessions logged.` : ""}`,
    c1 ? `Fitness check: ${c0 && c0 !== c1 ? `${fmt(c0.d)}: ${chk(c0)}. Latest ${fmt(c1.d)}: ${chk(c1)}.` : `${fmt(c1.d)}: ${chk(c1)}.`}` : "",
    ...(H.trkLines?.(from) || []),
    ...(H.perLines?.(from) || []),
    ...(patterns(D).length ? ["", "Patterns (from my own check-ins, not proof):", ...patterns(D).map((p) => "- " + p)] : []),
    ...(notes.length ? ["", "Notes I wrote that mention symptoms:", ...notes] : []),
    ...((S().hxQ || "").trim() ? ["", "Questions for this visit:", ...S().hxQ.trim().split(/\n+/).map((q) => "- " + q.trim())] : []),
  ];
  return L.filter((x, i) => x !== "" || (L[i - 1] !== "" && i)).join("\n").replace(/\n{3,}/g, "\n\n");
}
const fmt = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });


// ---- v172: doctor summary at a glance (charts). Static SVG, calm colors, prints in black and white. ----
function viz(sinceDays) {
  const from = isoOff(-sinceDays + 1), D = days(from), P = D.filter((d) => d.pain != null), I = H.painInter?.(from) || [];
  const nb = [3, 2, 1].map((v) => D.filter((d) => d.body === v).length), nB = nb[0] + nb[1] + nb[2];
  const A = H.painAreas?.(from) || { c: {}, n: 0 };
  const DE = D.filter((d) => d.fuel || d.crash), TC = ttCount(D);
  if (!P.length && !nB && !I.length && !A.n && !DE.length) return "";
  const out = [], t0 = new Date(from + "T12:00").getTime(), span = Math.max(1, sinceDays - 1);
  const dayIx = (d) => Math.round((new Date(d + "T12:00").getTime() - t0) / 864e5);
  const sd = (d) => new Date(d + "T12:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });
  const thin = (n, w) => `<p class="hv-n">Based on ${n} ${w}${n === 1 ? "" : "s"}${n < 8 ? ". Too few to read much into yet" : ""}.</p>`;
  if (P.length) {
    const W = 340, Ht = 150, L = 26, R = 44, T = 12, B = 22, x = (d) => L + (W - L - R) * dayIx(d) / span, y = (v) => T + (Ht - T - B) * (1 - v / 10);
    const avg = P.reduce((s, d) => s + d.pain, 0) / P.length, hi = Math.max(...P.map((d) => d.pain));
    const grid = [0, 5, 10].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="hv-grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="hv-t">${v}</text>`).join("");
    const dots = P.map((d) => `<circle cx="${x(d.d).toFixed(1)}" cy="${y(d.pain).toFixed(1)}" r="4" class="hv-dot"><title>${esc(sd(d.d))}: ${d.pain}</title></circle>`).join("");
    const ay = y(avg);
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Pain, worst of each day</b><span>Average ${avg.toFixed(1)}, highest ${hi}, out of 10</span></figcaption>
      <svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Pain by day: ${P.length} days rated, average ${avg.toFixed(1)}, highest ${hi}">${grid}
      <line x1="${L}" x2="${W - R}" y1="${ay}" y2="${ay}" class="hv-avg"/><text x="${W - R + 6}" y="${ay + 4}" class="hv-t hv-at">avg ${avg.toFixed(1)}</text>${dots}
      <text x="${L}" y="${Ht - 6}" class="hv-t">${esc(sd(from))}</text><text x="${W - R}" y="${Ht - 6}" text-anchor="end" class="hv-t">${esc(sd(today()))}</text></svg>
      ${thin(P.length, "day")}<p class="hv-n">Days you didn't rate are left blank.</p></figure>`);
  }
  // v173: energy and crashes on the same timeline as pain
  if (DE.length) {
    const W = 340, Ht = 84, L = 26, R = 44, x = (d) => L + (W - L - R) * dayIx(d) / span, bw = Math.max(2.5, Math.min(10, (W - L - R) / (span + 1) * 0.8));
    const nf = [1, 2, 3].map((v) => D.filter((d) => d.fuel === v).length), nc = D.reduce((s, d) => s + (d.crash || 0), 0), ncd = D.filter((d) => d.crash).length;
    const cells = D.filter((d) => d.fuel).map((d) => `<rect x="${(x(d.d) - bw / 2).toFixed(1)}" y="24" width="${bw.toFixed(1)}" height="26" rx="1.5" class="hv-e f${d.fuel}"><title>${esc(sd(d.d))}: energy ${FUELW[d.fuel].toLowerCase()}</title></rect>`).join("");
    const cr = D.filter((d) => d.crash).map((d) => { const cx = x(d.d); return `<path d="M${(cx - 5).toFixed(1)} 8h10l-5 9z" class="hv-cr"><title>${esc(sd(d.d))}: ${d.crash} crash${d.crash > 1 ? "es" : ""} logged</title></path>`; }).join("");
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Energy and crashes</b><span>Low on ${nf[0]}, some on ${nf[1]}, good on ${nf[2]} days${nc ? `. ${nc} crash${nc > 1 ? "es" : ""} on ${ncd} day${ncd > 1 ? "s" : ""}` : ""}</span></figcaption>
      <svg viewBox="0 0 ${W} ${Ht}" role="img" aria-label="Energy by day: low ${nf[0]}, some ${nf[1]}, good ${nf[2]}${nc ? `, ${nc} crashes logged` : ""}"><line x1="${L}" x2="${W - R}" y1="50.5" y2="50.5" class="hv-grid"/>${cells}${cr}
      <text x="${L}" y="${Ht - 8}" class="hv-t">${esc(sd(from))}</text><text x="${W - R}" y="${Ht - 8}" text-anchor="end" class="hv-t">${esc(sd(today()))}</text></svg>
      <p class="hv-key"><span><i class="hv-sw f1"></i>Low</span><span><i class="hv-sw f2"></i>Some</span><span><i class="hv-sw f3"></i>Good</span>${nc ? `<span><i class="hv-tri" aria-hidden="true">▼</i>Crash logged</span>` : ""}</p>
      ${thin(DE.length, "day")}<p class="hv-n">Days without a check-in are left blank.</p></figure>`);
  }
  if (nB) {
    const segs = [["b3", "Bad", nb[0]], ["b2", "Some symptoms", nb[1]], ["b1", "OK", nb[2]]].filter((s) => s[2]);
    out.push(`<figure class="hv-c"><figcaption><b>Body, day by day</b><span>${nB} of ${sinceDays} days logged</span></figcaption>
      <div class="hv-stack" role="img" aria-label="${segs.map((s) => `${s[1]} ${s[2]}`).join(", ")}">${segs.map((s) => `<i class="${s[0]}" style="flex:${s[2]}">${s[2]}</i>`).join("")}</div>
      <p class="hv-key">${segs.map((s) => `<span><i class="hv-sw ${s[0]}"></i>${s[1]} ${s[2]}</span>`).join("")}</p>${thin(nB, "day")}</figure>`);
  }
  if (I.length) {
    const n = Math.max(...I.map((r) => r.n));
    out.push(`<figure class="hv-c"><figcaption><b>What pain got in the way of</b><span>Average, 0 = not at all, 10 = completely</span></figcaption>
      <div class="hv-bars">${I.map((r) => `<div class="hv-bar"><span>${esc(r.l[0].toUpperCase() + r.l.slice(1))}</span><div class="hv-track"><i style="width:${(r.v * 10).toFixed(0)}%"></i></div><b>${r.v.toFixed(1)}</b></div>`).join("")}</div>
      ${thin(n, "pain check")}</figure>`);
  }
  if (TC.length) {
    const mx = TC[0][1], nT = D.filter((d) => d.tt).length;
    out.push(`<figure class="hv-c"><figcaption><b>What kind of tired</b><span>Days each was picked, on low-energy check-ins</span></figcaption>
      <div class="hv-bars">${TC.map(([k, c]) => `<div class="hv-bar"><span>${esc(TTS[k] || k)}</span><div class="hv-track"><i style="width:${(100 * c / mx).toFixed(0)}%"></i></div><b>${c}</b></div>`).join("")}</div>
      ${TC.some(([k]) => k === "nowhere") ? `<p class="hv-n">Rest won't fix = came on out of nowhere, not relieved by rest.</p>` : ""}${thin(nT, "day")}</figure>`);
  }
  if (A.n) {
    const RL = H.painRL?.() || {}, rk = Object.entries(A.c).sort((a, b) => b[1] - a[1]);
    out.push(`<figure class="hv-c hv-wide"><figcaption><b>Where it hurt</b><span>Areas marked in the pain finder. Darker = more often</span></figcaption>
      <div class="hv-map">${H.painHeat(A.c)}<ol class="hv-rank">${rk.map(([k, n]) => `<li><span>${esc(RL[k] || k)}</span><b>${n}</b></li>`).join("")}</ol></div>
      ${thin(A.n, "pain finder use")}</figure>`);
  }
  return `<div class="hx-viz" id="hx-viz"><h3>At a glance</h3><p class="hv-n hv-pr">Symptom summary at a glance, ${esc(fmt(from))} to ${esc(fmt(today()))}. Self-reported in the Next Move app. Full details on the next page.</p>${out.join("")}</div>`;
}

// ---- v174: share the charts as a picture. Drawn on the phone: HTML in an SVG, onto a canvas, out as a PNG. Nothing is uploaded.
// White background, black text. Color only where it carries meaning: body, energy, and the body map. Plain marks and bars stay gray.
const PIC_W = 720;
const PIC_CSS = `.shp{box-sizing:border-box;width:${PIC_W}px;padding:24px;background:#fff;color:#111;font:15px/1.4 Arial,Helvetica,sans-serif}
.shp *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif}.shp h1{margin:0 0 2px;font-size:21px}.shp .sub{margin:0 0 14px;color:#444;font-size:13px}
.shp .hx-viz{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start;margin:0}.shp .hx-viz h3,.shp .hv-pr{display:none}
.shp .hv-c{margin:0;padding:12px;border:1px solid #bbb;border-radius:8px;background:#fff}.shp .hv-wide{grid-column:1/-1}
.shp figcaption{display:flex;flex-direction:column;margin-bottom:6px}.shp figcaption b{font-size:15px}.shp figcaption span{color:#444;font-size:13px}
.shp svg{display:block;width:100%;height:auto}.shp .hv-wide svg{max-width:520px}.shp .hv-grid{stroke:#ccc;stroke-width:1}.shp .hv-t{fill:#444;font-size:11px}.shp .hv-at{fill:#111}
.shp .hv-avg{stroke:#333;stroke-width:1.5;stroke-dasharray:5 4}.shp .hv-dot{fill:#222;stroke:#fff;stroke-width:1.5}.shp .hv-cr{fill:#111}
.shp .hv-n{margin:6px 0 0;color:#555;font-size:12px}.shp .hv-key{display:flex;flex-wrap:wrap;gap:4px 14px;margin:8px 0 0;font-size:13px}
.shp .hv-key span{display:inline-flex;align-items:center;gap:6px}.shp .hv-sw{display:inline-block;width:12px;height:12px;border-radius:3px}.shp .hv-tri{font-style:normal;font-size:11px}
.shp .hv-stack{display:flex;height:28px;border-radius:6px;overflow:hidden;gap:2px}.shp .hv-stack i{display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;font-size:13px;color:#fff;min-width:22px}
.shp .b1{background:#2F7A55}.shp .b2{background:#A07A22}.shp .b3{background:#A8383D}
.shp .hv-e.f1{fill:#A8383D}.shp .hv-e.f2{fill:#A07A22}.shp .hv-e.f3{fill:#2F7A55}.shp .hv-sw.f1{background:#A8383D}.shp .hv-sw.f2{background:#A07A22}.shp .hv-sw.f3{background:#2F7A55}
.shp .hv-bars{display:grid;gap:8px}.shp .hv-bar{display:grid;grid-template-columns:7.2em 1fr 2.4em;align-items:center;gap:8px;font-size:13px}.shp .hv-bar b{text-align:right}
.shp .hv-track{height:12px;border-radius:6px;background:#eee;border:1px solid #bbb;overflow:hidden}.shp .hv-track i{display:block;height:100%;background:#555}
.shp .hv-map{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:12px;align-items:center}.shp .hv-fig{width:100%;height:auto}
.shp .hv-z{fill:#fff;stroke:#999;stroke-width:1.5}.shp .hv-z.on{fill:#C2410C;stroke:#7c2d12}.shp .pf-fl{fill:#444;font-size:11px}
.shp .hv-rank{list-style:none;margin:0;padding:0;display:grid;gap:6px;font-size:13px}.shp .hv-rank li{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #ddd;padding-bottom:4px}
.shp .foot{margin:14px 0 0;color:#555;font-size:12px}`;
async function vizPic() {
  const html = viz(hxRange); if (!html) return;
  const from = isoOff(-hxRange + 1);
  const inner = `<div class="shp"><h1>Symptom summary at a glance</h1><p class="sub">${esc(fmt(from))} to ${esc(fmt(today()))} (${hxRange} days). Self-reported in the Next Move app.</p>${html}<p class="foot">Self-reported, not a diagnosis. The full text summary can be copied or printed from the app.</p></div>`;
  // measure in a clean frame that has only the picture's styles, so the size matches what gets drawn
  const fr = document.createElement("iframe"); fr.setAttribute("aria-hidden", "true"); fr.tabIndex = -1;
  fr.style.cssText = `position:fixed;left:-${PIC_W + 200}px;top:0;width:${PIC_W}px;height:400px;border:0;visibility:hidden`;
  document.body.appendChild(fr);
  try {
    const d = fr.contentDocument; d.open(); d.write(`<!doctype html><html><head><style>html,body{margin:0;background:#fff}${PIC_CSS}</style></head><body>${inner}</body></html>`); d.close();
    const el = d.querySelector(".shp"), Hh = Math.ceil(el.getBoundingClientRect().height);
    const xml = new XMLSerializer().serializeToString(el), css = new XMLSerializer().serializeToString(Object.assign(d.createElement("style"), { textContent: PIC_CSS }));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PIC_W}" height="${Hh}"><foreignObject x="0" y="0" width="${PIC_W}" height="${Hh}"><div xmlns="http://www.w3.org/1999/xhtml">${css}${xml}</div></foreignObject></svg>`;
    const img = new Image(); img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); await img.decode();
    const k = 2, c = document.createElement("canvas"); c.width = PIC_W * k; c.height = Hh * k;
    const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.drawImage(img, 0, 0);
    const blob = await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error("blob")), "image/png"));
    const file = new File([blob], `symptom-summary-${today()}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: "Symptom summary at a glance" }); } catch (e) { if (e?.name !== "AbortError") throw e; } }
    else { const u = URL.createObjectURL(blob), a = Object.assign(document.createElement("a"), { href: u, download: file.name }); document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast("Picture saved to your downloads."); }
  } finally { fr.remove(); }
}

// ---- heat (opt-in, Open-Meteo) ----
const wx = () => S().wx || null; // {on, name, lat, lon, day, max, hrs:[...], got}
function wxToday() { const w = wx(); return w && w.on && w.day === today() && w.max != null ? w : null; }
async function wxFetch(force) {
  const w = wx(); if (!w || !w.on || !w.lat || !navigator.onLine) return;
  if (!force && w.day === today() && Date.now() - (w.got || 0) < 3 * 3600e3) return;
  try {
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${w.lat}&longitude=${w.lon}&daily=apparent_temperature_max&hourly=apparent_temperature&temperature_unit=fahrenheit&timezone=auto&forecast_days=1`;
    const r = await fetch(u); if (!r.ok) return; const j = await r.json();
    w.day = (j.daily?.time || [])[0] || today(); w.max = Math.round(j.daily.apparent_temperature_max[0]); w.hrs = (j.hourly?.apparent_temperature || []).map((x) => Math.round(x)); w.got = Date.now(); save();
    if (["brief", "more", "fit", "hx"].includes(document.body.dataset.view)) render();
  } catch (_) {}
}
function hr12(h) { return h === 0 ? "midnight" : h === 12 ? "noon" : h < 12 ? `${h} AM` : `${h - 12} PM`; }
function heatCard() {
  const w = wxToday(); if (!w || w.max < 88) return "";
  const hrs = w.hrs || [], now = new Date().getHours(), top = Math.max(...hrs.slice(7, 21)), hot = []; for (let h = 7; h <= 21; h++) if (hrs[h] >= top - 2) hot.push(h);
  const peakT = hot.length ? (hot.length > 1 ? `, hottest ${hr12(hot[0])} to ${hr12(hot[hot.length - 1] + 1)}` : ` around ${hr12(hot[0])}`) : "";
  const cool = []; for (let h = Math.max(6, now); h <= 21; h++) if (hrs[h] != null && hrs[h] < 85) cool.push(h);
  const am = cool.filter((h) => h < 12), pm = cool.filter((h) => h >= 17);
  const win = am.length ? `Cooler until about ${hr12(am[am.length - 1] + 1)}.` : pm.length ? `Cools off after about ${hr12(pm[0])}.` : "No cool window today.";
  const lvl = w.max >= 103 ? ["Dangerous heat", "Stay in the cool if you can."] : w.max >= 95 ? ["Hot day", "Errands and moving early or late."] : ["Warm day", "Heat can bring MS symptoms up."];
  return `<section class="also hx-heat ${w.max >= 103 ? "hot" : ""}"><h2>${lvl[0]}: feels like ${w.max}°F${peakT}</h2><p>${lvl[1]} ${win} Cold water, fan, cooling towel. If symptoms flare from heat, cool down; they usually ease once you do.</p></section>`;
}
function heatLine() { const w = wxToday(); return w && w.max >= 88 ? `It feels like ${w.max}°F today in ${w.name}.` : ""; }

// ---- view ----
let hxRange = 90, wxRes = null;
function grid() {
  const D = Object.fromEntries(days(isoOff(-41)).map((d) => [d.d, d])), t0 = new Date(today() + "T12:00"), dow = (t0.getDay() + 6) % 7, cells = [];
  for (let i = dow + 28; i >= -(6 - dow); i--) { const d = isoOff(-i), x = D[d], fut = i < 0;
    cells.push(`<i class="${fut ? "fut" : x?.body ? "b" + x.body : ""}${d === today() ? " now" : ""}" title="${esc(fmt(d))}${x?.body ? ": " + BODYW[x.body] : ""}${x?.pain != null ? ", pain " + x.pain : ""}">${+d.slice(8)}</i>`); }
  return `<div class="fx-calg hx-g" aria-label="Body by day, last 5 weeks"><b>M</b><b>T</b><b>W</b><b>T</b><b>F</b><b>S</b><b>S</b>${cells.join("")}</div><p class="muted sm hx-key"><span class="hx-k b1"></span> OK <span class="hx-k b2"></span> some symptoms <span class="hx-k b3"></span> bad day</p>`;
}
function vHx() {
  const D = days(isoOff(-29)), all = days(), pats = patterns(all), early = pats.length ? [] : patterns(all, true), w = wx(), last = all.slice(-7).reverse();
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  return `<section class="hx">
    <div class="g-toprow"><button class="btn ghost sm" id="hx-back">← Back</button></div>
    <p class="eyebrow">You</p><h1>How you've been</h1>
    <p class="muted">Every check-in is saved here, on this phone only. ${all.length ? "" : "Nothing yet. Do a check-in and it starts filling in."}</p>
    ${all.length ? `<section class="fx-sec"><h2>Last 30 days</h2>${grid()}
      <ul class="hx-stats"><li><b>${D.filter((d) => d.body === 3).length}</b><span>bad days</span></li><li><b>${D.filter((d) => d.fuel === 1).length}</b><span>low-energy days</span></li><li><b>${P.length ? (P.reduce((s, x) => s + x, 0) / P.length).toFixed(1) : "–"}</b><span>average pain</span></li><li><b>${[...fitDays()].filter((d) => d >= isoOff(-29)).length}</b><span>days you moved</span></li></ul></section>
    <section class="fx-sec"><h2>Patterns</h2>${!pats.length && early.length ? `<p class="eyebrow">Early look</p><ul class="hx-pat">${early.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="muted fine">Based on only a few check-ins, so these could flip. They turn into real patterns with numbers once there's more data. Left out of the doctor summary until then.</p>` : pats.length ? `<ul class="hx-pat">${pats.map((p) => `<li>${esc(p)}</li>`).join("")}</ul><p class="muted fine">From your own check-ins and quick logs. A hint worth mentioning to your doctor, not proof.</p>` : `<p class="muted sm">Needs about two weeks of check-ins with sleep or heat info before anything shows up. Patterns only appear when the difference is real-sized.</p>`}</section>
    <section class="fx-sec"><h2>Recent check-ins</h2><ul class="hx-list">${last.map((d) => `<li><b>${esc(fmt(d.d).replace(/, \d{4}$/, ""))}</b><span>${[d.body ? "Body " + BODYW[d.body].toLowerCase() : "", d.pain != null ? "pain " + d.pain : "", d.fuel ? "energy " + FUELW[d.fuel].toLowerCase() : "", d.sleep ? "sleep " + SLEEPW[d.sleep].toLowerCase() + (d.s5 ? ` (${d.s5}/5)` : "") : "", d.feels != null ? `felt like ${d.feels}°F` : ""].filter(Boolean).join(" · ")}</span>${d.notes.length ? `<em>${esc(d.notes.join("; "))}</em>` : ""}</li>`).join("")}</ul></section>` : ""}
    <section class="fx-sec hx-doc"><h2>For your doctor</h2><p class="muted sm">A one-page summary of your check-ins, exercise, and fitness checks. Copy it into a patient portal message or print it.</p>
      <div class="chips" role="radiogroup" aria-label="How far back">${[[30, "30 days"], [90, "3 months"], [180, "6 months"]].map(([v, l]) => `<button role="radio" aria-checked="${hxRange === v}" data-hxr="${v}">${l}</button>`).join("")}</div>
      <label class="fld"><span>Questions for the visit <em>(optional)</em></span><textarea id="hx-q" rows="3" placeholder="One per line">${esc(S().hxQ || "")}</textarea></label>
      ${H.pfPick?.(isoOff(-hxRange + 1)) || ""}
      ${viz(hxRange)}
      <pre class="hx-sum" id="hx-sum">${esc(summary(hxRange))}</pre>
      <div class="cta-row"><button class="btn primary" id="hx-copy">Copy</button>${navigator.share ? `<button class="btn ghost" id="hx-share">Share</button>` : ""}<button class="btn ghost" id="hx-print">Print</button>${viz(hxRange) ? `<button class="btn ghost" id="hx-pic">${navigator.share ? "Share as picture" : "Save as picture"}</button>` : ""}</div></section>
    <section class="fx-sec"><h2>Heat warnings</h2>
      ${w && w.on ? `<p class="sm">On for <b>${esc(w.name)}</b>. ${wxToday() ? `Today feels like up to ${w.max}°F.` : "Checking the forecast when you're online."}</p><div class="cta-row"><button class="btn ghost sm" id="wx-off">Turn off</button><button class="btn ghost sm" id="wx-chg">Change town</button></div>`
      : `<p class="muted sm">Warns you on the check-in plan when it'll feel 88°F or hotter, and when the cooler hours are. Heat often brings MS symptoms up. Off by default: turning it on sends your town's map coordinates, nothing else, to <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>, a free weather service, a few times a day.</p>`}
      ${!w || !w.on || wxRes ? `<form class="wx-f" id="wx-f"><label class="fld"><span>Your town</span><input id="wx-q" autocomplete="off" placeholder="City or ZIP" value="${esc(w?.name?.split(",")[0] || "")}"></label><button class="btn primary" type="submit">Find</button></form>
      ${wxRes ? (wxRes.length ? `<div class="fx-tracks">${wxRes.map((r, i) => `<button class="fx-track" data-wxp="${i}"><b>${esc(r.name)}</b><span>${esc([r.admin1, r.country_code].filter(Boolean).join(", "))}</span></button>`).join("")}</div>` : `<p class="muted sm">No match. Try just the town name.</p>`) : ""}` : ""}
    </section>
  </section>`;
}
function bHx(m) {
  $("#hx-back", m).onclick = () => H.back();
  $$("[data-hxr]", m).forEach((b) => b.onclick = () => { hxRange = +b.dataset.hxr; render(); $(".hx-doc")?.scrollIntoView({ block: "start" }); });
  const q = $("#hx-q", m); if (q) q.oninput = () => { S().hxQ = q.value; save(); $("#hx-sum").textContent = summary(hxRange); };
  H.pfBind?.(m, () => { $("#hx-sum").textContent = summary(hxRange); });
  const txt = () => summary(hxRange);
  $("#hx-copy", m).onclick = async () => { try { await navigator.clipboard.writeText(txt()); toast("Copied. Paste it into a portal message or email."); } catch (_) { const r = document.createRange(); r.selectNodeContents($("#hx-sum")); getSelection().removeAllRanges(); getSelection().addRange(r); toast("Selected. Tap Copy in the menu."); } };
  const sh = $("#hx-share", m); if (sh) sh.onclick = async () => { try { await navigator.share({ title: "Symptom summary", text: txt() }); } catch (_) {} };
  const pc = $("#hx-pic", m); if (pc) pc.onclick = async () => { if (pc.disabled) return; pc.disabled = true; try { await vizPic(); } catch (_) { toast("Couldn't make the picture here. Print works instead."); } pc.disabled = false; };
  $("#hx-print", m).onclick = () => { document.body.classList.add("print-hx"); setTimeout(() => { print(); document.body.classList.remove("print-hx"); }, 50); };
  const f = $("#wx-f", m); if (f) f.onsubmit = async (e) => { e.preventDefault(); const v = $("#wx-q", m).value.trim(); if (!v) return; if (!navigator.onLine) { toast("You're offline. Try again with a connection."); return; }
    try { const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(v)}&count=5&language=en&format=json`); const j = await r.json(); wxRes = (j.results || []).map((x) => ({ name: x.name, admin1: x.admin1, country_code: x.country_code, lat: +x.latitude.toFixed(2), lon: +x.longitude.toFixed(2) })); } catch (_) { wxRes = null; toast("Couldn't reach the weather service."); } render(); $(".wx-f")?.scrollIntoView({ block: "center" }); };
  $$("[data-wxp]", m).forEach((b) => b.onclick = () => { const r = wxRes[+b.dataset.wxp]; S().wx = { on: true, name: `${r.name}${r.admin1 ? ", " + r.admin1 : ""}`, lat: r.lat, lon: r.lon }; wxRes = null; save(); render(); toast(`Heat warnings on for ${r.name}.`); wxFetch(true); });
  const off = $("#wx-off", m); if (off) off.onclick = () => { const w = wx(); w.on = false; save(); render(); toast("Heat warnings off. Nothing gets sent."); };
  const chg = $("#wx-chg", m); if (chg) chg.onclick = () => { wxRes = []; render(); };
}
function prompt() {
  const D = days(isoOff(-13)); if (!D.length) return "";
  const P = D.filter((d) => d.pain != null).map((d) => d.pain);
  return `\nLast 2 weeks: ${D.filter((d) => d.body === 3).length} bad body days, ${D.filter((d) => d.fuel === 1).length} low-energy days${P.length ? `, average pain ${(P.reduce((s, x) => s + x, 0) / P.length).toFixed(1)}/10` : ""}.${heatLine() ? " " + heatLine() : ""}`;
}
function card() { // small Today card
  const D = days(isoOff(-6)); if (hx().length < 3) return "";
  return `<section class="also hx-card"><h2>How you've been</h2><p>Last 7 days: ${D.filter((d) => d.body === 3).length} bad, ${D.filter((d) => d.body === 2).length} so-so, ${D.filter((d) => d.body === 1).length} OK.</p><div class="cta-row"><button class="btn ghost" data-go-hx>See history and doctor summary</button></div></section>`;
}
// v157: one pattern a week for the Today screen. Rotates if there's more than one. Null until there's enough data.
function weekNote() {
  const D = days(isoOff(-27)), wk = Math.floor(new Date(isoOff(0) + "T12:00").getTime() / 6048e5), n = D.length;
  let P = patterns(D); if (P.length) return { tier: "full", text: P[wk % P.length], n };
  P = patterns(D, true); if (P.length) return { tier: "early", text: P[wk % P.length], n };
  if (!n) return null;
  const pn = D.filter((d) => d.pain != null).map((d) => d.pain), mv = D.filter((d) => fitDays().has(d.d)).length;
  const bits = [`${n} day${n === 1 ? "" : "s"} checked in`]; if (mv) bits.push(`${mv} day${mv === 1 ? "" : "s"} you moved`); if (pn.length) bits.push(`pain rated ${pn.length} time${pn.length === 1 ? "" : "s"}`);
  return { tier: "start", text: `So far: ${bits.join(", ")}.`, n };
}
return { log, vHx, bHx, heatCard, heatLine, wxFetch, prompt, card, summary, days, weekNote, ttDays };
};
