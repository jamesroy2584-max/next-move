/* Coach and nurse (v107). Two jobs, both about making the choice for you:
   1. "Tell me what to do": one task on screen, picked for you. Done, Not this one, or Break.
      Paces you: after 2 done on a low-energy day (3 otherwise) it calls a break before you crash.
   2. "Checking on you": 90 minutes to 10 hours after a rough check-in, one question: better, same, or worse?
      Better clears the matching care tasks. Same gives the next thing to try. Worse shows when to call.
   Not medical advice. */
window.NMCoach = function (C) {
  const $ = (s, m = document) => m.querySelector(s), esc = (s) => C.esc(s);
  let skip = new Set(), brk = 0, nDone = 0, paceAsk = false;
  const low = () => (C.S().ctx?.energy || 2) === 1;
  const paceAt = () => (low() ? 2 : 3);
  const LINES = ["One thing. That's the whole job right now.", "Small counts. Start it badly if you have to.", "You don't have to want to. Just start.", "This one's picked. No deciding needed."];
  const line = () => LINES[(nDone + skip.size) % LINES.length];
  // v151: a task with a set time today waits until 15 minutes before it. "Just tell me what to do" means now, not soon.
  const EARLY = 15, tooSoon = (t) => { const l = C.left(t); return l != null && l > EARLY; };
  function pick() { const L = C.ranked().filter((r) => r.fits && !skip.has(r.t.id) && !tooSoon(r.t)); return L.find((r) => r.t.care) || L[0] || null; }
  function nextTimed() { return C.ranked().filter((r) => r.fits && !skip.has(r.t.id) && tooSoon(r.t)).map((r) => r.t).sort((a, b) => C.left(a) - C.left(b))[0] || null; }
  function view() {
    const head = `<p class="muted sm co-n">${nDone ? `${nDone} done this round` : "Coach"}</p>`;
    if (brk > Date.now()) {
      const m = Math.max(1, Math.ceil((brk - Date.now()) / 6e4));
      return `<section class="coach">${head}<p class="eyebrow">Break</p><h1 class="co-t">Rest about ${m} more min</h1>
        <p class="co-why">Lie down or sit somewhere cool. No screens if you can stand it. Resting before you're wiped is what stops the crash.</p>
        <div class="co-acts"><button class="btn primary xl" id="co-back">I'm back</button><button class="btn ghost lg" id="co-breathe">Breathe with me</button></div></section>`;
    }
    if (paceAsk) {
      return `<section class="coach">${head}<p class="eyebrow">Pacing</p><h1 class="co-t">That's ${nDone}. Break now.</h1>
        <p class="co-why">${low() ? "Low-energy day rule: two things, then rest." : "Three in a row. Rest before your body makes you."} 15 minutes, then I'll pick the next one.</p>
        <div class="co-acts"><button class="btn primary xl" id="co-brk">Take the break</button><button class="btn ghost lg" id="co-more">One more first</button><button class="btn ghost lg" id="co-stop">I'm done for now</button></div></section>`;
    }
    const r = pick();
    const nx = r ? null : nextTimed();
    if (!r) return `<section class="coach">${head}<p class="eyebrow">All set</p><h1 class="co-t">Nothing else fits right now</h1>
      ${nx ? `<p class="co-meta">Next up at ${esc(C.at(nx))}: ${esc(nx.title)}, in ${esc(C.inMins(C.left(nx)))}. I'll hand it to you when it's time.</p>` : ""}
      <p class="co-why">${nDone ? `You did ${nDone}. That's the day handled. ` : ""}Rest counts as doing something. Check in again later and I'll pick again.</p>
      <div class="co-acts"><button class="btn primary xl" id="co-stop">Done for now</button>${skip.size ? `<button class="btn ghost lg" id="co-reset">Show the ones I passed on</button>` : ""}</div></section>`;
    const t = r.t, steps = (t.notes || "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 4), g = t.guide && C.guide(t.guide);
    const why = r.why.find((w) => w.up && w.k === "care") || r.why.find((w) => w.up && w.k === "due") || r.why.find((w) => w.up);
    return `<section class="coach">${head}<p class="eyebrow">Do this one</p>
      <h1 class="co-t">${esc(t.title)}</h1>
      <p class="co-meta">${esc(C.fmtMins(C.effMins(t)))}${why ? " · " + esc(why.txt.replace(/\. Clears.*$/, "")) : ""}</p>
      ${steps.length ? `<ol class="co-steps">${steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
      <p class="co-why muted">${esc(line())}</p>
      <div class="co-acts"><button class="btn primary xl" id="co-done" data-id="${t.id}">Done</button>
        <button class="btn ghost lg" id="co-start" data-id="${t.id}">Start a timer</button>
        ${g ? `<button class="btn ghost lg" data-guide="${esc(g.id)}">How to: ${esc(g.title)}</button>` : ""}
        <button class="btn ghost lg" id="co-skip" data-id="${t.id}">Not this one</button>
        <button class="btn ghost lg" id="co-brk">I need a break</button></div></section>`;
  }
  function bind(m) {
    const on = (id, f) => { const b = $("#" + id, m); if (b) b.onclick = () => f(b); };
    on("co-stop", () => { nDone = 0; paceAsk = false; C.go("brief"); });
    on("co-reset", () => { skip.clear(); C.render(); });
    on("co-back", () => { brk = 0; C.render(); });
    on("co-breathe", () => C.toy("breathe"));
    on("co-brk", () => { paceAsk = false; brk = Date.now() + 15 * 6e4; C.render(); });
    on("co-more", () => { paceAsk = false; C.render(); });
    on("co-skip", (b) => { skip.add(b.dataset.id); C.render(); });
    on("co-start", (b) => C.focus(C.task(b.dataset.id)));
    on("co-done", (b) => { const t = C.task(b.dataset.id); if (!t) return; nDone++; if (nDone % paceAt() === 0) paceAsk = true; C.complete(t); });
    C.bindGuides(m);
  }
  function open() { skip = new Set(); paceAsk = false; if (brk && brk < Date.now()) brk = 0; C.go("coach"); }
  const btn = (cls = "primary") => `<button class="btn ${cls} xl co-open" data-coach>Just tell me what to do</button>`;

  // ---- nurse follow-up ----
  const ISSUE = (sr) => sr.pain >= 6 || sr.body === 3 ? "pain" : (sr.head || []).includes("anxious") ? "anx" : (sr.head || []).includes("overwhelmed") ? "over" : sr.fuel === 1 ? "tired" : null;
  const Q = { pain: ["How's the pain now?", ["pain", "water", "rest", "cool"], "mspainflare"], anx: ["How's the anxiety now?", ["breathe"], "anxious"], over: ["How's your head now?", ["dump", "breathe"], "overwhelmed"], tired: ["How's your energy now?", ["rest", "water"], "msfatigue"] };
  function due() {
    const S = C.S(), sr = S.lastSitrep; if (!sr || !sr.at) return null;
    const age = Date.now() - sr.at, k = ISSUE(sr); if (!k || age < 90 * 6e4 || age > 10 * 3600e3) return null;
    const n = S.nurse || {}; if (n.for === sr.at && (n.ans === "better" || n.ans === "worse" || (n.snooze || 0) > Date.now())) return null;
    return { sr, k };
  }
  function card() {
    const S = C.S(), n = S.nurse || {};
    if (n.show && n.ans && n.for === S.lastSitrep?.at && !(n.ans === "same" && (n.snooze || 0) <= Date.now()) && Date.now() - (n.t || 0) < 12 * 3600e3) return result(n);
    const d = due(); if (!d) return "";
    const ago = Math.round((Date.now() - d.sr.at) / 36e5 * 2) / 2;
    return `<section class="nurse" aria-label="Checking on you"><p class="eyebrow">Checking on you</p>
      <h2>${esc(Q[d.k][0])}</h2><p class="muted sm">You checked in rough about ${ago} hour${ago === 1 ? "" : "s"} ago.</p>
      <div class="nurse-b"><button class="btn primary lg" data-nu="better">Better</button><button class="btn ghost lg" data-nu="same">About the same</button><button class="btn ghost lg" data-nu="worse">Worse</button></div></section>`;
  }
  function result(n) {
    const x = `<button class="btn ghost sm" data-nu="ok">Got it</button>`;
    if (n.ans === "better") return `<section class="nurse good"><p class="eyebrow">Checking on you</p><h2>Good. Keep it easy anyway.</h2>
      <p class="sm">${n.cleared ? `Cleared from your list: ${esc(n.cleared)}. ` : ""}Feeling better is when people overdo it and pay tomorrow. Pick one thing, then rest.</p><div class="nurse-b">${btn("ghost")}${x}</div></section>`;
    if (n.ans === "same") { const g = C.guide(Q[n.k][2]);
      return `<section class="nurse"><p class="eyebrow">Checking on you</p><h2>Same is OK. Try the next thing.</h2>
      <p class="sm">I'll ask again in 2 hours.${g ? ` Next step: the guide below.` : ""}</p><div class="nurse-b">${g ? `<button class="btn primary lg" data-guide="${esc(g.id)}">${esc(g.title)}</button>` : ""}${x}</div></section>`; }
    return `<section class="nurse bad" role="alert"><p class="eyebrow">Checking on you</p><h2>Worse. Here's when to call.</h2>
      <ul class="nurse-l"><li><b>Call 911 now</b> for sudden weakness or numbness on one side, face drooping, trouble speaking, sudden vision loss, the worst headache of your life, chest pain, or trouble breathing.</li>
      ${window.meOn && !window.meOn("ms") ? `<li><b>Call your doctor today</b> if a new symptom, or an old one clearly worse, has lasted more than 24 hours.</li>` : `<li><b>Call your neurologist today</b> if a new symptom, or an old one clearly worse, has lasted more than 24 hours with no fever or infection. That can be a relapse.</li>`}
      <li><b>Hot, sick, or have an infection?</b> Old symptoms can flare and fade once you cool down or get treated. Cool off first, then recheck.</li>
      <li><b>Pain 8 or more and nothing helps?</b> Call your doctor's after-hours line.</li></ul>
      <div class="nurse-b"><a class="btn sos lg" href="tel:911">Call 911</a>${window.meOn && !window.meOn("ms") ? "" : `<button class="btn ghost lg" data-guide="msrelapse">Relapse or not?</button>`}<button class="btn ghost lg" data-guide="stroke">Stroke check</button>${x}</div>
      <p class="muted sm">Not medical advice. If you're unsure, calling is the right call.</p></section>`;
  }
  function bindCard(m) {
    m.querySelectorAll("[data-nu]").forEach((b) => b.onclick = () => {
      const S = C.S(), sr = S.lastSitrep, a = b.dataset.nu;
      if (a === "ok") { S.nurse = { ...(S.nurse || {}), show: false }; C.save(); C.render(); return; }
      const k = ISSUE(sr), n = { for: sr.at, k, t: Date.now(), show: true };
      if (a === "better") { const ids = Q[k][1], gone = S.tasks.filter((t) => t.care && !t.done && ids.includes(t.care)); S.tasks = S.tasks.filter((t) => !gone.includes(t)); n.ans = "better"; n.cleared = gone.map((t) => t.title).join(", "); }
      else if (a === "same") { n.ans = "same"; n.snooze = Date.now() + 2 * 3600e3; }
      else n.ans = "worse";
      S.nurse = n; C.save(); C.render();
    });
    m.querySelectorAll("[data-coach]").forEach((b) => b.onclick = open);
    C.bindGuides(m);
  }
  return { view, bind, open, btn, card, bindCard, due, _reset: () => { skip = new Set(); brk = 0; nDone = 0; paceAsk = false; } };
};
